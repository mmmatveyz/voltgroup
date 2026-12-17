# Развёртывание VoltGroup API и бота на собственном VPS (Docker)

Инструкция переносит бэкенд (`server.py`, Telegram-бота, CRM и кабинет заказчика) с Render и Google Таблиц на собственный VPS с единой базой SQLite (`data/voltgroup.db`) и безопасным входом в CRM через Telegram.

---

## 1. Настройка DNS для поддомена API

В панели управления доменом `voltgroup-spb.ru` добавьте **A-запись**:
- **Имя / Subdomain:** `api` (итоговый адрес: `api.voltgroup-spb.ru`)
- **Значение:** IPv4-адрес вашего VPS
- **TTL:** минимальный (например, `300`)

Основной сайт (`voltgroup-spb.ru`) продолжает отдаваться с GitHub Pages без изменений.

---

## 2. Клонирование проекта и создание `.env` на VPS

```bash
git clone https://github.com/mmmatveyz/voltgroup.git /opt/voltgroup
cd /opt/voltgroup
cp .env.example .env
nano .env
```

Обязательные переменные в `.env`:
- `BOT_TOKEN` — токен бота от `@BotFather`
- `CHAT_ID` — ваш числовой Telegram ID (только этому ID разрешён вход в CRM и управление ботом)
- `TELEGRAM_SECRET_TOKEN` — длинная случайная строка (для проверки вебхука Telegram)
- `CLOUDINARY_URL` — для фотоотчётов в боте
- `DB_BACKEND=sqlite`
- `SQLITE_DB_PATH=/app/data/voltgroup.db`
- `HOST_PORT=8085` (можно поменять, если порт `8085` занят другими ботами)

> Если нужно перенести старые объекты из Google Таблицы, временно заполните `SHEET_URL` и `GOOGLE_CREDENTIALS` — после переноса их можно удалить.

---

## 3. Разовый перенос объектов из Google Таблицы в SQLite (если нужно сохранить текущие объекты)

Запустите контейнер или установите зависимости и выполните миграцию один раз:

```bash
docker compose up -d --build
docker compose exec voltgroup-api python tools/migrate_sheets_to_sqlite.py --dry-run
docker compose exec voltgroup-api python tools/migrate_sheets_to_sqlite.py
```

Скрипт сохранит прежние ID объектов, суммы, фотоотчёты и `token`, чтобы выданные клиентам ссылки продолжили работать.

---

## 4. Запуск контейнера и настройка HTTPS

Контейнер `voltgroup-api` слушает только `127.0.0.1:8085`, а встроенный контейнер `voltgroup-caddy` ([deploy/Caddyfile](../deploy/Caddyfile)) автоматически выпускает SSL-сертификат Let's Encrypt (через порт `80`) и принимает HTTPS-трафик на порту **`8443`**, не мешая сервисам на порту `443`.

```bash
docker compose up -d --build
curl -s http://127.0.0.1:8085/ping
curl -fsS https://api.voltgroup-spb.ru:8443/ping?check_sheets=1
```

Ожидаемый ответ: `{"db":"sqlite","sheets":"ok","status":"awake"}`.

> Если порт `443` на сервере свободен и вы хотите использовать собственный Nginx вместо `voltgroup-caddy`, воспользуйтесь [deploy/nginx-api.voltgroup-spb.ru.conf](../deploy/nginx-api.voltgroup-spb.ru.conf).

---

## 5. Переключение Telegram Webhook на ваш VPS

Выполните запрос (подставьте реальные `BOT_TOKEN` и `TELEGRAM_SECRET_TOKEN` из `.env`):

```bash
curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -d "url=https://api.voltgroup-spb.ru:8443/webhook" \
  -d "secret_token=<TELEGRAM_SECRET_TOKEN>"
```

Проверка:
```bash
curl -s "https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo"
```

---

## 6. Ежедневный автобэкап SQLite в Telegram (Cron)

На хосте VPS добавьте задачу в `crontab -e` (ежедневно в 03:30):

```cron
30 3 * * * cd /opt/voltgroup && docker compose exec -T voltgroup-api python tools/backup.py --send-telegram >> /opt/voltgroup/logs/backup.log 2>&1
```

Скрипт создаст консистентную копию базы `voltgroup.db` (plus JSON/CSV), оставит последние 30 архивов в `/opt/voltgroup/backups` и пришлёт файл `.db` вам в Telegram.
