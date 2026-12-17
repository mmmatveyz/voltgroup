/**
 * tools/test_cookies.js
 * Автоматический тест для модуля static/js/cookies.js и проверки согласия cookies (Задача 021 / Пункт № 12 AUDIT.md)
 */

import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
    totalTests++;
    if (condition) {
        passedTests++;
        console.log(`  ✓ PASS: ${message}`);
    } else {
        failedTests++;
        console.error(`  ✗ FAIL: ${message}`);
    }
}

console.log('--- Тестирование модуля cookies.js и согласия на cookies ---');

// 1. Проверка существования и содержимого static/js/cookies.js
const cookiesJsPath = path.join(rootDir, 'static', 'js', 'cookies.js');
assert(fs.existsSync(cookiesJsPath), 'Файл static/js/cookies.js существует');

const cookiesJsContent = fs.readFileSync(cookiesJsPath, 'utf-8');
assert(cookiesJsContent.includes("const CONSENT_KEY = 'vg_consent'"), 'CONSENT_KEY задан как vg_consent');
assert(cookiesJsContent.includes('const YM_ID = 108492681'), 'Идентификатор счетчика YM_ID = 108492681');
assert(cookiesJsContent.includes('window.resetCookieConsent'), 'Экспортирована функция resetCookieConsent');
assert(cookiesJsContent.includes('vg-cookie-banner'), 'Присутствует верстка баннера с ID vg-cookie-banner');
assert(cookiesJsContent.includes('vg-cookie-accept-all'), 'Присутствует кнопка согласия Принять все');
assert(cookiesJsContent.includes('vg-cookie-accept-necessary'), 'Присутствует кнопка Только необходимые');

// 2. Проверка всех 10 HTML-страниц: отсутствие безусловной инициализации Метрики и наличие cookies.js
const htmlFiles = [
    { file: 'index.html', scriptRel: './static/js/cookies.js' },
    { file: 'estimate.html', scriptRel: './static/js/cookies.js' },
    { file: 'works.html', scriptRel: './static/js/cookies.js' },
    { file: 'privacy.html', scriptRel: './static/js/cookies.js' },
    { file: 'offer.html', scriptRel: './static/js/cookies.js' },
    { file: 'cookies.html', scriptRel: './static/js/cookies.js' },
    { file: '404.html', scriptRel: './static/js/cookies.js' },
    { file: 'install/index.html', scriptRel: '../static/js/cookies.js' },
    { file: 'engineering/index.html', scriptRel: '../static/js/cookies.js' },
    { file: 'contacts/index.html', scriptRel: '../static/js/cookies.js' },
];

for (const item of htmlFiles) {
    const fullPath = path.join(rootDir, item.file);
    assert(fs.existsSync(fullPath), `Файл ${item.file} существует`);
    const content = fs.readFileSync(fullPath, 'utf-8');

    // Проверяем, что нет безусловной инициализации ym(108492681, 'init', ...)
    const hasUnconditionalYm = /ym\(\s*108492681\s*,\s*['"]init['"]/.test(content);
    assert(!hasUnconditionalYm, `${item.file}: безусловный вызов ym(108492681, 'init') удалён`);

    // Проверяем подключение cookies.js
    const hasScriptTag = content.includes(item.scriptRel);
    assert(hasScriptTag, `${item.file}: содержит подключение ${item.scriptRel}`);
}

// 3. Проверка интерактивного блока управления cookies на cookies.html
const cookiesHtmlContent = fs.readFileSync(path.join(rootDir, 'cookies.html'), 'utf-8');
assert(cookiesHtmlContent.includes('id="btn-cookie-settings"'), 'cookies.html содержит кнопку btn-cookie-settings');
assert(cookiesHtmlContent.includes('id="cookie-status-text"'), 'cookies.html содержит индикатор cookie-status-text');

// 4. Проверка стилей баннера в static/css/style.css
const styleCssPath = path.join(rootDir, 'static', 'css', 'style.css');
const styleCssContent = fs.readFileSync(styleCssPath, 'utf-8');
assert(styleCssContent.includes('.cookie-banner'), 'style.css содержит класс .cookie-banner');
assert(styleCssContent.includes('.cookie-banner.visible'), 'style.css содержит класс анимации .cookie-banner.visible');
assert(styleCssContent.includes('.cookie-banner-actions'), 'style.css содержит стили кнопок .cookie-banner-actions');

// 5. Проверка раздельных целей Яндекс.Метрики в config.js и estimate.js
const require = createRequire(import.meta.url);
const rawConfig = require(path.join(rootDir, 'static', 'js', 'config.js'));
const configMod = (rawConfig && typeof rawConfig.VG_REACH_GOAL === 'function') ? rawConfig : globalThis;
assert(typeof configMod.VG_REACH_GOAL === 'function', 'config.js экспортирует VG_REACH_GOAL');
assert(typeof configMod.VG_INIT_GOAL_TRACKING === 'function', 'config.js экспортирует VG_INIT_GOAL_TRACKING');

// Без согласия на cookies (window.ym отсутствует) вызов не должен падать
let noConsentError = null;
try {
    configMod.VG_REACH_GOAL('quiz_tg', { context: 'general' });
} catch (err) {
    noConsentError = err;
}
assert(noConsentError === null, 'VG_REACH_GOAL безопасен без window.ym (отказ от cookies)');

// Подмена window.ym и window.open для проверки раздельных целей
const ymCalls = [];
const prevWindow = globalThis.window;
globalThis.window = {
    ym: (...args) => ymCalls.push(args),
    open: () => ({})
};
try {
    configMod.VG_REACH_GOAL('phone_click', { location: 'header' });
    assert(
        ymCalls.length === 1 &&
        ymCalls[0][0] === 108492681 &&
        ymCalls[0][1] === 'reachGoal' &&
        ymCalls[0][2] === 'phone_click' &&
        ymCalls[0][3].location === 'header',
        'VG_REACH_GOAL передаёт (108492681, reachGoal, goalName, params)'
    );

    ymCalls.length = 0;
    await configMod.VG_OPEN_MESSENGER('tg', 'Тест квиза', null, {
        goalName: 'quiz_tg',
        goalParams: { context: 'general' }
    });
    assert(
        ymCalls.some((c) => c[2] === 'lead_success' && c[3] && c[3].channel === 'tg') &&
        ymCalls.some((c) => c[2] === 'quiz_tg' && c[3] && c[3].context === 'general'),
        'VG_OPEN_MESSENGER (tg + quiz_tg) отправляет lead_success и quiz_tg'
    );

    ymCalls.length = 0;
    await configMod.VG_OPEN_MESSENGER('vk', 'Тест сметы', null, {
        goalName: 'estimate_vk',
        goalParams: { total: 50000 }
    });
    assert(
        ymCalls.some((c) => c[2] === 'lead_success' && c[3] && c[3].channel === 'vk') &&
        ymCalls.some((c) => c[2] === 'estimate_vk' && c[3] && c[3].total === 50000),
        'VG_OPEN_MESSENGER (vk + estimate_vk) отправляет lead_success и estimate_vk'
    );
} finally {
    if (prevWindow === undefined) {
        delete globalThis.window;
    } else {
        globalThis.window = prevWindow;
    }
}

const configJsContent = fs.readFileSync(path.join(rootDir, 'static', 'js', 'config.js'), 'utf-8');
for (const goalId of [
    'quiz_step_1',
    'quiz_step_2',
    'quiz_tg',
    'quiz_vk',
    'quiz_copy',
    'direct_chat_click',
    'direct_tg_click',
    'direct_vk_click',
    'phone_click'
]) {
    assert(configJsContent.includes(`'${goalId}'`), `config.js содержит цель ${goalId}`);
}

const estimateJsContent = fs.readFileSync(path.join(rootDir, 'static', 'js', 'estimate.js'), 'utf-8');
for (const goalId of ['estimate_tg', 'estimate_vk', 'estimate_copy']) {
    assert(estimateJsContent.includes(`'${goalId}'`), `estimate.js содержит цель ${goalId}`);
}

console.log(`\nИтог тестов cookies: Пройдено: ${passedTests}, Ошибок: ${failedTests}, Всего: ${totalTests}`);
if (failedTests > 0) {
    process.exit(1);
}
