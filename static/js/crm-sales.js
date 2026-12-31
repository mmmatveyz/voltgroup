/**
 * VoltGroup CRM — Модуль Мини-CRM (Воронка B2B/B2C) и Дашборд показателей.
 * Работает поверх единой базы VG_CRM_DATA_V1 (/api/crm/data + localStorage)
 * без внешних графических библиотек и сборки.
 */
(function () {
    const root = typeof window !== 'undefined' ? window : global;

    const STAGES = [
        { id: 'new', title: 'Новая', dotClass: 'stage-dot-new' },
        { id: 'work', title: 'Замер / расчёт', dotClass: 'stage-dot-work' },
        { id: 'proposal', title: 'Смета у клиента', dotClass: 'stage-dot-proposal' },
        { id: 'closed', title: 'Согласовано', dotClass: 'stage-dot-closed' }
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
        const demoPartners = [
            {
                id: 'partner_demo_1',
                name: 'Студия «СеверДизайн»',
                contactName: 'Мария К.',
                phone: '+7 (921) 310-44-12',
                telegram: '@sever_design_spb',
                segment: 'Дизайнеры',
                commissionModel: 'Бонус -3000',
                status: 'negotiation',
                utmSlug: 'p_design_01',
                notes: 'Работают по ЖК Приморский. Нужен щит 36 мод., треки и ниша под БП 24В.',
                createdAt: isoOffset(t, -5),
                isDemo: true
            },
            {
                id: 'partner_demo_2',
                name: 'Салон «НордКухни» (Мурино)',
                contactName: 'Анна',
                phone: '+7 (911) 540-18-90',
                telegram: '@nordkuhni_spb',
                segment: 'Кухни',
                commissionModel: '10% комиссия',
                status: 'active',
                utmSlug: 'p_kuhni_01',
                notes: 'Менеджеры выдают схему розеток клиентам за 2 мес. до сборки. Хотят экспресс-окно 48 ч.',
                createdAt: isoOffset(t, -6),
                isDemo: true
            },
            {
                id: 'partner_demo_3',
                name: 'Прораб Алексей (Кудрово)',
                contactName: 'Алексей В.',
                phone: '+7 (904) 615-33-08',
                telegram: '@prorab_kudrovo',
                segment: 'Потолки/Прорабы',
                commissionModel: '10% комиссия',
                status: 'active',
                utmSlug: 'p_prorab_01',
                notes: 'Постоянные объекты под ключ. Чек ФНС НПД 6%, выплата 10% после акта.',
                createdAt: isoOffset(t, -8),
                isDemo: true
            }
        ];

        const demoDeals = [
            {
                id: 'deal_demo_1',
                title: 'ЖК «Авиатор», 1-к 41 м²',
                contactName: 'Павел',
                phone: '+7 (921) 884-12-09',
                telegram: '@pavel_aviator',
                type: 'B2C',
                channel: 'Авито',
                stage: 'proposal',
                amount: 42000,
                commissionModel: 'Прямой клиент',
                referredByPartnerId: '',
                referredByPartnerName: '',
                meddpicc: 0,
                health: 'green',
                utmSlug: '',
                nextAction: 'Согласовать дату замера щитка и линий под кухню',
                nextDate: isoOffset(t, 2),
                nextDone: false,
                notes: 'Считал в калькуляторе без предоплаты. У застройщика стоят 25А на розетках, нужен аудит ПУЭ-7.',
                createdAt: isoOffset(t, -2),
                isDemo: true
            },
            {
                id: 'deal_demo_2',
                title: 'ЖК «Приморский», 2-к 58 м²',
                contactName: 'Екатерина',
                phone: '+7 (911) 702-14-33',
                telegram: '@katya_prim',
                type: 'B2C',
                channel: 'Дизайнеры',
                stage: 'work',
                amount: 65000,
                commissionModel: 'От партнёра: Студия «СеверДизайн»',
                referredByPartnerId: 'partner_demo_1',
                referredByPartnerName: 'Студия «СеверДизайн»',
                meddpicc: 0,
                health: 'green',
                utmSlug: '',
                nextAction: 'Проверить нишу под БП 24В и трассы по потолку',
                nextDate: t,
                nextDone: false,
                notes: 'Передали план в ArchiCAD. Нужно согласовать высоту розеток на кухне.',
                createdAt: isoOffset(t, -1),
                isDemo: true
            },
            {
                id: 'deal_demo_3',
                title: 'Кудрово, Европейский 14, кв. 88',
                contactName: 'Сергей',
                phone: '+7 (904) 511-90-42',
                telegram: '@sergey_kudrovo',
                type: 'B2C',
                channel: 'Потолки/Прорабы',
                stage: 'closed',
                amount: 48000,
                commissionModel: 'От партнёра: Прораб Алексей (Кудрово)',
                referredByPartnerId: 'partner_demo_3',
                referredByPartnerName: 'Прораб Алексей (Кудрово)',
                partnerCommission: null,
                partnerCommissionPaid: false,
                partnerCommissionPaidDate: '',
                meddpicc: 0,
                health: 'green',
                utmSlug: '',
                nextAction: 'Сдача и чек НПД 6% переданы',
                nextDate: isoOffset(t, -1),
                nextDone: true,
                notes: 'Сдали черновую и щит без пыли. Чек ФНС выдан, комиссия 10% (4 800 ₽) партнёру.',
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

        return { deals: demoDeals, partners: demoPartners, dailyMetrics: demoMetrics };
    }

    function ensureSalesData(db, refIso) {
        if (!db || typeof db !== 'object') db = { objects: [] };
        if (!Array.isArray(db.objects)) db.objects = [];
        db.crmMeta = Object.assign({ demoCleared: false }, db.crmMeta && typeof db.crmMeta === 'object' ? db.crmMeta : {});

        const hasDeals = Array.isArray(db.deals);
        const hasMetrics = Array.isArray(db.dailyMetrics);
        const initialPartners = Array.isArray(db.partners)
            ? db.partners
            : (Array.isArray(db.crmMeta.partners) ? db.crmMeta.partners : null);

        if (!hasDeals && !db.crmMeta.demoCleared) {
            const seed = createDemoSeed(refIso);
            db.deals = seed.deals;
            db.partners = initialPartners !== null ? initialPartners : seed.partners;
            if (!hasMetrics) db.dailyMetrics = seed.dailyMetrics;
        } else {
            if (!hasDeals) db.deals = [];
            db.partners = initialPartners !== null ? initialPartners : [];
            if (!hasMetrics) db.dailyMetrics = [];
        }

        // Авто-миграция legacy-партнёров (d.type === 'B2B') из воронки заявок в отдельный справочник db.partners
        const existingPartnerIds = new Set(db.partners.map(p => p && p.id).filter(Boolean));
        const remainingDeals = [];
        db.deals.forEach(d => {
            if (d && d.type === 'B2B') {
                if (!existingPartnerIds.has(d.id)) {
                    const model = (d.commissionModel && d.commissionModel !== 'Прямой клиент')
                        ? d.commissionModel
                        : '10% комиссия';
                    const status = d.health === 'red' ? 'paused' : (d.stage === 'new' ? 'negotiation' : 'active');
                    db.partners.push({
                        id: d.id,
                        name: d.title || 'Партнёр',
                        contactName: d.contactName || '',
                        phone: d.phone || '',
                        telegram: d.telegram || '',
                        segment: d.channel || 'Кухни',
                        commissionModel: model,
                        status,
                        utmSlug: d.utmSlug || '',
                        notes: d.notes || '',
                        createdAt: d.createdAt || todayIso(refIso ? new Date(refIso + 'T12:00:00') : undefined),
                        isDemo: Boolean(d.isDemo)
                    });
                    existingPartnerIds.add(d.id);
                }
            } else if (d) {
                remainingDeals.push(d);
            }
        });
        db.deals = remainingDeals;

        // Зеркалируем в crmMeta.partners, чтобы SQLite crm_meta на VPS хранил справочник без пересборки бэкенда
        db.crmMeta.partners = db.partners;
        return db;
    }

    function mergeServerDb(localDb, serverDb, refIso) {
        const localNorm = ensureSalesData(Object.assign({}, localDb || {}), refIso);
        if (!serverDb || typeof serverDb !== 'object') return localNorm;

        const serverMeta = serverDb.crmMeta && typeof serverDb.crmMeta === 'object' ? serverDb.crmMeta : localNorm.crmMeta;
        const acceptEmptyServerObjects = Boolean(serverMeta && serverMeta.objectsCleared === true && Array.isArray(serverDb.objects));
        const localHasOnlyDemo = (localNorm.objects || []).every(o => o && (o.isDemo || o.id === 'obj_1'));

        const serverPartners = Array.isArray(serverDb.partners)
            ? serverDb.partners
            : (serverMeta && Array.isArray(serverMeta.partners) ? serverMeta.partners : localNorm.partners);

        const merged = {
            objects: (Array.isArray(serverDb.objects) && (serverDb.objects.length > 0 || acceptEmptyServerObjects || localHasOnlyDemo))
                ? serverDb.objects
                : localNorm.objects,
            deals: Array.isArray(serverDb.deals) ? serverDb.deals : localNorm.deals,
            partners: serverPartners,
            dailyMetrics: Array.isArray(serverDb.dailyMetrics) ? serverDb.dailyMetrics : localNorm.dailyMetrics,
            crmMeta: Object.assign({}, serverMeta, { partners: serverPartners })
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
            dayMap[m.date] = { date: m.date, touches: sumTouches, leads: 0, closedCount: 0, closedAmount: 0 };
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
            if (!dayMap[dt]) dayMap[dt] = { date: dt, touches: 0, leads: 0, closedCount: 0, closedAmount: 0 };
            dayMap[dt].leads += 1;

            const chId = d.channel || 'Сайт';
            if (!channelMap[chId]) {
                channelMap[chId] = { id: chId, label: chId, color: '#94A3B8', touches: 0, leads: 0, closedAmount: 0 };
            }
            channelMap[chId].leads += 1;
            if (d.stage === 'closed') {
                const amt = Number(d.amount) || 0;
                channelMap[chId].closedAmount += amt;
                dayMap[dt].closedCount += 1;
                dayMap[dt].closedAmount += amt;
            }
        });

        const allSortedDays = Object.values(dayMap).sort((a, b) => a.date.localeCompare(b.date));
        const days = allSortedDays.slice(-14);
        const channels = Object.values(channelMap).filter(c => c.touches > 0 || c.leads > 0)
            .sort((a, b) => (b.leads - a.leads) || (b.touches - a.touches));

        const totalTouches = channels.reduce((s, c) => s + c.touches, 0);
        const totalLeads = channels.reduce((s, c) => s + c.leads, 0);
        const conversion = totalTouches > 0 ? ((totalLeads / totalTouches) * 100) : 0;

        channels.forEach(c => {
            c.conv = c.touches > 0 ? ((c.leads / c.touches) * 100) : (c.leads > 0 ? 100 : 0);
            c.share = totalTouches > 0 ? ((c.touches / totalTouches) * 100) : (totalLeads > 0 ? (c.leads / totalLeads) * 100 : 0);
        });

        // Финансы воронки (по всем сделкам)
        const allDeals = Array.isArray(db.deals) ? db.deals : [];
        let pipelineAmount = 0;
        let closedAmount = 0;
        allDeals.forEach(d => {
            const amt = Number(d.amount) || 0;
            if (d.stage === 'closed') closedAmount += amt;
            else pipelineAmount += amt;
        });

        // Сводка по объектам
        const allObjects = Array.isArray(db.objects) ? db.objects : [];
        let totalDone = 0;
        let totalPaid = 0;
        let progressSum = 0;
        let totalTasks = 0;
        allObjects.forEach(o => {
            const tasks = Array.isArray(o.tasks) ? o.tasks : [];
            totalTasks += tasks.length;
            let objDone = Number(o.totalSum) || 0;
            let objProg = Number(o.progress) || 0;
            if (tasks.length > 0) {
                let pSum = 0;
                let dSum = 0;
                tasks.forEach(t => {
                    pSum += (Number(t.price) || 0) * (Number(t.plan) || 0);
                    dSum += (Number(t.price) || 0) * (Number(t.done) || 0);
                });
                objDone = dSum;
                if (pSum > 0) objProg = Math.min(100, Math.round((dSum / pSum) * 100));
            }
            let objPaid = 0;
            if (Array.isArray(o.payments) && o.payments.length > 0) {
                o.payments.forEach(p => { objPaid += Number(p.sum) || 0; });
            } else {
                objPaid = Number(o.paidSum) || 0;
            }
            totalDone += objDone;
            totalPaid += objPaid;
            progressSum += objProg;
        });
        const objectsSummary = {
            count: allObjects.length,
            avgProgress: allObjects.length > 0 ? Math.round(progressSum / allObjects.length) : 0,
            totalDone,
            totalPaid,
            totalDebt: Math.max(0, totalDone - totalPaid),
            totalTasks
        };

        // Последние 7 календарных дней для правого мини-графика
        const fullMetricMap = {};
        (db.dailyMetrics || []).forEach(m => {
            fullMetricMap[m.date] = Object.values(m.touches || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
        });
        const last7Days = [];
        for (let i = -6; i <= 0; i++) {
            const dt = isoOffset(today, i);
            last7Days.push({ date: dt, touches: fullMetricMap[dt] || 0 });
        }

        return {
            days,
            channels,
            totalTouches,
            totalLeads,
            conversion,
            pipelineAmount,
            closedAmount,
            objectsSummary,
            last7Days
        };
    }

    function csvCell(val) {
        const s = String(val === null || val === undefined ? '' : val).replace(/"/g, '""');
        return `"${s}"`;
    }

    function computePartnerCommission(deal, partner) {
        if (!deal || !deal.referredByPartnerId) return 0;
        const custom = deal.partnerCommission;
        if (custom !== undefined && custom !== null && custom !== '' && !Number.isNaN(Number(custom)) && Number(custom) >= 0) {
            return Math.round(Number(custom));
        }
        const model = partner && partner.commissionModel ? partner.commissionModel : '';
        const amt = Number(deal.amount) || 0;
        if (model === '10% комиссия') return Math.round(amt * 0.10);
        if (model === 'Бонус -3000') return amt > 0 ? 3000 : 0;
        if (model === 'Обмен 1-к-1') return 0;
        return 0;
    }

    function computePartnerPayoutSummary(db, partnerId) {
        const partners = Array.isArray(db && db.partners) ? db.partners : [];
        const deals = Array.isArray(db && db.deals) ? db.deals : [];
        const partnerById = {};
        partners.forEach(p => { if (p && p.id) partnerById[p.id] = p; });

        const targetDeals = deals.filter(d => {
            if (!d || !d.referredByPartnerId) return false;
            return partnerId ? d.referredByPartnerId === partnerId : true;
        });

        let leadsCount = 0;
        let totalRevenue = 0;
        let closedCount = 0;
        let accrued = 0;
        let paid = 0;
        let unpaid = 0;
        let pendingInWork = 0;

        targetDeals.forEach(d => {
            leadsCount += 1;
            totalRevenue += Number(d.amount) || 0;
            const pObj = partnerById[d.referredByPartnerId] || null;
            const comm = computePartnerCommission(d, pObj);
            if (d.stage === 'closed') {
                closedCount += 1;
                accrued += comm;
                if (d.partnerCommissionPaid) paid += comm;
                else unpaid += comm;
            } else {
                pendingInWork += comm;
            }
        });

        return {
            leadsCount,
            totalRevenue,
            closedCount,
            accrued,
            paid,
            unpaid,
            pendingInWork
        };
    }

    function parseEstimateDraftToObject(rawDraft) {
        if (!rawDraft || typeof rawDraft !== 'object') return null;
        const ts = Date.now();
        const tasks = [];

        if (Array.isArray(rawDraft.works) && rawDraft.works.length > 0) {
            rawDraft.works.forEach((w, idx) => {
                const plan = parseFloat(w.qty) || 0;
                const price = Math.round(parseFloat(w.price) || 0);
                if (plan > 0 && w.name) {
                    tasks.push({
                        id: `t_${ts}_${idx}`,
                        name: String(w.name).trim(),
                        price,
                        unit: String(w.unit || 'шт.').trim(),
                        plan,
                        done: 0
                    });
                }
            });
        } else {
            if (rawDraft.namedServicesState && typeof rawDraft.namedServicesState === 'object') {
                Object.entries(rawDraft.namedServicesState).forEach(([srvName, st]) => {
                    if (!st || !(parseFloat(st.qty) > 0)) return;
                    const basePrice = parseFloat(st.price) || 0;
                    const price = Math.round(st.isComplex ? basePrice * 1.2 : basePrice);
                    tasks.push({
                        id: `t_${ts}_${tasks.length}`,
                        name: String(srvName).trim(),
                        price,
                        unit: String(st.unit || 'шт.').trim(),
                        plan: parseFloat(st.qty) || 0,
                        done: 0
                    });
                });
            }
            if (Array.isArray(rawDraft.customWorks)) {
                rawDraft.customWorks.forEach(cw => {
                    const plan = parseFloat(cw.qty) || 0;
                    if (plan <= 0) return;
                    const basePrice = parseFloat(cw.price) || 0;
                    const price = Math.round(cw.complex ? basePrice * 1.2 : basePrice);
                    tasks.push({
                        id: `t_${ts}_${tasks.length}`,
                        name: String(cw.name || 'Доп. работа').trim(),
                        price,
                        unit: String(cw.unit || 'шт.').trim(),
                        plan,
                        done: 0
                    });
                });
            }
        }

        const materials = (Array.isArray(rawDraft.materials) ? rawDraft.materials : []).map(m => ({
            name: String(m.name || 'Материал').trim(),
            unit: String(m.unit || 'шт.').trim(),
            price: Math.round(parseFloat(m.price) || 0),
            qty: parseFloat(m.qty) || 0
        })).filter(m => m.qty > 0 || m.price > 0);

        const worksTotal = tasks.reduce((s, t) => s + t.price * t.plan, 0);
        const discountAmount = Math.max(0, Math.round(
            parseFloat(rawDraft.discount !== undefined ? rawDraft.discount : (rawDraft.totals && rawDraft.totals.discountAmount)) || 0
        ));
        const safeDiscount = Math.min(worksTotal, discountAmount);
        const totalSum = Math.max(0, worksTotal - safeDiscount);

        const nameCandidate = String(rawDraft.clientAddress || rawDraft.invoiceNum || 'Новый объект по смете').trim();
        return {
            name: nameCandidate || 'Новый объект по смете',
            client: String(rawDraft.clientName || '').trim(),
            phone: String(rawDraft.clientPhone || '').trim(),
            invoiceNum: String(rawDraft.invoiceNum || '').trim(),
            discountAmount: safeDiscount,
            masterBuys: Boolean(rawDraft.masterBuys),
            tasks,
            materials,
            totalSum
        };
    }

    function buildDealsCsv(deals) {
        const header = ['ID', 'Объект / Клиент', 'Контакт', 'Телефон', 'Telegram', 'Канал', 'Партнёр', 'Этап', 'Бюджет (₽)', 'Комиссия партнёру (₽)', 'Комиссия выплачена', 'Следующий шаг', 'Дата шага', 'Заметки'];
        const rows = [header.map(csvCell).join(';')];
        (deals || []).forEach(d => {
            rows.push([
                d.id, d.title, d.contactName, d.phone, d.telegram, d.channel,
                d.referredByPartnerName || 'Прямой клиент', d.stage, d.amount,
                d.referredByPartnerId ? (d.partnerCommission !== null && d.partnerCommission !== undefined ? d.partnerCommission : '') : '',
                d.referredByPartnerId ? (d.partnerCommissionPaid ? 'Да' : 'Нет') : '',
                d.nextAction, d.nextDate, d.notes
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
        activeView: 'dashboard',
        selectedDealId: null,
        chartMetric: 'touches',
        periodDays: '14',
        overviewTab: 'leads',   // 'leads' | 'days' | 'channels'
        trendViewMode: 'chart', // 'chart' | 'table'
        pipelineFilter: 'all',  // 'all' | 'direct' | 'partner' | 'linked'
        dragDealId: null
    };

    const VIEW_TITLES = {
        dashboard: ['Обзор', 'Сводка по заявкам, сметам и объектам'],
        pipeline: ['Заявки', 'От первого звонка до согласования и объекта'],
        deals: ['Заявки', 'Реестр обращений с фильтрацией'],
        contacts: ['Партнёры B2B', 'Справочник партнёров, условия и приведённые клиенты'],
        objects: ['Объекты и смены', 'Трекинг работ на объекте, расчёт смены и оплаты'],
        export: ['Экспорт / Бэкап', 'Выгрузка CSV в Excel и JSON-бэкап базы'],
        settings: ['Настройки', 'Тема оформления, сессии Telegram и данные']
    };

    function getHostDb() {
        if (typeof root.getDb === 'function') {
            const db = ensureSalesData(root.getDb());
            return db;
        }
        return ensureSalesData({ objects: [] });
    }

    function persistHostDb(db) {
        if (db && typeof db === 'object') {
            db.crmMeta = Object.assign({}, db.crmMeta, {
                partners: Array.isArray(db.partners) ? db.partners : []
            });
        }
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
        const sel = document.getElementById('settings-theme-select');
        if (sel) sel.value = t;
        const pLight = document.getElementById('theme-pill-light');
        const pDark = document.getElementById('theme-pill-dark');
        if (pLight) pLight.classList.toggle('active', t === 'light');
        if (pDark) pDark.classList.toggle('active', t === 'dark');
    }

    function toggleTheme() {
        const curr = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(curr === 'dark' ? 'light' : 'dark');
    }

    function switchView(viewId) {
        if (viewId === 'deals') {
            viewId = 'pipeline';
            state.dealsViewMode = 'table';
        }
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

        syncDealsViewModeUi();
        renderAllSalesViews();
    }

    function syncDealsViewModeUi() {
        const mode = state.dealsViewMode === 'table' ? 'table' : 'board';
        const boardWrap = document.getElementById('deals-mode-board');
        const tableWrap = document.getElementById('deals-mode-table');
        if (boardWrap) boardWrap.style.display = mode === 'board' ? '' : 'none';
        if (tableWrap) tableWrap.style.display = mode === 'table' ? '' : 'none';
        document.querySelectorAll('[data-deals-mode]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-deals-mode') === mode);
        });
    }

    function setDealsViewMode(mode) {
        state.dealsViewMode = mode === 'table' ? 'table' : 'board';
        syncDealsViewModeUi();
        renderAllSalesViews();
    }

    function resetDealsFilters() {
        const qEl = document.getElementById('filter-deals-search');
        const stEl = document.getElementById('filter-deals-stage');
        const chEl = document.getElementById('filter-deals-channel');
        if (qEl) qEl.value = '';
        if (stEl) stEl.value = 'all';
        if (chEl) chEl.value = 'all';
        renderDealsTable(getHostDb());
    }

    function setPartnerSegmentFilter(seg) {
        state.partnerSegmentFilter = seg || 'all';
        document.querySelectorAll('[data-partner-segment]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-partner-segment') === state.partnerSegmentFilter);
        });
        renderContactsView(getHostDb());
    }

    function advanceDealStage(dealId) {
        const db = getHostDb();
        const deal = (db.deals || []).find(d => d.id === dealId);
        if (!deal) return;
        const idx = STAGES.findIndex(s => s.id === deal.stage);
        if (idx < 0 || idx >= STAGES.length - 1) return;
        const nextStage = STAGES[idx + 1].id;
        deal.stage = nextStage;
        if (nextStage === 'closed') deal.nextDone = true;
        const linkedBefore = (db.objects || []).find(o => o.sourceDealId === deal.id);
        const shouldSyncObj = Boolean(linkedBefore) || nextStage === 'closed';
        if (shouldSyncObj) {
            syncObjectFromDeal(db, deal);
        }
        persistHostDb(db);
        if (shouldSyncObj && typeof root.initApp === 'function') {
            root.initApp();
        } else {
            renderAllSalesViews();
        }
        showToast('Этап: ' + STAGES[idx + 1].title);
    }

    function renderAllSalesViews() {
        const db = getHostDb();
        updateSidebarBadges(db);
        if (state.activeView === 'pipeline') {
            syncDealsViewModeUi();
            renderPipeline(db);
            renderDealsTable(db);
        }
        if (state.activeView === 'contacts') renderContactsView(db);
        if (state.activeView === 'dashboard') renderDashboard(db);
    }

    function updateSidebarBadges(db) {
        const deals = db.deals || [];
        const objects = db.objects || [];
        const metrics = db.dailyMetrics || [];

        const pCount = document.getElementById('nav-count-pipeline');
        const dCount = document.getElementById('nav-count-deals');
        const b2bCount = document.getElementById('nav-count-contacts');
        const oCount = document.getElementById('nav-count-objects');
        if (pCount) pCount.textContent = deals.filter(d => d.stage !== 'closed').length;
        if (dCount) dCount.textContent = deals.length;
        if (b2bCount) b2bCount.textContent = (db.partners || []).length;
        if (oCount) oCount.textContent = objects.length;

        const expDeals = document.getElementById('exp-deals-count');
        const expObj = document.getElementById('exp-objects-count');
        const expMet = document.getElementById('exp-metrics-count');
        if (expDeals) expDeals.textContent = deals.length + ' заявок';
        if (expObj) expObj.textContent = objects.length + ' объектов';
        if (expMet) expMet.textContent = metrics.length + ' дн.';
    }

    function setOverviewTab(tab) {
        state.overviewTab = ['leads', 'days', 'channels'].includes(tab) ? tab : 'leads';
        document.querySelectorAll('[data-overview-tab]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-overview-tab') === state.overviewTab);
        });
        renderDashboard(getHostDb());
    }

    function toggleTrendMode() {
        state.trendViewMode = state.trendViewMode === 'chart' ? 'table' : 'chart';
        const btn = document.getElementById('btn-trend-mode');
        if (btn) btn.textContent = state.trendViewMode === 'chart' ? 'Таблица' : 'График';
        renderDashboard(getHostDb());
    }

    function setPipelineFilter(filter) {
        state.pipelineFilter = ['all', 'direct', 'partner', 'linked'].includes(filter) ? filter : 'all';
        document.querySelectorAll('[data-pipeline-filter]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-pipeline-filter') === state.pipelineFilter);
        });
        renderPipeline(getHostDb());
    }

    function filterByChannel(channel) {
        const chSel = document.getElementById('filter-deals-channel');
        if (chSel) chSel.value = channel || 'all';
        const stSel = document.getElementById('filter-deals-stage');
        if (stSel) stSel.value = 'all';
        state.dealsViewMode = 'table';
        switchView('pipeline');
    }

    function openObjectFromOverview(objId) {
        if (typeof root.switchObject === 'function' && objId) {
            root.switchObject(objId);
            const sel = document.getElementById('object-selector');
            if (sel) sel.value = objId;
        }
        switchView('objects');
    }

    function renderPipeline(db) {
        const allDeals = db.deals || [];
        const allObjects = db.objects || [];
        const kpis = computePipelineKpis(allDeals);

        const elTotal = document.getElementById('kpi-total-deals');
        const elToday = document.getElementById('kpi-today-deals');
        const elOverdue = document.getElementById('kpi-overdue-deals');
        const elActSum = document.getElementById('kpi-active-amount');
        const elClsSum = document.getElementById('kpi-closed-amount');
        if (elTotal) elTotal.textContent = kpis.total;
        if (elToday) elToday.textContent = kpis.today;
        if (elOverdue) elOverdue.textContent = kpis.overdue;
        if (elActSum) elActSum.textContent = kpis.activeAmount.toLocaleString('ru-RU') + ' ₽';
        if (elClsSum) elClsSum.textContent = kpis.closedAmount.toLocaleString('ru-RU') + ' ₽';

        const pf = state.pipelineFilter || 'all';
        const deals = allDeals.filter(d => {
            if (pf === 'direct') return !d.referredByPartnerId;
            if (pf === 'partner') return Boolean(d.referredByPartnerId);
            if (pf === 'linked') return allObjects.some(o => o.sourceDealId === d.id);
            return true;
        });

        if (!state.selectedDealId || !allDeals.find(d => d.id === state.selectedDealId)) {
            state.selectedDealId = deals.length > 0 ? deals[0].id : (allDeals[0]?.id || null);
        }

        // Канбан 4 колонки
        const board = document.getElementById('kanban-board');
        if (board) {
            board.innerHTML = STAGES.map(st => {
                const colDeals = deals.filter(d => d.stage === st.id);
                const colSum = colDeals.reduce((s, d) => s + (Number(d.amount) || 0), 0);
                const cardsHtml = colDeals.length === 0
                    ? `<div style="font-size:0.76rem; color:var(--text-subtle); padding:18px 6px; text-align:center;">Пусто</div>`
                    : colDeals.map(d => {
                        const due = getDueBadge(d);
                        const isSel = d.id === state.selectedDealId;
                        const hasObj = allObjects.some(o => o.sourceDealId === d.id);
                        const refPartner = d.referredByPartnerName || '';
                        return `
                            <div class="deal-card ${isSel ? 'selected' : ''}" draggable="true" data-deal-id="${esc(d.id)}">
                                <div class="deal-card-title">${esc(d.title)}</div>
                                <div class="deal-card-action">${esc(d.nextAction || d.channel)}</div>
                                <div class="deal-card-meta">
                                    <span class="badge ${due.cls}">${esc(due.text)}</span>
                                    <span class="deal-amount">${(Number(d.amount) || 0).toLocaleString('ru-RU')} ₽</span>
                                </div>
                                <div class="deal-card-foot">
                                    <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap; min-width:0;">
                                        <span class="avatar-initials" title="${esc(d.contactName)}">${esc(getInitials(d.contactName, d.title))}</span>
                                        ${hasObj ? `<span class="badge badge-done" style="padding:1px 6px; font-size:0.65rem;">🔗 Объект</span>` : ''}
                                        ${refPartner ? `<span class="badge badge-future" style="padding:1px 6px; font-size:0.65rem;" title="От партнёра">🤝 ${esc(refPartner)}</span>` : (!hasObj ? `<span style="font-size:0.68rem; color:var(--text-subtle);">${esc(d.channel)}</span>` : '')}
                                    </div>
                                    <span class="link-open">Открыть →</span>
                                </div>
                            </div>`;
                    }).join('');

                return `
                    <div class="kanban-col" data-stage="${st.id}">
                        <div class="kanban-col-head">
                            <span class="kanban-col-title"><span class="stage-dot ${st.dotClass}"></span>${esc(st.title)}</span>
                            <span class="kanban-col-meta">
                                ${colSum > 0 ? `<span class="kanban-col-sum">${Math.round(colSum / 1000)}k ₽</span>` : ''}
                                <span class="kanban-col-count">${colDeals.length}</span>
                            </span>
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
                const linkedObj = (db.objects || []).find(o => o.sourceDealId === sel.id);
                const objBtnLabel = linkedObj ? 'Открыть объект →' : '→ В объекты';
                const selPartner = sel.referredByPartnerId ? (db.partners || []).find(p => p.id === sel.referredByPartnerId) : null;
                const selComm = sel.referredByPartnerId ? computePartnerCommission(sel, selPartner) : 0;
                const showCommActions = sel.stage === 'closed' && sel.referredByPartnerId && selComm > 0;
                const commStatusHtml = showCommActions
                    ? (sel.partnerCommissionPaid
                        ? `<span style="color:var(--accent-emerald); font-size:0.74rem; font-weight:600; margin-left:6px;">✓ Выплачено ${selComm.toLocaleString('ru-RU')} ₽</span>`
                        : `<span style="color:var(--warning); font-size:0.74rem; font-weight:600; margin-left:6px;">💸 К выплате ${selComm.toLocaleString('ru-RU')} ₽</span>`)
                    : '';
                const telDigits = String(sel.phone || '').replace(/[^\d+]/g, '');
                const tgHandle = String(sel.telegram || '').trim().replace(/^@/, '');
                const quickContactBtns = [
                    telDigits ? `<a class="btn btn-outline btn-sm" href="tel:${esc(telDigits)}">Позвонить</a>` : '',
                    tgHandle ? `<a class="btn btn-outline btn-sm" href="https://t.me/${esc(tgHandle)}" target="_blank" rel="noopener">Telegram</a>` : ''
                ].filter(Boolean).join('');
                const curStageIdx = STAGES.findIndex(s => s.id === sel.stage);
                const nextStageObj = (curStageIdx >= 0 && curStageIdx < STAGES.length - 1) ? STAGES[curStageIdx + 1] : null;
                detailEl.innerHTML = `
                    <div class="detail-panel-head">
                        <div>
                            <div style="font-family:var(--font-heading); font-size:0.95rem; font-weight:700; color:var(--text-strong);">${esc(sel.title)}</div>
                            <div style="font-size:0.77rem; color:var(--text-muted); margin-top:3px;">${esc(sel.channel)} · Этап: <b>${esc(stageObj.title)}</b>${linkedObj ? ' · <span style="color:var(--accent-emerald);">Есть объект</span>' : ''}</div>
                        </div>
                        <span class="badge ${due.cls}">${esc(due.text)}</span>
                    </div>
                    <div class="detail-notes">${esc(sel.notes || 'Заметки пока не добавлены.')}</div>
                    <div class="detail-info-grid">
                        <div class="detail-info-cell"><span>Контакт и связь</span><b>${esc(sel.contactName || '—')}</b> · ${esc(sel.telegram || sel.phone || '—')}</div>
                        <div class="detail-info-cell"><span>Бюджет</span><b>${(Number(sel.amount) || 0).toLocaleString('ru-RU')} ₽</b></div>
                        <div class="detail-info-cell"><span>Источник / Партнёр</span>${sel.referredByPartnerName ? `<b>${esc(sel.referredByPartnerName)}</b>${commStatusHtml}` : 'Прямой клиент'}</div>
                        <div class="detail-info-cell"><span>Канал</span>${esc(sel.channel)}</div>
                    </div>
                    <div class="detail-next-box">
                        <div>
                            <div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.06em; color:var(--text-subtle); font-weight:700;">Следующий шаг</div>
                            <div style="font-size:0.84rem; font-weight:600; color:var(--text-strong); margin-top:2px;">${esc(sel.nextAction || 'Не задан')} (${esc(formatShortDate(sel.nextDate) || '—')})</div>
                        </div>
                        <div style="display:flex; gap:6px; flex-wrap:wrap;">
                            ${quickContactBtns}
                            ${nextStageObj ? `<button type="button" class="btn btn-primary btn-sm" onclick="VG_CRM_SALES.advanceDealStage('${esc(sel.id)}')">→ ${esc(nextStageObj.title)}</button>` : ''}
                            ${showCommActions && !sel.partnerCommissionPaid ? `<button type="button" class="btn btn-volt btn-sm" onclick="VG_CRM_SALES.markDealCommissionPaid('${esc(sel.id)}')">✓ Выплачено</button>` : ''}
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
                    const shouldSyncObj = Boolean(linkedBefore) || (newStage === 'work' || newStage === 'closed');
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

        const allObjects = db.objects || [];
        const filtered = (db.deals || []).filter(d => {
            if (stFilter !== 'all' && d.stage !== stFilter) return false;
            if (chFilter !== 'all' && d.channel !== chFilter) return false;
            if (q) {
                const hay = `${d.title} ${d.contactName} ${d.notes} ${d.telegram} ${d.phone} ${d.referredByPartnerName || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const resetBtn = document.getElementById('btn-deals-reset');
        const hasFilters = Boolean(q || stFilter !== 'all' || chFilter !== 'all');
        if (resetBtn) resetBtn.style.display = hasFilters ? 'inline-flex' : 'none';
        const matchCountEl = document.getElementById('deals-match-count');
        if (matchCountEl) matchCountEl.textContent = filtered.length + ' из ' + (db.deals || []).length;

        const totalBudget = filtered.reduce((s, d) => s + (Number(d.amount) || 0), 0);
        const linkedCount = filtered.filter(d => allObjects.some(o => o.sourceDealId === d.id)).length;
        const closedSum = filtered.filter(d => d.stage === 'closed').reduce((s, d) => s + (Number(d.amount) || 0), 0);

        const elDC = document.getElementById('deals-kpi-count');
        const elDS = document.getElementById('deals-kpi-sum');
        const elDL = document.getElementById('deals-kpi-linked');
        const elDCl = document.getElementById('deals-kpi-closed');
        if (elDC) elDC.textContent = filtered.length;
        if (elDS) elDS.textContent = totalBudget.toLocaleString('ru-RU') + ' ₽';
        if (elDL) elDL.textContent = linkedCount;
        if (elDCl) elDCl.textContent = closedSum.toLocaleString('ru-RU') + ' ₽';

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:26px; color:var(--text-muted);">Совпадений не найдено</td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(d => {
            const st = STAGES.find(s => s.id === d.stage) || STAGES[0];
            const due = getDueBadge(d);
            const linkedObj = allObjects.find(o => o.sourceDealId === d.id);
            const isHot = due.key === 'today' || due.key === 'overdue';
            const refBadge = d.referredByPartnerName
                ? ` <span class="badge badge-future" title="Пришёл от партнёра">🤝 ${esc(d.referredByPartnerName)}</span>`
                : '';
            const partnerObj = d.referredByPartnerId ? (db.partners || []).find(p => p.id === d.referredByPartnerId) : null;
            const dealComm = (d.referredByPartnerId && d.stage === 'closed') ? computePartnerCommission(d, partnerObj) : 0;
            const commMini = dealComm > 0
                ? `<div style="font-size:0.7rem; font-weight:600; color:${d.partnerCommissionPaid ? 'var(--accent-emerald)' : 'var(--warning)'};">${d.partnerCommissionPaid ? '✓ ' : '💸 '}${dealComm.toLocaleString('ru-RU')} ₽</div>`
                : '';
            const sourceCell = d.referredByPartnerName
                ? `🤝 ${esc(d.referredByPartnerName)}${commMini}`
                : 'Прямой клиент';
            return `
                <tr>
                    <td>
                        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                            ${isHot ? '<span class="dot-live"></span>' : ''}
                            <b style="color:var(--text-strong);">${esc(d.title)}</b>
                            ${linkedObj ? '<span class="badge badge-done" title="Синхронизирован с разделом Объекты и смены">🔗 Объект</span>' : ''}${refBadge}
                        </div>
                        <div style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">${esc(d.contactName)} · ${esc(d.telegram || d.phone || '—')}</div>
                    </td>
                    <td><span class="badge badge-neutral">${esc(d.channel)}</span></td>
                    <td style="color:var(--text-main);">${esc(st.title)}</td>
                    <td style="font-weight:600; color:var(--text-strong);">${(Number(d.amount) || 0).toLocaleString('ru-RU')} ₽</td>
                    <td><span class="badge ${due.cls}">${esc(due.text)}</span> <span style="font-size:0.75rem; color:var(--text-muted);">${esc(d.nextAction)}</span></td>
                    <td style="color:var(--text-muted);">${sourceCell}</td>
                    <td style="white-space:nowrap; text-align:right;">
                        ${linkedObj ? `<button type="button" class="btn btn-emerald btn-sm" onclick="VG_CRM_SALES.convertDealToObject('${esc(d.id)}')" title="Открыть объект">Объект</button> ` : ''}<button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.openDealModal('${esc(d.id)}')">Ред.</button>
                    </td>
                </tr>`;
        }).join('');
    }

    function renderContactsView(db) {
        const tbody = document.getElementById('contacts-table-body');
        if (!tbody) return;

        const partners = Array.isArray(db.partners) ? db.partners : [];
        const pQuery = (document.getElementById('filter-partners-search')?.value || '').trim().toLowerCase();
        const pSeg = state.partnerSegmentFilter || 'all';
        const visiblePartners = partners.filter(p => {
            if (pSeg !== 'all' && (p.segment || 'Кухни') !== pSeg) return false;
            if (pQuery) {
                const hay = `${p.name || ''} ${p.contactName || ''} ${p.telegram || ''} ${p.phone || ''} ${p.segment || ''}`.toLowerCase();
                if (!hay.includes(pQuery)) return false;
            }
            return true;
        });
        const activeCount = partners.filter(p => (p.status || 'active') === 'active').length;
        const totalSummary = computePartnerPayoutSummary(db);

        const ePT = document.getElementById('partner-kpi-total');
        const ePA = document.getElementById('partner-kpi-active');
        const ePL = document.getElementById('partner-kpi-leads');
        const ePR = document.getElementById('partner-kpi-revenue');
        const ePU = document.getElementById('partner-kpi-unpaid');
        if (ePT) ePT.textContent = partners.length;
        if (ePA) ePA.textContent = activeCount;
        if (ePL) ePL.textContent = totalSummary.leadsCount;
        if (ePR) ePR.textContent = totalSummary.totalRevenue.toLocaleString('ru-RU') + ' ₽';
        if (ePU) {
            ePU.textContent = totalSummary.unpaid.toLocaleString('ru-RU') + ' ₽';
            ePU.style.color = totalSummary.unpaid > 0 ? 'var(--warning)' : 'var(--accent-emerald)';
        }

        if (partners.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:26px; color:var(--text-muted);">Пока нет партнёров. Нажмите «+ Партнёр» — они хранятся только здесь и не попадают в воронку заявок.</td></tr>`;
            return;
        }
        if (visiblePartners.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--text-muted);">По этому фильтру партнёры не найдены</td></tr>`;
            return;
        }

        const STATUS_MAP = {
            active: { text: 'Активен', cls: 'badge-done' },
            negotiation: { text: 'Переговоры', cls: 'badge-today' },
            paused: { text: 'Пауза', cls: 'badge-neutral' }
        };

        tbody.innerHTML = visiblePartners.map(p => {
            const st = STATUS_MAP[p.status] || STATUS_MAP.active;
            const ps = computePartnerPayoutSummary(db, p.id);
            const refHtml = ps.leadsCount > 0
                ? `<b style="color:var(--text-strong);">${ps.leadsCount} шт.</b><div style="font-size:0.72rem; color:var(--accent-emerald);">${ps.totalRevenue.toLocaleString('ru-RU')} ₽</div>`
                : `<span style="color:var(--text-subtle);">0</span>`;

            let payoutHtml = '';
            if (ps.unpaid > 0) {
                payoutHtml = `<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <b style="color:var(--warning);">${ps.unpaid.toLocaleString('ru-RU')} ₽</b>
                    <button type="button" class="btn btn-volt btn-sm" style="padding:2px 7px; font-size:0.68rem;" onclick="VG_CRM_SALES.markPartnerPaid('${esc(p.id)}')">Выплатить</button>
                </div>` + (ps.paid > 0 ? `<div style="font-size:0.7rem; color:var(--text-subtle);">выплачено ${ps.paid.toLocaleString('ru-RU')} ₽</div>` : '');
            } else if (ps.paid > 0) {
                payoutHtml = `<b style="color:var(--accent-emerald);">0 ₽</b><div style="font-size:0.7rem; color:var(--text-subtle);">выплачено ${ps.paid.toLocaleString('ru-RU')} ₽</div>`;
            } else if (p.commissionModel === 'Обмен 1-к-1') {
                payoutHtml = `<span style="color:var(--text-subtle); font-size:0.78rem;">Обмен</span>`;
            } else {
                payoutHtml = `<span style="color:var(--text-subtle);">0 ₽</span>` + (ps.pendingInWork > 0 ? `<div style="font-size:0.7rem; color:var(--text-subtle);">в работе ~${ps.pendingInWork.toLocaleString('ru-RU')} ₽</div>` : '');
            }

            const contactLine = [p.contactName, p.telegram || p.phone].filter(Boolean).join(' · ') || '—';
            return `
                <tr>
                    <td>
                        <b style="color:var(--text-strong);">${esc(p.name)}</b>
                        <div style="font-size:0.74rem; color:var(--text-muted);">${esc(contactLine)}</div>
                    </td>
                    <td><span class="badge badge-neutral">${esc(p.segment || 'Кухни')}</span></td>
                    <td style="color:var(--text-muted);">${esc(p.commissionModel || '10% комиссия')}</td>
                    <td>${refHtml}</td>
                    <td>${payoutHtml}</td>
                    <td><span class="badge ${st.cls}">${st.text}</span></td>
                    <td style="white-space:nowrap; text-align:right;">
                        <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.copyPartnerUtm('${esc(p.id)}')">UTM</button>
                        <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.openPartnerModal('${esc(p.id)}')">Ред.</button>
                    </td>
                </tr>`;
        }).join('');
    }

    function renderDashboard(db) {
        const stats = computeDashboardStats(db, state.periodDays);

        const elPlan = document.getElementById('dash-objects-plan');
        const elHeroPct = document.getElementById('dash-hero-pct');
        const elHeroBar = document.getElementById('dash-hero-bar-fill');
        const elHeroSpark = document.getElementById('dash-hero-spark');
        const elDone = document.getElementById('dash-objects-done');
        const elPaid = document.getElementById('dash-objects-paid');
        const elPaidPct = document.getElementById('dash-paid-pct');
        const elDeltaDone = document.getElementById('dash-delta-done');
        const elBarDone = document.getElementById('dash-bar-done');
        const elBarPaid = document.getElementById('dash-bar-paid');
        const elBarDebt = document.getElementById('dash-bar-debt');
        const elDebtHint = document.getElementById('dash-debt-hint');
        const elL = document.getElementById('dash-total-leads');
        const elLeadsSpark = document.getElementById('dash-leads-spark');
        const elP = document.getElementById('dash-pipeline-sum');
        const elDb = document.getElementById('dash-objects-debt');
        const elDL = document.getElementById('dash-delta-leads');

        // Считаем плановую сумму смет по всем объектам автоматически
        const objsAll = (db && Array.isArray(db.objects)) ? db.objects : [];
        let kpiPlanSum = 0;
        objsAll.forEach(o => {
            if (Array.isArray(o.tasks) && o.tasks.length > 0) {
                o.tasks.forEach(t => { kpiPlanSum += (Number(t.price) || 0) * (Number(t.plan) || 0); });
            } else {
                kpiPlanSum += Number(o.totalSum) || 0;
            }
        });
        const kpiDoneSum = stats.objectsSummary.totalDone || 0;
        const kpiPaidSum = stats.objectsSummary.totalPaid || 0;
        const kpiDebtSum = Math.max(0, kpiDoneSum - kpiPaidSum);
        const kpiDonePct = kpiPlanSum > 0 ? Math.min(100, Math.round((kpiDoneSum / kpiPlanSum) * 100)) : 0;
        const kpiPaidPct = kpiPlanSum > 0 ? Math.min(100, Math.round((kpiPaidSum / kpiPlanSum) * 100)) : 0;
        const kpiDebtPct = kpiDoneSum > 0 ? Math.min(100, Math.round((kpiDebtSum / kpiDoneSum) * 100)) : 0;

        if (elPlan) elPlan.textContent = kpiPlanSum.toLocaleString('ru-RU') + ' ₽';
        if (elHeroPct) elHeroPct.textContent = `${kpiDonePct}% готово`;
        if (elHeroBar) elHeroBar.style.width = `${kpiDonePct}%`;
        if (elDone) elDone.textContent = kpiDoneSum.toLocaleString('ru-RU') + ' ₽';
        if (elDeltaDone) {
            elDeltaDone.className = 'kestrel-delta delta-neutral';
            elDeltaDone.textContent = kpiPlanSum > 0 ? `${kpiDonePct}%` : '';
        }
        if (elBarDone) elBarDone.style.width = `${kpiDonePct}%`;
        if (elPaid) {
            elPaid.textContent = kpiPaidSum.toLocaleString('ru-RU') + ' ₽';
            elPaid.style.color = kpiPaidSum > 0 ? 'var(--accent-emerald)' : 'var(--text-main)';
        }
        if (elPaidPct) elPaidPct.textContent = `${kpiPaidPct}%`;
        if (elBarPaid) elBarPaid.style.width = `${kpiPaidPct}%`;
        if (elBarDebt) elBarDebt.style.width = `${kpiDebtPct}%`;
        if (elDebtHint) elDebtHint.textContent = kpiDebtSum > 0 ? `${kpiDebtPct}% долга` : (kpiDoneSum === 0 && kpiPaidSum === 0 ? 'нет' : 'закрыт');
        if (elL) elL.textContent = stats.totalLeads.toLocaleString('ru-RU');
        if (elP) elP.textContent = stats.pipelineAmount.toLocaleString('ru-RU') + ' ₽';
        if (elDb) {
            elDb.textContent = kpiDebtSum.toLocaleString('ru-RU') + ' ₽';
            if (kpiDebtSum > 0) {
                elDb.style.color = 'var(--warning)';
            } else if (kpiDoneSum === 0 && kpiPaidSum === 0) {
                elDb.style.color = 'var(--text-muted)';
            } else {
                elDb.style.color = 'var(--accent-emerald)';
            }
        }

        // Живой спарклайн в главной карточке «Смета в работе» (по суммам задач/объектов)
        if (elHeroSpark) {
            const deals7 = (stats.last7Days || []).map(d => d.date);
            const vals = objsAll.length > 0
                ? objsAll.slice(0, 6).map(o => {
                    if (Array.isArray(o.tasks) && o.tasks.length > 0) {
                        return o.tasks.reduce((s, t) => s + (Number(t.price) || 0) * (Number(t.plan) || 0), 0);
                    }
                    return Number(o.totalSum) || 0;
                })
                : deals7.map(() => 0);
            const maxV = Math.max(1, ...vals);
            if (vals.length > 0) {
                const bars = vals.map((v, idx) => {
                    const h = v > 0 ? Math.max(6, Math.round((v / maxV) * 30)) : 4;
                    const op = (0.35 + (idx / Math.max(1, vals.length - 1)) * 0.65).toFixed(2);
                    return `<span style="flex:1; max-width:26px; height:${h}px; border-radius:6px 6px 3px 3px; background:linear-gradient(180deg, #00E5FF, #4F8BFF); opacity:${op};"></span>`;
                }).join('');
                elHeroSpark.innerHTML = `<div style="display:flex; align-items:flex-end; gap:6px; width:100%; height:32px;">${bars}</div>`;
            }
        }

        // Микро-столбики заявок за последние 7 дней внутри мини-карточки «Заявки»
        if (elLeadsSpark) {
            const dealsAllTmp = (db && Array.isArray(db.deals)) ? db.deals : [];
            const cntMap = {};
            dealsAllTmp.forEach(d => {
                const k = String(d.createdAt || d.date || '').slice(0, 10);
                if (k) cntMap[k] = (cntMap[k] || 0) + 1;
            });
            const seq = (stats.last7Days || []).map(d => cntMap[d.date] || 0);
            const mSeq = Math.max(1, ...seq);
            elLeadsSpark.innerHTML = seq.map((v, idx) => {
                const h = v > 0 ? Math.max(6, Math.round((v / mSeq) * 18)) : 3;
                const bg = v > 0 ? (idx === seq.length - 1 ? '#8B5CF6' : 'rgba(139,92,246,0.72)') : 'rgba(148,163,184,0.22)';
                return `<span style="flex:1; height:${h}px; border-radius:3px; background:${bg};"></span>`;
            }).join('');
        }

        // Микро-дельта по заявкам за последние два дня
        if (stats.days.length >= 2 && elDL) {
            const last = stats.days[stats.days.length - 1];
            const prev = stats.days[stats.days.length - 2];
            const diff = last.leads - prev.leads;
            elDL.className = 'kestrel-delta ' + (diff > 0 ? 'delta-up' : diff < 0 ? 'delta-down' : 'delta-neutral');
            elDL.textContent = diff > 0 ? `↑ +${diff}` : diff < 0 ? `↓ ${diff}` : '—';
        } else if (elDL) {
            elDL.textContent = '';
        }

        // 1. Понятный обзор: «Деньги по объектам» + календарные столбцы по дням (или Таблица)
        const trendsHost = document.getElementById('dash-trends-chart');
        if (trendsHost) {
            const days = stats.days;
            if (state.trendViewMode === 'table') {
                if (days.length === 0) {
                    trendsHost.innerHTML = `<div style="padding:46px 16px; text-align:center; color:var(--text-muted); font-size:0.82rem;">За выбранный период заявок пока нет. Добавьте первую кнопкой «+ Заявка».</div>`;
                } else {
                    trendsHost.innerHTML = `
                        <div class="table-wrap">
                            <table class="crm-table" style="min-width:440px;">
                                <thead>
                                    <tr><th>Дата</th><th>Заявки</th><th>Согласовано (шт.)</th><th>Согласовано (₽)</th></tr>
                                </thead>
                                <tbody>
                                    ${days.slice().reverse().map(d => `
                                        <tr>
                                            <td><b>${esc(formatShortDate(d.date))}</b></td>
                                            <td>${d.leads}</td>
                                            <td>${d.closedCount || 0}</td>
                                            <td style="color:var(--accent-emerald);">${(d.closedAmount || 0).toLocaleString('ru-RU')} ₽</td>
                                        </tr>`).join('')}
                                </tbody>
                            </table>
                        </div>`;
                }
            } else {
                // А. Расчёт денег по объектам (Смета -> Выполнено -> Оплачено -> К доплате)
                const objs = (db && Array.isArray(db.objects)) ? db.objects : [];
                let totalPlan = 0;
                objs.forEach(o => {
                    if (Array.isArray(o.tasks) && o.tasks.length > 0) {
                        o.tasks.forEach(t => {
                            totalPlan += (Number(t.price) || 0) * (Number(t.plan) || 0);
                        });
                    } else {
                        totalPlan += Number(o.totalSum) || 0;
                    }
                });
                const totalDone = stats.objectsSummary.totalDone || 0;
                const totalPaid = stats.objectsSummary.totalPaid || 0;
                const totalDebt = Math.max(0, totalDone - totalPaid);
                const moneyBase = Math.max(1, totalPlan, totalDone, totalPaid, totalDebt);
                const moneyRows = [
                    { label: 'Смета (план)', val: totalPlan, color: '#4F8BFF', pct: totalPlan > 0 ? '100%' : '0%' },
                    { label: 'Выполнено', val: totalDone, color: '#00E5FF', pct: totalPlan > 0 ? Math.round((totalDone / totalPlan) * 100) + '%' : '—' },
                    { label: 'Оплачено', val: totalPaid, color: '#10B981', pct: totalPlan > 0 ? Math.round((totalPaid / totalPlan) * 100) + '%' : '—' },
                    { label: 'К доплате', val: totalDebt, color: totalDebt > 0 ? '#F5A623' : '#64748B', pct: totalDone > 0 ? Math.round((totalDebt / totalDone) * 100) + '%' : '—' }
                ];

                const moneyBarsHtml = `
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px 18px; padding:12px 14px; border-radius:10px; background:rgba(148,163,184,0.04); border:1px solid rgba(148,163,184,0.1); margin-bottom:16px;">
                        ${moneyRows.map(r => {
                            const w = r.val > 0 ? Math.max(3, Math.round((r.val / moneyBase) * 100)) : 0;
                            return `
                                <div>
                                    <div style="display:flex; justify-content:space-between; align-items:baseline; font-size:0.74rem; margin-bottom:5px; gap:8px;">
                                        <span style="color:var(--text-muted);">${r.label}</span>
                                        <span style="font-weight:700; color:var(--text-main); white-space:nowrap;">${r.val.toLocaleString('ru-RU')} ₽ <span style="color:var(--text-subtle); font-weight:500;">${r.pct}</span></span>
                                    </div>
                                    <div style="height:6px; border-radius:999px; background:rgba(148,163,184,0.12); overflow:hidden;">
                                        <div style="height:100%; width:${w}%; border-radius:999px; background:${r.color}; transition:width 0.35s ease;"></div>
                                    </div>
                                </div>`;
                        }).join('')}
                    </div>`;

                // Б. Честная календарная шкала за выбранный период (7 / 14 / 30 дней)
                const dayMap = new Map();
                days.forEach(d => dayMap.set(d.date, d));

                const toIso = dt => {
                    const y = dt.getFullYear();
                    const m = String(dt.getMonth() + 1).padStart(2, '0');
                    const day = String(dt.getDate()).padStart(2, '0');
                    return `${y}-${m}-${day}`;
                };

                const today = new Date();
                today.setHours(0, 0, 0, 0);
                let span = state.periodDays === 'all' ? 14 : (Number(state.periodDays) || 14);
                if (state.periodDays === 'all' && days.length > 0) {
                    const first = new Date(days[0].date + 'T00:00:00');
                    const diffDays = Math.ceil((today - first) / 86400000) + 1;
                    span = Math.min(30, Math.max(7, diffDays));
                }

                const calDays = [];
                for (let offset = span - 1; offset >= 0; offset--) {
                    const dt = new Date(today);
                    dt.setDate(today.getDate() - offset);
                    const key = toIso(dt);
                    const found = dayMap.get(key);
                    calDays.push(found || { date: key, touches: 0, leads: 0, closedCount: 0, closedAmount: 0 });
                }

                const maxBar = Math.max(1, ...calDays.map(d => Math.max(d.leads || 0, d.closedCount || 0)));
                const labelStep = calDays.length <= 10 ? 1 : calDays.length <= 18 ? 2 : 5;
                const barH = 104;

                const barsHtml = calDays.map((d, i) => {
                    const l = d.leads || 0;
                    const c = d.closedCount || 0;
                    const hasAny = l > 0 || c > 0;
                    const topVal = Math.max(l, c);
                    const dateShort = esc(formatShortDate(d.date));
                    const showDate = (i % labelStep === 0) || (i === calDays.length - 1);
                    const tip = `${formatShortDate(d.date)}: заявок ${l} · согласовано ${c}`;

                    const col = (val, color) => {
                        const h = val > 0 ? Math.max(10, Math.round((val / maxBar) * barH)) : 2;
                        return `<div style="width:${calDays.length > 20 ? 5 : 9}px; height:${h}px; border-radius:3px 3px 1px 1px; background:${val > 0 ? color : 'rgba(148,163,184,0.16)'};"></div>`;
                    };

                    return `
                        <div title="${esc(tip)}" style="flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:4px; cursor:default;">
                            <div style="font-size:10px; font-weight:700; color:${hasAny ? 'var(--text-main)' : 'transparent'}; line-height:1; height:12px;">${hasAny ? topVal : '0'}</div>
                            <div style="height:${barH}px; display:flex; align-items:flex-end; justify-content:center; gap:3px; width:100%; border-bottom:1px solid rgba(148,163,184,0.14); padding-bottom:2px;">
                                ${col(l, '#F5A623')}
                                ${col(c, '#10B981')}
                            </div>
                            <div style="font-size:9.5px; color:${showDate ? 'var(--text-subtle)' : 'transparent'}; white-space:nowrap; height:14px; line-height:14px;">${showDate ? dateShort : '.'}</div>
                        </div>`;
                }).join('');

                trendsHost.innerHTML = `
                    ${moneyBarsHtml}
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                        <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">Календарь заявок (${calDays.length} дн.)</span>
                        <span style="display:inline-flex; gap:12px; font-size:0.72rem; color:var(--text-subtle);">
                            <span><span class="legend-dot" style="background:#F5A623; display:inline-block; margin-right:5px;"></span>Заявки</span>
                            <span><span class="legend-dot" style="background:#10B981; display:inline-block; margin-right:5px;"></span>Согласовано</span>
                        </span>
                    </div>
                    <div style="display:flex; align-items:flex-end; gap:4px; padding:4px 2px 0;">
                        ${barsHtml}
                    </div>`;
            }
        }

        // 2. Нижняя таблица с вкладками (Свежие заявки | По дням | По каналам)
        const bottomHost = document.getElementById('dash-bottom-table');
        if (bottomHost) {
            if (state.overviewTab === 'days') {
                const activeDays = stats.days.filter(d => (d.leads || 0) > 0 || (d.closedCount || 0) > 0 || (d.closedAmount || 0) > 0);
                if (activeDays.length === 0) {
                    bottomHost.innerHTML = `<div style="padding:22px; text-align:center; color:var(--text-muted); font-size:0.82rem;">За выбранный период заявок нет</div>`;
                } else {
                    bottomHost.innerHTML = `
                        <div class="table-wrap">
                            <table class="crm-table">
                                <thead><tr><th>Дата</th><th>Заявки</th><th>Согласовано (шт.)</th><th>Согласовано (₽)</th></tr></thead>
                                <tbody>
                                    ${activeDays.slice().reverse().map(d => `
                                            <tr>
                                                <td><b style="color:var(--text-strong);">${esc(formatShortDate(d.date))}</b></td>
                                                <td><b>${d.leads}</b></td>
                                                <td>${d.closedCount || 0}</td>
                                                <td style="color:var(--accent-emerald);">${(d.closedAmount || 0).toLocaleString('ru-RU')} ₽</td>
                                            </tr>`).join('')}
                                </tbody>
                            </table>
                        </div>`;
                }
            } else if (state.overviewTab === 'channels') {
                const totalChLeads = Math.max(1, stats.channels.reduce((s, c) => s + (c.leads || 0), 0));
                const leadChannels = stats.channels.filter(c => (c.leads || 0) > 0);
                if (leadChannels.length === 0) {
                    bottomHost.innerHTML = `<div style="padding:22px; text-align:center; color:var(--text-muted); font-size:0.82rem;">Заявок по каналам пока нет</div>`;
                } else {
                    bottomHost.innerHTML = `
                        <div class="table-wrap">
                            <table class="crm-table">
                                <thead><tr><th>Источник</th><th>Заявки</th><th>Доля</th><th>Согласовано (₽)</th></tr></thead>
                                <tbody>
                                    ${leadChannels.map(c => {
                                        const pct = Math.round(((c.leads || 0) / totalChLeads) * 100);
                                        return `
                                            <tr>
                                                <td><span class="legend-dot" style="background:${c.color}; display:inline-block; margin-right:8px;"></span><b style="color:var(--text-strong);">${esc(c.label)}</b></td>
                                                <td><b>${c.leads}</b></td>
                                                <td><span class="badge badge-future">${pct}%</span></td>
                                                <td style="color:var(--accent-emerald);">${c.closedAmount.toLocaleString('ru-RU')} ₽</td>
                                            </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>`;
                }
            } else {
                const recent = (db.deals || []).slice(0, 6);
                const objs = db.objects || [];
                if (recent.length === 0) {
                    bottomHost.innerHTML = `<div style="padding:22px; text-align:center; color:var(--text-muted); font-size:0.82rem;">Заявок пока нет. Нажмите «+ Заявка» в шапке.</div>`;
                } else {
                    bottomHost.innerHTML = `
                        <div class="table-wrap">
                            <table class="crm-table">
                                <thead><tr><th>Дата</th><th>Заявка</th><th>Контакт</th><th>Статус</th><th>Канал</th><th></th></tr></thead>
                                <tbody>
                                    ${recent.map(d => {
                                        const due = getDueBadge(d);
                                        const isHot = due.key === 'today' || due.key === 'overdue';
                                        const hasObj = objs.some(o => o.sourceDealId === d.id);
                                        const refBadge = d.referredByPartnerName ? ` <span class="badge badge-future" style="font-size:0.65rem;" title="От партнёра: ${esc(d.referredByPartnerName)}">🤝 ${esc(d.referredByPartnerName)}</span>` : '';
                                        return `
                                            <tr>
                                                <td style="white-space:nowrap; color:var(--text-muted);">
                                                    <span style="display:inline-flex; align-items:center; gap:6px;">
                                                        ${isHot ? '<span class="dot-live"></span>' : ''}${esc(formatShortDate(d.createdAt || d.nextDate))}
                                                    </span>
                                                </td>
                                                <td><b style="color:var(--text-strong);">${esc(d.title)}</b>${hasObj ? ' <span class="badge badge-done" style="font-size:0.65rem;">🔗 Объект</span>' : ''}${refBadge}</td>
                                                <td style="color:var(--text-muted);">${esc(d.contactName || d.telegram || d.phone || '—')}</td>
                                                <td><span class="badge ${due.cls}">${esc(due.text)}</span></td>
                                                <td style="color:var(--text-muted);">${esc(d.channel)}</td>
                                                <td style="text-align:right; white-space:nowrap;">
                                                    <button type="button" class="btn btn-outline btn-sm" onclick="VG_CRM_SALES.openDealModal('${esc(d.id)}')">Открыть</button>
                                                </td>
                                            </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>`;
                }
            }
        }

        // 3. Правая колонка, виджет 1: «Объекты в работе» (в стиле карточки Instagram со скрина)
        const objWidget = document.getElementById('rail-objects-widget');
        if (objWidget) {
            const os = stats.objectsSummary;
            const R = 20;
            const C = 2 * Math.PI * R;
            const dash = (os.avgProgress / 100) * C;
            const previewObjs = (db.objects || []).slice(0, 3);
            objWidget.innerHTML = `
                <div class="rail-head">
                    <span class="rail-title">Объекты в работе</span>
                    <span class="rail-pill">${os.count} шт.</span>
                </div>
                <div class="rail-highlight">
                    <div>
                        <div class="rail-sub-label">Средний прогресс</div>
                        <div class="rail-big-num">${os.avgProgress}%</div>
                    </div>
                    <svg width="50" height="50" viewBox="0 0 50 50">
                        <circle cx="25" cy="25" r="${R}" fill="transparent" stroke="rgba(148,163,184,0.16)" stroke-width="4.5" />
                        <circle cx="25" cy="25" r="${R}" fill="transparent" stroke="#4F8BFF" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 25 25)" />
                    </svg>
                </div>
                <div class="rail-rows" style="margin-bottom:8px;">
                    <div class="rail-row"><span class="rail-row-label">Выполнено</span><span class="rail-row-val">${os.totalDone.toLocaleString('ru-RU')} ₽</span></div>
                    <div class="rail-row"><span class="rail-row-label">Оплачено</span><span class="rail-row-val" style="color:${os.totalPaid > 0 ? 'var(--accent-emerald)' : 'var(--text-muted)'};">${os.totalPaid.toLocaleString('ru-RU')} ₽</span></div>
                    <div class="rail-row"><span class="rail-row-label">К доплате</span><span class="rail-row-val" style="color:${os.totalDebt > 0 ? 'var(--warning)' : (os.totalDone === 0 && os.totalPaid === 0 ? 'var(--text-muted)' : 'var(--accent-emerald)')};">${os.totalDebt.toLocaleString('ru-RU')} ₽</span></div>
                </div>
                ${previewObjs.length > 0 ? `<div style="border-top:1px solid var(--border-light); padding-top:8px;">
                    ${previewObjs.map(o => `<button type="button" class="rail-obj-item" onclick="VG_CRM_SALES.openObjectFromOverview('${esc(o.id)}')">
                        <div class="rail-obj-top"><span class="rail-obj-name">${esc(o.name)}</span><span style="font-size:0.71rem; color:var(--accent-blue-soft); font-weight:600;">→</span></div>
                        <div class="rail-obj-meta"><span>${esc(o.stage || 'В работе')}</span><span>${Number(o.progress) || 0}%</span></div>
                    </button>`).join('')}
                </div>` : ''}
                <button type="button" class="btn btn-outline btn-sm" style="width:100%; margin-top:8px;" onclick="VG_CRM_SALES.switchView('objects')">Открыть все объекты</button>`;
        }

        // 4. Правая колонка, виджет 2: «Заявки · 7Д» (считается автоматически из реальных заявок)
        const actWidget = document.getElementById('rail-activity-widget');
        if (actWidget) {
            const dealsAll = (db && Array.isArray(db.deals)) ? db.deals : [];
            const leadsByDate = {};
            dealsAll.forEach(d => {
                const key = String(d.createdAt || d.date || '').slice(0, 10);
                if (key) leadsByDate[key] = (leadsByDate[key] || 0) + 1;
            });
            const d7 = (stats.last7Days || []).map(d => ({
                date: d.date,
                leads: leadsByDate[d.date] || 0
            }));
            const sum7 = d7.reduce((s, d) => s + d.leads, 0);
            const max7 = Math.max(1, ...d7.map(d => d.leads));
            const bars = d7.map((d, idx) => {
                const h = d.leads > 0 ? Math.max(8, (d.leads / max7) * 52) : 4;
                const x = idx * 36 + 6;
                const y = 60 - h;
                const fill = d.leads > 0 ? (idx === d7.length - 1 ? '#F5A623' : 'rgba(245, 166, 35, 0.72)') : 'rgba(148, 163, 184, 0.18)';
                return `<rect x="${x}" y="${y.toFixed(1)}" width="22" height="${h.toFixed(1)}" rx="4" fill="${fill}"><title>${esc(formatShortDate(d.date))}: ${d.leads} заяв.</title></rect>
                        <text x="${x + 11}" y="74" text-anchor="middle" fill="var(--text-subtle)" font-size="9">${esc(d.date.slice(-2))}</text>`;
            }).join('');
            const totalLeadAll = Math.max(1, stats.channels.reduce((s, c) => s + (c.leads || 0), 0));
            const topCh = stats.channels.filter(c => (c.leads || 0) > 0).slice(0, 3);
            actWidget.innerHTML = `
                <div class="rail-head">
                    <span class="rail-title">Заявки</span>
                    <span class="rail-pill">7Д</span>
                </div>
                <div class="rail-sub-label">Поступило за 7 дней (авто)</div>
                <div class="rail-big-num" style="margin-bottom:10px;">${sum7.toLocaleString('ru-RU')}</div>
                <svg viewBox="0 0 256 80" style="width:100%; height:auto; display:block; margin-bottom:10px;">${bars}</svg>
                <div class="rail-rows" style="margin-bottom:10px;">
                    ${topCh.length > 0 ? topCh.map(c => {
                        const pct = Math.round(((c.leads || 0) / totalLeadAll) * 100);
                        return `<div class="rail-row">
                        <span class="rail-row-label"><span class="legend-dot" style="background:${c.color}; display:inline-block; margin-right:6px;"></span>${esc(c.id)}</span>
                        <span class="rail-row-val">${c.leads} з. · <span style="color:var(--accent-emerald);">${pct}%</span></span>
                    </div>`;
                    }).join('') : `<div style="font-size:0.76rem; color:var(--text-muted); padding:4px 0;">Заявок за период пока нет</div>`}
                </div>
                <button type="button" class="btn btn-outline btn-sm" style="width:100%;" onclick="VG_CRM_SALES.openDealModal()">+ Новая заявка</button>`;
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

    function syncDealCommissionBox() {
        const wrap = document.getElementById('deal-commission-wrap');
        const partnerSel = document.getElementById('deal-partner-input');
        const amtInput = document.getElementById('deal-amount-input');
        const commInput = document.getElementById('deal-commission-input');
        const hintEl = document.getElementById('deal-commission-hint');
        if (!wrap || !partnerSel) return;

        const pid = partnerSel.value;
        if (!pid) {
            wrap.style.display = 'none';
            return;
        }
        wrap.style.display = 'block';
        const db = getHostDb();
        const partner = (db.partners || []).find(p => p.id === pid);
        const autoAmt = computePartnerCommission({ referredByPartnerId: pid, amount: Number(amtInput?.value) || 0 }, partner);
        const modelLabel = (partner && partner.commissionModel) ? partner.commissionModel : 'не указана';
        if (commInput) {
            commInput.placeholder = `Авто: ${autoAmt.toLocaleString('ru-RU')} ₽ (${modelLabel})`;
        }
        if (hintEl) {
            hintEl.textContent = `Оставьте пустым для авто-расчёта по условиям партнёра: ${autoAmt.toLocaleString('ru-RU')} ₽ (${modelLabel}).`;
        }
    }

    function markDealCommissionPaid(dealId) {
        const db = getHostDb();
        const deal = (db.deals || []).find(d => d.id === dealId);
        if (!deal) return;
        deal.partnerCommissionPaid = true;
        deal.partnerCommissionPaidDate = todayIso();
        persistHostDb(db);
        renderAllSalesViews();
        showToast('Комиссия отмечена как выплаченная');
    }

    function markPartnerPaid(partnerId) {
        const db = getHostDb();
        const partner = (db.partners || []).find(p => p.id === partnerId);
        if (!partner) return;
        const unpaidDeals = (db.deals || []).filter(d =>
            d.referredByPartnerId === partnerId &&
            d.stage === 'closed' &&
            !d.partnerCommissionPaid &&
            computePartnerCommission(d, partner) > 0
        );
        if (unpaidDeals.length === 0) {
            showToast('Нет комиссий к выплате');
            return;
        }
        const total = unpaidDeals.reduce((s, d) => s + computePartnerCommission(d, partner), 0);
        if (!confirm(`Отметить выплату ${total.toLocaleString('ru-RU')} ₽ партнёру «${partner.name}»? (${unpaidDeals.length} закр. заявок)`)) {
            return;
        }
        const dt = todayIso();
        unpaidDeals.forEach(d => {
            d.partnerCommissionPaid = true;
            d.partnerCommissionPaidDate = dt;
        });
        persistHostDb(db);
        renderAllSalesViews();
        showToast(`Выплата ${total.toLocaleString('ru-RU')} ₽ отмечена`);
    }

    function openDealModal(dealId) {
        const db = getHostDb();
        const deal = dealId ? db.deals.find(d => d.id === dealId) : null;

        document.getElementById('deal-id-input').value = deal ? deal.id : '';
        document.getElementById('deal-title-input').value = deal ? deal.title : '';
        document.getElementById('deal-contact-input').value = deal ? deal.contactName : '';
        document.getElementById('deal-phone-input').value = deal ? deal.phone : '';
        document.getElementById('deal-tg-input').value = deal ? deal.telegram : '';
        document.getElementById('deal-channel-input').value = deal ? deal.channel : 'Авито';
        document.getElementById('deal-stage-input').value = deal ? deal.stage : 'new';
        document.getElementById('deal-amount-input').value = deal ? deal.amount : 42000;
        document.getElementById('deal-next-action-input').value = deal ? deal.nextAction : '';
        document.getElementById('deal-next-date-input').value = deal ? (deal.nextDate || todayIso()) : todayIso();
        document.getElementById('deal-notes-input').value = deal ? deal.notes : '';

        // Наполняем список B2B-партнёров из отдельного справочника db.partners
        const partnerSel = document.getElementById('deal-partner-input');
        if (partnerSel) {
            const partners = Array.isArray(db.partners) ? db.partners : [];
            partnerSel.innerHTML = `<option value="">Прямой клиент (без партнёра)</option>` +
                partners.map(p => `<option value="${esc(p.id)}">${esc(p.name)}${p.segment ? ' (' + esc(p.segment) + ')' : ''}</option>`).join('');
            partnerSel.value = deal ? (deal.referredByPartnerId || '') : '';
        }

        const commInp = document.getElementById('deal-commission-input');
        const commPaidCb = document.getElementById('deal-commission-paid');
        if (commInp) commInp.value = (deal && deal.partnerCommission !== null && deal.partnerCommission !== undefined) ? deal.partnerCommission : '';
        if (commPaidCb) commPaidCb.checked = Boolean(deal && deal.partnerCommissionPaid);
        syncDealCommissionBox();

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

        const titleEl = document.getElementById('deal-modal-title');
        if (titleEl) titleEl.textContent = deal ? 'Редактировать заявку' : '+ Новая заявка';

        const delBtn = document.getElementById('deal-delete-btn');
        if (delBtn) delBtn.style.display = deal ? 'inline-flex' : 'none';

        document.getElementById('modal-deal').classList.add('active');
    }

    function saveDealForm() {
        const title = document.getElementById('deal-title-input').value.trim();
        if (!title) {
            alert('Укажите название объекта или адрес');
            return;
        }
        const id = document.getElementById('deal-id-input').value.trim();
        const db = getHostDb();
        const existing = id ? db.deals.find(d => d.id === id) : null;

        const refPartnerId = document.getElementById('deal-partner-input')?.value || '';
        const partnerObj = refPartnerId ? (db.partners || []).find(p => p.id === refPartnerId) : null;
        const refPartnerName = partnerObj ? partnerObj.name : '';
        const commissionModel = partnerObj ? (`От партнёра: ${partnerObj.name}`) : 'Прямой клиент';
        const stageVal = document.getElementById('deal-stage-input').value;
        const rawCommVal = (document.getElementById('deal-commission-input')?.value || '').trim();
        const partnerCommission = (refPartnerId && rawCommVal !== '' && Number(rawCommVal) >= 0) ? Math.round(Number(rawCommVal)) : null;
        const partnerCommissionPaid = Boolean(refPartnerId && document.getElementById('deal-commission-paid')?.checked);
        const partnerCommissionPaidDate = partnerCommissionPaid
            ? ((existing && existing.partnerCommissionPaidDate) || todayIso())
            : '';

        const payload = {
            id: existing ? existing.id : ('deal_' + Date.now()),
            title,
            contactName: document.getElementById('deal-contact-input').value.trim(),
            phone: document.getElementById('deal-phone-input').value.trim(),
            telegram: document.getElementById('deal-tg-input').value.trim(),
            type: 'B2C',
            channel: document.getElementById('deal-channel-input').value,
            stage: stageVal,
            amount: Number(document.getElementById('deal-amount-input').value) || 0,
            commissionModel,
            meddpicc: 0,
            health: 'green',
            utmSlug: '',
            referredByPartnerId: refPartnerId,
            referredByPartnerName: refPartnerName,
            partnerCommission,
            partnerCommissionPaid,
            partnerCommissionPaidDate,
            nextAction: document.getElementById('deal-next-action-input').value.trim(),
            nextDate: document.getElementById('deal-next-date-input').value,
            nextDone: existing ? (stageVal === 'closed' ? true : existing.nextDone) : (stageVal === 'closed'),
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

    function openPartnerModal(partnerId) {
        const db = getHostDb();
        const partner = partnerId ? (db.partners || []).find(p => p.id === partnerId) : null;

        document.getElementById('partner-id-input').value = partner ? partner.id : '';
        document.getElementById('partner-name-input').value = partner ? partner.name : '';
        document.getElementById('partner-contact-input').value = partner ? partner.contactName : '';
        document.getElementById('partner-phone-input').value = partner ? partner.phone : '';
        document.getElementById('partner-tg-input').value = partner ? partner.telegram : '';
        document.getElementById('partner-segment-input').value = partner ? (partner.segment || 'Кухни') : 'Кухни';
        document.getElementById('partner-model-input').value = partner ? (partner.commissionModel || '10% комиссия') : '10% комиссия';
        document.getElementById('partner-status-input').value = partner ? (partner.status || 'active') : 'active';
        document.getElementById('partner-utm-input').value = partner ? (partner.utmSlug || '') : '';
        document.getElementById('partner-notes-input').value = partner ? (partner.notes || '') : '';

        const titleEl = document.getElementById('partner-modal-title');
        if (titleEl) titleEl.textContent = partner ? 'Редактировать партнёра' : '+ Новый партнёр B2B';

        const delBtn = document.getElementById('partner-delete-btn');
        if (delBtn) delBtn.style.display = partner ? 'inline-flex' : 'none';

        document.getElementById('modal-partner').classList.add('active');
    }

    function savePartnerForm() {
        const name = document.getElementById('partner-name-input').value.trim();
        if (!name) {
            alert('Укажите название компании или имя партнёра');
            return;
        }
        const id = document.getElementById('partner-id-input').value.trim();
        const db = getHostDb();
        if (!Array.isArray(db.partners)) db.partners = [];
        const existing = id ? db.partners.find(p => p.id === id) : null;

        const payload = {
            id: existing ? existing.id : ('partner_' + Date.now()),
            name,
            contactName: document.getElementById('partner-contact-input').value.trim(),
            phone: document.getElementById('partner-phone-input').value.trim(),
            telegram: document.getElementById('partner-tg-input').value.trim(),
            segment: document.getElementById('partner-segment-input').value,
            commissionModel: document.getElementById('partner-model-input').value,
            status: document.getElementById('partner-status-input').value,
            utmSlug: document.getElementById('partner-utm-input').value.trim(),
            notes: document.getElementById('partner-notes-input').value.trim(),
            createdAt: existing ? existing.createdAt : todayIso(),
            isDemo: false
        };

        if (existing) {
            Object.assign(existing, payload);
            // Обновляем отображаемое имя партнёра в привязанных заявках клиентов
            (db.deals || []).forEach(d => {
                if (d.referredByPartnerId === payload.id) {
                    d.referredByPartnerName = payload.name;
                    d.commissionModel = `От партнёра: ${payload.name}`;
                }
            });
        } else {
            db.partners.unshift(payload);
        }

        persistHostDb(db);
        document.getElementById('modal-partner').classList.remove('active');
        renderAllSalesViews();
        showToast(existing ? 'Партнёр обновлён' : 'Партнёр добавлен в справочник');
    }

    function deleteCurrentPartner() {
        const id = document.getElementById('partner-id-input').value.trim();
        if (!id || !confirm('Удалить этого партнёра из справочника? Заявки клиентов останутся.')) return;
        const db = getHostDb();
        db.partners = (db.partners || []).filter(p => p.id !== id);
        (db.deals || []).forEach(d => {
            if (d.referredByPartnerId === id) {
                d.referredByPartnerId = '';
                d.referredByPartnerName = '';
                d.commissionModel = 'Прямой клиент';
            }
        });
        persistHostDb(db);
        document.getElementById('modal-partner').classList.remove('active');
        renderAllSalesViews();
        showToast('Партнёр удалён');
    }

    function copyPartnerUtm(partnerId) {
        const db = getHostDb();
        const partner = (db.partners || []).find(p => p.id === partnerId);
        if (!partner) return;
        const url = buildUtmUrl(partner);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => showToast('UTM-ссылка партнёра скопирована'))
                .catch(() => prompt('Скопируйте ссылку:', url));
        } else {
            prompt('Скопируйте ссылку:', url);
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
        const partner = (db.partners || []).find(p => p.id === dealId);
        if (partner) {
            copyPartnerUtm(partner.id);
            return;
        }
        const deal = (db.deals || []).find(d => d.id === dealId);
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
        if (!confirm('Удалить все демо-карточки, демо-партнёров, тестовый объект и тестовую статистику? Ваши реальные данные останутся.')) return;
        const db = getHostDb();
        db.objects = (db.objects || []).filter(o => !o.isDemo && o.id !== 'obj_1');
        db.deals = (db.deals || []).filter(d => !d.isDemo);
        db.partners = (db.partners || []).filter(p => !p.isDemo);
        db.dailyMetrics = (db.dailyMetrics || []).filter(m => !m.isDemo);
        db.crmMeta = Object.assign({}, db.crmMeta, {
            demoCleared: true,
            objectsCleared: db.objects.length === 0,
            partners: db.partners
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
        if (!Array.isArray(db.partners)) db.partners = [];
        const existPartnerIds = new Set(db.partners.map(p => p.id));
        seed.partners.forEach(p => { if (!existPartnerIds.has(p.id)) db.partners.push(p); });
        const existMetricDates = new Set(db.dailyMetrics.map(m => m.date));
        seed.dailyMetrics.forEach(m => { if (!existMetricDates.has(m.date)) db.dailyMetrics.push(m); });
        db.crmMeta = Object.assign({}, db.crmMeta, { demoCleared: false, partners: db.partners });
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

        // Авто-выбор синхронизации с объектом при создании заявки в работе/закрытой
        const syncAutoHandler = () => {
            const idInp = document.getElementById('deal-id-input');
            const syncCb = document.getElementById('deal-sync-object');
            const stageEl = document.getElementById('deal-stage-input');
            if (!idInp || !syncCb || !stageEl) return;
            if (idInp.value.trim() || syncCb.dataset.userTouched) return;
            syncCb.checked = (stageEl.value === 'work' || stageEl.value === 'closed');
        };
        document.getElementById('deal-stage-input')?.addEventListener('change', syncAutoHandler);

        // При выборе партнёра в заявке подставляем его сегмент в канал и обновляем блок комиссии
        document.getElementById('deal-partner-input')?.addEventListener('change', e => {
            const pid = e.target.value;
            if (pid) {
                const db = getHostDb();
                const partner = (db.partners || []).find(p => p.id === pid);
                const chEl = document.getElementById('deal-channel-input');
                if (partner && chEl && ['Кухни', 'Дизайнеры', 'Потолки/Прорабы'].includes(partner.segment)) {
                    chEl.value = partner.segment;
                }
            }
            syncDealCommissionBox();
        });
        document.getElementById('deal-amount-input')?.addEventListener('input', syncDealCommissionBox);
    }

    root.VG_CRM_SALES = {
        STAGES,
        CHANNELS,
        ensureSalesData,
        mergeServerDb,
        computePipelineKpis,
        computeDashboardStats,
        computePartnerCommission,
        computePartnerPayoutSummary,
        parseEstimateDraftToObject,
        buildUtmUrl,
        buildDealsCsv,
        buildChannelsCsv,
        getDueBadge,
        switchView,
        toggleTheme,
        applyTheme,
        setOverviewTab,
        toggleTrendMode,
        setPipelineFilter,
        setDealsViewMode,
        resetDealsFilters,
        setPartnerSegmentFilter,
        advanceDealStage,
        filterByChannel,
        openObjectFromOverview,
        setChartMetric(metric) {
            state.chartMetric = metric === 'leads' ? 'leads' : 'touches';
            document.querySelectorAll('[data-chart-metric]').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-chart-metric') === state.chartMetric);
            });
            renderDashboard(getHostDb());
        },
        renderAllSalesViews,
        openDealModal,
        syncDealCommissionBox,
        markDealCommissionPaid,
        markPartnerPaid,
        saveDealForm,
        deleteCurrentDeal,
        openPartnerModal,
        savePartnerForm,
        deleteCurrentPartner,
        copyPartnerUtm,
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
