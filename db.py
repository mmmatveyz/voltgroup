# -*- coding: utf-8 -*-
"""
db.py — Единый слой хранения данных VoltGroup на базе SQLite (WAL-режим).

Объединяет в одной базе:
1. Объекты мастера (Telegram-бот, веб-CRM «Объекты и смены», Кабинет заказчика).
2. Воронку сделок и дневную аналитику (Мини-CRM и Дашборд).
3. Одноразовые коды входа через Telegram и сессионные токены CRM.
"""

import os
import re
import json
import time
import hmac
import hashlib
import secrets
import sqlite3
import urllib.parse
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SQLITE_DB_PATH = os.environ.get('SQLITE_DB_PATH', os.path.join(BASE_DIR, 'data', 'voltgroup.db'))


def resolve_db_path(db_path=None):
    """Возвращает путь к файлу SQLite с учётом переданного аргумента или переменной окружения."""
    if db_path:
        return str(db_path)
    return os.environ.get('SQLITE_DB_PATH') or SQLITE_DB_PATH


def get_connection(db_path=None):
    """Открывает соединение с SQLite в режиме WAL и с row_factory = sqlite3.Row."""
    target = resolve_db_path(db_path)
    parent = os.path.dirname(os.path.abspath(target))
    if parent:
        os.makedirs(parent, exist_ok=True)
    conn = sqlite3.connect(target, timeout=15.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute('PRAGMA journal_mode=WAL;')
    conn.execute('PRAGMA foreign_keys=ON;')
    conn.execute('PRAGMA busy_timeout=5000;')
    return conn


def init_db(db_path=None):
    """Инициализирует таблицы единой базы данных, если они ещё не созданы."""
    with get_connection(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS objects (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                client TEXT DEFAULT '',
                phone TEXT DEFAULT '',
                stage TEXT DEFAULT 'Завоз материалов',
                progress INTEGER DEFAULT 0,
                total_sum INTEGER DEFAULT 0,
                paid_sum INTEGER DEFAULT 0,
                photo_urls TEXT DEFAULT '',
                cabinet_token TEXT NOT NULL,
                source_deal_id TEXT DEFAULT '',
                tasks_json TEXT DEFAULT '[]',
                payments_json TEXT DEFAULT '[]',
                is_demo INTEGER DEFAULT 0,
                created_at REAL,
                updated_at REAL
            );

            CREATE TABLE IF NOT EXISTS deals (
                id TEXT PRIMARY KEY,
                data_json TEXT NOT NULL,
                updated_at REAL
            );

            CREATE TABLE IF NOT EXISTS daily_metrics (
                date TEXT PRIMARY KEY,
                touches_json TEXT NOT NULL,
                is_demo INTEGER DEFAULT 0,
                updated_at REAL
            );

            CREATE TABLE IF NOT EXISTS crm_meta (
                key TEXT PRIMARY KEY,
                value_json TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS crm_auth_codes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code_hash TEXT NOT NULL,
                expires_at REAL NOT NULL,
                attempts INTEGER DEFAULT 0,
                used INTEGER DEFAULT 0,
                created_at REAL NOT NULL,
                ip TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS crm_sessions (
                token_hash TEXT PRIMARY KEY,
                source TEXT NOT NULL,
                user_agent TEXT DEFAULT '',
                created_at REAL NOT NULL,
                expires_at REAL NOT NULL,
                last_seen_at REAL NOT NULL,
                revoked INTEGER DEFAULT 0
            );
            """
        )
        conn.commit()


def parse_money_int(val):
    """Извлекает целую сумму в рублях из числа или строки вида '150 000 ₽'."""
    if val is None or val == '':
        return 0
    if isinstance(val, bool):
        return 0
    if isinstance(val, (int, float)):
        return max(0, int(round(val)))
    digits = re.sub(r'[^\d]', '', str(val))
    return int(digits) if digits else 0


def format_money_rub(amount):
    """Форматирует целое число рублей в строку вида '150 000 ₽'."""
    try:
        num = max(0, int(round(float(amount or 0))))
    except (TypeError, ValueError):
        num = 0
    return f"{num:,} ₽".replace(",", " ")


def _parse_progress_int(val):
    """Нормализует процент выполнения в диапазон 0..100."""
    if val is None or val == '':
        return 0
    if isinstance(val, (int, float)):
        return max(0, min(100, int(round(val))))
    digits = re.sub(r'[^\d]', '', str(val))
    if not digits:
        return 0
    return max(0, min(100, int(digits)))


def _safe_json_loads(raw, default):
    if not raw:
        return default
    try:
        return json.loads(raw)
    except Exception:
        return default


class SQLiteSheetAdapter:
    """
    Адаптер таблицы objects под интерфейс gspread.Worksheet (get_all_values, update_cell, append_row),
    чтобы SheetSnapshot и весь существующий Telegram-бот работали с SQLite без переписывания логики.
    """

    HEADER = ["id", "progress", "stage", "total", "paid", "address", "photo", "token"]

    def __init__(self, db_path=None):
        self.db_path = resolve_db_path(db_path)
        init_db(self.db_path)
        self._row_ids = []

    def get_all_values(self):
        rows = [list(self.HEADER)]
        self._row_ids = []
        with get_connection(self.db_path) as conn:
            cur = conn.execute(
                """
                SELECT id, progress, stage, total_sum, paid_sum, name, photo_urls, cabinet_token
                FROM objects
                WHERE is_demo = 0
                ORDER BY COALESCE(created_at, 0) ASC, id ASC
                """
            )
            for r in cur.fetchall():
                obj_id = str(r['id'])
                self._row_ids.append(obj_id)
                rows.append([
                    obj_id,
                    str(_parse_progress_int(r['progress'])),
                    str(r['stage'] or 'Завоз материалов'),
                    format_money_rub(r['total_sum']),
                    format_money_rub(r['paid_sum']),
                    str(r['name'] or f"Объект №{obj_id}"),
                    str(r['photo_urls'] or ''),
                    str(r['cabinet_token'] or '')
                ])
        return rows

    def append_row(self, row_values):
        vals = list(row_values or [])
        while len(vals) < 8:
            vals.append('')

        obj_id = str(vals[0]).strip()
        if not obj_id:
            return

        progress = _parse_progress_int(vals[1])
        stage = str(vals[2] or 'Завоз материалов').strip() or 'Завоз материалов'
        total_sum = parse_money_int(vals[3])
        paid_sum = parse_money_int(vals[4])
        name = str(vals[5] or f"Объект №{obj_id}").strip() or f"Объект №{obj_id}"
        photo_urls = str(vals[6] or '').strip()
        token = str(vals[7] or '').strip() or secrets.token_urlsafe(16)
        now = time.time()

        payments = []
        if paid_sum > 0:
            payments.append({
                'id': f'p_bot_{int(now * 1000)}',
                'date': datetime.now().strftime('%d.%m.%Y'),
                'sum': paid_sum,
                'note': 'Оплата через Telegram-бот'
            })

        with get_connection(self.db_path) as conn:
            conn.execute(
                """
                INSERT INTO objects (
                    id, name, client, phone, stage, progress, total_sum, paid_sum,
                    photo_urls, cabinet_token, source_deal_id, tasks_json, payments_json,
                    is_demo, created_at, updated_at
                ) VALUES (?, ?, '', '', ?, ?, ?, ?, ?, ?, '', '[]', ?, 0, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    stage = excluded.stage,
                    progress = excluded.progress,
                    total_sum = excluded.total_sum,
                    paid_sum = excluded.paid_sum,
                    photo_urls = excluded.photo_urls,
                    cabinet_token = excluded.cabinet_token,
                    is_demo = 0,
                    updated_at = excluded.updated_at
                """,
                (
                    obj_id, name, stage, progress, total_sum, paid_sum,
                    photo_urls, token, json.dumps(payments, ensure_ascii=False), now, now
                )
            )
            conn.execute(
                """
                INSERT INTO crm_meta (key, value_json) VALUES ('objectsCleared', 'false')
                ON CONFLICT(key) DO UPDATE SET value_json = 'false'
                """
            )
            conn.commit()

        if obj_id not in self._row_ids:
            self._row_ids.append(obj_id)

    def update_cell(self, row_num, col_num, value):
        idx = int(row_num) - 2
        if idx < 0 or idx >= len(self._row_ids):
            return
        obj_id = self._row_ids[idx]
        str_val = '' if value is None else str(value)
        now = time.time()

        with get_connection(self.db_path) as conn:
            row = conn.execute("SELECT * FROM objects WHERE id = ?", (obj_id,)).fetchone()
            if not row:
                return

            if col_num == 2:
                conn.execute(
                    "UPDATE objects SET progress = ?, updated_at = ? WHERE id = ?",
                    (_parse_progress_int(str_val), now, obj_id)
                )
            elif col_num == 3:
                conn.execute(
                    "UPDATE objects SET stage = ?, updated_at = ? WHERE id = ?",
                    (str_val.strip() or 'В работе', now, obj_id)
                )
            elif col_num == 4:
                conn.execute(
                    "UPDATE objects SET total_sum = ?, updated_at = ? WHERE id = ?",
                    (parse_money_int(str_val), now, obj_id)
                )
            elif col_num == 5:
                new_paid = parse_money_int(str_val)
                payments = _safe_json_loads(row['payments_json'], [])
                if not isinstance(payments, list):
                    payments = []
                prev_payments_sum = sum(parse_money_int(p.get('sum')) for p in payments if isinstance(p, dict))
                diff = new_paid - prev_payments_sum
                if diff > 0:
                    payments.append({
                        'id': f'p_bot_{int(now * 1000)}',
                        'date': datetime.now().strftime('%d.%m.%Y'),
                        'sum': diff,
                        'note': 'Оплата через Telegram-бот'
                    })
                elif diff < 0:
                    # Если мастер задал точную сумму (=N) меньше текущей — переписываем историю одной актуальной записью
                    payments = [{
                        'id': f'p_bot_{int(now * 1000)}',
                        'date': datetime.now().strftime('%d.%m.%Y'),
                        'sum': new_paid,
                        'note': 'Корректировка оплаты через Telegram-бот'
                    }] if new_paid > 0 else []

                conn.execute(
                    "UPDATE objects SET paid_sum = ?, payments_json = ?, updated_at = ? WHERE id = ?",
                    (new_paid, json.dumps(payments, ensure_ascii=False), now, obj_id)
                )
            elif col_num == 6:
                conn.execute(
                    "UPDATE objects SET name = ?, updated_at = ? WHERE id = ?",
                    (str_val.strip() or f"Объект №{obj_id}", now, obj_id)
                )
            elif col_num == 7:
                conn.execute(
                    "UPDATE objects SET photo_urls = ?, updated_at = ? WHERE id = ?",
                    (str_val.strip(), now, obj_id)
                )
            elif col_num == 8:
                conn.execute(
                    "UPDATE objects SET cabinet_token = ?, updated_at = ? WHERE id = ?",
                    (str_val.strip() or secrets.token_urlsafe(16), now, obj_id)
                )
            conn.commit()


def _row_to_crm_object(row):
    tasks = _safe_json_loads(row['tasks_json'], [])
    if not isinstance(tasks, list):
        tasks = []
    payments = _safe_json_loads(row['payments_json'], [])
    if not isinstance(payments, list):
        payments = []

    paid_sum = int(row['paid_sum'] or 0)
    if paid_sum > 0 and len(payments) == 0:
        payments = [{
            'id': f"p_sync_{row['id']}",
            'date': datetime.now().strftime('%d.%m.%Y'),
            'sum': paid_sum,
            'note': 'Оплата (из Telegram-бота)'
        }]

    obj = {
        'id': row['id'],
        'name': row['name'],
        'client': row['client'] or '',
        'phone': row['phone'] or '',
        'stage': row['stage'] or 'Завоз материалов',
        'progress': int(row['progress'] or 0),
        'totalSum': int(row['total_sum'] or 0),
        'paidSum': paid_sum,
        'photoUrls': row['photo_urls'] or '',
        'cabinetToken': row['cabinet_token'] or '',
        'sourceDealId': row['source_deal_id'] or '',
        'tasks': tasks,
        'payments': payments,
        'isDemo': bool(row['is_demo'])
    }
    return obj


def get_crm_payload(db_path=None):
    """Читает всю структуру CRM (objects, deals, dailyMetrics, crmMeta) из SQLite."""
    target = resolve_db_path(db_path)
    init_db(target)

    with get_connection(target) as conn:
        obj_rows = conn.execute(
            "SELECT * FROM objects ORDER BY COALESCE(created_at, 0) DESC, id ASC"
        ).fetchall()
        objects = [_row_to_crm_object(r) for r in obj_rows]

        deal_rows = conn.execute(
            "SELECT data_json FROM deals ORDER BY COALESCE(updated_at, 0) DESC, id ASC"
        ).fetchall()
        deals = []
        for r in deal_rows:
            parsed = _safe_json_loads(r['data_json'], None)
            if isinstance(parsed, dict):
                deals.append(parsed)

        metric_rows = conn.execute(
            "SELECT date, touches_json, is_demo FROM daily_metrics ORDER BY date ASC"
        ).fetchall()
        daily_metrics = []
        for r in metric_rows:
            touches = _safe_json_loads(r['touches_json'], {})
            if isinstance(touches, dict):
                daily_metrics.append({
                    'date': r['date'],
                    'touches': touches,
                    'isDemo': bool(r['is_demo'])
                })

        meta_rows = conn.execute("SELECT key, value_json FROM crm_meta").fetchall()
        crm_meta = {}
        for r in meta_rows:
            crm_meta[r['key']] = _safe_json_loads(r['value_json'], None)

    return {
        'objects': objects,
        'deals': deals,
        'dailyMetrics': daily_metrics,
        'crmMeta': crm_meta
    }


def save_crm_payload(payload, db_path=None):
    """
    Сохраняет данные CRM в SQLite.
    Для таблицы objects выполняется UPSERT без удаления отсутствующих строк (чтобы не терять
    объекты, параллельно добавленные через Telegram-бота). Удаление выполняется через delete_object()
    или явный список deletedObjectIds.
    """
    target = resolve_db_path(db_path)
    init_db(target)
    now = time.time()

    with get_connection(target) as conn:
        # 1. Явно удалённые ID объектов (если переданы)
        deleted_ids = payload.get('deletedObjectIds')
        if isinstance(deleted_ids, list):
            for del_id in deleted_ids:
                if del_id:
                    conn.execute("DELETE FROM objects WHERE id = ?", (str(del_id).strip(),))

        # 2. UPSERT объектов
        objects = payload.get('objects')
        if isinstance(objects, list):
            for item in objects:
                if not isinstance(item, dict):
                    continue
                obj_id = str(item.get('id') or '').strip()
                if not obj_id:
                    continue

                existing = conn.execute("SELECT * FROM objects WHERE id = ?", (obj_id,)).fetchone()

                name = str(item.get('name') or (existing['name'] if existing else f"Объект №{obj_id}")).strip()
                client = str(item.get('client') or '').strip()
                phone = str(item.get('phone') or '').strip()
                stage = str(item.get('stage') or (existing['stage'] if existing else 'В работе')).strip() or 'В работе'
                source_deal_id = str(item.get('sourceDealId') or '').strip()
                is_demo = 1 if item.get('isDemo') else 0

                tasks = item.get('tasks')
                if not isinstance(tasks, list):
                    tasks = _safe_json_loads(existing['tasks_json'], []) if existing else []

                payments = item.get('payments')
                if not isinstance(payments, list):
                    payments = _safe_json_loads(existing['payments_json'], []) if existing else []

                if len(tasks) > 0:
                    plan_sum = 0
                    done_sum = 0
                    for t in tasks:
                        if not isinstance(t, dict):
                            continue
                        price = parse_money_int(t.get('price'))
                        plan = float(t.get('plan') or 0)
                        done = float(t.get('done') or 0)
                        plan_sum += int(round(price * plan))
                        done_sum += int(round(price * done))
                    total_sum = max(plan_sum, done_sum)
                    progress = min(100, int(round((done_sum / plan_sum) * 100))) if plan_sum > 0 else (
                        int(existing['progress']) if existing else _parse_progress_int(item.get('progress'))
                    )
                else:
                    if item.get('totalSum') is not None:
                        total_sum = parse_money_int(item.get('totalSum'))
                    elif existing:
                        total_sum = int(existing['total_sum'] or 0)
                    else:
                        total_sum = 0

                    if item.get('progress') is not None:
                        progress = _parse_progress_int(item.get('progress'))
                    elif existing:
                        progress = int(existing['progress'] or 0)
                    else:
                        progress = 0

                if len(payments) > 0:
                    paid_sum = sum(parse_money_int(p.get('sum')) for p in payments if isinstance(p, dict))
                elif 'payments' in item and isinstance(item.get('payments'), list) and len(item.get('payments')) == 0:
                    # Если у объекта в боте была оплата, а в CRM её ещё не перенесли — сохраняем paid_sum, если не сбрасывали явно
                    if item.get('paidSum') is not None:
                        paid_sum = parse_money_int(item.get('paidSum'))
                    elif existing:
                        paid_sum = int(existing['paid_sum'] or 0)
                    else:
                        paid_sum = 0
                else:
                    paid_sum = parse_money_int(item.get('paidSum')) if item.get('paidSum') is not None else (
                        int(existing['paid_sum'] or 0) if existing else 0
                    )

                photo_urls = str(item.get('photoUrls') or '').strip()
                if not photo_urls and existing:
                    photo_urls = existing['photo_urls'] or ''

                cabinet_token = str(item.get('cabinetToken') or '').strip()
                if not cabinet_token and existing:
                    cabinet_token = existing['cabinet_token'] or ''
                if not cabinet_token:
                    cabinet_token = secrets.token_urlsafe(16)

                created_at = float(existing['created_at']) if (existing and existing['created_at']) else now

                conn.execute(
                    """
                    INSERT INTO objects (
                        id, name, client, phone, stage, progress, total_sum, paid_sum,
                        photo_urls, cabinet_token, source_deal_id, tasks_json, payments_json,
                        is_demo, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                        name = excluded.name,
                        client = excluded.client,
                        phone = excluded.phone,
                        stage = excluded.stage,
                        progress = excluded.progress,
                        total_sum = excluded.total_sum,
                        paid_sum = excluded.paid_sum,
                        photo_urls = excluded.photo_urls,
                        cabinet_token = excluded.cabinet_token,
                        source_deal_id = excluded.source_deal_id,
                        tasks_json = excluded.tasks_json,
                        payments_json = excluded.payments_json,
                        is_demo = excluded.is_demo,
                        updated_at = excluded.updated_at
                    """,
                    (
                        obj_id, name, client, phone, stage, progress, total_sum, paid_sum,
                        photo_urls, cabinet_token, source_deal_id,
                        json.dumps(tasks, ensure_ascii=False),
                        json.dumps(payments, ensure_ascii=False),
                        is_demo, created_at, now
                    )
                )

        # 3. Полная синхронизация сделок (управляются только из CRM)
        deals = payload.get('deals')
        if isinstance(deals, list):
            conn.execute("DELETE FROM deals")
            for d in deals:
                if not isinstance(d, dict):
                    continue
                d_id = str(d.get('id') or '').strip()
                if not d_id:
                    continue
                conn.execute(
                    "INSERT INTO deals (id, data_json, updated_at) VALUES (?, ?, ?)",
                    (d_id, json.dumps(d, ensure_ascii=False), now)
                )

        # 4. Полная синхронизация дневных метрик
        daily_metrics = payload.get('dailyMetrics')
        if isinstance(daily_metrics, list):
            conn.execute("DELETE FROM daily_metrics")
            for m in daily_metrics:
                if not isinstance(m, dict):
                    continue
                dt = str(m.get('date') or '').strip()
                if not dt:
                    continue
                touches = m.get('touches') if isinstance(m.get('touches'), dict) else {}
                conn.execute(
                    "INSERT INTO daily_metrics (date, touches_json, is_demo, updated_at) VALUES (?, ?, ?, ?)",
                    (dt, json.dumps(touches, ensure_ascii=False), 1 if m.get('isDemo') else 0, now)
                )

        # 5. Синхронизация crmMeta
        crm_meta = payload.get('crmMeta')
        if isinstance(crm_meta, dict):
            for k, v in crm_meta.items():
                conn.execute(
                    """
                    INSERT INTO crm_meta (key, value_json) VALUES (?, ?)
                    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json
                    """,
                    (str(k), json.dumps(v, ensure_ascii=False))
                )

        conn.commit()

    return get_crm_payload(target)


def delete_object(obj_id, db_path=None):
    """Удаляет объект по ID из единой базы данных. Возвращает True, если строка была удалена."""
    target = resolve_db_path(db_path)
    init_db(target)
    clean_id = str(obj_id or '').strip()
    if not clean_id:
        return False

    with get_connection(target) as conn:
        cur = conn.execute("DELETE FROM objects WHERE id = ?", (clean_id,))
        deleted = cur.rowcount > 0
        rem = conn.execute("SELECT COUNT(*) AS cnt FROM objects").fetchone()['cnt']
        cleared_val = 'true' if rem == 0 else 'false'
        conn.execute(
            """
            INSERT INTO crm_meta (key, value_json) VALUES ('objectsCleared', ?)
            ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json
            """,
            (cleared_val,)
        )
        conn.commit()
    return deleted


def delete_demo_objects(db_path=None):
    """Удаляет демонстрационные объекты (is_demo = 1 или id = 'obj_1')."""
    target = resolve_db_path(db_path)
    init_db(target)
    with get_connection(target) as conn:
        cur = conn.execute("DELETE FROM objects WHERE is_demo = 1 OR id = 'obj_1'")
        rem = conn.execute("SELECT COUNT(*) AS cnt FROM objects").fetchone()['cnt']
        cleared_val = 'true' if rem == 0 else 'false'
        conn.execute(
            """
            INSERT INTO crm_meta (key, value_json) VALUES ('objectsCleared', ?)
            ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json
            """,
            (cleared_val,)
        )
        conn.commit()
        return cur.rowcount


# ----------------------------------------------------
# Авторизация CRM через Telegram WebApp и одноразовый OTP-код
# ----------------------------------------------------

def _sha256_hex(raw_value):
    return hashlib.sha256(str(raw_value).encode('utf-8')).hexdigest()


def verify_telegram_webapp_init_data(init_data, bot_token, expected_chat_id, max_age_seconds=86400):
    """
    Проверяет криптографическую подпись Telegram WebApp initData (HMAC-SHA256)
    и сверяет user.id с разрешённым CHAT_ID мастера.
    Возвращает словарь данных (включая 'user') при успехе или None при ошибке.
    """
    if not init_data or not bot_token or not expected_chat_id:
        return None

    try:
        pairs = urllib.parse.parse_qsl(str(init_data), keep_blank_values=True)
    except Exception:
        return None

    data_map = {}
    received_hash = None
    for k, v in pairs:
        if k == 'hash':
            received_hash = v
        else:
            data_map[k] = v

    if not received_hash or 'auth_date' not in data_map:
        return None

    try:
        auth_date = int(data_map['auth_date'])
    except (TypeError, ValueError):
        return None

    now = int(time.time())
    if auth_date > now + 300 or (max_age_seconds and (now - auth_date) > max_age_seconds):
        return None

    data_check_string = "\n".join(f"{k}={data_map[k]}" for k in sorted(data_map.keys()))
    secret_key = hmac.new(b"WebAppData", str(bot_token).encode('utf-8'), hashlib.sha256).digest()
    calculated_hash = hmac.new(secret_key, data_check_string.encode('utf-8'), hashlib.sha256).hexdigest()

    if not secrets.compare_digest(calculated_hash.lower(), str(received_hash).lower()):
        return None

    user_raw = data_map.get('user')
    if not user_raw:
        return None
    user_obj = _safe_json_loads(user_raw, None)
    if not isinstance(user_obj, dict):
        return None

    if str(user_obj.get('id', '')) != str(expected_chat_id).strip():
        return None

    return {
        'auth_date': auth_date,
        'user': user_obj
    }


def create_auth_code(ip='', ttl_seconds=180, db_path=None):
    """Создаёт одноразовый 6-значный код входа и сохраняет его хэш в SQLite."""
    target = resolve_db_path(db_path)
    init_db(target)
    code = f"{secrets.randbelow(1000000):06d}"
    code_hash = _sha256_hex(code)
    now = time.time()
    expires_at = now + max(30, int(ttl_seconds))

    with get_connection(target) as conn:
        # Инвалидируем предыдущие неиспользованные коды
        conn.execute("UPDATE crm_auth_codes SET used = 1 WHERE used = 0")
        conn.execute(
            """
            INSERT INTO crm_auth_codes (code_hash, expires_at, attempts, used, created_at, ip)
            VALUES (?, ?, 0, 0, ?, ?)
            """,
            (code_hash, expires_at, now, str(ip or '')[:64])
        )
        conn.commit()
    return code


def verify_auth_code(code, max_attempts=5, db_path=None):
    """
    Проверяет 6-значный одноразовый код.
    Ограничивает количество неверных попыток (по умолчанию 5) и помечает код использованным.
    """
    clean_code = re.sub(r'\s+', '', str(code or ''))
    if not re.match(r'^\d{6}$', clean_code):
        return False

    target = resolve_db_path(db_path)
    init_db(target)
    now = time.time()
    candidate_hash = _sha256_hex(clean_code)

    with get_connection(target) as conn:
        row = conn.execute(
            """
            SELECT * FROM crm_auth_codes
            WHERE used = 0
            ORDER BY id DESC
            LIMIT 1
            """
        ).fetchone()

        if not row:
            return False

        if now > float(row['expires_at']):
            conn.execute("UPDATE crm_auth_codes SET used = 1 WHERE id = ?", (row['id'],))
            conn.commit()
            return False

        if int(row['attempts'] or 0) >= max_attempts:
            conn.execute("UPDATE crm_auth_codes SET used = 1 WHERE id = ?", (row['id'],))
            conn.commit()
            return False

        if secrets.compare_digest(candidate_hash, str(row['code_hash'])):
            conn.execute("UPDATE crm_auth_codes SET used = 1 WHERE id = ?", (row['id'],))
            conn.commit()
            return True

        new_attempts = int(row['attempts'] or 0) + 1
        mark_used = 1 if new_attempts >= max_attempts else 0
        conn.execute(
            "UPDATE crm_auth_codes SET attempts = ?, used = ? WHERE id = ?",
            (new_attempts, mark_used, row['id'])
        )
        conn.commit()
        return False


def create_session(source, user_agent='', ttl_days=30, db_path=None):
    """Создаёт сессионный токен CRM, сохраняя в БД только SHA-256 хэш."""
    target = resolve_db_path(db_path)
    init_db(target)
    raw_token = secrets.token_urlsafe(32)
    token_hash = _sha256_hex(raw_token)
    now = time.time()
    expires_at = now + max(1, int(ttl_days)) * 86400

    with get_connection(target) as conn:
        conn.execute(
            """
            INSERT INTO crm_sessions (token_hash, source, user_agent, created_at, expires_at, last_seen_at, revoked)
            VALUES (?, ?, ?, ?, ?, ?, 0)
            """,
            (token_hash, str(source or 'unknown')[:32], str(user_agent or '')[:200], now, expires_at, now)
        )
        conn.commit()

    return {
        'token': raw_token,
        'expiresAt': expires_at,
        'source': source
    }


def validate_session(token, db_path=None):
    """Проверяет токен сессии и продлевает last_seen_at. Возвращает dict или None."""
    if not token or not str(token).strip():
        return None
    target = resolve_db_path(db_path)
    init_db(target)
    token_hash = _sha256_hex(str(token).strip())
    now = time.time()

    with get_connection(target) as conn:
        row = conn.execute(
            """
            SELECT * FROM crm_sessions
            WHERE token_hash = ? AND revoked = 0 AND expires_at > ?
            """,
            (token_hash, now)
        ).fetchone()
        if not row:
            return None

        conn.execute(
            "UPDATE crm_sessions SET last_seen_at = ? WHERE token_hash = ?",
            (now, token_hash)
        )
        conn.commit()
        return {
            'source': row['source'],
            'createdAt': row['created_at'],
            'expiresAt': row['expires_at']
        }


def revoke_session(token=None, revoke_all=False, db_path=None):
    """Отзывает конкретную сессию по токену или все активные сессии сразу."""
    target = resolve_db_path(db_path)
    init_db(target)
    with get_connection(target) as conn:
        if revoke_all:
            cur = conn.execute("UPDATE crm_sessions SET revoked = 1 WHERE revoked = 0")
            conn.commit()
            return cur.rowcount
        if token:
            token_hash = _sha256_hex(str(token).strip())
            cur = conn.execute("UPDATE crm_sessions SET revoked = 1 WHERE token_hash = ? AND revoked = 0", (token_hash,))
            conn.commit()
            return cur.rowcount
    return 0
