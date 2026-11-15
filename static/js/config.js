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

    root.VG_API = 'https://voltgroup-bot.onrender.com';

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
        site: 'voltgroup-spb.ru',
        siteUrl: 'https://voltgroup-spb.ru',
        region: 'Санкт-Петербург и ЛО',
        city: 'г. Санкт-Петербург',
        brandName: 'VoltGroup'
    };

    /**
     * Ранний фоновый прогрев бэкенда Render при первом взаимодействии с сайтом.
     * Запускается при первом скролле, касании экрана или через 3 секунды после открытия.
     * Предотвращает задержки и обрыв заявок из-за холодного старта контейнера на Render.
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

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        const opts = { once: true, passive: true };
        window.addEventListener('scroll', pingBackend, opts);
        window.addEventListener('touchstart', pingBackend, opts);
        window.addEventListener('mousemove', pingBackend, opts);
        setTimeout(pingBackend, 3000);
    }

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

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            VG_API: root.VG_API,
            VG_COMPANY: root.VG_COMPANY,
            VG_PING_BACKEND: root.VG_PING_BACKEND,
            VG_GET_LEAD_SOURCE: root.VG_GET_LEAD_SOURCE
        };
    }
})();
