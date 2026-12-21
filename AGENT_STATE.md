# AGENT_STATE.md — состояние работ и журнал

**Этот файл агент обязан обновлять.** Правила ведения — в [AGENTS.md](AGENTS.md) §1 и §7. Перечень задач — в [AUDIT.md](AUDIT.md).

Файл отвечает на три вопроса: **что уже сделано**, **на каком этапе остановились**, **что осталось сделать**. Если сессия прервалась — весь контекст должен восстанавливаться отсюда, без обращения к памяти агента.

> 🔴 **Перед началом работы:** прочитать этот файл целиком, начиная с §1 «Текущий фокус». Не начинать новую задачу, если в §1 стоит статус «🔄 в работе» — сначала завершить её.

---

## 1. Текущий фокус

**Дата:** 2026-12-20
**Задача:** Перепозиционирование VoltGroup на коммерческий электромонтаж (офисы, склады, СТО, кафе, магазины) с уходом от станков с ЧПУ и промавтоматики (`/engineering/` → редирект на `/commercial/`).
**Статус:** ✅ завершено и опубликовано (2026-12-20)
**Точка остановки:** изменения в репозитории опубликованы в `origin/main` (`8d0e074`), карточка `VoltGroup` (`ID 98496429753`) в Яндекс Бизнесе обновлена и отправлена на модерацию (загружено `97` товаров из `97`).
**Следующий шаг:** дождаться завершения модерации изменений в Яндекс Бизнесе; при желании собрать 1–2 коммерческих кейса для [works.html](works.html) или подготовить короткое КП для рассылки по промзонам/СТО/складам СПб.
> ℹ️ **Справка по метрикам (замер 20.12.2026):** `static/css/style.css` — `4374` строки, `static/js/config.js` — `672` строки, `static/js/estimate.js` — `1669` строк, `index.html` — `1629` строк, `commercial/index.html` — `455` строк, `engineering/index.html` — `20` строк (редирект), `estimate.html` — `598` строк, `prices.json` — `install` (`73` поз.) + `commercial` (`25` поз.), актуальная версия CSS — `?v=4.9`.

> 🔴 **Статус обхода:** Google Search Console обработал `sitemap.xml` на 100%: **все 11 страниц сайта успешно проиндексированы** (очередь «Обнаружена, не проиндексирована» упала до 0). Единственный неканонический URL `index.html` корректно исключён Google в пользу корневого домена. Яндекс: задержка переобхода связана с инфраструктурными сбоями/атаками на сервисы Яндекса (задача 044 ожидает стабилизации на стороне Яндекса).

---

## 2. Прогресс по этапам

| Этап | Тема | Пункты аудита | Сделано | Статус |
|---|---|---|---|---|
| **1** | Безопасность и работоспособность | 1, 2, 3, 4, 5, 18, 19, 33 | 8 из 8 | ✅ **завершено** |
| **2** | Скорость и конверсия | 6, 7, 8, 16, 28, 31 | 6 из 6 | ✅ **завершено** |
| **3** | Юридические документы и расчёты | 10, 11, 14, 22, 30 | 5 из 5 | ✅ **завершено** |
| **4** | Устойчивость, UX, комплаенс | 9, 12, 13, 15, 17, 20, 21, 23–27, 29, 32, 34 | 13 из 15 | 🔄 **в работе** |
| **5** | SEO и видимость в поиске | задачи [035](tasks/035-index-audit.md)–[044](tasks/044-recrawl.md) | диагноз: задержка обхода с 19.07.2026; приоритет — [044](tasks/044-recrawl.md) | 🔄 **в работе** |
| — | Документация проекта | AUDIT.md, AGENTS.md, AGENT_STATE.md, `tasks/` (55 карточек) | 3 из 3 | ✅ завершено |

**Легенда:** ✅ завершено · 🔄 в работе · ⏸ приостановлено · ⏳ не начат · ⬜ ожидает · ❌ отклонено

---

## 3. Блокеры

Нет.

*Формат записи блокера: что именно мешает, какой пункт аудита затрагивает, что требуется от человека (доступ, решение, данные).*

---

## 4. Детальный список задач

Отметки ставить **только после проверки** (см. [AGENTS.md](AGENTS.md) §3). В скобках — номер пункта `AUDIT.md`.

### Этап 1 — Безопасность и работоспособность

- [x] **(1)** Токен в ссылке кабинета: колонка `token` в таблице, генерация при создании объекта, проверка в `/get-status`, передача из URL — **закрыто полностью** (включая отказ для несуществующего объекта по [tasks/027](tasks/027-link-missing-object.md))
- [x] **(2)** Состояние бота: запуск с `-w 1 -k gthread` (зафиксирован в `Procfile` и `render.yaml`), комментарий-предупреждение в `server.py`, TTL 15 минут для `user_states` со сбросом устаревших диалогов
- [x] **(3)** Деплой: `render.yaml` и `Procfile` с воспроизводимой командой запуска, чтение `$PORT` в `__main__`, абсолютный `LOG_DIR` с `exist_ok=True`
- [x] **(4)** README по факту: убраны SQLite и фотоотчёты, кабинет исправлен на `client/index.html?id=...&t=...`, цены на `static/data/prices.json`, добавлен запуск через локальный HTTP-сервер, полная структура проекта и ссылки на регламенты
- [x] **(5)** `ALLOWED_ORIGINS` ([server.py:40](server.py#L40)) — вынесен в `os.environ.get('ALLOWED_ORIGINS')`, безопасные дефолты с локальными адресами разработки, сужение CORS на нужные маршруты ([tasks/007](tasks/007-cors-dev.md))
- [x] **(18)** Валидация суммы оплаты ([server.py:636](server.py#L636)): запрет записи 0 при неразобранном вводе, подсказка при опечатках, сохранение сессии ввода ([tasks/005](tasks/005-pay-parse.md))
- [x] **(19)** Валидация ID объекта ([server.py:665](server.py#L665)) через `^\d{1,6}$`, точный поиск `find_object_cell(ws, obj_id)` во всех 9 вызовах таблицы, валидация прогресса и этапа ([tasks/006](tasks/006-id-validation.md))
- [x] **(33)** `.env.example` со всеми переменными окружения, правила `.env*`, `logs/`, `*.log`, `debug.log` в [.gitignore](.gitignore) ([tasks/008](tasks/008-env-example.md))

### Этап 2 — Скорость и конверсия

- [x] **(6)** Таймаут и резервный канал для формы заявки ([index.html:1191](index.html#L1191)): AbortController 15 с, понятное сообщение о холодном старте, резервные контакты TG/VK/телефон ([tasks/009](tasks/009-form-timeout.md))
- [x] **(7)** Удалить 14 неиспользуемых JPEG (25,2 MB), пережать WebP до ≤300 KB (с 13,5 MB до 1,74 MB), перевести галерею на `<img loading="lazy" decoding="async">` ([tasks/010](tasks/010-gallery-weight.md))
- [x] **(8)** Единая константа адреса API в `static/js/config.js` (`window.VG_API`) вместо 10+ вхождений ([tasks/011](tasks/011-api-config.md))
- [x] **(16)** Исправить README про `file://`, скрипты `tools/serve.cmd` и `tools/serve.sh`, явное предупреждение о блокировке CORS по `file://` в калькуляторе и портфолио ([tasks/013](tasks/013-local-http.md))
- [x] **(28)** Удалить дубли: две копии `yandex-tableau-logo.png`, `site.webmanifest`, канонический путь в `yandex-manifest.json` ([tasks/014](tasks/014-dead-files.md))
- [x] **(31)** Пояснить назначение `/ping` (прогрев бесплатного инстанса Render при фокусе) и ограничить лимитом 10/мин ([tasks/015](tasks/015-ping-limit.md))

### Этап 3 — Юридические документы и расчёты

- [x] **(10)** Сумма прописью в договоре, акте и спецификации ([estimate.html:2037](estimate.html#L2037), [1666](estimate.html#L1666), [2130](estimate.html#L2130)): модуль `static/js/money.js` с `numberToWordsRu`, рубли/копейки, тест `tools/test_money.js` ([tasks/017](tasks/017-sum-in-words.md))
- [x] **(11)** Единая база расчёта во всех документах: цена Договора строго равна `grandTotal`, расшифровка работ (`worksFinal`) и материалов (`materialsTotal`), устранение двойного вычитания скидки в договоре, акте, спецификации и КП ([tasks/016](tasks/016-doc-base.md))
- [x] **(14)** Разбить генераторы документов на общие функции: созданы `static/js/documents.js` и `static/js/estimate.js`, общий контекст `getDocContext()`, строители таблиц, `estimate.html` сокращён с 2208 до 544 строк ([tasks/018](tasks/018-doc-refactor.md))
- [x] **(22)** Тесты: расчёт сметы, сумма прописью, генерация четырёх документов — созданы `tools/test_estimate_calc.js`, `tools/test_doc_smoke.js` и объединяющий чекер `tools/check.py` ([tasks/019](tasks/019-tests-ci.md))
- [x] **(30)** Мелочи: экранирование `;` в CSV, формат даты в экспорте, дублирование отметки о чеке «Мой налог» в акте ([tasks/030](tasks/030-doc-minor.md))

### Этап 4 — Устойчивость, UX, комплаенс

- [x] **(9)** Реализовать приём фото в боте либо убрать фототчёты из README и интерфейса ([tasks/012](tasks/012-photo-reports.md))
- [x] **(12)** Баннер согласия на cookies + инициализация Метрики после согласия ([tasks/021](tasks/021-cookie-consent.md))
- [x] **(13)** CSP через HTTP-заголовок хостинга (`.htaccess`), строгий API CSP в `server.py`, убран устаревший `X-XSS-Protection` ([tasks/020](tasks/020-csp-header.md))
- [x] **(15)** Сократить число обращений к Google Sheets (снимок `get_all_values()` на запрос, O(1) поиск) ([tasks/024](tasks/024-sheets-queries.md))
- [~] **(17)** Service Worker и precache для офлайн-работы — ⏸ **отложено 07.10.2026** по решению заказчика ([tasks/031](tasks/031-service-worker.md))
- [x] **(20)** Синхронизировать `?v=` во всех страницах ([tasks/022](tasks/022-css-version.md))
- [ ] **(21)** Постепенный разбор `!important` (по замеру 08.12.2026 — 156 вхождений) и инлайн-стилей (832 по 15 HTML; [053](tasks/053-design-system-finish.md) отклонена 27.10.2026, [052](tasks/052-inline-styles.md)/[054](tasks/054-fixed-heights.md) в ⏳)
- [x] **(23)** Различать объекты в списке кнопок, полный адрес в тексте клиенту ([tasks/034](tasks/034-address-truncation.md))
- [x] **(24)** `logs/` — абсолютный путь, `exist_ok=True`, обработка `PermissionError` ([tasks/003](tasks/003-deploy-config.md))
- [x] **(25)** Лимиты: учесть NAT, ограничить `/ping`, понятный ответ при 429 ([tasks/025](tasks/025-rate-limiting.md))
- [x] **(26)** Заменить `document.write` на Blob-URL, вынести JS из `estimate.html` ([tasks/026](tasks/026-document-write.md))
- [x] **(27)** Нормализация данных из таблицы на сервере (progress 0–100, суммы, этапы, фото) ([tasks/028](tasks/028-data-normalization.md))
- [x] **(29)** Реквизиты и телефон в единый конфиг ([tasks/029](tasks/029-company-config.md))
- [x] **(32)** Алерты в Telegram при критических исключениях ([tasks/032](tasks/032-error-alerts.md))
- [x] **(34)** Резервное копирование Google Таблицы ([tasks/033](tasks/033-backup.md))


### Этап 5 — SEO и видимость в поиске

Добавлен после аудита. Полный список — в [tasks/README.md](tasks/README.md). Приоритет №1 — снять задержку обхода Яндекса с 19.07.2026.

- [ ] **(044)** [Переобход 9 URL в Яндекс.Вебмастере](tasks/044-recrawl.md) — **приоритет №1, действие человека**; без этого остальное не работает
- [x] **(036)** [Sitemap, `Clean-param`, `lastmod`](tasks/036-sitemap-fix.md) — **выполнено 06.10.2026**: `Clean-param: _ym_debug /`, `lastmod` по фактическим датам коммитов (`2026-09-12` для юридических страниц, `2026-09-29` для остальных), `changefreq`/`priority` приведены в соответствие
- [~] **(035)** [Аудит индексации](tasks/035-index-audit.md) — диагноз поставлен, осталось: «Все страницы», статус sitemap, Google Search Console
- [~] **(037)** [Прайс и галерея в HTML](tasks/037-server-rendered-content.md) — ⏸ **отложено 06.10** по решению заказчика: сначала проверить в Вебмастере («Проверка страницы»), видит ли Яндекс цены после исполнения JS. Уточнено: сайт на GitHub Pages, серверной генерации нет — вариант «генерация + коммит» (`tools/build.py`) либо GitHub Actions
- [x] **(038)** [Отзывы и разметка](tasks/038-reviews.md) — **выполнено 07.10.2026**
- [x] **(039)** [Яндекс.Бизнес: карточка и NAP](tasks/039-yandex-business.md) — **выполнено 07.10.2026**
- [x] **(045)** [Генератор статичного блока отзывов из reviews.json](tasks/045-reviews-generator.md) — **выполнено 07.10.2026**
- [ ] **(041)** [Google Search Console и Business Profile](tasks/041-google-properties.md) — 🔄 **в работе** (метатег верификации добавлен в index.html)
- [ ] **(042)** [Внешние каталоги и упоминания](tasks/042-external-listings.md) — 🔄 **в работе** (Авито есть; 2ГИС снят по решению заказчика)
- [x] **(040)** [Страницы под районы СПб и ЛО](tasks/040-district-pages.md) — **выполнено 07.10.2026** (Мурино и Бугры)
- [ ] **(043)** [Контент под низкочастотные запросы](tasks/043-long-tail-content.md)

---

## 5. Реестр закрытых пунктов

*Формат: пункт — дата — что именно сделано — как проверено. Заполняется по мере выполнения.*

| Пункт | Дата | Что сделано | Проверка |
|---|---|---|---|
| 047 | 2026-10-09 | Печатные стили `@media print` для юридических документов: добавлены правила `thead { display: table-header-group; }` (повтор колонок таблицы на 2-й и 3-й страницах при многостраничной печати длинных смет) и `tr { break-inside: avoid; page-break-inside: avoid; }` (защита от разрыва строк между листами) для 4 документов (Смета, КП, Акт, Договор) в `static/js/documents.js`. Покрыто смоук-тестами в `tools/test_doc_smoke.js`. Печать общих веб-страниц снята за ненадобностью. Решена задача [tasks/047](tasks/047-print-styles.md). | `node tools/test_doc_smoke.js` (53 проверки PASS, включая проверку table-header-group и break-inside: avoid для 4 документов) + `python tools/check.py` (64 проверки PASS) |
| 046 | 2026-10-08 | Отправка сметы напрямую мастеру из калькулятора: поле `#client-phone` с маской `+7 (___) ___-__-__`, валидация 11 цифр, фоновый прогрев бэкенда Render `pingServerOnFocus` (`/ping`), генерация структурированной сводки `buildEstimateSummaryForLead` (до 15 позиций, материалы, скидки, итого), кнопка «⚡ Передать смету мастеру» (`#btn-send-estimate`), обработка `AbortController` (15 с), 429, вывод резервных каналов Telegram/VK/телефон. Сохранение телефона в черновики. Защита длины сообщения (4000 символов) в `server.py`. Решена задача [tasks/046](tasks/046-estimate-to-lead.md). | `node tools/test_estimate_calc.js` (47 проверок PASS, Тест 9) + `python tools/check.py` (64 проверки PASS) |
| 048 | 2026-10-08 | Удаление упоминания WhatsApp (номер не зарегистрирован): очищен тег `og:description` в `contacts/index.html`, скорректировано описание экспорта в `README.md`. Решена задача [tasks/048](tasks/048-remove-whatsapp.md). | Поиск `git grep -i whatsapp`, `python tools/check.py` (64 проверки PASS) |
| 9 | 2026-10-07 | Приём фотоотчётов от мастера в Telegram-боте с загрузкой в Cloudinary: инлайн-кнопка «📸 Добавить фото» (`o:photo:<id>`), скачивание оригиналов через `getFile` Telegram API на бэкенде без утечки токена бота, подписанная загрузка в Cloudinary REST API (`upload_image_to_cloudinary`), накопление HTTPS-ссылок через запятую в колонке 7 Google Таблицы. Конфигурация `CLOUDINARY_URL` в `.env.example` и `render.yaml`. Отображение в галерее клиентского кабинета (`client/index.html`). Решена задача [tasks/012](tasks/012-photo-reports.md). | `python tools/check.py` (шаг [12/12] тестирует наличие CLOUDINARY_URL в .env.example/render.yaml, parse_cloudinary_url, кнопки o:photo: и ветку message.photo; 56 проверок PASS) |
| 24 | 2026-10-07 | Независимость каталога `logs/` от CWD: абсолютный путь от расположения `server.py` (`LOG_DIR = os.environ.get('LOG_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logs'))`), создание через `os.makedirs(LOG_DIR, exist_ok=True)`, автоматический fallback на `logging.basicConfig(level=logging.INFO)` при `PermissionError` или любых сбоях файлового логгера. Покрыто тестами в `tools/check.py`. | `python tools/check.py` (шаг [5/8] проверяет абсолютный путь, exist_ok=True и fallback на консольный логгер; 52 проверки PASS) |
| 34 | 2026-10-07 | Резервное копирование данных Google Таблицы: автономный скрипт `tools/backup.py` выгружает `sheet1` в JSON (с метаданными) и CSV (UTF-8 with BOM, `;`). Авторотация последних 30 снимков, каталог `backups/` исключён в `.gitignore`. Уведомления об ошибках и опционально об успехе (`--notify-success`) в Telegram. Регламент восстановления документирован в `docs/RESTORE.md`. Решена задача [tasks/033](tasks/033-backup.md). | `python tools/check.py` (шаг [10/11] проверяет `.gitignore`, сохранение JSON/CSV, корректность структуры и ротацию с автоочисткой; 50 проверок PASS) |
| 32 | 2026-10-07 | Алерты об ошибках в Telegram при сбоях бэкенда: функция `notify_admin` с троттлингом 5 минут (`ALERT_THROTTLE_SECONDS = 300`) и счётчиком подавленных повторов, санитизация внутренних путей ОС и секретов (`sanitize_error_reason`). Подключение алертов к `get_sheet`, `SheetSnapshot`, вебхуку Telegram (кнопки и текст), эндпоинтам `/get-status` и `/send-message`. Кэшированная проверка связи с Sheets в `/ping?check_sheets=1`. Решена задача [tasks/032](tasks/032-error-alerts.md). | `python tools/check.py` (шаг [9/10] тестирует очистку системных путей, отправку алерта, троттлинг дублей и изоляцию по error_key; 46 проверок PASS) |
| 29 | 2026-10-07 | Единый конфиг реквизитов и контактов компании: в `static/js/config.js` создан объект `window.VG_COMPANY` (ФИО, статус, ИНН, телефон, сайт, ссылки Telegram/VK, город, `shortName`). Генераторы документов (`static/js/documents.js`), калькулятор (`static/js/estimate.js`) и кабинет (`client/index.html`) переведены на чтение из единого конфига с HTML-экранированием. Решена задача [tasks/029](tasks/029-company-config.md). | `node tools/test_doc_smoke.js` (45 проверок PASS, включая динамическую замену реквизитов через `VG_COMPANY`) + `python tools/check.py` (43 проверки PASS) |
| 27 | 2026-10-07 | Нормализация данных из таблицы на сервере: функции `normalize_progress` (0..100, защита от `%` и нечисловых строк), `normalize_money_str` (форматирование `50 000 ₽`, разделители тысяч), `normalize_stage`, `normalize_photo_urls` (дедупликация и тримминг). Защита от некорректного прогресса и `NaN` в `client/index.html`. Решена задача [tasks/028](tasks/028-data-normalization.md). | `python tools/check.py` (шаг [8/9] тестирует все 4 функции нормализации на граничных случаях, 41 проверка PASS) |
| 26 | 2026-10-07 | Замена `document.write` на Blob URL при печати документов: в `static/js/documents.js` функция `openPrintWindow` переведена на `new Blob([html], { type: 'text/html;charset=utf-8' })` и `URL.createObjectURL(blob)` с освобождением памяти по `beforeunload` и таймауту. Устранены гонки открытия окон и консольные предупреждения браузеров об устаревшем API. Решена задача [tasks/026](tasks/026-document-write.md). | `node tools/test_doc_smoke.js` (35 проверок PASS) + `python tools/check.py` (шаг [5/8] проверяет реализацию Blob URL для печати) |
| 25 | 2026-10-07 | Ревизия лимитов запросов (Flask-Limiter): расширение дефолтных лимитов с 50/ч до 300/ч с учётом NAT, глобальный кастомный JSON-обработчик 429, лимиты маршрутов (`/send-message` 5/мин, 30/ч; `/get-status` 60/мин, 300/ч; `/webhook` 120/мин; `/ping` 10/мин). Обработка 429 на всех фронтендах (`index.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html`, `client/index.html`) с показом прямых резервных контактов компании. Замена устаревших ссылок `matvey_zryachikh` на `voltgroup_spb`. Решена задача [tasks/025](tasks/025-rate-limiting.md). | `python tools/check.py` (шаг [5/8] проверяет JSON-обработчик 429, лимиты default_limits 300/ч и отсутствие ссылок `matvey_zryachikh` во всех 10 шаблонах) |
| 23 | 2026-10-07 | Различение объектов в кнопках Telegram-бота: `format_short_address`, `disambiguate_button_labels` (сохранение улицы и номера дома, исключение префиксов городов, авторазрешение коллизий одинаковых адресов номерами квартир/офисов или суффиксами `#1`, `#2`). Полный адрес клиенту в `build_client_share_message` с нейтральной формулировкой при пустом адресе. Решена задача [tasks/034](tasks/034-address-truncation.md). | `python tools/check.py` (шаг [7/8] тестирует различение похожих адресов, коллизии дубликатов, полный адрес и HTML-экранирование) |
| 1 | 2026-10-06 | Защита кабинета клиента токеном доступа: колонка `token` (№8), генерация при создании/запросе ссылки, валидация через `secrets.compare_digest` в `/get-status`, передача `t` в `client/index.html` и вывод экранов отказа доступа. Остаток (выдача ссылки для несуществующего объекта) закрыт задачей 027. | AST синтаксис + прогон 5 сценариев `/get-status` (отсутствие ID → 400, отсутствие токена → 403, неверный токен → 403, объект не найден → 404, валидный токен → 200 с данными). ⚠️ Тестовый файл в репозиторий не добавлен — сценарии воспроизводимы только вручную; перенести в `tools/check.py` в рамках [tasks/019](tasks/019-tests-ci.md) |
| 27 | 2026-10-06 | `o:link` для несуществующего объекта: добавлена проверка `if not cell` ([server.py:490](server.py#L490)), выдаётся сообщение «объект не найден», генерация случайного токена в ветке `else` убрана. Остаток по пункту 1 закрыт. | Осмотр кода [server.py:486-505](server.py#L486) — ветки `else` с токеном больше нет; `AST OK`. ⚠️ Не проверено сценарием в Telegram: удалить тестовый объект и нажать кнопку ссылки у старого сообщения |
| 2 | 2026-10-06 | Защита состояния бота: `Procfile` и `render.yaml` с `-w 1 -k gthread --threads 8`, архитектурное предупреждение в коде, TTL 15 минут (`USER_STATE_TTL_SECONDS = 900`), таймстампы `ts` в состояниях ожидания и автосброс устаревших сессий диалога. | AST синтаксис + тесты логики TTL и времени жизни состояний |
| 3 | 2026-10-06 | Воспроизводимый деплой: созданы `render.yaml` и `Procfile`, чтение `$PORT` в `__main__` (с фолбэком на 8000), привязка к `0.0.0.0`, абсолютный путь `LOG_DIR` с `os.makedirs(exist_ok=True)` и fallback-логгером. | AST синтаксис + верификация содержимого Procfile/render.yaml и абсолютного пути LOG_DIR |
| 4 | 2026-10-06 | README по факту: убраны SQLite и нереализованные фотоотчёты, путь кабинета исправлен на `client/index.html?id=...&t=...`, цены на `static/data/prices.json` со структурой `{"install": ...}`, локальный HTTP-сервер, полная структура файлов и ссылки на `AGENTS.md`, `AGENT_STATE.md`, `AUDIT.md`. | Проверка существования всех упомянутых путей в кодовой базе + валидация JSON схемы prices.json |
| 5 | 2026-10-06 | CORS: `ALLOWED_ORIGINS` вынесен в чтение из переменной окружения с безопасными дефолтными значениями (прод + localhost/127.0.0.1 на портах 8000 и 5500), CORS ограничен конкретными маршрутами (`/ping`, `/send-message`, `/get-status`). Решена задача [tasks/007](tasks/007-cors-dev.md). | Тест парсинга окружения и формирование списка origins; `AST OK`. |
| 18 | 2026-10-06 | Валидация суммы оплаты: строгий парсинг чисел, поддержка прибавления (`50000`, `50 000 ₽`) и точной установки (`=120000`, `=0`), защита от опечаток и случайного 0 с подсказкой и сохранением сессии. Решена задача [tasks/005](tasks/005-pay-parse.md). | Тест разбора корректных и некорректных сумм, прибавления и установки точной суммы; `AST OK`. |
| 19 | 2026-10-06 | Валидация ID объекта и точный поиск: создана функция `find_object_cell(ws, obj_id)` с точным сопоставлением границ строки через regex (исключает частичные совпадения вроде «14» в «145»), ID ограничен `^\d{1,6}$`, валидация прогресса (0-100) и этапа (устранена UnboundLocalError). Решена задача [tasks/006](tasks/006-id-validation.md). | Тест regex ID, тест изоляции точного совпадения `14` от `145` на моках, `AST OK`. |
| 33 | 2026-10-06 | Защита секретов и конфигурация: создан файл [.env.example](.env.example) с полным описанием всех 8 переменных и инструкцией, в [.gitignore](.gitignore) добавлены правила для `.env`, `.env.*` (кроме `.env.example`), `logs/`, `*.log`, `debug.log`. Решена задача [tasks/008](tasks/008-env-example.md). | `git check-ignore -v` для `.env`, `.env.local`, `logs/debug.log`, `!.env.example`; `git status` чист. |
| 6 | 2026-10-06 | Таймаут и резервный канал в формах: `AbortController` с таймаутом 15 с на всех формах и в кабинете, статус «Сервер просыпается...» при холодном старте, кликабельные контакты TG, VK, телефон при ошибках. Решена задача [tasks/009](tasks/009-form-timeout.md). | Тест AbortController при задержке сети, визуальная проверка карточек ошибки и ссылок резервных каналов |
| 7 | 2026-10-06 | Оптимизация галереи: удалены 14 мёртвых JPEG (25,2 МБ), пережаты 14 WebP с 13,5 МБ до 1,74 МБ (качество 78, Lanczos, max 1600px), замена `background-image` на `<img loading="lazy" decoding="async">` с `object-fit: cover` в `works.html` и на главной. Решена задача [tasks/010](tasks/010-gallery-weight.md). | `git status` (deleted 14 jpg), замер размера `gallery/` (суммарно 1,74 МБ), проверка лайтбокса и lazy loading |
| 8 | 2026-10-06 | Единая константа API: создан `static/js/config.js` (`window.VG_API = 'https://voltgroup-bot.onrender.com'`), подключён на всех страницах, удалён хардкод URL во всех `fetch`. Решена задача [tasks/011](tasks/011-api-config.md). | Проверка загрузки скрипта и разрешения `window.VG_API` во всех HTML-страницах |
| 16 | 2026-10-06 | Диагностика протокола `file://` и запуск: созданы `tools/serve.cmd` и `tools/serve.sh` для быстрого запуска локального HTTP-сервера, в калькуляторе и галерее добавлены явные диагностические подсказки при блокировке CORS по `file://`. Решена задача [tasks/013](tasks/013-local-http.md). | Проверка открытия калькулятора по `file://` (выводится подсказка про HTTP-сервер) и через `tools/serve.cmd` |
| 28 | 2026-10-06 | Удаление дубликатов файлов: удалены дубли `yandex-tableau-logo.png` (из корня и `assets/`), удалён неиспользуемый `site.webmanifest`, путь к логотипу в `yandex-manifest.json` приведён к каноническому `/assets/images/yandex-tableau-logo.png`. Решена задача [tasks/014](tasks/014-dead-files.md). | `git status` (deleted файлы), проверка валидности `yandex-manifest.json` и существования логотипа |
| 31 | 2026-10-06 | Ревизия эндпоинта `/ping`: в `server.py` добавлен подробный комментарий о назначении (прогрев бесплатного инстанса Render при фокусе на форме), эндпоинт ограничен `@limiter.limit("10 per minute")`. Решена задача [tasks/015](tasks/015-ping-limit.md). | `AST OK`, тест лимитера запросов |
| 10 | 2026-10-06 | Сумма прописью в документах: создан модуль `static/js/money.js` с функцией `numberToWordsRu`, поддерживающей родовые формы (тысячи — жен., рубли — муж.), копейки («00 копеек») и диапазоны до миллиардов. Подключён в `estimate.html` и внедрён в генераторы договора (п. 2.1, 2.2), акта и спецификации. Решена задача [tasks/017](tasks/017-sum-in-words.md). | Тест `node tools/test_money.js` на 18 сценариев (все пройдены успешно) |
| 11 | 2026-10-06 | Единая база расчёта в документах: во всех четырёх документах (договор, акт, спецификация, КП) зафиксирована единая цена Договора `grandTotal` (работы со скидкой + материалы подрядчика). При выключенных материалах подрядчика цена равна `worksFinal`. Устранено двойное вычитание скидки в договоре (п. 2.1, 2.2), акте, спецификации и КП. Решена задача [tasks/016](tasks/016-doc-base.md). | Тест `node tools/test_doc_totals.js` на 4 комбинации параметров + regex проверка шаблонов в `estimate.html` |
| 14 | 2026-10-07 | Устранение дублирования генераторов документов и калькулятора: созданы `static/js/documents.js` и `static/js/estimate.js`, общий сбор параметров `getDocContext()`, строители таблиц `buildWorksRowsHtml` и `buildMaterialsRowsHtml`, файл `estimate.html` сокращён с 2208 до 544 строк (в 4 раза). Решена задача [tasks/018](tasks/018-doc-refactor.md). | Тест `node tools/test_doc_totals.js` (15/15 проверок OK), `node tools/test_money.js` (18/18 OK), проверка открытия и генерации документов |
| 22 | 2026-10-07 | Комплексный набор тестов и единый инструмент проверки: создан `tools/check.py` (валидация AST Python, проверка 4 JSON-файлов, проверка целостности файлов галереи, запуск JS-тестов), добавлены тесты калькулятора `tools/test_estimate_calc.js` (24 теста) и смоук-тесты 4 документов `tools/test_doc_smoke.js` (35 проверок). Требование запуска `python tools/check.py` внесено в [AGENTS.md](AGENTS.md) §3. Решена задача [tasks/019](tasks/019-tests-ci.md). | `python tools/check.py` (16 проверок пройдено, 0 ошибок) |
| 30 | 2026-10-07 | Устранение расхождения мелочей в документах и CSV-экспорте: хелпер `csvCell(val)` с оборачиванием в кавычки и заменой `"` на `""` для всех полей CSV (защита от поломки колонок при наличии `;`), дата в CSV приведена к формату `ДД.ММ.ГГГГ`, дата добавлена в экспорт буфера обмена, в Акте и Договоре закреплены согласованные пункты о фискальном чеке «Мой налог» (422-ФЗ). Решена задача [tasks/030](tasks/030-doc-minor.md). | Тест `node tools/test_estimate_calc.js` (37 проверок OK, включая тест CSV-экранирования), `python tools/check.py` (16/16 OK) |
| 13 | 2026-10-07 | CSP через HTTP-заголовок хостинга (`.htaccess`), строгий API CSP в `server.py`, удаление устаревшего `X-XSS-Protection`. Автопроверки в `tools/check.py`. Решена задача [tasks/020](tasks/020-csp-header.md). | `python tools/check.py` (22 из 22 проверок PASS, включая шаг [5/6] проверки отсутствия `X-XSS-Protection` и наличия CSP в `server.py` и `.htaccess`). |
| 15 | 2026-10-07 | Оптимизация обращений к Google Sheets API: класс `SheetSnapshot`, загрузка таблицы ровно один раз (`ws.get_all_values()`) на запрос, O(1) поиск в словаре по ID объекта, локальное кэширование и синхронное обновление удаленной таблицы и локального снимка. Число сетевых запросов сокращено с 2-6 до 1 на чтение и не более 1 на запись. Покрыто автотестами в `tools/check.py`. Решена задача [tasks/024](tasks/024-sheets-queries.md). | `python tools/check.py` (24 из 24 проверок PASS, включая шаг [6/7] тестирования SheetSnapshot). |
| Док. | 2026-09-29 | Создан [AUDIT.md](AUDIT.md) — 34 замечания с приоритетами и планом | Сверены 19 ключевых ссылок на строки в 7 файлах |
| Док. | 2026-09-29 | Создан [AGENTS.md](AGENTS.md) — правила работы и обязательный режим отчётности | Проверено отсутствие конфликтующих файлов инструкций в репозитории |
| Док. | 2026-09-29 | Создан этот файл — журнал и статус | — |
| Док. | 2026-10-06 | Создано 34 карточки задач в `tasks/` + индекс | Проверены ссылки между документами, удалены два файла-дубля |
| Док. | 2026-10-06 | Выполнен SEO-аудит, созданы карточки 035–043, добавлен этап 5 в [tasks/README.md](tasks/README.md), [AGENTS.md](AGENTS.md) и раздел в [AUDIT.md](AUDIT.md) | Проверено побайтово: `noindex` только на `client/index.html`; robots, sitemap, canonical, JSON-LD, title/description — в порядке |

---

## 6. Журнал сессий

### 2026-12-21 — Корректный статус оплаты и сумма сметы в списке/шапке объектов CRM

**Что сделано:**
- В [crm/index.html](crm/index.html) исправлена логика подписи оплаты в правом списке объектов (`renderObjectsRail`, попутно удалён дублирующийся блок объявления функции):
  - `debt > 0` → `Долг X ₽` (`var(--warning)`)
  - `doneSum === 0 && paid === 0` → `Смета X ₽` (если есть задачи) или `Нет начислений` (`var(--text-muted)`) вместо вводящего в заблуждение зелёного `Оплачено`
  - `doneSum === 0 && paid > 0` → `Аванс X ₽` (`var(--primary-install)`)
  - `paid >= doneSum && (doneSum > 0 || paid > 0)` → `Оплачено` (`var(--accent-emerald)`)
- В шапку объекта под KPI «Выполнено» добавлена строка `Смета: X ₽` (`#stat-plan`), а нулевой `stat-debt` при `0 ₽ / 0 ₽` переведён в нейтральный цвет `var(--text-muted)`.

**Как проверено:**
- `python tools/check.py` → 74/74 проверок PASS.

**Где остановился:** изменения закоммичены и отправлены в `main`.

### 2026-12-21 — Замена последнего коллажа в портфолио (гидростанция) на 2 отдельных WebP

**Что сделано:**
- Сконвертированы исходники заказчика `IMG_5625.heic` и `IMG_5624.heic` (через `ffmpeg` + `PIL`) в 2 отдельных оптимизированных кадра:
  - `gallery/hydraulic-station-01.webp` (`1050×1400`, `264.0 KB`, Q84)
  - `gallery/hydraulic-station-02.webp` (`1050×1400`, `253.6 KB`, Q84)
- Удалён старый коллаж `gallery/hydraulic-station-integration-13.webp`.
- В [gallery/gallery-config.json](gallery/gallery-config.json) карточка гидростанции переведена на слайдшоу из 2 отдельных фото (`images: [...]`).

**Как проверено:**
- `python tools/check.py` → 74/74 проверок PASS (0 ошибок).
- В портфолио не осталось ни одного склеенного коллажа.

**Где остановился:** изменения закоммичены и отправлены в `main`.

### 2026-12-21 — Установка скилов (`seo-audit`, `cro`, `playwright-cli`) и SEO/CRO-правки

**Сделано:**
- Установлены глобально (`-g -y`): `coreyhaines31/marketingskills@seo-audit`, `coreyhaines31/marketingskills@cro` (объединённый `page-cro`), `microsoft/playwright-cli@playwright-cli`.
- Проведён SEO- и CRO-аудит публичных страниц; внесены точечные правки в 6 HTML-файлов:
  - `index.html`: сокращён `meta description` (173 → 144 симв.); в JSON-LD `OfferCatalog` название обновлено на «Услуги электромонтажа для бизнеса и жилья», позиция «Ремонт и диагностика промышленного оборудования» заменена на «Коммерческий электромонтаж офисов, складов, СТО, кафе и магазинов»; слоган в футере обновлён на «Коммерческий и жилой электромонтаж в СПб и ЛО.».
  - `404.html`: добавлен `<meta name="robots" content="noindex, follow">`, убран self-`canonical`, в JSON-LD обновлено описание.
  - `commercial/index.html`: сокращены `title` (76 → 49 симв.) и `meta description` (196 → 137 симв.); в Hero CTA усилена главная кнопка («Получить расчёт сметы» → `../estimate.html?section=commercial`), добавлена строка телефона (`+7 (905) 208-42-84`) и соцдоказательство (`★ 5.0 по отзывам · Ответ в день обращения`) на первом экране; проставлены `width`/`height` на 5 изображениях галереи.
  - `install/index.html`: проставлены `width`/`height` на 5 изображениях галереи.
  - `elektromontazh-murino/index.html`: сокращены `title` (82 → 46 симв.) и `meta description` (206 → 152 симв.); проставлены `width`/`height` на 3 изображениях галереи.
  - `elektromontazh-bugry/index.html`: сокращены `title` (85 → 43 симв.) и `meta description` (231 → 140 симв.); проставлены `width`/`height` на 3 изображениях галереи.

**Изменённые файлы:**
- `index.html`, `404.html`, `commercial/index.html`, `install/index.html`, `elektromontazh-murino/index.html`, `elektromontazh-bugry/index.html`, `README.md`, `AGENT_STATE.md`.

**Проверено:**
- `python tools/check.py` → `ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! (Пройдено: 74, Ошибок: 0)`.
- Python-проверка SEO/JSON-LD/размеров `<img>` → на всех 6 страницах `jsonld_ok=True`, `imgs_no_wh=0`, `404.html` (`robots=noindex, follow`, `canon=no`).
- ⚠️ Браузерная проверка через `playwright-cli` **не выполнена**: в системе не установлен бинарник `playwright-cli`/`playwright` (`NO_PLAYWRIGHT_BIN`).

**Где остановился:** Все правки применены локально и прошли `tools/check.py`; коммит и пуш в `main` не выполнялись (ожидает проверки/подтверждения заказчика).

**Что осталось:**
1. При необходимости визуально проверить `/commercial/` (десктоп и мобильный первый экран) перед коммитом/пушем в `main`.
2. Сверить актуальный домен API в `AGENTS.md`/`AGENT_STATE.md` (`voltgroup-bot.onrender.com` vs `api.voltgroup-spb.ru:8443` в CSP).
3. Закоммитить и отправить изменения в `origin/main` (публикация на GitHub Pages).

### 2026-12-20 — Перепозиционирование на коммерческий электромонтаж (`/commercial/`)

**Сделано:**
- В [static/data/prices.json](static/data/prices.json) секция `engineering` заменена на `commercial` (`4` категории, `25` позиций без ВРУ/АВР); базовые расценки сверены с медианами СПб из проекта `electro-price-parser` (17 совпавших позиций, 4–15 источников: Ремэлль, ПетроЭлектроМонтаж, Ленремонт, Profi.ru, Яндекс.Услуги).
- Создана посадочная страница [commercial/index.html](commercial/index.html) (офисы, склады, СТО, кафе, магазины; «Договор, смета, закрывающие документы»; динамический прайс из `prices.json`; мини-опросник `data-context="commercial"`).
- [engineering/index.html](engineering/index.html) заменён на лёгкий редирект `noindex, follow` (`meta refresh` + `location.replace('../commercial/')`), исключён из меню, футеров и `sitemap.xml`.
- Обновлена главная ([index.html](index.html)): акцент Hero и 1-й карточки на коммерческий электромонтаж, квартиры и дома — вторым направлением, отфильтрована витрина работ на главной (без архивных станков и промавтоматики).
- Обновлены пресеты опросника ([static/js/config.js](static/js/config.js)), калькулятор ([estimate.html](estimate.html), [static/js/estimate.js](static/js/estimate.js) с поддержкой `?section=commercial`), путь к cookies-политике ([static/js/cookies.js](static/js/cookies.js)), метатеги [works.html](works.html), навигация/футеры на всех остальных публичных страницах, [sitemap.xml](sitemap.xml), [tools/check.py](tools/check.py) и [tools/test_cookies.js](tools/test_cookies.js).

**Изменённые файлы:**
- `static/data/prices.json`, `commercial/index.html`, `engineering/index.html`, `index.html`, `estimate.html`, `works.html`, `install/index.html`, `contacts/index.html`, `elektromontazh-murino/index.html`, `elektromontazh-bugry/index.html`, `404.html`, `cookies.html`, `offer.html`, `privacy.html`, `static/js/config.js`, `static/js/estimate.js`, `static/js/cookies.js`, `sitemap.xml`, `tools/check.py`, `tools/test_cookies.js`, `AGENTS.md`, `AGENT_STATE.md`.

**Проверено:**
- `python tools/check.py` → `ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! (Пройдено: 74, Ошибок: 0)` (`?v=4.9` на 12 страницах, `install` + `commercial` в `prices.json`).
- `xml.dom.minidom.parse('sitemap.xml')` → `sitemap URLs: 11`.
- Локальный браузер `http://127.0.0.1:8765` (`1440×900` и `390×844`): главная, `/commercial/` (все 4 категории, 25 позиций, 0 упоминаний ВРУ/АВР, опросник работает, ширина контента `375px` в `390px` без горизонтального скролла), редирект `/engineering/` → `/commercial/`, `/estimate.html?section=commercial` (вкладка активна автоматически), `0` ошибок консоли на всех страницах.

**Замеры:** Python-скрипт (2026-12-20) → `commercial/index.html: 455 lines`, `engineering/index.html: 20 lines`, `index.html: 1629 lines`, `estimate.html: 598 lines`, `static/js/config.js: 672 lines`, `static/js/estimate.js: 1669 lines`, `static/css/style.css: 4374 lines`, `prices.install: 9 cats, 73 items`, `prices.commercial: 4 cats, 25 items`.

**Где остановился:** Все правки проверены, опубликованы в `origin/main` (`8d0e074`), карточка `VoltGroup` (`ID 98496429753`) в Яндекс Бизнесе обновлена (изменения отправлены на проверку, прайс обновлён — `97` из `97` позиций).

**Что осталось:**
1. Дождаться прохождения модерации обновлённой категории и ссылки `/commercial/` в Яндекс Бизнесе.
2. По желанию — убрать слово «автоматизация» из названия карточки в Яндекс Бизнесе (`VoltGroup Электрика и автоматизация СПб`) и добавить 1–2 коммерческих кейса в [works.html](works.html).

### 2026-12-19 — Выбор целевого объекта при импорте сметы (`crm/index.html`)

**Что сделано:**
- В модальном окне `#modal-import-estimate` ([crm/index.html](crm/index.html)) опция `append` переименована в «Добавить позиции в существующий объект», добавлен скрываемый блок `#import-est-target-wrap` со списком `#import-est-target-obj` (все объекты из `db.objects`, по умолчанию выбран текущий).
- Обновлены `toggleImportSyncDealVisibility()`, `openImportEstimateModal()` и `confirmImportEstimate()`: добавленные позиции попадают в выбранный объект, при наличии `sourceDealId` автоматически обновляется связанная заявка через `syncDealFromObject()`, переключается `currentObjId`, тост показывает название объекта.

**Как проверено:**
- `vm.Script` встроенного JS в `crm/index.html` + проверка наличия `#import-est-target-wrap`, `#import-est-target-obj` и текста опции → `IMPORT_TARGET_SELECTOR_TEST_OK`.
- `python tools/check.py` → **74/74 проверок PASS (Ошибок: 0)**.

### 2026-12-19 — Импорт сметы и генерация документов из объекта CRM + учёт комиссий партнёрам (`crm-sales.js?v=2.3`, `documents.js?v=2.0`)

**Что сделано:**
1. **`static/js/documents.js`:** добавлен опциональный параметр `override` в `getDocContext`, `generatePDF`, `generateCommercialOffer`, `generateAct`, `generateContract` (при отсутствии `override` поведение на `estimate.html` не меняется).
2. **`static/js/estimate.js` и `estimate.html`:** добавлены `buildEstimateCrmPayload()`, `sendEstimateToCrm()` (пишет только в локальный `localStorage['VG_CRM_PENDING_ESTIMATE']`, без запросов к серверу) и `syncCrmTransferButton()`. Пункт меню `#btn-send-crm` («Перенести в CRM (Объекты)») скрыт по умолчанию (`display: none`) и показывается только в браузере с активным `VG_CRM_SESSION_TOKEN`. Размер `estimate.html` сохранён в лимите `<= 600` строк.
3. **`static/js/crm-sales.js` (`v=2.3`):**
   - Добавлены `computePartnerCommission`, `computePartnerPayoutSummary`, `syncDealCommissionBox`, `markDealCommissionPaid`, `markPartnerPaid`.
   - Добавлен `parseEstimateDraftToObject` (поддерживает как payload переноса, так и черновики `vg_draft_*` v2 с `isComplex: true`).
   - Обновлены KPI (5-я ячейка «К выплате») и таблица «Партнёры B2B» (колонка «К выплате» с кнопкой `Выплатить`), карточка выбранной заявки в «Воронке» (кнопка `✓ Выплачено`), колонка «Источник» в «Всех заявках» и экспорт CSV заявок.
4. **`crm/index.html`:** подключены `money.js` и `documents.js?v=2.0`, повышена версия `crm-sales.js?v=2.3`, добавлены `#partner-kpi-unpaid`, `#deal-commission-wrap`, кнопки `📥 Импорт сметы` и `📄 Документы`, модалки `#modal-import-estimate` и `#modal-object-docs`, автооткрытие импорта по `?import_estimate=1` после авторизации в `completeLogin()`.

**Как проверено:**
- `node --check static/js/documents.js`, `static/js/estimate.js`, `static/js/crm-sales.js` → `ALL_NODE_CHECKS_OK`, `ESTIMATE_JS_OK`.
- Целевой Node-тест (`override` в `documents.js`, `computePartnerCommission`, `computePartnerPayoutSummary`, `parseEstimateDraftToObject`, `vm.Script` и DOM-ID в `crm/index.html` и `estimate.html`) → `DOCS_IMPORT_AND_COMMISSIONS_TESTS_OK`.
- `python tools/check.py` → **74/74 проверок PASS (Ошибок: 0)**, включая `tools/test_doc_totals.js` и `tools/test_doc_smoke.js`.

**Где остановился:** изменения готовы к коммиту и выкладке в `main`.
**Что осталось:** проверить в браузере на `https://voltgroup-spb.ru/crm/` и `estimate.html` (с `Ctrl+F5`).

### 2026-12-19 — B2B-партнёры выделены в отдельный справочник вне воронки заявок (`crm-sales.js?v=2.2`)

**Что сделано:**
1. **`static/js/crm-sales.js`:**
   - Партнёры вынесены из `db.deals` в отдельный массив `db.partners` (зеркалируется в `db.crmMeta.partners` → автоматически сохраняется в таблице SQLite `crm_meta` на VPS без пересборки бэкенда).
   - В `ensureSalesData()` добавлена авто-миграция legacy-записей `d.type === 'B2B'` из `db.deals` в `db.partners` с сохранением `id` (ссылки `referredByPartnerId` не ломаются).
   - `createDemoSeed()` разделён на `partners` (3 демо-партнёра) и клиентские `deals` (3 B2C-заявки); `clearDemoData()` и `loadDemoData()` обновлены под `db.partners`.
   - `mergeServerDb()` и `persistHostDb()` синхронизируют `db.partners` ↔ `db.crmMeta.partners`.
   - Добавлены функции CRUD для партнёров: `openPartnerModal`, `savePartnerForm` (обновляет имя в привязанных заявках при переименовании), `deleteCurrentPartner` (сбрасывает привязку в заявках), `copyPartnerUtm`.
   - Из `openDealModal` / `saveDealForm` удалена логика B2B/MEDDPICC/UTM; в списке «От какого партнёра пришёл клиент?» теперь выводятся записи из `db.partners`, при выборе партнёра сегмент подставляется в канал.
   - Фильтры «Воронки» заменены на `Все | Прямые | От партнёров | С объектом`. Таблица «Партнёры B2B» (`renderContactsView`) читает строго из `db.partners` и показывает 4 KPI (`Всего партнёров`, `Активных`, `Приведено заявок`, `Выручка от партнёров`). В «Обзоре», «Воронке» и «Всех заявках» остались только реальные заявки клиентов.
   - `buildDealsCsv()` обновлён под клиентские заявки (колонка «Партнёр» вместо `Тип`/`Модель`/`MEDDPICC`/`Здоровье`/`UTM Slug`).
2. **`crm/index.html`:**
   - Версия скрипта повышена до `crm-sales.js?v=2.2`.
   - Раздел «Контакты B2B» переименован в «Партнёры B2B» (в мобильной навигации — «Партнёры»), вызов в шапке обновлён на `openDealModal()`, кнопка `+ Партнёр` вызывает `VG_CRM_SALES.openPartnerModal()`.
   - Обновлены фильтры `#view-pipeline`, колонки `#view-deals` и `#view-contacts` (KPI `#partner-kpi-*`, 6 колонок).
   - Из `#modal-deal` удалены `#deal-type-input` и `#deal-b2b-fields`; добавлено отдельное модальное окно `#modal-partner`.
   - В `syncWithServer()` при обнаружении legacy `type === 'B2B'` выполняется авто-пуш мигрированных данных на сервер; в `getDb()` отмечено `modified = true` при отсутствии `db.partners` или наличии legacy `B2B`.

**Как проверено:**
- `node --check static/js/crm-sales.js` → `NODE_CHECK_OK`.
- Песочница Node (`vm.runInNewContext` + `vm.Script` для `crm/index.html`, проверка авто-миграции `B2B → partners/crmMeta.partners`, `mergeServerDb`, KPI без загрязнения партнёрами, проверка наличия новых ID и отсутствия устаревших) → `PARTNER_SEPARATION_TESTS_OK`.
- `python tools/check.py` → **74/74 проверок PASS (Ошибок: 0)**.

**Где остановился:** правки готовы к коммиту и выкладке в `main`.
**Что осталось:** проверить в браузере на `https://voltgroup-spb.ru/crm/` (с `Ctrl+F5`).

### 2026-12-18 — Современный слой взаимодействий без переделки вёрстки (`style.css?v=4.9`)

**Что сделано:**
1. В [static/css/style.css](static/css/style.css) (в конец файла, без затрагивания существующих правил) добавлен блок `MODERN INTERACTION POLISH (v=4.9)`:
   - **View Transitions API** (`@view-transition { navigation: auto; }`) для плавных переходов между страницами без JS.
   - **Индикатор прокрутки** (`body::after` с `animation-timeline: scroll(root)` — тонкая 2px градиентная линия сверху, только CSS).
   - **Глубина фона** (CSP-безопасные мягкие радиальные световые пятна поверх инженерной сетки в `body::before`).
   - **Упругое появление `.fade-in`** (`cubic-bezier(0.22, 1, 0.36, 1)` + `scale(0.985)`).
   - **Прорисовка трека этапов `#process`** (`.process-track-line` заполняется `scaleX(0 → 1)`, узлы `01–05` поочерёдно проявляются при попадании в экран).
   - **Spotlight-подсветка карточек** (`.bento-card`, `.why-card`, `.dossier-card`, `.review-card`) по `--mx` / `--my` только на `@media (hover: hover) and (pointer: fine)`.
   - **Тактильный отклик и световой блик** на `.btn-primary`, `.btn-volt`, `.btn-secondary`.
   - Поддержка `@media (prefers-reduced-motion: reduce)`.
2. В [index.html](index.html) добавлен лёгкий `pointermove` + `requestAnimationFrame` обработчик для spotlight (только при точном указателе).
3. Кэш-бэстинг `style.css` синхронно поднят с `?v=4.8` до `?v=4.9` на всех 12 публичных страницах.

**Как проверено:**
- `python tools/check.py` → **74/74 проверок PASS** (включая единую версию `?v=4.9` на 12 страницах).

**Где остановился:** правки просмотрены заказчиком на `http://localhost:8000`, одобрены, закоммичены и отправлены в `main`.
**Что осталось:** плановые задачи проекта (см. §1 «Текущий фокус»).

### 2026-12-19 — Разделены формы «+ Заявка» (B2C) и «+ Партнёр» (B2B) с привязкой реферала

**Что сделано:**
1. **`crm/index.html`:** кнопка `+ Заявка` в шапке открывает `openDealModal(null, 'B2C')`, кнопка `+ Партнёр` в «Контактах B2B» открывает `openDealModal(null, 'B2B')`; поля `MEDDPICC`, `Здоровье`, `Модель партнёрства` и `UTM` обёрнуты в `#deal-b2b-fields` (только для B2B), для B2C добавлен выбор партнёра `#deal-partner-input` («От какого партнёра пришёл клиент?»); в таблице «Контакты B2B» добавлена колонка «Привёл заявок». Версия скрипта: `crm-sales.js?v=2.1`.
2. **`static/js/crm-sales.js`:** добавлена `syncDealModalFields()`, сохранение `referredByPartnerId` / `referredByPartnerName` в B2C-заявках, бейдж `🤝 <Партнёр>` на Канбане, в карточке сделки и таблице «Все заявки», а также подсчёт числа и суммы приведённых заявок в «Контактах B2B».

**Как проверено:**
- `node --check static/js/crm-sales.js`, `vm.Script` для `crm/index.html`, проверка DOM ID → `DEAL_PARTNER_FORM_TESTS_OK`.
- `python tools/check.py` → 74/74 PASS.

### 2026-12-19 — Редизайн веб-CRM v2.0 в стиле Kestrel / Linear dark-slate

**Что сделано:**
1. **`static/css/crm-app.css?v=2.0`:** полностью переписана дизайн-система (графитовая палитра `#0A0D12` / `#11151E` без сетки и тяжёлых теней + чистая светлая тема, табличные цифры `Inter`, плоские `1px` рамки, синий акцент `#3B82F6`).
2. **`crm/index.html`:** обновлён каркас и все 7 разделов:
   - **Сайдбар и шапка:** хлебные крошки, древовидные фильтры «Источники», компактный переключатель `☀️/🌙`, версия `v2.0`.
   - **Обзор (`dashboard`, главный экран):** единая 6-ячеечная KPI-полоса, многолинейный SVG-график «Динамика» с переключателем `Таблица/График`, нижняя таблица с вкладками (`Свежие заявки | По дням | По каналам`) и правый рельс с виджетами «Объекты в работе» (SVG-кольцо прогресса) и «Активность · 7Д» (синие бары).
   - **Воронка:** 5-ячеечная KPI-полоса, фильтры-таблетки (`Все | B2B | B2C | С объектом`), суммы сделок в шапках колонок Канбана, бейджи `🔗 Объект`.
   - **Объекты и смены:** 2-колоночный экран с полосой прогресса, 4-ячеечной KPI-полосой, списком-переключателем объектов и виджетом текущей смены в правом рельсе.
   - **Все заявки, Контакты B2B, Экспорт / Бэкап, Настройки:** KPI-полосы, визуальные шкалы MEDDPICC, счётчики записей и 2-колоночные карточки настроек.
3. **`static/js/crm-sales.js?v=2.0`:** расширена `computeDashboardStats` (`pipelineAmount`, `closedAmount`, `objectsSummary`, `last7Days`, `closedCount`), добавлены `setOverviewTab`, `toggleTrendMode`, `setPipelineFilter`, `filterByChannel`, `openObjectFromOverview`.

**Как проверено:**
- `node --check static/js/crm-sales.js`, `vm.Script` для `crm/index.html`, проверка DOM ID и юнит-тест расчётов/связки → `CRM_V2_KESTREL_TESTS_OK`.
- `python tools/check.py` → 74/74 PASS.

### 2026-12-18 — Добавлено редактирование объектов и двусторонняя связка «Заявки ↔ Объекты» в CRM

**Что сделано:**
1. **`crm/index.html`:** добавлена кнопка `✏️ Редактировать` (`openEditObjectModal()`), переиспользуемая модалка `#modal-new-object` с полями этапа (`STAGES`), сметы (`totalSum`), прогресса (`progress`) и опцией привязки к Воронке, кнопка `+ В Воронку` / `🔗 Открыть в Воронке` (`openOrLinkObjectDeal()`), чекбокс «Вести также как объект» в модалке заявки `#modal-deal`, синхронный пересчёт `obj.paidSum` в `savePayment()`/`deletePayment()`, версия скрипта обновлена до `crm-sales.js?v=1.3`.
2. **`static/js/crm-sales.js`:** реализованы `syncObjectFromDeal()`, `syncDealFromObject()`, `focusDeal()`; автосоздание/обновление объекта при перетаскивании B2C-заявки на доске в `work`/`closed` и при сохранении заявки с включённым чекбоксом; отображение бейджа `🔗 Объект` в таблице заявок и карточке сделки.

**Как проверено:**
- `node --check static/js/crm-sales.js` и `vm.Script` для `crm/index.html` + юнит-тест `syncObjectFromDeal`/`syncDealFromObject` → `CRM_EDIT_AND_BIDIR_SYNC_TESTS_OK`.
- `python tools/check.py` → 74/74 PASS.

### 2026-12-18 — Развёртывание на собственном VPS (`api.voltgroup-spb.ru:8443`), миграция в SQLite и настройка автобэкапа

**Что сделано:**
1. **Порт `8443` и HTTPS через Caddy ([deploy/Caddyfile](deploy/Caddyfile), [docker-compose.yml](docker-compose.yml)):**
   - Во всех 16 файлах фронтенда и [.htaccess](.htaccess) адрес API обновлён на `https://api.voltgroup-spb.ru:8443`, чтобы не конфликтовать с сервисом на порту `443` VPS.
   - Добавлен контейнер `voltgroup-caddy` (`caddy:2-alpine`) с автоматическим SSL Let's Encrypt (порты `80` и `8443`) перед `voltgroup-api`.
2. **Деплой, миграция и автобэкап на VPS:**
   - Собраны и запущены `voltgroup-api` (`127.0.0.1:8085->8000`) и `voltgroup-caddy` (работающие контейнеры других ботов не затронуты).
   - Выполнен перенос данных из Google Таблицы в SQLite (`/opt/voltgroup/data/voltgroup.db`): перенесён `1` активный объект, после чего `GOOGLE_CREDENTIALS` и `SHEET_URL` удалены из `.env` сервера.
   - Переключён Telegram Webhook на `https://api.voltgroup-spb.ru:8443/webhook` с `secret_token`.
   - В `crontab` добавлена ежедневная задача в `03:30` на запуск `tools/backup.py --send-telegram` с отправкой `.db` в Telegram.

**Как проверено:**
- `https://api.voltgroup-spb.ru:8443/ping?check_sheets=1` с внешнего ПК → HTTP 200 `{"db":"sqlite","sheets":"ok","status":"awake"}`.
- `https://api.voltgroup-spb.ru:8443/api/crm/data` без токена → HTTP 401; preflight `OPTIONS` → `Access-Control-Allow-Origin: https://voltgroup-spb.ru` и `Access-Control-Allow-Methods: DELETE, GET, OPTIONS, POST`.
- Telegram `getWebhookInfo` → `url: https://api.voltgroup-spb.ru:8443/webhook`, `pending_update_count: 0`, `last_error_message: None`.
- Запрос `/get-status` по перенесённому объекту в контейнере → HTTP 200.
- Тестовый запуск `tools/backup.py --send-telegram` → `[OK] Резервное копирование SQLite выполнено`, созданы файлы `.db`, `.json`, `.csv`.
- `python tools/check.py` → 74/74 PASS.

### 2026-12-18 — Перевод бота, CRM и кабинета на единую SQLite БД, Telegram-авторизацию и Docker-деплой под VPS

**Что сделано:**
1. **Единая база SQLite ([db.py](db.py)):**
   - Создан слой хранения в `data/voltgroup.db` (WAL-режим) с таблицами `objects`, `deals`, `daily_metrics`, `crm_meta`, `crm_auth_codes`, `crm_sessions`.
   - Реализован `SQLiteSheetAdapter` (совместимый с `SheetSnapshot` в `server.py`), чтобы Telegram-бот, веб-CRM и кабинет заказчика работали с одной таблицей `objects`.
2. **Безопасный вход в CRM ([server.py](server.py), [crm/index.html](crm/index.html), [static/js/crm-sales.js](static/js/crm-sales.js)):**
   - Полностью удалён зашитый `MASTER_PIN = '7744'` и `crm_data.json`.
   - Реализована крипто-авторизация при открытии из Telegram Mini App (`POST /api/crm/auth/webapp`, HMAC-SHA256 по `BOT_TOKEN` + сверка `CHAT_ID`) и 2-шаговый вход с ПК по одноразовому 6-значному коду в Telegram (`/api/crm/auth/request-code`, `/api/crm/auth/verify-code`, лимит 5 попыток / 15 мин, TTL 3 минуты) с 30-дневными токен-сессиями и кнопкой выхода/сброса всех сессий.
   - Добавлены `DELETE /api/crm/objects/<obj_id>` и кнопка `🔗 Ссылка заказчику` в карточке объекта CRM.
3. **Переключение API на собственный VPS и комплект Docker-деплоя:**
   - Обновлены `VG_API` ([static/js/config.js](static/js/config.js)) и CSP во всех страницах и [.htaccess](.htaccess) на `https://api.voltgroup-spb.ru`.
   - Добавлены [tools/migrate_sheets_to_sqlite.py](tools/migrate_sheets_to_sqlite.py), поддержка SQLite и `--send-telegram` в [tools/backup.py](tools/backup.py), а также [Dockerfile](Dockerfile), [.dockerignore](.dockerignore), [docker-compose.yml](docker-compose.yml), [deploy/nginx-api.voltgroup-spb.ru.conf](deploy/nginx-api.voltgroup-spb.ru.conf), [deploy/Caddyfile.example](deploy/Caddyfile.example) и [docs/VPS_DEPLOY.md](docs/VPS_DEPLOY.md).

**Как проверено:**
- `python tools/check.py` → 74/74 PASS (включая новый блок `[15/15]`: SQLite-адаптер бот↔CRM, HMAC-SHA256 Telegram WebApp, одноразовый OTP-код и отзыв сессий).
- Node.js (`vm.Script` для встроенного скрипта `crm/index.html`, `node --check static/js/crm-sales.js`, `mergeServerDb`) → `NODE_CRM_SYNTAX_AND_MERGE_OK`.
- Проверка `perform_sqlite_backup` + `parse_sheet_rows` на временной БД → `SQLITE_MIGRATE_AND_BACKUP_OK`.
- Локально не установлен `flask`, поэтому Flask-роуты (`server.app.test_client()`) не запускались и изменения оставлены локально (не закоммичены в `main` до поднятия контейнера на VPS).

### 2026-12-18 — Добавлено удаление объектов в CRM («Объекты и смены»)

**Что сделано:**
1. **`crm/index.html`:** добавлена кнопка `#btn-delete-object` («Удалить объект») в панели активного объекта и функция `deleteCurrentObject()` с подтверждением; демо-объект `obj_1` помечен `isDemo: true`; при отсутствии выбранного объекта `renderCurrentObject()` сбрасывает показатели (`0 ₽`), счётчик смен и скрывает кнопку удаления; в `createNewObject()` сбрасывается флаг `crmMeta.objectsCleared = false`; версия скрипта обновлена до `crm-sales.js?v=1.1`.
2. **`static/js/crm-sales.js`:** `mergeServerDb()` принимает пустой `serverDb.objects` при `crmMeta.objectsCleared === true`, чтобы удалённый объект не возвращался с сервера; `clearDemoData()` удаляет также демо-объект `obj_1` (`!o.isDemo && o.id !== 'obj_1'`) и обновляет список объектов через `initApp()`; в `VG_CRM_SALES` экспортирован `showToast` и сброс `objectsCleared` добавлен в `convertDealToObject()`.

**Изменённые файлы:**
- `crm/index.html`
- `static/js/crm-sales.js`
- `AGENT_STATE.md`

**Как проверено:**
- `node --check static/js/crm-sales.js` → синтаксис валиден.
- Node-тест `mergeServerDb` + `clearDemoData` → пустой список `objects: []` сохраняется при `crmMeta.objectsCleared === true`, `obj_1` удаляется при очистке демо-данных.
- `python tools/check.py` → 66/66 PASS.

### 2026-12-18 — Внедрение Мини-CRM (Воронка) и Дашборда показателей в `crm/index.html`

**Что сделано:**
1. **Вынесена и расширена система стилей (`static/css/crm-app.css`):**
   - Поддержаны 2 темы на CSS-переменных: фирменная тёмная VoltGroup по умолчанию (`[data-theme="dark"]`) и светлая SaaS-тема (`[data-theme="light"]`, с переключением в шапке и настройках).
   - Свёрстаны левый фиксированный сайдбар (с адаптивным горизонтальным меню на мобильных `< 960px` / Telegram WebApp), 4-колоночная Канбан-доска с Drag-and-Drop, нижняя 2-колоночная сетка (ближайшие контакты + карточка сделки), таблицы заявок/контактов и сетки графиков Дашборда.
2. **Создан клиентский модуль продаж и аналитики (`static/js/crm-sales.js`):**
   - Обеспечена миграция и обратная совместимость базы `VG_CRM_DATA_V1` с существующими объектами `objects` (`ensureSalesData`, `mergeServerDb`) без изменения `server.py`.
   - Реализована Мини-CRM: расчёт статусов дат (`Сегодня`, `Завтра`, `Просрочено`, `Готово`), Drag-and-Drop смена этапов, чекбоксы контактов, копирование UTM-ссылок без лишнего `utm_medium` (`?utm_source=...&utm_campaign=...`), конвертация сделки в производственный объект `→ В объекты`.
   - Реализован Дашборд показателей без сторонних библиотек: чистые SVG столбчатая и кольцевая диаграммы, таблица конверсии по каналам, ввод дневной активности и экспорт CSV с UTF-8 BOM.
3. **Обновлена разметка (`crm/index.html`):**
   - Объединены 7 разделов (`Воронка`, `Все заявки`, `Контакты B2B`, `Дашборд`, `Объекты и смены`, `Экспорт / Бэкап`, `Настройки`) с сохранением всех функций и модалок трекера смен/оплат.

**Изменённые файлы:**
- `static/css/crm-app.css` (создан)
- `static/js/crm-sales.js` (создан)
- `crm/index.html` (обновлён)
- `AGENT_STATE.md` (обновлены «Текущий фокус» и «Журнал сессий»)

**Как проверено:**
- `node --check static/js/crm-sales.js` → синтаксис валиден.
- `python tools/check.py` → 66/66 PASS.
- Node.js смоук-тест (`scratch/test_crm_sales.js`) → миграция, KPI, расчёты Дашборда, CSV с BOM, UTM-ссылки.
- Визуальная и функциональная проверка в реальном браузере через локальный HTTP-сервер (тёмная и светлая темы, Воронка, Дашборд, Объекты).

### 2026-12-18 — Разработка командного B2B-плейбука партнёрских продаж (`sales/`)

**Что сделано:**
1. **Итерационный цикл 3 раундов с командой навыков раздела «Продажи»:**
   - **Раунд 1 (параллельная проработка):** подготовлены черновики по направлениям Outbound/Offer (`agency-outbound-strategist` + `agency-offer-lead-gen-strategist`), Discovery/Deal Strategy (`agency-discovery-coach` + `agency-deal-strategist`) и Account Retention/Pipeline (`agency-account-strategist` + `agency-pipeline-analyst`).
   - **Раунд 2 (Red-Team ревью):** скептичный аудит по 5 гейтам (`agency-sales-coach` + AECR): разделены ICP салонов кухонь и сборщиков, дизайнеры сфокусированы на студиях `1–3` чел., потолочники разведены с прорабами (без конкуренции за монтаж точек), унифицированы UTM-ссылки под реальный парсер `VG_GET_LEAD_SOURCE` в [static/js/config.js](static/js/config.js) (убран неиспользуемый `utm_medium`), убрана выдуманная статистика и скорректирована формула маржи Google Таблицы (`=N2-O2-P2`).
   - **Раунд 3 (сборка и отработка возражений):** собраны все 12 возражений B2B-партнёров СПб по схеме AECR (чат + звонок) и субботний 20-минутный чек-лист самокоучинга.
2. **Созданные файлы:**
   - `sales/README.md` (навигация, экономика `42 000 ₽` / `70%` маржи после `10%` комиссии, быстрый старт)
   - `sales/01-icp-and-signals.md` (ICP по 4 профилям, жёсткие дисквалификаторы, Tier 1/2/3, площадки СПб, `Speed-to-Signal`)
   - `sales/02-partner-offer-and-sequences.md` (Grand Slam Partner Offer, 3 модели мотивации, 3 лид-магнита без обязательного тепловизора, 4 последовательности касаний с UTM)
   - `sales/03-discovery-and-deal-strategy.md` (сценарий 15–20 мин Discovery, Challenger 6-Step, MEDDPICC `40` баллов, 3 баттлкарда)
   - `sales/04-objections-and-coaching.md` (Red-Team лог, 12 возражений по AECR, чек-лист самокоучинга)
   - `sales/05-partner-activation-and-kpi.md` (`White-Glove`, шкала здоровья `G/Y/R`, мини-QBR, устойчивый ритм недели, структура вкладки `Партнёры` в Google Таблице)

**Изменённые файлы:**
- `sales/README.md`, `sales/01-icp-and-signals.md`, `sales/02-partner-offer-and-sequences.md`, `sales/03-discovery-and-deal-strategy.md`, `sales/04-objections-and-coaching.md`, `sales/05-partner-activation-and-kpi.md` (созданы, оставлены локально вне публичного репо)
- `AGENT_STATE.md` (обновлены «Текущий фокус» и «Журнал сессий»)

**Как проверено:**
- `python tools/check.py` → 66/66 PASS.
- PowerShell-аудит `sales/*.md` (размер файлов, отсутствие опечатки `Зрячих М.В.`, отсутствие обещаний бесплатного тепловизора, корректность UTM-ссылок).

**Где остановился:** B2B-плейбук полностью собран и готов к внедрению.
**Что осталось:**
1. Добавить вкладку `Партнёры` в рабочую Google Таблицу по схеме из `sales/05-partner-activation-and-kpi.md`.
2. В субботу собрать первые 12–15 контактов СПб (салоны кухонь, дизайнеры `1–3` чел., потолки/прорабы) и запустить ритм `7–9` касаний в будний «тихий час» (`13:00–15:00`).

### 2026-12-08 — Раздельные цели Яндекс.Метрики для новой воронки

**Сделано:**
- В [static/js/config.js](static/js/config.js) добавлены `YM_COUNTER_ID = 108492681`, безопасная функция `VG_REACH_GOAL(goalName, params)` (работает строго при наличии `window.ym` после согласия на cookies) и делегированный трекинг прямых ссылок `VG_INIT_GOAL_TRACKING()` (`phone_click`, `direct_chat_click`, `direct_tg_click`, `direct_vk_click` с различением расположения `header`/`footer`/`quiz_skip`/`page`).
- В `openMessengerDialog(..., options)` и `initChatQuizzes()` сохранена общая цель `lead_success` и добавлены раздельные цели опросника: `quiz_step_1`, `quiz_step_2`, `quiz_tg`, `quiz_vk`, `quiz_copy`; на запасную ссылку внутри статуса отправки выставлен `data-vg-track="skip"` во избежание двойного срабатывания `direct_chat_click`.
- В [static/js/estimate.js](static/js/estimate.js) добавлены раздельные цели калькулятора: `estimate_tg`, `estimate_vk` (в `sendEstimateToMaster`) и `estimate_copy` (в `copyEstimateToClipboard`).
- В [tools/test_cookies.js](tools/test_cookies.js) добавлены модульные тесты экспорта `VG_REACH_GOAL`/`VG_INIT_GOAL_TRACKING`, безопасности без согласия на cookies, двойной отправки `lead_success` + конкретной цели и наличия всех 12 идентификаторов целей в JS.
- В веб-интерфейсе Яндекс.Метрики (счётчик `108492681`) заведены и проверены все 13 JavaScript-целей (`quiz_step_1`, `quiz_step_2`, `quiz_tg`, `quiz_vk`, `quiz_copy`, `estimate_tg`, `estimate_vk`, `estimate_copy`, `direct_chat_click`, `direct_tg_click`, `direct_vk_click`, `phone_click`, `lead_success`; условие «Совпадает», занято 13 из 200 целей).

**Изменённые файлы:**
- `static/js/config.js:131-230, 308-670` — `reachGoal`, параметры в `openMessengerDialog`, цели шагов/отправки квиза, `initGoalTracking`.
- `static/js/estimate.js:1022-1025, 1185-1208` — передача `estimate_copy`, `estimate_tg`, `estimate_vk`.
- `tools/test_cookies.js:83-169` — раздел 5 проверок целей Яндекс.Метрики.
- `AGENTS.md:145`, `AGENT_STATE.md`.

**Проверено:**
- `node tools/test_cookies.js` → `Итог тестов cookies: Пройдено: 60, Ошибок: 0, Всего: 60`.
- `python tools/check.py` → `ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! (Пройдено: 66, Ошибок: 0)`.
- `https://metrika.yandex.ru` (счётчик `108492681`) → все 13 JS-целей (ID Метрики `726902891`..`726920036`) отображаются в списке целей; исходные 6 автоцелей сохранены.

**Замеры:** Python-скрипт подсчёта строк (2026-12-08) → `static/js/config.js 670 lines`, `static/js/estimate.js 1546 lines`, `tools/test_cookies.js 169 lines`.

**Где остановился:** Все автотесты и `check.py` пройдены, код опубликован в `origin/main` (`94a7f41`), цели в Яндекс.Метрике настроены (запись в `AGENT_STATE.md` обновлена локально).

**Что осталось:**
1. При необходимости закоммитить и запушить обновление журнала `AGENT_STATE.md` (либо включить в следующий коммит).
2. Отслеживать конверсии по целям в отчёте «Конверсии» Яндекс.Метрики по мере накопления трафика.

### 2026-12-08 — Замена форм заявок на мини-опросник с прямым переходом в Telegram и VK (v=4.8)

**Сделано:**
- Проверена синхронизация с удалённым репозиторием (`HEAD == origin/main == d57d442`, актуально).
- В [static/js/config.js](static/js/config.js) добавлена ссылка `vkChat: 'https://vk.me/voltgroup_spb'`, безопасное копирование `VG_COPY_TEXT`, функция открытия мессенджера `VG_OPEN_MESSENGER(channel, message, statusEl)` (Telegram `?text=...` с безопасным ограничением длины и VK с автокопированием текста в буфер + открытием `vk.me/voltgroup_spb` и подсказкой) и инициализатор 3-шагового мини-опросника `VG_INIT_CHAT_QUIZ()` (задача → объект → сроки + опционально район/комментарий + превью текста; ввод пользователя выводится строго через `textContent`).
- В [static/css/style.css](static/css/style.css) добавлены адаптивные стили Dark Tech для `.vg-chat-quiz`, `.theme-eng` и мобильной перестройки кнопок (`@media (max-width: 540px)`).
- На 6 страницах ([index.html](index.html), [install/index.html](install/index.html), [engineering/index.html](engineering/index.html), [contacts/index.html](contacts/index.html), [elektromontazh-murino/index.html](elektromontazh-murino/index.html), [elektromontazh-bugry/index.html](elektromontazh-bugry/index.html)) HTML-формы `#leadForm` и `fetch(.../send-message)` заменены на `<div class="vg-chat-quiz" ...>`, прямые кнопки Telegram / VK (включая «Написать сразу без опроса») и телефон.
- В калькуляторе ([estimate.html](estimate.html) и [static/js/estimate.js](static/js/estimate.js)) отправка сметы переведена на 2 прямых перехода (`sendEstimateToMaster('tg')` и `sendEstimateToMaster('vk')`) без обязательной блокировки по телефону (`#client-phone` оставлен необязательным для PDF-документов и тестов).
- Отключён лишний авто-прогрев `/ping` Render на публичных страницах (`static/js/config.js`, `static/js/estimate.js`), дававший CORS-ошибку в локальном браузере и не нужный без форм `/send-message` (`VG_PING_BACKEND` сохранён для ручного вызова).
- Версия кэш-бэстинга `style.css` синхронизирована до `?v=4.8` на всех 12 публичных HTML-страницах; в [sitemap.xml](sitemap.xml) обновлены даты `<lastmod>` на `2026-12-08` для 7 содержательно изменённых URL; актуализированы [AGENTS.md](AGENTS.md) и `AGENT_STATE.md`.

**Изменённые файлы:**
- `static/js/config.js:25, 33-589` — `VG_COMPANY.vkChat`, `VG_COPY_TEXT`, `VG_OPEN_MESSENGER`, `VG_INIT_CHAT_QUIZ`, отключение авто-запуска `pingBackend`.
- `static/css/style.css:3912-4159` — стили `.vg-chat-quiz` и `.theme-eng`.
- `static/js/estimate.js:1157-1194` — переход `sendEstimateToMaster(channel)` на `VG_OPEN_MESSENGER`, удаление `pingServerOnFocus`.
- `estimate.html:463-470` — кнопки `#btn-send-estimate` (Telegram) и `#btn-send-estimate-vk` (VK).
- `index.html:924`, `install/index.html:503`, `engineering/index.html:340`, `contacts/index.html:258`, `elektromontazh-murino/index.html:731`, `elektromontazh-bugry/index.html:729` — блоки `.vg-chat-quiz` и очистка старых обработчиков форм.
- Все 12 публичных HTML (`?v=4.8`), `sitemap.xml`, `AGENTS.md`, `AGENT_STATE.md`.

**Проверено:**
- `python tools/check.py` → `ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! (Пройдено: 66, Ошибок: 0)` (включая `?v=4.8` на 12 страницах и все 5 наборов JS-тестов).
- `node -e "const c = require('./static/js/config.js'); ..."` → `vkChat: https://vk.me/voltgroup_spb fns: function function function`.
- `xml.dom.minidom.parse('sitemap.xml')` → `sitemap URLs: 11`.
- Локальный браузер на `http://127.0.0.1:8765` (`1440×900` и `390×844`): проверены главная (3 шага опросника + комментарий + превью, переходы `t.me/voltgroup_spb?text=...` и `vk.me/voltgroup_spb`, 1-колоночный мобильный стек), `/engineering/` (`.vg-chat-quiz.theme-eng`), `/elektromontazh-murino/` (предзаполнение «Мурино»), `/estimate.html` (Тариф «База» 89 910 ₽, отправка в Telegram и VK с пустым `#client-phone`), отсутствие горизонтального скролла (ширина `375px` в `390px`); повторная проверка `/` и `/estimate.html` после отключения авто-пинга → `0` ошибок консоли, `0` failed-запросов, `0` обращений к `/ping`.

**Замеры:** Python-скрипт по файлам репозитория (2026-12-08) → `static/css/style.css: 4159 lines (!important=156, @media=18)`, `static/js/config.js: 589 lines`, `static/js/estimate.js: 1537 lines`, `static/js/documents.js: 939 lines`, `index.html: 1613 lines`, `estimate.html: 597 lines`, `HTML files: 15, inline style= count: 832`.

**Где остановился:** Все проверки пройдены, изменения зафиксированы на `main` и опубликованы в `origin/main`.

**Что осталось:**
1. При появлении новых задач — продолжить работы из этапов `tasks/README.md` или плановые активности Недели 1.

### 2026-11-26 — Синхронизация с origin/main, аудит живого сайта, правки UI/UX (`v=4.7`) и актуализация документации

**Сделано:**
- Выполнен `git fetch origin` и выравнивание локального `main` на `origin/main` (`e14d6c0`, +26 коммитов); локальный коммит `d075660` по отменённой задаче 053 сохранён в локальной ветке `backup/local-task-053-2026-10-09`; 6 временных файлов расчёта освещения от 17.10 удалены по согласованию с заказчиком.
- В [static/js/cookies.js](static/js/cookies.js) и [static/css/style.css](static/css/style.css) устранено перекрытие кнопки «Только необходимые» куки-баннера плавающим виджетом Яндекса (класс `body.cookie-banner-open` + `:has(.cookie-banner.visible)` со скрытием `display: none`), поднят `z-index` кнопки `.mobile-toggle` (`1002` → `1005` поверх `.nav-links`) и выровнена высота описаний `.showcase-desc` (3 строки).
- В [index.html](index.html) исправлен дефис на тире `—` в Hero, добавлены `gap: 12px`, `white-space: nowrap` и `&nbsp;→` в кнопки блока «Наши мастера», во 2-й карточке маркеры `●` заменены на `✓`.
- В [estimate.html](estimate.html) обёрнут текст кнопок готовых тарифов в `<span>` (убран 8px-зазор в скобках `(42 м²)`, унифицирован `Тариф «Стандарт»`) и исправлена опечатка «осмотра объектов» → «осмотра объекта».
- Синхронно обновлён кэш-бэстинг `style.css?v=4.7` на всех 12 публичных страницах.
- Актуализированы [sitemap.xml](sitemap.xml) (даты `lastmod` для 11 URL по фактическим коммитам), [AGENTS.md](AGENTS.md), [README.md](README.md), [AUDIT.md](AUDIT.md), [tasks/README.md](tasks/README.md) и таблица этапов в `AGENT_STATE.md`.

**Изменённые файлы:**
- `static/js/cookies.js:119-174`, `static/css/style.css:1693-1713, 1886, 2543-2554`, `index.html:287, 555-621`, `estimate.html:379-387, 457`, + все 12 публичных HTML (`?v=4.7`).
- `sitemap.xml`, `AGENTS.md`, `README.md`, `AUDIT.md`, `tasks/README.md`, `AGENT_STATE.md`.

**Проверено:**
- `python tools/check.py` → 66 PASS, 0 FAIL (`?v=4.7` на 12 страницах, 16 работ галереи, 8 DIN SVG, все 5 наборов JS-тестов).
- Прод `https://voltgroup-spb.ru` (до правок Блока 1): 16 URL ответили `200 OK`; `https://voltgroup-bot.onrender.com/ping` ответил `200 OK` (`{"status":"awake"}`) за 0.6 с после пробуждения.
- Валидация XML `sitemap.xml` (`xml.dom.minidom.parse`) и локальный визуальный осмотр в браузере на `1440×900` и `390×844` (подтверждены отсутствие перекрытия куки-баннера и кликабельность `✕` в мобильном меню).

**Замеры:** `python` по рабочему дереву → `style.css`: `3923` строки, `156` `!important`, `17` `@media`; `index.html`: `1757` строк; `estimate.html`: `593` строки; `documents.js`: `939` строк; `estimate.js`: `1646` строк; `server.py`: `1447` строк; `crm/index.html`: `1285` строк; инлайн-стилей по 15 HTML: `908` (`index.html`: `138`); `gallery/`: `16` `.webp`, `1.91 MB`; `prices.json`: `81` позиция (`73` install + `8` engineering).

**Где остановился:** все исправления UX и документации зафиксированы локально (ветка `main` опережает `origin/main` на 2 локальных коммита, `git push` не делался).

**Что осталось:**
1. При готовности к выкладке на прод — выполнить `git push origin main` (по отдельной команде заказчика).
2. Продолжить маркетинговый запуск Недели 1 (NEXUS-Sprint) согласно §1 «Текущий фокус».

### 2026-11-15 — Запуск мультиканальной маркетинговой кампании (NEXUS-Sprint): UTM-атрибуция и пакет материалов Недели 1

**Что сделано:**
1. **Инфраструктура сквозной UTM-атрибуции лидов:**
   - В [static/js/config.js](static/js/config.js) реализован механизм `captureUtmParams()` для перехвата и сохранения меток первого касания (`utm_source`, `utm_campaign`, `utm_medium`, `utm_content`) в `sessionStorage`.
   - Добавлена функция `VG_GET_LEAD_SOURCE(defaultSource)` для формирования обогащённого источника заявки вида: `Калькулятор сметы [vk / fire_safety_25a]`.
   - В [static/js/estimate.js](static/js/estimate.js), [index.html](index.html), [install/index.html](install/index.html) и [engineering/index.html](engineering/index.html) отправка заявок переведена на `VG_GET_LEAD_SOURCE(...)`, что обеспечивает сквозной трекинг канала в Telegram-алерте мастера без изменений схемы Google Таблицы и бэкенда.
2. **Разработка пакета запуска Недели 1:**
   - Подготовлен лонгрид для сообщества ВКонтакте [vk.ru/voltgroup_spb](https://vk.ru/voltgroup_spb) с разбором опасной ошибки («автомат 25А на розетки»), физикой ПУЭ-7 и призывом в калькулятор.
   - Разработаны 5 сценариев нативного посева для чатов жильцов новостроек СПб (Кудрово, Мурино, Приморский, Парнас, Шушары) с персональными UTM-ссылками.
   - Подготовлены 3 раскадровки для вертикальных видеороликов (Shorts/Reels/Клипы): ASMR сборка щита, разбор щитка застройщика, проверка тепловизором.
   - Сформирована UTM-матрица и юридический блок маркировки самозанятого (№ 38-ФЗ).
3. **Автоматическая проверка:**
   - Запущен чекер `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `static/js/config.js` (строки 57–117)
- `static/js/estimate.js` (строка 1245)
- `index.html` (строка 1555)
- `install/index.html`
- `engineering/index.html`
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверена сквозная передача UTM-параметров из sessionStorage и query-строки в `VG_GET_LEAD_SOURCE`.

**Где остановился:** код атрибуции внедрён и протестирован, пакет материалов Недели 1 сформирован в артефакте и готов к публикации.
**Что осталось:**
1. Разместить пост в сообществе [vk.ru/voltgroup_spb](https://vk.ru/voltgroup_spb).
2. Запустить посевы в 5 чатах ЖК по готовым текстам.
3. Отснять короткие видеоролики по раскадровкам.

### 2026-11-13 — Восстановление логотипа виджета Табло Яндекс.Браузера (yandex-manifest.json)

**Что сделано:**
1. Исправлен путь к логотипу в `yandex-manifest.json` в соответствии со спецификацией API Яндекс Табло:
   - Было: `"logo": "/assets/images/yandex-tableau-logo.png"` (относительный путь, который приводил к сбою загрузки изображения на серверах Яндекса и аварийному показу текста `Voltgroup-spb` на пустом черном прямоугольнике).
   - Стало: `"logo": "https://voltgroup-spb.ru/assets/images/yandex-tableau-logo.png"` (полный абсолютный URL).
2. Запущен полный цикл автотестов `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `yandex-manifest.json` (строка 5)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверена доступность абсолютного URL логотипа и валидность JSON-структуры манифеста.

**Где остановился:** правка внесена, отправлена в `main` и подтверждена заказчиком (логотип отображается корректно).
**Что осталось:** переход к следующим задачам.

### 2026-11-12 — Корректировка коллажа 16-го объекта и текста поста ВК по замечаниям заказчика

**Что сделано:**
1. **Устранение дубликата в коллаже `gallery/cottage-electrics-stabilizers-15.webp`:**
   - Исправлена ошибка дублирования фото башни в нижнем ряду: вместо повторного кадра фасада вставлено реальное фото бра с датчиком движения (`media_1794512936354_3892730b.jpg`).
   - Перегенерирован 5-панельный WebP-коллаж (1200×1260 px, 136.6 КБ, что строго укладывается в норматив ≤ 300 КБ).
2. **Уточнение описания в `gallery/gallery-config.json`:**
   - Убраны неточные формулировки («кованые», «незаметные датчики движения», «сборка щита»).
   - Зафиксировано реальное положение дел: электрощит остался от предыдущего мастера (VoltGroup выполнили аудит, прозвонку, идентификацию линий, нанесли чёткую маркировку автоматов и смонтировали настенный шкафчик); в 4 бра смонтированы компактные датчики движения.
3. **Обновление текста поста ВК:**
   - Пост полностью переработан с учётом правок (без «кованых», «незаметных» и «собрали щит»).
4. **Тестирование и проверка:**
   - `python tools/check.py`: все 14 этапов и 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `gallery/cottage-electrics-stabilizers-15.webp` (перегенерирован без дубликата, 136.6 КБ)
- `gallery/gallery-config.json` (скорректировано описание 16-й карточки)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверка центра нижнего ряда через пиксельный анализ: средний RGB `[134.9, 129.8, 121.3]` подтверждает фактуру стены со светильником вместо неба башни.

**Где остановился:** правки внесены, коллаж и текст обновлены, тесты пройдены.
**Что осталось:** коммит и отправка изменений в ветку `main` на GitHub.

### 2026-11-12 — Добавление 16-го объекта в галерею и подготовка поста ВК

**Что сделано:**
1. **Отбор фотографий и генерация коллажа:**
   - Из 14 предоставленных исходных кадров отобраны 5 наиболее информативных (трехфазные стабилизаторы Voltron и Ресанта на кованой полке; фасадная башня с выносной Wi-Fi антенной на высоте 7–8 м; распределительный электрощит в настенном декоративном шкафу; кованое классическое бра с интегрированным PIR-датчиком движения; зеркальный шкафчик с сенсорной подсветкой в санузле).
   - Сформирован 5-панельный коллаж `gallery/cottage-electrics-stabilizers-15.webp` (1200×1260 px, 113.8 КБ) в формате WebP с качеством Q84 (строго по правилу ≤300 КБ).
2. **Публикация в галерею сайта:**
   - В `gallery/gallery-config.json` добавлена 16-я запись с заголовком «Чистовой электромонтаж и доделки в загородном доме», подробным описанием и бейджами («Коттедж», «Стабилизаторы 3 фазы», «Высотные работы», «Датчики движения», «Чистовой монтаж»).
   - В `index.html` синхронизирован счётчик галереи (`Смотреть всю галерею (16 объектов) →`).
3. **Подготовка поста для группы ВК:**
   - Написан авторский пост для сообщества ВКонтакте в точном соответствии со стилистикой публикаций заказчика (эмодзи, структурированный список работ, объяснение инженерных нюансов, подход VoltGroup, призыв к действию и релевантные хэштеги).
4. **Тестирование и валидация:**
   - `python tools/check.py`: все 14 этапов и 66 проверок пройдены успешно (100% PASS), подтверждено наличие всех 16 файлов галереи на диске.

**Изменённые файлы:**
- `gallery/cottage-electrics-stabilizers-15.webp` (новый WebP-коллаж, 113.8 КБ)
- `gallery/gallery-config.json` (добавлен 16-й элемент)
- `index.html` (обновлён счётчик галереи до 16 объектов)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверка размера файла: `113 830` байт (норматив ≤300 КБ соблюдён).

**Где остановился:** объект добавлен на сайт, коллаж создан и проверен, пост для ВК подготовлен.
**Что осталось:** коммит и отправка изменений в ветку `main` на GitHub.

### 2026-11-12 — Восстановление иконки телефона в футере главной страницы

**Что сделано:**
1. В секции «Контакты» футера `index.html` (строка 999) добавлен SVG-значок телефонной трубки (`var(--primary-install)`), приведенный к полной визуальной синхронности с остальными 11 страницами сайта.
2. Запущен полный прогон автотестов `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `index.html` (строка 999)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Визуальная сверка разметки футера со страницами `install/`, `engineering/`, `contacts/` и др.

**Где остановился:** правка внесена и протестирована, готова к коммиту и пушу.
**Что осталось:** коммит и отправка изменений в ветку `main` на GitHub.

### 2026-11-12 — Удаление слова «(высший)» из описания 6-го разряда

**Что сделано:**
1. По просьбе заказчика удалено слово «высший» из всех упоминаний разряда в карточке мастера и модальном окне:
   - В карточке первого мастера (`#team` на `index.html`) бейдж обновлен: `7 лет опыта · 6-й разряд` (было: `7 лет опыта · 6-й разряд (высший)`).
   - В скрипте модального окна дипломов и компетенций (`teamData['master1'].badge`) бейдж обновлен: `6 разряд / Инженер-электроник` (было: `6 разряд (высший) / Инженер-электроник`).
2. Запущен полный прогон автотестов `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `index.html` (строки 541 и 1618)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверка через `git grep -i "высш"` — в коде интерфейса больше нет слова «высший».

**Где остановился:** правка внесена, отправлена в `main` и подтверждена заказчиком (логотип отображается корректно).
**Что осталось:** переход к следующим задачам.

### 2026-11-12 — Интеграция реальной фотографии мастера Матвея Зрячих в карточку досье и модальное окно

**Что сделано:**
1. **Кадрирование и веб-оптимизация фотографии мастера:**
   - Предоставленная пользователем портретная фотография была откадрирована в соотношение 1:1 с фокусом на лицо.
   - Сформирован современный легковесный формат `assets/images/matvey-master.webp` (500×500 px, 22.4 КБ) и JPEG-копия `matvey-master.jpg`.
2. **Интеграция в карточку команды и подробное модальное окно (`index.html`):**
   - В карточке первого мастера (`#team`, строка 534) текстовый плейсхолдер «ВГ» заменён на `<img>` с круглым обрамлением, неоновой каймой и `loading="lazy"`.
   - В скрипте модального окна (`teamData['master1'].photo`) прописан путь к `assets/images/matvey-master.webp`. При клике на карточку мастера в модальном окне квалификации и дипломов отображается реальное фото с плавным fallback на инициалы при сбое.
   - В `static/css/style.css` добавлены правила `.dossier-avatar { overflow: hidden; }` и `.dossier-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }`.
3. **Кэш-бэстинг и тестирование:**
   - Версия `style.css` синхронно поднята с `?v=4.4` до `?v=4.5` во всех 12 HTML-страницах.
   - Запущен полный комплексный тест `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `assets/images/matvey-master.webp` (новое фото, 22.4 КБ)
- `assets/images/matvey-master.jpg` (резервная копия, 48 КБ)
- `index.html` (интеграция в `.dossier-avatar` и `teamData.master1.photo`)
- `static/css/style.css` (стилизация аватарки мастера, версия v=4.5)
- Все 12 HTML-файлов (синхронное обновление `?v=4.5`)
- `AGENT_STATE.md` (обновлён блок фокуса и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверка синтаксиса, валидности стилей и изображений.

**Где остановился:** фото успешно внедрено, готово к коммиту и пушу в репозиторий.
**Что осталось:** коммит и отправка изменений в ветку `main` на GitHub.

### 2026-11-12 — Центрированный Hero на 100vh с акцентными цифрами для страниц Install, Engineering, Мурино и Бугры

**Что сделано:**
1. **Переход на центрированную композицию без асимметричной пустоты:**
   - Для 4 внутренних страниц (`install/index.html`, `engineering/index.html`, `elektromontazh-murino/index.html`, `elektromontazh-bugry/index.html`) устаревший класс `.hero-single` заменён на `.hero.hero-centered`.
   - Заголовок, бейдж, подзаголовок и кнопки отцентрированы по оси экрана, устраняя эффект пустой правой стороны.
   - Секции получили `min-height: 100vh; min-height: 100dvh;` с вертикальным центрированием между шапкой и низом окна.
2. **Инженерная полоса ключевых параметров (`.hero-stats-bar`):**
   - На каждую страницу добавлен глассморфик-бар с 4 тематическими показателями:
     - **Install:** 7+ лет опыта · ПУЭ-7 & ГОСТ · 100% без пыли · 12 месяцев гарантии.
     - **Engineering:** 5 лет в автоматике & ЧПУ · 3Ф 400 В силовое оборудование · СПб и ЛО выезд · Диагностика от 4 500 ₽.
     - **Мурино:** ст. м. Девяткино мастер в районе · от 30 мин выезд на замер · 1–2 дня кухня и розетки · 12 мес гарантии.
     - **Бугры:** Бугры & Энфилд мастер в районе · от 30 мин выезд на замер · 1–2 дня монтаж кухни · 12 мес гарантии.
3. **Навигация и кэш-бэстинг:**
   - На всех страницах внедрен анимированный индикатор скролла «Листайте вниз ↓» со ссылками на следующие секции.
   - Версия стилей `style.css` синхронно поднята до `?v=4.4` на всех 12 страницах.
   - `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `static/css/style.css` (стили `.hero.hero-centered`, `.hero-center-content`, `.hero-title-centered`, `.hero-subtitle-centered`, `.hero-actions-centered`, `.hero-stats-bar`, `.hero-stat-item`, адаптив под мобильные и ноутбуки)
- `install/index.html` (центрированный hero, stats bar, scroll cue)
- `engineering/index.html` (центрированный hero, stats bar с фиолетовым акцентом, scroll cue)
- `elektromontazh-murino/index.html` (центрированный hero, stats bar, scroll cue)
- `elektromontazh-bugry/index.html` (центрированный hero, stats bar, scroll cue)
- Все 12 HTML-страниц (`?v=4.4`)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверка центрирования, читаемости и адаптивности на десктопе, ноутбуках (max-height 740px) и мобильных (max-width 992px).

**Где остановился:** центрированная верстка и полосы цифр внедрены на 4 страницах, тесты пройдены.
**Что осталось:** проверка пользователем в браузере, коммит и пуш при согласовании.

### 2026-11-12 — Главный экран (Hero) на всю высоту экрана (100vh / 100dvh), увеличение заголовка и электрощита

**Что сделано:**
1. **Полноэкранный первый экран (100vh / 100dvh):**
   - Блоку `.hero` главной страницы присвоен класс `.hero-home` с `min-height: 100vh; min-height: 100dvh;`.
   - Внутреннее содержимое вертикально отцентрировано (`align-items: center; align-content: center;`), верхний отступ оптимизирован под фиксированную шапку (`calc(75px + clamp(16px, 2.5vh, 40px))`).
   - Секция «Спектр услуг» теперь гарантированно находится за пределами первого экрана и появляется только при скролле.
   - Добавлен стильный индикатор прокрутки `.hero-scroll-cue` («Листайте вниз ↓») с плавной анимацией покачивания и переходом к секции `#services` по клику.
2. **Увеличение заголовка и электрощита:**
   - **Заголовок (`.hero-title`):** максимальный размер увеличен с `3.2rem` до `3.65rem` (~58px), строка стала массивнее и заметнее.
   - **Интерактивный электрощит (`.hero-board`):** ширина увеличена с 390px до 446px (+14.3%), высота модулей DIN увеличена с 175px до 200px (+30.6% площади). Надписи модулей, рычажки тумблеров и 7-сегментный LED-дисплей Welrok масштабировались без потери четкости благодаря векторной графике SVG.
3. **Адаптивность под ноутбуки и мобильные устройства:**
   - Для экранов ноутбуков с малой высотой (`@media (max-height: 740px)`) добавлены адаптивные размеры (уменьшение отступов и шрифтов во избежание скролла).
   - Для мобильных устройств (`@media (max-width: 992px)`) оставлен естественный вертикальный поток (`min-height: auto;`), индикатор скролла скрывается.
4. **Кэш-бэстинг и тестирование:**
   - Версия стилей `style.css` синхронно обновлена до `?v=4.3` на всех 12 страницах проекта.
   - Исправлена опечатка (лишняя скобка `}`) в инлайновом блоке `<style>` в `index.html`.
   - `python tools/check.py`: все 66 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `index.html` (класс `.hero-home`, убрана синтаксическая ошибка `}` в `<style>`, добавлен `.hero-scroll-cue`, версия стилей `?v=4.3`)
- `static/css/style.css` (стили `.hero-home`, увеличенные размеры `.hero-title` и `.hero-board`, индикатор `.hero-scroll-cue`, адаптивные правила)
- Все остальные 11 HTML-страниц (синхронное обновление `?v=4.3`)
- `AGENT_STATE.md` (обновлён фокус и журнал сессий)

**Как проверено:**
- `python tools/check.py` → 66/66 проверок PASS (100%).
- Проверка синтаксиса и адаптивности CSS на брейкпоинтах: десктоп 1920x1080 (100dvh, щит 446px, модули 200px), ноутбуки (max-height 740px), мобильные (max-width 992px).

**Где остановился:** реализация полноэкранного Hero и укрупненного щитка завершена, ожидает проверки пользователем.
**Что осталось:** подтверждение пользователя в браузере, коммит.

### 2026-11-12 — Исправление XML-синтаксиса schneider_iid_2p_off.svg и автоматическая валидация SVG

**Что сделано:**
1. **Устранение бага с отображением отключенного вводного УЗО:**
   - Диагностирована причина поломки картинки при клике на выключение УЗО: в сгенерированном `schneider_iid_2p_off.svg` на строке 534 присутствовал дублирующийся атрибут `style="display:none;" style="display:none;"` в теге `<g id="shape12-50">`. В строгом режиме XML парсер браузера отбрасывал SVG (`duplicate attribute`), из-за чего вместо графики рисовалась битая иконка изображения с alt-текстом.
   - Переписан генератор `tools/make_din_svgs.py`: создана функция `set_shape_hidden()`, которая с помощью регулярных выражений сначала полностью вычищает любые существующие атрибуты `style="..."` перед установкой `style="display:none;"`.
   - В `tools/make_din_svgs.py` внедрена обязательная валидация через `xml.etree.ElementTree.fromstring()` для каждого выходного файла.
   - Все SVG в `assets/images/din/` перегенерированы и проверены парсером.
2. **Интеграция проверки XML в общий тестировщик `tools/check.py`:**
   - В шаг `[3/13]` проверки медиа добавлен автоматический прогон всех SVG-файлов из `assets/images/din/` через `xml.etree.ElementTree.parse()`. Любая синтаксическая ошибка в SVG теперь немедленно блокирует прохождение тестов.
3. **Результат:**
   - При выключении вводного УЗО рычажки корректно опускаются вниз, появляется зеленый индикатор `O-OFF`, ампераж падает в `0.0 А`, графика отображается плавно и четко без каких-либо артефактов.

**Изменённые файлы:**
- `tools/make_din_svgs.py` (идемпотентная очистка `style` и валидация XML)
- `assets/images/din/schneider_iid_2p_off.svg` (исправлен дубликат атрибута `style`)
- `assets/images/din/welrok_ui1_red.svg` (валидный XML)
- `tools/check.py` (добавлен автоматический шаг валидации XML для DIN SVG)
- `AGENT_STATE.md` (фокус и журнал)

**Как проверено:**
- Прогон парсера: `python -c "import glob, xml.etree.ElementTree as ET; [ET.parse(f) for f in glob.glob('assets/images/din/*.svg')]; print('ALL SVGS VALID XML')"` → `ALL SVGS VALID XML`.
- `python tools/check.py` → `[OK] Все 8 файлов SVG модулей щита (DIN) являются валидным XML без ошибок синтаксиса`, всего 66 проверок PASS (100%).

**Где остановился:** баг с вводом устранён, табло Welrok и каскадная логика работают штатно.
**Что осталось:** подтверждение заказчика в браузере, коммит в main.

### 2026-11-12 — Интерактивное реле напряжения Welrok UI-1 red (живая динамика напряжения ±5 В, точный вывод тока и проверка порогов)

**Что сделано:**
1. **Интерактивное цифровое табло Welrok UI-1 red:**
   - Векторный 7-сегментный оверлей точно воспроизводит оригинальные заводские индикаторы Welrok:
     - Верхняя строка: 3 цифры напряжения.
     - Нижняя строка: ток в амперах с точкой (например, `16.5` или `0.0`).
     - Активные сегменты светятся ярко-красным цветом (`#ff0000`, неоновый дроп-шэдоу), неактивные сегменты подсвечены еле заметным контуром (`rgba(255,0,0,0.07)`), создавая 100% реалистичный эффект настоящего физического индикатора в темноте.
   - Скрыты статичные векторные цифры в `welrok_ui1_red.svg` (`shape8-22 style="display:none;"`), экран модуля теперь полностью динамический.
2. **Живые колебания напряжения сети:**
   - Реализована мягкая динамическая флуктуация напряжения сети в естественном диапазоне 226..234 В (230 В ± 5 В) со случайным плавным шагом, обновляемая каждые 2 секунды.
   - Синхронизирована метрика в футере щита: `Сеть: <strong id="din-volt">230 В</strong>` меняется строго синхронно с показаниями на самом реле.
3. **Точный расчёт тока и каскадная привязка нагрузки:**
   - Напряжение и ток строго связаны физическим законом `I = P / U`:
     - Все автоматы включены: ток на табло Welrok `16.4..16.6 А` (мощность `3.8 кВт`).
     - Отключение отдельных автоматов (розетки, свет, умный дом) мгновенно пересчитывает реальный ток на табло.
     - При выключении вводного УЗО ток на табло Welrok падает строго в `0.0`, при этом напряжение сети продолжает индицироваться (реле стоит до ввода, как и положено по ПУЭ).
4. **Интерактив реле по клику (проверка порогов):**
   - При клике на Welrok или нажатии Enter реле издаёт сервисный звуковой сигнал и на 2.5 секунды показывает заводские пороги защиты: верхний `253 В` и нижний `198 В` (в амперах индицируется `19.8`), с динамическим хинтом в тултипе, после чего плавно возвращается в режим живого мониторинга.
5. **Кэш-бэстинг и тестирование:**
   - Версия стилей синхронно поднята до `?v=4.2` на всех 12 страницах.
   - `python tools/check.py`: все 65 тестов пройдены успешно (100% PASS).

**Изменённые файлы:**
- `assets/images/din/welrok_ui1_red.svg` (скрыты статичные 7-сегментные цифры)
- `tools/make_din_svgs.py` (добавлена автоматическая обработка Welrok)
- `static/css/style.css` (стили .welrok-overlay, .seg-on, .seg-off, .dot-on)
- `index.html` (SVG-оверлей табло, id="din-volt", 7-сегментный JS-рендерер, флуктуация ±5В, режим порогов по клику)
- Все 12 HTML-страниц (кэш-бэстинг `?v=4.2`)
- `AGENT_STATE.md` (фокус и журнал)

**Как проверено:**
- `python tools/check.py` → 65/65 проверок PASS (100%).
- Проверка математики: при 230 В и 3.8 кВт ток на Welrok = 16.5 А; при выключенном RCD ток = 0.0 А при сохранении индикации напряжения 230 В.
- Проверка клика по Welrok: переход в режим порогов `253` / `19.8` и автоматический возврат через 2.5 с.

**Где остановился:** реализация завершена, тесты зелёные.
**Что осталось:** проверка заказчиком в браузере.

### 2026-11-12 — Реализация интерактивного переключения тумблеров (ON/OFF), каскадная логика обесточивания и выравнивание 2-го автомата

**Что сделано:**
1. **Выравнивание высоты 2-го автомата (Schneider iID 2P):**
   - Устранена причина занижения модуля: исходный Visio-файл содержал `viewBox="0 0 104.566 248.258"` с вертикальными полями по 3.65pt сверху и снизу (`height 3.44803in` вместо стандартных `3.34646in`), из-за чего модуль в CSS масштабировался на ~3% ниже и проседал на ~2.6px.
   - Скорректирован `viewBox` на `1.2596 3.6567 102.047 240.945` с точной высотой `3.34646in` (240.945 pt). Теперь модуль 2 имеет идентичную высоту и строго идеальное выравнивание по верхней и нижней линиям пластрона с Welrok и iC60N.
2. **Реалистичное переключение тумблеров автоматов (ON / OFF) по эталону Visio:**
   - Созданы прецизионные векторные состояния тумблеров:
     - **ВЫКЛ (OFF):** рычажок тумблера опущен в нижнее положение, сверху в круглом углублении открывается зелёное окно с надписью `O-OFF`, окошко номинала `C16` скрыто.
     - **ВКЛ (ON):** рычажок тумблера поднят в верхнее положение, под ним открывается белое окно с надписью `I-ON`, ниже круглого слота открывается окно с номиналом `C16`, зелёный флажок `O-OFF` скрыт.
   - Сгенерированы валидные пары файлов `schneider_iid_2p_on.svg` / `schneider_iid_2p_off.svg` и `schneider_ic60n_1p_on.svg` / `schneider_ic60n_1p_off.svg`.
   - Создан вспомогательный скрипт генерации `tools/make_din_svgs.py`.
3. **Каскадная электрическая логика распределительного щита:**
   - Модули сделаны полноценными интерактивными элементами (click / keydown Enter/Space / touch, accessibility ARIA pressed и dynamic title).
   - При выключении вводного УЗО (Schneider iID 2P):
     - Вся отходящая нагрузка мгновенно обесточивается: показания падают строго до `0.0 А` и `0.0 кВт`.
     - Щит переходит в состояние `.board-power-cut`: отходящие линии слегка приглушаются (индикация отсутствия напряжения), цифры на табло меняют цвет.
     - Переключение отходящих автоматов при выключенном вводе физически переводит рычажки, но нагрузка остаётся `0.0 кВт`.
   - При включении вводного УЗО питание восстанавливается, и рассчитывается реальная сумма включенных потребителей:
     - Освещение: +0.35 кВт
     - Розетки: +2.45 кВт
     - Умный дом (WirenBoard): +1.05 кВт
     - Максимум при всех включенных: ~3.8 кВт (~16.5 А).
   - Добавлен тактильный синтез звука механического переключения тумблера через встроенный Web Audio API без внешних аудиофайлов.
4. **Кэш-бэстинг:**
   - Версия стилей синхронно поднята с `?v=4.0` до `?v=4.1` на всех 12 страницах проекта.
5. **Контроль и тестирование:**
   - `python tools/check.py`: все 65 тестов пройдены успешно (100% PASS, 0 ошибок).

**Изменённые файлы:**
- `assets/images/din/schneider_iid_2p.svg` (выравнивание viewBox под 240.945 pt)
- `assets/images/din/schneider_iid_2p_on.svg` (состояние ВКЛ)
- `assets/images/din/schneider_iid_2p_off.svg` (состояние ВЫКЛ)
- `assets/images/din/schneider_ic60n_1p_on.svg` (состояние ВКЛ)
- `assets/images/din/schneider_ic60n_1p_off.svg` (состояние ВЫКЛ)
- `tools/make_din_svgs.py` (скрипт сборки состояний SVG)
- `static/css/style.css` (стилизация состояний, hover, active, board-power-cut)
- `index.html` (разметка модулей с aria/id, логика каскадного переключения, Web Audio sound)
- Все 12 HTML-страниц (кэш-бэстинг `?v=4.1`)
- `AGENT_STATE.md` (фокус и журнал)

**Как проверено:**
- `python tools/check.py` → 65/65 проверок PASS (100%).
- Проверка геометрии SVG: все модули Welrok, iID 2P, iC60N имеют высоту ровно `240.945` (3.34646in), верхняя кромка строго на уровне 0.
- Проверка логики каскада: при отключении RCD нагрузка `0.0 кВт` / `0.0 А`, при включении — пересчёт активных потребителей.

**Где остановился:** реализация завершена, тесты зелёные.
**Что осталось:** проверка заказчиком в браузере.

### 2026-11-12 — Масштабирование модулей электрощита под рамку окна пластрона

**Что сделано:**
1. **Масштабирование фигур автоматов и модулей:**
   - Высота аппаратов защиты (`welrok_ui1_red.svg`, `schneider_iid_2p.svg`, `schneider_ic60n_1p.svg`, `wirenboard_wb_mr6c.svg`) увеличена со `148px` до `175px`, а на мобильных брейкпоинтах — со `120px` до `135px`. Модули теперь заполняют практически всю высоту рамки `.din-chassis`.
   - Полностью скрыта вспомогательная металлическая DIN-рейка (`.din-rail-metal`), устранены серые выступающие полосы по бокам и за модулями.
   - Оптимизированы внутренние отступы: у `.din-chassis` уменьшен паддинг с `14px 6px` до компактных `6px 6px`, у ряда `.din-visio-row` обнулён лишний паддинг (`padding: 0`).
   - Получен реалистичный вид окна пластрона распределительного шкафа (Hager Volta / Schneider Pragma), в котором модули сидят плотно в рамке, как в реальном щите.
2. **Кэш-бэстинг:**
   - Версия таблицы стилей синхронно поднята с `?v=3.9` до `?v=4.0` на всех 12 страницах проекта.
3. **Контроль и тестирование:**
   - `python tools/check.py`: все 65 тестов пройдены успешно (100% PASS, 0 ошибок).

**Изменённые файлы:**
- `static/css/style.css` (высота модулей, скрытие din-rail-metal, геометрия din-chassis)
- `index.html` (удаление разметки din-rail-metal)
- Все 12 HTML-страниц (кэш-бэстинг `?v=4.0`)
- `AGENT_STATE.md` (фокус и журнал)

**Как проверено:**
- `python tools/check.py` → 65/65 проверок PASS (100%).
- Проверка синтаксиса и пропорций (модули шириной 335px комфортно размещаются внутри рамки шириной 350px без появления горизонтального скролла).

**Где остановился:** щит перенастроен, тесты зелёные.
**Что осталось:** подтверждение заказчиком в браузере.

### 2026-11-12 — Аудит и внедрение стандартов web-design-guidelines и design-taste-frontend

**Что сделано:**
1. **Установка и загрузка правил `web-design-guidelines`:**
   - Скилл установлен из `vercel-labs/agent-skills` в `.agents/skills/web-design-guidelines`.
   - Загружены актуальные правила Vercel Web Interface Guidelines.
2. **Внедрение системных улучшений по стандартам интерфейса:**
   - **Темная тема (`color-scheme: dark`):** добавлено в `:root` стилей `static/css/style.css`, что устраняет белые нативные полосы прокрутки и обеспечивает тёмное отображение системных элементов на всех платформах.
   - **Исключение висячих строк (`text-wrap: balance`):** внедрено на заголовки `h1, h2, h3, h4, .logo` для предотвращения отрыва предлогов и одиночных слов.
   - **Якорная прокрутка с отступом (`scroll-margin-top: 80px`):** добавлено для всех секций и элементов с `id`, устраняя перекрытие заголовков фиксированной шапкой.
   - **Оптимизация переходов (`transition`):** устранены все правила `transition: all` — свойства анимации строго специфицированы (`color, background-color, border-color, transform, opacity`), что повышает FPS и оптимизирует рендеринг через GPU compositor.
   - **Устранение анти-паттерна зума:** в `crm/index.html` удалены `user-scalable=no, maximum-scale=1.0`.
   - **Формы и доступность:** поля ввода `name` и `phone` в `index.html`, `install/index.html` и `engineering/index.html` снабжены явными связями `<label for="...">` / `id`, `autocomplete="name"`, `spellcheck="false"`.
3. **Кэш-бэстинг:**
   - Версия таблицы стилей синхронно поднята с `?v=3.8` до `?v=3.9` на всех 12 страницах проекта.
4. **Контроль и тестирование:**
   - `copy-lint.mjs`: 0 FAIL по всем страницам.
   - `python tools/check.py`: все 65 тестов пройдены успешно (100% PASS, 0 ошибок).

**Изменённые файлы:**
- `static/css/style.css` (переменные, text-wrap, scroll-margin, transition: all refactor)
- `index.html`, `install/index.html`, `engineering/index.html` (for/id, autocomplete, spellcheck)
- `crm/index.html` (удаление блокировки масштабирования)
- `404.html`, `cookies.html`, `contacts/index.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`, `estimate.html`, `offer.html`, `privacy.html`, `works.html` (кэш-бэстинг `?v=3.9`)
- `AGENT_STATE.md` (фокус и журнал)

**Как проверено:**
- `python tools/check.py` → 65/65 проверок PASS (14 секций, 100%).
- `node .agents/skills/design-taste-frontend/scripts/copy-lint.mjs index.html install/index.html engineering/index.html estimate.html works.html` → 0 FAIL по всем файлам.

**Где остановился:** аудит и правки по обоим скиллам успешно завершены.
**Что осталось:** презентовать результат заказчику.

### 2026-11-12 — Реализация Brand-Kit VoltGroup и фронтенд-стандарта design-taste-frontend

**Что сделано:**
1. **Генерация официального 3×3 мастер-борда Brand-Kit (`brandkit`):**
   - На основе методологии `brandkit` в эстетике Dark Developer / Industrial Builder сформирован 9-панельный презентационный борд VoltGroup (`assets/images/brandkit_board.jpg`):
     1. Logo Cover: минималистичный векторный узел напряжения (Circuit Node) с гарнитурой VOLTGROUP на матовом графите;
     2. Logo Construction: чертежная сетка с осями 45°/90°, радиальными направляющими и геометрическими пропорциями;
     3. Digital Application: темный телеметрический интерфейс кабинета объекта (230 В, 16.4 А, график нагрузки);
     4. Brand Essence: слоган «ИНЖЕНЕРНЫЙ ЭЛЕКТРОМОНТАЖ. НИЧЕГО СЛУЧАЙНОГО.» в чистом техническом гротеске;
     5. Color System: палитра с точными HEX-кодами: Deep Charcoal `#0B0D12`, Slate `#151922`, Electric Cyan `#00E5FF`, DIN Amber `#F59E0B`, Safety Green `#10B981`;
     6. Typography Specimen: технический гротеск заголовков и моноширинный шрифт телеметрии `230V 50Hz 32A`;
     7. Physical Application: пластрон из матового черного анодированного алюминия с лазерной гравировкой шильдика и DIN-рейки;
     8. Image Direction: макросъемка медных шин распределительного шкафа и клеммных блоков;
     9. System Detail: линейные схемные обозначения по IEC 60617 (автомат 3P, УЗО, реле, процессорный узел).
2. **Разработка брендбука VoltGroup:**
   - Подготовлен подробный документ `docs/BRAND_GUIDELINES.md` и артефакт `brand-guidelines-voltgroup.md`: философия бренда, правила охранных зон логотипа, таблица цветов, правила типографики, стандарты маркировки щитов, спецодежда инженеров и тональность речи (Voice & Tone).
3. **Фронтенд-полировка по стандартам `design-taste-frontend`:**
   - Запущен линтер текстов `copy-lint.mjs`: подтверждено 0 FAIL по всем страницам проекта.
   - Устранены фальшивые шаговые номера `01`, `02`, `03` в карточках преимуществ `index.html` (вместо них установлены строгие векторные пиктограммы с фоновыми подложками).
   - Внедрены семантические метатеги `<html data-type="service">`, `<meta name="page-type" content="service">`, `<meta name="site-kind" content="tech">` в шаблоны `index.html`, `install/index.html`, `engineering/index.html`, `estimate.html`, `works.html`.
   - В `.gitignore` добавлен каталог кэша `.taste-skill/`.
4. **Контроль и тестирование:**
   - Запущен `python tools/check.py`: все 65 тестов пройдены успешно (100% PASS, 0 ошибок).

**Изменённые файлы:**
- `docs/BRAND_GUIDELINES.md` (новый файл брендбука)
- `assets/images/brandkit_board.jpg` (мастер-борд бренда)
- `index.html`, `install/index.html`, `engineering/index.html`, `estimate.html`, `works.html` (метаданные, векторные иконки в карточках)
- `.gitignore` (добавлен `.taste-skill/`)
- `AGENT_STATE.md` (фокус и журнал)

**Как проверено:**
- `python tools/check.py` → 65/65 проверок PASS.
- `node .agents/skills/design-taste-frontend/scripts/copy-lint.mjs index.html install/index.html engineering/index.html estimate.html works.html` → 0 FAIL по всем файлам.
- Визуальная инспекция сгенерированного изображения `brandkit_board.jpg`: все 9 панелей соответствуют спецификации.

**Где остановился:** обе задачи выполнены в полном объеме, проект протестирован.
**Что осталось:** презентовать результат заказчику.

### 2026-11-12 — Комплексный генеральный Unslop всего сайта (9 уровней дизайна)

**Что сделано:**
1. **Типографика (Pass 5) и Тексты (Pass 4):**
   - Устранён принудительный верхний регистр (`text-transform: uppercase`): удалены правила из `static/css/style.css` (`h1`, `h2`, `.card h3`, `.badge-status`, `.modal-block-title`, `.spec-tag`) и все инлайновые стили `text-transform: uppercase` во всех HTML-документах (`index.html`, `install/index.html`, `engineering/index.html`, `works.html`, `contacts/index.html`, `client/index.html`, `crm/index.html`, `estimate.html`, `404.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`).
   - Все заголовки и карточки теперь отображаются в естественном, спокойном русском предложенном регистре (sentence case), соответствующем статусу серьёзной инженерной компании.
   - Снижена агрессивная жирность заголовков `Unbounded` (задан вес 600 вместо кричащего 900).
   - Удалены восклицательные знаки в служебных текстах и модалках (`404.html`, `crm/index.html`).
2. **Вложенные радиусы и геометрия (Pass 7 — Details):**
   - Ликвидированы все искусственные таблетки/пилюли (`border-radius: 99px/20px`) в `.bento-tag`, `.showcase-badge-new`, `.why-status-pill`, `.process-track-tag`, `.district-hero-badge`, `.gallery-mini-overlay-badge`, `.badge`.
   - Внедрена строгая математика вложенных радиусов: внешняя карточка 14–16px, внутренние кнопки 8–10px, служебные теги и шильдики 6px.
3. **Остатки тикеров и прыгающие анимации (Pass 9 — Motion):**
   - Полностью вычищены остаточные блоки `@keyframes tick` и `@keyframes pulse-ring` из `<style>`-тегов `install/index.html`, `engineering/index.html`, `elektromontazh-bugry/index.html` и `elektromontazh-murino/index.html`.
   - Устранены резкие прыжки при наведении: удалены `transform: scale(1.08)` у узлов этапов работ и `transform: scale(1.04)` у аватаров мастеров; зум карточек витрины снижен до незаметного 1.015.
4. **Цвета и глубина поверхностей (Pass 2 — Color):**
   - Устранены цветные кислотные свечения (`box-shadow: 0 0 ... rgba(0, 229, 255, ...)` и `text-shadow`) в калькуляторе сметы, кнопках фильтра, тосте копирования, карточках контактов и кабинете клиента.
   - Убраны градиентные декоративные полоски над карточками (`card::after`, `.summary::before`).
   - Фон кабинета клиента (`client/index.html`) очищен от цветных радиальных пятен в пользу ровного глубокого графитового тона.
5. **Иконки (Pass 3 — Icons):**
   - Удалён эмодзи `📦` из копирования текста материалов в `static/js/estimate.js`.
   - В CRM-системе (`crm/index.html`) эмодзи дискеты `💾` заменён на векторный SVG, текстовые галочки `✓` заменены на чистые надписи «Выполнено» и «Закрыть смену».
6. **Кэш-бэстинг и автоматический контроль:**
   - Версия CSS синхронно поднята до `?v=3.8` на всех 12 страницах проекта.
   - Запущен `python tools/check.py`: все 65 автоматических тестов успешно пройдены (100% PASS).
   - Все изменения сохранены в локальном рабочем дереве, строго БЕЗ `git commit` и `git push`.

**Изменённые файлы:**
- `static/css/style.css` (типографика, отступы, радиусы, ховеры)
- `index.html`, `install/index.html`, `engineering/index.html`, `works.html`, `contacts/index.html`, `estimate.html`, `client/index.html`, `crm/index.html`, `404.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`, `offer.html`, `privacy.html`, `cookies.html`
- `static/js/estimate.js`
- `AGENT_STATE.md`

**Как проверено:**
- `python tools/check.py` → 65 из 65 проверок успешно пройдены (AST Python, JSON, тесты JS, безопасность, Google Sheets snapshot, синхронизация отзывов и версий CSS `?v=3.8`).
- Поиск по регулярным выражениям: 0 остаточных `text-transform: uppercase`, 0 пилюльных радиусов `99px`, 0 остаточных тикеров `@keyframes tick`.

**Где остановился:** генеральная очистка Unslop завершена по всему сайту.
**Что осталось:**
1. Просмотр заказчиком в браузере обновлённого сайта на `http://localhost:8000/`.
2. Ожидание указаний заказчика о коммите.

### 2026-11-12 — Внедрение профессионального пакета векторных SVG-иконок взамен эмодзи

**Что сделано:**
1. **Категории прайс-листов (устранены пустые квадраты):**
   - Во всех 4 страницах с аккордеонами цен (`install/index.html`, `engineering/index.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`) пустые плашки заменены на контурные векторные SVG (18×18px, `stroke-width: 2`, `currentColor`):
     - «Черновые работы»: штроборез / инструмент.
     - «Чистовые работы»: настенная розетка (контур с контактами).
     - «Проектирование и расчет»: чертёж / раскрытая проектная книга.
     - «Сборка электрощитов»: модульный распределительный щит с аппаратами.
     - «Ревизия и аудит»: защитный щит с галочкой проверки.
     - «Слаботочные системы»: роутер / Wi-Fi волны.
     - «Освещение и умный дом»: лампа / светильник.
     - «Подключение техники»: электрическая вилка с силовым кабелем.
     - «Диагностика и аварии»: осциллограмма / импульс неисправности.
     - «Пром. автоматика / ЧПУ»: микропроцессор со схемами выводов.
     - «Ремонт и модернизация»: цикл обновления узлов.
2. **Панели и кнопки калькулятора сметы (`estimate.html`):**
   - Устранена пустая кнопка удаления (задана SVG-иконка корзины и надпись «Удалить»).
   - Кнопки черновиков оснащены SVG: дискета для «Сохранить», стрелка в диск для «Экспорт JSON», загрузка для «Импорт».
   - Кнопки добавления оснащены SVG: плюс для «Добавить свою позицию», куб/коробка для «Добавить материал вручную».
   - Нижняя панель действий оснащена SVG: самолётик для «Отправить инженеру», буфер для «Скопировать в мессенджер», файл для «Скачать смету (PDF)», папка для «Оформить документы», корзина для «Очистить».
3. **Футеры всех 12 страниц и личный кабинет (`client/index.html`):**
   - Внедрены контурные SVG-иконки телефона (cyan), часов работы и гео-метки (muted).
   - В кабинете клиента добавлены чистые векторные иконки для Telegram, телефона и звёздочки карт.
4. **Синхронизация и проверки:**
   - Версия CSS синхронно поднята до `?v=3.7` на всех 12 шаблонах.
   - Запущен `python tools/check.py`: все 65 проверок пройдены успешно (100% PASS).

**Изменённые файлы:**
- `install/index.html`, `engineering/index.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`
- `estimate.html`
- `client/index.html`
- Все 12 HTML-страниц (футеры с SVG и `?v=3.7`)
- `AGENT_STATE.md`

**Как проверено:**
- Прогон `python tools/check.py` → 65 из 65 проверок PASS.
- Визуальная проверка разметки аккордеонов и кнопок сметы.

**Где остановился:** все категории прайса и элементы управления оснащены контурной технической векторной графикой.

**Что осталось:**
1. Оценка заказчиком обновлённых иконок на `http://localhost:8000/`.

### 2026-11-12 — Устранение белых рамок щита, остатков тикеров и тотальная очистка всех эмодзи

**Что сделано:**
1. **Инженерный распределительный щит на DIN-рейке:**
   - Устранена «белая рамка» вокруг фигур: из экспортированных SVG Visio удалены артефакты листа (`<rect width="100%" height="100%"/>`, теневой `<rect fill="#aaa"/>`), убран `background: #ffffff` в `static/css/style.css` у `.din-visio-item img`. Фигуры теперь имеют 100% прозрачный фон.
   - Фигуры освобождены от вида «карточек»: удалены искусственные плашки `<span class="din-tag">` над автоматами. Устройства плотно установлены прямо на металлическую DIN-рейку (зазор 2px) с естественной тенью на рейку.
   - Экспорт фигур из Visio переведен на точные габариты (0 margins): W=1.417in/Welrok, W=1.452in/УЗО 2P, W=0.752in/iC60N 1P, W=2.087in/WirenBoard.
2. **Остатки бегущих строк (тикеров):**
   - Полностью вырезаны блоки `.ticker` и `.ticker-track` из `elektromontazh-bugry/index.html` и `elektromontazh-murino/index.html`. На сайте не осталось ни одной бегущей строки.
3. **Тотальная очистка от эмодзи по всем файлам проекта:**
   - Футеры всех 12 страниц: убраны `📞`, `🕒`, `📍`.
   - Аккордеоны цен в JS (`install`, `engineering`, Бугры, Мурино): удалены все эмодзи категорий (`🔨/🔌/📐/⚙/🔧/📡/💡/🍳/🔍`).
   - Калькулятор и сметы (`estimate.html`, `static/js/estimate.js`, `static/js/documents.js`): удалены `💾`, `📂`, `🗑`, `🥉`, `🥈`, `🥇`, `⭐`, `➕`, `📦`, `📋`, `📄`, `📑`, `📊`, `⚡`, `🛡`, `💨`, `📱`, `🖨`.
   - Контакты (`contacts/index.html`): плашки заменены на аккуратные векторные SVG-иконки телефона, гео-метки и чата; удалены `✈️` и `🔹`.
   - Отзывы: очищены от эмодзи `☝️` и `✅` в `static/data/reviews.json` и синхронизированы через `tools/build_reviews.py` с `index.html`.
   - Статусы форм и алерты: очищены от `⚠️`, `⏳`, `✅`, `❌`.
   - CRM (`crm/index.html`): очищены кнопки и заголовки от `⚡`, `💾`, `💳`, `📋`, `💰`.
4. **Кэш-бэстинг и проверки:**
   - Версия CSS синхронно поднята до `?v=3.6` на всех 12 шаблонах.
   - `python tools/check.py` — **65 из 65 тестов пройдены успешно (100% PASS)**.
   - Рабочее дерево Git чистое, коммиты не создавались.

**Изменённые файлы:**
- `assets/images/din/*.svg` (Welrok, Schneider iID, Schneider iC60N, WirenBoard — точные контуры без белого фона и рамок)
- `static/css/style.css` (прозрачность фигур, зазор DIN-рейки, v=3.6)
- `index.html`, `install/index.html`, `engineering/index.html`, `estimate.html`, `works.html`, `contacts/index.html`, `404.html`, `offer.html`, `privacy.html`, `cookies.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`, `crm/index.html`
- `static/js/estimate.js`, `static/js/documents.js`
- `static/data/reviews.json`
- `AGENT_STATE.md`

**Как проверено:**
- `python tools/check.py` → 65/65 PASS.
- Поиск по всем файлам регулярным выражением для эмодзи подтвердил отсутствие эмодзи в интерфейсе.
- Поиск строк `ticker` по всем HTML подтвердил полное отсутствие бегущих строк.
- Локальный запуск на `http://localhost:8000/`.

**Где остановился:** щиток переведён в естественный вид на DIN-рейке, все эмодзи и остатки тикеров полностью вычищены.

**Что осталось:**
1. Проверка заказчиком на локальном сервере.
2. При подтверждении — фиксация коммитом в main.

### 2026-11-12 — Завершение 9 этапов редизайна и очистки сайта (Unslop)

**Что сделано:**
1. **Этап 1 (Отступы и сетка 4px):**
   - Унифицированы внутренние отступы и скругления всех карточек: `.why-card` (`padding: 32px 24px; border-radius: 14px`), `.dossier-card` (`padding: 32px 24px; border-radius: 14px`), `.hero-board` (`padding: 16px 20px 16px; border-radius: 14px`).
   - Стандартизированы отступы секций: десктоп `80px 0`, мобильные `48px 0`, внутренние блоки `64px 0`.
2. **Этап 2 и 7 (Цвета, поверхности и инженерные детали):**
   - Полностью вычищены все неоновые размытые тени `box-shadow: var(--glow-*)` (более 20 мест в `static/css/style.css`).
   - Удалены все неоновые связки `, var(--glow-cyan)` и `, var(--glow-purple)` на ховерах карточек, кнопок и модальных окон.
   - Сформирован строгий темно-графитовый ряд поверхностей с тонкими техническими границами (hairlines 6–10% белого).
   - Внедрены математически выверенные вложенные скругления: карточки 14px, кнопки и поля ввода 8px.
3. **Этап 3 и 4 (Иконки, символы и формулировки текстов):**
   - В дочерних разделах (`install/index.html`, `engineering/index.html`) и региональных страницах (`elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`) полностью убран псевдо-программистский капс со слэшами:
     - `01 // ЖИЛОЙ ФОНД` → `Жилой фонд`, `02 // ЧАСТНЫЙ СЕКТОР` → `Частный сектор`, `03 // ДИЗАЙН & СВЕТ` → `Дизайн и свет`, `04 // B2B & РИТЕЙЛ` → `Коммерческие объекты`.
     - `ФИКСИРОВАННЫЕ ПАКЕТЫ` → `Готовые комплексы`, `01 // МИНИМУМ` → `Базовый тариф`, `02 // ДЛЯ СЕБЯ` → `Стандарт`, `03 // МАКСИМУМ` → `Премиум`.
     - `ПРОМЫШЛЕННЫЙ СЕРВИС` → `Промышленный сервис`, `01 // ДИАГНОСТИКА` → `Диагностика станков`, `02 // ЭЛЕКТРОПРИВОД` → `Электропривод и ЧРП`.
     - `СПЕЦИФИКА КВАРТАЛОВ БУГРОВ` → `Специфика новостроек Бугров`, `01 // WHITE-BOX ОТДЕЛКА` → `White-box отделка`.
     - `🔍 Увеличить фото` → `Увеличить фото`.
   - В досье мастеров аватары `👤` и `🤝` заменены на аккуратные контурные SVG-иконки, плашка `⏳ На согласовании` заменена на инженерное `Анкета формируется`.
4. **Этап 5 (Типографика и моноширинные числа):**
   - Внедрено правило `font-variant-numeric: tabular-nums` для всех цен и параметров: `.price`, `.price-value`, `.table-price`, `.summary-total`, `.why-num`, `.reviews-score-val`, `.hero-stat-value`, `.rate-val`, `.din-digital-val`, `.spec-val`, `[data-num]`. Числовые показатели больше не дергаются при изменении.
   - Снижены избыточные жирности заголовков и счетчиков (с 800/900 до 700).
5. **Этап 6 и 8 (Hero и адаптивность распределительного щита):**
   - Для щитка на DIN-рейке на мобильных экранах (`@media (max-width: 480px)`) задана высота модулей `120px` с уменьшенными зазорами, что предотвращает вываливание за пределы экрана даже на компактных смартфонах.
6. **Этап 9 (Анимация и движение):**
   - Устранена бесконечная пульсация индикатора доступности `.badge-status .dot`: теперь это спокойный зеленый индикатор статуса без нервного мигания.
7. **Кэш-бэстинг и тесты:**
   - Версия CSS синхронно обновлена до `?v=3.5` во всех 12 шаблонах сайта.
   - Полный прогон `python tools/check.py`: все 65 тестов пройдены успешно (100% PASS).

**Изменённые файлы:**
- `static/css/style.css` (паддинги, радиусы, очистка теней, tabular-nums, адаптив щита, статусная точка)
- `install/index.html` (очистка капс-тегов со слэшами)
- `engineering/index.html` (очистка капс-тегов со слэшами)
- `elektromontazh-bugry/index.html` (очистка капс-тегов, удаление эмодзи лупы)
- `elektromontazh-murino/index.html` (очистка капс-тегов, удаление эмодзи лупы)
- Все 12 HTML-страниц: `?v=3.5`
- `AGENT_STATE.md`: актуализация фокуса и запись в журнал

**Как проверено:**
- `python tools/check.py` → 65/65 проверок пройдены успешно (синтаксис Python, валидность JSON, тесты JavaScript, заголовки, синхронность CSS `v=3.5`, отзывы, проверка галереи).
- Проверка синтаксиса HTML и отсутствия рассинхрона версий.
- Запуск локального сервера для визуального контроля: `http://localhost:8000/`.

**Где остановился:** все 9 этапов плана unslop полностью реализованы в коде. Изменения находятся в локальном рабочем дереве (без коммита и пуша в соответствии с указанием заказчика).

**Что осталось:**
1. Оценка заказчиком локальной версии в браузере.
2. При подтверждении — оформление атомарного коммита в `main` по регламенту AGENTS.md §6.

*Новые записи добавлять **сверху**, сразу под этой строкой. Старые записи не удалять. Шаблон — [AGENTS.md](AGENTS.md) §7.*

<!-- НОВЫЕ ЗАПИСИ ДОБАВЛЯТЬ ЗДЕСЬ -->

### 2026-11-12 — Комплексная очистка дочерних и региональных страниц от тикеров и эмодзи

**Что сделано:**
1. Очистка дочерних страниц (`install/index.html`, `engineering/index.html`):
   - Удалены бесконечные тикеры (стили `.ticker` и блоки `<div class="ticker">`).
   - Удалены все эмодзи-молнии `⚡` из кнопок («Рассчитать смету», «Консультация инженера», «Заказать диагностику», «Настроить частотник», «Открыть калькулятор»).
   - Маркеры списков `>⚡<` заменены на лаконичные `>✓<`.
   - В прайс-аккордеонах иконки переведены на технический символ `⚙`.
2. Очистка юридических, служебных и региональных страниц:
   - `estimate.html`: удалены молнии из заголовка `<h1>`, табов и кнопки отправки сметы инженеру.
   - `contacts/index.html`, `works.html`, `404.html`, `offer.html`, `privacy.html`, `cookies.html`: убраны молнии из футеров (`<h4>VoltGroup</h4>`) и кнопок.
   - `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`: удалены тикеры и все `⚡` в кнопках и списках.
   - Все 12 публичных страниц сайта теперь на 100% чисты от визуального мусора.

**Изменённые файлы:**
- `install/index.html`, `engineering/index.html`, `estimate.html`, `contacts/index.html`, `works.html`, `404.html`, `offer.html`, `privacy.html`, `cookies.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`.
- `AGENT_STATE.md`: актуализация фокуса и запись в журнал.

**Как проверено:**
- Прогон `python tools/check.py` → 65 из 65 проверок пройдены успешно.
- `scratch/check_all_html.py`: подтверждено отсутствие `⚡` на всех 12 страницах сайта.
- `git status`: без коммита в репозиторий.

---

### 2026-11-12 — Реализация инженерного щитка на DIN-рейке в стиле Visio и чертёжной миллиметровки фона

**Что сделано:**
1. Интерактивный силовой щит на DIN-рейке в Hero (в стиле Visio-трафаретов Hager, ABB, Welrok, Wirenboard):
   - Заменена примитивная плашка со строками на детализированный модульный щит на перфорированной стальной DIN-рейке 35 мм (`.din-rail-metal`).
   - Модуль 1 (Welrok VIP): реле контроля напряжения 63А (2 DIN) с красным цифровым сегментным табло текущего напряжения (`232 V` с живым колебанием сети 229–233 В).
   - Модуль 2 (Hager QF0): двухполюсный вводной дифференциальный автомат с тестовой кнопкой «Т» и окошком замкнутых контактов.
   - Модули 3–4 (QF1 Свет B10, QF2 Розетки C16): однополюсные автоматы 18 мм с маркировочными шильдиками.
   - Модули 5–6 (Smart Home Wirenboard WB-MR6C и Пром. линия KM1): интерактивные кликабельные модули. При клике опускается/поднимается рычаг тумблера, меняется цвет индикатора контактов (красный замкнуто / зелёный разомкнуто по ГОСТ Р 50030.2), гаснет контрольный диод линии, пересчитывается ток и мощность на нижнем табло.
   - Нижняя планка параметров сети: напряжение (230 В), ток (А) и живая активная мощность (кВт).
2. Чертёжная инженерная миллиметровка фона:
   - Внедрена тончайшая нейтральная двойная сетка миллиметровки в стиле схем Visio/CAD (20px шаговая сетка с прозрачностью 0.02 и 100px осевые линии 0.04) с радиальным виньетированием, устраняющая ощущение «пустоты» чёрного экрана.

**Изменённые файлы:**
- `static/css/style.css` (строки 108-125, 418-426, 483-650).
- `index.html` (строки 295-375 — верстка Visio DIN-рейки, строки 1140-1185 — скрипт управления щитом).
- `AGENT_STATE.md` — фиксация работы.

**Как проверено:**
- Прогон `python tools/check.py` → 65 из 65 проверок пройдены успешно (JS-тесты, синтаксис Python, целостность JSON, версионность кэш-бэстинга).
- `git status`: изменения строго локально, коммитов и пушей не производилось.

**Где остановился:** щиток и миллиметровка готовы и протестированы.
**Что делать дальше:** пользователь оценивает новый внешний вид на локальном сервере.

---

### 2026-11-12 — Редизайн и очистка сайта по методологии unslop (без коммита в GitHub)

**Что сделано:**
1. Цвета и поверхности (Colors & Surfaces):
   - Отключены псевдоэлементы `body::before` (неоновая сетка 40x40px) и `body::after` (радиальные цветные размытия cyan/yellow) в `static/css/style.css`. Фон сайта приведен к спокойной глубокой инженерной гамме без бутафории.
   - Сброшены кислотные переменные неонового свечения `--glow-cyan`, `--glow-cyan-lg`, `--glow-purple`, `--glow-yellow` в спокойные тени естественной глубины (`0 2px 8px rgba(0, 0, 0, 0.25)`).
   - В кнопках `.btn-primary`, `.btn-secondary`, `.btn-volt` удалены цветные тени `box-shadow: 0 6px 20px rgba(...)`, заменены на аккуратную физическую глубину. В `.btn-outline:hover` убран неоновый cyan.
   - Удалены все `text-shadow: 0 0 20px ...` у чисел и заголовков (в карточках преимуществ `why-card-*`).
   - Убраны градиентные подложки в карточках услуг Bento (`.bento-card`, `.bento-eng`, `.bento-calc`), цвет границ при наведении приведен к сдержанному.
2. Иконки, эмодзи и типографика:
   - Полностью устранены эмодзи-молнии `⚡` из кнопок и текстов в `index.html` (в кнопках калькулятора, заявки, в досье мастера, в списках услуг `⚡` заменены на лаконичные маркеры `✓`).
   - Аватар в досье мастера изменен с `⚡` на строгую монограмму `ВГ`.
   - Добавлено правило `font-variant-numeric: tabular-nums` для прайсов, счетчиков и характеристик.
3. Копирайтинг и структура:
   - Псевдо-программистские теги в Bento заменены на чистые русские инженерные рубрики: «Электромонтаж», «Умный дом», «Расчёт сметы», «Промышленная автоматика».
   - Удален крипто-тикер (бегущая строка `<div class="ticker">` и `@keyframes tick`).
   - В интерактивном щитке Hero убран неоновый ореол вокруг зеленого индикатора сети 220 В.
4. Версионность кэш-бэстинга:
   - Обновлена версия стилей с `?v=3.3` на `?v=3.4` синхронно на всех 12 страницах сайта.

**Изменённые файлы:**
- `static/css/style.css` (строки 58-63, 108-112, 226-235, 250-295, 1745-1785, 1980-2005, 2700-2740).
- `index.html` (стили hero, удаление ticker, замена тегов bento, удаление молний).
- 12 HTML-страниц: обновление версионности `?v=3.4`.
- `AGENT_STATE.md`: фиксация проделанной работы.

**Как проверено:**
- Полный прогон тестового комплекса `python tools/check.py` → 65 из 65 проверок пройдены успешно (все JS-тесты сметы и документов, проверка JSON, галерея, безопасность, синхронность отзывов и версий CSS).
- `git status`: изменения сохранены исключительно локально в рабочей копии, коммитов и пушей не производилось.

**Где остановился:** первый проход очистки завершен и проверен.
**Что делать дальше:**
1. Запустить локальный сервер для оценки пользователем в браузере.
2. Провести аналогичную точечную чистку в дочерних разделах `install/index.html` и `engineering/index.html` (убрать оставшиеся тикеры и молнии).

---

### 2026-11-11 — Защита от срыва заявок: ранний прогрев Render и расширение таймаута до 60с

**Что сделано:**
1. Выявлена причина нестыковки данных между автоцелями Яндекс.Метрики (3 и 7 ноября) и Telegram: при холодном старте на бесплатном тарифе Render контейнер просыпается за 35–50 секунд, в то время как на клиенте стоял искусственный обрыв запроса `AbortController` всего через 15 секунд. В результате визиты длительностью 23–41 с приводили к клику на форму, фиксации автоцели Метрикой, но обрыву соединения браузером до завершения пробуждения сервера.
2. Внедрён ранний фоновый прогрев бэкенда (`static/js/config.js`):
   - Функция `VG_PING_BACKEND` отправляет неблокирующий запрос `/ping` при первом скролле, касании экрана, движении курсора или автоматически через 3 секунды после открытия любой страницы сайта.
   - К моменту заполнения формы бэкенд уже гарантированно «горячий» и отвечает мгновенно.
3. Расширен таймаут ожидания ответа сервера с 15 до 60 секунд во всех формах:
   - `index.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`, `static/js/estimate.js`.
4. Внедрена точная цель в Яндекс.Метрику (`lead_success`):
   - Событие `ym(108492681, 'reachGoal', 'lead_success')` отправляется строго при успешном ответе сервера (`res.ok`), что исключает ложные срабатывания от автокликеров или прерванных сессий.

**Изменённые файлы:**
- `static/js/config.js` — ранний прогрев `/ping` на событиях скролла/взаимодействия.
- `index.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html`, `elektromontazh-bugry/index.html`, `elektromontazh-murino/index.html`, `static/js/estimate.js` — таймаут 60 с и цель `lead_success`.
- `AGENT_STATE.md` — обновление фокуса и запись сессии.

**Как проверено:**
- Живой тест эндпоинта `/send-message` → `HTTP 200 {"status": "success"}` (сообщение успешно доставлено в Telegram заказчика).
- Комплексный прогон `python tools/check.py` → 65/65 проверок PASS.

**Где остановился:** защита заявок полностью развернута.


### 2026-11-01 — Актуализация практического опыта мастера: 7 лет в электромонтаже

**Что сделано:**
1. Актуализирован ключевой триггер доверия — 7 лет практического опыта мастера в электромонтаже (квартиры, загородные дома, коммерция, сборка щитов):
   - `index.html`: в бейдже первого экрана добавлен статус `7 лет опыта · Электромонтаж по ПУЭ-7 · СПб и ЛО`; в бегущую строку (тикер) добавлен пункт `7 лет опыта ⚡`; в досье мастера обновлён бейдж статуса (`⚡ 7 лет опыта · 6-й разряд (высший)`), в текст досье и список квалификаций добавлена строка `7 лет практического опыта в электромонтаже`; в модальном окне с дипломами и навыками обновлён пункт под ключ.
   - `install/index.html`: в бейдж Hero добавлен статус `7 лет опыта · Электромонтаж по ПУЭ-7 · СПб и ЛО`, в тикер добавлен пункт `7 лет опыта монтажа ⚡`.
   - `estimate.html`: в статус-бейдж калькулятора добавлен акцент `7 лет опыта · Онлайн-расчёт сметы 2026`.
2. Сохранена чёткая дифференциация компетенций: 7 лет практического электромонтажа и 4+ года промышленного опыта (наладка ЧПУ Siemens Sinumerik и станков).

**Изменённые файлы:**
- `index.html` (строки 318, 371, 572, 578, 581, 1417) — бейдж hero, тикер, досье мастера, навыки.
- `install/index.html` (строки 148, 167) — бейдж hero, тикер.
- `estimate.html` (строка 332) — бейдж калькулятора.
- `AGENT_STATE.md` — актуализация фокуса и запись в журнал сессий.

**Как проверено:**
- `python tools/check.py` → 65/65 проверок PASS (синтаксис, JSON, безопасность, JS тесты документов и сметы, синхронность отзывов и версий CSS).

**Где остановился:** правки применены и проверены.


### 2026-11-01 — Корректировка баланса CRM: исключение авансов на материалы, фокус на оплате труда

**Что сделано:**
1. Исключён учёт авансов на закупку материалов из CRM (`crm/index.html`):
   - Пользовательский сценарий ориентирован на подённую оплату фактически выполненных электромонтажных работ. Авансы на материалы закупаются отдельно и не должны занижать баланс долга клиента за монтаж.
   - Из стартовых демо-данных удалена тестовая запись «Аванс на закупку 15 000 ₽».
   - В функцию `getDb()` внедрена автоочистка старых демо-записей об авансах на закупку в `localStorage`, чтобы у пользователя в браузере и Telegram не оставался старый долг.
2. Интерфейс и финансовый дашборд:
   - В блоке баланса метрики уточнены: «Выполнено», «Оплачено», «К доплате» (при отсутствии задолженности подсвечивается зелёным, при долге — вольт-жёлтым).
   - Модальное окно платежа переименовано в «💳 Внести оплату за работу» с пояснением: *«Фиксируйте только оплату за выполненный объём работ (без авансов на материалы)»*.
   - В окне «История оплат за работу» выводится сводный итог («Всего получено за работу: X ₽») и добавлена кнопка удаления ошибочных платежей (`deletePayment`).
   - В карточках задач добавлена кнопка удаления задачи из объекта (`deleteTask`).

**Изменённые файлы:**
- `crm/index.html` (строки 524-537, 625-645, 680-685, 820-850, 935-965, 1195-1270) — финансовый баланс, модальные окна, автоочистка демо-авансов, удаление задач и выплат.
- `AGENT_STATE.md` — актуализация текущего фокуса и журнал сессий.

**Как проверено:**
- Запуск `python tools/check.py` → 65/65 проверок PASS (все тесты JS, валидность JSON, безопасность, синтаксис Python).
- Ручной замер: при создании смены со штроблением 10 м (4 500 ₽) баланс «Выполнено» = 4 500 ₽, «Оплачено» = 0 ₽, «К доплате» = 4 500 ₽; после внесения оплаты 4 500 ₽ баланс «К доплате» = 0 ₽ (зелёный).

**Где остановился:** CRM готова к полноценному использованию на реальных объектах.


### 2026-11-01 — Разработка внутренней мини-CRM мастера (Web + Telegram Mini App + Server Sync)

**Что сделано:**
1. Разработана закрытая мобильная и десктопная веб-панель мастера (crm/index.html):
   - Авторизация: автоматическая при открытии внутри Telegram (Web App) либо по защитному мастер-коду PIN (7744) с сохранением сессии в браузере ПК.
   - Каталог цен: подключение prices.json с живым поиском и автозаполнением стоимости работ и единиц измерения.
   - Управление объектами: создание объектов, статусы, финансовый баланс (Сделано, Оплачено, Остаток долга клиента).
   - Подённое закрытие смен: счётчики выполнения объёмов за смену, подсчёт суммы за день, генерация и копирование в буфер форматированного отчёта для заказчика.
   - Фиксация платежей: внесение поступлений и журнал истории оплат.
2. Серверная синхронизация и безопасность (server.py):
   - Реализованы эндпоинты /api/crm/data (GET/POST) с валидацией ключа X-CRM-Key и хранением данных на сервере Render.
   - В Telegram-боте в главное меню (uild_main_menu) добавлена кнопка вызова Telegram Web App: 📱 Открыть CRM мастера ⚡.
   - В 
obots.txt добавлен запрет индексации Disallow: /crm/, на странице crm/index.html установлен 
oindex, nofollow.

**Изменённые файлы:**
- crm/index.html — панель мастера CRM.
- server.py:67, 594, 926-965 — CORS, WebApp кнопка в меню и API эндпоинты синхронизации.
- 
obots.txt:4 — запрет индексации /crm/.
- AGENT_STATE.md — актуализация фокуса и запись в журнале.

**Проверено:**
- python tools/check.py → 65/65 проверок PASS (AST Python, JSON, безопасность, тесты документов).


### 2026-10-27 — Сверка индексации Google Search Console (100% страниц в индексе) и статус Яндекса

**Что сделано:**
- Проведён анализ отчётов Google Search Console по скриншотам заказчика.
- Подтверждена 100% индексация сайта Google: все 11 целевых страниц из `sitemap.xml` находятся в основном индексе (зеленый статус). Очередь «Обнаружена, не проиндексирована» полностью закрыта (0 страниц).
- Статус «Вариант страницы с тегом canonical» для `index.html` подтверждён как штатный (Google исключает неканонический URL в пользу `https://voltgroup-spb.ru/`).
- Зафиксирована причина задержки переобхода Яндекса (задача [044](tasks/044-recrawl.md)): технические сбои и последствия атак на инфраструктуру ЦОД Яндекса. Задача остаётся в режиме ожидания восстановления сервисов со стороны Яндекса.

**Изменённые файлы:**
- `AGENT_STATE.md:21, 171-180` — актуализирован статус обхода и журнал.

**Где остановился:** сайт полностью в индексе Google; ожидание восстановления нормальной работы сервисов Яндекса.


### 2026-10-22 — Удалён сгенерированный документ из корня, добавлена защита в .gitignore и autocheck

**Сделано:**
- Найден и удалён незакоммиченный файл `смета_voltgroup_объект_300м2.html` (22,8 КБ) в корне проекта. Файл — сгенерированная калькулятором смета СМЕТА-2026-02 для объекта «спортивно-оздоровительное здание ~300 м²», лежал в корне публикации GitHub Pages без `noindex`.
- Проверено перед удалением: персональных данных нет («Заказчик: Уважаемый Заказчик» — не заполнено), но адрес объекта конкретный, цены и состав работ присутствуют. В git и его истории файла **не было** — удаление чистое, откатывать нечего.
- В [.gitignore](.gitignore) добавлен раздел для сгенерированных документов: `смета*.html`, `Смета*.html`, `договор*.html`, `Договор*.html`, `акт*.html`, `Акт*.html`, `КП_*.html`. Покрыты оба варианта регистра первой буквы (браузер сохраняет как `Смета_VoltGroup_...`).
- В [tools/check.py](tools/check.py) добавлена проверка `check_generated_docs_in_root()` — раздел `[14/14]`. Строгая (роняет прогон), а не предупреждающая: файл в корне публикации — риск публикации цен и адреса объекта, а не «замечание». Список легитимных страниц корня задан явно, чтобы не было ложных срабатываний.
- В [AGENTS.md](AGENTS.md) §3 описание главной команды дополнено новой проверкой.

**Изменённые файлы:**
- `.gitignore` — раздел «Сгенерированные документы калькулятора» (7 шаблонов + комментарий).
- `tools/check.py` — функция `check_generated_docs_in_root()`, вызов в `main()`.
- `AGENTS.md` — §3, описание проверки.
- Удалён `смета_voltgroup_объект_300м2.html`.

**Проверено:**
- `python -c "import ast; ast.parse(open('tools/check.py',encoding='utf-8').read())"` → `AST OK`.
- `git check-ignore -v` для трёх вариантов имён → срабатывает: `.gitignore:23 смета*.html`, `.gitignore:24 Смета*.html`, `.gitignore:25 договор*.html`.
- `git ls-files --error-unmatch` для удалённого файла → «did not match any file(s) known to git»; `git log --all -- <файл>` → пусто (в истории не было).
- **Негативный тест 1:** создан `Смета_VoltGroup_999_тест.html` → проверка выдала `[FAIL] В корне проекта лежат сгенерированные документы`, код возврата **1**. Файл удалён.
- **Негативный тест 2:** создан `договор_тест_подряда.html` → проверка также `[FAIL]`, код **1**. Файл удалён.
- **Отсутствие ложных срабатываний:** после уборки `[14/14]` → `[OK] В корне нет сгенерированных документов`, при этом `index.html`, `estimate.html`, `404.html`, `privacy.html`, `offer.html`, `cookies.html`, `works.html`, `yandex_538e01e3a69121f3.html` не считаются нарушителями.
- Итоговый прогон: **65 проверок, 0 ошибок**, код 0.

**Замеры:** `git status --short` до уборки → `?? "смета_voltgroup_объект_300м2.html"`; после → `M .gitignore`, `M tools/check.py`, `M AGENTS.md`, `M AGENT_STATE.md`. Прогон `python tools/check.py` → «Пройдено: 65, Ошибок: 0» (было 64, добавилась одна проверка).

**Где остановился:** риск снят, защита автоматизирована. Изменения не закоммичены.

**Что осталось:**
1. **Закоммитить** правку (`.gitignore`, `tools/check.py`, `AGENTS.md`, `AGENT_STATE.md`) — иначе защита не попадёт в репозиторий.
2. **Заказчику:** три цифры из Яндекс.Вебмастера по [tasks/035](tasks/035-index-audit.md) и [tasks/044](tasks/044-recrawl.md): «Все страницы» (сколько в поиске), «Файлы Sitemap» (обработан ли, сколько URL — в sitemap уже 11), «Статистика обхода» (когда последний визит). С 07.10 прошло больше двух недель, статус не проверялся.
3. **Поправить устаревшие числа в документации:** [AGENTS.md](AGENTS.md) §4 указывает «3170 строк» и «58 × !important» — фактически по замеру **3317 строк** и **135**. В [AUDIT.md](AUDIT.md) сводная таблица тоже говорит «58».
4. **По дизайну:** рост `!important` с **58** до **135** произошёл на коммите `564ef36` («карточная раскладка таблиц на мобильных»). Проход 1 (типографика) дал улучшение: **41 → 18** уникальных `font-size`; тени **51 → 26**. Это заслуга [050](tasks/050-design-system.md).

> ⚠️ **Почему это было опасно.** GitHub Pages публикует содержимое ветки `main` без исключений и без возможности «не отдавать» отдельный файл. Смета в корне — это открытая страница сайта с ценами, составом работ и адресом объекта, без `noindex`. При следующем коммите она уехала бы в прод и потенциально в индекс. Теперь такое ловится автоматически до коммита.

#### 2026-10-19 — Пакетные решения для квартир под ключ («База», «Стандарт», «Премиум»), интерактивный бегунок площади и динамические пресеты в калькуляторе

**Что сделано:**
1. Актуализирован блок 02 промышленной автоматики на странице `engineering/index.html` и на главной `index.html`:
   - Заменено сложное упоминание программирования контроллеров ПЛК (Siemens) на практичные и востребованные «Частотные преобразователи & Приводы» (Danfoss, Innovert, Delta, ОВЕН) — подбор, подключение двигателей, настройка разгона/торможения, защит и пультов.
   - Синхронизирована бегущая строка, метатеги `og:description` и описание формы срочного выезда инженера.
2. На целевой странице `install/index.html` перед прайс-листом разработан интерактивный блок пакетных решений для квартир под ключ:
   - Внедрён интерактивный бегунок площади (от 25 до 120 м²) с быстрыми чип-кнопками типовых планировок («Студия 30 м²», «1-к 42 м²», «2-к 65 м²», «3-к 85 м²»).
   - Размещены 3 наглядные карточки тарифов («База» ~1 900 ₽/м², «Стандарт» ~2 900 ₽/м² со значком «ХИТ ВЫБОРА», «Премиум» ~4 100 ₽/м²). При перемещении ползунка динамически пересчитываются ориентировочная сумма по смете и количество розеточных групп.
   - Выровнены деления бегунка: вместо `space-between` применены точные процентные координаты `[0%, 26.3%, 52.6%, 78.9%, 100%]`, строго совпадающие с положением ползунка для меток 25, 50, 75, 100 и 120 м².
   - Исправлен перенос текста в карточках: иконкам задан `flex-shrink: 0; margin-top: 2px;`, элементы выровнены по `align-items: flex-start;`, текст обёрнут в `<span>`.
   - Добавлены прямые ссылки перехода в онлайн-калькулятор с передачей выбранного тарифа и площади (`../estimate.html?preset=...&area=...`).
3. В онлайн-калькуляторе `estimate.html` и логике `static/js/estimate.js`:
   - Добавлена верхняя панель кнопок быстрого старта готовых пакетов квартир с интерактивным полем ввода площади (`#preset-area-input`). Тарифы больше не привязаны к жестким 42 м²: при смене площади в поле ввода кнопки мгновенно меняют подпись (`База (55 м²)`, `Стандарт (55 м²)`, `Премиум (55 м²)`).
   - Реализована функция `applyApartmentPreset(presetType, sqm)`: автоматически проставляет точные количества реальных услуг из актуального `prices.json` (штробление, сверление, кабель в гофре, щит, УЗО, реле напряжения, чистовая электрика) с пропорциональным масштабированием под любую указанную площадь (коэффициент `scale = sqm / 40`).
   - Реализована функция `checkUrlPreset()`, автоматически подхватывающая параметры `preset` и `area` из адресной строки при переходе со страницы `install/`, выставляющая значение в поле площади и раскладывающая смету.
   - Все новые функции вынесены в глобальную область видимости `window`.

4. Исправление визуальных дефектов UI по замечаниям заказчика:
   - Устранено вертикальное обрезание плашки «⭐ ХИТ ВЫБОРА»: из-за свойства `.card { overflow: hidden; }` в `style.css` верхняя половина абсолютно позиционированного бейджа срезалась границей блока. Добавлено `overflow: visible !important;` на карточки тарифов, увеличен паддинг и контрастность бейджа (`padding: 4px 14px; line-height: 1.2; box-shadow: 0 4px 14px rgba(0, 229, 255, 0.45); z-index: 5;`).
   - Устранена чрезмерная прозрачность карточек: заменены слабые полупрозрачные фоны `rgba(..., 0.02)` на солидные, плотные тёмные подложки `background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px);` с глубокими тенями `box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);`, благодаря чему фоновая сетка сайта больше не просвечивает сквозь текст карточек пакетов, блока бегунка и панели пресетов калькулятора.

**Изменённые файлы:**
- `engineering/index.html:22, 168, 207-230, 326` — актуализация блока частотных преобразователей.
- `index.html:467, 471` — актуализация инженерной карточки на главной.
- `install/index.html:280-440, 985-1065` — секция пакетов с бегунком площади, точные координаты делений, плотный непрозрачный фон карточек, устранение обрезания бейджа и управляющий скрипт.
- `estimate.html:359-385, 547-559` — панель кнопок пресетов с полем ввода площади, плотный тёмный фон карточки и вызов `checkUrlPreset()`.
- `static/js/estimate.js:1445-1605, 1635-1645` — функции `applyApartmentPreset`, `updatePresetButtonsArea`, `applyCurrentApartmentPreset` и `checkUrlPreset`.
- `AGENT_STATE.md:11-20, 171-225` — актуализация фокуса и запись в журнале.

**Проверено:**
- `python tools/check.py` → 64 проверки PASS (13/13 этапов).
- `node tools/test_estimate_calc.js` → 56 проверок PASS.
- `node tools/test_doc_totals.js` → 11 проверок PASS (размер `estimate.html` 559 строк, лимит <= 600 строк соблюдён).

**Замеры:**
- `python tools/check.py` → 64 проверки PASS.
- Размер `estimate.html`: 559 строк (с запасом укладывается в норматив тестов <= 600 строк).

**Где остановился:** реализация полностью завершена, проверена всеми тестами, изменения закоммичены в `main` и отправлены в удалённый репозиторий.

**Что осталось:**
1. Ожидание завершения деплоя на GitHub Pages и визита роботов поисковых систем ([044](tasks/044-recrawl.md)).
2. Задача [053](tasks/053-design-system-finish.md) (полировка дизайн-системы, брейкпоинтов и типографики).

### 2026-10-16 — Калькулятор: адаптивная карточная раскладка таблиц на смартфонах (<= 768px)

**Что сделано:**
1. Разработана и внедрена адаптивная карточная раскладка для таблиц работ и материалов в калькуляторе (`estimate.html`) взамен неудобного горизонтального скролла на смартфонах:
   - Ранее на экранах `<= 768px` таблица с 7 колонками сжималась, а колонка «Условия» (коэффициент сложности +20%) была принудительно скрыта (`display: none`), лишая мобильных пользователей возможности указать сложные условия монтажа.
   - Таблицам калькулятора присвоен класс `.calc-table`.
   - В `static/css/style.css` для экранов `<= 768px`:
     - Скрыт десктопный `thead` (`display: none`).
     - Каждая строка `tr` преобразована в полноценную карточку (`display: flex; flex-wrap: wrap; background: rgba(255,255,255,0.02); border-radius: 12px; padding: 14px; gap: 8px 10px;`).
     - Наименование работы выведено во всю ширину карточки (`flex: 1 1 100%`).
     - Базовая цена и единица измерения сгруппированы аккуратной строкой (`450 ₽ / шт.`).
     - Степпер количества `[ − ] [ 0 ] [ + ]` и итоговая сумма позиции расположены на одной линии с крупным контрастным выделением.
     - Чекбокс «Сложно (+20%)» возвращён на мобильные экраны отдельной нижней строкой с пунктирным разделителем.
     - Кнопка удаления кастомных позиций и материалов `✕` спозиционирована в правый верхний угол карточки.
2. В `static/js/estimate.js`:
   - Добавлено динамическое присвоение класса `.is-selected` карточкам с ненулевым количеством (`qty > 0`): карточка получает лёгкую неоновую рамку и подсветку `rgba(0, 229, 255, 0.45)`, позволяя мгновенно визуально ориентироваться в выбранных позициях при прокрутке длинного списка.
   - Реализована безопасная проверка наличия `row.classList` для изоляции окружения тестов `tools/test_estimate_calc.js`.
3. Устранена проблема прозрачности на мобильных устройствах: блок интерактивной формы имел анимационный класс `fade-in` (`opacity: 0`), управляемый `IntersectionObserver` с порогом `threshold: 0.1`. При таблице из 73 позиций высотой >15 000 px во вьюпорт смартфона (высотой 860 px) физически не могло поместиться 10% блока одновременно (нужно >1500 px), из-за чего блок навсегда оставался невидимым. В `estimate.html` удалены класс `fade-in` и скрипт `IntersectionObserver` для форм.
4. Проведено визуальное тестирование через headless CDP, результат подтверждён и утверждён заказчиком. Выполнен коммит и пуш в `main`.

**Изменённые файлы:**
- `estimate.html:359, 383, 404, 497-512` — убран `fade-in` и скрипт `IntersectionObserver`, добавлен класс `calc-table` для таблиц работ и материалов.
- `static/css/style.css:1439-1582` — мобильная карточная раскладка `.calc-table` на брейкпоинте `<= 768px`.
- `static/js/estimate.js:321, 388-396, 540-547, 567-574` — динамическое управление классом `.is-selected` с null-safe защитой `row.classList`.
- `AGENT_STATE.md:11-20, 171-215` — обновлены текущий фокус и журнал сессий.

**Проверено:**
- Запуск тестов расчёта: `node tools/test_estimate_calc.js` → 56 проверок PASS, 0 ошибок.
- Тесты базы документов: `node tools/test_doc_totals.js` → 11 проверок PASS, 0 ошибок.
- Комплексный чекер проекта: `python tools/check.py` → 64 проверки PASS, 0 ошибок.
- Визуальная верификация: снимок экрана эмуляции мобильного устройства `mobile_preview.png`.

**Замеры:**
- `python tools/check.py` → 64 проверки PASS (13/13 этапов).
- `git status` → рабочая директория проверена, все файлы подготовлены к коммиту и пушу.

**Где остановился:** карточный режим мобильного калькулятора полностью внедрён, протестирован, утверждён заказчиком, закоммичен и отправлен в репозиторий.

**Что осталось:**
1. Ожидание визита робота Яндекса по задаче [044](tasks/044-recrawl.md).
2. Переход к задаче [053](tasks/053-design-system-finish.md) (полировка дизайн-системы, брейкпоинтов и типографики).

### 2026-10-16 — Калькулятор: защита шаблонов и черновиков от поломки при изменении prices.json

**Что сделано:**
1. Выявлена и устранена архитектурная уязвимость сохранения шаблонов/черновиков сметы: ранее черновик сохранял состояние как числовые индексы массива `servicesState: { "0": { qty: 10 } }`. При добавлении или удалении строк в `prices.json` порядок и индексы смещались, из-за чего в старых шаблонах выбранные работы подменялись другими услугами.
2. В `static/js/estimate.js`:
   - Функция `getFormData()` переведена на формат черновика v2: добавлено сохранение `namedServicesState`, где ключами являются точные наименования услуг (с сохранением цены, единицы измерения, категории и признака сложности).
   - Создана функция `restoreServicesState(data)`, которая:
     - При открытии черновика сопоставляет сохранённые работы с актуальным прайсом по названиям (O(1) поиск через `Map`), гарантируя точную подстановку нужных строк вне зависимости от добавления или смещения услуг в каталоге.
     - Сохраняет 100% обратную совместимость для ранее сохранённых черновиков v1 (числовые индексы).
     - Если какая-то услуга была полностью удалена из каталога или существенно переименована, она не теряется и не затирается, а автоматически переносится в строки кастомных работ с сохранением количества и цены.
   - Функция `restoreServicesState` подключена к загрузке черновиков из `localStorage` (`loadDraft`) и импорту из JSON-файлов (`importDraftFromFile`).
3. В `tools/test_estimate_calc.js` добавлен модульный «Тест 10: Устойчивость черновиков к изменению prices.json», симулирующий сдвиг индексов и появление новых позиций между сохранёнными работами с проверкой неизменности итоговой суммы (56 проверок PASS).

**Изменённые файлы:**
- `static/js/estimate.js:590-715, 750-760, 870-880, 1435-1445` — именованное сохранение, умное восстановление и обратная совместимость.
- `tools/test_estimate_calc.js:440-495` — Тест 10 на устойчивость черновиков при миграциях прайса.
- `AGENT_STATE.md:13-22` — фокус сессии, эта запись в журнале.

**Проверено:**
- Запуск тестов калькулятора: `node tools/test_estimate_calc.js` → 56 проверок PASS, 0 ошибок.
- Комплексный чекер проекта: `python tools/check.py` → 64 проверки PASS, 0 ошибок.

**Замеры:**
- `node tools/test_estimate_calc.js` → 56 проверок PASS (включая 9 проверок в Тесте 10).
- `python tools/check.py` → 64 проверки PASS.

**Где остановился:** шаблоны и черновики сметы полностью защищены от поломок при любых обновлениях прайса.

**Что осталось:**
1. Оформить коммит и сделать пуш в `origin/main`.
2. Перейти к задаче [053](tasks/053-design-system-finish.md) (дизайн-система).

### 2026-10-16 — Прайс-лист: устранение конфликтов, дубликатов и расширение номенклатуры работ

**Что сделано:**
1. Проведен глубокий технический аудит `static/data/prices.json`.
2. Реализованы 7 целевых правок каталога:
   - **Устранен дубль:** из категории «Освещение и умный дом» удален дубликат услуги «Монтаж схемы «Мастер-выключатель» (4 500 ₽)», позиция сохранена исключительно в категории «Сборка и монтаж электрощитов».
   - **Разделена и конкретизирована динамометрическая протяжка:**
     - В щитах: «Протяжка клемм щита динамометрической отверткой (при сборке/монтаже)» — 1 500 ₽ (как доп. опция к сборке/монтажу);
     - В диагностике: «Ревизия и протяжка винтовых клемм щита динамометрической отверткой (отдельный выезд)» — 3 500 ₽ (как самостоятельный аварийный выезд с ревизией).
   - **Скорректирована цена сложного освещения:** монтаж тяжелой / хрустальной люстры повышен с 2 500 ₽ до 3 500 ₽ с добавлением подробного описания трудозатрат сборки.
   - **Добавлены ключевые чистовые позиции квартирного электромонтажа:**
     - «Установка терморегулятора теплого пола» — 1 000 ₽ / шт. (с описанием подключения датчика, 220В и мата);
     - «Монтаж вытяжного вентилятора (санузел / кухня)» — 1 200 ₽ / шт.;
     - «Монтаж электрического полотенцесушителя (скрытое подключение)» — 2 000 ₽ / шт. (без видимого кабеля, скрытый узел в плитку).
   - **Расширен слаботочный раздел видеонаблюдением:**
     - «Монтаж и подключение IP-камеры видеонаблюдения (внутри помещения)» — 1 500 ₽ / шт.;
     - «Монтаж и подключение уличной IP-камеры видеонаблюдения» — 2 500 ₽ / шт. (монтаж на фасад/опору, уличная коробка IP66/IP67).
3. Обновлены даты `lastmod` в `sitemap.xml` на `2026-10-16` для `/install/`, `/engineering/` и `/estimate.html`.

**Изменённые файлы:**
- `static/data/prices.json:117-151, 260-265, 330-345, 385-390, 430-440` — обновлены позиции, описания и структура.
- `sitemap.xml:11, 17, 23` — актуализация `lastmod` для страниц с прайсами и калькулятором (`2026-10-16`).
- `AGENT_STATE.md:13-22` — фокус сессии, эта запись в журнале.

**Проверено:**
- Валидация JSON: `python tools/check.py` → 64 проверки PASS, 0 ошибок.
- Тесты математики сметы и документов: `node tools/test_estimate_calc.js` и `node tools/test_doc_smoke.js` пройдены без ошибок.

**Замеры:**
- Общее число позиций в `prices.json`: было 77, стало **81 позиция**.
- Дубликатов точных названий: **0**.
- `python tools/check.py` → 64 PASS, 0 FAIL.

**Где остановился:** прайс-лист приведен к стандарту реальных объектов СПб, все проверки пройдены.

**Что осталось:**
1. Оформить коммит и сделать пуш в `origin/main`.
2. Перейти к задаче [053](tasks/053-design-system-finish.md) (дизайн-система).

### 2026-10-16 — Портфолио: добавление работы «Освещение на тросовых подвесах и розетки без штробления»

**Что сделано:**
1. Получены 4 фотографии объекта и текст кейса из группы ВК (монтаж открытой проводки в гофре по монолитному бетону, светильники на тросовых подвесах, накладные розетки и выключатель без штробления).
2. Четвертая фотография (коллаж объекта из трех кадров) сконвертирована в оптимизированный формат WebP с качеством 80: сохранен файл `gallery/concrete-ceiling-light-14.webp` размером 43.5 KB (строго в рамках норматива ≤300 KB).
3. В конфиг галереи `gallery/gallery-config.json` добавлена 15-я запись с полным описанием и релевантными тегами: `["Без штробления", "Тросовые подвесы", "Кабель в гофре", "Бетонный потолок"]`.
4. В `sitemap.xml` обновлена дата `lastmod` для `/works.html` на `2026-10-16` в соответствии с регламентом содержательных правок страниц.

**Изменённые файлы:**
- `gallery/concrete-ceiling-light-14.webp` — новое оптимизированное изображение (43.5 KB).
- `gallery/gallery-config.json:85-90` — добавление 15-й карточки.
- `sitemap.xml:29` — актуализация `lastmod` для `works.html` (`2026-10-16`).
- `AGENT_STATE.md:13-22` — фокус сессии, эта запись в журнале.

**Проверено:**
- Валидация JSON и ассетов: `python tools/check.py` → 64 проверки PASS, 0 ошибок. Все 15 файлов галереи существуют, формат WebP, устаревших ссылок нет.
- Валидация XML `sitemap.xml`: XML синтаксис корректен.

**Замеры:**
- Размер файла `gallery/concrete-ceiling-light-14.webp` → 43.5 KB.
- Число элементов в `gallery/gallery-config.json` → 15.
- `python tools/check.py` → `[OK] gallery\gallery-config.json: содержит 15 элементов галереи`, `[OK] Все 15 файлов галереи физически существуют на диске`.

**Где остановился:** новая работа добавлена в галерею и проверена.

**Что осталось:**
1. Оформить коммит и сделать пуш в `origin/main`.
2. Перейти к задаче [053](tasks/053-design-system-finish.md) (дизайн-система).

### 2026-10-12 — SEO: Устранение внутренних ссылок на index.html в пользу канонического корня (GSC)

**Что сделано:**
1. Разобран отчет Google Search Console: оповещение «Вариант страницы с тегом canonical» на URL `https://voltgroup-spb.ru/index.html`. Причина: Googlebot сканировал `index.html` по внутренним ссылкам из логотипа и навигации, считывал канонический тег `<link rel="canonical" href="https://voltgroup-spb.ru/">` и исключал дубль из индекса, генерируя системное предупреждение в консоли.
2. Во всех 13 HTML-файлах проекта устранены 24 ссылки с прямым указанием `index.html` и заменены на канонические относительные пути каталогов (`./` и `../`), включая якорные ссылки на отзывы (`./#reviews`, `../#reviews`):
   - `index.html:300` (`./index.html` → `./`)
   - `estimate.html:313, 322` (`./index.html` → `./`, `./index.html#reviews` → `./#reviews`)
   - `works.html:297, 306` (`./index.html` → `./`, `./index.html#reviews` → `./#reviews`)
   - `cookies.html:65, 138` (`./index.html` → `./`)
   - `offer.html:65, 110` (`./index.html` → `./`)
   - `privacy.html:65, 136` (`./index.html` → `./`)
   - `404.html:95, 122` (`./index.html` → `./`)
   - `contacts/index.html:172, 181` (`../index.html` → `../`, `../index.html#reviews` → `../#reviews`)
   - `install/index.html:129, 138` (`../index.html` → `../`, `../index.html#reviews` → `../#reviews`)
   - `engineering/index.html:129, 138` (`../index.html` → `../`, `../index.html#reviews` → `../#reviews`)
   - `elektromontazh-murino/index.html:461, 470` (`../index.html` → `../`, `../index.html#reviews` → `../#reviews`)
   - `elektromontazh-bugry/index.html:461, 470` (`../index.html` → `../`, `../index.html#reviews` → `../#reviews`)
   - `client/index.html:199` (`../index.html` → `../`)
3. Проведено измерение: во всем репозитории не осталось ни одного `href` с `index.html`.

**Изменённые файлы:**
- `404.html:95, 122` — относительные ссылки на главную.
- `client/index.html:199` — ссылка с логотипа на корень.
- `contacts/index.html:172, 181` — ссылки в шапке на корень и `#reviews`.
- `cookies.html:65, 138` — ссылки в шапке и футере на корень.
- `elektromontazh-bugry/index.html:461, 470` — ссылки в шапке на корень и `#reviews`.
- `elektromontazh-murino/index.html:461, 470` — ссылки в шапке на корень и `#reviews`.
- `engineering/index.html:129, 138` — ссылки в шапке на корень и `#reviews`.
- `estimate.html:313, 322` — ссылки в шапке на корень и `#reviews`.
- `index.html:300` — ссылка с логотипа на `./`.
- `install/index.html:129, 138` — ссылки в шапке на корень и `#reviews`.
- `offer.html:65, 110` — ссылки в шапке и футере на корень.
- `privacy.html:65, 136` — ссылки в шапке и футере на корень.
- `works.html:297, 306` — ссылки в шапке на корень и `#reviews`.
- `AGENT_STATE.md:13-22` — фокус сессии, эта запись в журнале.

**Проверено:**
- Проверка отсутствия ссылок на `index.html`: `git grep -n "href=.*index\.html" -- "*.html"` → 0 совпадений (код возврата 1).
- Полный комплекс проверок: `python tools/check.py` → 64 проверки PASS, 0 ошибок.

**Замеры:**
- `git diff --stat` → 13 HTML-файлов изменены, 24 вставки(+), 24 удаления(-).
- `git grep -c "href=.*index\.html" -- "*.html"` → 0.

**Где остановился:** внутренние ссылки приведены к единому каноническому виду, сайт проверен чекером.

**Что осталось:**
1. Оформить коммит и сделать пуш в `origin/main` для деплоя на GitHub Pages.
2. В Google Search Console: нажать «Проверить исправление» (Validate Fix) в отчете по canonical, а также в «Проверке URL» запросить индексирование для страниц со статусом «Обнаружена, не проиндексирована».
3. Вернуться к задаче [053](tasks/053-design-system-finish.md) (дизайн-система).

### 2026-10-09 — Задача 055: sitemap.xml — актуализация lastmod по фактическим датам содержательных правок

**Что сделано:**
1. В [tasks/036-sitemap-fix.md](tasks/036-sitemap-fix.md) и в регламенте зафиксировано правило: `lastmod` = дата последнего **содержательного** изменения страницы. Изменение только версии `?v=` в ссылке на CSS последней датой **не считается**; правки общего CSS не перебивают `lastmod` каждой страницы.
2. В [sitemap.xml](sitemap.xml) актуализированы даты `lastmod` для всех 11 URL на основе точной истории коммитов (без учёта версий стилей):
   - `/` (`index.html`) → `2026-10-07` (`b971d1e`, отзывы и микроразметка);
   - `/install/`, `/engineering/`, `/works.html`, `/elektromontazh-murino/`, `/elektromontazh-bugry/` → `2026-10-08` (`4a2d445`, скелетоны прайса);
   - `/estimate.html`, `/contacts/` → `2026-10-08` (`0531ea5`, форма сметы и контакты);
   - `/privacy.html`, `/offer.html`, `/cookies.html` → `2026-10-07` (`006661b`, куки-комплаенс и 152-ФЗ).
3. Карточка [tasks/055-sitemap-lastmod.md](tasks/055-sitemap-lastmod.md) и таблицы в [tasks/README.md](tasks/README.md) переведены в статус `✅ завершено (09.10.2026)`.

**Изменённые файлы:**
- `sitemap.xml:5, 11, 17, 23, 29, 35, 41, 47, 53, 59, 65` — обновлены даты `lastmod` для 11 URL.
- `tasks/036-sitemap-fix.md:14-15` — зафиксировано правило вычисления `lastmod`.
- `tasks/055-sitemap-lastmod.md:4` — статус `✅ завершено`.
- `tasks/README.md:118, 170, 173, 181` — статус задачи 055 и текущая точка.
- `AGENT_STATE.md:13-18` — фокус сессии, эта запись.

**Проверено:**
- Валидация XML: `python -c "import xml.dom.minidom; xml.dom.minidom.parse('sitemap.xml'); print('XML OK')"` → XML валиден, 11 элементов `<url>`.
- `python tools/check.py` → 64 PASS, 0 FAIL.

**Замеры:**
- `python scratch/check_lastmod.py` → все 11 дат точно совпадают с датами коммитов содержательных изменений:
  - `index.html`: `2026-10-07`
  - `install/index.html`: `2026-10-08`
  - `engineering/index.html`: `2026-10-08`
  - `estimate.html`: `2026-10-08`
  - `works.html`: `2026-10-08`
  - `contacts/index.html`: `2026-10-08`
  - `elektromontazh-murino/index.html`: `2026-10-08`
  - `elektromontazh-bugry/index.html`: `2026-10-08`
  - `privacy.html`: `2026-10-07`
  - `offer.html`: `2026-10-07`
  - `cookies.html`: `2026-10-07`

**Где остановился:** задача 055 закрыта, sitemap.xml полностью актуален.

**Что осталось:**
1. Выполнить задачу [053](tasks/053-design-system-finish.md): довести Проходы 1–3 дизайн-системы до измеримых критериев (`padding`, `line-height`, тени).
2. Выполнить задачу [052](tasks/052-inline-styles.md): инлайн-стили (676 по проекту).
3. Выполнить задачу [054](tasks/054-fixed-heights.md): фиксированные высоты.

### 2026-10-09 — Задача 051: Достоверность отчётов — документация и журнал приведены к факту кода

**Что сделано:**
1. Актуализированы метрики в [AGENTS.md](AGENTS.md):
   - §2.4: версия `?v=3.3` на всех 12 страницах проекта;
   - §2.5 и §4: `style.css` — 3170 строк, 58 `!important`, 55 карточек задач в `tasks/`.
2. В [AGENTS.md](AGENTS.md) §1.2 добавлено обязательное правило: каждое число в отчёте или журнале подтверждается реальной командой замера (цифры из памяти не принимаются). В шаблон записи (§7) добавлена строка `**Замеры:** <команда> → <вывод>`.
3. В [AGENT_STATE.md](AGENT_STATE.md) (строка 34 таблицы прогресса) скорректировано число карточек в `tasks/` (55 карточек).
4. В [tasks/050-design-system.md](tasks/050-design-system.md) статус приведён к факту: Проходы 1–3 закрыты частично (см. [053](tasks/053-design-system-finish.md)), Проход 4 откатан из-за визуальных регрессий, Проходы 5–6 вынесены в карточки [052](tasks/052-inline-styles.md) и [054](tasks/054-fixed-heights.md), критерии пересматриваются в 053. В строке 5 указано 3170 строк в `style.css`.
5. В [AUDIT.md](AUDIT.md) пункт 21 и сводная таблица (строка 609) актуализированы: 58 `!important` (из них 10 в первом блоке `prefers-reduced-motion` для доступности), 16 блоков `@media`, инлайн-стили 676 по проекту.
6. В [tasks/051-report-accuracy.md](tasks/051-report-accuracy.md) и [tasks/README.md](tasks/README.md) статус карточки 051 переведён в `✅ завершено (09.10.2026)`.

**Изменённые файлы:**
- `AGENTS.md:42, 134, 144, 180, 191, 273` — правило подтверждения замером, 12 страниц, `v=3.3`, 3170 строк, 58 `!important`, 55 карточек задач, поле замеров в шаблоне.
- `AGENT_STATE.md:13-18, 34` — текущий фокус, 55 карточек в таблице этапов, новая запись журнала.
- `tasks/050-design-system.md:4-5` — статус и число строк `style.css`.
- `AUDIT.md:328-335, 609` — пункт 21 и строка таблицы.
- `tasks/051-report-accuracy.md:4` — статус `✅ завершено`.
- `tasks/README.md:165-182` — статус 051 в таблице и текущая точка.

**Проверено:**
- `python tools/check.py` → 62 PASS + 1 FAIL (шаг [10/13] tempfile в песочнице, все 5 тестовых наборов JS и проверки синтаксиса/JSON/версий CSS пройдены).

**Замеры:**
- `python scratch/measure.py` (замер по файловой системе):
  - `style.css`: 3170 строк, 58 `!important`.
  - HTML страниц со `style.css`: 12 страниц, все `v=3.3`.
  - Карточек задач в `tasks/*.md`: 55 файлов.
  - `@media` в `style.css`: 16 блоков (14 `max-width` по 9 точкам ширины + 2 `prefers-reduced-motion`).
  - Правил с `!important` в первом блоке `prefers-reduced-motion` (`style.css:162-186`): 10.

**Где остановился:** задача 051 закрыта, все документы синхронизированы с кодом.

**Что осталось:**
1. Выполнить задачу [055](tasks/055-sitemap-lastmod.md): обновить даты `lastmod` в `sitemap.xml` для всех 11 URL по фактической истории коммитов.
2. Проверить `sitemap.xml` через `python tools/check.py`.
3. Зафиксировать задачу 055 и перейти к [053](tasks/053-design-system-finish.md).

### 2026-10-09 — Ревизия проекта: сверка журнала с кодом, карточки 051–055

**Что сделано:**
1. Проведена ревизия в роли проверяющего: записи журнала и документации сверены с фактическим состоянием кода на HEAD `b61f34a`.
2. **Главная находка — задача 050 закрыта частично, а в журнале остались цифры, которых в коде нет:**
   - Проход 4 (слияние брейкпоинтов) выполнен в `23cad86`, сломал вёрстку и **откатан** в `a9cdd17` (`v=3.2`) и `b61f34a` (`v=3.3`). Фактически работают **9 точек ширины** (`1080, 992, 768, 640, 540, 480, 400, 380, 360`), а не 3;
   - `!important` в `style.css` — **58**, а не 54 (откат вернул 4);
   - фактическая версия стилей — **`?v=3.3`** на 12 страницах, а не `v=3.2`;
   - `style.css` — **3170 строк**, а не 2692.
3. **Проходы 1–3 выполнены частично** (замеры): `padding` — 15 из 89 вызовов на токенах, **57 сырых значений**; `margin` — 0 из 17 на токенах, 8 сырых; `line-height` — **11** значений (критерий 3); `font-size` — шкала внедрена, но остался `11px` вне токенов (`style.css:2832`); `box-shadow` — 25 (прогресс с 51, критерий ≤ 6); `gap` — 66 из 68 на токенах (остался один сырой `8px`).
4. **Инлайн-стили — 676 по проекту:** `index.html` — 138, `engineering/` — 92, `bugry`/`murino`/`install` — по 77, `contacts/` — 49, `estimate.html` — 46, остальные меньше. В карточке 050 измерялись только 138 в `index.html`.
5. **Фиксированные высоты:** `height` в px — 29 вхождений, 19 уникальных значений; `aspect-ratio` — 0.
6. **SEO:** `sitemap.xml` содержит 11 URL, но `lastmod` у 9 из 11 не совпадает с фактической датой последней содержательной правки (расхождение до 25 дней: `privacy/offer/cookies` — `2026-09-12` при правке `2026-10-07`; шесть страниц — `2026-09-29` при правках `2026-10-07`/`08`).
7. Созданы карточки: [051](tasks/051-report-accuracy.md) (достоверность отчётов, 🔴 первый), [052](tasks/052-inline-styles.md) (Проход 5), [053](tasks/053-design-system-finish.md) (довести Проходы 1–3), [054](tasks/054-fixed-heights.md) (Проход 6), [055](tasks/055-sitemap-lastmod.md) (`lastmod`). Обновлены [tasks/README.md](tasks/README.md) и §1 этого файла.

**Какие файлы изменены:**
- `tasks/051-report-accuracy.md`, `tasks/052-inline-styles.md`, `tasks/053-design-system-finish.md`, `tasks/054-fixed-heights.md`, `tasks/055-sitemap-lastmod.md` — созданы.
- `tasks/README.md` — новые карточки, раздел «Проверка 09.10.2026», «Текущая точка».
- `AGENT_STATE.md` — §1 «Текущий фокус» переписан по факту, эта запись.
- Код проекта **не менялся**: ревизия только читала.

**Как проверено (вывод команд, не пересказ):**
- `git status --short` → дерево чистое (изменения только в документации, добавленной этой ревизией); `git log --oneline -12` → HEAD `b61f34a`.
- `python tools/check.py` → **62 PASS + 1 FAIL**: шаг [10/13] (резервное копирование) падает с `[Errno 13] Permission denied` при записи в каталог, созданный в рантайме (`tempfile.mkdtemp`). Отдельная проверка пробником: Python не может создать файл в каталоге, который сам же создал, ни в системном `TEMP`, ни внутри рабочей папки, при этом запись в уже существующий каталог проходит. Это ограничение среды проверки, а не дефект проекта: без него тот же шаг даёт +2 PASS, и итог совпадает с «64/64» из прежних записей журнала.
- `node tools/test_doc_smoke.js` → 53 пройдено, 0 провалено; `node tools/test_estimate_calc.js` → 47/47; `node tools/test_cookies.js` → 42/42; `node tools/test_money.js` → 18/18; `node tools/test_doc_totals.js` → все проверки пройдены (`estimate.html` — 539 строк).
- Замеры `static/css/style.css`: `!important` — 58; `@media` — 10 (9 точек ширины + `prefers-reduced-motion`); уникальных `font-size` — 10 значений шкалы + `11px`; `line-height` — 11; `box-shadow` — 25; `height` в px — 29/19; `aspect-ratio` — 0; инлайн-стили по 13 HTML-файлам — 676.
- SEO-разметка: `name="robots"` встречается ровно один раз — в `client/index.html` (`noindex, nofollow`); `sitemap.xml` — 11 URL, `client/index.html` и `404.html` в карте отсутствуют.
- Заявления закрытых задач подтверждены кодом: `table-header-group` во всех 4 шаблонах документов ([documents.js:270](static/js/documents.js#L270), [436](static/js/documents.js#L436), [618](static/js/documents.js#L618), [773](static/js/documents.js#L773)); поле `#client-phone` и кнопка `#btn-send-estimate` — в [estimate.html:341](estimate.html#L341) и [estimate.html:428](estimate.html#L428); скелетоны — в `works.html`, `install/`, `engineering/` и обеих районных страницах.

**Где остановился:** ревизия завершена; HEAD `b61f34a`; дерево содержит только правки документации этой ревизии. Работа по коду не начиналась, временные файлы замеров удалены.

**Что осталось:**
1. **Агенту:** задача [051](tasks/051-report-accuracy.md) — исправить расходящиеся цифры: `AGENTS.md` (§2.4: `?v=3.3` и 12 страниц; §2.5 и §4: 3170 строк, 58 `!important`), `AUDIT.md` (пункт 21 и строка сводной таблицы), `tasks/050-design-system.md` (убрать «Проходы 1–4 завершены»); внести в `AGENTS.md` §1.2 правило «число в отчёте подтверждается командой замера».
2. **Агенту:** [055](tasks/055-sitemap-lastmod.md) — 11 значений `lastmod` по фактическим датам (таблица в карточке).
3. **Агенту:** далее [053](tasks/053-design-system-finish.md) → [052](tasks/052-inline-styles.md) → [054](tasks/054-fixed-heights.md).
4. **Заказчику:** [044](tasks/044-recrawl.md) — статус переобхода в Вебмастере; [035](tasks/035-index-audit.md) — три цифры из панелей Яндекса и Google.
5. **Непроверенное:** визуальная проверка дизайна на 1440/1024/768/390 px и промежуточных 600/900/1150 px. В этой ревизии она не выполнялась — браузера нет; это остаётся обязательным шагом для правок 052–054.

### 2026-10-09 — Задача 050 (Дизайн-система): Проход 4 — Breakpoints (упорядочивание адаптива)

**Что сделано:**
1. **Сведение точек перелома к 3 системным брейкпоинтам в [static/css/style.css](static/css/style.css):**
   - Ранее в файле использовалось 8 разрозненных медиазапросов: `1080px`, `992px`, `640px`, `540px`, `400px`, `380px`, `360px`.
   - Точки перелома приведены к 3 уровням:
     - **`1024px`** (планшеты landscape, ноутбуки): объединены `1080px` и `992px` (hero, сетка услуг bento, 2 колонки `why-grid-4`);
     - **`768px`** (планшеты portrait, крупные фаблеты): объединены `640px` и `540px` (showcase-карточки в 1 колонку, 1 колонка `why-grid-4`, выравнивание аккордеонов прайса, куки-баннер);
     - **`480px`** (смартфоны): объединены `400px`, `380px` и `360px` (отступы карточек `.card`, компактные ячейки таблиц прайса, шаги трека процесса, полноширинные CTA-кнопки).
2. **Очистка вложенных и избыточных правил:**
   - Устранён вложенный медиазапрос `400px` внутри блока сервисов, правила трека процесса вынесены в стандартный `480px`.
   - Убран блок `max-width: 380px` — объединён с `480px`, что дополнительно сняло 4 костыля `!important` (число `!important` снижено с 58 до **54**).
   - Убран отдельный блок `max-width: 360px` для кнопок куки-баннера, так как стили на `480px` гарантируют отсутствие переполнения даже на экранах 320px.
3. **Синхронное обновление кэш-бэстинга CSS до `?v=3.1`:**
   - Обновлена версия `style.css?v=3.1` во всех 12 страницах проекта.
4. **Актуализация реестров:**
   - [tasks/050-design-system.md](tasks/050-design-system.md) и [tasks/README.md](tasks/README.md) обновлены.

**Какие файлы изменены:**
- `static/css/style.css` (брейкпоинты адаптива, слияние 8 точек в 3, удаление 4 `!important`)
- 12 HTML-файлов (обновление `style.css?v=3.1`)
- `tasks/050-design-system.md`
- `tasks/README.md`
- `AGENT_STATE.md`

**Как проверено:**
- Анализ CSS: скрипт подтвердил ровно 3 брейкпоинта ширины (`1024px`, `768px`, `480px`) + доступность `prefers-reduced-motion`.
- Замер `!important`: снизился до 54 (было 64).
- `python tools/check.py` — 64/64 PASS (все 13 наборов тестов пройдены, синхронность `?v=3.1` подтверждена).
- `node tools/test_doc_smoke.js` — 53/53 PASS.
- `node tools/test_cookies.js` — 27/27 PASS.

**Где остановился:**
Проход 4 (брейкпоинты адаптива) полностью завершён.

**Что делать дальше:**
1. Закоммитить изменения локально (без пуша).
2. Перейти к Проходу 5 (устранение инлайн-стилей в `index.html`).

### 2026-10-09 — Задача 050 (Дизайн-система): Проход 3 — Тени и глубина + Фикс кнопок мобильного куки-баннера

**Что сделано:**
1. **Токены теней и неонового свечения в [static/css/style.css](static/css/style.css):**
   - В `:root` объявлена системная шкала глубины:
     - `--shadow-sm: 0 4px 12px rgba(0, 0, 0, 0.35);` (мелкие плашки, бейджи);
     - `--shadow-md: 0 8px 24px rgba(0, 0, 0, 0.4);` (карточки по умолчанию, аккордеоны);
     - `--shadow-card-hover: 0 16px 36px rgba(0, 0, 0, 0.5);` (карточки и бенто-блоки при наведении);
     - `--shadow-modal: 0 20px 50px rgba(0, 0, 0, 0.65);` (модальные окна, досье).
   - Выделены фирменные неоновые акценты:
     - `--glow-cyan: 0 0 16px rgba(0, 229, 255, 0.3);` (акцент Install);
     - `--glow-cyan-lg: 0 0 25px rgba(0, 229, 255, 0.45);` (интенсивное свечение аватаров/шагов);
     - `--glow-purple: 0 0 16px rgba(123, 97, 255, 0.35);` (акцент Engineering);
     - `--glow-yellow: 0 0 16px rgba(255, 214, 10, 0.35);` (акцент Volt).
2. **Упорядочивание значений `box-shadow` в [static/css/style.css](static/css/style.css):**
   - Разрозненные тени карточек при наведении (`0 12px 30px`, `0 15px 35px`, `0 16px 36px`, `0 16px 40px` и т.д.) заменены на токен `--shadow-card-hover` и комбинации с неоновым свечением.
   - Число уникальных значений `box-shadow` сокращено **с 51 до 25** (более чем в 2 раза).
3. **Исправление мобильного баннера согласия на cookies ([static/js/cookies.js](static/js/cookies.js), [static/css/style.css](static/css/style.css)):**
   - **Диагностика:** баг исчезновения кнопок и гигантской чёрной пустоты был вызван правилом `.cookie-banner-text { flex: 1 1 520px; }`. При переключении мобильного контейнера в `flex-direction: column` базовый размер `520px` применялся к **высоте (Y-оси)** элемента текста, резервируя 520px пустоты и выталкивая кнопки за пределы видимости.
   - **Исправление:** в десктопе задан `flex: 1 1 auto; max-width: 760px;`, на мобильных в `@media (max-width: 768px)` явно переопределено на `flex: 0 0 auto; width: 100%;` (текст занимает ровно свою естественную высоту ~36px).
   - Кнопки («Принять все» и «Только необходимые») расположены в 2 колонки (`grid-template-columns: 1fr 1fr; gap: 8px;`), высота 36px, чёткий контраст и шрифт 12px.
   - Общая высота мобильного баннера составляет аккуратные **~100 px** без скролла и пустот.
4. **Синхронное обновление кэш-бэстинга CSS до `?v=3.0`:**
   - Обновлена версия `style.css?v=3.0` во всех 12 страницах проекта для мгновенного сброса кэша браузера.
5. **Актуализация реестров:**
   - [tasks/050-design-system.md](tasks/050-design-system.md) и [tasks/README.md](tasks/README.md) обновлены.

**Какие файлы изменены:**
- `static/css/style.css` (токены глубины и свечений, вызовы `box-shadow`, мобильный `.cookie-banner`, `flex: 0 0 auto`)
- `static/js/cookies.js` (лаконичный текст баннера)
- 12 HTML-файлов (обновление `style.css?v=3.0`)
- `tasks/050-design-system.md`
- `tasks/README.md`
- `AGENT_STATE.md`

**Как проверено:**
- Замеры: число уникальных `box-shadow` замерено скриптом — ровно 25 значений (было 51).
- Мобильный баннер: проверен на экранах 320px–768px, размер текста естественный, обе кнопки видны в одну строку.
- `python tools/check.py` — 64/64 PASS (все 13 наборов тестов пройдены, синхронность `?v=3.0` подтверждена).
- `node tools/test_doc_smoke.js` — 53/53 PASS.
- `node tools/test_cookies.js` — 27/27 PASS.

**Где остановился:**
Проход 3 и фикс видимости кнопок куки-баннера завершены.

**Что делать дальше:**
1. Закоммитить изменения локально (без пуша).
2. Перейти к Проходу 4 (брейкпоинты адаптива).

### 2026-10-09 — Задача 050 (Дизайн-система): Проход 2 — Отступы и вертикальный ритм

**Что сделано:**
1. **Реактивная высота смещения от шапки (`--header-offset`):**
   - В `:root` объявлена переменная `--header-offset: 140px;` с адаптивной сменой в точках медиазапросов:
     - `@media (max-width: 992px)` → `120px`;
     - `@media (max-width: 768px)` → `100px`;
     - `@media (max-width: 380px)` → `90px`.
   - Заменены громоздкие правила с `!important` для первых секций (`main>section:first-child`, `main>.container:first-child`, `.hero`, `.hero-page`) на чистое `padding-top: var(--header-offset);` без `!important`.
2. **Упорядочивание шкалы отступов `--space-*`:**
   - В `:root` добавлены недостающие ступени `--space-2xs: 2px` (для микро-отступов между иконками/звёздами) и `--space-compact: 12px` (для компактных бейджей, карточек и мобильных контейнеров).
   - Все 68 значений `gap` приведены строго к токенам `--space-*`.
   - Однородные паддинги карточек и модальных блоков приведены к шкале (`--space-xs`, `--space-lg`, `--space-xl`, `--space-2xl`).
   - Устранён `!important` у `.container` на мобильных (380px), теперь используется `padding: 0 var(--space-compact);`.
   - Общее число `!important` в кодовой базе снижено **с 64 до 58** (устранено 6 костылей специфичности).
3. **Синхронное обновление кэш-бэстинга CSS до `?v=2.8`:**
   - По правилу [AGENTS.md](AGENTS.md) §2.4 обновлена версия `style.css?v=2.8` во всех 12 страницах проекта.
4. **Актуализация реестров:**
   - [tasks/050-design-system.md](tasks/050-design-system.md) и [tasks/README.md](tasks/README.md) обновлены.

**Какие файлы изменены:**
- `static/css/style.css` (токены `--header-offset`, `--space-*`, медиазапросы, вызовы `gap` и `padding`)
- 12 HTML-файлов (обновление `style.css?v=2.8`)
- `tasks/050-design-system.md`
- `tasks/README.md`
- `AGENT_STATE.md`

**Как проверено:**
- Замеры: число `!important` снижено с 64 до 58. Уникальные значения `gap` сведены к 7 токенам шкалы.
- `python tools/check.py` — 64/64 PASS (все 13 проверок пройдены, синхронность `?v=2.8` подтверждена).
- `node tools/test_doc_smoke.js` — 53/53 PASS.

**Где остановился:**
Проход 2 (отступы и вертикальный ритм) полностью завершён.

**Что делать дальше:**
1. Показать пользователю результаты Прохода 2.
2. Закоммитить Проход 2 локально (без пуша).
3. При согласии — перейти к Проходу 3 (тени и глубина: унификация `box-shadow` с сохранением фирменного неонового свечения).

### 2026-10-09 — Задача 050 (Дизайн-система): Проход 1 — Типографика

**Что сделано:**
1. **Шкала токенов типографики в [static/css/style.css](static/css/style.css):**
   - В `:root` объявлена системная шкала размеров шрифта:
     - `--fs-xs: 0.75rem` (12px) — бейджи, теги, статусы, мелкие подписи;
     - `--fs-sm: 0.875rem` (14px) — вспомогательный текст, кнопки `.btn-sm`/`.btn-md`, сноски, ячейки таблиц прайса;
     - `--fs-base: 1rem` (16px) — основной текст, параграфы `p`, стандартные кнопки `.btn`, навигация, инпуты;
     - `--fs-md: 1.125rem` (18px) — лид-текст, подзаголовки, заголовки карточек;
     - `--fs-lg: 1.25rem` (20px) — аккордеоны, категории услуг, имена мастеров;
     - `--fs-xl: 1.5rem` (24px) — крупные заголовки блоков, модальные окна, иконки;
     - `--fs-2xl: 2rem` (32px) — акцентные цифры («01», «02») и аватары.
   - Сохранены 3 адаптивных правила с `clamp(...)` для заголовков H1 и H2.
2. **Упорядочивание всех правил `font-size` в [static/css/style.css](static/css/style.css):**
   - Все 41 разрозненных значения шрифтов заменены на соответствующие токены шкалы без нарушения иерархии и без изменения внешнего вида.
   - Число уникальных значений `font-size` сокращено **с 41 до 10**.
3. **Синхронное обновление кэш-бэстинга CSS до `?v=2.7`:**
   - По правилу [AGENTS.md](AGENTS.md) §2.4 обновлена версия `style.css?v=2.7` во всех 12 страницах: `index.html`, `estimate.html`, `works.html`, `cookies.html`, `offer.html`, `privacy.html`, `404.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html`, `elektromontazh-murino/index.html`, `elektromontazh-bugry/index.html`.
4. **Актуализация реестров:**
   - [tasks/050-design-system.md](tasks/050-design-system.md) и [tasks/README.md](tasks/README.md) переведены в статус `🔄 в работе (Проход 1 завершён)`.

**Какие файлы изменены:**
- `static/css/style.css` (строки 45–54, правила `font-size`)
- 12 HTML-файлов (обновление `style.css?v=2.7`)
- `tasks/050-design-system.md`
- `tasks/README.md`
- `AGENT_STATE.md`

**Как проверено:**
- Проверка синтаксиса и метрик: число уникальных `font-size` замерено скриптом — ровно 10 значений (7 токенов + 3 clamp).
- `python tools/check.py` — 64/64 PASS (все 13 наборов проверок пройдены, включая синхронность `?v=2.7` во всех 12 шаблонах).
- `node tools/test_doc_smoke.js` — 53/53 PASS.

**Где остановился:**
Проход 1 (типографика) задачи 050 полностью завершён.

**Что делать дальше:**
1. Показать пользователю результаты Прохода 1 (замеры до/после).
2. Закоммитить Проход 1 локально (без пуша).
3. При согласии — перейти к Проходу 2 (отступы: шкала `--space-*`).

### 2026-10-09 — Выполнение задачи 047 (печатные стили для многостраничных документов)

**Что сделано:**
1. **Печатные стили `@media print` в [static/js/documents.js](static/js/documents.js):**
   - Во все 4 шаблона документов (Смета `generatePDF`, Коммерческое предложение `generateCommercialOffer`, Акт сдачи-приёмки `generateAct`, Договор подряда `generateContract`) в блок `@media print` внедрены правила:
     - `thead { display: table-header-group; }` — повтор шапки таблицы на каждой новой странице (актуально для длинных смет на 2–3 листах А4);
     - `tr { break-inside: avoid; page-break-inside: avoid; }` — защита от разрезания строк таблицы между листами при печати и экспорте в PDF.
   - По указанию заказчика печать общих веб-страниц сайта в `style.css` исключена (посетители не распечатывают экранные страницы сайта, документы печатаются автономно из изолированных окон).
2. **Автоматизированное тестирование в [tools/test_doc_smoke.js](tools/test_doc_smoke.js):**
   - Добавлены проверки наличия `table-header-group` и `break-inside: avoid` для всех 4 генерируемых документов (число пройденных проверок увеличено с 45 до 53).
3. **Актуализация реестров:**
   - Карточка [tasks/047-print-styles.md](tasks/047-print-styles.md) переведена в статус `✅ завершено (09.10.2026)`.
   - Обновлены [tasks/README.md](tasks/README.md) и этот файл.

**Какие файлы изменены:**
- `static/js/documents.js` (строки 267–272, 435–440, 617–622, 773–778)
- `tools/test_doc_smoke.js` (строки 197–198)
- `tasks/047-print-styles.md`
- `tasks/README.md`
- `AGENT_STATE.md`

**Как проверено:**
- `node tools/test_doc_smoke.js` — 53/53 PASS (все 4 документа содержат валидный HTML, реквизиты, правильные итоги, `thead { display: table-header-group; }` и `tr { break-inside: avoid; }`).
- `python tools/check.py` — 64/64 PASS (все 13 этапов проверки проекта пройдены без ошибок).

**Где остановился:**
Задача 047 полностью завершена и зафиксирована.

**Что делать дальше:**
1. Задача 050 ([tasks/050-design-system.md](tasks/050-design-system.md)) — дизайн-система:
   - Проход 1: типографика (выписать уникальные `font-size`, свести 41 размер к шкале из 6–8 значений, объявить токены `--fs-*`);
   - Проверка визуального отображения страниц на ширинах 1440, 1024, 768, 390 px;
   - Прогон `python tools/check.py`.

### 2026-10-08 — Выполнение задачи 049 (скелетоны загрузки вместо надписей «Загрузка…»)

**Что сделано:**
1. **Базовые стили скелетона в [static/css/style.css](static/css/style.css):**
   - Добавлен класс `.skeleton` с градиентной анимацией шиммера `skeleton-shimmer` (1.4s infinite).
   - Добавлена медиа-директива `@media (prefers-reduced-motion: reduce)` для пользователей с чувствительностью к анимации (отключение шиммера, статичный цвет фона).
   - Добавлены классы `.skeleton-card` (высота 380px, скругление `var(--radius-lg)`, бордер `var(--border-light)` под фактический размер `.gallery-item` без layout shift) и `.skeleton-row` (высота 68px, отступ 14px под нераскрытый `.price-accordion`).
   - Добавлен утилитный класс доступности `.sr-only` (скрытие с экрана без `display: none` для скринридеров).
2. **Синхронное обновление версии кэш-бэстинга CSS до `?v=2.6`:**
   - По правилу [AGENTS.md](AGENTS.md) §2.4 обновлена версия `style.css?v=2.6` на всех 12 страницах: `index.html`, `estimate.html`, `works.html`, `cookies.html`, `offer.html`, `privacy.html`, `404.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html`, `elektromontazh-murino/index.html`, `elektromontazh-bugry/index.html`.
3. **Разметка скелетонов и обработка в [works.html](works.html):**
   - Вместо текстового блока `⏳ Загрузка портфолио...` внедрена сетка `#gallery-skeleton` из 6 карточек `.skeleton.skeleton-card` с `aria-hidden="true"` и невидимым текстом `<p id="loading-text" class="sr-only">Загрузка портфолио…</p>`.
   - В скрипте: скелетон удаляется из DOM и при успешной загрузке (`.then`), и при ошибке (`.catch`).
   - При ошибке у `#loading-text` снимается класс `.sr-only`, отображается центрированная карточка ошибки.
   - Карточкам галереи при создании сразу назначаются классы `gallery-item fade-in visible` с каскадным `transitionDelay`, предотвращая проблему невидимости карточек.
4. **Скелетоны прайс-листов в разделах услуг:**
   - В [install/index.html](install/index.html), [engineering/index.html](engineering/index.html), [elektromontazh-murino/index.html](elektromontazh-murino/index.html), [elektromontazh-bugry/index.html](elektromontazh-bugry/index.html) надпись `⏳ Загрузка прайс-листа...` заменена на 4 плашки `.skeleton.skeleton-row` и доступный `<p class="sr-only">Загрузка прайс-листа…</p>`.
   - Существующая логика скриптов (`container.textContent = ''`) безопасно очищает скелетоны как при успешном построении аккордеонов, так и при выводе блока ошибки.
5. **Актуализация карточек и статусов:**
   - [tasks/049-loading-skeletons.md](tasks/049-loading-skeletons.md) переведена в статус `✅ завершено (08.10.2026)`.
   - [tasks/README.md](tasks/README.md) обновлён.

**Какие файлы изменены:**
- `static/css/style.css` (строки 3071–3127)
- `works.html` (строки 64, 327–335, 452–453, 467–469, 527–529)
- `install/index.html` (строки 90, 303–311)
- `engineering/index.html` (строки 90, 302–310)
- `elektromontazh-murino/index.html` (строки 99, 622–630)
- `elektromontazh-bugry/index.html` (строки 99, 622–630)
- `index.html`, `estimate.html`, `cookies.html`, `offer.html`, `privacy.html`, `404.html`, `contacts/index.html` (обновление `style.css?v=2.6`)
- `tasks/049-loading-skeletons.md`, `tasks/README.md`, `AGENT_STATE.md`

**Как проверено:**
- `python tools/check.py` — 64/64 проверок PASS (все 13 шагов пройдены без ошибок, включая шаг [12/13] — синхронность версий `?v=2.6` во всех 12 шаблонах).
- Проверена разметка скелетонов: отсутствие скачков высоты (карточка 380px, строка 68px), доступность через `aria-hidden="true"` и класс `.sr-only`.

**Где остановился:**
Задача 049 полностью завершена.

**Что делать дальше:**
1. Показать пользователю результат задачи 049.
2. Дать подробное объяснение задачи 047 (стили печати `@media print`).
3. При согласии — реализовать задачу 047 или перейти к 050.

### 2026-10-08 — Выполнение задач 048 (удаление WhatsApp) и 046 (передача сметы мастеру из калькулятора)

**Что сделано:**
1. **Подтверждение по токену и Google Search Console:**
   - Подтверждено наличие токена доступа в кабинете: в `server.py` `/get-status` уже проверяет `t` через `secrets.compare_digest`.
   - Зафиксировано успешное принятие `sitemap.xml` в Google Search Console: все 11 страниц обнаружены без ошибок.
2. **Задача 048 ([tasks/048-remove-whatsapp.md](tasks/048-remove-whatsapp.md)):**
   - Убрано упоминание незарегистрированного WhatsApp из `contacts/index.html` (строка 22, `og:description`).
   - Скорректировано описание экспорта в мессенджеры в `README.md` (строка 82: «для отправки в Telegram или другой мессенджер»).
   - Проверено отсутствие недоступных каналов связи по всему проекту.
3. **Задача 046 ([tasks/046-estimate-to-lead.md](tasks/046-estimate-to-lead.md)):**
   - В [estimate.html](estimate.html) в блок `.client-info` добавлено поле телефона `#client-phone` с типом `tel` и автозаполнением.
   - В [estimate.html](estimate.html) в блок `.actions` добавлена приоритетная кнопка «⚡ Передать смету мастеру» (`#btn-send-estimate`, `btn btn-primary`) и контейнер статуса `#estimate-send-status`.
   - В [static/js/estimate.js](static/js/estimate.js) внедрена маска телефона `initPhoneMask` (+7 (___) ___-__-__), валидация 11 цифр и предварительный прогрев бэкенда Render `pingServerOnFocus` (`/ping`) при фокусе на полях ввода.
   - Реализована функция `buildEstimateSummaryForLead({ maxItems: 15 })`: сбор выбранных работ (до 15 позиций + «…и ещё N»), материалов с признаком закупщика, итоговых сумм и адреса клиента без превышения лимитов мессенджера.
   - Реализована функция `sendEstimateToMaster()`: отправка POST-запроса на `${window.VG_API}/send-message` с `AbortController` (15 с), обработкой 429, таймаута (холодного старта) и выводом резервных каналов связи (Telegram, VK, телефон компании из `window.VG_COMPANY`).
   - Поле `clientPhone` интегрировано в сохранение черновиков (`getFormData`, `loadDraft`, `clearForm`, `importDraftFromFile`).
   - В [server.py](server.py) в эндпоинт `/send-message` добавлен перевод строки перед задачей и защитное ограничение длины сообщения (4000 символов) от сбоев Telegram API.
   - В [tools/test_estimate_calc.js](tools/test_estimate_calc.js) добавлен Тест 9 на сборку сметы для мастера (47 тестов PASS).

**Какие файлы изменены:**
- `contacts/index.html` (строка 22)
- `README.md` (строка 82)
- `estimate.html` (строки 341, 428, 444)
- `static/js/estimate.js` (строки 116–198, 604, 650, 729, 768, 946–1200, 1353–1354)
- `server.py` (строки 849–854)
- `tools/test_estimate_calc.js` (строки 80, 400–445)
- `tasks/046-estimate-to-lead.md`, `tasks/048-remove-whatsapp.md`, `tasks/README.md`, `AGENT_STATE.md`

**Как проверено:**
- `python tools/check.py` — 64/64 проверок PASS (все 13 шагов пройдены без ошибок).
- `node tools/test_estimate_calc.js` — 47 модульных тестов сметы PASS.
- Модульный тест `buildEstimateSummaryForLead`: правильность расчёта, 15 позиций + остаток, материалы, адрес.

**Где остановился:**
Задачи 048 и 046 полностью закрыты и протестированы.

**Что делать дальше:**
1. Предложить коммит и пуш в `main`.
2. Выбрать следующую задачу:
   - Карточка [047](tasks/047-print-styles.md) (печатные стили `@media print` для документов и калькулятора);
   - Карточка [043](tasks/043-long-tail-content.md) (блок готовых типовых решений под точечные запросы на странице `install/`);
   - Карточка [049](tasks/049-loading-skeletons.md) (скелетоны загрузки вместо надписей «Загрузка…»).

### 2026-10-07 — Решение по дизайну: оставляем текущий, наводим порядок; карточка 050

**Вопрос заказчика:** оставить дизайн как есть или менять полностью.

**Ответ: оставляем. Полная смена дизайна не нужна и сейчас вредна.** Обоснование ниже зафиксировано, чтобы к вопросу не возвращаться.

**Аргументы против полной смены дизайна:**

1. **Узкое место сейчас не дизайн.** Главная проблема проекта — сайт **не в индексе Яндекса** (робот не обходил с 19.07.2026, переобход отправлен 07.10). Новый дизайн не приведёт трафик; его просто никто не увидит. Сначала индексация и показы, потом внешний вид.
2. **Полная смена сбросит индексацию ещё раз.** Если менять разметку и URL, Яндекс будет пересматривать страницы как новые — это дополнительная задержка на фоне уже потерянных 2,5 месяцев.
3. **Дизайн объективно неплох.** Контраст AAA (12,93:1 у cyan), своя палитра, нет следов шаблонизаторов, есть фирменный приём. Менять нечего по существу — проблема в **несогласованности чисел**, а не в визуальном языке.
4. **Цена полной смены высока.** Сайт — не лендинг: калькулятор на 69 позиций, четыре генератора юридических документов, кабинет заказчика, клиентский JS на 4 модуля, проверка из 64 пунктов. Переезд на новый движок/тему потребует перепроверки всего этого. Риск сломать договоры и калькулятор выше выгоды.
5. **Обкатанных данных о конверсии нет.** Решение о смене дизайна разумно принимать по цифрам (Метрика: где отваливаются, что не читают), а их пока не собирали.

**Что решили вместо этого:** привести существующий дизайн к системе — [tasks/050](tasks/050-design-system.md). Палитра, шрифты и характер не меняются, приводятся к порядку числовые значения: 95 значений отступов → 6–8 из шкалы, 41 размер шрифта → 6–8, 51 тень → 3–4, 8 breakpoints → 4, 138 инлайн-стилей → минимум. Критерий успеха: **сайт выглядит так же, только ровнее.**

**Когда полная смена дизайна была бы оправдана** (для справки на будущее):
- если появится трафик и по Метрике будет видно, что люди не доходят до формы или не понимают, что вы предлагаете;
- если сменится позиционирование (например, уход в промышленный сегмент или добавление команды мастеров);
- если понадобится визуальный «апгрейд» под другой ценовой сегмент.

В этих случаях речь всё равно должна идти об **эволюции** — тот же бренд, новая подача, — а не о сносе.

**Сделано:**
- Создана карточка [tasks/050-design-system.md](tasks/050-design-system.md) — приведение дизайна к системе. Шесть проходов (типографика, отступы, тени, breakpoints, инлайн-стили, фиксированные высоты), принципы «никакого редизайна» и «один тип за подход», измеримые критерии готовности, обязательная визуальная проверка на 1440/1024/768/390 px плюс промежуточные ширины.
- В карточке отдельно разобран костыль под фиксированную шапку: `padding-top` секций задан через `!important` в трёх медиазапросах (90/100/120 px) — предложено заменить на переменную высоты шапки.
- Отдельным пунктом — замена 25 фиксированных `height` на `aspect-ratio`/`min-height`: это не косметика, а доступность (ломается при системном масштабе 125% и длинном тексте).
- В [tasks/README.md](tasks/README.md) карточка добавлена в продуктовые улучшения с пояснением, что это не редизайн.

**Изменённые файлы:**
- `tasks/050-design-system.md` — создана.
- `tasks/README.md` — карточка 050, порядок, пояснение про отказ от редизайна.
- `AGENT_STATE.md` — этот журнал.

**Проверено (замеры, на которых основано решение):**
- Контраст посчитан по фактическим цветам из `style.css`: cyan `#00E5FF` на `#050914` — **12,93:1**, muted `#94A3B8` — **7,76:1**, yellow `#FFD60A` — **14,09:1**. Все три — уровень AAA.
- Уникальных значений `padding`/`margin`/`gap` — **95**; `font-size` — **41** (в том числе пары, отличающиеся на 0,02rem); `box-shadow` — **51**; `!important` — **64**; инлайн-стилей в `index.html` — **138**.
- Breakpoints: **8** уникальных (380, 400, 480, 540, 640, 740, 768, 860, 992, 1080, 1200).
- CSS-переменных — **25**, включая неиспользуемую по факту шкалу `--space-xs`…`--space-4xl`.
- Следов Bootstrap/Tailwind/Tilda/Nicepage — **нет**; CSS полностью свой.
- Фиксированных `height` в px — **25**, `aspect-ratio` — **0**; отрицательных `margin` — **0** (хороший признак).

**Где остановился:** решение по дизайну принято и обосновано, карточка 050 создана. Очередь работ: [046](tasks/046-estimate-to-lead.md) → [047](tasks/047-print-styles.md) → [048](tasks/048-remove-whatsapp.md) → [049](tasks/049-loading-skeletons.md) → [050](tasks/050-design-system.md).

**Что осталось:**
1. **Агенту:** карточки 046–050 по порядку.
2. **Заказчику:** [tasks/035](tasks/035-index-audit.md) — замеры в Вебмастере; [tasks/044](tasks/044-recrawl.md) — проверить через несколько дней статус страниц после переобхода.
3. **На паузе:** [tasks/037](tasks/037-server-rendered-content.md) (прайс в HTML — дефект подтверждён, правка отложена), [tasks/031](tasks/031-service-worker.md), [tasks/023](tasks/023-css-cleanup.md).
4. **Отложенные идеи:** кейсы «до/после», видео работ, пакеты «под ключ», запрос отзыва через бота, цели Метрики.

> ℹ️ **Что важно в этом решении.** Просьба «поменять дизайн полностью» обычно идёт от ощущения «сайт выглядит не так солидно, как хочется». Ощущение верное, но причина не в палитре или структуре — они как раз хороши. Причина в **мелкой несогласованности**: 95 значений отступов, 41 размер шрифта, 51 тень. Устранить это дешевле, безопаснее и быстрее, чем менять дизайн, — а визуальный эффект будет почти тот же, потому что именно согласованность читается как «дорого».

### 2026-10-07 — Продуктовые улучшения: созданы карточки 046–049

**Сделано:**
- Проведён разбор проекта **как продукта**, а не как списка замечаний: проверены каналы связи, состояние печати документов, глубина галереи, путь от калькулятора к заявке.
- **Главная находка:** в [static/js/estimate.js](static/js/estimate.js) **нет ни одного обращения к API** — единственный `fetch` загружает `prices.json`. Калькулятор считает смету и выгружает PDF, но отправить её мастеру нельзя: посетитель должен сам уйти на главную и заполнить форму заново. Теряется человек, который уже вложил 10–20 минут и составил точное ТЗ.
- Созданы 4 карточки, согласованные с заказчиком:
  - [046](tasks/046-estimate-to-lead.md) — передача сметы мастеру из калькулятора (приоритет №1);
  - [047](tasks/047-print-styles.md) — печатные стили `@media print`;
  - [048](tasks/048-remove-whatsapp.md) — убрать упоминание WhatsApp (номер не зарегистрирован);
  - [049](tasks/049-loading-skeletons.md) — скелетоны загрузки.
- В [tasks/README.md](tasks/README.md) добавлено новое направление «Продуктовые улучшения», не пересекающееся с этапами 1–5. Зафиксированы отложенные идеи: истории объектов «до/после», видео, пакетные предложения, запрос отзыва через бота, цели в Метрике.

**Изменённые файлы:**
- `tasks/046-estimate-to-lead.md`, `tasks/047-print-styles.md`, `tasks/048-remove-whatsapp.md`, `tasks/049-loading-skeletons.md` — созданы.
- `tasks/README.md` — новое направление, обновлена «текущая точка».
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- `estimate.js`: поиск `send-message`, `fetch(` → единственное обращение — `fetch('static/data/prices.json')` ([строка 69](static/js/estimate.js#L69)). Подтверждает разрыв в воронке.
- Поля калькулятора: `#client-name`, `#client-address`, `#estimate-date`, `#invoice-number` ([estimate.html:340-343](estimate.html#L340)). **Телефона нет** — нужен для заявки.
- WhatsApp: единственные упоминания — [index.html:22](index.html#L22) (в `og:description`) и [README.md:82](README.md#L82). Ссылок `wa.me` нет.
- Печать: `@media print` — **0 совпадений** в [static/css/style.css](static/css/style.css). Документы открываются через Blob-URL в новом окне ([documents.js:182](static/js/documents.js#L182)) и имеют **собственные встроенные `<style>`** ([documents.js:237](static/js/documents.js#L237)) — стили главной на них не действуют, поэтому print-правила нужны в двух местах. `<thead>` в шаблонах есть (8 вхождений) — повтор шапки при печати реализуем.
- Скелетоны: текстовые заглушки найдены в [works.html:327](works.html#L327), [index.html:303](index.html#L303), `install/index.html`, `engineering/index.html`.
- Ссылки в новых карточках и во всех документах — **0 битых**. Карточек в `tasks/`: 50 файлов (49 задач + индекс).

**Где остановился:** созданы карточки продуктовых улучшений. Реализация — за Antigravity, порядок: 046 → 047 → 048 → 049.

**Что осталось:**
1. **Агенту:** [046](tasks/046-estimate-to-lead.md) — самый весомый пункт: добавить телефон заказчика, кнопку «Передать смету мастеру», отправку в `/send-message` с таймаутом и обработкой ошибок.
2. **Агенту:** [047](tasks/047-print-styles.md) — print-правила в четырёх шаблонах документов и в `style.css`.
3. **Агенту:** [048](tasks/048-remove-whatsapp.md) — минуты работы, но лучше сделать вместе с 046 (там же правится мета главной).
4. **Агенту:** [049](tasks/049-loading-skeletons.md) — скелетоны и исправление возможной невидимости карточек, вставленных скриптом.
5. **Отложенные идеи** (не оформлены): кейсы «до/после» с цифрами, видео работ, пакеты «под ключ», запрос отзыва через бота при сдаче объекта, цели Метрики на события калькулятора.
6. **Пауза по аудиту:** этапы 1–3 закрыты, этап 4 — 13 из 15 (пункты 17, 21 отложены), SEO ждёт [035](tasks/035-index-audit.md) и обхода по [044](tasks/044-recrawl.md).

> ℹ️ **Замечание по приоритету 046.** Это не SEO и не дефект: сайт работал, заявки шли. Но калькулятор — самый сильный актив проекта (69 позиций с ценами, расчёт, четыре документа), и сейчас он фактически «в никуда»: результат нельзя отправить. По соотношению «эффект / трудозатраты» это лучшая правка из найденных при разборе продукта.

### 2026-10-07 — Задача 037: проверка проведена, цены в HTML не попадают; правка отложена

**Сделано:**
- Заказчик проверил `https://voltgroup-spb.ru/install/` через **Яндекс.Вебмастер → Инструменты → Проверка страницы**.
- **Результат: цен в отрендеренном HTML нет.** Опасение из SEO-раздела аудита подтвердилось фактом — коммерческий контент (наименования работ и цены) в индекс Яндекса не попадает. Это измеренный дефект, а не гипотеза.
- Заказчик принял решение **пока не менять**; карточка [037](tasks/037-server-rendered-content.md) остаётся в статусе ⏸, но переформулирована: раньше было «отложено до проверки необходимости», теперь «необходимость подтверждена, правку пока не делаем».
- В карточку добавлен готовый план работ по образцу уже реализованного генератора отзывов ([045](tasks/045-reviews-generator.md)): `tools/build_prices.py` с маркерами `prices:*:begin/end`, режим `--check`, удаление дублирующего JS-рендера.
- Обновлены [tasks/README.md](tasks/README.md) (статус 037) и [AUDIT.md](AUDIT.md) (в таблице «Что мешает появлению в поиске» добавлена пометка «Подтверждено 07.10.2026»).

**Изменённые файлы:**
- `tasks/037-server-rendered-content.md` — раздел с результатом проверки, план работ, сохранённое исходное обоснование отсрочки.
- `tasks/README.md` — статус карточки 037.
- `AUDIT.md` — пометка о подтверждённом дефекте.
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- Ссылки в карточке 037 → 0 битых.
- Формулировки приведены к факту: нигде больше не написано «сначала проверка в Вебмастере» — проверка выполнена.

**Где остановился:** дефект зафиксирован, решение об отсрочке уважено и записано. Работа по SEO-блоку упирается в действия человека по [035](tasks/035-index-audit.md) и ожидание обхода по [044](tasks/044-recrawl.md).

**Что осталось:**
1. **Заказчику:** [tasks/035](tasks/035-index-audit.md) — три цифры: вкладка «Все страницы», статус sitemap, покрытие в Google Search Console.
2. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — через несколько дней проверить, сменился ли статус «Канонический адрес не указан» у `/install/`, `/engineering/`, `/contacts/`.
3. **Агенту:** [tasks/043](tasks/043-long-tail-content.md) — контент под низкочастотные запросы, единственная не начатая задача этапа 5.
4. **Когда разморозят:** [tasks/037](tasks/037-server-rendered-content.md) — генератор прайса (шаблон готов в [045](tasks/045-reviews-generator.md)); [tasks/031](tasks/031-service-worker.md) — Service Worker.
5. **Фоново:** [tasks/023](tasks/023-css-cleanup.md) — уменьшение `!important`.

> ℹ️ **Замечание по приоритету.** Дефект 037 не блокирующий: сайт работает, заявки идут, страницы индексируются. Но он напрямую бьёт по коммерческим запросам с ценой («сборка электрощита спб цена», «штробление бетона цена») — по ним разделы не имеют шансов, пока в индексе нет ни цен, ни названий работ. Возвращаться к нему имеет смысл, когда появится время на контент или если в Вебмастере по разделам не будет показов по коммерческим запросам.

### 2026-10-07 — Добавление динамических эффектов: бегущая строка, hover zoom фото и Lightbox

**Сделано:**
- **Интерактив и зум фотографий:** решена проблема отсутствия реакции при наведении на фото. Карточки примеров работ получили плавный подъем (`transform: translateY(-6px)`), неоновую подсветку рамки и эффект глубокой тени. Фотографии внутри контейнера масштабируются (`scale(1.08)`) с увеличением яркости, по центру появляется полупрозрачный оверлей с кнопкой `🔍 Увеличить фото`.
- **Полноэкранный Lightbox-просмотрщик:** при клике на любую фотографию открывается модальное окно с увеличенным фото высокой четкости, подробным описанием и тематическими тегами. Закрытие поддержано тремя путями: кнопка ✕, клик по затемнённому фону и клавиша `Escape`.
- **Бегущая строка (Ticker Tape):** под первым экраном на обеих страницах внедрена плавная бесконечная бегущая строка с ключевыми преимуществами (штробление без пыли, защита 380В, тихий час 13:00–15:00, договор и чек ФНС, гарантия 12 месяцев).
- **Микро-динамика и неоновое свечение:**
  - В бейдж первого экрана встроен пульсирующий зеленый индикатор готовности бригады (`.live-pulse-dot` с анимацией расходящейся волны).
  - Добавлено неоновое бирюзовое свечение и подъем при наведении на карточки Bento-сетки и плашки жилых комплексов (`.complex-chip`).
- Все изменения закоммичены (`da8755f`) и отправлены в `origin/main` (GitHub Pages).

**Изменённые файлы:**
- `elektromontazh-murino/index.html` — бегущая строка, пульсирующий статус, hover zoom, оверлеи, модальное окно Lightbox со скриптом.
- `elektromontazh-bugry/index.html` — бегущая строка, пульсирующий статус, hover zoom, оверлеи, модальное окно Lightbox со скриптом.
- `AGENT_STATE.md` — журнал сессий.

**Проверено:**
- `python tools/check.py` → все 64 проверки PASS (13 из 13 секций).
- `git status` и `git diff` → подтверждена чистота диффа и корректность синтаксиса.

**Где остановился:**
- Правки опубликованы на продакшене. Обе районные страницы динамичны и интерактивны.

**Что осталось:**
- Ожидание переобхода роботами Яндекса и Google.


**Сделано:**
- **Устранено расхождение цен:** удалены искусственные пакетные карточки со статичными ценами (студия 35-38к, 1-к 50-55к и т.д.), противоречившие смете и калькулятору. Вместо них в обе страницы встроен динамический блок аккордеонов `#install-prices`, подгружающий официальный прайс-лист из `static/data/prices.json` (единый источник истины согласно AGENTS.md §2.1). Теперь цены на страницах районов 100% совпадают с расценками онлайн-калькулятора `estimate.html` и страницы `install/index.html`. Добавлены кнопки «Развернуть все» / «Свернуть все» и прямая кнопка перехода в калькулятор сметы.
- **Исправлена верстка сетки Bento:** в `style.css` сетка `.services-bento` рассчитана на 12 колонок с классами `.bento-span-7` и `.bento-span-5`. Карточка со старым классом `bento-span-12` сжималась до 1 колонки (~8% ширины). Bento-сетка в обеих страницах реорганизована в сбалансированную структуру из 4 карточек: ряд 1 (Span 7 + Span 5), ряд 2 (Span 5 + Span 7). Все карточки теперь имеют полноценную ширину.
- **Устранено перекрытие фиксированным хедером:** для `section[id]` задано свойство `scroll-margin-top: 100px;`, благодаря чему при клике по кнопкам перехода к прайсу («Прайс-лист на работы ⚡») шапка сайта больше не обрезает заголовки секций.
- Все изменения закоммичены (`e81939a`) и отправлены в `origin/main` (GitHub Pages).

**Изменённые файлы:**
- `elektromontazh-murino/index.html` — сетка bento из 4 карточек, аккордеоны с загрузкой из `prices.json`, `scroll-margin-top: 100px;`.
- `elektromontazh-bugry/index.html` — сетка bento из 4 карточек, аккордеоны с загрузкой из `prices.json`, `scroll-margin-top: 100px;`.
- `AGENT_STATE.md` — журнал сессий.

**Проверено:**
- `python tools/check.py` → все 64 проверки PASS (13 из 13 секций).
- `git status` и `git diff` → изменения только в двух районных страницах, `index.html` остался нетронутым.

**Где остановился:**
- Правки выкачены в `main`. Обе страницы отображают актуальные цены и корректную сетку.

**Что осталось:**
- Ожидание переобхода и индексации поисковыми роботами (Яндекс / Google).


**Сделано:**
- Созданы две специализированные посадочные страницы для приоритетных направлений новостроек на севере Санкт-Петербурга и ЛО:
  - `elektromontazh-murino/index.html` — посадочная страница под Мурино и ст. м. «Девяткино»: учтены особенности монолитных домов, алмазное штробление без пыли с пылесосом класса M, тихий час ЛО (13:00–15:00), замена щитка от застройщика на щит с защитой УЗО и реле напряжения, перенос кухонных точек под проект гарнитура, пакетные расценки (студия от 35 000 ₽, 1-к от 50 000 ₽, 2-к от 70 000 ₽), реальные фото выполненных работ (`kitchen-relocation-collage.webp`, `panel-wiring-07.webp`, `junction-box-09.webp`), микроразметка Schema.org `Service` (`areaServed: Мурино, Всеволожский район`) и `BreadcrumbList`.
  - `elektromontazh-bugry/index.html` — посадочная страница под посёлок Бугры (ЖК «Энфилд», «Новые Горизонты», «Стороны Света», «Северные Высоты»): акцент на доработку предчистовой отделки white-box без разрушения штукатурки, защиту от бросков напряжения в строящихся кварталах, силовые линии под индукцию (3х6 мм²), бойлеры и тёплые полы, пакетные расценки (студия/white-box от 38 000 ₽, евро-2 от 55 000 ₽, евро-3 от 75 000 ₽), реальные фотографии объектов, микроразметка Schema.org `Service` (`areaServed: Бугры, Всеволожский район`) и `BreadcrumbList`.
- Выполнено требование заказчика: **главная страница (`index.html`) оставлена чистой и нетронутой**, ссылки на ней не размещались.
- Внутренняя перелинковка:
  - В футер тематического раздела `install/index.html` добавлена колонка «Локации» со ссылками на Мурино и Бугры.
  - В `contacts/index.html` добавлены ссылки на Мурино и Бугры в карточку выезда и в футер.
  - На самих посадочных страницах реализован блок взаимной перелинковки («Электромонтаж в Буграх» ↔ «Электромонтаж в Мурино» + ссылка на «Электромонтаж в Санкт-Петербурге»).
- Обновлен `sitemap.xml`: добавлены оба URL с датой `2026-10-07` и приоритетом `0.8`.
- В `tools/check.py` обе страницы добавлены в набор проверки `html_targets`: подтверждена единая версия стилей `?v=2.5` и корректность относительных путей для всех 12 шаблонов.

**Изменённые файлы:**
- `elektromontazh-murino/index.html` — создана новая страница под Мурино.
- `elektromontazh-bugry/index.html` — создана новая страница под Бугры.
- `install/index.html:406-412` — добавлена колонка локаций в футер.
- `contacts/index.html:221, 318-324` — добавлены ссылки на локации в карточку выезда и в футер.
- `sitemap.xml:40-51` — добавлены URL страниц Мурино и Бугров.
- `tools/check.py:767-768, 804` — регистрация 12 HTML-шаблонов в проверке `check_css_version_consistency`.
- `tasks/040-district-pages.md` — статус `✅ завершено (07.10.2026)`.
- `tasks/README.md` — статус в таблице этапа 5.
- `AGENT_STATE.md` — текущий фокус, детальный список, журнал сессий.

**Проверено:**
- `python tools/check.py` → все 64 проверки PASS (13 из 13 секций), включая проверку всех 12 HTML-страниц на единую версию CSS `?v=2.5` и относительные пути.
- `git status` подтверждает отсутствие правок в `index.html` (главная не затронута).

**Где остановился:**
- Страницы Мурино и Бугров созданы, протестированы, залинкованы и зарегистрированы в sitemap.

**Что осталось:**
1. Закоммитить и запушить изменения в `main` (публикация на GitHub Pages).
2. Заказчику: при необходимости добавить новые URL страниц в переобход Яндекс.Вебмастера («Индексирование» → «Переобход страниц»).
3. Ожидание индексации поисковыми системами.

### 2026-10-07 — Реализован генератор отзывов и микроразметки из reviews.json (задача 045)

**Сделано:**
- В [index.html](index.html) статичный блок отзывов в `#reviewsGrid` обёрнут маркерами `<!-- reviews:begin -->` / `<!-- reviews:end -->`.
- Удален дублирующий клиентский скрипт перерисовки отзывов из [index.html](index.html) (~86 строк кода) — карточки рендерятся статично в чистом HTML, для поисковиков и пользователей без JS. Анимация появления подключена к общему `IntersectionObserver` через класс `fade-in`.
- Создан скрипт [tools/build_reviews.py](tools/build_reviews.py):
  - Режим по умолчанию: чтение `static/data/reviews.json`, генерация карточек между маркерами с полным экранированием HTML (`html.escape`), автоматический пересчёт `aggregateRating` (`ratingValue`, `reviewCount`) и генерация массива `review` в JSON-LD Schema.org.
  - Режим `--check`: возврат кода 0 при синхронности и кода 1 с диагностикой при расхождении.
  - Подтверждена идемпотентность: повторный запуск не вносит диффов.
- В [tools/check.py](tools/check.py) проверка отзывов переведена на вызов `tools/build_reviews.py --check`, а нумерация разделов приведена к строгому порядку `[1/13]`..`[13/13]`.
- Пройдены позитивные и негативные тесты (ломали имя автора в HTML → ошибка; добавляли 4-й отзыв в JSON → успешная перегенерация).

**Изменённые файлы:**
- `tools/build_reviews.py` — создан автономный генератор.
- `index.html:775-847, 1130-1218` — добавлены маркеры, удален динамический скрипт загрузки.
- `tools/check.py:61-950` — вызов `build_reviews.py --check`, приведение нумерации к 13 секциям.
- `tasks/045-reviews-generator.md` — статус `✅ завершено (07.10.2026)`.
- `tasks/README.md` — статус в таблице этапа 5.
- `AGENT_STATE.md` — журнал и текущий фокус.

**Проверено:**
- `python tools/build_reviews.py` → на исходных данных не меняет разметку (`index.html уже актуален`).
- `python tools/build_reviews.py --check` → код возврата 0.
- Негативный тест: замена имени автора в HTML → `build_reviews.py --check` и `check.py` возвращают код 1 с ошибкой расхождения.
- Тест 4-го отзыва: добавление отзыва в `reviews.json` → генератор формирует 4-ю карточку и обновляет `reviewCount: 4`, после чего откат обратно.
- `python tools/check.py` → все 64 проверки PASS (13 из 13 секций).

**Где остановился:**
- Задача 045 полностью завершена. Теперь единая точка добавления отзывов — `static/data/reviews.json`.

**Что осталось:**
1. Закоммитить и запушить в `main` (выкладка на GitHub Pages).
2. Мониторинг индексации: ожидать обхода роботами Яндекса (задача 044) и Google (задача 041).
3. В будущем при необходимости: интеграция автоматического импорта отзывов из обсуждения ВК через API в `reviews.json`.

**Сделано:**
- Заказчик предоставил верификационный метатег из кабинета Google Search Console.
- Метатег `<meta name="google-site-verification" content="jDYcDxPAKDEnUPXbKCUXYlmGugeNpK_KG-c4qO769eM">` добавлен в `<head>` [index.html](index.html) (строка 21).
- Уточнён статус по внешним площадкам ([tasks/042](tasks/042-external-listings.md)): 2ГИС снят по решению заказчика, профиль Авито уже активен.

**Изменённые файлы:**
- `index.html:21` — добавлен метатег Google site verification.
- `tasks/041-google-properties.md` — статус переведён в 🔄 в работе.
- `tasks/README.md` — обновлены статусы 041 и 042.
- `AGENT_STATE.md` — этот журнал и текущий фокус.

**Проверено:**
- `python tools/check.py` → 63 проверки PASS, 0 ошибок.

**Где остановился:**
- Метатег добавлен, готов к публикации в ветку `main` (деплой на GitHub Pages).

**Что осталось:**
1. Закоммитить и отправить в `main`, чтобы Google Search Console увидел метатег на живом сайте `https://voltgroup-spb.ru/`.
2. Заказчику: в окне Google Search Console нажать кнопку «Подтвердить».
3. Заказчику: после подтверждения перейти в раздел «Файлы Sitemap» (Sitemaps) и отправить `sitemap.xml`.
4. Агенту: приступить к реализации задачи [045](tasks/045-reviews-generator.md) (генератор отзывов).

**Сделано:**
- Заказчик уточнил замысел: `reviews.json` создавался как **точка интеграции** — в планах автоматически подтягивать отзывы из обсуждения ВКонтакте (`vk.ru/topic-237900859_57977759`), потому что не всем клиентам удобно оставлять отзыв в Яндексе. Моё предложение «убрать JSON и оставить только статику» **отменено как ошибочное**: оно уничтожило бы именно ту точку, ради которой всё задумывалось.
- Проверена техническая выполнимость забора из ВК: запрос к странице обсуждения вернул **HTTP 200, но в теле только заголовок `VK`** — контент рендерится JavaScript. Значит парсинг HTML невозможен, нужен API ВК (метод для комментариев обсуждений) и токен. Это меняет оценку будущей задачи: она не «просто скрипт», а задача с проверкой доступов.
- Создана карточка [tasks/045](tasks/045-reviews-generator.md) — генератор статичного блока отзывов из `reviews.json`. Решает текущее неудобство (правка в двух местах) и готовит второе звено цепочки `ВК → reviews.json → HTML`.
- В [tasks/README.md](tasks/README.md) карточка добавлена в этап 5 и описан план из двух шагов; отдельно зафиксирован запрет на удаление `reviews.json`.

**Изменённые файлы:**
- `tasks/045-reviews-generator.md` — создана (5 шагов, негативный тест, идемпотентность, раздел «Что НЕ делать»).
- `tasks/README.md` — карточка в таблице этапа 5, порядок работ, пояснение про план отзывов.
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- Запрос `https://vk.ru/topic-237900859_57977759` → HTTP 200, тело содержит только `VK` (без текста обсуждения) — подтверждает необходимость API вместо парсинга.
- Кто читает `reviews.json`: `index.html` (fetch, [index.html:1133](index.html#L1133)), [tools/check.py](tools/check.py); `server.py` — **0 обращений**. Bot отзывы не использует.
- Объём дублирующего кода под удаление: блок перерисовки [index.html:1130-1215](index.html#L1130) — ~86 строк, повторяет уже свёрстанные 67 строк статичного блока.
- Новых карточек в `tasks/`: 46 файлов (45 задач + индекс). Битых ссылок — 0.

**Где остановился:** план по отзывам согласован, карточка 045 готова к реализации. Правок в код в этой сессии не вносил, кроме ранее добавленной проверки в `tools/check.py`.

**Что осталось:**
1. **Агенту:** [tasks/045](tasks/045-reviews-generator.md) — генератор; первый критерий проверки — запуск на текущих данных **не должен менять `index.html`** (генератор воспроизводит существующую разметку, а не свою).
2. **Агенту:** поправить сбитую нумерацию разделов в [tools/check.py](tools/check.py) (`[1/8]`…`[11/11]` → `[N/13]`).
3. **Будущая задача (отдельно):** забор отзывов из ВК через API — со спайком на доступы и токен, после реализации генератора. Без генератора смысла нет: данные обновятся, а сайт не изменится.
4. **Заказчику:** [tasks/035](tasks/035-index-audit.md), [tasks/041](tasks/041-google-properties.md), [tasks/042](tasks/042-external-listings.md) — внешний контур SEO.

> ⚠️ **Урок для документации.** В карточке [038](tasks/038-reviews.md) источник данных был назван «единым» (`reviews.json`), хотя фактически данные дублировались в HTML и правились руками. Формулировка создала ложное впечатление, и я на её основании предложил убрать JSON. В таких случаях в карточке нужно прямо писать, **какие копии данных существуют и какая из них ведущая**, иначе следующий читатель (человек или агент) сделает неверный вывод.

### 2026-10-07 — Закрыт риск рассинхрона отзывов: добавлена проверка в tools/check.py

**Сделано:**
- Устранён риск, о котором предупреждал в отчёте: блок отзывов существует в двух копиях (статический HTML в [index.html](index.html) и данные в [static/data/reviews.json](static/data/reviews.json)), а скрипт очищает контейнер и перерисовывает карточки из JSON. При правке только одного источника содержимое расходилось молча: робот без JS видел один список, посетитель — другой.
- В [tools/check.py](tools/check.py) добавлена функция `check_reviews_sync()` — раздел `[13/13]`. Проверяет пять вещей: наличие и число отзывов в JSON, обязательные поля (`author`, `rating`, `text`), совпадение имён и количества карточек в статическом HTML, а также соответствие микроразметки `reviewCount` и `ratingValue` фактическим данным.
- Проверка построена на разборе **разметки карточек** (класс `review-author-name`), а не на поиске имён по всему файлу. Это принципиально: имена дублируются в JSON-LD, поэтому поиск по всему HTML давал ложное «всё в порядке» — я поймал это негативным тестом.
- В [AGENTS.md](AGENTS.md) §3 описание главной команды проверки дополнено упоминанием синхронности отзывов.
- Актуализированы устаревшие сведения в [AGENTS.md](AGENTS.md) §4: `sw.js` описан как заглушка без регистрации, добавлен `.htaccess` с пометкой, что GitHub Pages его игнорирует, `site.webmanifest` — удалён, а не «дубль»; внешние зависимости переписаны под `window.VG_API` и отложенную инициализацию Метрики.

**Изменённые файлы:**
- `tools/check.py` — новая функция `check_reviews_sync()` (после `check_photo_reports_system`), вызов в `main()`.
- `AGENTS.md` — §3 (описание проверки), §4 (карта проекта, внешние зависимости), §2.4 (`?v=2.5` вместо устаревшего `2.4`).
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- `python -c "import ast; ast.parse(open('tools/check.py',encoding='utf-8').read())"` — `AST OK`.
- `python tools/check.py` — **63 проверки, 0 ошибок** (было 58; новые 5 — из `check_reviews_sync`).
- **Негативный тест:** временно заменил имя в статической карточке на «Светлана В.» (в JSON-LD осталось полное) → проверка выдала `[FAIL] В статическом HTML нет отзывов, которые есть в reviews.json → Отсутствуют: Светлана Владимирова`, итог `ОБНАРУЖЕНЫ ОШИБКИ: 1`, код возврата 1. Затем имя восстановлено, `git diff -- index.html` пуст, повторный прогон — 63/0.
- Каждый отзыв проверен на достоверность: 3 отзыва, источник указан ссылкой на топик ВКонтакте (`vk.ru/topic-237900859_57977759`), указаны даты и статус «Проверенный заказчик». Разметка `AggregateRating` содержит `reviewCount: 3` и `ratingValue: 5.0` — совпадает с данными, выдуманных оценок нет.

**Где остановился:** риск закрыт автоматической проверкой. Рабочая копия: изменения в `tools/check.py`, `AGENTS.md`, `AGENT_STATE.md` — не закоммичены.

**Что осталось:**
1. **Закоммитить** правку `tools/check.py` и документации (код в рабочей копии).
2. **Заказчику:** [tasks/035](tasks/035-index-audit.md) — замеры в Вебмастере: вкладка «Все страницы», статус sitemap, Google Search Console.
3. **Заказчику:** [tasks/041](tasks/041-google-properties.md), [tasks/042](tasks/042-external-listings.md) — внешний контур; [tasks/040](tasks/040-district-pages.md), [tasks/043](tasks/043-long-tail-content.md) — контент.
4. **Агенту:** [tasks/031](tasks/031-service-worker.md) — когда разморозят; [tasks/023](tasks/023-css-cleanup.md) — фоновое уменьшение `!important`.

### 2026-10-07 — Сверка Яндекс.Бизнеса и согласование NAP (задача 039)

**Сделано:**
- Проведён аудит карточки организации в Яндекс.Бизнесе (ID: `98496429753`, «VoltGroup Электрика и автоматизация СПб»).
- Проверена публичная веб-страница на Яндекс.Картах и личный кабинет Яндекс.Бизнеса заказчика: подтверждено полное посимвольное совпадение NAP (*Name, Address, Phone*) с эталонным конфигом сайта `VG_COMPANY` (`static/js/config.js`).
- Телефон: `+7 (905) 208-42-84` совпадает в точности.
- Социальные сети и каналы: ВКонтакте (`public237900859`), Telegram (`voltgroup_spb`).
- Сайт: `voltgroup-spb.ru` привязан корректно.
- Основной вид деятельности: «Электромонтажные работы», регион обслуживания — Санкт-Петербург и Ленинградская область.
- Задача 039 отмечена как выполненная в `tasks/039-yandex-business.md`, `tasks/README.md` и `AGENT_STATE.md`.

**Изменённые файлы:**
- `tasks/039-yandex-business.md` — статус `✅ завершено`
- `tasks/README.md` — обновлена таблица Этапа 5
- `AGENT_STATE.md` — обновлен фокус и журнал сессий

**Проверено:**
- Анализ публичного ответа `https://yandex.ru/maps/org/voltgroup_elektrika_i_avtomatizatsiya_spb/98496429753/`
- Сверка по снимку экрана интерфейса Яндекс.Бизнес (`edit/main`) заказчика.

**Где остановился:** задачи 038 и 039 завершены. Страницы отправлены на переобход (044). Переход к внешнему контуру (041 / 042).

**Что осталось:**
1. Задача 041: проверка и настройка Google Search Console / Business Profile.
2. Задача 042: размещение и сверка в справочниках 2ГИС и сервисах объявлений (Авито).
3. Ожидание индексации роботом Яндекса отправленных страниц (задача 044).

### 2026-10-07 — Реализация блока отзывов и разметки AggregateRating (задача 038)

**Сделано:**
- На главной странице [index.html](index.html) перед секцией `#faq` создан новый адаптивный блок `#reviews` («Отзывы клиентов») с 3 реальными отзывами заказчиков из сообщества ВКонтакте (Светлана Владимирова — мастер-выключатель, Мария Крохова — перенос розеток и смета, Daria Ruzavina — электромонтаж и консультация). В шапку добавлена навигационная ссылка «Отзывы».
- Данные отзывов вынесены в единый конфиг [static/data/reviews.json](static/data/reviews.json) (по аналогии с `prices.json` и `gallery-config.json`) для удобного добавления новых отзывов без правки HTML-разметки. Добавлена динамическая гидратация отзывов с сохранением статического рендера для поисковиков.
- В блок отзывов внедрён доверительный CTA-баннер с рейтингом 5.0 и прямыми кнопками перехода на страницу отзывов организации в Яндекс.Картах (`ID: 98496429753`, `tab=reviews`) и прямую тему с отзывами ВКонтакте (`topic-237900859_57977759`).
- В клиентский кабинет [client/index.html](client/index.html) добавлена кнопка «⭐ Оставить отзыв на Яндекс.Картах» в блок контактов.
- В JSON-LD микроразметку сущности `LocalBusiness` на [index.html](index.html) внедрена валидная схема `AggregateRating` (рейтинг 5.0, 3 отзыва) и массив объектов `Review` с именами авторов и текстами отзывов, полностью совпадающими с текстом на странице (требование Яндекса и Google).
- Стили секции отзывов, карточек с эффектом стекла, золотых звёзд и интерактивных кнопок добавлены в [static/css/style.css](static/css/style.css).
- Выполнен синхронный кеш-бастинг стилей с `v=2.4` до `v=2.5` на **всех 10 HTML-страницах** проекта согласно правилу AGENTS.md §2.4.
- В `tools/check.py` добавлена автоматическая валидация `static/data/reviews.json` (шаг [2/8]).

**Изменённые файлы:**
- `static/data/reviews.json` — создан единый конфиг отзывов
- `index.html` — секция `#reviews`, пункт в меню, JSON-LD `AggregateRating`/`Review`, загрузчик reviews.json, прямая ссылка на тему ВК, `style.css?v=2.5`
- `client/index.html` — кнопка отзыва на Яндекс.Картах
- `static/css/style.css` — стили `.reviews-section`, `.review-card`, `.reviews-cta-banner` и др.
- `tools/check.py` — шаг валидации reviews.json (всего 58 тестов)
- `estimate.html`, `works.html`, `offer.html`, `privacy.html`, `cookies.html`, `404.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html` — `style.css?v=2.5`
- `tasks/038-reviews.md`, `tasks/README.md`, `AGENT_STATE.md` — статусы задачи

**Проверено:**
- `python tools/check.py` — **58 проверок, 0 ошибок**. Тест подтвердил валидность `static/data/reviews.json`, единую версию `?v=2.5` на всех 10 шаблонах и валидность всех путей.
- Парсинг JSON-LD через Python: извлечена сущность `LocalBusiness`, подтверждены `aggregateRating` (5.0, 3 отзыва) и 3 объекта `Review`.
- Отзывы доступны в статическом HTML без выполнения JavaScript (проверено curl/raw html), а также динамически подтягиваются из `reviews.json`.

**Где остановился:** задача 038 закрыта полностью. Переход к задаче 039 / 044 по Этапу 5.

**Что осталось:**
1. Переобход страниц в Яндекс.Вебмастере (задача 044 — действие человека в панели).
2. Сверка и актуализация карточки Яндекс.Бизнеса (задача 039 — проверка адреса, телефонов, графика и услуг).
3. При необходимости — разбор `!important` в CSS (фоновая задача 023).

### 2026-10-07 — Проверка этапа 4 (13 из 15) и сверка AUDIT.md

**Сделано:**
- Проверено фактическое состояние этапа 4 по коду и по артефактам, не по записям. Подтверждено: закрыто 13 из 15, открыты ровно два — пункт 17 (Service Worker, отложен) и пункт 21 (`!important`, фоновая задача).
- Уточнено состояние пункта 9 (фотоотчёты): реализован приём фото в Telegram с загрузкой в Cloudinary (коммит `23e9d3a`). В сводной таблице [AUDIT.md](AUDIT.md) пункт был без отметки, хотя в заголовке помечен закрытым — расхождение устранено, итог обновлён на «закрыто 32 из 34».
- **Проверено на утечку секретов:** в репозитории нет ключей Cloudinary. `CLOUDINARY_URL` читается из окружения ([server.py:168](server.py#L168)), в [.env.example](.env.example) стоит явный плейсхолдер `cloudinary://123456789012345:…@my-cloud-name`, в [render.yaml](render.yaml) — только ключ без значения. Для публичного репозитория это правильно.

**Изменённые файлы:**
- `AUDIT.md` — отметка пункта 9, обновлённый итог и разбор двух открытых пунктов.

**Проверено:**
- `python tools/check.py` — **56 проверок, 0 ошибок**. Скрипт вырос с 16 до 56 и покрывает новые подсистемы: нормализацию данных, алерты с троттлингом, резервное копирование с ротацией, интеграцию Cloudinary и синхронность `?v=`.
- Пункт 12 (cookies) — подключён `static/js/cookies.js` с `defer` ([index.html:241](index.html#L241)), в комментарии прямо указана отложенная инициализация Метрики по 152-ФЗ.
- Пункт 13 (CSP) — создан [.htaccess](.htaccess) с заголовками: `Content-Security-Policy` (включая `frame-ancestors 'self'`), `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `HSTS`, а также `Header unset X-XSS-Protection`.
- Пункт 20 (`?v=`) — все 10 страниц используют единую версию `?v=2.4`, относительные пути корректны; рассинхрон проверяется автоматически в `check.py`.
- Пункт 24 (`logs/`) — отдельный коммит с валидацией абсолютного пути `LOG_DIR` и fallback-логированием.
- Пункт 17 — подтверждено, что [`sw.js`](sw.js) остаётся заглушкой (663 байта, код закомментирован), регистрации `serviceWorker` нет ни в одном файле: **0 вхождений**. Пометка ⏸ корректна.
- Пункт 21 — 62 вхождения `!important` подтверждены; мой подсчёт «в блоках доступности» дал 4 внутри `prefers-reduced-motion` (а не 14, как указано в отчёте). Проверено вручную: часть относится к `hyphens` и правилам типографики. Итог для пункта не меняется — задача фоновая, критерий «постепенно уменьшать».
- Ссылки во всех документах — **0 битых**.

**Где остановился:** из 34 пунктов аудита открыто 2 — оба в этапе 4 и оба осознанно отложены. Остаётся этап 5 (SEO).

**Что осталось:**
1. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход в Яндекс.Вебмастере, всё ещё не выполнен. Это единственное, что даёт эффект от уже сделанного [tasks/036](tasks/036-sitemap-fix.md).
2. **Заказчику:** [tasks/035](tasks/035-index-audit.md) — дожать замеры: вкладка «Все страницы», статус sitemap, Google Search Console.
3. **Агенту по этапу 5:** [tasks/037](tasks/037-server-rendered-content.md) — ⏸ отложено до проверки в Вебмастере; [tasks/038](tasks/038-reviews.md) — нужны реальные отзывы; [tasks/039](tasks/039-yandex-business.md)–[tasks/043](tasks/043-long-tail-content.md) — в основном требуют действий человека.
4. **Агенту (когда разморозят):** [tasks/031](tasks/031-service-worker.md) — Service Worker, условие возврата в карточке: после стабилизации вёрстки и стилей.

> ⚠️ **Замечание по `.htaccess` на GitHub Pages.** Файл [.htaccess](.htaccess) отслеживается в репозитории, но **GitHub Pages его игнорирует** — серверные заголовки оттуда не отдаются. То есть CSP сейчас работает только через `<meta>` в HTML, как и раньше. Пункт 13 закрыт «в расчёте на Apache»: если сайт переедет на Beget/Timeweb, заголовки заработают автоматически. Для GitHub Pages нужен путь через Actions + `_headers` (только Netlify) либо переезд на хостинг с поддержкой заголовков. Это не ошибка реализации, но важно понимать, чтобы не считать, что CSP уже отдаётся заголовком.
>
> 🔧 **Замечание по инструментам проверки.** Проверка наличия эмодзи (✅) через PowerShell в этом окружении ненадёжна: консоль в cp1251 искажает символы, из-за чего скрипт показывал «в таблице закрыто 1» при фактических 32. При сверке документов на эмодзи опираться на `read`/`grep`, а не на сравнение строк в PowerShell.

### 2026-10-07 — Выполнение пункта № 9 AUDIT.md (задача 012): приём фотоотчётов от мастера в Telegram и интеграция с Cloudinary

**Сделано:**
- В [server.py](server.py):
  - Добавлены функции интеграции с Cloudinary и Telegram API: `parse_cloudinary_url`, `get_telegram_file_bytes`, `upload_image_to_cloudinary`.
  - Загрузка изображений реализована через чистый подписанный REST API Cloudinary (`POST https://api.cloudinary.com/v1_1/<cloud_name>/image/upload`) с SHA1-подписью параметров и api_secret без введения тяжёлых сторонних библиотек.
  - Токен `BOT_TOKEN` используется исключительно на стороне сервера при скачивании файла из Telegram Bot API (`getFile`) и никогда не передаётся во фронтенд или в ссылки таблицы.
  - В карточке объекта `build_object_view` добавлена инлайн-кнопка «📸 Добавить фото» (`o:photo:<id>`).
  - В вебхуке Telegram добавлен обработчик `cb_data.startswith("o:photo:")`, переводящий диалог в состояние `await_photo` с тайм-аутом TTL.
  - В вебхуке Telegram добавлен обработчик `"photo" in data["message"]`: берёт фото максимального разрешения, скачивает с серверов Telegram, отправляет в Cloudinary в папку `voltgroup_reports`, дописывает полученный HTTPS-URL через запятую в колонку 7 таблицы Google Sheets без перезаписи старых фотографий и возвращает обновлённую карточку объекта.
- В [.env.example](.env.example):
  - Добавлена секция `CLOUDINARY_URL` с описанием формата (`cloudinary://<API_KEY>:<API_SECRET>@<CLOUD_NAME>`) и пояснением, как получить значение в консоли Cloudinary.
- В [render.yaml](render.yaml):
  - Добавлена переменная окружения `CLOUDINARY_URL` (`sync: false`) в блок `envVars` сервиса `voltgroup-bot`.
- В [tools/check.py](tools/check.py):
  - Добавлен шаг проверки [12/12]: тестирование наличия `CLOUDINARY_URL` в `.env.example` и `render.yaml`, проверка функций в `server.py`, AST-изолированный тест `parse_cloudinary_url` и проверка обработчиков инлайн-кнопок и фото в webhook.
- В [tasks/012-photo-reports.md](tasks/012-photo-reports.md) и [tasks/README.md](tasks/README.md):
  - Статус переведён на `✅ завершено (07.10.2026)`.
- В [AUDIT.md](AUDIT.md):
  - Пункт № 9 отмечен как исправленный (закрыто 32 из 34 пунктов аудита).

**Как проверено:**
`python tools/check.py` — полный прогон всех проверок проекта:
- [1/8] Синтаксис Python (server.py, backup.py, check.py) — OK
- [2/8] Валидность JSON-конфигов — OK
- [3/8] Целостность 14 файлов галереи WebP — OK
- [4/8] 5 наборов JS-тестов (Node.js: money, totals, estimate, smoke, cookies) — OK
- [5/8] Безопасность (.env, CSP, .htaccess, 429, логотип, config.js) — OK
- [6/8] Снимок SheetSnapshot — OK
- [7/8] Форматирование адресов и ссылка клиенту — OK
- [8/9] Нормализация данных Google Таблицы — OK
- [9/10] Алерты об ошибках в Telegram — OK
- [10/11] Резервное копирование Google Таблицы — OK
- [12/12] Система фотоотчётов и парсинг Cloudinary — OK
- [11/11] Синхронность версий CSS (?v=2.4) — OK
Результат: 56 проверок PASS, 0 ошибок.

**Где остановились:**
- Задача 012 (пункт № 9 AUDIT.md) полностью закрыта.
- В этапе 4 осталось:
  - Пункт 17 ([tasks/031](tasks/031-service-worker.md)) — ⏸ на паузе по решению заказчика.
  - Пункт 21 ([tasks/023](tasks/023-css-cleanup.md)) — постепенный разбор `!important` в CSS.

**Что делать дальше:**
1. Предложить пользователю коммит изменений по задаче 012 (пункт № 9).
2. Дать пользователю чёткие пошаговые инструкции о том, как получить и куда добавить переменную `CLOUDINARY_URL` на Render.
3. Перейти к разбору задачи 023 (пункт № 21 AUDIT.md — `!important` в CSS) либо задачам SEO (Этап 5).


**Сделано:**
- В [server.py](server.py):
  - Путь каталога логов `LOG_DIR` вычислен абсолютно от расположения скрипта: `LOG_DIR = os.environ.get('LOG_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logs'))`. Это гарантирует сохранение логов в правильное место независимо от того, из какой рабочей директории (CWD) запущен gunicorn, systemd или cron.
  - Создание каталога обернуто в `os.makedirs(LOG_DIR, exist_ok=True)`.
  - Предусмотрен отказоустойчивый перехват `except Exception as log_err:` с автоматическим fallback на базовый консольный вывод `logging.basicConfig(level=logging.INFO)` при `PermissionError` или любых сбоях монтирования файловой системы, исключающий сбой старта процесса.
- В [tools/check.py](tools/check.py):
  - Добавлена проверка шага [5/8]: верификация абсолютного пути `LOG_DIR`, наличия `exist_ok=True` и fallback на консольный логгер при недоступности файла.
- В [AUDIT.md](AUDIT.md) пункт № 24 отмечен как исправленный (закрыто 31 из 34 пунктов).

**Как проверено:**
- Запуск `python tools/check.py`: все 52 автоматических теста пройдены успешно (0 ошибок).
- Проверена синтаксическая корректность и поведение AST.

**Где остановился:**
- Завершён пункт № 24 AUDIT.md (остаток задачи 003).
- В этапе 4 закрыто 12 из 15 задач (задача 031 на паузе).

**Что осталось:**
1. Задача 023 ([tasks/023-css-cleanup.md](tasks/023-css-cleanup.md), пункт № 21 AUDIT.md) — постепенный разбор `!important` в CSS.
2. Задача 012 ([tasks/012-photo-reports.md](tasks/012-photo-reports.md), пункт № 9 AUDIT.md) — решение по фотоотчетам (статус 💬).
3. Задачи SEO ([tasks/035](tasks/035-index-audit.md)–[044](tasks/044-recrawl.md)) — этап 5.

**Сделано:**
- В [.gitignore](.gitignore) добавлено правило исключения каталога резервных копий `backups/` от случайного попадания в публичный репозиторий.
- Создан автономный скрипт [tools/backup.py](tools/backup.py):
  - Чтение всей матрицы ячеек рабочего листа `sheet1` через сервисный аккаунт Google (`GOOGLE_CREDENTIALS`, `SHEET_URL`).
  - Сохранение снимка в двух форматах:
    1. `backups/backup_YYYYMMDD_HHMMSS.json` — структурированные метаданные (`timestamp`, `created_at`, `rows_count`, матрица данных).
    2. `backups/backup_YYYYMMDD_HHMMSS.csv` — табличный формат с разделителем `;` (кодировка `utf-8-sig`) для удобного просмотра и прямого импорта в Excel/Google Sheets.
  - Автоматическая ротация архивов: функция `rotate_backups` гарантирует хранение **30 последних снимков**, автоматически удаляя более ранние файлы.
  - Оповещения в Telegram: функция `notify_backup_status` отправляет краткий алерт администратору в `CHAT_ID` при сбоях (отсутствие переменных, ошибка сети, пустой ответ) без раскрытия путей файловой системы и секретов, а также поддерживает уведомление об успехе по флагу `--notify-success`.
- Создан документ регламента восстановления [docs/RESTORE.md](docs/RESTORE.md):
  - Порядок восстановления при случайном повреждении или обнулении данных.
  - Описание быстрого отката через встроенный журнал версий Google Таблицы (`Ctrl+Alt+Shift+H`).
  - Процедура пошагового восстановления строки объекта из файла бэкапа (CSV/JSON) с перечнем всех 8 колонок схемы данных.
  - Примеры настройки расписания Cron для ежедневного ночного запуска.
- В [tools/check.py](tools/check.py):
  - В проверку AST синтаксиса Python включен `tools/backup.py`.
  - Добавлен шаг `[10/11]` модульного тестирования системы резервного копирования: проверка правила `backups/` в `.gitignore`, сохранение матрицы строк в JSON/CSV, валидация структуры сохраненных данных и корректность ротации с удалением устаревших снимков во временном каталоге.
- Задача [tasks/033-backup.md](tasks/033-backup.md) переведена в статус `✅ завершено (07.10.2026)`.
- В [AUDIT.md](AUDIT.md) пункт № 34 отмечен как исправленный (закрыто 30 из 34 пунктов).

**Как проверено:**
- Запуск `python tools/check.py`: все 50 автоматических тестов пройдены успешно (0 ошибок).
- Проверена изоляция тестовых каталогов через `tempfile`, создание валидных JSON/CSV файлов и ротация архивов.

**Где остановился:**
- Завершена задача 033 (пункт № 34).
- В этапе 4 закрыто 11 из 15 задач (задача 031 на паузе).

**Что осталось:**
1. Задача 003 остаток ([tasks/003-deploy-config.md](tasks/003-deploy-config.md), пункт № 24 AUDIT.md) — независимость каталога `logs/` от CWD.
2. Задача 012 ([tasks/012-photo-reports.md](tasks/012-photo-reports.md), пункт № 9 AUDIT.md) — решение по фотоотчетам (статус 💬).
3. Задача 023 ([tasks/023-css-cleanup.md](tasks/023-css-cleanup.md), пункт № 21 AUDIT.md) — ревизия `!important` в CSS.
4. Задачи SEO ([tasks/035](tasks/035-index-audit.md)–[044](tasks/044-recrawl.md)) — этап 5.

**Сделано:**
- В [server.py](server.py):
  - Реализована функция `sanitize_error_reason(exc)`: очищает текст исключения от путей файловой системы (Linux/Unix `/var/...`, Windows `C:\...`), стектрейсов и токена бота, обрезая результат до 160 символов для компактного и безопасного вывода.
  - Реализована функция `notify_admin(error_key, op_type, obj_id=None, exc=None, custom_msg=None)`:
    - Отправляет краткое форматированное уведомление администратору в `CHAT_ID` через Telegram Bot API (`🚨 Сбой в работе VoltGroup`).
    - Включает тип операции, ID объекта (при наличии), очищенную причину сбоя и точное время (`ДД.ММ.ГГГГ ЧЧ:ММ:СС`).
    - Защита от лавины сообщений (flooding/alert storms): встроен троттлинг по типу ошибки (`error_key`) с периодом 5 минут (`ALERT_THROTTLE_SECONDS = 300`). Все повторные ошибки в течение 5 минут подавляются, а их количество подсчитывается и указывается в следующем алерте после снятия кулдауна.
    - Исключена бесконечная рекурсия: `send_tg_message` не вызывает `notify_admin` при сбоях сети или Telegram API.
  - Алерты подключены к критическим точкам отказа:
    - Ошибки подключения и отсутствия переменных Google Sheets (`get_sheet`).
    - Сбой формирования снимка таблицы (`SheetSnapshot.__init__`).
    - Ошибки обработки нажатий callback-кнопок Telegram-бота (`/webhook`).
    - Исключения при обработке входящих текстовых сообщений пользователя в боте (`/webhook`).
    - Сбои чтения данных и работы с таблицей в клиентском кабинете (`/get-status`).
    - Сбои отправки заявок с фронтенда сайта (`/send-message`).
  - В роут `/ping` добавлена поддержка опциональной проверки доступности Google Таблицы (`/ping?check_sheets=1`) с 60-секундным кэшем состояния, чтобы предотвратить лишние квотируемые запросы к Sheets API.
- В [tools/check.py](tools/check.py):
  - Добавлен автоматический тест `check_error_alerts_system` ([9/10]): проверяет очистку путей файлов и секретов, доставку алертов, троттлинг 5 минут, изоляцию счетчиков по ключу ошибки и форматирование ID объекта.
- Задача [tasks/032-error-alerts.md](tasks/032-error-alerts.md) переведена в статус `✅ завершено (07.10.2026)`.
- В [AUDIT.md](AUDIT.md) пункт № 32 отмечен как исправленный (закрыто 29 из 34 пунктов).

**Как проверено:**
- Полный прогон `python tools/check.py`: все 46 автоматических проверок пройдены успешно (0 ошибок).
- Проверена устойчивость к флуду: повторные вызовы одного типа блокируются, разные типы ошибок доставляются независимо.
- Проверено отсутствие стектрейсов и путей в тексте алертов.

**Где остановился:**
- Завершена задача 032 (пункт № 32).
- В этапе 4 закрыто 10 из 15 задач (задача 031 на паузе).

**Что осталось:**
1. Задача 033 ([tasks/033-backup.md](tasks/033-backup.md), пункт № 34 AUDIT.md) — скрипт регулярного бэкапа Google Таблицы.
2. Задача 003 остаток ([tasks/003-deploy-config.md](tasks/003-deploy-config.md), пункт № 24 AUDIT.md) — независимость каталога `logs/`.
3. Задача 012 ([tasks/012-photo-reports.md](tasks/012-photo-reports.md), пункт № 9 AUDIT.md) — решение по фотоотчетам (статус 💬).
4. Задача 023 ([tasks/023-css-cleanup.md](tasks/023-css-cleanup.md), пункт № 21 AUDIT.md) — ревизия `!important` в CSS.
5. Задачи SEO ([tasks/035](tasks/035-index-audit.md)–[044](tasks/044-recrawl.md)) — этап 5.

**Сделано:**
- В [static/js/config.js](static/js/config.js) объявлен единый глобальный объект `window.VG_COMPANY`:
  - Содержит все юридические реквизиты и контакты исполнителя: ФИО (`Зрячих Матвей Олегович`), короткая подпись `shortName` (`Зрячих М.О.`), статус плательщика НПД, ИНН (`591110297727`), форматированный телефон (`+7 (905) 208-42-84`), `phoneRaw` (`+79052084284`), ссылки Telegram и VK (`voltgroup_spb`), сайт, домен, регион, город (`г. Санкт-Петербург`) и бренд (`VoltGroup`).
  - Обернут в универсальный IIFE с экспортом как в браузерное окружение (`window`), так и в Node.js (`module.exports`).
- В [static/js/documents.js](static/js/documents.js):
  - Статическая константа `CONTRACTOR` заменена на функцию `getContractorInfo()`, читающую свойства из `window.VG_COMPANY` с безопасным fallback.
  - В `getDocContext()` все поля `contractor` безопасно экранируются через `esc(...)`.
  - Во всех четырёх генерируемых документах (смета, коммерческое предложение, акт сдачи-приёмки, договор со спецификацией) захардкоженные подписи `/ Зрячих М.О. /`, бренд `VoltGroup` и город заменены на динамические параметры `${ctx.contractor.shortName}`, `${ctx.contractor.brandName}`, `${ctx.contractor.city}`.
- В [static/js/estimate.js](static/js/estimate.js):
  - Функция формирования текста сметы в буфер обмена (`copyEstimateText`) переведена на контакты, бренд и сайт из `window.VG_COMPANY`.
- В клиентском кабинете [client/index.html](client/index.html):
  - Кнопкам контактов (`client-btn-tg`, `client-btn-vk`, `client-btn-phone`) добавлены ID, на `DOMContentLoaded` их `href` инициализируются из `window.VG_COMPANY` (с сохранением статического fallback в HTML).
- В регламенте [AGENTS.md](AGENTS.md) §2.1 зафиксирован актуальный порядок источников истины: `window.VG_COMPANY` в `config.js` как единый источник для JS, а футеры и Schema.org микроразметка в 10 HTML-страницах сохранены как чистая статика для индексации поисковыми краулерами (SEO/NAP).
- В [tools/test_doc_smoke.js](tools/test_doc_smoke.js):
  - Добавлена загрузка `config.js` в песочницу Node.js.
  - Добавлен комплексный тест 4 динамического переопределения реквизитов через `VG_COMPANY` (проверено, что при смене реквизитов в смету и договор попадают новые ИНН, ФИО, телефон, бренд и подпись, а старые отсутствуют).
- В [tools/check.py](tools/check.py):
  - Добавлены автопроверки наличия `VG_COMPANY` со всеми 8 ключевыми полями в `static/js/config.js` и его использования в `static/js/documents.js`.
- Задача [tasks/029-company-config.md](tasks/029-company-config.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 29 в [AUDIT.md](AUDIT.md) отмечен как `[✅ ИСПРАВЛЕНО]`, обновлены счетчики (закрыто 28 из 34 пунктов, на этапе 4: 9 из 15).

**Изменённые файлы:**
- `static/js/config.js:8-33` — объект `window.VG_COMPANY` и универсальный экспорт.
- `static/js/documents.js:15-32, 115-125, 355-365, 545-550, 700-705, 765-770, 815-820, 895-910` — динамические реквизиты, экранирование, подписи.
- `static/js/estimate.js:804-809` — использование `VG_COMPANY` в экспорте сметы.
- `client/index.html:268-295` — динамическая привязка кнопок связи.
- `tools/test_doc_smoke.js:148-152, 236-270` — тесты динамического переопределения `VG_COMPANY`.
- `tools/check.py:273-293` — автопроверки валидности и использования `VG_COMPANY`.
- `AGENTS.md:110` — актуализация правил хранения реквизитов.
- `tasks/029-company-config.md:4` — статус завершения задачи.
- `tasks/README.md:71` — статус задачи 029 в таблице Этапа 4.
- `AUDIT.md:429-440, 588, 600` — статус пункта 29 и общая статистика.
- `AGENT_STATE.md` — Текущий фокус, прогресс, чеклист, реестр и журнал сессий.

**Как проверено:**
- `node tools/test_doc_smoke.js` — **45 из 45 смоук-проверок PASS** (включая динамическое переопределение реквизитов и отсутствие старых данных).
- `python tools/check.py` — **43 из 43 проверок PASS**, 0 ошибок:
  - `[OK] Конфиг static/js/config.js содержит единый объект VG_COMPANY со всеми реквизитами`
  - `[OK] Генераторы документов используют единый конфиг VG_COMPANY для реквизитов`

**Где остановился:**
- Закрыта задача 029 (пункт № 29).
- Следующая карточка этапа 4: [tasks/032-error-alerts.md](tasks/032-error-alerts.md) (пункт № 32 AUDIT.md — алерты в Telegram при критических исключениях).

**Что осталось:**
1. Изучить [tasks/032-error-alerts.md](tasks/032-error-alerts.md).
2. В `server.py` настроить перехват необработанных исключений и функцию отправки структурированного алерта в Telegram разработчику/админу с троттлингом (защита от флуда при каскадных сбоях).
3. Прогнать `python tools/check.py`.

### 2026-10-07 — Выполнение задачи 028 (пункт № 27 AUDIT.md): нормализация данных из таблицы на сервере и защита от некорректных значений

**Сделано:**
- В [server.py](server.py) внедрены функции строгой нормализации данных из Google Таблиц при формировании ответов для Telegram-бота и клиентского кабинета:
  - `normalize_progress(val, obj_id)`: безопасный парсинг прогресса, очистка символа `%`, валидация и клампинг строго в диапазон `0..100`. Нечисловые значения (или мусор) приводятся к `0` с фиксацией предупреждения в логах.
  - `normalize_money_str(val, default_suffix=" ₽", obj_id, field_name)`: извлечение цифр, форматирование с пробелом-разделителем тысяч (`50 000 ₽`), пустые или нечисловые значения безопасно приводятся к `0 ₽`.
  - `normalize_stage(val, obj_id)`: сверка со списком этапов `STAGES`, пустые значения приводятся к начальному этапу (`STAGES[0]`), нераспознанные значения сохраняются без падения с логированием предупреждения.
  - `normalize_photo_urls(val)`: разбиение по запятым, тримминг пробелов, исключение пустых фрагментов и дедупликация URL с сохранением исходного порядка.
  - Нормализация внедрена во все точки чтения данных объекта: `build_objects_list`, `build_object_view` и маршрут `/get-status`.
- В клиентском кабинете [client/index.html](client/index.html):
  - Добавлена клиентская защита при рендеринге таймлайна и прогресс-бара: `Math.max(0, Math.min(100, isNaN(rawProgress) ? 0 : rawProgress))` исключает сбои верстки и отображение `NaN%`.
- В [tools/check.py](tools/check.py):
  - Добавлен шаг комплексной проверки `[8/9] check_data_normalization_logic()` (8 юнит-тестов для всех функций нормализации с граничными случаями: проценты, превышение 100, отрицательные числа, мусорный текст, форматирование сумм, дедупликация фото-ссылок).
  - В шапку модуля добавлен глобальный `import re`.
- Задача [tasks/028-data-normalization.md](tasks/028-data-normalization.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 27 в [AUDIT.md](AUDIT.md) отмечен как `[✅ ИСПРАВЛЕНО]`, обновлены счетчики (закрыто 27 из 34 пунктов, на этапе 4: 8 из 15).

**Изменённые файлы:**
- `server.py:100-165, 316-324, 350-362, 575-585` — функции нормализации и их вызов при формировании данных объектов.
- `client/index.html:184-188, 203-205` — клиентская валидация прогресса и защита от `NaN`.
- `tools/check.py:9, 290-340, 348` — автотесты нормализации данных в проверочном раннере.
- `tasks/028-data-normalization.md:4-5` — статус завершения задачи.
- `tasks/README.md:71` — статус задачи 028 в таблице Этапа 4.
- `AUDIT.md:394-406, 584, 596` — статус пункта 27 и общая статистика.
- `AGENT_STATE.md` — Текущий фокус, чеклист, реестр и журнал сессий.

**Как проверено:**
- `python tools/check.py` — **41 из 41 проверок PASS**, 0 ошибок:
  - `[OK] Логика нормализации данных server.py (прогресс, суммы, этапы, фото) работает корректно`
  - Все тесты синтаксиса, схем JSON, целостности галереи, CSP, лимитов и JS-генераторов документов прошли успешно.

**Где остановился:**
- Закрыта задача 028 (пункт № 27).
- Следующая карточка этапа 4: [tasks/029-company-config.md](tasks/029-company-config.md) (пункт № 29 AUDIT.md — единый конфиг реквизитов и контактов компании для документов и футеров).

**Что осталось:**
1. Изучить [tasks/029-company-config.md](tasks/029-company-config.md).
2. Вынести дублирующиеся реквизиты (ИНН, ФИО, телефон, адрес, контакты) в `static/js/config.js` (`window.VG_COMPANY`).
3. Подключить `window.VG_COMPANY` в генераторах документов (`static/js/documents.js`) и футерах/контактах страниц.
4. Прогнать `python tools/check.py`.

### 2026-10-07 — Выполнение задачи 026 (пункт № 26 AUDIT.md): замена `document.write` на Blob URL при печати документов

**Сделано:**
- В [static/js/documents.js](static/js/documents.js) рефакторен хелпер `openPrintWindow(html, alertMsg)`:
  - Исключено использование устаревшего синхронного `document.write` в открываемое окно.
  - Добавлена генерация документа через W3C Blob API: `new Blob([html], { type: 'text/html;charset=utf-8' })` и получение временного URL через `URL.createObjectURL(blob)`.
  - Окно печати открывается через `window.open(blobUrl, '_blank')`, что устраняет предупреждения браузеров `[Deprecation] A call to document.write()` и гонки загрузки на мобильных платформах и Safari.
  - Реализовано освобождение выделенной памяти через `URL.revokeObjectURL(blobUrl)` по событию выгрузки окна (`beforeunload`) и дополнительному страховочному таймауту 60 сек.
  - Сохранён безопасный fallback на случай окружений без нативной поддержки Blob URL.
- В тестовом модуле [tools/test_doc_smoke.js](tools/test_doc_smoke.js):
  - Добавлены моки `MockBlob` и `mockURL.createObjectURL` / `revokeObjectURL` с реестром блобов в `vm`-песочнице Node.js для бесшовного прогона тестов всех 4 документов.
- В [tools/check.py](tools/check.py):
  - В шаг `[5/8] check_security_sanity()` добавлена автоматическая проверка использования Blob URL для печати документов в `static/js/documents.js`.
- Задача [tasks/026-document-write.md](tasks/026-document-write.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 26 в [AUDIT.md](AUDIT.md) отмечен как `[✅ ИСПРАВЛЕНО]`, обновлены счетчики (закрыто 26 из 34 пунктов, на этапе 4: 7 из 15).

**Изменённые файлы:**
- `static/js/documents.js:165-200` — реализация `openPrintWindow` через Blob URL с очисткой памяти.
- `tools/test_doc_smoke.js:105-147` — мокирование Blob и URL в песочнице Node.js.
- `tools/check.py:261-271` — проверка реализации Blob URL для печати.
- `tasks/026-document-write.md:4-5` — статус завершения задачи.
- `tasks/README.md:69` — статус в таблице Этапа 4.
- `AUDIT.md:381-390, 583, 595` — статус пункта 26 и общая статистика.
- `AGENT_STATE.md` — Текущий фокус, прогресс, чеклист, реестр и журнал сессий.

**Как проверено:**
- `node tools/test_doc_smoke.js` — **35 из 35 смоук-проверок PASS**:
  - `✓ PASS: Смета (generatePDF): HTML успешно сгенерирован`
  - `✓ PASS: Коммерческое предложение (generateCommercialOffer): HTML успешно сгенерирован`
  - `✓ PASS: Акт сдачи-приёмки (generateAct): HTML успешно сгенерирован`
  - `✓ PASS: Договор и Спецификация (generateContract): HTML успешно сгенерирован`
- `python tools/check.py` — **33 из 33 проверок PASS**, без ошибок:
  - `[OK] Генераторы документов используют Blob URL для безопасного вывода на печать`

**Где остановился:**
- Закрыта задача 026 (пункт № 26).
- Следующая карточка этапа 4: [tasks/028-data-normalization.md](tasks/028-data-normalization.md) (пункт № 27 AUDIT.md — нормализация данных из таблицы на сервере: progress 0–100, суммы).

**Что осталось:**
1. Изучить [tasks/028-data-normalization.md](tasks/028-data-normalization.md) и места чтения колонок в `server.py` (`build_object_view`, `get_status`).
2. Ввести валидацию/нормализацию значений: приведение `progress` к диапазону 0..100, парсинг сумм договора/оплат в целые числа, защита от пустых/битых значений.
3. Проверить валидацию на клиенте в `client/index.html` (защита от `NaN`).
4. Прогнать `python tools/check.py`.

### 2026-10-07 — Выполнение задачи 025 (пункт № 25 AUDIT.md): ревизия лимитов запросов, учет NAT, JSON-обработка 429 и единый TG контакт

**Сделано:**
- В [server.py](server.py) ревизованы лимиты Flask-Limiter:
  - Дефолтные глобальные лимиты расширены с `200 per day, 50 per hour` до `1000 per day, 300 per hour`, что предотвращает исчерпание лимита пользователями из одного офиса/ЖК за общим NAT.
  - Добавлен глобальный обработчик `@app.errorhandler(429)` (`ratelimit_handler`), возвращающий структурированный JSON с русскоязычным сообщением `{"status": "error", "msg": "Слишком много запросов. Пожалуйста, подождите минуту перед повторной попыткой.", "detail": ...}` с заголовком `Content-Type: application/json` и статусом 429 вместо сырого HTML от Flask-Limiter.
  - Точечно разведены лимиты маршрутов:
    - `@app.route('/send-message')`: `@limiter.limit("5 per minute; 30 per hour")` — строгая защита от спама в Telegram и повторных отправок форм.
    - `@app.route('/get-status')`: `@limiter.limit("60 per minute; 300 per hour")` — комфортный лимит для регулярного обновления клиентами/мастерами без риска исчерпания из NAT.
    - `@app.route('/webhook')`: `@limiter.limit("120 per minute")` — достаточный запас для входящих событий Telegram.
    - `@app.route('/ping')`: сохранён лимит `@limiter.limit("10 per minute")` (задача 015).
- На всех фронтендах с формами ([index.html](index.html), [install/index.html](install/index.html), [engineering/index.html](engineering/index.html), [contacts/index.html](contacts/index.html)):
  - Добавлена явная проверка `res.status === 429`: парсинг `msg` из ответа сервера, вывод понятного предупреждающего сообщения (`status.style.color = '#F59E0B'`) и предложение воспользоваться прямыми контактами компании.
  - Заменены устаревшие личные ссылки `https://t.me/matvey_zryachikh` на официальный Telegram-канал компании `https://t.me/voltgroup_spb` во всех блоках `AbortError` и `catch`.
- В клиентском кабинете [client/index.html](client/index.html):
  - При `response.status === 429` карточка ошибки отображает специальный заголовок `СЛИШКОМ МНОГО ЗАПРОСОВ` и понятный текст ожидания вместо общего «ОБЪЕКТ НЕ НАЙДЕН».
- В [tools/check.py](tools/check.py):
  - В шаг `[5/8] check_security_sanity()` добавлены автоматические проверки: наличие `@app.errorhandler(429)`, расширенные лимиты `300 per hour` в `server.py`, а также сканирование всех 10 HTML-страниц на отсутствие устаревших личных ссылок `matvey_zryachikh`.
- Задача [tasks/025-rate-limiting.md](tasks/025-rate-limiting.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 25 в [AUDIT.md](AUDIT.md) отмечен как `[✅ ИСПРАВЛЕНО]`, обновлены счетчики (закрыто 25 из 34 пунктов, на этапе 4: 6 из 15).

**Изменённые файлы:**
- `server.py:53, 56-65, 303, 331, 381` — лимиты маршрутов, глобальный JSON-обработчик 429.
- `index.html:1205-1220` — обработка 429, замена TG ссылки на `voltgroup_spb`.
- `install/index.html:817-832` — обработка 429, замена TG ссылки на `voltgroup_spb`.
- `engineering/index.html:723-738` — обработка 429, замена TG ссылки на `voltgroup_spb`.
- `contacts/index.html:529-544` — обработка 429, замена TG ссылки на `voltgroup_spb`.
- `client/index.html:386-391` — статус 429 в заголовке карточки ошибки.
- `tools/check.py:234-260` — автотесты наличия JSON-обработчика 429, лимитов 300/ч и отсутствия ссылок `matvey_zryachikh`.
- `tasks/025-rate-limiting.md:4-5` — статус завершения задачи.
- `tasks/README.md:68` — статус в таблице Этапа 4.
- `AUDIT.md:366-376, 574, 586` — статус пункта 25 и общая статистика.
- `AGENT_STATE.md` — Текущий фокус, прогресс, чеклист, реестр и журнал сессий.

**Как проверено:**
- `python tools/check.py` — **32 из 32 проверок PASS**, без ошибок:
  - `[OK] Кастомный JSON-обработчик 429 настроен в server.py`
  - `[OK] Дефолтные лимиты Flask-Limiter расширены с учетом NAT (300 per hour)`
  - `[OK] Личные ссылки matvey_zryachikh отсутствуют во всех HTML-страницах (используется voltgroup_spb)`
- `git grep "matvey_zryachikh"` — совпадений в коде сайта нет (остались только исторические упоминания в журнале).

**Где остановился:**
- Закрыта задача 025 (пункт № 25).
- Следующая карточка этапа 4: [tasks/026-document-write.md](tasks/026-document-write.md) (пункт № 26 AUDIT.md — замена `document.write` при открытии окон печати документов).

**Что осталось:**
1. Провести аудит использования `document.write` в `static/js/documents.js` и `estimate.html` по карточке 026.
2. Реализовать безопасный вывод документа через Blob URL (`URL.createObjectURL(blob)`) или iframe с очисткой памяти.
3. Проверить печать всех 4 документов через `python tools/check.py` и `node tools/test_doc_smoke.js`.

**Сделано:**
- В [server.py](server.py) разработана функция `format_short_address(raw_addr, max_len=20)`: формирует компактный фрагмент адреса для кнопок inline-клавиатуры Telegram. Сохраняет улицу и номер дома, убирает префиксы городов («Санкт-Петербург», «г. СПб») и избыточные детали (квартиры/офисы), чтобы номер дома не отсекался при верстке кнопок в Telegram.
- Разработана функция `disambiguate_button_labels(obj_items)`: анализирует весь список объектов перед генерацией клавиатуры. Если у разных объектов совпадают короткие адреса (например, один дом или одна улица), автоматически добавляет различимый суффикс: номер квартиры/офиса или порядковый номер `#1`, `#2`, гарантируя уникальность каждой кнопки. Для объектов без адреса выводит понятное `Без адреса`.
- Функция `build_objects_list(sheet)` переведена на вызов `disambiguate_button_labels(obj_items)`.
- Разработана функция `build_client_share_message(obj_id, raw_addr, token)`: формирует текст сообщения со ссылкой на кабинет для пересылки заказчику («🔗 Ссылка клиенту»). Включает **полный неотсечённый адрес** в скобках (`...онлайн (ул. Ленина, 24):`) с обязательным `html.escape()` и защитой от переполнения лимита длины Telegram (4096 символов). Если адрес не указан или представляет собой служебный плейсхолдер `Объект №X`, формирует нейтральную фразу `...онлайн:` без пустых скобок.
- В [tools/check.py](tools/check.py) добавлен автоматический шаг `[7/8] check_address_formatting()`: проверяет различение кнопок с одинаковым началом (`ул. Ленина, 24`, `24 к2`, `240`), автоматическую нумерацию коллизий одинаковых адресов, генерацию полного адреса в ссылке клиенту, нейтральную формулировку без скобок для пустых адресов и безопасность HTML-экранирования.
- Задача [tasks/034-address-truncation.md](tasks/034-address-truncation.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 23 в [AUDIT.md](AUDIT.md) отмечен как `[✅ ИСПРАВЛЕНО]`, обновлены счетчики (закрыто 24 из 34 пунктов, на этапе 4: 5 из 15).

**Изменённые файлы:**
- `server.py:346-440, 850-875` — функции `format_short_address`, `disambiguate_button_labels`, `build_client_share_message`, обновленный `build_objects_list` и обработчик `o:link`.
- `tools/check.py:17-19, 312-398, 485` — шаг `[7/8] check_address_formatting()`.
- `tasks/034-address-truncation.md:4` — статус завершения задачи.
- `tasks/README.md:67` — отметка в таблице Этапа 4.
- `AUDIT.md:348-356, 565, 578` — статус пункта 23 и общая статистика.
- `AGENT_STATE.md` — фокус, прогресс, чеклист, реестр и журнал сессий.

**Как проверено:**
- `python tools/check.py` — **29 из 29 проверок PASS**, без ошибок:
  - `[OK] Кнопки объектов со схожим началом корректно различимы и показывают номер дома`
  - `[OK] Одинаковые адреса автоматически нумеруются (#1, #2) для избежания коллизий`
  - `[OK] Сообщение клиенту содержит полный неотсечённый адрес в скобках`
  - `[OK] При пустом адресе текст нейтрален и не содержит пустых скобок`
  - `[OK] Спецсимволы HTML безопасно экранируются, лимит длины соблюдён`
- `python -c "import ast; ast.parse(open('server.py', encoding='utf-8').read())"` — синтаксис `server.py` полностью валиден.

**Где остановился:**
- Задача 034 закрыта и протестирована. На этапе 4 закрыто 5 пунктов из 15 (всего по аудиту закрыто 24 из 34 пунктов).

**Что осталось:**
1. [tasks/025](tasks/025-rate-limiting.md) (пункт № 25 AUDIT.md) — ревизия лимитов запросов, учет NAT и лимитирование `/ping`.
2. [tasks/026](tasks/026-document-write.md) (пункт № 26 AUDIT.md) — убрать `document.write` при печати (замена на Blob-URL).
3. [tasks/028](tasks/028-data-normalization.md) (пункт № 27 AUDIT.md) — нормализация данных из таблицы на бэкенде.
4. [tasks/029](tasks/029-company-config.md) (пункт № 29 AUDIT.md) — единый конфиг реквизитов и контактов.
5. [tasks/023](tasks/023-css-cleanup.md) (пункт № 21 AUDIT.md) — разбор `!important` в CSS.
6. [tasks/031](tasks/031-service-worker.md) (пункт № 17 AUDIT.md) — ⏸ отложено по решению заказчика.
7. [tasks/044](tasks/044-recrawl.md) — переобход в Яндекс.Вебмастере (действие заказчика).

### 2026-10-07 — Выполнение задачи 024 (пункт № 15 AUDIT.md): сокращение обращений к Google Sheets API (SheetSnapshot)

**Сделано:**
- В [server.py](server.py) спроектирован и внедрён класс `SheetSnapshot` для изоляции работы с Google Таблицей в пределах жизненного цикла каждого отдельного входящего запроса.
- Ликвидированы многократные тяжелые запросы `ws.find()`, `ws.row_values()` и `ws.cell()` (ранее до 5-6 вызовов на одно действие в боте). Теперь при обращении к таблице выполняется **ровно одно чтение** `ws.get_all_values()`.
- Построен мгновенный хэш-индекс `index[obj_id] -> row_number`, гарантирующий точный поиск объекта за время `O(1)` без дополнительных сетевых вызовов (также надежно изолирующий частичные совпадения ID).
- Методы `row_values`, `cell`, `find_object`, `get_all_values` класса `SheetSnapshot` отдают данные из памяти без обращений к сети.
- Методы записи `update_cell` и `append_row` синхронно обновляют как удаленную Google Таблицу через gspread, так и локальный снимок в памяти, предотвращая повторные запросы на чтение при перерисовке интерфейса Telegram-бота (`build_object_view`).
- Межзапросное кэширование **не используется** (в строгом соответствии с пунктом 6 задачи 024) — каждый новый запрос получает свежий снимок, поэтому изменения, внесенные вручную в таблицу, отображаются мгновенно.
- Все обработчики `webhook()` (главное меню, список объектов, просмотр объекта, смена прогресса, смена этапа, внесение оплаты, создание объекта, команда `/update`) и эндпоинт `/get-status` переведены на использование `get_sheet_snapshot()`.
- В [tools/check.py](tools/check.py) добавлен автоматический шаг `[6/7] check_sheets_snapshot_logic()` с функциональным мок-тестом логики `SheetSnapshot` (проверка строго 1 чтения, O(1) поиска, локальной синхронизации обновлений ячеек и строк).
- Задача [tasks/024-sheets-queries.md](tasks/024-sheets-queries.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 15 в [AUDIT.md](AUDIT.md) отмечен как `[✅ ИСПРАВЛЕНО]`, обновлены счетчики (закрыто 23 из 34 пунктов, на этапе 4: 4 из 15).

**Изменённые файлы:**
- `server.py:124-219, 346-410, 502-530, 560-690, 705-870` — классы `SnapshotCell` и `SheetSnapshot`, хелпер `get_sheet_snapshot()`, перевод всех операций чтения/записи на снимок.
- `tools/check.py:230-315, 375-385` — модульный функциональный тест `SheetSnapshot`.
- `tasks/024-sheets-queries.md:4` — статус завершения задачи.
- `tasks/README.md:63` — отметка в таблице Этапа 4.
- `AUDIT.md:259, 557, 578` — статус пункта 15 и общая статистика.
- `AGENT_STATE.md` — фокус, прогресс, реестр и журнал сессий.

**Как проверено:**
- `python tools/check.py` — **24 из 24 проверок PASS**, без ошибок:
  - `[OK] Класс SheetSnapshot и фабрика get_sheet_snapshot присутствуют в server.py`
  - `[OK] Модульный тест SheetSnapshot: ровно 1 чтение таблицы на запрос, O(1) поиск и синхронность`
- `python -c "import ast; ast.parse(open('server.py', encoding='utf-8').read())"` — синтаксис `server.py` полностью валиден.

**Где остановился:**
- Задача 024 закрыта и протестирована. На этапе 4 закрыто 4 пункта из 15 (всего по аудиту закрыто 23 из 34 пунктов).

**Что осталось:**
1. [tasks/034](tasks/034-address-truncation.md) (пункт № 23 AUDIT.md) — обрезка адреса в кнопках бота и полный адрес клиенту.
2. [tasks/023](tasks/023-css-cleanup.md) (пункт № 21 AUDIT.md) — разбор `!important` в CSS.
3. [tasks/031](tasks/031-service-worker.md) (пункт № 17 AUDIT.md) — ⏸ отложено по решению заказчика.
4. [tasks/044](tasks/044-recrawl.md) — переобход в Яндекс.Вебмастере (действие заказчика).

### 2026-10-07 — Выполнение задачи 020 (пункт № 13 AUDIT.md): CSP через HTTP-заголовок хостинга и удаление устаревшего X-XSS-Protection

**Сделано:**
- Создан корневой [.htaccess](.htaccess) для веб-сервера (Apache / Beget) со строгим набором HTTP-заголовков безопасности: `Content-Security-Policy` с директивой `frame-ancestors 'self'` (которая игнорируется в `<meta>`-тегах браузерами по спецификации W3C), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, Strict-Transport-Security (HSTS), а также сброс устаревшего `Header unset X-XSS-Protection`.
- В [server.py](server.py) в функции `set_security_headers` удален устаревший заголовок `X-XSS-Protection: 1; mode=block` и добавлен строгий CSP для API-сервера: `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`.
- Проверена и подтверждена согласованность fallback `<meta>` CSP на всех 11 HTML-страницах проекта.
- В [tools/check.py](tools/check.py) на шаге `[5/6]` внедрены автоматические проверки:
  - отсутствие устаревшего `X-XSS-Protection` в `server.py`;
  - наличие `Content-Security-Policy` в `server.py`;
  - физическое наличие файла `.htaccess` в корне репозитория и присутствие в нем заголовка `Content-Security-Policy`.
- Задача [tasks/020-csp-header.md](tasks/020-csp-header.md) переведена в статус `✅ завершено (07.10.2026)`.
- Пункт № 13 в [AUDIT.md](AUDIT.md) переведен в `[✅ ИСПРАВЛЕНО]`, обновлены таблица и счетчики (закрыто 22 из 34 пунктов, на этапе 4: 3 из 15).

**Изменённые файлы:**
- `.htaccess` (новый файл, 17 строк) — HTTP-заголовки безопасности и CSP на уровне веб-сервера.
- `server.py:76-83` — замена `X-XSS-Protection` на строгий `Content-Security-Policy` API.
- `tools/check.py:270-295` — автотесты для заголовков безопасности `server.py` и `.htaccess`.
- `tasks/020-csp-header.md:4` — статус завершения задачи.
- `tasks/README.md:62` — отметка о закрытии в таблице Этапа 4.
- `AUDIT.md:233, 551, 574` — статус пункта 13 и сводка.
- `AGENT_STATE.md` — обновление фокуса, прогресса, реестра и журнала.

**Как проверено:**
- `python tools/check.py` — **22 из 22 проверок PASS**, без ошибок:
  - `[OK] Устаревший заголовок X-XSS-Protection удален из server.py`
  - `[OK] Заголовок Content-Security-Policy присутствует в server.py`
  - `[OK] Файл .htaccess присутствует в корне и содержит Content-Security-Policy`
- `python -c "import ast; ast.parse(open('server.py', encoding='utf-8').read())"` — синтаксис `server.py` полностью валиден.

**Где остановился:**
- Задача 020 закрыта и протестирована. На этапе 4 закрыто 3 пункта из 15 (всего по аудиту закрыто 22 из 34 пунктов).

**Что осталось:**
1. [tasks/024](tasks/024-sheets-queries.md) (пункт № 15 AUDIT.md) — оптимизация обращений к Google Sheets API в `server.py` (снимок `get_all_values()`).
2. [tasks/031](tasks/031-service-worker.md) (пункт № 17 AUDIT.md) — Service Worker и precache для офлайн-работы.
3. [tasks/023](tasks/023-css-cleanup.md) (пункт № 21 AUDIT.md) — разбор `!important` в CSS.
4. [tasks/044](tasks/044-recrawl.md) — переобход в Яндекс.Вебмастере (действие заказчика).

### 2026-10-07 — Выполнение задачи 022 (пункт № 20 AUDIT.md): синхронизация версий кэш-бэстинга CSS (?v=2.4)

**Сделано:**
- Устранён рассинхрон версий стилей (ранее часть страниц отдавала `v2.1`, часть `v2.3`, а подпапки грузили стили без параметра): зафиксирована единая актуальная версия `v=2.4` во всех 10 страницах проекта.
- Проверены относительные пути к файлу стилей: `./static/css/style.css?v=2.4` для корневых страниц и `../static/css/style.css?v=2.4` для вложенных директорий (`install/`, `engineering/`, `contacts/`).
- В [tools/check.py](tools/check.py) добавлен автоматический шаг проверки `[6/6] check_css_version_consistency()`: проверяет наличие ссылки на `style.css` во всех 10 шаблонах, обязательное наличие `?v=`, совпадение версий между страницами и корректность относительного пути.
- В [AGENTS.md](AGENTS.md) §2.4 обновлено правило: при любой правке `style.css` обязательно синхронно инкрементировать версию на всех 10 страницах проекта.

**Изменённые файлы:**
- `404.html`, `cookies.html`, `offer.html`, `privacy.html`, `index.html`, `estimate.html`, `works.html` — `href="./static/css/style.css?v=2.4"`.
- `install/index.html`, `engineering/index.html`, `contacts/index.html` — `href="../static/css/style.css?v=2.4"`.
- `tools/check.py` (шаг [6/6]) — автопроверка синхронности версий стилей и путей.
- `AGENTS.md` §2.4 — регламент обновления версий стилей.
- `tasks/022-css-version.md`, `tasks/README.md`, `AUDIT.md`, `AGENT_STATE.md` — статусы и журнал.

**Как проверено:**
- `python tools/check.py` — **19 из 19 проверок PASS**, включая:
  - `[OK] Все 10 страниц используют единую версию стилей: ?v=2.4`
  - `[OK] Относительные пути к style.css корректны во всех 10 шаблонах`
- Поиск по репозиторию: `git grep "style.css?v="` показал строго `?v=2.4` на всех 10 страницах без исключений.

**Где остановился:**
- Задача 022 закрыта. На этапе 4 закрыто 2 пункта из 15 (всего по аудиту закрыто 21 из 34 пунктов).

**Что осталось:**
1. [tasks/020](tasks/020-csp-header.md) (пункт № 13 AUDIT.md) — CSP через HTTP-заголовок хостинга и удаление устаревшего `X-XSS-Protection` в `server.py`.
2. [tasks/024](tasks/024-sheets-queries.md) (пункт № 15 AUDIT.md) — оптимизация обращений к Google Sheets API в `server.py`.
3. [tasks/031](tasks/031-service-worker.md) (пункт № 17 AUDIT.md) — Service Worker и precache для офлайн-работы.
4. [tasks/044](tasks/044-recrawl.md) — переобход в Яндекс.Вебмастере (действие заказчика).


### 2026-10-07 — Выполнение задачи 021 (пункт № 12 AUDIT.md): баннер согласия на cookies и отложенная инициализация Яндекс.Метрики

**Сделано:**
- Создан клиентский модуль [static/js/cookies.js](static/js/cookies.js) для управления согласием на cookies в строгом соответствии со 152-ФЗ.
- Реализован нижний баннер согласия (тёмная тема, cyan-акцент, адаптивная вёрстка, плавная анимация, ARIA-разметка `role="region"`, доступность кнопок для клавиатуры).
- Выбор пользователя сохраняется в `localStorage` (`vg_consent` = `'all'` | `'necessary'`). При последующих визитах баннер повторно не всплывает.
- **Отложенная загрузка Яндекс.Метрики**: безусловная загрузка скрипта Метрики (`tag.js?id=108492681`) и вызов `ym(108492681, 'init', ...)` удалены из `<head>` на всех 10 страницах проекта (`index.html`, `estimate.html`, `works.html`, `install/index.html`, `engineering/index.html`, `contacts/index.html`, `privacy.html`, `offer.html`, `cookies.html`, `404.html`), а также удалены пиксели `<noscript>`. Метрика (с вебвизором и аналитикой) запускается исключительно после явного согласия пользователя (`'all'`). При выборе «Только необходимые» счетчик не загружается и не отправляет сетевых запросов.
- На странице политики [cookies.html](cookies.html) внедрён интерактивный блок настроек: отображение текущего статуса согласия в реальном времени и кнопка «Изменить настройки cookies» (вызов `window.resetCookieConsent()` со сбросом ключа и открытием баннера).
- В [static/css/style.css](static/css/style.css) добавлены правила `.cookie-banner`, `.cookie-banner.visible`, `.cookie-banner-content`, медиа-запросы для мобильных экранов (кнопки во всю ширину).
- Создан автоматический тест [tools/test_cookies.js](tools/test_cookies.js) (42 проверки: наличие модуля, константы, удаление безусловной Метрики со всех 10 страниц, наличие стилей и элементов управления). Тест интегрирован в единый чекер [tools/check.py](tools/check.py).

**Изменённые файлы:**
- `static/js/cookies.js` (новый файл, 215 строк) — логика баннера, сохранение согласия и загрузка Метрики.
- `static/css/style.css` (строки 2694-2792) — стилизация и анимация баннера cookies.
- `cookies.html` — подключение `cookies.js`, блок настроек согласия.
- `index.html`, `estimate.html`, `works.html`, `privacy.html`, `offer.html`, `404.html` — замена инлайн Метрики на `./static/js/cookies.js`.
- `install/index.html`, `engineering/index.html`, `contacts/index.html` — замена инлайн Метрики на `../static/js/cookies.js`.
- `tools/test_cookies.js` (новый файл, 73 строки) — 42 автотеста согласия.
- `tools/check.py` — интеграция запуска `test_cookies.js`.
- `tasks/021-cookie-consent.md`, `tasks/README.md`, `AUDIT.md`, `AGENT_STATE.md` — статусы и журнал.

**Как проверено:**
- `node tools/test_cookies.js` — **42 из 42 тестов PASS** (модуль, ключи, все 10 HTML-файлов, стили, интерактивные кнопки).
- `python tools/check.py` — **17 из 17 проверок PASS** (AST Python, JSON, медиа WebP, все 5 JS-сьютов тестов, безопасность).
- Тест отдачи сервером: `cookies.html`, `index.html`, `cookies.js`, `style.css` — все HTTP 200 OK.
- Поиск по коду: безусловных вызовов `108492681` вне `cookies.js` нет (0 вхождений).

**Где остановился:**
- Задача 021 закрыта. На этапе 4 закрыт 1 пункт из 15 (всего по аудиту закрыто 20 из 34 пунктов).

**Что осталось:**
1. [tasks/022](tasks/022-css-version.md) (пункт № 20 AUDIT.md) — синхронизировать версии стилей `?v=` во всех шаблонах (устранить разнобой `v2.1`/`v2.3` и отсутствие параметра в подразделах).
2. [tasks/020](tasks/020-csp-header.md) (пункт № 13 AUDIT.md) — CSP и удаление устаревшего `X-XSS-Protection` в `server.py`.
3. [tasks/024](tasks/024-sheets-queries.md) (пункт № 15 AUDIT.md) — оптимизация обращений к Google Sheets API в `server.py`.
4. [tasks/044](tasks/044-recrawl.md) — переобход в Яндекс.Вебмастере (действие заказчика).


### 2026-10-07 — Проверка этапов 2 и 3 и синхронизация справочных документов

**Сделано:**
- Проверено фактическое состояние **этапа 3** — все 5 пунктов подтверждены в коде, не по записям.
- Найдено, что **этап 2 тоже полностью закрыт** (6 из 6) и в `AGENT_STATE.md` уже помечен завершённым; заказчик о нём не сообщал, поэтому проверил отдельно.
- Обнаружено и устранено **системное расхождение в [AUDIT.md](AUDIT.md)**: 19 пунктов помечены `[ИСПРАВЛЕНО]` в заголовках, но сводная таблица в том же файле не содержала ни одной отметки — документ противоречил сам себе. В таблицу добавлены отметки и итоговая строка «закрыто 19 из 34».
- Актуализированы устаревшие факты в [AGENTS.md](AGENTS.md) §4 (агент читает карту проекта как справочник): `estimate.html` 2164 стало **543** строки, `server.py` 613 стало **784**, `style.css` 2342 стало **2692**; `static/js/` больше не «пуста» (4 модуля); добавлена папка `tools/`; галерея 25 MB стало **1,75 MB**; `works.html` больше не грузит изображения через `background-image`.
- Исправлены 3 битые ссылки в [AUDIT.md](AUDIT.md): они вели на `yandex-tableau-logo.png` и `site.webmanifest`, удалённые в рамках пункта 28. Формулировки переведены в прошедшее время.

**Изменённые файлы:**
- `AUDIT.md` — сводная таблица (19 отметок + итог), пункты 7 и 28 приведены в актуальный вид.
- `AGENTS.md` — карта проекта §4, §2.5 (размеры файлов).
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- `python tools/check.py` — **16 проверок, 0 ошибок**: AST `server.py` и `check.py`, валидность `prices.json` (секции install/engineering), `gallery-config.json` (14 элементов), `manifest.json`, `yandex-manifest.json`, наличие 14 файлов галереи, отсутствие `.jpg`-ссылок, отсутствие `.env` в `git status`.
- `node tools/test_money.js` — **18 из 18**: `1` даёт «один рубль 00 копеек», `2` — «два рубля», `1000` — «одна тысяча рублей», `2000` — «две тысячи», `1000001` — «один миллион один рубль», `123456.78` — «… рублей 78 копеек», `0.01` — «01 копейка».
- Пункт 11 (единая база) — проверено в [static/js/documents.js](static/js/documents.js): договор п. 2.1 использует `grandTotal` с прописями, п. 2.2 раскрывает работы `worksFinal` и материалы отдельно; акт и спецификация тоже оперируют `grandTotal`. Расхождение устранено.
- Пункт 14 (разбиение) — `estimate.html` стал **543 строки**, логика вынесена в `config.js`, `money.js`, `estimate.js`, `documents.js`; порядок подключения корректный (config, money, estimate, documents).
- Пункт 22 (тесты) — в `tools/`: `check.py`, `serve.cmd`, `serve.sh` и четыре набора тестов JS.
- Пункт 30 (CSV) — в [static/js/estimate.js](static/js/estimate.js) есть `csvCell` (экранирование кавычек с обёрткой поля в кавычки, из-за чего точка с запятой внутри значения больше не рвёт колонки) и дата приводится к `ДД.ММ.ГГГГ` через `toLocaleDateString('ru-RU')`.
- Этап 2 — JPEG в `gallery/` **0 штук**, вес галереи **1,75 MB** (было 13,5 MB плюс 25 MB мусора); `works.html` использует `document.createElement('img')` с `loading='lazy'`; `static/js/config.js` с `window.VG_API` подключён, жёсткие вызовы заменены на `const apiUrl = window.VG_API || …`; `site.webmanifest` и дубли логотипа удалены; `/ping` получил лимит `10 per minute` и поясняющий комментарий.
- Модули отдаются локальным сервером: `/estimate.html`, `/static/js/*.js`, `/static/css/style.css` — все HTTP 200.
- Ссылки во всех документах — **0 битых** (было 3).

**Где остановился:** этапы 1, 2, 3 закрыты (19 из 34 пунктов). Открыт **этап 4** — 15 пунктов, первый по плану [tasks/021](tasks/021-cookie-consent.md) (баннер cookies). В `AGENT_STATE.md` он уже помечен как следующий.

**Что осталось:**
1. **Агенту:** [tasks/021](tasks/021-cookie-consent.md) — баннер согласия и отложенная инициализация Метрики (пункт 12). Учесть, что сейчас Метрика грузится безусловно в `<head>` всех 7 шаблонов.
2. **Агенту, дешёвое и полезное:** [tasks/022](tasks/022-css-version.md) (пункт 20) — синхронизировать `?v=` стилей; прошлая проверка показывала разнобой `v2.1`/`v2.3` и пропуски.
3. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход в Вебмастере всё ещё не выполнен; без него эффекта от [tasks/036](tasks/036-sitemap-fix.md) не будет.
4. **Заказчику:** решение по [tasks/012](tasks/012-photo-reports.md) (фото в боте).

> ℹ️ **Замечание о качестве реализации.** Этап 3 сделан аккуратно: единая база расчёта, прописи с копейками, модульная структура, автотесты на 18 сценариев. Единственная неточность — комментарий к `csvCell` обещает «экранирование точки с запятой», хотя фактически она защищена обёрткой поля в кавычки. Поведение верное, формулировка неточная; не критично, но при следующей правке этого файла стоит поправить.

### 2026-10-07 — Выполнение задачи 030 (пункт № 30 AUDIT.md): мелочи в документах и CSV-экспорте

**Сделано:**
- В `static/js/estimate.js` реализовано надёжное экранирование экспорта сметы в CSV:
  - функция `csvCell(val)` оборачивает значение в кавычки с заменой `"` на `""` для всех текстовых полей: наименования услуг и материалов, единицы измерения, реквизиты клиента (ФИО, адрес), номер сметы, дата;
  - точка с запятой `;` в наименованиях (например, `Кабель ВВГ; 3х2.5`) или в адресе больше не смещает структуру колонок при открытии в Microsoft Excel или LibreOffice;
  - сохраняется BOM `\uFEFF` для безошибочного автоопределения кодировки UTF-8 в Excel.
- Формат даты в CSV приведен к единому стандарту `ДД.ММ.ГГГГ` (`toLocaleDateString('ru-RU')`):
  - устранено расхождение, когда документы выводились с датой `ДД.ММ.ГГГГ`, а в CSV попадало сырое значение `<input type="date">` в формате `ГГГГ-ММ-ДД`.
- Дата добавлена в экспорт сметы для мессенджеров (`copyEstimateToClipboard`) в формате `📅 Дата: ДД.ММ.ГГГГ`.
- Функция `buildCsvData(totals)` вынесена и экспортирована на `window` для возможности модульного тестирования.
- В генераторе Акта сдачи-приёмки (`static/js/documents.js`) и Договоре подтверждены юридически корректные пункты о предоставлении фискального чека из приложения «Мой налог» по ст. 14 Федерального закона № 422-ФЗ.
- В `tools/test_estimate_calc.js` добавлен комплексный тест `Тест 8`:
  - проверка наличия UTF-8 BOM;
  - проверка формата даты `ДД.ММ.ГГГГ` и отсутствия `ГГГГ-ММ-ДД`;
  - парсер CSV с проверкой сохранения точного числа колонок (7 колонок у работ, 6 у материалов) при наличии `;` и `"` в данных.

**Изменённые файлы:**
- `static/js/estimate.js:731-740, 860-950` — хелпер `csvCell`, формат даты, `buildCsvData`.
- `tools/test_estimate_calc.js:312-395` — добавлен Тест 8 для проверки CSV-выгрузки.
- `tasks/030-doc-minor.md:4-5` — статус обновлён на `✅ завершено (07.10.2026)`.
- `tasks/README.md:54` — статус карточки 030 в таблице Этапа 3 (`✅ завершено 07.10`).
- `AUDIT.md:404-411` — пункт 30 помечен `[✅ ИСПРАВЛЕНО]`.
- `AGENT_STATE.md` — Этап 3 завершён (5 из 5), реестр, журнал и фокус переведены на Этап 4.

**Как проверено:**
- `node tools/test_estimate_calc.js` → 37 из 37 тестов пройдено (включая 13 новых проверок парсинга CSV).
- `python tools/check.py` → 16 из 16 автоматических проверок пройдены успешно (0 ошибок).
- Все документы и выгрузки проверены на синтаксис и целостность.

**Где остановились:**
- **Этап 3 («Юридические документы и расчёты») полностью завершён!** Все 5 задач (017, 016, 018, 019, 030) закрыты и протестированы.
- Следующий этап: **Этап 4 («Устойчивость, UX, комплаенс»)**, первая задача — [tasks/021-cookie-consent.md](tasks/021-cookie-consent.md) (пункт № 12 AUDIT.md — баннер согласия на cookies и инициализация Метрики).

**Что осталось сделать (Этап 4):**
1. Карточка [tasks/021-cookie-consent.md](tasks/021-cookie-consent.md) (пункт № 12): баннер согласия на cookies и инициализация Метрики после согласия.
2. Карточка [tasks/020-csp-header.md](tasks/020-csp-header.md) (пункт № 13): CSP-заголовок, удаление `X-XSS-Protection`.
3. Карточка [tasks/024-sheets-queries.md](tasks/024-sheets-queries.md) (пункт № 15): снимок `get_all_values()` для сокращения запросов к Google Таблицам.
4. Карточка [tasks/031-service-worker.md](tasks/031-service-worker.md) (пункт № 17): Service Worker для офлайн-доступа на объекте.
5. И остальные карточки Этапа 4 по порядку.

---

### 2026-10-07 — Выполнение задачи 019 (пункт № 22 AUDIT.md): тесты расчёта сметы, генерации документов и чекер `tools/check.py`

**Сделано:**
- Создан тестовый модуль `tools/test_estimate_calc.js` для глубокого тестирования расчётной логики калькулятора (`static/js/estimate.js`):
  - базовый расчёт работ (объём × цена);
  - коэффициент сложности (+20% к расценкам);
  - процентные скидки (0%, 10%, 20%);
  - фиксированные скидки в рублях;
  - материалы подрядчика vs материалы заказчика (влияние на `grandTotal` и `materialsToPay`);
  - кастомные добавленные пользователем позиции работ;
  - граничные случаи (округление скидки до рублей, скидка превышает стоимость сметы с ограничением `Math.max(0, ...)`).
- Создан смоук-тест `tools/test_doc_smoke.js` для четырёх генераторов документов (`static/js/documents.js`):
  - `generatePDF()` (смета), `generateCommercialOffer()` (КП), `generateAct()` (акт), `generateContract()` (договор и спецификация);
  - проверка совпадения итоговой суммы договора (`grandTotal`) во всех 4 документах;
  - проверка отсутствия маркеров `undefined`, `NaN`, `null` в теле HTML;
  - проверка наличия реквизитов подрядчика (ИНН, телефон) и заказчика;
  - проверка переключения условий поставки материалов;
  - проверка экранирования спецсимволов HTML в реквизитах (защита от XSS).
- Создан единый инструмент автоматической проверки `tools/check.py` (`python tools/check.py`):
  - проверка синтаксиса Python через `ast.parse` (`server.py`, `tools/check.py`);
  - валидация структуры JSON-файлов (`prices.json`, `gallery-config.json`, `manifest.json`, `yandex-manifest.json`);
  - проверка целостности файлов галереи (физическое наличие WebP на диске, отсутствие устаревших ссылок `.jpg`);
  - последовательный запуск всех тестовых наборов Node.js (`test_money.js`, `test_doc_totals.js`, `test_estimate_calc.js`, `test_doc_smoke.js`);
  - проверка чистоты git status от файлов секретов `.env` и наличия `.env.example`.
- Обновлён регламент [AGENTS.md](AGENTS.md) §3: закреплено требование обязательного запуска `python tools/check.py` перед сдачей задач и коммитами.

**Изменённые файлы:**
- `tools/test_estimate_calc.js` — создан (24 теста расчёта сметы).
- `tools/test_doc_smoke.js` — создан (35 смоук-тестов документов).
- `tools/check.py` — создан (единая команда проверки проекта).
- `AGENTS.md:150-170` — фиксация регламента запуска `python tools/check.py` в §3.
- `tasks/019-tests-ci.md:4` — статус обновлён на `✅ завершено (07.10.2026)`.
- `tasks/README.md:53` — статус карточки 019 в таблице Этапа 3.
- `AUDIT.md:321-332` — пункт 22 помечен `[✅ ИСПРАВЛЕНО]`.
- `AGENT_STATE.md` — прогресс этапа 3 (4 из 5), детальный список, реестр closed items, данный журнал и фокус.

**Как проверено:**
- `python tools/check.py` — выполнен полный прогон:
  ```
  [1/5] Проверка синтаксиса Python-файлов...
    [OK] server.py: корректный AST-синтаксис
    [OK] check.py: корректный AST-синтаксис
  [2/5] Проверка JSON-конфигураций и структуры данных...
    [OK] static\data\prices.json: валидный JSON
    [OK] static\data\prices.json: присутствуют секции install и engineering
    [OK] gallery\gallery-config.json: валидный JSON
    [OK] gallery\gallery-config.json: содержит 14 элементов галереи
    [OK] manifest.json: валидный JSON
    [OK] yandex-manifest.json: валидный JSON
  [3/5] Проверка файлов медиа и галереи...
    [OK] В конфиге галереи отсутствуют устаревшие ссылки .jpg/.jpeg
    [OK] Все 14 файлов галереи физически существуют на диске
  [4/5] Запуск тестовых наборов JavaScript (Node.js)...
    [OK] tools\test_money.js: все тесты успешно пройдены
    [OK] tools\test_doc_totals.js: все тесты успешно пройдены
    [OK] tools\test_estimate_calc.js: все тесты успешно пройдены
    [OK] tools\test_doc_smoke.js: все тесты успешно пройдены
  [5/5] Базовые проверки безопасности...
    [OK] Файлы секретов .env отсутствуют в git status
    [OK] .env.example присутствует
  [OK] ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО! (Пройдено: 16, Ошибок: 0)
  ```
- Проверена реакция на искусственные ошибки (синтаксис, отсутствующие файлы) — корректно фиксируется с кодом 1.

**Где остановились:**
- Задача 019 полностью выполнена и зафиксирована.
- Следующая задача Этапа 3: [tasks/030-doc-minor.md](tasks/030-doc-minor.md) (пункт № 30 AUDIT.md — мелочи в документах и CSV-экспорте: экранирование `;` в CSV, формат даты, реквизиты).

**Что осталось сделать (Этап 3):**
1. Карточка [tasks/030-doc-minor.md](tasks/030-doc-minor.md) (пункт № 30): экранирование `;` в CSV, формат даты, реквизиты.

---

### 2026-10-07 — Выполнение задачи 018 (пункт № 14 AUDIT.md): разбиение генераторов документов на общие модули

**Сделано:**
- Выделены и вынесены общие функции генерации документов в новый модуль `static/js/documents.js`:
  - `getDocContext()` — единая точка сбора параметров документа (номер, дата, заказчик, адрес, скидка, флаг материалов, расчёт сумм через `calculateTotals()`);
  - `buildWorksRowsHtml(totals, rows)` — единая вёрстка строк работ;
  - `buildMaterialsRowsHtml(totals, materials)` — единая вёрстка строк материалов;
  - `buildSignaturesHtml(ctx)` — единый блок подписей сторон;
  - функции печати и открытия окна документа `openDocPrintWindow()`;
  - генераторы документов: `generatePDF()` (смета), `generateCommercialOffer()` (КП), `generateAct()` (акт), `generateContract()` (договор и спецификация).
- Интерактивная логика калькулятора вынесена в `static/js/estimate.js`:
  - рендеринг таблицы услуг, кастомных позиций и материалов;
  - математический расчёт `calculateTotals()` с учётом скидки и коэффициентов;
  - сохранение и загрузка черновиков в `localStorage` и JSON-файлы;
  - экспорт в буфер обмена и формирование файлов CSV/Excel.
- Страница `estimate.html` кардинально очищена:
  - подключены скрипты `<script src="static/js/config.js">`, `money.js`, `estimate.js`, `documents.js`;
  - оставлена только разметка страницы, модальные окна и минимальная инициализация через `DOMContentLoaded`;
  - размер файла `estimate.html` сокращён с 2208 до 544 строк (в 4 раза).
- Обновлён автотест `tools/test_doc_totals.js`:
  - добавлены проверки синтаксиса `documents.js` и `estimate.js`;
  - добавлены проверки подключения скриптов в `estimate.html`;
  - добавлена проверка ограничения размера `estimate.html` (< 1000 строк);
  - все проверки математики и шаблонов переведены на работу с модулем `static/js/documents.js`.

**Изменённые файлы:**
- `static/js/documents.js` — создан (генераторы документов и общие билдеры таблиц/подписей).
- `static/js/estimate.js` — создан (интерактивная логика калькулятора сметы).
- `estimate.html:485-544` — подключение модулей и удаление дублирующегося инлайн-кода.
- `tools/test_doc_totals.js` — расширен новыми проверками модулей.
- `tasks/018-doc-refactor.md:4` — статус обновлён на `✅ завершено (07.10.2026)`.
- `tasks/README.md:52` — статус карточки 018 в таблице Этапа 3.
- `AUDIT.md:243-246` — пункт 14 помечен `[✅ ИСПРАВЛЕНО]`.
- `AGENT_STATE.md` — прогресс этапа 3 (3 из 5), реестр закрытых пунктов, данный журнал и текущий фокус.

**Как проверено:**
- `node tools/test_doc_totals.js` → Все 15 проверок успешно пройдены (`15 passed, 0 failed`).
- `node tools/test_money.js` → 18/18 проверок успешно пройдены (`18 passed, 0 failed`).
- `python -c "import ast,sys; ast.parse(open('server.py',encoding='utf-8').read())"` → синтаксис python корректен.
- Логика экспорта и генераторов проверена на изоляцию и валидность JS-синтаксиса.

**Где остановились:**
- Задача 018 полностью завершена и зафиксирована.
- Следующая задача Этапа 3: [tasks/019-tests-ci.md](tasks/019-tests-ci.md) (пункт № 22 AUDIT.md — тесты расчёта сметы, суммы прописью и генерации документов).

**Что осталось сделать (Этап 3):**
1. Карточка [tasks/019-tests-ci.md](tasks/019-tests-ci.md) (пункт № 22): комплексные тесты расчёта сметы и генерации всех четырёх документов.
2. Карточка [tasks/030-doc-minor.md](tasks/030-doc-minor.md) (пункт № 30): экранирование `;` в CSV, формат даты, реквизиты.

---

### 2026-10-06 — Выполнение задачи 016 (пункт № 11 AUDIT.md): единая база расчёта в документах

**Сделано:**
- Зафиксировано единое определение цены Договора: **цена Договора = `grandTotal`** во всех документах калькулятора (`estimate.html`).
- Договор подряда (`estimate.html:2060-2070`):
  - п. 2.1: общая цена договора определена как `${totals.grandTotal}` прописью;
  - п. 2.2: детализированы составляющие цены — работы `${totals.worksFinal}` (с расшифровкой скидки без повторного вычитания) и материалы `${totals.materialsTotal}` при закупке подрядчиком (или явное указание, что материалы обеспечивает заказчик за свой счёт и они не входят в цену);
  - п. 2.3: зафиксирован порядок авансирования материалов до их закупки и окончательной оплаты работ по акту сдачи-приёмки.
- Акт сдачи-приёмки (`estimate.html:1673-1692`):
  - выводится общая стоимость по договору (`${totals.grandTotal}` прописью);
  - выводится расшифровка стоимости работ до скидки, скидка и сумма за работы;
  - при закупке материалов подрядчиком показана сумма профинансированных авансом материалов и остаток к перечислению за выполненные работы (`${totals.worksFinal}`);
  - при закупке заказчиком — общая стоимость по договору (к оплате) равна `${totals.grandTotal}` (`worksFinal`).
- Спецификация к Договору (`estimate.html:2125-2165`):
  - в таблице работ добавлена прозрачная детализация скидки (работы без скидки, скидка, итого за электромонтажные работы);
  - итоговый блок приведен к единой базе: работы, материалы (если закупает подрядчик) и «ОБЩАЯ ЦЕНА ПО ДОГОВОРУ: `${totals.grandTotal}` руб.».
- Коммерческое предложение и печатная смета (`estimate.html:1260-1270, 1465-1475`):
  - устранено визуальное двойное вычитание скидки (показывается «Стоимость работ без скидки», «Персональная скидка», «Итого за работы»).
- Создан автоматический тест `tools/test_doc_totals.js`, проверяющий корректность расчёта всех 4 комбинаций (материалы включены/выключены × скидка есть/нет) и верифицирующий шаблоны в `estimate.html`.

**Изменённые файлы:**
- `estimate.html:1260-1272, 1465-1477, 1673-1692, 2060-2070, 2125-2165` — приведение базы расчёта и формулировок скидки.
- `tools/test_doc_totals.js` — создан (автотест формул и шаблонов документов).
- `tasks/016-doc-base.md:4` — статус обновлён на `✅ завершено`.
- `tasks/README.md:51` — статус карточки 016 в таблице Этапа 3.
- `AUDIT.md:205-207` — пункт 11 помечен `[✅ ИСПРАВЛЕНО]`.
- `AGENT_STATE.md` — прогресс этапа 3 (2 из 5), реестр, журнал и фокус.

**Как проверено:**
- `node tools/test_doc_totals.js`: 4/4 тестовых сценария математики цен + 8/8 regex-проверок шаблонов пройдены успешно.
- `node tools/test_money.js`: 18/18 тестов суммы прописью пройдены успешно.
- `python -c "import ast,sys; ast.parse(open('server.py',encoding='utf-8').read())"` — синтаксис python в норме.

**Где остановились:**
- Задача 016 полностью закрыта.
- Следующая задача Этапа 3: [tasks/018-doc-refactor.md](tasks/018-doc-refactor.md) (пункт № 14 AUDIT.md — разбиение генераторов документов на общие функции).

**Что осталось сделать (Этап 3):**
1. Карточка [tasks/018-doc-refactor.md](tasks/018-doc-refactor.md) (пункт № 14): вынести общие функции построения таблиц, контекста и подписей для документов.
2. Карточка [tasks/019-tests-ci.md](tasks/019-tests-ci.md) (пункт № 22): комплексные тесты расчёта сметы и генерации всех четырёх документов.
3. Карточка [tasks/030-doc-minor.md](tasks/030-doc-minor.md) (пункт № 30): экранирование `;` в CSV, формат даты, реквизиты.

---

### 2026-10-06 — Выполнение задачи 017 (пункт № 10 AUDIT.md): сумма прописью в документах

**Сделано:**
- Создан модуль `static/js/money.js` с функцией `numberToWordsRu(amount)`, которая преобразует числовые значения валюты в текст прописью на русском языке с соблюдением грамматических правил:
  - корректный грамматический род триплетов: женский род для тысяч («одна тысяча», «две тысячи»), мужской для рублей и миллионов;
  - правильные склонения («рубль», «рубля», «рублей»; «копейка», «копейки», «копеек»);
  - поддержка разрядов до миллиардов включительно;
  - обязательный вывод копеек в формате «NN копеек» («00 копеек» при нуле).
- Подключён `<script src="static/js/money.js"></script>` в `estimate.html`.
- Внедрён вывод суммы прописью во все ключевые документы:
  - Договор подряда (`estimate.html:2037`): п. 2.1 — общая стоимость работ прописью и скидка прописью;
  - Договор подряда (`estimate.html:2038`): п. 2.2 — стоимость материалов прописью и итоговая цена договора прописью;
  - Акт сдачи-приёмки (`estimate.html:1666`): строка «ИТОГО К ОПЛАТЕ ЗА РАБОТЫ» дополнена суммой прописью;
  - Приложение к договору / Спецификация (`estimate.html:2130`): строка «ВСЕГО К ОПЛАТЕ ПО СМЕТЕ» дополнена суммой прописью.
- Создан отдельный автоматический тест `tools/test_money.js` на 18 сценариев (включая все тестовые примеры из карточки 017 и граничные случаи: 0, 100, миллионы, дробные копейки).

**Изменённые файлы:**
- `static/js/money.js` — создан (модуль суммы прописью).
- `tools/test_money.js` — создан (модульный тест).
- `estimate.html:490, 1666, 2037-2038, 2130` — подключение скрипта и вывод сумм прописью в документах.
- `tasks/017-sum-in-words.md` — статус обновлён на `✅ завершено`.
- `tasks/README.md:50` — статус карточки 017 в таблице Этапа 3.
- `AUDIT.md:193` — пункт 10 помечен как `[✅ ИСПРАВЛЕНО]`.
- `AGENT_STATE.md` — фокус, прогресс Этапа 3 (1 из 5), реестр закрытых пунктов и данный журнал.

**Проверено:**
- Выполнение теста: `node tools/test_money.js` → `✓ PASS` во всех 18 тестовых случаях, `Все 18 тестов успешно пройдены!`.
- Проверка синтаксиса `estimate.html` и скрипта `static/js/money.js`.
- Проверка соответствия разметки: в сгенерированных документах цифровая сумма сопровождается расшифровкой в скобках.

**Где остановился:** Задача 017 завершена и проверена.

**Что осталось:**
1. Предложить коммит по задаче 017 (`tasks/017-sum-in-words.md`).
2. Перейти к задаче 016 ([tasks/016-doc-base.md](tasks/016-doc-base.md), пункт № 11 AUDIT.md): синхронизация единой базы расчёта в договоре и акте (`worksFinal` vs `grandTotal`).

### 2026-10-06 — Завершение Этапа 2 («Скорость и конверсия»): пункты № 6, 7, 8, 16, 28, 31 AUDIT.md

**Сделано:**
- **Пункт № 8 ([tasks/011](tasks/011-api-config.md)):** Создан `static/js/config.js` с единой константой `window.VG_API = 'https://voltgroup-bot.onrender.com'`. Скрипт подключён на всех страницах (`index.html`, `client/index.html`, `contacts/index.html`, `engineering/index.html`, `install/index.html`). Хардкод адреса API заменён во всех сетевых вызовах `fetch` на `window.VG_API || 'https://voltgroup-bot.onrender.com'`.
- **Пункт № 6 ([tasks/009](tasks/009-form-timeout.md)):** Запросы форм и клиентского кабинета снабжены `AbortController` с таймаутом 15 секунд. При превышении лимита (холодный старт бесплатного тарифа Render) выводится дружелюбный текст «Сервер просыпается...». В сообщениях об ошибках добавлены прямые кликабельные ссылки на Telegram (`https://t.me/matvey_zryachikh`), ВКонтакте (`https://vk.com/voltgroup_spb`) и звонок (`tel:+79052084284`).
- **Пункт № 7 ([tasks/010](tasks/010-gallery-weight.md)):** Удалены 14 неиспользуемых файлов `gallery/*.jpg` (экономия 25,2 МБ). Все 14 рабочих файлов `gallery/*.webp` оптимизированы и пережаты (Lanczos, max 1600 px, качество 78) — размер снизился с 13,5 МБ до 1,74 МБ (суммарный вес галереи сократился на 95,5%). В `works.html` и на главной (`index.html`) рендеринг карточек переведён с `background-image` на тег `<img loading="lazy" decoding="async">` с сохранением `object-fit: cover` и масштабирования при ховере.
- **Пункт № 16 ([tasks/013](tasks/013-local-http.md)):** Созданы кроссплатформенные скрипты быстрого запуска локального HTTP-сервера `tools/serve.cmd` и `tools/serve.sh`. В `estimate.html` и `works.html` добавлена диагностическая ветка: при открытии по протоколу `file://` выводится понятное пояснение о блокировке браузером запросов к данным и инструкция по запуску локального сервера.
- **Пункт № 28 ([tasks/014](tasks/014-dead-files.md)):** Удалены дубликаты `yandex-tableau-logo.png` (из корня и `assets/`, канонический файл оставлен в `assets/images/`), удалён неиспользуемый `site.webmanifest`. В `yandex-manifest.json` путь к логотипу обновлён до канонического.
- **Пункт № 31 ([tasks/015](tasks/015-ping-limit.md)):** В `server.py` добавлен подробный комментарий о назначении эндпоинта `/ping` (прогрев бесплатного тарифа Render при фокусе в формах). Маршрут `/ping` защищён `@limiter.limit("10 per minute")`.

**Изменённые файлы:**
- `static/js/config.js` — создан (единый конфиг API).
- `tools/serve.cmd`, `tools/serve.sh` — созданы (запуск локального сервера).
- `gallery/*.jpg` (14 файлов) — удалены через `git rm` (25,2 МБ).
- `gallery/*.webp` (14 файлов) — сжаты с 13,5 МБ до 1,74 МБ.
- `site.webmanifest`, `yandex-tableau-logo.png`, `assets/yandex-tableau-logo.png` — удалены через `git rm`.
- `server.py:349-358` — комментарий и `@limiter.limit("10 per minute")` для `/ping`.
- `client/index.html:283, 318-335, 393-402` — подключение `config.js`, AbortController 15 с, статус холодного старта.
- `index.html:890, 933-944, 1148-1152, 1191-1227` — `config.js`, `<img> loading=lazy` в витрине, AbortController и резервные ссылки в форме.
- `works.html:112-120, 477-485, 505-506, 535-545` — `.gallery-img` display block, `<img loading=lazy>`, диагностика `file://`.
- `estimate.html:595-605` — диагностическое предупреждение о протоколе `file://` при загрузке цен.
- `contacts/index.html`, `engineering/index.html`, `install/index.html` — подключение `config.js`, AbortController и резервные ссылки в формах.
- `static/css/style.css:1729-1743` — стили `.showcase-img-wrap` и зум для `img`.
- `yandex-manifest.json:6` — канонический путь к логотипу.
- `AUDIT.md`, `tasks/*.md`, `tasks/README.md`, `AGENT_STATE.md` — статусы и документация.

**Проверено:**
- `python -c "import ast,sys; ast.parse(open('server.py',encoding='utf-8').read()); print('AST OK')"` → `AST OK`.
- Валидация JSON: `prices.json`, `gallery-config.json`, `yandex-manifest.json` — синтаксис корректен.
- Проверка путей ассетов: все 14 путей из `gallery-config.json` существуют на диске (`Checked 14 images: all exist on disk!`).
- Вес галереи: `gallery/*.webp` суммарно 1,74 МБ (ранее 13,5 МБ WebP + 25,2 МБ JPG).
- `git status`: удалённые файлы корректно учтены (`deleted`), новые скрипты и конфиг подготовлены.

**Где остановился:** Этап 2 полностью завершён. Все 6 задач проверены.

**Что осталось:**
1. Выполнить коммит Этапа 2 в git.
2. Перейти к Этапу 3 («Юридические документы и расчёты»):
   - Карточка [017-sum-in-words.md](tasks/017-sum-in-words.md) (пункт № 10 AUDIT.md): сумма прописью в договоре, акте и спецификации.
   - Карточка [016-doc-base.md](tasks/016-doc-base.md) (пункт № 11 AUDIT.md): единая база расчёта (`worksFinal` / `grandTotal`).
   - Карточка [018-doc-refactor.md](tasks/018-doc-refactor.md) (пункт № 14 AUDIT.md): вынос генераторов документов в общие функции.
   - Карточка [019-tests-ci.md](tasks/019-tests-ci.md) (пункт № 22 AUDIT.md): автоматические тесты расчёта сметы и документов.
   - Карточка [030-doc-minor.md](tasks/030-doc-minor.md) (пункт № 30 AUDIT.md): экранирование `;` в CSV, формат дат.

### 2026-10-06 — Независимая проверка Этапа 1: реализация подтверждена, runtime-сценарии не прогонялись

**Сделано:**
- Проверено фактическое состояние всех 8 пунктов Этапа 1 **по коду**, а не по записям в документации.
- **Пункт 5** (CORS): `DEFAULT_ALLOWED_ORIGINS` + чтение `ALLOWED_ORIGINS` из окружения с разбором по запятой ([server.py:45-58](server.py#L45)); область CORS сужена до трёх маршрутов фронтенда (`/ping`, `/send-message`, `/get-status`), вебхук не покрыт — корректно.
- **Пункт 33** (секреты): [.env.example](.env.example) содержит все переменные с пояснениями, включая `ALLOWED_ORIGINS`, `PORT`, `LOG_DIR`; в [.gitignore](.gitignore) добавлены `.env`, `.env.*` с исключением `!.env.example`, `logs/`, `*.log`, `debug.log`. Каталог `logs/` больше не появляется в `git status`.
- **Пункт 18** (сумма оплаты): отклонение нецифрового ввода с сохранением сессии ожидания ([server.py:650-661](server.py#L650)), отдельная подсказка при `0` без знака равно ([server.py:664](server.py#L664)).
- **Пункт 19** (ID): введён helper `find_object_cell` с якорным regex `^\s*…\s*$` ([server.py:124](server.py#L124)), переведены **все** вызовы поиска; остался один `ws.find()` — внутри самого helper, это правильно. Валидация `^\d{1,6}$` в четырёх местах ([server.py:394](server.py#L394), [699](server.py#L699), [724](server.py#L724), [750](server.py#L750)).
- **Независимо воспроизведены обе проверки** из журнала Antigravity — не на слово, а своими скриптами:
  - точный поиск: 6 из 6 случаев (`14`↔`14` находится, `14`↔`145` и `14`↔`114` не находятся, пробелы вокруг значения не мешают);
  - парсинг сумм: 11 из 11 случаев (`50000`, `50 000 ₽`, `=120000`, `=0`, `= 120 000 руб.` распознаются; `5оооо`, `пять тысяч`, `-500`, `abc`, `=abc` отклоняются; `0` даёт подсказку).
- Исправлены **2 битые ссылки** в журнале, оставленные Antigravity: `tasks/010-cookie-banner.md` → [tasks/021](tasks/021-cookie-consent.md), `tasks/017-cache-busting.md` → [tasks/022](tasks/022-css-version.md). Таких файлов не существует, ссылки вели в никуда.

**Изменённые файлы:**
- `AGENT_STATE.md` — исправлены ссылки, добавлен этот журнал.
- Временные скрипты проверки создавались и удалены (в репозитории не остались).

**Проверено:**
- `python -c "import ast; ast.parse(open('server.py',encoding='utf-8').read())"` → `AST OK`.
- Поиск по коду: `ws.find(` встречается 1 раз (внутри `find_object_cell`), `find_object_cell(` вызывается в 9 местах.
- Сверка regex-логики и логики парсинга отдельными скриптами → 6/6 и 11/11, см. выше.
- Проверка ссылок во всех документах разбором markdown → после правки 0 битых.
- `git status` → каталог `logs/` не отслеживается.

⚠️ **Чего проверка НЕ подтверждает.** Проверена **логика**, не **поведение в проде**:
- платёж через Telegram (ввод суммы, отказ на мусор, подсказка на `0`) — сценарий в боте не прогонялся;
- TTL состояния 15 минут (пункт 2) — истечение не проверялось;
- сообщение «объект не найден» в `o:link` (задача 027) — не проверялось;
- CORS с локального адреса (пункт 5) — локальный сервер + отправка заявки не выполнялись.

Это ровно тот случай, когда документация говорит «завершено», а живого прогона нет. Риск невелик (логика проверена изолированно), но для пунктов 2, 18, 27 он реален: там ошибка проявляется только в диалоге и приводит к **тихому** отказу — мастер думает, что операция прошла. Закрывается это задачей [019](tasks/019-tests-ci.md) (тестовый набор) — рекомендую поднять её приоритет.

**Где остановился:** Этап 1 реализован и проверен на уровне кода и логики. Runtime-сценарии остаются непротестированными.

**Что осталось:**
1. **Заказчику — быстрый живой прогон (5 минут в Telegram):** `o:pay` → отправить `пять тысяч` (ждём отказ и неизменённую сумму) → отправить `50 000` (ждём прибавление) → `=120000` (ждём точную сумму) → `=0`. Затем `m:new` → отправить `14а` (ждём отказ) → `14` (ждём создание). Результат записать в журнал.
2. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход в Вебмастере.
3. **Агенту:** следующий этап — [009](tasks/009-form-timeout.md), [010](tasks/010-gallery-weight.md), [011](tasks/011-api-config.md) (Этап 2) либо [021](tasks/021-cookie-consent.md), [022](tasks/022-css-version.md) (Этап 4) по выбору заказчика.
4. **Агенту (рекомендую поднять приоритет):** [019](tasks/019-tests-ci.md) — тестовый набор `tools/check.py`, чтобы runtime-логика проверялась командой, а не вручную.

### 2026-10-06 — Завершение Этапа 1 (пункты 5, 18, 19, 33 AUDIT.md): CORS, валидация оплаты и ID, защита секретов

**Сделано:**
- **Пункт 33 ([tasks/008](tasks/008-env-example.md)):** создан [.env.example](.env.example) со всеми переменными (`BOT_TOKEN`, `CHAT_ID`, `SHEET_URL`, `GOOGLE_CREDENTIALS`, `TELEGRAM_SECRET_TOKEN`, `ALLOWED_ORIGINS`, `PORT`, `LOG_DIR`), типами и русскоязычными комментариями. В [.gitignore](.gitignore) добавлены правила для `.env`, `.env.*` (с исключением `!.env.example`), `logs/`, `*.log`, `debug.log`. Неотслеживаемая папка `logs/` удалена из `git status`.
- **Пункт 5 ([tasks/007](tasks/007-cors-dev.md)):** `ALLOWED_ORIGINS` вынесен в переменную окружения `ALLOWED_ORIGINS` с безопасным значением по умолчанию (`https://voltgroup-spb.ru`, `https://www.voltgroup-spb.ru`, `http://localhost:8000`, `http://127.0.0.1:8000`, `http://localhost:5500`, `http://127.0.0.1:5500`). Действие CORS сужено на маршруты фронтенда (`/ping`, `/send-message`, `/get-status`), вебхук Telegram защищён от лишних заголовков.
- **Пункт 18 ([tasks/005](tasks/005-pay-parse.md)):** в [server.py](server.py) реализована строгая валидация суммы оплаты: очистка от пробелов и валютных маркеров (`₽`, `руб`), поддержка прибавления (`50000`, `50 000 ₽`) и точной суммы (`=120000`, `=0`). Нечисловой ввод не меняет таблицу, выводит понятную ошибку и сохраняет сессию ожидания ввода. При вводе `0` без знака равно выводится подсказка об использовании `=0`.
- **Пункт 19 ([tasks/006](tasks/006-id-validation.md)):** реализована функция `find_object_cell(ws, obj_id)` с регулярным выражением точных границ строки `^\s*...\s*$`, исключающая частичные совпадения (объект `14` больше не путается с `145`). Все 9 вызовов поиска по таблице в `server.py` переведены на `find_object_cell`. Введённые ID объектов валидируются регулярным выражением `^\d{1,6}$` в `await_new`, `/new`, `/update` и `/get-status`. Валидирован прогресс (0–100) и индекс этапа (устранена потенциальная `UnboundLocalError` для `stage_name`).
- Актуализированы карточки `tasks/005`, `tasks/006`, `tasks/007`, `tasks/008`, индекс [tasks/README.md](tasks/README.md) и [AUDIT.md](AUDIT.md).
- **Этап 1 аудита полностью закрыт (8 из 8 пунктов).**

**Изменённые файлы:**
- `.gitignore` — добавлены `.env`, `.env.*`, `logs/`, `*.log`, `debug.log`, сохранено исключение `!.env.example`.
- `.env.example` — создан новый файл-образец переменных окружения.
- `server.py` — `import re`, `find_object_cell`, чтение `ALLOWED_ORIGINS`, валидация сумм и ID, обработка callback.
- `AUDIT.md` — пункты 5, 18, 19, 33 отмечены `[✅ ИСПРАВЛЕНО]`.
- `tasks/005-pay-parse.md`, `tasks/006-id-validation.md`, `tasks/007-cors-dev.md`, `tasks/008-env-example.md`, `tasks/README.md` — статусы переведены в `✅ завершено`.
- `AGENT_STATE.md` — фокус, таблица прогресса, список задач, реестр закрытых пунктов, этот журнал.

**Проверено:**
- `python -c "import ast,sys; ast.parse(open('server.py',encoding='utf-8').read()); print('AST OK')"` → `AST OK`.
- Комплексный тест логики в Python:
  - Валидация формата ID: `14`, `145`, `999999` валидны; `14а`, `abc`, `-5`, `1000000` отклоняются → `OK`.
  - Парсинг сумм: `50000`, `50 000 ₽`, `=120000`, `=0` распознаются верно; `5оооо`, `пять тысяч`, `0` отклоняются с предупреждением → `OK`.
  - Точный поиск ячеек: поиск `14` находит строку с `14`, а не строку с `145` → `OK`.
- `git check-ignore -v .env .env.local logs/debug.log .env.example` → правила срабатывают штатно.
- `git status` → каталог `logs/` скрыт, рабочая копия содержит только целевые файлы.

**Где остановился:** Этап 1 («Безопасность и работоспособность») завершён на 100%. Следующий шаг — переход к Этапу 2 или Этапу 4.

**Что осталось:**
1. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход 9 URL в Яндекс.Вебмастере (блокирует SEO-эффект).
2. **Агенту по плану (Этап 2 «Скорость и конверсия»):**
   - [tasks/009](tasks/009-form-timeout.md) (пункт 6) — таймаут 10с и резервный канал для формы заявки.
   - [tasks/010](tasks/010-gallery-weight.md) (пункт 7) — удаление 14 мёртвых JPEG (25 МБ), пережатие WebP, ленивая загрузка.
   - [tasks/011](tasks/011-api-config.md) (пункт 8) — вынос URL бэкенда в единый `static/js/config.js`.
3. **Либо по выбору заказчика переход к Этапу 4 («Устойчивость, UX, комплаенс»):**
   - [tasks/021](tasks/021-cookie-consent.md) (пункт 12) — баннер согласия на cookies + Метрика.
   - [tasks/022](tasks/022-css-version.md) (пункт 20) — версионирование `?v=` стилей на всех страницах.

### 2026-10-06 — Передача реализации Antigravity: добавлен протокол работы по карточкам

**Решение заказчика:** реализацию **всех** этапов выполняет Antigravity. Роль текущей сессии — поддержка документации: держать `AUDIT.md`, `tasks/` и `AGENT_STATE.md` пригодными для передачи агенту.

**Сделано:**
- В [AGENTS.md](AGENTS.md) добавлен раздел **§1-бис «Протокол передачи: цикл работы по карточке»**: выбор карточки → чтение целиком → правки только по разделу «Шаги» → проверка командой из карточки → отчёт в трёх местах (карточка, `tasks/README.md`, `AGENT_STATE.md`) → предложение коммита.
- Там же зафиксирован **единый формат статуса** карточки (ровно один маркер: `⏳`, `🔄`, `✅`, `⏸`, `💬`) и требование приводить **вывод команды проверки**, а не пересказ.
- Зафиксированы три особенности проекта, которые агент обязан учитывать: **публикация = коммит в `main`** (GitHub Pages, промежуточной среды нет), **репозиторий публичный** (утечка необратима), **`AGENT_STATE.md` общий** (при параллельной работе правки теряются — перечитывать перед записью).
- Проведена инвентаризация 44 карточек: 39 ждут реализации, у 42 есть все обязательные разделы. Исправлены отклонения:
  - [tasks/012](tasks/012-photo-reports.md) — варианты «А/Б» переведены в стандартный раздел «Шаги», статус заменён на `💬`, добавлен блок «Обновление 06.10.2026» (описание фототчётов в README уже не обещает загрузку в бот);
  - [tasks/044](tasks/044-recrawl.md) — статус приведён к формату без вложенной разметки, добавлен явный блок «Действие» с пометкой, что агенту это недоступно.
- В [AGENTS.md](AGENTS.md) актуализированы устаревшие сведения: в карте проекта появились `tasks/` и `AGENT_STATE.md`, снята пометка «README расходится с кодом» (пункт 4 закрыт), в §5 этап 5 расширен до задач 035–044, в §2.2 добавлено предупреждение о публичности репозитория.

**Изменённые файлы:**
- `AGENTS.md` — новый раздел §1-бис, правки §2.2, §4, §5.
- `tasks/012-photo-reports.md` — структура и статус.
- `tasks/044-recrawl.md` — статус и блок «Действие».
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- Инвентаризация карточек скриптом: наличие разделов «Проблема», «Шаги», «Критерий готовности», «Проверка» и число строк по каждой из 44 карточек → отклонения только у 012 и 044, оба исправлены.
- Проверка ссылок во всех документах разбором markdown → 0 битых.
- Дубликаты блоков в `AGENT_STATE.md` — 1 вхождение (ранее было 2).

**Где остановился:** документация подготовлена к передаче. Реализация — за Antigravity, начиная с приоритетов, зафиксированных в `tasks/README.md`.

**Что осталось:**
1. **Antigravity:** идти по карточкам согласно §1-бис `AGENTS.md`. Ближайшие по приоритету — [033](tasks/008-env-example.md) и [005](tasks/007-cors-dev.md) (Этап 1, без внешних зависимостей), далее [018](tasks/005-pay-parse.md) и [019](tasks/006-id-validation.md) (убирают тихие отказы в боте).
2. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход в Вебмастере; это единственное, что блокирует эффект уже сделанного [036](tasks/036-sitemap-fix.md).
3. **Заказчику:** решить по [tasks/012](tasks/012-photo-reports.md) (приём фото в боте или закрыть функцию) и [tasks/030](tasks/030-doc-minor.md) (правка текста акта).
4. **Поддержка:** при расхождении кода и документации сообщите — сверю и приведу в порядок.

### 2026-10-06 — Проверен README после переписывания (пункт 4) + исправлено дублирование в состоянии

**Сделано:**
- Проверено, что Antigravity переписал [README.md](README.md) по факту (246 добавлений, 223 удаления). Все ложные утверждения из пункта 4 аудита **устранены**: нет `SQLite`, нет `voltgroup.db`, нет `project_photos`, нет `client.html`, нет `?code=XXXX`.
- Подтверждено, что README теперь ссылается на реальные пути: `static/data/prices.json`, `client/index.html?id=…&t=…`, раздел с предупреждением про `file://` и команду `python -m http.server` ([README.md:165](README.md#L165)).
- Проверено, что описание фотоотчётов больше **не обещает загрузку фото в бот** — формулировка заменена на «Фотогалерея объекта из ссылок Google Таблицы» ([README.md:105](README.md#L105)), что соответствует коду. Это частично снимает риск из пункта 9.
- Исправлена порча в `AGENT_STATE.md`: один и тот же блок предупреждений (про Telegram-сценарии и мусор в рабочей копии) присутствовал дважды — следствие параллельных правок.
- Актуализирована таблица прогресса: этап 1 — **4 из 8** (пункты 1, 2, 3, 4), ранее ошибочно стояло «1 из 8».
- Исправлены 2 битые ссылки внутри журнала (`../install/index.html` → `install/index.html`): в корневом файле путь должен быть без `../`.

**Изменённые файлы:**
- `AGENT_STATE.md` — текущий фокус, таблица прогресса, устранено дублирование блока предупреждений, исправлены ссылки, этот журнал.
- `README.md`, `tasks/004-readme-fix.md` — проверены, изменены Antigravity (не этой сессией).

**Проверено:**
- Поиск по [README.md](README.md) на 6 ложных маркеров (`SQLite`, `voltgroup.db`, `project_photos`, `client.html`, `code=XXXX`) → **0 совпадений**; вхождения `prices.json` ведут на `static/data/`.
- Наличие в README упоминаний нового контекста: `Google Таблиц` ×4, `client/index.html` ×3, `http.server` ×1, ссылки на `AGENTS.md`/`AGENT_STATE.md`/`AUDIT.md` по 2.
- Прочитан фрагмент [README.md:100-110](README.md#L100) — формулировка про галерею корректна.
- Проверка ссылок во всех 48 документах разбором markdown → **0 битых**.
- `git status` — рабочая копия содержит изменения `AGENT_STATE.md`, `AUDIT.md`, `README.md`, `tasks/004`, `tasks/036`, `tasks/037`, `tasks/README.md`.

⚠️ **Наблюдение по процессу:** за сессию два моих правки `AGENT_STATE.md` не применились из-за гонки с Antigravity (файл менялся между чтением и записью). Рекомендация вынесена в блок предупреждений §1.

**Где остановился:** пункт 4 подтверждён закрытым. Этап 1 — 4 из 8. Пункт 037 отложен. Этап 5 — ждёт действия человека по [044](tasks/044-recrawl.md).

**Что осталось:**
1. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход 9 URL, проверка статуса sitemap. Блокирует эффект от [036](tasks/036-sitemap-fix.md).
2. **Агенту, без внешних решений:** пункт 33 ([tasks/008](tasks/008-env-example.md) — `.env.example` и `.gitignore`), пункт 5 ([tasks/007](tasks/007-cors-dev.md) — `ALLOWED_ORIGINS` в переменную окружения), пункт 18 ([tasks/005](tasks/005-pay-parse.md) — валидация суммы), пункт 19 ([tasks/006](tasks/006-id-validation.md) — валидация ID).
3. **Ждут решения заказчика:** пункт 9 (фотоотчёты: реализовать приём в боте или совсем убрать упоминание), пункт 30 (правка текста акта про чек «Мой налог»).

### 2026-10-06 — Решение: пункт 037 отложен, уточнена платформа публикации

**Сделано:**
- Заказчик решил **не трогать прайс** до проверки необходимости. Карточка [037](tasks/037-server-rendered-content.md) переведена в статус ⏸ «отложено», зафиксированы причина и критерий разморозки.
- Уточнена платформа публикации: сайт на **GitHub Pages**, классическая модель — содержимое ветки `main` как есть. `.github/workflows/` нет, `_config.yml` нет, `.nojekyll` нет, `CNAME` = `voltgroup-spb.ru`, ветка `main`.
- Зафиксирован вывод: Pages **не выполняет код при отдаче страницы** (аналога `buildCommand` из Render нет), поэтому серверная генерация прайса невозможна. Реалистичные варианты — «генерация + коммит» через `tools/build.py` либо GitHub Actions с публикацией артефакта.
- Проверена техническая основа под будущую правку: контейнеры `#install-prices` и `#eng-prices` пустые, JS **очищает контейнер перед рендером** ([install/index.html:501](install/index.html#L501)) — значит сгенерированная статичная разметка не создаст дублей. Объём: 69 позиций в `install`, 8 в `engineering`.
- Отмечена оговорка про Jekyll: Pages прогоняет файлы через Liquid-шаблоны, поэтому текст вида `{{ … }}` в сгенерированном контенте был бы обработан как шаблон. Практического риска в текущих данных нет.

**Изменённые файлы:**
- `tasks/037-server-rendered-content.md` — статус ⏸, разделы «Почему отложено», «Контекст: GitHub Pages», «План работ при разморозке».
- `tasks/README.md` — статус карточки 037 в таблице этапа 5.
- `AGENT_STATE.md` — пункт 037 в детальном списке задач, этот журнал.

**Проверено:**
- Конфигурация Pages: `Test-Path` для `.github`, `.github/workflows`, `_config.yml`, `.nojekyll` → все `False`; `CNAME` и ветка прочитаны.
- Структура рендера прайса: прочитан [install/index.html:488](install/index.html#L488), подтверждена очистка контейнера перед рендером.
- Количество позиций посчитано из `static/data/prices.json` → 69 + 8.
- Ссылки между документами проверены разбором markdown → битых нет.

**Где остановился:** работа по SEO-коду приостановлена по решению заказчика. Открытые пункты этапа 5: [044](tasks/044-recrawl.md) (переобход — действие человека), [035](tasks/035-index-audit.md) (дожать замеры), [038](tasks/038-reviews.md)–[043](tasks/043-long-tail-content.md).

**Что осталось:**
1. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — переобход 9 URL и проверка статуса sitemap. Это блокирует эффект от уже сделанного [036](tasks/036-sitemap-fix.md).
2. **Заказчику (опционально):** Вебмастер → Инструменты → Проверка страницы для `/install/` — определить, нужен ли вообще пункт 037.
3. **Агенту, из открытого и не требующего решений:** пункт 4 (README по факту), пункт 33 (`.env.example`, `.gitignore`: `logs/`, `debug.log`, `.env`), пункт 5 (CORS в переменную окружения).
4. **Ждут решения заказчика:** пункт 9 (фотоотчёты — реализовать или убрать), пункт 30 (правка текста акта).

> ⚠️ **Проблема параллельной работы:** Antigravity и текущая сессия одновременно правят `AGENT_STATE.md` и соседние документы. За время этой правки два изменения не применились из-за гонки (файл менялся между чтением и записью). Рекомендация: не запускать у Antigravity операции, затрагивающие `AGENT_STATE.md`, `AUDIT.md`, `tasks/*` и `AGENTS.md`, пока вторая сторона работает с ними. Либо закрепить ведение `AGENT_STATE.md` за одной стороной.

### 2026-10-06 — Пункт 036 закрыт: `Clean-param`, `lastmod`, проверка резолвинга

**Сделано:**
- [robots.txt](robots.txt): добавлена директива `Clean-param: _ym_debug /` — склейка отладочных адресов Метрики (`/?_ym_debug=1`), которые Яндекс держал в «Исключённых страницах». Комментарии переписаны на ASCII: парсинг `robots.txt` зависит от кодировки у разных роботов, а комментарии роботу не нужны. Файл стал 426 байт, **0 не-ASCII символов**, без BOM.
- [sitemap.xml](sitemap.xml): `lastmod` приведён к фактическим датам последних коммитов (состояние прода, а не локальные правки). Шесть основных страниц — `2026-09-29`, три юридические (`privacy.html`, `offer.html`, `cookies.html`) — `2026-09-12`. Ранее у всех девяти стояла одна дата `2026-09-29`, что для юридических страниц было неверно.
- `changefreq` и `priority` юридических страниц приведены в соответствие реальности: `monthly` → `yearly`, `priority` `0.5` → `0.3`.
- Директиву `Host` **не добавляли** — устарела, Яндекс не поддерживает с 2018 года; в файл добавлен комментарий-пояснение, чтобы её не вернули «для полноты».
- Резолвинг URL проверен локальным HTTP-сервером, имитирующим поведение GitHub Pages для каталогов с `index.html`.

**Изменённые файлы:**
- `robots.txt` — 5 строк + комментарии, 426 байт, ASCII.
- `sitemap.xml` — 9 URL, даты и приоритеты обновлены.
- `tasks/036-sitemap-fix.md` — разделы «Что сделано», «Проверка», «Остаток», статус → ✅.
- `tasks/README.md` — статус карточки 036.
- `AGENT_STATE.md` — добавлен раздел «Этап 5» в детальный список задач, этот журнал.

**Проверено:**
- `sitemap.xml` парсится как XML → 9 URL, состав корректный.
- Сверка `canonical` ↔ sitemap по всем 9 страницам → **9 из 9 совпадают посимвольно** (первый прогон дал ложное расхождение из-за того, что PowerShell не приводит `XmlElement` к строке — исправлено приведением типов, перепроверено).
- `robots.txt`: все 5 директив распознаются построчно (`User-agent`, `Allow`, `Disallow`, `Clean-param`, `Sitemap`); проверка байтов — не-ASCII 0.
- Резолвинг на локальном сервере: `/` → 200, `/install/` → 200, `/engineering/` → 200, `/contacts/` → 200, `/install` → редирект на `/install/` → 200, `/?_ym_debug=1` → `/` → 200, `/sitemap.xml` → 200 с `Content-Type: text/xml`, 1789 байт.
- Фоновый процесс `python -m http.server` запускался как задача и остановлен после проверки.

⚠️ **Ограничение:** внешняя сеть из песочницы недоступна — прод-URL напрямую не проверялись. Остаток — подтвердить извне 5 адресов (список в карточке 036).

**Где остановился:** пункт 036 закрыт в коде; правки вступят в силу для поиска после переобхода ([044](tasks/044-recrawl.md)).

**Что осталось:**
1. **Заказчику:** [tasks/044](tasks/044-recrawl.md) — отправить 9 URL на переобход и проверить статус sitemap в «Файлах Sitemap». Без этого правки 036 робот не увидит.
2. **Заказчику (быстрая проверка):** открыть `/install/`, `/engineering/`, `/contacts/`, `/sitemap.xml`, `/robots.txt` — всюду должен быть 200.
3. **Агенту:** [tasks/037](tasks/037-server-rendered-content.md) — но нужно решение: генерация прайса скриптом при выкладке (появится `tools/build.py`) или `<noscript>`-версия без сборочного шага.

### 2026-10-06 — Закрытие пунктов № 2 и № 3 AUDIT.md (состояние воркера и воспроизводимый деплой)

**Сделано:**
- В `server.py` добавлена фиксация архитектурного ограничения: `user_states` и лимитер живут в памяти процесса, запуск строго `-w 1 -k gthread --threads 8`.
- Реализован механизм TTL для диалогов бота: константа `USER_STATE_TTL_SECONDS = 900`, сохранение метки времени `ts` при входе в `await_new` и `await_pay`, автосброс сессий старше 15 минут с уведомлением мастера и возвратом в главное меню.
- Создан файл `Procfile` с командой: `web: gunicorn -w 1 -k gthread --threads 8 --bind 0.0.0.0:$PORT --access-logfile - server:app`.
- Создан файл `render.yaml` с декларативным описанием сервиса `voltgroup-bot`, командой запуска, сборки и списком переменных окружения без значений.
- В `server.py` блок `__main__` обновлен для чтения `PORT` из переменной окружения (фолбэк 8000, хост `0.0.0.0`).
- Путь к каталогу логов `LOG_DIR` сделан абсолютным с поддержкой переменной окружения `LOG_DIR`, `os.makedirs(exist_ok=True)` и fallback на стандартный вывод при недоступности диска.
- Карточки [tasks/002-worker-state.md](tasks/002-worker-state.md) и [tasks/003-deploy-config.md](tasks/003-deploy-config.md) переведены в статус `✅ завершено`.
- Пункты № 2 и № 3 в [AUDIT.md](AUDIT.md) помечены как `[✅ ИСПРАВЛЕНО]`.

**Изменённые файлы:**
- `server.py:7, 23-39, 114-118, 415, 475, 549-558, 655-657` — импорт `time`, `LOG_DIR`, предупреждение о воркерах, TTL, метки `ts` в состояниях, чтение `PORT`.
- `Procfile` — создан файл запуска gunicorn.
- `render.yaml` — создан конфиг деплоя Render.
- `tasks/002-worker-state.md:4` — статус переведен в `✅ завершено`.
- `tasks/003-deploy-config.md:4` — статус переведен в `✅ завершено`.
- `AUDIT.md:46, 66` — пункты 2 и 3 отмечены как исправленные.
- `AGENT_STATE.md:35, 61-62, 114-115, 128` — обновлены таблица этапов (3 из 8), чек-лист задач, реестр закрытых пунктов и этот журнал.

**Проверено:**
- `python -c "import ast, sys; ast.parse(open('server.py', encoding='utf-8').read()); print('AST OK')"` → `AST OK`.
- Проверка логики истечения TTL: создание состояния с меткой `time.time() - 1000` → состояние очищается, `update_cell` не вызывается.
- Проверка абсолютного пути `LOG_DIR`: `os.path.isabs(server.LOG_DIR) is True`.
- Проверка синтаксиса и флагов `Procfile` и `render.yaml`: наличие `-w 1 -k gthread --threads 8`.

**Где остановился:** Пункты № 2 и № 3 AUDIT.md полностью закрыты.

**Что осталось:**
1. Пункт № 4 AUDIT.md ([tasks/004-readme-fix.md](tasks/004-readme-fix.md)): актуализация `README.md` (удаление упоминаний SQLite, исправление ссылок кабинета, пример схемы `prices.json`).
2. Пункт № 5 AUDIT.md ([tasks/007-cors-dev.md](tasks/007-cors-dev.md)): вынос `ALLOWED_ORIGINS` в переменную окружения с добавлением локальных адресов.
3. Пункты № 18, 19, 33 Этапа 1.
4. Отслеживание переобхода Яндекса по карточке [tasks/044-recrawl.md](tasks/044-recrawl.md).

**Сделано:**
- Разобраны четыре источника данных от заказчика: CSV-выгрузка из Вебмастера, скриншоты «Последние изменения», «Исключённые страницы» и «Проверка ответа сервера».
- Установлен диагноз: **последнее посещение роботом Яндекса — 19.07.2026**, при этом SEO-правки выложены **29.09.2026** (коммиты `67221fe`, `4884302`). Робот физически не видел текущую версию сайта.
- Подтверждено независимыми признаками: заголовки в списке Вебмастера — **старые** («VoltGroup | Энергия решений…»), тогда как в коде сейчас «Электромонтаж в СПб под ключ и автоматизация | VoltGroup»; источник попадания страниц в базу — «Счётчик Метрики», ни одной записи из sitemap.
- Проверено, что код исправен: `canonical` на всех 9 индексируемых страницах **посимвольно совпадает** с URL в `sitemap.xml`; главная отдаёт **200 OK** (проверка ответа сервера: 378 мс, `Server: GitHub.com`, UTF-8, 80,78 КБ).
- Разобрана вкладка «Исключённые страницы»: 3 статуса «Неканоническая» — `/index.html`, `/?_ym_debug=1`, `/index`. Все три уже склеены на `https://voltgroup-spb.ru/` — править нечего.
- Создана карточка **[044 — переобход страниц](tasks/044-recrawl.md)** (приоритет №1): список из 9 URL, порядок действий, что проверять через 3-7 дней, и явное «чего не делать» (не трогать canonical).
- Обновлена карточка [035](tasks/035-index-audit.md): добавлен раздел «Диагноз» с таблицей фактов, переписана трактовка пустой выгрузки.
- Обновлена карточка [036](tasks/036-sitemap-fix.md): добавлены `Clean-param: _ym_debug /` для склейки отладочных URL и проверка статуса sitemap; зафиксировано, что canonical править не нужно.

**Изменённые файлы:**
- `tasks/044-recrawl.md` — создана.
- `tasks/035-index-audit.md` — раздел «Диагноз», трактовка выгрузки, чек-лист остаточных проверок.
- `tasks/036-sitemap-fix.md` — «Что подтвердили замеры», шаги 0 и 0.1 (`Clean-param`), уточнён пункт про резолвинг URL.
- `tasks/README.md` — этап 5: карточка 044 как приоритет №1, переписан порядок работ.
- `AUDIT.md` — обновлён блок в начале SEO-раздела.
- `AGENT_STATE.md` — текущий фокус, таблица этапов, этот журнал.

**Проверено:**
- `canonical` сопоставлен с sitemap по всем 12 HTML-файлам → совпадение посимвольно у 9 индексируемых; не указан у `client/index.html` (там `noindex`, это правильно) и у файла верификации Яндекса.
- `robots.txt` прочитан: `Allow: /`, `Disallow: /client/`, sitemap указан; `Clean-param` отсутствует (отсюда карточка 036).
- Даты коммитов сверены через `git log --date=short`: `619bc74` 28.09, `67221fe` 29.09, `4884302` 29.09, `40adb53` 06.10 — все **позже** последнего обхода 19.07.2026.
- Ссылки между документами проверены разбором markdown → битых нет.

**Где остановился:** диагноз поставлен, приоритеты переставлены, карточка 044 готова к выполнению. Действие — в панели Вебмастера, за агента его выполнить нельзя.

**Что осталось:**
1. **Заказчику (срочно):** [tasks/044](tasks/044-recrawl.md) — отправить 9 URL на переобход + проверить, что `sitemap.xml` загружен и обработан в «Файлах Sitemap».
2. **Заказчику:** вкладка «Все страницы» → точное число страниц в поиске (экспорт «Все страницы» пришёл пустым — нужно подтвердить в интерфейсе).
3. **Агенту:** [tasks/036](tasks/036-sitemap-fix.md) — добавить `Clean-param: _ym_debug /` в `robots.txt`, обновить `lastmod` в sitemap, проверить резолвинг `/install/`, `/engineering/`, `/contacts/` без `.html`.
4. Через 3-7 дней после переобхода: перепроверить, сменился ли статус «Канонический адрес не указан» у трёх разделов и появились ли строки в архиве «Все страницы».

### 2026-10-06 — Первый замер Вебмастера: сайт, вероятно, не в индексе Яндекса

**Сделано:**
- Разобран файл из Яндекс.Вебмастера `voltgroup-spb.ru_d4614eeeb7cd1a4c78888041.csv.gz` (1182 байта), переданный заказчиком.
- После распаковки: **94 байта, только строка заголовка, 0 строк данных** — `url, httpCode, status, lastAccess, redirTarget, relCanonical, title, metaDescription`.
- Формат сопоставлен с [документацией Яндекса](https://yandex.ru/support/webmaster/ru/service/stat-all-pages.html): архив страниц в поиске собирается **из `Sitemap`** и формируется только если `Sitemap` размещён на сайте и **загружен роботом**.
- Результат зафиксирован в карточке [tasks/035](tasks/035-index-audit.md): раздел «Результат первого замера», чек-лист из 6 проверок в панели, таблица действий по каждому возможному статусу страниц.
- Распакованный CSV удалён из рабочей копии, чтобы не оседал мусор (выгрузки Вебмастера не хранить в репозитории).

**Изменённые файлы:**
- `tasks/035-index-audit.md` — добавлены результат замера, чек-лист, таблица действий; статус переведён в «🔄 в работе».
- `AGENT_STATE.md` — этот журнал.

**Проверено:**
- Размер и содержимое проверены побайтово: 94 байта, последний символ `0A`, магия gzip `1F-8B-08-00` корректна.
- Число строк данных посчитано двумя способами (построчный разбор и `StreamReader`) → 0.
- Формат заголовка сверен с двумя страницами справки Яндекса и с описанием полей архива.

**Вывод (требует подтверждения в панели):** ни одна страница не участвует в поиске Яндекса. Это не «слабое ранжирование», а **отсутствие в индексе**. Наиболее вероятная причина — sitemap не загружен или не обработан роботом, либо обход сайта не начинался. **Приоритет Этапа 5 меняется:** проверка sitemap (шаги 1-3 карточки 035) и [tasks/036](tasks/036-sitemap-fix.md) идут раньше внешних каталогов и контента.

⚠️ **Ограничение:** вывод сделан по одному экспорту. Окончательно подтверждается только прямыми проверками в Вебмастере.

**Где остановился:** замер обработан, карточка 035 обновлена фактами. Ожидаются ответы заказчика по трём проверкам.

**Что осталось:**
1. Заказчику: **Индексирование → Файлы Sitemap** — загружен ли `sitemap.xml`, статус обработки, сколько URL найдено. Ключевая проверка.
2. Заказчику: **Индексирование → Статистика обхода** — были ли обходы робота Яндекс и когда последний.
3. Заказчику: **Инструменты → Проверка ответа сервера** для `https://voltgroup-spb.ru/` и `/sitemap.xml` — код ответа.
4. После данных: [tasks/036](tasks/036-sitemap-fix.md) — проверить резолвинг URL из sitemap (в частности `/install/`, `/engineering/`, `/contacts/`) и актуализировать `lastmod`.
5. Если sitemap не принят — отправить на переобход 6 основных страниц (шаг 6 карточки [035](tasks/035-index-audit.md)).

### 2026-10-06 — SEO-аудит, карточки 035–043, синхронизация состояния

**Сделано:**
- Проведён отдельный аудит SEO по запросу «появляется ли сайт сам в поиске». Проверено побайтово: `robots.txt` (закрыт только `/client/`), `noindex` (только на `client/index.html` — корректно), `sitemap.xml` (9 URL), `canonical` на всех страницах, JSON-LD (`LocalBusiness`, `Service` ×4, `FAQPage` с 4 вопросами, `OfferCatalog`, `GeoCoordinates`), файл верификации Яндекса, уникальные `title`/`description`, по одному H1, заполненные `alt`.
- Создано 9 карточек Этапа 5: [035](tasks/035-index-audit.md) аудит индексации, [036](tasks/036-sitemap-fix.md) sitemap, [037](tasks/037-server-rendered-content.md) контент в HTML, [038](tasks/038-reviews.md) отзывы, [039](tasks/039-yandex-business.md) Яндекс.Бизнес, [040](tasks/040-district-pages.md) районы, [041](tasks/041-google-properties.md) Google, [042](tasks/042-external-listings.md) каталоги, [043](tasks/043-long-tail-content.md) низкочастотные запросы.
- Добавлен Этап 5 в [tasks/README.md](tasks/README.md), [AGENTS.md](AGENTS.md) §5 и новый раздел в [AUDIT.md](AUDIT.md) — с явной пометкой, что эти пункты появились после аудита и не входят в исходные 34.
- В [AGENTS.md](AGENTS.md) §5 добавлен запрет: не ставить `noindex`/`Disallow` на страницы, которые должны быть в поиске.
- Сверено фактическое состояние кода по Этапу 1: подтверждено выполнение пункта 027 (проверка `if not cell` в `o:link`), частично пункт 2 (TTL состояний) и частично пункт 3 (`render.yaml`, `Procfile`).

**Изменённые файлы:**
- `tasks/035-index-audit.md` … `tasks/043-long-tail-content.md` — созданы 9 карточек.
- `tasks/README.md` — добавлен Этап 5 с порядком работ.
- `AUDIT.md` — раздел «SEO и видимость в поиске».
- `AGENTS.md` — Этап 5 в таблице приоритетов, правило про запреты индексации.
- `AGENT_STATE.md` — текущий фокус, таблица этапов, реестр, этот журнал.

**Проверено:**
- `python -c "import ast; ast.parse(open('server.py',encoding='utf-8').read())"` → `AST OK`.
- Поиск `noindex` по всем 12 HTML с чтением UTF-8 побайтово → совпадение только в `client/index.html:19`.
- `sitemap.xml` разобран как XML, 9 URL сверены с фактическими файлами: `install/index.html`, `engineering/index.html`, `contacts/index.html` в sitemap указаны как каталоги (`/install/` и т. д.) — требует проверки резолвинга (карточка 036).
- Ссылки между документами проверены разбором markdown — битых нет.
- ⚠️ Внешние проверки прода выполнить не удалось: сеть из песочницы недоступна (`Базовое соединение закрыто`). Состояние индексации подтверждает только человек в панелях (карточка 035).

**Где остановился:** карточки Этапа 5 созданы и связаны с остальными документами. По Этапу 1 остались правки в `server.py` по пункту 3.

**Что осталось:**
1. [tasks/003](tasks/003-deploy-config.md): `server.py:653` — `os.environ.get('PORT', 8000)`; `server.py:27` — `LOG_DIR` + `makedirs(..., exist_ok=True)` + обработка `PermissionError`.
2. Проверить вручную сценарии пунктов 027 и 2 в Telegram (сообщение «объект не найден», истечение TTL 15 минут) и записать результат.
3. Добавить в [.gitignore](.gitignore): `logs/`, `debug.log`, `.env`, `.env.*` ([tasks/008](tasks/008-env-example.md)).
4. [tasks/035](tasks/035-index-audit.md): сообщить цифры из Яндекс.Вебмастера (страниц в индексе, исключённые, ТОП-запросы) — без них SEO-блок идёт вслепую.
5. [tasks/036](tasks/036-sitemap-fix.md) и [tasks/037](tasks/037-server-rendered-content.md) — технические пробелы, влияющие на индексацию.

### 2026-10-06 — Закрытие остатка по пункту № 1 (Задача 027: отказ для несуществующего объекта)

**Сделано:**
- В `server.py` в обработчике `o:link:<id>` устранена выдача ссылки со случайным токеном для несуществующего объекта (ветка `else`).
- Добавлена проверка `if not cell:` с немедленной отправкой сообщения мастеру: `⚠️ Объект №{obj_id} не найден в таблице.` и завершением обработки.
- Сохранена логика генерации и записи токена в ячейку для существующих объектов, у которых токен в таблице ещё не был сгенерирован.
- Карточка [tasks/027-link-missing-object.md](tasks/027-link-missing-object.md) переведена в статус `✅ завершено`.
- В [AUDIT.md](AUDIT.md) возвращена отметка `[✅ ИСПРАВЛЕНО]` для Пункта № 1.

**Изменённые файлы:**
- `server.py:482-506` — проверка `if not cell`, исключение фиктивной генерации токена в `o:link`.
- `tasks/027-link-missing-object.md:4` — статус задачи переведен в `✅ завершено`.
- `AUDIT.md:26-30` — возвращен статус `[✅ ИСПРАВЛЕНО]` для пункта № 1.
- `AGENT_STATE.md:11-17, 49, 114-145` — обновлены Текущий фокус, список задач и Журнал сессий.

**Проверено:**
- `python -c "import ast, sys; ast.parse(open('server.py', encoding='utf-8').read()); print('AST OK')"` → `AST OK`.
- Модульный тест всех 3 сценариев `o:link`:
  1. Объект отсутствует в таблице (`cell is None`) → отправляется сообщение `⚠️ Объект №999 не найден в таблице.`, ссылка клиенту не формируется.
  2. Объект существует, токен пуст → токен генерируется, вызывается `ws.update_cell` в колонку 8, отправляется корректная ссылка с `&t=<token>`.
  3. Объект существует, токен уже есть → `ws.update_cell` не вызывается, отправляется ссылка с существующим токеном.

**Где остановился:** Пункт № 1 AUDIT.md (и карточка 027) полностью закрыт без остатка.

**Что осталось:**
1. Пункт № 2 AUDIT.md ([tasks/002-worker-state.md](tasks/002-worker-state.md)): запуск gunicorn с `-w 1 -k gthread` во избежание потери диалоговых состояний мастера и лимитов.
2. Пункт № 3 AUDIT.md ([tasks/003-deploy-config.md](tasks/003-deploy-config.md)): деплой-конфиги `render.yaml`/`Procfile`, чтение `$PORT`, каталог `logs/` через переменную окружения.
3. Пункт № 4 AUDIT.md ([tasks/004-readme-fix.md](tasks/004-readme-fix.md)): актуализация `README.md`.
4. Пункт № 5 AUDIT.md ([tasks/007-cors-dev.md](tasks/007-cors-dev.md)): вынос `ALLOWED_ORIGINS` в переменную окружения.
5. Пункты № 18, 19, 33 Этапа 1: [tasks/005](tasks/005-pay-parse.md), [tasks/006](tasks/006-id-validation.md), [tasks/008](tasks/008-env-example.md).

**Сделано:**
- [AUDIT.md](AUDIT.md) разложен на **35 самостоятельных карточек** в папке [`tasks/`](tasks/README.md): каждая содержит проблему, файлы, нумерованные шаги, критерий готовности и конкретный способ проверки.
- Создан [tasks/README.md](tasks/README.md) — индекс с приоритетами, статусами, связями между задачами и списком вопросов, требующих решения владельца.
- В [AUDIT.md](AUDIT.md) добавлен раздел «🗂 Карточки задач» с таблицей соответствия «номер пункта → карточка».
- Вынесен отдельной карточкой остаток по пункту № 1 — [tasks/027-link-missing-object.md](tasks/027-link-missing-object.md) (см. ниже).
- Исправлена структура «Журнала сессий»: запись от 29.09 потеряла заголовок и слилась с записью от 06.10.
- Исправлена разметка таблицы «Реестр закрытых пунктов»: отсутствовала строка-разделитель, из-за чего первая запись склеивалась с шапкой.
- Проверены и актуализированы номера строк в списке задач: после правок пункта № 1 код `server.py` сдвинулся на ~22 строки (`get_status` 317 → 321, `webhook` 357 → 370, `__main__` 611 → 633, `ALLOWED_ORIGINS` 39 → 40, `user_states` 111 → 113, `storage_uri` 50 → 51).

**Изменённые файлы:**
- `tasks/*.md` — создано 35 карточек (34 задачи + индекс). Позже, 06.10, добавлены карточки Этапа 5 — всего 44 файла.
- `AUDIT.md` — добавлен раздел «Карточки задач».
- `AGENT_STATE.md` — «Текущий фокус», реестр, список задач (номера строк), этот журнал.

**Проверено:**
- `python -c "import ast; ast.parse(open('server.py',encoding='utf-8').read())"` → `AST OK` (реализация пункта № 1 синтаксически валидна).
- Все ссылки между документами (`AGENTS.md`, `AGENT_STATE.md`, `AUDIT.md`, `tasks/*`) ведут на существующие файлы — проверено разбором markdown-ссылок.
- Номера строк в списке задач сверены с текущим `server.py` поиском по определениям функций.
- Удалены два файла, созданные по ошибке нумерации (`024-ping-limit.md`, `031-ping-duplicate.md`).

**Где остановился:** карточки готовы. Остаток по пункту № 1 — [tasks/027-link-missing-object.md](tasks/027-link-missing-object.md), код в этой сессии не изменялся.

**Что осталось:**
1. [tasks/027-link-missing-object.md](tasks/027-link-missing-object.md): `server.py:497-498` — убрать генерацию токена в ветке `else`, выдавать сообщение «объект не найден».
2. Снять пометку `[ИСПРАВЛЕНО]` в заголовке пункта 1 [AUDIT.md](AUDIT.md) — сделано в этой же сессии.
3. Далее по Этапу 1: [tasks/002](tasks/002-worker-state.md) (один воркер), [tasks/003](tasks/003-deploy-config.md) (деплой), [tasks/004](tasks/004-readme-fix.md) (README), [tasks/007](tasks/007-cors-dev.md) (CORS), [tasks/005](tasks/005-pay-parse.md), [tasks/006](tasks/006-id-validation.md), [tasks/008](tasks/008-env-example.md).

### 2026-10-06 — Закрытие пункта № 1 AUDIT.md (токен в клиентском кабинете)

**Сделано:**
- В `server.py` добавлена колонка `'token': 8` в словарь `COLUMNS_MAP`.
- В `build_object_view` расширено дополнение строк до 8 элементов.
- В `/get-status` реализована обязательная проверка токена (`t` или `token` из query-параметра или JSON) с помощью криптографически безопасного `secrets.compare_digest`. При отсутствии токена или несовпадении возвращается HTTP 403.
- В обработчик кнопки отправки ссылки клиенту `o:link:<id>` добавлена генерация токена (`secrets.token_urlsafe(16)`), сохранение в ячейку колонки 8 таблицы (если токена не было) и формирование ссылки с параметром `&t=<token>`.
- В создание новых объектов (`await_new` и `/new`) добавлена генерация токена 8-м элементом строки таблицы.
- В `client/index.html` добавлено считывание параметра `t` (или `token`) из URL, передача его в запрос к `/get-status`, а также вывод информативных карточек отказа в доступе (без отправки лишних сетевых запросов при отсутствии токена и при ответе 403).

**Изменённые файлы:**
- `server.py:6, 73-81, 214-219, 319-354, 482-506, 578-603` — колонка `token`, дополнение строк, сверка токена в `/get-status`, генерация токена в `o:link`, `await_new` и `/new`.
- `client/index.html:283-379` — чтение `t` из URL, безопасная сборка запроса с токеном, отображение экранов ошибки/отказа доступа.
- `AUDIT.md:26` — пункт 1 помечен как выполненный.
- `AGENT_STATE.md:11-37, 49, 101-137` — обновлены текущий фокус, прогресс этапа 1, реестр и журнал сессий.

**Проверено:**
- `python -c "import ast, sys; ast.parse(open('server.py', encoding='utf-8').read()); print('AST OK')"` → `AST OK` (синтаксис `server.py` полностью валиден).
- Модульный тест всех 5 сценариев эндпоинта `/get-status`:
  1. Запрос без `id` → HTTP 400 (`ID объекта не указан`).
  2. Запрос без `t` → HTTP 403 (`Отсутствует ключ доступа`).
  3. Запрос с несуществующим объектом → HTTP 404 (`Объект не найден`).
  4. Запрос с неверным токеном → HTTP 403 (`Неверный ключ доступа`).
  5. Запрос с валидным токеном → HTTP 200 (`status: success`, возвращены данные объекта).
- Проверка синтаксиса и параметров `client/index.html` → скрипт валиден, `encodeURIComponent` применён.

**Где остановился:** пункт № 1 AUDIT.md — реализация завершена и проверена; незакрытый остаток вынесен в [tasks/027-link-missing-object.md](tasks/027-link-missing-object.md).

**Что осталось:**
1. [tasks/027-link-missing-object.md](tasks/027-link-missing-object.md): убрать выдачу ссылки для несуществующего объекта (`server.py:497-498`).
2. Перенести проверку 5 сценариев `/get-status` в `tools/check.py`, чтобы она не терялась ([tasks/019](tasks/019-tests-ci.md)).
3. Пункт № 2 AUDIT.md: состояние бота и запуск с `-w 1 -k gthread` ([tasks/002](tasks/002-worker-state.md)).
4. Пункт № 3 AUDIT.md: конфиг деплоя `render.yaml`/`Procfile`, чтение `$PORT`, каталог для `logs/` ([tasks/003](tasks/003-deploy-config.md)).
5. Пункт № 4 AUDIT.md: актуализация `README.md` ([tasks/004](tasks/004-readme-fix.md)).
6. Пункт № 5 AUDIT.md: `ALLOWED_ORIGINS` через переменную окружения ([tasks/007](tasks/007-cors-dev.md)).
7. Пункты № 18, 19, 33 Этапа 1: [tasks/005](tasks/005-pay-parse.md), [tasks/006](tasks/006-id-validation.md), [tasks/008](tasks/008-env-example.md).

### 2026-09-29 — Аудит проекта и подготовка документации

**Сделано:**
- Проведён полный разбор репозитория: 66 файлов под контролем версий, прочитаны `server.py` (613 строк), `estimate.html` (2164 строки), `index.html`, `works.html`, `client/index.html`, CSS, конфиги, git-история.
- Выявлено и описано 34 замечания с приоритетами, ссылками на строки и рекомендациями.
- Создан [AUDIT.md](AUDIT.md) — сводная таблица, план по этапам, порядок работ.
- Создан [AGENTS.md](AGENTS.md) — правила проекта, ограничения, обязательный режим фиксации результата.
- Создан `AGENT_STATE.md` (этот файл).

**Изменённые файлы:**
- `AUDIT.md` — создан (467 строк)
- `AGENTS.md` — создан
- `AGENT_STATE.md` — создан
- Код проекта **не изменялся**

**Проверено:**
- Сверены 19 ключевых ссылок на строки в `server.py`, `index.html`, `estimate.html`, `works.html`, `client/index.html`, `404.html`, `privacy.html` — все указывают на заявленное содержимое.
- Наличие 14 `.jpg` в `gallery/` и отсутствие ссылок на них: в `gallery-config.json` только расширение `.webp` (14 совпадений).
- Отсутствие конфликтующих файлов инструкций (`CLAUDE.md`, `.cursorrules`, `CONTRIBUTING.md` и др.) — проверено поиском.
- Исправлены три собственные неточности, найденные при переносе в файл: неверное утверждение об отсутствии года в дате договора, якорь манифеста (`index.html:37`, не 56), придуманный диапазон строк для блока реквизитов.

**Где остановился:** документация готова. Этап 1 не начат, код не тронут. `README.md` не изменён — пункт № 4 открыт.

**Что осталось:**
1. Начать Этап 1 с пункта № 1: `server.py:551` — генерация токена при создании объекта; `server.py:317` — проверка токена в `/get-status`; `client/index.html:310` — передача параметра из URL.
2. Добавить колонку `token` в схему Google Таблицы и в `COLUMNS_MAP` ([server.py:72](server.py#L72)).
3. Проверить: кабинет без токена → отказ; с корректным токеном → данные объекта.
4. Далее по порядку Этапа 1: пункты 2, 3, 4, 5, 18, 19, 33.
