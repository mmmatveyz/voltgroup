#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
tools/migrate_sheets_to_sqlite.py — Разовый перенос объектов из Google Таблицы в SQLite (data/voltgroup.db).

Сохраняет исходные ID, прогресс, этапы, суммы, адреса, фотоотчёты и токены кабинетов заказчиков,
чтобы старые клиентские ссылки продолжали открываться без изменений.

Использование:
    python tools/migrate_sheets_to_sqlite.py
    python tools/migrate_sheets_to_sqlite.py --dry-run
    python tools/migrate_sheets_to_sqlite.py --db-path data/voltgroup.db
"""

import os
import sys
import json
import secrets
import argparse
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

import db as volt_db


def load_dotenv_if_present(env_path=None):
    """Загружает переменные из .env в os.environ (если ещё не заданы в окружении)."""
    target = Path(env_path) if env_path else (BASE_DIR / '.env')
    if not target.exists():
        return
    for raw_line in target.read_text(encoding='utf-8').splitlines():
        line = raw_line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, val = line.split('=', 1)
        key = key.strip()
        val = val.strip()
        if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
            val = val[1:-1]
        if key and key not in os.environ:
            os.environ[key] = val


def parse_sheet_rows(rows):
    """Преобразует матрицу строк Google Таблицы (колонки A..H) в нормализованный список объектов."""
    if not rows or len(rows) <= 1:
        return []

    parsed = []
    for row in rows[1:]:
        vals = list(row)
        while len(vals) < 8:
            vals.append('')
        obj_id = str(vals[0]).strip()
        if not obj_id:
            continue

        progress = volt_db._parse_progress_int(vals[1])
        stage = str(vals[2] or 'Завоз материалов').strip() or 'Завоз материалов'
        total_sum = volt_db.parse_money_int(vals[3])
        paid_sum = volt_db.parse_money_int(vals[4])
        address = str(vals[5] or f'Объект №{obj_id}').strip() or f'Объект №{obj_id}'
        photo_urls = str(vals[6] or '').strip()
        token = str(vals[7] or '').strip() or secrets.token_urlsafe(16)

        parsed.append({
            'id': obj_id,
            'progress': progress,
            'stage': stage,
            'total_sum': total_sum,
            'paid_sum': paid_sum,
            'address': address,
            'photo_urls': photo_urls,
            'token': token
        })
    return parsed


def migrate(db_path=None, dry_run=False):
    load_dotenv_if_present()
    creds_json = os.environ.get('GOOGLE_CREDENTIALS')
    sheet_url = os.environ.get('SHEET_URL')
    if not creds_json or not sheet_url:
        print('[ERROR] Не заданы GOOGLE_CREDENTIALS или SHEET_URL в окружении/.env', file=sys.stderr)
        return 1

    import gspread

    creds_dict = json.loads(creds_json)
    gc = gspread.service_account_from_dict(creds_dict)
    sh = gc.open_by_url(sheet_url)
    rows = sh.sheet1.get_all_values()

    items = parse_sheet_rows(rows)
    print(f'[INFO] Найдено объектов в Google Таблице: {len(items)}')
    if dry_run:
        for item in items:
            print(f"  [DRY-RUN] ID={item['id']} | {item['address']} | {item['progress']}% | Оплачено: {item['paid_sum']} ₽")
        return 0

    target_db = volt_db.resolve_db_path(db_path)
    volt_db.init_db(target_db)
    adapter = volt_db.SQLiteSheetAdapter(target_db)
    for item in items:
        adapter.append_row([
            item['id'],
            str(item['progress']),
            item['stage'],
            str(item['total_sum']),
            str(item['paid_sum']),
            item['address'],
            item['photo_urls'],
            item['token']
        ])
    print(f'[OK] Перенесено объектов в SQLite ({target_db}): {len(items)}')
    return 0


def main():
    parser = argparse.ArgumentParser(description='Разовая миграция объектов VoltGroup из Google Таблицы в SQLite')
    parser.add_argument('--dry-run', action='store_true', help='Показать найденные строки без записи в SQLite')
    parser.add_argument('--db-path', default=None, help='Путь к целевому файлу SQLite')
    args = parser.parse_args()
    sys.exit(migrate(db_path=args.db_path, dry_run=args.dry_run))


if __name__ == '__main__':
    main()
