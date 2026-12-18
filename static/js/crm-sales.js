/**
 * VoltGroup CRM — Модуль Мини-CRM (Воронка B2B/B2C) и Дашборд показателей.
 * Работает поверх единой базы VG_CRM_DATA_V1 (/api/crm/data + localStorage)
 * без внешних графических библиотек и сборки.
 */
(function () {
    const root = typeof window !== 'undefined' ? window : global;

    const STAGES = [
        { id: 'new', title: 'Новая', dotClass: 'stage-dot-new' },
        { id: 'work', title: 'В работе', dotClass: 'stage-dot-work' },
        { id: 'proposal', title: 'Предложение', dotClass: 'stage-dot-proposal' },
        { id: 'closed', title: 'Закрыта', dotClass: 'stage-dot-closed' }
    ];

    const CHANNELS = [
        { id: 'Кухни', label: 'Кухни (Салоны/сборка)', color: '#10B981' },
        { id: 'Дизайнеры', label: 'Дизайнеры (1–3 чел.)', color: '#7B61FF' },
        { id: 'Потолки/Прорабы', label: 'Потолки и прорабы', color: '#00E5FF' },
        { id: 'Авито', label: 'Авито', color: '#3B82F6' },
        { id: 'Чаты ЖК', label: 'Чаты ЖК / TG', color: '#F59E0B' },
        { id: 'Сайт', label: 'Сайт / Поиск', color: '#EC4899' }
    ];

    const MODEL_CAMP = {
        '10% комиссия': 'ref10',
        'Обмен 1-к-1': 'swap',
        'Бонус -3000': 'bonus3k',
        'Прямой клиент': 'direct'
    };

    const MONTH_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

    function esc(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function isoOffset(baseIso, offsetDays) {
        const d = baseIso ? new Date(baseIso + 'T12:00:00') : new Date();
        d.setDate(d.getDate() + offsetDays);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function todayIso(refDate) {
        const d = refDate || new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function getInitials(name, title) {
        const src = (name || title || 'VG').trim();
        const parts = src.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return src.slice(0, 2).toUpperCase();
    }

    function formatShortDate(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
        const [, m, d] = iso.split('-');
        return `${Number(d)} ${MONTH_SHORT[Number(m) - 1] || m}`;
    }

    function getDueBadge(deal, refIso) {
        if (deal.stage === 'closed' || deal.nextDone) {
            return { text: 'Готово', cls: 'badge-done', key: 'done' };
        }
        if (!deal.nextDate) {
            return { text: 'Без даты', cls: 'badge-neutral', key: 'none' };
        }
        const today = refIso || todayIso();
        const tomorrow = isoOffset(today, 1);
        if (deal.nextDate < today) {
            return { text: 'Просрочено', cls: 'badge-overdue', key: 'overdue' };
        }
        if (deal.nextDate === today) {
            return { text: 'Сегодня', cls: 'badge-today', key: 'today' };
        }
        if (deal.nextDate === tomorrow) {
            return { text: 'Завтра', cls: 'badge-future', key: 'future' };
        }
        return { text: formatShortDate(deal.nextDate), cls: 'badge-future', key: 'future' };
    }

    function buildUtmUrl(deal) {
        const slug = (deal.utmSlug || '').trim() || ('p_' + String(deal.id || 'partner').replace(/[^a-zA-Z0-9_]/g, '').slice(-8));
        const camp = MODEL_CAMP[deal.commissionModel] || 'partner';
        return `https://voltgroup-spb.ru/estimate.html?utm_source=${encodeURIComponent(slug)}&utm_campaign=${encodeURIComponent(camp)}`;
    }

    function createDemoSeed(refIso) {
        const t = refIso || todayIso();
        const demoDeals = [
            {
                id: 'deal_demo_1',
                title: 'Студия «СеверДизайн»',
                contactName: 'Мария К.',
                phone: '+7 (921) 310-44-12',
                telegram: '@sever_design_spb',
                type: 'B2B',
                channel: 'Дизайнеры',
                stage: 'new',
                amount: 65000,
                commissionModel: 'Бонус -3000',
                meddpicc: 29,
                health: 'green',
                utmSlug: 'p_design_01',
                nextAction: 'Сделать ревизию плана электрики 2-к (ПУЭ-7)',
                nextDate: isoOffset(t, 1),
                nextDone: false,
                notes: 'Прислали план в ArchiCAD по ЖК Приморский. Нужен щит 36 мод., треки и ниша под БП 24В.',
                createdAt: isoOffset(t, -1),
                isDemo: true
            },
            {
                id: 'deal_demo_2',
                title: 'Салон «НордКухни» (Мурино)',
                contactName: 'Анна',
                phone: '+7 (911) 540-18-90',
                telegram: '@nordkuhni_spb',
                type: 'B2B',
                channel: 'Кухни',
                stage: 'work',
                amount: 42000,
                commissionModel: '10% комиссия',
                meddpicc: 32,
                health: 'green',
                utmSlug: 'p_kuhni_01',
                nextAction: 'Созвониться в 14:00 (тихий час) по схеме замера',
                nextDate: t,
                nextDone: false,
                notes: 'Менеджеры выдают схему розеток клиентам за 2 мес. до сборки. Хотят экспресс-окно 48 ч.',
                createdAt: isoOffset(t, -3),
                isDemo: true
            },
            {
                id: 'deal_demo_3',
                title: 'Бригада «EuroKRAAB СПб»',
                contactName: 'Денис С.',
                phone: '+7 (952) 201-77-31',
                telegram: '@kraab_spb',
                type: 'B2B',
                channel: 'Потолки/Прорабы',
                stage: 'work',
                amount: 42000,
                commissionModel: 'Обмен 1-к-1',
                meddpicc: 26,
                health: 'yellow',
                utmSlug: 'p_ceiling_01',
                nextAction: 'Отправить пример фототрасс из кабинета клиента',
                nextDate: isoOffset(t, -2),
                nextDone: false,
                notes: 'Световые линии и парящие потолки. Договорились не лезть в монтаж треков — мы готовим черновые трассы и БП.',
                createdAt: isoOffset(t, -4),
                isDemo: true
            },
            {
                id: 'deal_demo_4',
                title: 'ЖК «Авиатор», 1-к 41 м²',
                contactName: 'Павел',
                phone: '+7 (921) 884-12-09',
                telegram: '@pavel_aviator',
                type: 'B2C',
                channel: 'Авито',
                stage: 'proposal',
                amount: 42000,
                commissionModel: 'Прямой клиент',
                meddpicc: 0,
                health: 'green',
                utmSlug: 'avito_spb',
                nextAction: 'Согласовать дату замера щитка и линий под кухню',
                nextDate: isoOffset(t, 2),
                nextDone: false,
                notes: 'Считал в калькуляторе без предоплаты. У застройщика стоят 25А на розетках, нужен аудит ПУЭ-7.',
                createdAt: isoOffset(t, -2),
                isDemo: true
            },
            {
                id: 'deal_demo_5',
                title: 'Прораб Алексей (Кудрово)',
                contactName: 'Алексей В.',
                phone: '+7 (904) 615-33-08',
                telegram: '@prorab_kudrovo',
                type: 'B2B',
                channel: 'Потолки/Прорабы',
                stage: 'closed',
                amount: 48000,
                commissionModel: '10% комиссия',
                meddpicc: 35,
                health: 'green',
                utmSlug: 'p_prorab_01',
                nextAction: 'Сдача и чек НПД 6% переданы',
                nextDate: isoOffset(t, -1),
                nextDone: true,
                notes: 'Сдали черновую и щит без пыли. Чек ФНС выдан, выплачено 10% (4 800 ₽), запрошен 2-й объект.',
                createdAt: isoOffset(t, -5),
                isDemo: true
            }
        ];

        const demoMetrics = [
            { date: isoOffset(t, -5), touches: { 'Кухни': 3, 'Дизайнеры': 2, 'Потолки/Прорабы': 2, 'Авито': 8, 'Чаты ЖК': 6, 'Сайт': 12 }, isDemo: true },
            { date: isoOffset(t, -4), touches: { 'Кухни': 4, 'Дизайнеры': 3, 'Потолки/Прорабы': 3, 'Авито': 10, 'Чаты ЖК': 5, 'Сайт': 14 }, isDemo: true },
            { date: isoOffset(t, -3), touches: { 'Кухни': 4, 'Дизайнеры': 2, 'Потолки/Прорабы': 2, 'Авито': 9, 'Чаты ЖК': 8, 'Сайт': 11 }, isDemo: true },
            { date: isoOffset(t, -2), touches: { 'Кухни': 3, 'Дизайнеры': 4, 'Потолки/Прорабы': 3, 'Авито': 11, 'Чаты ЖК': 7, 'Сайт': 15 }, isDemo: true },
            { date: isoOffset(t, -1), touches: { 'Кухни': 5, 'Дизайнеры': 3, 'Потолки/Прорабы': 2, 'Авито': 12, 'Чаты ЖК': 9, 'Сайт': 18 }, isDemo: true },
            { date: t, touches: { 'Кухни': 4, 'Дизайнеры': 4, 'Потолки/Прорабы': 3, 'Авито': 14, 'Чаты ЖК': 10, 'Сайт': 21 }, isDemo: true }
        ];

        return { deals: demoDeals, dailyMetrics: demoMetrics };
    }

    function ensureSalesData(db, refIso) {
        if (!db || typeof db !== 'object') db = { objects: [] };
        if (!Array.isArray(db.objects)) db.objects = [];
        if (!db.crmMeta || typeof db.crmMeta !== 'object') {
            db.crmMeta = { demoCleared: false };
        }
        const hasDeals = Array.isArray(db.deals);
        const hasMetrics = Array.isArray(db.dailyMetrics);

        if (!hasDeals && !db.crmMeta.demoCleared) {
            const seed = createDemoSeed(refIso);
            db.deals = seed.deals;
            if (!hasMetrics) db.dailyMetrics = seed.dailyMetrics;
        } else {
            if (!hasDeals) db.deals = [];
            if (!hasMetrics) db.dailyMetrics = [];
        }
        return db;
    }

    function mergeServerDb(localDb, serverDb, refIso) {
        const localNorm = ensureSalesData(Object.assign({}, localDb || {}), refIso);
        if (!serverDb || typeof serverDb !== 'object') return localNorm;

        const serverMeta = serverDb.crmMeta && typeof serverDb.crmMeta === 'object' ? serverDb.crmMeta : localNorm.crmMeta;
        const acceptEmptyServerObjects = Boolean(serverMeta && serverMeta.objectsCleared === true && Array.isArray(serverDb.objects));
        const localHasOnlyDemo = (localNorm.objects || []).every(o => o && (o.isDemo || o.id === 'obj_1'));

        const merged = {
            objects: (Array.isArray(serverDb.objects) && (serverDb.objects.length > 0 || acceptEmptyServerObjects || localHasOnlyDemo))
                ? serverDb.objects
                : localNorm.objects,
            deals: Array.isArray(serverDb.deals) ? serverDb.deals : localNorm.deals,
            dailyMetrics: Array.isArray(serverDb.dailyMetrics) ? serverDb.dailyMetrics : localNorm.dailyMetrics,
            crmMeta: serverMeta
        };
        return ensureSalesData(merged, refIso);
    }

    function computePipelineKpis(deals, refIso) {
        const list = Array.isArray(deals) ? deals : [];
        let todayCount = 0;
        let overdueCount = 0;
        let activeTotalAmount = 0;
        let closedTotalAmount = 0;

        list.forEach(d => {
            const due = getDueBadge(d, refIso);
            if (due.key === 'today') todayCount++;
            if (due.key === 'overdue') overdueCount++;
            const amt = Number(d.amount) || 0;
            if (d.stage === 'closed') closedTotalAmount += amt;
            else activeTotalAmount += amt;
        });

        return {
            total: list.length,
            today: todayCount,
            overdue: overdueCount,
            activeAmount: activeTotalAmount,
            closedAmount: closedTotalAmount
        };
    }

    function computeDashboardStats(db, periodDays, refIso) {
        const today = refIso || todayIso();
        const cutoff = periodDays === 'all' ? '0000-00-00' : isoOffset(today, -(Number(periodDays) - 1));
        const metrics = (db.dailyMetrics || []).filter(m => m.date >= cutoff && m.date <= today)
            .slice().sort((a, b) => a.date.localeCompare(b.date));
        const deals = (db.deals || []).filter(d => (d.createdAt || today) >= cutoff);

        const dayMap = {};
        metrics.forEach(m => {
            const sumTouches = Object.values(m.touches || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
            dayMap[m.date] = { date: m.date, touches: sumTouches, leads: 0 };
        });

        const channelMap = {};
        CHANNELS.forEach(ch => {
            channelMap[ch.id] = { id: ch.id, label: ch.label, color: ch.color, touches: 0, leads: 0, closedAmount: 0 };
        });

        metrics.forEach(m => {
            Object.entries(m.touches || {}).forEach(([chId, val]) => {
                if (!channelMap[chId]) {
                    channelMap[chId] = { id: chId, label: chId, color: '#94A3B8', touches: 0, leads: 0, closedAmount: 0 };
                }
                channelMap[chId].touches += Number(val) || 0;
            });
        });

        deals.forEach(d => {
            const dt = d.createdAt || today;
            if (!dayMap[dt]) dayMap[dt] = { date: dt, touches: 0, leads: 0 };
            dayMap[dt].leads += 1;

            const chId = d.channel || 'Сайт';
            if (!channelMap[chId]) {
                channelMap[chId] = { id: chId, label: chId, color: '#94A3B8', touches: 0, leads: 0, closedAmount: 0 };
            }
            channelMap[chId].leads += 1;
            if (d.stage === 'closed') {
                channelMap[chId].closedAmount += Number(d.amount) || 0;
            }
        });

        const days = Object.values(dayMap).sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
        const channels = Object.values(channelMap).filter(c => c.touches > 0 || c.leads > 0)
            .sort((a, b) => (b.leads - a.leads) || (b.touches - a.touches));

        const totalTouches = channels.reduce((s, c) => s + c.touches, 0);
        const totalLeads = channels.reduce((s, c) => s + c.leads, 0);
        const conversion = totalTouches > 0 ? ((totalLeads / totalTouches) * 100) : 0;

        channels.forEach(c => {
            c.conv = c.touches > 0 ? ((c.leads / c.touches) * 100) : (c.leads > 0 ? 100 : 0);
            c.share = totalTouches > 0 ? ((c.touches / totalTouches) * 100) : (totalLeads > 0 ? (c.leads / totalLeads) * 100 : 0);
        });

        return { days, channels, totalTouches, totalLeads, conversion };
    }

    function csvCell(val) {
        const s = String(val === null || val === undefined ? '' : val).replace(/"/g, '""');
        return `"${s}"`;
    }

    function buildDealsCsv(deals) {
        const header = ['ID', 'Название / ЖК', 'Контакт', 'Телефон', 'Telegram', 'Тип', 'Канал', 'Этап', 'Бюджет (₽)', 'Модель расчёта', 'MEDDPICC', 'Здоровье', 'UTM Slug', 'Следующий шаг', 'Дата шага', 'Заметки'];
        const rows = [header.map(csvCell).join(';')];
        (deals || []).forEach(d => {
            rows.push([
                d.id, d.title, d.contactName, d.phone, d.telegram, d.type, d.channel,
                d.stage, d.amount, d.commissionModel, d.meddpicc, d.health,
                d.utmSlug, d.nextAction, d.nextDate, d.notes
            ].map(csvCell).join(';'));
        });
        return '\uFEFF' + rows.join('\r\n');
    }

    function buildChannelsCsv(stats) {
        const header = ['Канал', 'Касания / Визиты', 'Заявки', 'Конверсия (%)', 'Закрытая выручка (₽)'];
        const rows = [header.map(csvCell).join(';')];
        (stats.channels || []).forEach(c => {
            rows.push([
                c.label, c.touches, c.leads, c.conv.toFixed(1).replace('.', ','), c.closedAmount
            ].map(csvCell).join(';'));
        });
        return '\uFEFF' + rows.join('\r\n');
    }

    // ============================================================
    // UI-контроллер в браузере
    // ============================================================
    let state = {
        activeView: 'pipeline',
        selectedDealId: null,
        chartMetric: 'touches', // 'touches' | 'leads'
        periodDays: '14',
        dragDealId: null
    };

    const VIEW_TITLES = {
        pipeline: ['Воронка и ближайшие контакты', 'Канбан сделок и B2B-партнёров'],
        deals: ['Все заявки и сделки', 'Реестр обращений с фильтрацией'],
        contacts: ['B2B-партнёры и контакты', 'MEDDPICC, здоровье и персональные UTM-ссылки'],
        dashboard: ['Дашборд показателей', 'Сводка по каналам привлечения и конверсия'],
        objects: ['Объекты и смены', 'Трекинг работ на объекте, расчёт смены и оплаты'],
        export: ['Экспорт и резервные копии', 'Выгрузка CSV в Excel и JSON-бэкап базы'],
        settings: ['Настройки VoltGroup CRM', 'Тема оформления, демо-данные и параметры']
    };

    function getHostDb() {
        if (typeof root.getDb === 'function') {
            const db = ensureSalesData(root.getDb());
            return db;
        }
        return ensureSalesData({ objects: [] });
    }

    function persistHostDb(db) {
        if (typeof root.saveDb === 'function') {
            root.saveDb(db);
        }
    }

    function showToast(msg) {
        const el = document.getElementById('crm-toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(el._timer);
        el._timer = setTimeout(() => el.classList.remove('show'), 2600);
    }

    function applyTheme(theme) {
        const t = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', t);
        localStorage.setItem('VG_CRM_THEME', t);
        const btn = document.getElementById('theme-toggle-btn');
        if (btn) btn.textContent = t === 'light' ? 'Тёмная тема' : 'Светлая тема';
        const sel = document.getElementById('settings-theme-select');
        if (sel) sel.value = t;
    }

    function toggleTheme() {
        const curr = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(curr === 'dark' ? 'light' : 'dark');
    }

    function switchView(viewId) {
        if (!VIEW_TITLES[viewId]) viewId = 'pipeline';
        state.activeView = viewId;

        document.querySelectorAll('.crm-view').forEach(el => {
            el.classList.toggle('active', el.id === 'view-' + viewId);
        });
        document.querySelectorAll('.nav-item[data-view], .mobile-nav-btn[data-view]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-view') === viewId);
        });

        const [title, sub] = VIEW_TITLES[viewId];
        const hTitle = document.getElementById('header-view-title');
        const hSub = document.getElementById('header-view-sub');
        if (hTitle) hTitle.textContent = title;
        if (hSub) hSub.textContent = sub;

        const shiftBar = document.getElementById('shift-bar');
        if (shiftBar) shiftBar.classList.toggle('visible', viewId === 'objects');
        document.body.classList.toggle('has-shift-bar', viewId === 'objects');

        renderAllSalesViews();
    }

    function renderAllSalesViews() {
        const db = getHostDb();
        updateSidebarBadges(db);
        if (state.activeView === 'pipeline') renderPipeline(db);
        if (state.activeView === 'deals') renderDealsTable(db);
        if (state.activeView === 'contacts') renderContactsView(db);
        if (state.activeView === 'dashboard') renderDashboard(db);
    }

    function updateSidebarBadges(db) {
        const dCount = document.getElementById('nav-count-deals');
        const b2bCount = document.getElementById('nav-count-contacts');
        const oCount = document.getElementById('nav-count-objects');
        if (dCount) dCount.textContent = (db.deals || []).length;
        if (b2bCount) b2bCount.textContent = (db.deals || []).filter(d => d.type === 'B2B').length;
        if (oCount) oCount.textContent = (db.objects || []).length;
    }

    function renderPipeline(db) {
        const deals = db.deals || [];
        const kpis = computePipelineKpis(deals);

        const elTotal = document.getElementById('kpi-total-deals');
        const elToday = document.getElementById('kpi-today-deals');
        const elOverdue = document.getElementById('kpi-overdue-deals');
        if (elTotal) elTotal.textContent = kpis.total;
        if (elToday) elToday.textContent = kpis.today;
        if (elOverdue) elOverdue.textContent = kpis.overdue;

        if (!state.selectedDealId || !deals.find(d => d.id === state.selectedDealId)) {
            state.selectedDealId = deals.length > 0 ? deals[0].id : null;
        }

        // Канбан 4 колонки
        const board = document.getElementById('kanban-board');
        if (board) {
            board.innerHTML = STAGES.map(st => {
                const colDeals = deals.filter(d => d.stage === st.id);
                const cardsHtml = colDeals.length === 0
                    ? `<div style="font-size:0.78rem; color:var(--text-subtle); padding:16px 6px; text-align:center;">Пусто — перетащите карточку</div>`
                    : colDeals.map(d => {
                        const due = getDueBadge(d);
                        const isSel = d.id === state.selectedDealId;
                        return `
                            <div class="deal-card ${isSel ? 'selected' : ''}" draggable="true" data-deal-id="${esc(d.id)}">
                                <div class="deal-card-title">${esc(d.title)}</div>
                                <div class="deal-card-action">${esc(d.nextAction || d.channel)}</div>
                                <div class="deal-card-meta">
                                    <span class="badge ${due.cls}">${esc(due.text)}</span>
                                    <span class="deal-amount">${(Number(d.amount) || 0).toLocaleString('ru-RU')} ₽</span>
                                </div>
                                <div class="deal-card-foot">
                                    <span class="avatar-initials" title="${esc(d.contactName)}">${esc(getInitials(d.contactName, d.title))}</span>
                                    <span class="link-open">Открыть →</span>
                                </div>
                            </div>`;
                    }).join('');

                return `
                    <div class="kanban-col" data-stage="${st.id}">
                        <div class="kanban-col-head">
                            <span class="kanban-col-title"><span class="stage-dot ${st.dotClass}"></span>${esc(st.title)}</span>
                            <span class="kanban-col-count">${colDeals.length}</span>
                        </div>
                        ${cardsHtml}
                    </div>`;
            }).join('');

            bindKanbanEvents(board);
        }

        // Ближайшие контакты (просрочено + сегодня + завтра)
        const upcomingEl = document.getElementById('upcoming-contacts-list');
        if (upcomingEl) {
            const activeContacts = deals
                .filter(d => d.stage !== 'closed')
                .slice()
                .sort((a, b) => (a.nextDate || '9999-99-99').localeCompare(b.nextDate || '9999-99-99'))
                .slice(0, 5);

            if (activeContacts.length === 0) {
                upcomingEl.innerHTML = `<div style="font-size:0.84rem; color:var(--text-muted); padding:14px 0;">Активных напоминаний нет. Добавьте новую заявку!</div>`;
            } else {
                upcomingEl.innerHTML = activeContacts.map(d => {
                    const due = getDueBadge(d);
                    return `
                        <div class="contact-task-item" data-select-deal="${esc(d.id)}">
                            <div class="contact-task-left">
                                <input type="checkbox" class="contact-task-check" ${d.nextDone ? 'checked' : ''} data-toggle-done="${esc(d.id)}">
                                <div>
                                    <div style="font-weight:700; font-size:0.86rem; color:var(--text-strong);">${esc(d.title)}</div>
                                    <div style="font-size:0.77rem; color:var(--text-muted);">${esc(d.nextAction || 'Связаться')}</div>
                                </div>
                            </div>
                            <span class="badge ${due.cls}">${esc(due.text)}</span>
                        </div>`;
                }).join('');
            }
        }

        // Карточка выбранной заявки (правый нижний блок)
        const detailEl = document.getElementById('selected-deal-card');
        if (detailEl) {
            const sel = deals.find(d => d.id === state.selectedDealId);
            if (!sel) {
                detailEl.innerHTML = `<div style="font-size:0.86rem; color:var(--text-muted); padding:16px 0;">Выберите карточку на доске или создайте новую заявку.</div>`;
            } else {
                const due = getDueBadge(sel);
                const stageObj = STAGES.find(s => s.id === sel.stage) || STAGES[0];
                const healthLabel = sel.health === 'green' ? '🟢 Green' : sel.health === 'yellow' ? '🟡 Yellow' : '🔴 Red';
                const linkedObj = (db.objects || []).find(o => o.sourceDealId === sel.id);
                const objBtnLabel = linkedObj ? 'Открыть объект →' : '→ В объекты';
                detailEl.innerHTML = `
                    <div class="detail-panel-head">
                        <div>
                            <div style="font-family:var(--font-heading); font-size:0.95rem; font-weight:700; color:var(--text-strong);">Карточка · ${esc(sel.title)}</div>
                            <div style="font-size:0.77rem; color:var(--text-muted); margin-top:3px;">${esc(sel.type)} · ${esc(sel.channel)} · Этап: <b>${esc(stageObj.title)}</b>${linkedObj ? ' · <span style="color:var(--accent-emerald);">🔗 Есть объект</span>' : ''}</div>
                        </div>
                        <span class="badge ${due.cls}">${esc(due.text)}</span>
                    </div>
                    <div class="detail-notes">${esc(sel.notes || 'Заметки пока не добавлены.')}</div>
                    <div class="detail-info-grid">
                        <div class="detail-info-cell"><span>Контакт и связь</span><b>${esc(sel.contactName || '—')}</b> · ${esc(sel.telegram || sel.phone || '—')}</div>
                        <div class="detail-info-cell"><span>Модель / Бюджет</span><b>${(Number(sel.amount) || 0).toLocaleString('ru-RU')} ₽</b> · ${esc(sel.commissionModel)}</div>
                        <div class="detail-info-cell"><span>MEDDPICC / Здоровье</span>${sel.type === 'B2B' ? `<b>${Number(sel.meddpicc) || 0}/40</b> · ` : ''}${healthLabel}</div>
                        <div class="detail-info-cell"><span>UTM-метка</span><code>${esc(sel.utmSlug || '—')}</code></div>
                    </div>
                    <div class="detail-next-box">
                        <div>
                            <div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.06em; color:var(--text-subtle); font-weight:700;">Следующий шаг</div>
                            <div style="font-size:0.84rem; font-weight:600; color:var(--text-strong); margin-top:2px;">${esc(sel.nextAction || 'Не задан')} (${esc(formatShortDate(sel.nextDate) || '—')})</div>
                        </div>
                        <div style="display:flex; gap:6px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.copyDealUtm('${esc(sel.id)}')">Копировать UTM</button>
                            <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.openDealModal('${esc(sel.id)}')">Изменить</button>
                            <button type="button" class="btn btn-emerald btn-sm" onclick="VG_CRM_SALES.convertDealToObject('${esc(sel.id)}')">${objBtnLabel}</button>
                        </div>
                    </div>`;
            }
        }
    }

    function bindKanbanEvents(board) {
        board.querySelectorAll('.deal-card').forEach(card => {
            card.addEventListener('click', () => {
                state.selectedDealId = card.getAttribute('data-deal-id');
                renderPipeline(getHostDb());
            });
            card.addEventListener('dragstart', e => {
                state.dragDealId = card.getAttribute('data-deal-id');
                card.classList.add('dragging');
                if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
            });
            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                board.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over'));
            });
        });

        board.querySelectorAll('.kanban-col').forEach(col => {
            col.addEventListener('dragover', e => {
                e.preventDefault();
                col.classList.add('drag-over');
            });
            col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
            col.addEventListener('drop', e => {
                e.preventDefault();
                col.classList.remove('drag-over');
                const newStage = col.getAttribute('data-stage');
                if (!state.dragDealId || !newStage) return;
                const db = getHostDb();
                const deal = db.deals.find(d => d.id === state.dragDealId);
                if (deal && deal.stage !== newStage) {
                    deal.stage = newStage;
                    if (newStage === 'closed') deal.nextDone = true;

                    const linkedBefore = (db.objects || []).find(o => o.sourceDealId === deal.id);
                    const shouldSyncObj = Boolean(linkedBefore) || (deal.type === 'B2C' && (newStage === 'work' || newStage === 'closed'));
                    if (shouldSyncObj) {
                        syncObjectFromDeal(db, deal);
                    }

                    persistHostDb(db);
                    if (shouldSyncObj && typeof root.initApp === 'function') {
                        root.initApp();
                    } else {
                        renderAllSalesViews();
                    }
                    if (!linkedBefore && shouldSyncObj) {
                        showToast('Этап обновлён · объект создан в «Объекты и смены»');
                    } else if (linkedBefore) {
                        showToast('Этап и объект обновлены');
                    } else {
                        showToast('Этап обновлён');
                    }
                }
                state.dragDealId = null;
            });
        });
    }

    function renderDealsTable(db) {
        const tbody = document.getElementById('deals-table-body');
        if (!tbody) return;

        const q = (document.getElementById('filter-deals-search')?.value || '').trim().toLowerCase();
        const stFilter = document.getElementById('filter-deals-stage')?.value || 'all';
        const chFilter = document.getElementById('filter-deals-channel')?.value || 'all';

        const filtered = (db.deals || []).filter(d => {
            if (stFilter !== 'all' && d.stage !== stFilter) return false;
            if (chFilter !== 'all' && d.channel !== chFilter) return false;
            if (q) {
                const hay = `${d.title} ${d.contactName} ${d.notes} ${d.telegram} ${d.phone}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--text-muted);">Совпадений не найдено</td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(d => {
            const st = STAGES.find(s => s.id === d.stage) || STAGES[0];
            const due = getDueBadge(d);
            const linkedObj = (db.objects || []).find(o => o.sourceDealId === d.id);
            return `
                <tr>
                    <td><b>${esc(d.title)}</b>${linkedObj ? ' <span class="badge badge-done" title="Синхронизирован с разделом Объекты и смены">🔗 Объект</span>' : ''}<div style="font-size:0.74rem; color:var(--text-muted);">${esc(d.contactName)} · ${esc(d.telegram || d.phone || '')}</div></td>
                    <td><span class="badge badge-neutral">${esc(d.type)} · ${esc(d.channel)}</span></td>
                    <td>${esc(st.title)}</td>
                    <td style="font-family:var(--font-heading); font-weight:700;">${(Number(d.amount) || 0).toLocaleString('ru-RU')} ₽</td>
                    <td><span class="badge ${due.cls}">${esc(due.text)}</span> <span style="font-size:0.76rem; color:var(--text-muted);">${esc(d.nextAction)}</span></td>
                    <td>${esc(d.commissionModel)}</td>
                    <td style="white-space:nowrap;">
                        ${linkedObj ? `<button type="button" class="btn btn-emerald btn-sm" onclick="VG_CRM_SALES.convertDealToObject('${esc(d.id)}')" title="Открыть объект">Объект</button> ` : ''}<button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.openDealModal('${esc(d.id)}')">Ред.</button>
                    </td>
                </tr>`;
        }).join('');
    }

    function renderContactsView(db) {
        const tbody = document.getElementById('contacts-table-body');
        if (!tbody) return;

        const partners = (db.deals || []).filter(d => d.type === 'B2B');
        if (partners.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">Пока нет B2B-партнёров. Добавьте контакт с типом B2B.</td></tr>`;
            return;
        }

        tbody.innerHTML = partners.map(d => {
            const healthCls = d.health === 'green' ? 'badge-done' : d.health === 'yellow' ? 'badge-today' : 'badge-overdue';
            const healthText = d.health === 'green' ? 'Green' : d.health === 'yellow' ? 'Yellow' : 'Red';
            return `
                <tr>
                    <td><b>${esc(d.title)}</b><div style="font-size:0.74rem; color:var(--text-muted);">${esc(d.contactName)} · ${esc(d.telegram || d.phone)}</div></td>
                    <td>${esc(d.channel)}</td>
                    <td>${esc(d.commissionModel)}</td>
                    <td><b>${Number(d.meddpicc) || 0}/40</b></td>
                    <td><span class="badge ${healthCls}">${healthText}</span></td>
                    <td style="white-space:nowrap;">
                        <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.copyDealUtm('${esc(d.id)}')">UTM-ссылка</button>
                        <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.openDealModal('${esc(d.id)}')">Открыть</button>
                    </td>
                </tr>`;
        }).join('');
    }

    function renderDashboard(db) {
        const stats = computeDashboardStats(db, state.periodDays);

        const elT = document.getElementById('dash-total-touches');
        const elL = document.getElementById('dash-total-leads');
        const elC = document.getElementById('dash-conversion');
        if (elT) elT.textContent = stats.totalTouches.toLocaleString('ru-RU');
        if (elL) elL.textContent = stats.totalLeads.toLocaleString('ru-RU');
        if (elC) elC.textContent = stats.conversion.toFixed(1).replace('.', ',') + ' %';

        // 1. Столбчатая SVG-диаграмма (динамика по дням)
        const barHost = document.getElementById('dash-bar-chart');
        if (barHost) {
            const days = stats.days;
            if (days.length === 0) {
                barHost.innerHTML = `<div style="padding:40px; text-align:center; color:var(--text-muted); font-size:0.84rem;">Нет данных за выбранный период. Нажмите «+ Записать день».</div>`;
            } else {
                const metricKey = state.chartMetric === 'leads' ? 'leads' : 'touches';
                const maxVal = Math.max(1, ...days.map(d => d[metricKey]));
                const W = 540;
                const H = 215;
                const padL = 20;
                const padR = 20;
                const padTop = 28;
                const padBot = 30;
                const plotW = W - padL - padR;
                const plotH = H - padTop - padBot;
                const step = plotW / days.length;
                const barW = Math.min(44, step * 0.56);

                const barsSvg = days.map((d, i) => {
                    const val = d[metricKey];
                    const h = Math.max(4, (val / maxVal) * plotH);
                    const x = padL + i * step + (step - barW) / 2;
                    const y = padTop + (plotH - h);
                    const isLast = i === days.length - 1;
                    const fill = isLast ? 'var(--accent-blue)' : 'rgba(59, 130, 246, 0.55)';
                    return `
                        <g>
                            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${fill}" />
                            <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" fill="var(--text-strong)" font-size="11" font-weight="700">${val}</text>
                            <text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="10">${esc(formatShortDate(d.date))}</text>
                        </g>`;
                }).join('');

                barHost.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">${barsSvg}</svg>`;
            }
        }

        // 2. Кольцевая SVG-диаграмма (доли каналов — показываем все активные каналы, чтобы сумма совпадала с KPI)
        const donutHost = document.getElementById('dash-donut-chart');
        if (donutHost) {
            const topChannels = stats.channels.slice(0, 6);
            if (stats.channels.length > 6) {
                const restTouches = stats.channels.slice(6).reduce((s, c) => s + (c.touches || c.leads), 0);
                if (restTouches > 0) {
                    topChannels.push({ id: 'Прочие', label: 'Прочие', color: '#64748B', touches: restTouches, leads: 0 });
                }
            }
            const totalForDonut = topChannels.reduce((s, c) => s + (c.touches || c.leads), 0);
            if (totalForDonut === 0) {
                donutHost.innerHTML = `<div style="padding:40px; text-align:center; color:var(--text-muted); font-size:0.84rem;">Добавьте касания или заявки</div>`;
            } else {
                const R = 56;
                const C = 2 * Math.PI * R;
                let offset = 0;
                const segs = topChannels.map(ch => {
                    const val = ch.touches || ch.leads;
                    const len = (val / totalForDonut) * C;
                    const seg = `<circle cx="75" cy="75" r="${R}" fill="transparent" stroke="${ch.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="-${offset.toFixed(2)}" transform="rotate(-90 75 75)" />`;
                    offset += len;
                    return seg;
                }).join('');

                const legend = topChannels.map(ch => {
                    const val = ch.touches || ch.leads;
                    const pct = Math.round((val / totalForDonut) * 100);
                    return `
                        <div class="legend-item">
                            <span class="legend-left"><span class="legend-dot" style="background:${ch.color};"></span>${esc(ch.id)}</span>
                            <b style="color:var(--text-strong);">${pct}%</b>
                        </div>`;
                }).join('');

                donutHost.innerHTML = `
                    <div class="donut-wrap">
                        <svg width="150" height="150" viewBox="0 0 150 150">
                            ${segs}
                            <text x="75" y="72" text-anchor="middle" fill="var(--text-strong)" font-size="18" font-weight="800" font-family="Unbounded, sans-serif">${totalForDonut}</text>
                            <text x="75" y="90" text-anchor="middle" fill="var(--text-muted)" font-size="11">касаний</text>
                        </svg>
                        <div class="donut-legend">${legend}</div>
                    </div>`;
            }
        }

        // 3. Таблица сравнения каналов
        const chTbody = document.getElementById('dash-channels-body');
        if (chTbody) {
            if (stats.channels.length === 0) {
                chTbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--text-muted);">Нет записей</td></tr>`;
            } else {
                chTbody.innerHTML = stats.channels.map(c => {
                    const pillCls = c.conv >= 10 ? 'badge-done' : c.conv >= 5 ? 'badge-future' : 'badge-today';
                    return `
                        <tr>
                            <td><span class="legend-dot" style="background:${c.color}; display:inline-block; margin-right:8px;"></span><b>${esc(c.label)}</b></td>
                            <td>${c.touches.toLocaleString('ru-RU')}</td>
                            <td><b>${c.leads}</b></td>
                            <td>${c.closedAmount.toLocaleString('ru-RU')} ₽</td>
                            <td><span class="badge ${pillCls}">${c.conv.toFixed(1).replace('.', ',')} %</span></td>
                        </tr>`;
                }).join('');
            }
        }
    }

    // Модальное окно создания / редактирования сделки
    function syncObjectFromDeal(db, deal) {
        if (!db || !deal) return null;
        if (!Array.isArray(db.objects)) db.objects = [];
        let obj = db.objects.find(o => o.sourceDealId === deal.id);
        const targetStage = deal.stage === 'closed' ? 'Сдача объекта / Акт' : 'Завоз материалов';
        const phoneVal = deal.phone || deal.telegram || '';
        const amountVal = Number(deal.amount) || 0;

        if (obj) {
            obj.name = deal.title || obj.name;
            obj.client = deal.contactName || '';
            obj.phone = phoneVal;
            if (!Array.isArray(obj.tasks) || obj.tasks.length === 0) {
                obj.totalSum = amountVal;
            }
            if (deal.stage === 'closed' && obj.stage !== 'Сдача объекта / Акт') {
                obj.stage = 'Сдача объекта / Акт';
            }
        } else {
            obj = {
                id: 'obj_' + Date.now(),
                sourceDealId: deal.id,
                name: deal.title || 'Новый объект',
                client: deal.contactName || '',
                phone: phoneVal,
                stage: targetStage,
                totalSum: amountVal,
                progress: 0,
                tasks: [],
                payments: [],
                isDemo: false
            };
            db.objects.unshift(obj);
            db.crmMeta = Object.assign({}, db.crmMeta, { objectsCleared: false });
        }
        return obj;
    }

    function syncDealFromObject(db, obj, channel) {
        if (!db || !obj) return null;
        if (!Array.isArray(db.deals)) db.deals = [];
        let deal = obj.sourceDealId ? db.deals.find(d => d.id === obj.sourceDealId) : null;

        let computedAmount = Number(obj.totalSum) || 0;
        if (Array.isArray(obj.tasks) && obj.tasks.length > 0) {
            let pSum = 0;
            let dSum = 0;
            obj.tasks.forEach(t => {
                pSum += (Number(t.price) || 0) * (Number(t.plan) || 0);
                dSum += (Number(t.price) || 0) * (Number(t.done) || 0);
            });
            computedAmount = Math.max(pSum, dSum);
        }

        const mappedStage = obj.stage === 'Сдача объекта / Акт' ? 'closed' : 'work';

        if (deal) {
            deal.title = obj.name || deal.title;
            deal.contactName = obj.client || '';
            deal.phone = obj.phone || deal.phone || '';
            if (computedAmount > 0) deal.amount = computedAmount;
            deal.stage = mappedStage;
            if (mappedStage === 'closed') deal.nextDone = true;
            if (channel) deal.channel = channel;
            deal.nextAction = obj.stage || deal.nextAction;
            obj.sourceDealId = deal.id;
        } else {
            deal = {
                id: 'deal_' + Date.now(),
                title: obj.name || 'Объект',
                contactName: obj.client || '',
                phone: obj.phone || '',
                telegram: '',
                type: 'B2C',
                channel: channel || 'Авито',
                stage: mappedStage,
                amount: computedAmount,
                commissionModel: 'Прямой клиент',
                meddpicc: 0,
                health: 'green',
                utmSlug: '',
                nextAction: obj.stage || 'В работе',
                nextDate: todayIso(),
                nextDone: mappedStage === 'closed',
                notes: '',
                createdAt: todayIso(),
                isDemo: false
            };
            db.deals.unshift(deal);
            obj.sourceDealId = deal.id;
        }
        return deal;
    }

    function focusDeal(dealId) {
        state.selectedDealId = dealId;
        switchView('pipeline');
    }

    function openDealModal(dealId) {
        const db = getHostDb();
        const deal = dealId ? db.deals.find(d => d.id === dealId) : null;

        document.getElementById('deal-modal-title').textContent = deal ? 'Редактировать заявку' : '+ Новая заявка / партнёр';
        document.getElementById('deal-id-input').value = deal ? deal.id : '';
        document.getElementById('deal-title-input').value = deal ? deal.title : '';
        document.getElementById('deal-contact-input').value = deal ? deal.contactName : '';
        document.getElementById('deal-phone-input').value = deal ? deal.phone : '';
        document.getElementById('deal-tg-input').value = deal ? deal.telegram : '';
        document.getElementById('deal-type-input').value = deal ? deal.type : 'B2B';
        document.getElementById('deal-channel-input').value = deal ? deal.channel : 'Кухни';
        document.getElementById('deal-stage-input').value = deal ? deal.stage : 'new';
        document.getElementById('deal-amount-input').value = deal ? deal.amount : 42000;
        document.getElementById('deal-model-input').value = deal ? deal.commissionModel : '10% комиссия';
        document.getElementById('deal-meddpicc-input').value = deal ? (deal.meddpicc || 0) : 28;
        document.getElementById('deal-health-input').value = deal ? deal.health : 'green';
        document.getElementById('deal-utm-input').value = deal ? deal.utmSlug : '';
        document.getElementById('deal-next-action-input').value = deal ? deal.nextAction : '';
        document.getElementById('deal-next-date-input').value = deal ? (deal.nextDate || todayIso()) : todayIso();
        document.getElementById('deal-notes-input').value = deal ? deal.notes : '';

        const linkedObj = deal ? (db.objects || []).find(o => o.sourceDealId === deal.id) : null;
        const syncCb = document.getElementById('deal-sync-object');
        const syncHint = document.getElementById('deal-sync-object-hint');
        if (syncCb) {
            delete syncCb.dataset.userTouched;
            syncCb.checked = Boolean(linkedObj);
        }
        if (syncHint) {
            syncHint.textContent = linkedObj
                ? `Уже связан с объектом «${linkedObj.name}» — изменения обновят его автоматически.`
                : 'Создаст объект в «Объекты и смены» сразу при сохранении, без повторного ввода.';
        }

        const delBtn = document.getElementById('deal-delete-btn');
        if (delBtn) delBtn.style.display = deal ? 'inline-flex' : 'none';

        document.getElementById('modal-deal').classList.add('active');
    }

    function saveDealForm() {
        const title = document.getElementById('deal-title-input').value.trim();
        if (!title) {
            alert('Укажите название объекта или партнёра');
            return;
        }
        const id = document.getElementById('deal-id-input').value.trim();
        const db = getHostDb();
        const existing = id ? db.deals.find(d => d.id === id) : null;

        const payload = {
            id: existing ? existing.id : ('deal_' + Date.now()),
            title,
            contactName: document.getElementById('deal-contact-input').value.trim(),
            phone: document.getElementById('deal-phone-input').value.trim(),
            telegram: document.getElementById('deal-tg-input').value.trim(),
            type: document.getElementById('deal-type-input').value,
            channel: document.getElementById('deal-channel-input').value,
            stage: document.getElementById('deal-stage-input').value,
            amount: Number(document.getElementById('deal-amount-input').value) || 0,
            commissionModel: document.getElementById('deal-model-input').value,
            meddpicc: Math.max(0, Math.min(40, Number(document.getElementById('deal-meddpicc-input').value) || 0)),
            health: document.getElementById('deal-health-input').value,
            utmSlug: document.getElementById('deal-utm-input').value.trim(),
            nextAction: document.getElementById('deal-next-action-input').value.trim(),
            nextDate: document.getElementById('deal-next-date-input').value,
            nextDone: existing ? (document.getElementById('deal-stage-input').value === 'closed' ? true : existing.nextDone) : false,
            notes: document.getElementById('deal-notes-input').value.trim(),
            createdAt: existing ? existing.createdAt : todayIso(),
            isDemo: false
        };

        let targetDeal;
        if (existing) {
            Object.assign(existing, payload);
            targetDeal = existing;
        } else {
            db.deals.unshift(payload);
            state.selectedDealId = payload.id;
            targetDeal = payload;
        }

        const linkedBefore = Boolean((db.objects || []).find(o => o.sourceDealId === targetDeal.id));
        const syncChecked = Boolean(document.getElementById('deal-sync-object')?.checked);
        const didSyncObj = syncChecked || linkedBefore;
        if (didSyncObj) {
            syncObjectFromDeal(db, targetDeal);
        }

        persistHostDb(db);
        document.getElementById('modal-deal').classList.remove('active');
        if (didSyncObj && typeof root.initApp === 'function') {
            root.initApp();
        } else {
            renderAllSalesViews();
        }
        if (didSyncObj && !linkedBefore) {
            showToast(existing ? 'Заявка обновлена · создан объект' : 'Заявка и объект созданы');
        } else {
            showToast(existing ? 'Заявка обновлена' : 'Новая заявка добавлена');
        }
    }

    function deleteCurrentDeal() {
        const id = document.getElementById('deal-id-input').value.trim();
        if (!id || !confirm('Удалить эту заявку из воронки?')) return;
        const db = getHostDb();
        db.deals = db.deals.filter(d => d.id !== id);
        if (state.selectedDealId === id) state.selectedDealId = null;
        persistHostDb(db);
        document.getElementById('modal-deal').classList.remove('active');
        renderAllSalesViews();
        showToast('Заявка удалена');
    }

    function openDailyMetricModal() {
        document.getElementById('metric-date-input').value = todayIso();
        const db = getHostDb();
        const existing = (db.dailyMetrics || []).find(m => m.date === todayIso());
        const t = existing ? existing.touches : {};
        document.getElementById('m-kuhni').value = t['Кухни'] || 0;
        document.getElementById('m-design').value = t['Дизайнеры'] || 0;
        document.getElementById('m-ceiling').value = t['Потолки/Прорабы'] || 0;
        document.getElementById('m-avito').value = t['Авито'] || 0;
        document.getElementById('m-chats').value = t['Чаты ЖК'] || 0;
        document.getElementById('m-site').value = t['Сайт'] || 0;
        document.getElementById('modal-daily-metric').classList.add('active');
    }

    function saveDailyMetric() {
        const dt = document.getElementById('metric-date-input').value || todayIso();
        const db = getHostDb();
        const touches = {
            'Кухни': Number(document.getElementById('m-kuhni').value) || 0,
            'Дизайнеры': Number(document.getElementById('m-design').value) || 0,
            'Потолки/Прорабы': Number(document.getElementById('m-ceiling').value) || 0,
            'Авито': Number(document.getElementById('m-avito').value) || 0,
            'Чаты ЖК': Number(document.getElementById('m-chats').value) || 0,
            'Сайт': Number(document.getElementById('m-site').value) || 0
        };
        const existing = db.dailyMetrics.find(m => m.date === dt);
        if (existing) {
            existing.touches = touches;
            existing.isDemo = false;
        } else {
            db.dailyMetrics.push({ date: dt, touches, isDemo: false });
        }
        persistHostDb(db);
        document.getElementById('modal-daily-metric').classList.remove('active');
        renderAllSalesViews();
        showToast('Дневная статистика сохранена');
    }

    function copyDealUtm(dealId) {
        const db = getHostDb();
        const deal = db.deals.find(d => d.id === dealId);
        if (!deal) return;
        const url = buildUtmUrl(deal);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => showToast('UTM-ссылка скопирована'))
                .catch(() => prompt('Скопируйте ссылку:', url));
        } else {
            prompt('Скопируйте ссылку:', url);
        }
    }

    function convertDealToObject(dealId) {
        const db = getHostDb();
        const deal = db.deals.find(d => d.id === dealId);
        if (!deal) return;

        const existedBefore = Boolean((db.objects || []).find(o => o.sourceDealId === deal.id));
        const obj = syncObjectFromDeal(db, deal);
        const objId = obj ? obj.id : null;
        if (!existedBefore) {
            deal.stage = 'closed';
            deal.nextDone = true;
            persistHostDb(db);
        }

        if (typeof root.initApp === 'function') {
            if (typeof root.switchObject === 'function' && objId) {
                root.initApp();
                root.switchObject(objId);
            }
        }
        switchView('objects');
        showToast(existedBefore ? 'Открыт связанный объект' : 'Объект создан и открыт в сменах');
    }

    function downloadTextFile(filename, content, mime) {
        const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function exportDealsCsv() {
        const db = getHostDb();
        downloadTextFile(`voltgroup_deals_${todayIso()}.csv`, buildDealsCsv(db.deals), 'text/csv;charset=utf-8');
        showToast('CSV заявок выгружен');
    }

    function exportDashboardCsv() {
        const db = getHostDb();
        const stats = computeDashboardStats(db, state.periodDays);
        downloadTextFile(`voltgroup_channels_${todayIso()}.csv`, buildChannelsCsv(stats), 'text/csv;charset=utf-8');
        showToast('CSV сводки каналов выгружен');
    }

    function clearDemoData() {
        if (!confirm('Удалить все демо-карточки, тестовый объект и тестовую статистику? Ваши реальные объекты и заявки останутся.')) return;
        const db = getHostDb();
        db.objects = (db.objects || []).filter(o => !o.isDemo && o.id !== 'obj_1');
        db.deals = (db.deals || []).filter(d => !d.isDemo);
        db.dailyMetrics = (db.dailyMetrics || []).filter(m => !m.isDemo);
        db.crmMeta = Object.assign({}, db.crmMeta, {
            demoCleared: true,
            objectsCleared: db.objects.length === 0
        });
        state.selectedDealId = null;
        persistHostDb(db);
        if (typeof root.deleteServerObject === 'function') {
            root.deleteServerObject('obj_1');
        }
        if (typeof root.initApp === 'function') {
            root.initApp();
        } else {
            renderAllSalesViews();
        }
        showToast('Демо-данные очищены');
    }

    function loadDemoData() {
        const db = getHostDb();
        const seed = createDemoSeed();
        const existDealIds = new Set(db.deals.map(d => d.id));
        seed.deals.forEach(d => { if (!existDealIds.has(d.id)) db.deals.push(d); });
        const existMetricDates = new Set(db.dailyMetrics.map(m => m.date));
        seed.dailyMetrics.forEach(m => { if (!existMetricDates.has(m.date)) db.dailyMetrics.push(m); });
        db.crmMeta = Object.assign({}, db.crmMeta, { demoCleared: false });
        persistHostDb(db);
        renderAllSalesViews();
        showToast('Демо-данные загружены');
    }

    function initDomBindings() {
        const savedTheme = localStorage.getItem('VG_CRM_THEME') || 'dark';
        applyTheme(savedTheme);

        // Делегирование чекбоксов и кликов в списке «Ближайшие контакты»
        const upcomingEl = document.getElementById('upcoming-contacts-list');
        if (upcomingEl) {
            upcomingEl.addEventListener('change', e => {
                const dealId = e.target.getAttribute('data-toggle-done');
                if (!dealId) return;
                const db = getHostDb();
                const deal = db.deals.find(d => d.id === dealId);
                if (deal) {
                    deal.nextDone = e.target.checked;
                    persistHostDb(db);
                    renderAllSalesViews();
                }
            });
            upcomingEl.addEventListener('click', e => {
                if (e.target.matches('input[type="checkbox"]')) return;
                const item = e.target.closest('[data-select-deal]');
                if (!item) return;
                state.selectedDealId = item.getAttribute('data-select-deal');
                renderPipeline(getHostDb());
            });
        }

        const pSelect = document.getElementById('dash-period-select');
        if (pSelect) {
            pSelect.addEventListener('change', () => {
                state.periodDays = pSelect.value;
                renderDashboard(getHostDb());
            });
        }

        // Авто-выбор синхронизации с объектом при создании B2C-заявки в работе/закрытой
        const syncAutoHandler = () => {
            const idInp = document.getElementById('deal-id-input');
            const syncCb = document.getElementById('deal-sync-object');
            const typeEl = document.getElementById('deal-type-input');
            const stageEl = document.getElementById('deal-stage-input');
            if (!idInp || !syncCb || !typeEl || !stageEl) return;
            if (idInp.value.trim() || syncCb.dataset.userTouched) return;
            syncCb.checked = (typeEl.value === 'B2C' && (stageEl.value === 'work' || stageEl.value === 'closed'));
        };
        document.getElementById('deal-type-input')?.addEventListener('change', syncAutoHandler);
        document.getElementById('deal-stage-input')?.addEventListener('change', syncAutoHandler);
    }

    root.VG_CRM_SALES = {
        STAGES,
        CHANNELS,
        ensureSalesData,
        mergeServerDb,
        computePipelineKpis,
        computeDashboardStats,
        buildUtmUrl,
        buildDealsCsv,
        buildChannelsCsv,
        getDueBadge,
        switchView,
        toggleTheme,
        applyTheme,
        setChartMetric(metric) {
            state.chartMetric = metric === 'leads' ? 'leads' : 'touches';
            document.querySelectorAll('[data-chart-metric]').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-chart-metric') === state.chartMetric);
            });
            renderDashboard(getHostDb());
        },
        renderAllSalesViews,
        openDealModal,
        saveDealForm,
        deleteCurrentDeal,
        openDailyMetricModal,
        saveDailyMetric,
        copyDealUtm,
        convertDealToObject,
        syncObjectFromDeal,
        syncDealFromObject,
        focusDeal,
        exportDealsCsv,
        exportDashboardCsv,
        clearDemoData,
        loadDemoData,
        showToast,
        initDomBindings
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = root.VG_CRM_SALES;
    }
})();
