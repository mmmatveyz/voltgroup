/**
 * VoltGroup — Общая конфигурация фронтенда
 * Единый источник адреса бэкенда и реквизитов компании для клиентского кабинета,
 * калькулятора сметы, генераторов документов и форм заявок.
 * 
 * При смене адреса API обновить VG_API и директиву connect-src в CSP заголовках страниц.
 * При смене реквизитов/контактов обновить VG_COMPANY — изменения автоматически
 * применяются во всех 4 документах (смета, КП, акт, договор) и клиентском кабинете.
 */
(function () {
    const root = typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this);

    root.VG_API = 'https://api.voltgroup-spb.ru:8443';

    root.VG_COMPANY = {
        name: 'Зрячих Матвей Олегович',
        shortName: 'Зрячих М.О.',
        status: 'Плательщик НПД (самозанятый)',
        inn: '591110297727',
        phone: '+7 (905) 208-42-84',
        phoneRaw: '+79052084284',
        telegram: 'https://t.me/voltgroup_spb',
        telegramUser: 'voltgroup_spb',
        vk: 'https://vk.com/voltgroup_spb',
        vkChat: 'https://vk.me/voltgroup_spb',
        site: 'voltgroup-spb.ru',
        siteUrl: 'https://voltgroup-spb.ru',
        region: 'Санкт-Петербург и ЛО',
        city: 'г. Санкт-Петербург',
        brandName: 'VoltGroup'
    };

    /**
     * Ручной фоновый прогрев бэкенда Render (по явному вызову VG_PING_BACKEND).
     * На публичных страницах автоматически не запускается, т.к. заявки идут напрямую в Telegram и VK.
     */
    let _pingSent = false;
    function pingBackend() {
        if (_pingSent) return;
        _pingSent = true;
        try {
            if (typeof fetch === 'function' && root.VG_API) {
                fetch(root.VG_API + '/ping', { method: 'GET', keepalive: true }).catch(() => {});
            }
        } catch (e) {}
    }
    root.VG_PING_BACKEND = pingBackend;

    /**
     * Сквозной сбор и сохранение UTM-меток (yandex, vk, telegram, reels) для заявок.
     * Сохраняет метки первого входа в sessionStorage, чтобы при переходе со страницы на
     * страницу (например, с главной в калькулятор) источник перехода не терялся.
     */
    function captureUtmParams() {
        if (typeof window === 'undefined' || !window.location || !window.sessionStorage) return;
        try {
            const params = new URLSearchParams(window.location.search);
            const source = params.get('utm_source');
            if (source) {
                const utmData = {
                    source: source.slice(0, 50),
                    campaign: (params.get('utm_campaign') || '').slice(0, 50),
                    medium: (params.get('utm_medium') || '').slice(0, 50),
                    content: (params.get('utm_content') || '').slice(0, 50)
                };
                window.sessionStorage.setItem('vg_utm', JSON.stringify(utmData));
            }
        } catch (e) {}
    }

    function getLeadSource(defaultSource) {
        if (typeof window === 'undefined') return defaultSource;
        try {
            let utm = null;
            if (window.sessionStorage) {
                const stored = window.sessionStorage.getItem('vg_utm');
                if (stored) utm = JSON.parse(stored);
            }
            if (!utm && window.location && window.location.search) {
                const params = new URLSearchParams(window.location.search);
                const src = params.get('utm_source');
                if (src) {
                    utm = {
                        source: src.slice(0, 50),
                        campaign: (params.get('utm_campaign') || '').slice(0, 50)
                    };
                }
            }
            if (utm && utm.source) {
                const camp = utm.campaign ? ` / ${utm.campaign}` : '';
                return `${defaultSource} [${utm.source}${camp}]`;
            }
        } catch (e) {}
        return defaultSource;
    }

    root.VG_GET_LEAD_SOURCE = getLeadSource;

    if (typeof window !== 'undefined') {
        captureUtmParams();
    }

    /**
     * Копирование текста в буфер обмена с резервным способом через textarea
     */
    async function copyTextSafe(text) {
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (e) {}
        }
        if (typeof document === 'undefined') return false;
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return !!ok;
        } catch (e) {
            return false;
        }
    }
    root.VG_COPY_TEXT = copyTextSafe;

    const YM_COUNTER_ID = 108492681;

    /**
     * Безопасная отправка цели в Яндекс.Метрику (только если пользователь согласился на cookies и window.ym загружен)
     */
    function reachGoal(goalName, params) {
        if (!goalName || typeof window === 'undefined' || typeof window.ym !== 'function') return;
        try {
            if (params && typeof params === 'object') {
                window.ym(YM_COUNTER_ID, 'reachGoal', goalName, params);
            } else {
                window.ym(YM_COUNTER_ID, 'reachGoal', goalName);
            }
        } catch (e) {}
    }
    root.VG_REACH_GOAL = reachGoal;

    /**
     * Открытие прямого диалога в Telegram или ВКонтакте с передачей собранного текста
     */
    async function openMessengerDialog(channel, message, statusEl, options) {
        const comp = root.VG_COMPANY || {};
        const tgBase = comp.telegram || 'https://t.me/voltgroup_spb';
        const vkChat = comp.vkChat || 'https://vk.me/voltgroup_spb';
        const phone = comp.phone || '+7 (905) 208-42-84';
        const phoneClean = comp.phoneRaw || '+79052084284';

        const normalizedChannel = channel === 'vk' ? 'vk' : 'tg';
        const goalName = (options && options.goalName) ? options.goalName : '';
        reachGoal('lead_success', goalName ? { channel: normalizedChannel, goal: goalName } : { channel: normalizedChannel });
        if (goalName) {
            reachGoal(goalName, options.goalParams);
        }

        function renderStatus(mainText, linkUrl, linkLabel) {
            if (!statusEl) return;
            statusEl.style.display = 'block';
            statusEl.className = 'vg-quiz-status is-success';
            statusEl.textContent = '';

            const p = document.createElement('div');
            p.textContent = mainText;
            statusEl.appendChild(p);

            const linksRow = document.createElement('div');
            linksRow.className = 'vg-quiz-status-links';

            const a = document.createElement('a');
            a.href = linkUrl;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            // Не дублируем цель direct_chat_click при клике на запасную ссылку внутри статуса отправки
            a.dataset.vgTrack = 'skip';
            a.textContent = linkLabel;
            linksRow.appendChild(a);

            const sep = document.createTextNode(' · ');
            linksRow.appendChild(sep);

            const tel = document.createElement('a');
            tel.href = `tel:${phoneClean}`;
            tel.textContent = phone;
            linksRow.appendChild(tel);

            statusEl.appendChild(linksRow);
        }

        if (channel === 'vk') {
            await copyTextSafe(message);
            if (typeof window !== 'undefined' && window.open) {
                window.open(vkChat, '_blank', 'noopener,noreferrer');
            }
            renderStatus(
                'Текст с вашими данными скопирован в буфер! В открывшемся диалоге ВКонтакте нажмите «Вставить» (Ctrl+V / удерживайте поле ввода) и отправьте.',
                vkChat,
                'Открыть диалог ВКонтакте'
            );
            return;
        }

        // По умолчанию: Telegram с предзаполненным ?text=
        let tgText = message;
        if (tgText.length > 1600) {
            await copyTextSafe(message);
            tgText = tgText.slice(0, 1550) + '\n… (полный расчёт также скопирован в буфер обмена)';
        } else {
            copyTextSafe(message);
        }
        const tgUrl = `${tgBase}?text=${encodeURIComponent(tgText)}`;
        if (typeof window !== 'undefined' && window.open) {
            window.open(tgUrl, '_blank', 'noopener,noreferrer');
        }
        renderStatus(
            'Открываем диалог в Telegram с готовым текстом — просто нажмите «Отправить»! Также текст скопирован в буфер.',
            tgUrl,
            'Если окно не открылось, перейдите сюда'
        );
    }
    root.VG_OPEN_MESSENGER = openMessengerDialog;

    /**
     * Инициализация мини-опросника сбора первичных данных вместо HTML-форм заявок
     */
    function initChatQuizzes() {
        if (typeof document === 'undefined') return;
        const containers = document.querySelectorAll('.vg-chat-quiz');
        if (!containers.length) return;

        const TASK_PRESETS = {
            general: [
                'Монтаж под ключ',
                'Сборка / замена электрощита',
                'Силовые линии 380 В и ввод',
                'Освещение / чистовой монтаж',
                'Ревизия / устранение предписаний',
                'Другая задача'
            ],
            install: [
                'Электромонтаж под ключ',
                'Сборка электрощита',
                'Чистовой монтаж',
                'Мастер-выключатель',
                'Офис / коммерция',
                'Другое'
            ],
            commercial: [
                'Монтаж под ключ перед открытием',
                'Силовые линии 380 В под оборудование',
                'Освещение склада / офиса / зала',
                'Распределительный щит и маркировка',
                'Ревизия и устранение предписаний',
                'Другая задача для бизнеса'
            ],
            murino: [
                'Новостройка в Мурино под ключ',
                'Перенос розеток (кухня)',
                'Замена электрощита',
                'Студия под ключ',
                'Другое'
            ],
            bugry: [
                'Новостройка в Буграх под ключ',
                'ЖК Энфилд (white-box)',
                'ЖК Новые Горизонты',
                'Перенос розеток',
                'Другое'
            ]
        };

        const OBJECT_PRESETS = {
            commercial: [
                'Офис / коворкинг',
                'Склад / ангар / цех',
                'СТО / автосервис / мойка',
                'Кафе / ресторан / магазин / салон',
                'Другое коммерческое помещение'
            ],
            standard: [
                'Офис / коммерческое помещение',
                'Склад / бокс / СТО',
                'Кафе / магазин / салон',
                'Студия / 1-комнатная',
                '2–3 комнатная квартира',
                'Загородный дом / коттедж'
            ]
        };

        const TIMING_OPTIONS = [
            'Срочно (на днях)',
            'В ближайшие 1–2 недели',
            'В течение месяца',
            'Пока прицениваюсь'
        ];

        const comp = root.VG_COMPANY || {};
        const tgUrl = comp.telegram || 'https://t.me/voltgroup_spb';
        const vkChatUrl = comp.vkChat || 'https://vk.me/voltgroup_spb';

        containers.forEach((container) => {
            if (container.dataset.quizInitialized === '1') return;
            container.dataset.quizInitialized = '1';

            const ctx = container.getAttribute('data-context') || 'general';
            const sourceName = container.getAttribute('data-source') || 'Сайт VoltGroup';
            const theme = container.getAttribute('data-theme') || '';
            const defaultDistrict = container.getAttribute('data-default-district') || '';
            if (theme === 'eng') {
                container.classList.add('theme-eng');
            }

            const tasks = TASK_PRESETS[ctx] || TASK_PRESETS.general;
            const objects = (ctx === 'commercial') ? OBJECT_PRESETS.commercial : OBJECT_PRESETS.standard;

            const state = {
                step: 1,
                task: '',
                objectType: '',
                timing: TIMING_OPTIONS[1],
                details: defaultDistrict
            };
            let trackedStep1 = false;
            let trackedStep2 = false;

            function buildPreviewText() {
                const lines = [
                    'Здравствуйте! Нужна консультация / расчёт:',
                    `• Задача: ${state.task || tasks[0]}`,
                    `• Объект: ${state.objectType || objects[0]}`,
                    `• Сроки: ${state.timing}`
                ];
                const extra = (state.details || '').trim();
                if (extra) {
                    lines.push(`• Детали: ${extra}`);
                }
                lines.push(`Источник: ${getLeadSource(sourceName)}`);
                return lines.join('\n');
            }

            function createSvgIcon(kind) {
                const ns = 'http://www.w3.org/2000/svg';
                const svg = document.createElementNS(ns, 'svg');
                svg.setAttribute('width', '18');
                svg.setAttribute('height', '18');
                svg.setAttribute('viewBox', '0 0 24 24');
                svg.setAttribute('aria-hidden', 'true');
                if (kind === 'tg') {
                    svg.setAttribute('fill', 'none');
                    svg.setAttribute('stroke', 'currentColor');
                    svg.setAttribute('stroke-width', '2');
                    svg.setAttribute('stroke-linecap', 'round');
                    svg.setAttribute('stroke-linejoin', 'round');
                    const line = document.createElementNS(ns, 'line');
                    line.setAttribute('x1', '22'); line.setAttribute('y1', '2');
                    line.setAttribute('x2', '11'); line.setAttribute('y2', '13');
                    const poly = document.createElementNS(ns, 'polygon');
                    poly.setAttribute('points', '22 2 15 22 11 13 2 9 22 2');
                    svg.appendChild(line);
                    svg.appendChild(poly);
                } else {
                    svg.setAttribute('fill', 'none');
                    svg.setAttribute('stroke', 'currentColor');
                    svg.setAttribute('stroke-width', '2');
                    svg.setAttribute('stroke-linecap', 'round');
                    svg.setAttribute('stroke-linejoin', 'round');
                    const path = document.createElementNS(ns, 'path');
                    path.setAttribute('d', 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z');
                    svg.appendChild(path);
                }
                return svg;
            }

            function render() {
                container.textContent = '';

                // Шапка и прогресс
                const header = document.createElement('div');
                header.className = 'vg-quiz-header';

                const stepLabel = document.createElement('span');
                stepLabel.className = 'vg-quiz-step-label';
                stepLabel.textContent = `Шаг ${state.step} из 3`;
                header.appendChild(stepLabel);

                if (state.step > 1) {
                    const backBtn = document.createElement('button');
                    backBtn.type = 'button';
                    backBtn.className = 'vg-quiz-back';
                    backBtn.textContent = '← Назад';
                    backBtn.addEventListener('click', () => {
                        state.step = Math.max(1, state.step - 1);
                        render();
                    });
                    header.appendChild(backBtn);
                }
                container.appendChild(header);

                const progress = document.createElement('div');
                progress.className = 'vg-quiz-progress';
                const bar = document.createElement('div');
                bar.className = 'vg-quiz-progress-bar';
                bar.style.width = `${Math.round((state.step / 3) * 100)}%`;
                progress.appendChild(bar);
                container.appendChild(progress);

                if (state.step === 1) {
                    const q = document.createElement('div');
                    q.className = 'vg-quiz-question';
                    q.textContent = '1. Что нужно сделать?';
                    container.appendChild(q);

                    const opts = document.createElement('div');
                    opts.className = 'vg-quiz-options';
                    tasks.forEach((label) => {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'vg-quiz-option' + (state.task === label ? ' is-selected' : '');
                        btn.textContent = label;
                        btn.addEventListener('click', () => {
                            if (!trackedStep1) {
                                trackedStep1 = true;
                                reachGoal('quiz_step_1', { context: ctx, task: label });
                            }
                            state.task = label;
                            state.step = 2;
                            render();
                        });
                        opts.appendChild(btn);
                    });
                    container.appendChild(opts);
                } else if (state.step === 2) {
                    const q = document.createElement('div');
                    q.className = 'vg-quiz-question';
                    q.textContent = ctx === 'commercial' ? '2. Какое у вас помещение / объект?' : '2. Какой у вас объект?';
                    container.appendChild(q);

                    const opts = document.createElement('div');
                    opts.className = 'vg-quiz-options';
                    objects.forEach((label) => {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'vg-quiz-option' + (state.objectType === label ? ' is-selected' : '');
                        btn.textContent = label;
                        btn.addEventListener('click', () => {
                            if (!trackedStep2) {
                                trackedStep2 = true;
                                reachGoal('quiz_step_2', { context: ctx, object: label });
                            }
                            state.objectType = label;
                            state.step = 3;
                            render();
                        });
                        opts.appendChild(btn);
                    });
                    container.appendChild(opts);
                } else {
                    const q = document.createElement('div');
                    q.className = 'vg-quiz-question';
                    q.textContent = '3. Когда планируете работы и куда удобнее написать?';
                    container.appendChild(q);

                    const timingRow = document.createElement('div');
                    timingRow.className = 'vg-quiz-timing-row';
                    TIMING_OPTIONS.forEach((label) => {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'service-chip' + (state.timing === label ? ' active' : '');
                        btn.textContent = label;
                        btn.addEventListener('click', () => {
                            state.timing = label;
                            timingRow.querySelectorAll('.service-chip').forEach((c) => c.classList.remove('active'));
                            btn.classList.add('active');
                            preview.textContent = buildPreviewText();
                        });
                        timingRow.appendChild(btn);
                    });
                    container.appendChild(timingRow);

                    const inputGroup = document.createElement('div');
                    inputGroup.className = 'form-group vg-quiz-input-wrap';
                    const lbl = document.createElement('label');
                    lbl.className = 'form-label';
                    lbl.textContent = 'Район, площадь или комментарий (необязательно)';
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.className = 'form-input';
                    input.maxLength = 200;
                    input.placeholder = ctx === 'commercial'
                        ? 'Например: склад 180 м², Парнас, линии 380 В и свет'
                        : 'Например: Приморский р-н, 54 м², есть проект / фото щита';
                    input.value = state.details;
                    input.addEventListener('input', () => {
                        state.details = input.value;
                        preview.textContent = buildPreviewText();
                    });
                    inputGroup.appendChild(lbl);
                    inputGroup.appendChild(input);
                    container.appendChild(inputGroup);

                    const previewLabel = document.createElement('div');
                    previewLabel.className = 'vg-quiz-preview-label';
                    previewLabel.textContent = 'Готовое сообщение для отправки:';
                    container.appendChild(previewLabel);

                    const preview = document.createElement('div');
                    preview.className = 'vg-quiz-preview';
                    preview.textContent = buildPreviewText();
                    container.appendChild(preview);

                    const statusEl = document.createElement('div');
                    statusEl.className = 'vg-quiz-status';
                    statusEl.style.display = 'none';

                    const actions = document.createElement('div');
                    actions.className = 'vg-quiz-actions';

                    const tgBtn = document.createElement('button');
                    tgBtn.type = 'button';
                    tgBtn.className = 'btn btn-primary vg-quiz-send-tg';
                    tgBtn.appendChild(createSvgIcon('tg'));
                    tgBtn.appendChild(document.createTextNode('Написать в Telegram'));
                    tgBtn.addEventListener('click', () => {
                        openMessengerDialog('tg', buildPreviewText(), statusEl, {
                            goalName: 'quiz_tg',
                            goalParams: { context: ctx, source: getLeadSource(sourceName) }
                        });
                    });

                    const vkBtn = document.createElement('button');
                    vkBtn.type = 'button';
                    vkBtn.className = 'btn btn-secondary vg-quiz-send-vk';
                    vkBtn.appendChild(createSvgIcon('vk'));
                    vkBtn.appendChild(document.createTextNode('Написать в ВКонтакте'));
                    vkBtn.addEventListener('click', () => {
                        openMessengerDialog('vk', buildPreviewText(), statusEl, {
                            goalName: 'quiz_vk',
                            goalParams: { context: ctx, source: getLeadSource(sourceName) }
                        });
                    });

                    actions.appendChild(tgBtn);
                    actions.appendChild(vkBtn);
                    container.appendChild(actions);

                    const copyWrap = document.createElement('div');
                    copyWrap.className = 'vg-quiz-copy-row';
                    const copyBtn = document.createElement('button');
                    copyBtn.type = 'button';
                    copyBtn.className = 'vg-quiz-copy-btn';
                    copyBtn.textContent = 'Скопировать текст сообщения';
                    copyBtn.addEventListener('click', async () => {
                        const ok = await copyTextSafe(buildPreviewText());
                        if (ok) {
                            reachGoal('quiz_copy', { context: ctx, source: getLeadSource(sourceName) });
                        }
                        copyBtn.textContent = ok ? '✓ Текст скопирован в буфер' : 'Не удалось скопировать';
                        setTimeout(() => {
                            copyBtn.textContent = 'Скопировать текст сообщения';
                        }, 2500);
                    });
                    copyWrap.appendChild(copyBtn);
                    container.appendChild(copyWrap);
                    container.appendChild(statusEl);
                }

                // Быстрый переход без опросника
                if (state.step < 3) {
                    const skip = document.createElement('div');
                    skip.className = 'vg-quiz-skip';

                    const skipText = document.createElement('span');
                    skipText.textContent = 'Не хотите отвечать на вопросы?';
                    skip.appendChild(skipText);

                    const skipLinks = document.createElement('div');
                    skipLinks.className = 'vg-quiz-skip-links';

                    const tgDirect = document.createElement('a');
                    tgDirect.href = tgUrl;
                    tgDirect.target = '_blank';
                    tgDirect.rel = 'noopener noreferrer';
                    tgDirect.textContent = 'Написать сразу в Telegram';

                    const vkDirect = document.createElement('a');
                    vkDirect.href = vkChatUrl;
                    vkDirect.target = '_blank';
                    vkDirect.rel = 'noopener noreferrer';
                    vkDirect.textContent = 'Диалог в VK';

                    skipLinks.appendChild(tgDirect);
                    skipLinks.appendChild(vkDirect);
                    skip.appendChild(skipLinks);
                    container.appendChild(skip);
                }
            }

            render();
        });
    }
    root.VG_INIT_CHAT_QUIZ = initChatQuizzes;

    /**
     * Делегированный трекинг прямых кликов по телефону и ссылкам в Telegram / ВКонтакте
     */
    let _goalTrackingBound = false;
    function initGoalTracking() {
        if (typeof document === 'undefined' || _goalTrackingBound) return;
        _goalTrackingBound = true;
        document.addEventListener('click', (e) => {
            const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!link || (link.dataset && link.dataset.vgTrack === 'skip')) return;
            const href = (link.getAttribute('href') || '').trim();
            if (!href) return;

            const page = (typeof window !== 'undefined' && window.location) ? window.location.pathname : '';
            const location = link.closest('.vg-quiz-skip')
                ? 'quiz_skip'
                : (link.closest('header, nav') ? 'header' : (link.closest('footer') ? 'footer' : 'page'));

            if (/^tel:/i.test(href)) {
                reachGoal('phone_click', { page, location });
                return;
            }
            if (/^https?:\/\/(t\.me|telegram\.me)\/voltgroup_spb/i.test(href)) {
                reachGoal('direct_chat_click', { channel: 'tg', page, location });
                reachGoal('direct_tg_click', { page, location });
                return;
            }
            if (/^https?:\/\/(vk\.me|vk\.com|vk\.ru)\/voltgroup_spb/i.test(href)) {
                reachGoal('direct_chat_click', { channel: 'vk', page, location });
                reachGoal('direct_vk_click', { page, location });
            }
        });
    }
    root.VG_INIT_GOAL_TRACKING = initGoalTracking;

    /**
     * Инициализация эластичной галереи в Hero (.elastic-gallery)
     * При наличии data-category подгружает случайные работы из gallery-config.json (статичные карточки остаются как fallback)
     */
    function initElasticGalleries() {
        if (typeof document === 'undefined') return;
        const galleries = document.querySelectorAll('.elastic-gallery');
        if (!galleries.length) return;

        function shortText(str, maxLen) {
            const clean = String(str || '').trim();
            if (clean.length <= maxLen) return clean;
            const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, '');
            return (cut || clean.slice(0, maxLen)) + '…';
        }

        function shuffle(arr) {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = a[i];
                a[i] = a[j];
                a[j] = tmp;
            }
            return a;
        }

        function normalizeGallerySrc(src, galleryUrl) {
            if (!src) return '';
            if (galleryUrl.indexOf('../') === 0 && src.indexOf('./') === 0) {
                return '../' + src.slice(2);
            }
            return src;
        }

        galleries.forEach((gallery) => {
            if (gallery.dataset.elasticInit === '1') return;
            gallery.dataset.elasticInit = '1';

            const items = Array.from(gallery.querySelectorAll('.elastic-item'));
            if (!items.length) return;

            function setActive(targetIdx) {
                items.forEach((el, idx) => {
                    const active = idx === targetIdx;
                    el.classList.toggle('is-active', active);
                    el.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
            }

            const hasHover = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: hover)').matches;
            items.forEach((item, idx) => {
                item.addEventListener('click', () => setActive(idx));
                item.addEventListener('focus', () => setActive(idx));
                if (hasHover) {
                    item.addEventListener('mouseenter', () => setActive(idx));
                }
            });

            // Случайная ротация карточек из gallery-config.json по категории
            const category = gallery.getAttribute('data-category') || '';
            const galleryUrl = gallery.getAttribute('data-gallery-url') || '../gallery/gallery-config.json';
            if (category && typeof fetch === 'function') {
                fetch(galleryUrl, { cache: 'no-cache' })
                    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
                    .then((data) => {
                        if (!Array.isArray(data)) return;
                        const pool = data.filter((it) => (it.category || 'install') === category);
                        if (pool.length < items.length) return;

                        const picked = shuffle(pool).slice(0, items.length);
                        picked.forEach((entry, idx) => {
                            const el = items[idx];
                            const photos = (Array.isArray(entry.images) && entry.images.length)
                                ? entry.images.filter(Boolean)
                                : (entry.image ? [entry.image] : []);
                            if (!photos.length) return;

                            const chosenSrc = photos[Math.floor(Math.random() * photos.length)];
                            const img = el.querySelector('img');
                            if (img) {
                                img.src = encodeURI(normalizeGallerySrc(chosenSrc, galleryUrl));
                                img.alt = entry.title || 'Выполненный объект VoltGroup';
                            }

                            const tagEl = el.querySelector('.elastic-tag');
                            if (tagEl) {
                                const firstBadge = Array.isArray(entry.badges) && entry.badges[0] ? entry.badges[0] : '';
                                tagEl.textContent = firstBadge || (category === 'commercial' ? 'Для бизнеса' : 'Квартиры и дома');
                            }

                            const titleEl = el.querySelector('.elastic-title');
                            if (titleEl) {
                                titleEl.textContent = shortText(entry.title || '', 42);
                            }

                            const metaEl = el.querySelector('.elastic-meta');
                            if (metaEl) {
                                metaEl.textContent = shortText(entry.description || '', 58);
                            }
                        });
                    })
                    .catch(() => {});
            }
        });
    }
    root.VG_INIT_ELASTIC_GALLERY = initElasticGalleries;

    function bootFrontHelpers() {
        initChatQuizzes();
        initGoalTracking();
        initElasticGalleries();
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', bootFrontHelpers);
        } else {
            bootFrontHelpers();
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            VG_API: root.VG_API,
            VG_COMPANY: root.VG_COMPANY,
            VG_PING_BACKEND: root.VG_PING_BACKEND,
            VG_GET_LEAD_SOURCE: root.VG_GET_LEAD_SOURCE,
            VG_COPY_TEXT: root.VG_COPY_TEXT,
            VG_REACH_GOAL: root.VG_REACH_GOAL,
            VG_OPEN_MESSENGER: root.VG_OPEN_MESSENGER,
            VG_INIT_CHAT_QUIZ: root.VG_INIT_CHAT_QUIZ,
            VG_INIT_GOAL_TRACKING: root.VG_INIT_GOAL_TRACKING,
            VG_INIT_ELASTIC_GALLERY: root.VG_INIT_ELASTIC_GALLERY
        };
    }
})();
