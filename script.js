// ==========================================
// 🌙 Theme Toggle System (Dark/Light Mode)
// ==========================================
function applyTheme(theme, shouldSave = false) {
    const isDark = theme === 'dark';
    const htmlElement = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');

    if (isDark) {
        htmlElement.setAttribute('data-theme', 'dark');
    } else {
        htmlElement.removeAttribute('data-theme');
    }

    if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', String(isDark));
        themeBtn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        themeBtn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }

    if (shouldSave) {
        try {
            localStorage.setItem('msm-theme', isDark ? 'dark' : 'light');
        } catch (error) {
            console.warn('Unable to save theme setting:', error);
        }
    }
}

function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark', true);
}

// On page load, restore the user's previously selected mode.
document.addEventListener('DOMContentLoaded', () => {
    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem('msm-theme') === 'dark' ? 'dark' : 'light';
    } catch (error) {
        console.warn('Unable to read theme setting:', error);
    }

    applyTheme(savedTheme);
    if (typeof initIgnoreGrid === 'function') initIgnoreGrid();
});

/* ========================================== */
/* 1. Global System & Tab Routing (GA4 tracking added) */
/* ========================================== */
function clearReset() {
    document.getElementById('reset-a').value = '';
    document.getElementById('reset-b').value = '';
    document.getElementById('reset-c').value = '';
    document.getElementById('reset-rolls').value = '10';
    document.getElementById('reset-target-a').value = '';
    document.getElementById('reset-target-sub').value = '';
    document.getElementById('reset-target-sub2').value = '';
    
    if (document.getElementById('sim-million-reset')) {
        document.getElementById('sim-million-reset').checked = false;
    }

    // Hide the two new result panels
    let mp = document.getElementById('res-main-panel');
    let dp = document.getElementById('res-detail-panel');
    if (mp) mp.style.display = 'none';
    if (dp) dp.style.display = 'none';
}

function clearSim() {
    document.getElementById('sim-a').value = '';
    document.getElementById('sim-b').value = '';
    document.getElementById('sim-c').value = '';
    document.getElementById('sim-rolls').value = '';
    document.getElementById('target-a').value = '';
    document.getElementById('target-sub').value = '';
    document.getElementById('target-sub2').value = '';
    document.getElementById('sim-stoploss').checked = true;
    
    if (document.getElementById('sim-million')) {
        document.getElementById('sim-million').checked = false;
    }

    let resBox = document.getElementById('result-hexa-sim');
    if (resBox) resBox.style.display = 'none';
}

let lazyTableGenerated = false;
let visualInitialized = false;
let progInitialized = false;
let ignoreInitialized = false;
let hyperStatInitialized = false;
let runeInitialized = false;
let liberationInitialized = false;
let willInitialized = false; // Newly added line
let willGameActive = false;  // Newly added line

function createDeferredAudio(src) {
    const audio = new Audio();
    audio.preload = 'none';
    audio.src = src;
    return audio;
}

const calculatorPersistenceConfig = {
    'ignore': {
        tabId: 'tab-ignore',
        storageKey: 'gmsm-calculator-ignore-v1',
        afterRestore: () => calculateIgnore()
    },
    'hexa-prog': {
        tabId: 'tab-hexa-prog',
        storageKey: 'gmsm-calculator-hexa-prog-v1',
        afterRestore: () => {
            coreConfig.forEach(core => {
                if (!core.mandatory) toggleCoreProg(core.id);
            });
        }
    },
    'hexa-reset': {
        tabId: 'tab-hexa-reset',
        storageKey: 'gmsm-calculator-hexa-reset-v1'
    },
    'hexa-sim': {
        tabId: 'tab-hexa-sim',
        storageKey: 'gmsm-calculator-hexa-sim-v1'
    },
    'liberation': {
        tabId: 'tab-liberation',
        storageKey: 'gmsm-calculator-liberation-v1',
        afterRestore: () => {
            liberationNormalizeStageSelection();
            liberationNormalizeTicketInputs();
            liberationPrimeCustomModeState('liberation', 'liberation-custom-traces', 'liberation-boss-list');
            liberationPrimeCustomModeState('genesis-alchemy', 'genesis-alchemy-custom-traces', 'genesis-alchemy-boss-list');
            liberationPrimeCustomModeState('genesis-stone', 'genesis-stone-custom-traces', 'genesis-stone-boss-list');
            liberationUpdateUI();
            genesisAlchemyNormalizeState();
            genesisAlchemyNormalizeTicketInputs();
            genesisAlchemyUpdateUI();
            genesisStoneNormalizeTicketInputs();
            genesisStoneUpdateUI();
            saveCalculatorTabState('liberation');
        }
    }
};
const restoredCalculatorTabs = new Set();
const latestNoticeVersion = '2026-10-04';
const noticeReadStorageKey = 'gmsm-notice-last-read';
const menuToolBadgeConfig = {
    'liberation': {
        elementId: 'menu-badge-liberation',
        version: '2026-08-16'
    },
    'craft': {
        elementId: 'menu-badge-craft',
        version: '2026-08-09'
    },
    'emb-enhance': {
        elementId: 'menu-badge-emb-enhance',
        version: '2026-07-30'
    },
    'hyper-stat': {
        elementId: 'menu-badge-hyper-stat',
        version: '2026-07-30'
    },
    'rune': {
        elementId: 'menu-badge-rune',
        version: '2026-07-30'
    },
    'ignore': {
        elementId: 'menu-badge-ignore',
        version: '2026-09-15'
    },
    '1204': {
        elementId: 'menu-badge-1204',
        version: '2026-09-21'
    },
    'light-sanctum-pray': {
        elementId: 'menu-badge-light-sanctum-pray',
        version: '2026-09-25'
    }
};
const menuToolBadgeStoragePrefix = 'gmsm-menu-badge-seen-v1:';

function updateNoticeUnreadBadge() {
    const badge = document.getElementById('notice-unread-badge');
    if (!badge) return;

    let lastReadVersion = '';
    try {
        lastReadVersion = localStorage.getItem(noticeReadStorageKey) || '';
    } catch (error) {
        console.warn('Unable to read Notice Board unread status:', error);
    }

    badge.hidden = lastReadVersion === latestNoticeVersion;
}

function markNoticeAsRead() {
    try {
        localStorage.setItem(noticeReadStorageKey, latestNoticeVersion);
    } catch (error) {
        console.warn('Unable to save Notice Board read status:', error);
    }

    const badge = document.getElementById('notice-unread-badge');
    if (badge) badge.hidden = true;
}

function updateMenuToolBadges() {
    Object.entries(menuToolBadgeConfig).forEach(([tabId, config]) => {
        const badge = document.getElementById(config.elementId);
        if (!badge) return;

        let seenVersion = '';
        try {
            seenVersion = localStorage.getItem(menuToolBadgeStoragePrefix + tabId) || '';
        } catch (error) {
            console.warn(`Unable to read menu badge status for ${tabId}:`, error);
        }

        badge.hidden = seenVersion === config.version;
    });
}

function markMenuToolBadgeAsRead(tabId) {
    const config = menuToolBadgeConfig[tabId];
    if (!config) return;

    try {
        localStorage.setItem(menuToolBadgeStoragePrefix + tabId, config.version);
    } catch (error) {
        console.warn(`Unable to save menu badge status for ${tabId}:`, error);
    }

    const badge = document.getElementById(config.elementId);
    if (badge) badge.hidden = true;
}

const siteDataBackupFormat = 'gmsm-calculator-backup';
const siteDataBackupVersion = 1;

function getSiteDataStorageKeys() {
    return Array.from(new Set([
        ...Object.values(calculatorPersistenceConfig).map(config => config.storageKey),
        'gmsm-hyper-stat-calculator-v1',
        'gmsm-rune-calculator-state-v1'
    ]));
}

function setDataBackupStatus(message, state = '') {
    const status = document.getElementById('data-backup-status');
    if (!status) return;

    status.textContent = message;
    if (state) {
        status.dataset.state = state;
    } else {
        delete status.dataset.state;
    }
}

function exportSiteDataBackup() {
    const data = {};

    try {
        getSiteDataStorageKeys().forEach(key => {
            const value = localStorage.getItem(key);
            if (value !== null) data[key] = value;
        });
    } catch (error) {
        console.warn('Unable to read calculator backup data:', error);
        setDataBackupStatus('Unable to read calculator data stored in the browser.', 'error');
        return;
    }

    const savedItemCount = Object.keys(data).length;
    if (savedItemCount === 0) {
        setDataBackupStatus('There is no calculator data to export.');
        return;
    }

    const exportedAt = new Date();
    const payload = {
        format: siteDataBackupFormat,
        version: siteDataBackupVersion,
        exportedAt: exportedAt.toISOString(),
        data
    };
    const pad = value => String(value).padStart(2, '0');
    const fileTimestamp = [
        exportedAt.getFullYear(),
        pad(exportedAt.getMonth() + 1),
        pad(exportedAt.getDate())
    ].join('-') + '_' + [
        pad(exportedAt.getHours()),
        pad(exportedAt.getMinutes())
    ].join('-');

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = downloadUrl;
    downloadLink.download = `MapleStoryM_Maybe-Useful-Tools_Backup_${fileTimestamp}.json`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);

    setDataBackupStatus(`Exported ${savedItemCount} calculator data item(s).`, 'success');
}

function openSiteDataBackupImport() {
    const fileInput = document.getElementById('data-backup-file-input');
    if (fileInput) fileInput.click();
}

async function importSiteDataBackup(file) {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        setDataBackupStatus('Backup file is too large. Please make sure you selected the correct file.', 'error');
        return;
    }

    let payload;
    try {
        payload = JSON.parse(await file.text());
    } catch (error) {
        setDataBackupStatus('Unable to read the file. Please select a JSON backup exported from this site.', 'error');
        return;
    }

    if (
        !payload ||
        payload.format !== siteDataBackupFormat ||
        payload.version !== siteDataBackupVersion ||
        !payload.data ||
        typeof payload.data !== 'object' ||
        Array.isArray(payload.data)
    ) {
        setDataBackupStatus('Backup format is invalid or the version is not supported.', 'error');
        return;
    }

    const allowedKeys = getSiteDataStorageKeys();
    const importedEntries = [];

    try {
        allowedKeys.forEach(key => {
            if (!Object.prototype.hasOwnProperty.call(payload.data, key)) return;

            const value = payload.data[key];
            if (typeof value !== 'string') {
                throw new Error(`Invalid value for ${key}`);
            }
            JSON.parse(value);
            importedEntries.push([key, value]);
        });
    } catch (error) {
        setDataBackupStatus('Backup content is corrupted. No data was imported.', 'error');
        return;
    }

    if (importedEntries.length === 0) {
        setDataBackupStatus('The backup contains no calculator data to restore.', 'error');
        return;
    }

    const shouldImport = window.confirm(
        `This will import ${importedEntries.length} calculator data item(s) and overwrite the currently saved content. Continue?`
    );
    if (!shouldImport) {
        setDataBackupStatus('Import cancelled.');
        return;
    }

    const previousData = {};
    try {
        allowedKeys.forEach(key => {
            const value = localStorage.getItem(key);
            if (value !== null) previousData[key] = value;
        });

        allowedKeys.forEach(key => localStorage.removeItem(key));
        importedEntries.forEach(([key, value]) => localStorage.setItem(key, value));
    } catch (error) {
        try {
            allowedKeys.forEach(key => localStorage.removeItem(key));
            Object.entries(previousData).forEach(([key, value]) => localStorage.setItem(key, value));
        } catch (rollbackError) {
            console.warn('Error while restoring pre-import data:', rollbackError);
        }

        console.warn('Failed to import calculator backup:', error);
        setDataBackupStatus('Import failed. Existing data has been preserved as much as possible.', 'error');
        return;
    }

    window.alert('Data import complete. The page will now reload.');
    window.location.reload();
}

function clearSavedCalculatorData() {
    const shouldClear = window.confirm(
        'Are you sure you want to clear all saved calculator inputs?'
    );
    if (!shouldClear) return;

    try {
        getSiteDataStorageKeys().forEach(key => localStorage.removeItem(key));
    } catch (error) {
        console.warn('Failed to clear calculator data:', error);
        setDataBackupStatus('Unable to clear calculator data stored in the browser.', 'error');
        return;
    }

    window.alert('Calculator data cleared. The page will now reload.');
    window.location.reload();
}

let backToTopUpdateScheduled = false;

function updateMobileBackToTopButton() {
    const button = document.getElementById('mobile-back-to-top');
    if (!button) return;
    button.classList.toggle('is-visible', window.scrollY > 520);
}

function handleBackToTopScroll() {
    if (backToTopUpdateScheduled) return;
    backToTopUpdateScheduled = true;

    window.requestAnimationFrame(() => {
        updateMobileBackToTopButton();
        backToTopUpdateScheduled = false;
    });
}

function scrollToPageTop() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
    });
}

function switchTab(tabId) {
    // Cross-tab mute and unlock protection
    if (tabId !== 'will') {
        if (typeof willBgm !== 'undefined') willBgm.pause();
        isBgmPlaying = false;
        const bgmBtn = document.getElementById('btn-will-bgm');
        if (bgmBtn) bgmBtn.classList.add('muted-bgm');

        const wrapper = document.getElementById('will-game-wrapper');
        if (wrapper && wrapper.classList.contains('fake-fullscreen')) {
            wrapper.classList.remove('fake-fullscreen');
            document.body.classList.remove('body-no-scroll');
        }
    }

    // 1. Hide all menu buttons and tab contents (only remove active; do not force-override display, to protect your CSS layout)
    document.querySelectorAll('.tab-menu button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

    // 2. Show the target button and tab content
    const targetBtn = document.getElementById('btn-' + tabId);
    if (targetBtn) targetBtn.classList.add('active');

    const targetTab = document.getElementById('tab-' + tabId);
    if (targetTab) targetTab.classList.add('active');

    if (tabId === 'notice') {
        markNoticeAsRead();
    }
    markMenuToolBadgeAsRead(tabId);

    // ... (all of your original tab initialization and update logic preserved) ...
    if (tabId === 'hexa-lazy' && !lazyTableGenerated) {
        setTimeout(generateLazyTable, 50);
        lazyTableGenerated = true;
    }
    if (tabId === 'hexa-visual' && !visualInitialized) {
        initVisualBars();
        visualInitialized = true;
    }
    if (tabId === 'transcend') {
        tr_updateUI();
    }
    if (tabId === 'craft') {
        if (typeof window.cr_preloadCraftEffects === 'function') {
            const preferredEffectFamily = cr_stage === 'necro' ? 'upgrade' : 'chaos';
            window.cr_preloadCraftEffects(preferredEffectFamily);
        }
        cr_updateUI();
    }

    if (tabId === 'acc-enhance') { acc_updateUI(); }

    if (tabId === 'hexa-prog' && !progInitialized) {
        initHexaProg();
        progInitialized = true;
    }
    if (tabId === 'ignore' && !ignoreInitialized) {
        initIgnoreGrid();
        ignoreInitialized = true;
    }
    if (tabId === 'hyper-stat' && !hyperStatInitialized) {
        initHyperStatCalculator();
        hyperStatInitialized = true;
    }
    if (tabId === 'rune' && !runeInitialized) {
        initRuneCalculator();
        runeInitialized = true;
    }
    if (tabId === 'liberation' && !liberationInitialized) {
        initLiberationCalculator();
        liberationInitialized = true;
    }
    window.GMSMSite?.decorateTab(tabId);
    if (calculatorPersistenceConfig[tabId]) {
        setTimeout(() => restoreCalculatorTabState(tabId), 0);
    }

    willGameActive = (tabId === 'will');
    if (tabId === 'will') {
        const startButton = document.getElementById('will-start-btn');
        if (startButton) {
            startButton.disabled = true;
            startButton.textContent = 'Loading assets…';
        }
        will_loadAssets().finally(() => {
            if (startButton) {
                startButton.disabled = false;
                startButton.textContent = 'Start';
            }
        });

        if (!willInitialized) {
            will_init();
            willInitialized = true;
        } else {
            requestAnimationFrame(will_gameLoop);
        }
    }

    // ==========================================
    // 🌟 Top navigation bar dynamic control (protects the perfect Grid layout)
    // ==========================================
    const subPageTitle = document.getElementById('sub-page-title');
    const backBtn = document.getElementById('btn-home');

    if (subPageTitle && backBtn) {
        // Define the dedicated subtitle for each tab
        const titleMap = {
            'home': 'Main Menu',
            'notice': 'Notice Board',
            'ignore': 'Ignore Defense Calculator',
            'hyper-stat': 'Hyper Stat Calculator',
            'rune': 'Rune Calculator',
            'transcend': 'Transcendence Simulator',
            'craft': 'Crafting Simulator',
            'hexa-prog': '6th Job Progress Calculator',
            'liberation': 'Genesis Liberation Calculator',
            'hexa-visual': 'HEXA Stat Simulator',
            'hexa-lazy': 'HEXA Quick Decision Table',
            'hexa-reset': 'HEXA Reset Decision Simulator',
            'hexa-sim': 'HEXA Target Probability Simulator',
            'will': 'Will Phase 2 Practice Tool',
            'acc-enhance': 'Accessory Enhancement Simulator',
            'emb-enhance': 'Emblem Simulator',
            'star': 'Starforce Enhancement Simulator',
        };

        if (titleMap[tabId]) {
            subPageTitle.innerText = titleMap[tabId];
        }

        // Unified navigation follows title width; home needs no back slot.
        backBtn.hidden = tabId === 'home';
        backBtn.style.removeProperty('visibility');
        document.getElementById('site-navigation')?.classList.toggle('is-home', tabId === 'home');
    }

    window.requestAnimationFrame(updateMobileBackToTopButton);
    window.GMSMAnalytics?.viewMain(tabId);
}

function getPersistedCalculatorControls(tabElement) {
    return Array.from(tabElement.querySelectorAll('input, select, textarea')).filter(control => {
        const excludedTypes = ['button', 'submit', 'reset', 'hidden'];
        return !excludedTypes.includes((control.type || '').toLowerCase());
    });
}

function getPersistedControlKey(control, index, idCounts) {
    if (control.id && idCounts.get(control.id) === 1) {
        return `id:${control.id}`;
    }
    if (control.type === 'radio' && control.name) {
        return `radio:${control.name}:${control.value}`;
    }
    if (control.name) {
        return `name:${control.name}:${index}`;
    }
    return `field:${index}`;
}

function getPersistedControlEntries(tabElement) {
    const controls = getPersistedCalculatorControls(tabElement);
    const idCounts = new Map();

    controls.forEach(control => {
        if (control.id) {
            idCounts.set(control.id, (idCounts.get(control.id) || 0) + 1);
        }
    });

    return controls.map((control, index) => ({
        control,
        key: getPersistedControlKey(control, index, idCounts)
    }));
}

function saveCalculatorTabState(tabId) {
    const config = calculatorPersistenceConfig[tabId];
    const tabElement = config ? document.getElementById(config.tabId) : null;
    if (!config || !tabElement || !restoredCalculatorTabs.has(tabId)) return;

    const state = {};
    getPersistedControlEntries(tabElement).forEach(({ control, key }) => {
        const isCheckable = control.type === 'checkbox' || control.type === 'radio';
        state[key] = isCheckable
            ? { kind: 'checked', value: control.checked }
            : { kind: 'value', value: control.value };
    });

    try {
        localStorage.setItem(config.storageKey, JSON.stringify(state));
    } catch (error) {
        console.warn(`Unable to save calculator data for ${tabId}:`, error);
    }
}

function restoreCalculatorTabState(tabId) {
    if (restoredCalculatorTabs.has(tabId)) return;

    const config = calculatorPersistenceConfig[tabId];
    const tabElement = config ? document.getElementById(config.tabId) : null;
    if (!config || !tabElement) return;

    let state = null;
    try {
        const savedState = localStorage.getItem(config.storageKey);
        state = savedState ? JSON.parse(savedState) : null;
    } catch (error) {
        console.warn(`Unable to read calculator data for ${tabId}:`, error);
    }

    if (state && typeof state === 'object') {
        getPersistedControlEntries(tabElement).forEach(({ control, key }) => {
            // Preserve previously saved simulator values after separating its duplicate field ID.
            const savedControl = state[key] || (tabId === 'hexa-sim' && key === 'id:target-sub2' ? state['id:reset-target-sub2'] : null);
            if (!savedControl) return;

            if (savedControl.kind === 'checked') {
                control.checked = Boolean(savedControl.value);
            } else if (savedControl.kind === 'value') {
                control.value = savedControl.value;
            }
        });
    }

    restoredCalculatorTabs.add(tabId);
    if (typeof config.afterRestore === 'function') {
        config.afterRestore();
    }
}

// Make sure the home-page state runs once when the page first opens, to avoid any layout glitches
/* ========================================== */
/* Liberation Progress Calculator              */
/* ========================================== */
const LIBERATION_TOTAL_TRACES = 13500;
const liberationStages = [
    { phase: 'Phase II', roman: 'II', name: 'Traces of Darkness', traces: 500, image: 'assets/liberation/stage/Img_Quest_02.png' },
    { phase: 'Phase III', roman: 'III', name: 'Whereabouts of Arkarium, High Priest of Time', traces: 1000, image: 'assets/liberation/stage/Img_Quest_03.png' },
    { phase: 'Phase V', roman: 'V', name: 'Traces of Tyrant Magnus and Crimson Witch Hilla', traces: 1500, image: 'assets/liberation/stage/Img_Quest_05.png' },
    { phase: 'Phase VI', roman: 'VI', name: 'Traces of Lotus, Master of Wings', traces: 1500, image: 'assets/liberation/stage/Img_Quest_06.png' },
    { phase: 'Phase VIII', roman: 'VIII', name: 'Traces of Lion King Von Leon and Damien, Sword of Destruction', traces: 2000, image: 'assets/liberation/stage/Img_Quest_08.png' },
    { phase: 'Phase IX', roman: 'IX', name: 'Traces of Lucid, Master of Nightmares', traces: 2000, image: 'assets/liberation/stage/Img_Quest_09.png' },
    { phase: 'Phase X', roman: 'X', name: 'Traces of Will, King of Spiders', traces: 2500, image: 'assets/liberation/stage/Img_Quest_10.png' },
    { phase: 'Phase XI', roman: 'XI', name: 'The Final Trace', traces: 2500, image: 'assets/liberation/stage/Img_Quest_11.png' }
];

const liberationBosses = [
    { id: 'black-mage', name: 'Black Mage', cycle: 'Monthly', image: 'assets/liberation/boss/黑魔法師.png', ticket: 'assets/liberation/ticket/黑魔法師入場券.png', options: [{ value: 'hard', label: 'Hard', traces: 300 }], monthly: true },
    { id: 'dunkel', name: 'Darknell', cycle: 'Weekly', image: 'assets/liberation/boss/頓凱爾.png', ticket: 'assets/liberation/ticket/頓凱爾入場券.png', options: [{ value: 'hard', label: 'Hard', traces: 50 }] },
    { id: 'verus-hilla', name: 'Verus Hilla', cycle: 'Weekly', image: 'assets/liberation/boss/真希拉.png', ticket: 'assets/liberation/ticket/真希拉入場券.png', options: [{ value: 'hard', label: 'Hard', traces: 35 }, { value: 'normal', label: 'Normal', traces: 30 }] },
    { id: 'will', name: 'Will', cycle: 'Weekly', image: 'assets/liberation/boss/威爾.png', ticket: 'assets/liberation/ticket/威爾入場券.png', options: [{ value: 'chaos', label: 'Chaos', traces: 45 }, { value: 'hard', label: 'Hard', traces: 25 }] },
    { id: 'darknell', name: 'Gloom', cycle: 'Weekly', image: 'assets/liberation/boss/戴斯克.png', ticket: 'assets/liberation/ticket/戴斯克入場券.png', options: [{ value: 'hard', label: 'Hard', traces: 20 }] },
    { id: 'lucid', name: 'Lucid', cycle: 'Weekly', image: 'assets/liberation/boss/露希妲.png', ticket: 'assets/liberation/ticket/露希妲入場券.png', options: [{ value: 'chaos', label: 'Chaos', traces: 40 }, { value: 'hard', label: 'Hard', traces: 15 }] },
    { id: 'damien', name: 'Damien', cycle: 'Weekly', image: 'assets/liberation/boss/戴米安.png', ticket: 'assets/liberation/ticket/戴米安入場券.png', options: [{ value: 'hard', label: 'Hard', traces: 15 }, { value: 'normal', label: 'Normal', traces: 10 }] },
    { id: 'lotus', name: 'Lotus', cycle: 'Weekly', image: 'assets/liberation/boss/史烏.png', ticket: 'assets/liberation/ticket/史烏入場券.png', options: [{ value: 'hard', label: 'Hard', traces: 5 }] }
];

function liberationTodayValue() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function liberationFormatNumber(value) {
    return Math.max(0, Math.round(Number(value) || 0)).toLocaleString('zh-TW');
}

function liberationReadNumber(id) {
    const input = document.getElementById(id);
    if (!input) return 0;
    const parsed = Number(String(input.value || '').replace(/,/g, ''));
    return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
}

function liberationCustomModeEnabled(toggleId) {
    return Boolean(document.getElementById(toggleId)?.checked);
}

function liberationPrimeCustomModeState(prefix, toggleId, listId) {
    const list = document.getElementById(listId);
    if (list) list.dataset.customMode = String(liberationCustomModeEnabled(toggleId));
}

function liberationGetCustomBossOption(prefix, boss, toggleId) {
    if (!liberationCustomModeEnabled(toggleId)) return null;
    const input = document.getElementById(`${prefix}-${boss.id}-custom-traces`);
    const raw = String(input?.value || '').trim();
    if (!raw) return null;
    return { value: 'custom', label: 'Custom', traces: liberationReadNumber(input.id) };
}

function liberationSyncBossCustomMode(prefix, toggleId, listId) {
    const enabled = liberationCustomModeEnabled(toggleId);
    const list = document.getElementById(listId);
    if (list) list.classList.toggle('is-custom', enabled);
    const wasEnabled = list?.dataset.customMode === 'true';
    if (enabled && !wasEnabled) {
        liberationBosses.forEach(boss => {
            const input = document.getElementById(`${prefix}-${boss.id}-custom-traces`);
            if (input) input.value = '';
        });
    }
    if (list) list.dataset.customMode = String(enabled);
}

function liberationGetBossSelection(boss) {
    if (liberationCustomModeEnabled('liberation-custom-traces')) {
        return liberationGetCustomBossOption('liberation', boss, 'liberation-custom-traces');
    }
    const value = document.getElementById(`liberation-${boss.id}-difficulty`)?.value;
    return boss.options.find(option => option.value === value) || null;
}

function liberationGetBossReward(boss) {
    const option = liberationGetBossSelection(boss);
    const tickets = liberationReadNumber(`liberation-${boss.id}-tickets`);
    const ticketTraces = option ? option.traces * tickets : 0;
    return {
        option,
        tickets,
        baseTraces: option ? option.traces : 0,
        customTicketTraces: ticketTraces
    };
}

function liberationNormalizeTicketInputs() {
    liberationBosses.forEach(boss => {
        const input = document.getElementById(`liberation-${boss.id}-tickets`);
        if (input && liberationReadNumber(input.id) === 0) input.value = '';
    });
}

function liberationAdjustTickets(bossId, amount) {
    const input = document.getElementById(`liberation-${bossId}-tickets`);
    if (!input) return;

    const current = liberationReadNumber(input.id);
    const next = Math.max(0, current + amount);
    input.value = next > 0 ? String(next) : '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function liberationGetSelectedStageIndex() {
    const selector = document.getElementById('liberation-stage-index');
    const parsed = Number(selector?.value);
    return Number.isInteger(parsed) && parsed >= 0 && parsed < liberationStages.length ? parsed : 0;
}

function liberationGetStageCompletedTraces(stageIndex) {
    return liberationStages
        .slice(0, Math.max(0, stageIndex))
        .reduce((total, stage) => total + stage.traces, 0);
}

function liberationNormalizeStageSelection() {
    const selector = document.getElementById('liberation-stage-index');
    const tracesInput = document.getElementById('liberation-traces-input');
    if (!selector || !tracesInput || selector.value !== '') return;

    const legacyTotal = Math.min(LIBERATION_TOTAL_TRACES, liberationReadNumber('liberation-traces-input'));
    let cumulative = 0;
    let stageIndex = liberationStages.length - 1;
    for (let index = 0; index < liberationStages.length; index += 1) {
        cumulative += liberationStages[index].traces;
        if (legacyTotal < cumulative) {
            stageIndex = index;
            break;
        }
    }

    const completedTraces = liberationGetStageCompletedTraces(stageIndex);
    const stageProgress = Math.max(0, legacyTotal - completedTraces);
    selector.value = String(stageIndex);
    tracesInput.value = stageProgress > 0 ? String(stageProgress) : '';
}

function liberationSelectStage(stageIndex) {
    const selector = document.getElementById('liberation-stage-index');
    if (!selector || !liberationStages[stageIndex]) return;
    selector.value = String(stageIndex);
    selector.dispatchEvent(new Event('change', { bubbles: true }));
}

function initLiberationCalculator() {
    const stageList = document.getElementById('liberation-stage-list');
    const bossList = document.getElementById('liberation-boss-list');
    if (!stageList || !bossList) return;

    let cumulative = 0;
    stageList.innerHTML = liberationStages.map((stage, index) => {
        cumulative += stage.traces;
        const stageArt = stage.image
            ? `<img src="${stage.image}" alt="${stage.phase} ${stage.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span hidden>${stage.roman}</span>`
            : `<span>${stage.roman}</span>`;
        const artClass = stage.image ? 'liberation-stage-art has-image' : 'liberation-stage-art';
        return `<button type="button" class="liberation-stage-card" data-stage-index="${index}" aria-pressed="false" onclick="liberationSelectStage(${index})" title="Select ${stage.phase} | ${stage.name} | Requires ${liberationFormatNumber(stage.traces)} Traces"><div class="${artClass}">${stageArt}</div><div class="liberation-stage-copy"><span class="liberation-stage-number">${stage.phase}</span><strong>${stage.name}</strong><small>${liberationFormatNumber(stage.traces)} Traces</small><span class="liberation-stage-cumulative">Cumulative ${liberationFormatNumber(cumulative)}</span></div></button>`;
    }).join('');

    bossList.innerHTML = liberationBosses.map(boss => {
        const options = boss.options.map((option, optionIndex) => `<option value="${option.value}"${optionIndex === 0 ? ' selected' : ''}>${option.label} · ${option.traces} Traces</option>`).join('');
        const difficultyControl = `<select class="liberation-boss-difficulty" id="liberation-${boss.id}-difficulty"><option value="">Not set</option>${options}</select><input class="liberation-boss-custom-traces" id="liberation-${boss.id}-custom-traces" type="text" aria-label="${boss.name} custom reward" inputmode="numeric" placeholder="Custom Traces" autocomplete="off">`;
        return `<article class="liberation-boss-card" data-boss-id="${boss.id}"><div class="liberation-boss-art"><img src="${boss.image}" alt="${boss.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="liberation-boss-art-placeholder" hidden>${boss.name}</span><b>${boss.cycle}</b></div><div class="liberation-boss-body"><header><strong>${boss.name}</strong><span>Gain <b class="liberation-boss-reward">0</b> Traces</span></header><div class="liberation-boss-controls">${difficultyControl}</div><div class="liberation-ticket-row"><span class="liberation-ticket-icon" title="${boss.name} Entry Ticket"><img src="${boss.ticket}" alt="${boss.name} Entry Ticket" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><i hidden>Tix</i></span><div class="liberation-ticket-stepper" role="group" aria-label="${boss.name} Entry Ticket count"><button type="button" onclick="liberationAdjustTickets('${boss.id}', -1)" aria-label="Decrease ${boss.name} Entry Tickets">−</button><input id="liberation-${boss.id}-tickets" type="text" inputmode="numeric" aria-label="${boss.name} Entry Ticket count" autocomplete="off"><button type="button" onclick="liberationAdjustTickets('${boss.id}', 1)" aria-label="Increase ${boss.name} Entry Tickets">＋</button></div></div></div></article>`;
    }).join('');

    const dateInput = document.getElementById('liberation-reference-date');
    if (dateInput && !dateInput.value) dateInput.value = liberationTodayValue();
    document.getElementById('genesis-panel-liberation').querySelectorAll('input, select').forEach(control => {
        control.addEventListener('input', liberationUpdateUI);
        control.addEventListener('change', liberationUpdateUI);
    });
    liberationUpdateUI();
    initGenesisAlchemyCalculator();
    initGenesisStoneCalculator();
}

function switchGenesisPanel(panelName, button) {
    const calculator = document.getElementById('tab-liberation');
    if (!calculator) return;

    calculator.querySelectorAll('.genesis-subtab').forEach(tab => {
        const isActive = tab === button;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
    });

    calculator.querySelectorAll('.genesis-panel').forEach(panel => {
        const isActive = panel.id === `genesis-panel-${panelName}`;
        panel.classList.toggle('is-active', isActive);
        panel.setAttribute('aria-hidden', String(!isActive));
        panel.hidden = !isActive;
    });

    if (panelName === 'alchemy') genesisAlchemyUpdateUI();
    if (panelName === 'stone') genesisStoneUpdateUI();
    window.GMSMGenesisLayout?.update();
}

function liberationParseDate(value) {
    const parsed = value ? new Date(`${value}T00:00:00`) : new Date(`${liberationTodayValue()}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date(`${liberationTodayValue()}T00:00:00`) : parsed;
}

function liberationAddDays(date, days) {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
}

function liberationNextThursday(date) {
    const next = new Date(date);
    next.setDate(next.getDate() + ((4 - next.getDay() + 7) % 7 || 7));
    return next;
}

function liberationNextMonth(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

function liberationFormatDate(date) {
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
}

function liberationForecast(currentTraces, weeklyReward, monthlyReward, customTicketTraces, referenceDate, weeklyCleared, monthlyCleared) {
    if (currentTraces >= LIBERATION_TOTAL_TRACES) return { completed: true, date: referenceDate, days: 0 };
    if (weeklyReward <= 0 && monthlyReward <= 0 && customTicketTraces <= 0) return null;

    let traces = currentTraces + (weeklyCleared ? 0 : weeklyReward) + (monthlyCleared ? 0 : monthlyReward) + customTicketTraces;
    if (traces >= LIBERATION_TOTAL_TRACES) return { completed: false, date: referenceDate, days: 0 };

    let weeklyDate = liberationNextThursday(referenceDate);
    let monthlyDate = liberationNextMonth(referenceDate);
    for (let safety = 0; safety < 1000; safety += 1) {
        const eventDate = weeklyDate <= monthlyDate ? weeklyDate : monthlyDate;
        if (weeklyDate.getTime() === eventDate.getTime()) {
            traces += weeklyReward;
            weeklyDate = liberationAddDays(weeklyDate, 7);
        }
        if (monthlyDate.getTime() === eventDate.getTime()) {
            traces += monthlyReward;
            monthlyDate = liberationNextMonth(monthlyDate);
        }
        if (traces >= LIBERATION_TOTAL_TRACES) {
            return { completed: false, date: eventDate, days: Math.max(0, Math.round((eventDate - referenceDate) / 86400000)) };
        }
    }
    return null;
}

function liberationUpdateUI() {
    const tab = document.getElementById('tab-liberation');
    if (!tab) return;
    liberationSyncBossCustomMode('liberation', 'liberation-custom-traces', 'liberation-boss-list');
    const selectedStageIndex = liberationGetSelectedStageIndex();
    const selectedStage = liberationStages[selectedStageIndex];
    const currentStageTraces = Math.min(selectedStage.traces, liberationReadNumber('liberation-traces-input'));
    const completedStageTraces = liberationGetStageCompletedTraces(selectedStageIndex);
    const traces = Math.min(LIBERATION_TOTAL_TRACES, completedStageTraces + currentStageTraces);
    const referenceDate = liberationParseDate(document.getElementById('liberation-reference-date')?.value);
    const weeklyCleared = Boolean(document.getElementById('liberation-weekly-cleared')?.checked);
    const monthlyCleared = Boolean(document.getElementById('liberation-monthly-cleared')?.checked);

    let weeklyReward = 0;
    let monthlyReward = 0;
    let customTicketTraces = 0;
    liberationBosses.forEach(boss => {
        const reward = liberationGetBossReward(boss);
        if (boss.monthly) monthlyReward += reward.baseTraces;
        else weeklyReward += reward.baseTraces;
        customTicketTraces += reward.customTicketTraces;
        const rewardElement = tab.querySelector(`[data-boss-id="${boss.id}"] .liberation-boss-reward`);
        if (rewardElement) rewardElement.textContent = liberationFormatNumber(reward.baseTraces + reward.customTicketTraces);
    });

    const percentage = Math.round((traces / LIBERATION_TOTAL_TRACES) * 100);
    const ring = document.getElementById('liberation-progress-ring');
    if (ring) ring.style.setProperty('--liberation-progress', `${percentage * 3.6}deg`);
    const hero = tab.querySelector('.liberation-hero');
    if (hero) hero.style.setProperty('--liberation-progress-width', `${percentage}%`);
    const percentElement = document.getElementById('liberation-progress-percent');
    if (percentElement) percentElement.textContent = `${percentage}%`;
    const progressLabel = document.getElementById('liberation-progress-label');
    if (progressLabel) progressLabel.textContent = `${percentage}%`;
    const currentTracesElement = document.getElementById('liberation-current-traces');
    if (currentTracesElement) currentTracesElement.innerHTML = `${liberationFormatNumber(currentStageTraces)} <small>/ ${liberationFormatNumber(selectedStage.traces)}</small>`;
    const remaining = Math.max(0, LIBERATION_TOTAL_TRACES - traces);
    const remainingElement = document.getElementById('liberation-remaining-traces');
    if (remainingElement) remainingElement.textContent = liberationFormatNumber(remaining);

    liberationStages.forEach((stage, index) => {
        const card = tab.querySelector(`[data-stage-index="${index}"]`);
        if (card) {
            const isSelected = index === selectedStageIndex;
            const isComplete = index < selectedStageIndex || (isSelected && currentStageTraces >= stage.traces);
            card.classList.toggle('is-complete', isComplete);
            card.classList.toggle('is-current', isSelected);
            card.setAttribute('aria-pressed', String(isSelected));
        }
    });
    const stageElement = document.getElementById('liberation-current-stage');
    if (stageElement) stageElement.textContent = traces >= LIBERATION_TOTAL_TRACES ? 'Liberation Complete' : `${selectedStage.phase} · ${selectedStage.name}`;

    const visualStage = selectedStage;
    const visualImage = document.getElementById('liberation-current-stage-image');
    const visualPlaceholder = document.getElementById('liberation-current-stage-placeholder');
    if (visualImage && visualPlaceholder && visualStage) {
        const visualContainer = document.getElementById('liberation-progress-ring');
        if (visualContainer) visualContainer.classList.toggle('has-image', Boolean(visualStage.image));
        visualPlaceholder.textContent = visualStage.roman;
        if (!visualStage.image) {
            visualImage.hidden = true;
            visualImage.removeAttribute('src');
            visualPlaceholder.hidden = false;
        } else if (visualImage.dataset.stageImage !== visualStage.image) {
            visualImage.dataset.stageImage = visualStage.image;
            visualImage.hidden = false;
            visualImage.alt = `${visualStage.phase} ${visualStage.name}`;
            visualPlaceholder.hidden = true;
            visualImage.src = visualStage.image;
        } else if (visualImage.hidden) {
            visualPlaceholder.hidden = false;
        }
    }

    const forecast = liberationForecast(traces, weeklyReward, monthlyReward, customTicketTraces, referenceDate, weeklyCleared, monthlyCleared);
    const forecastDate = document.getElementById('liberation-forecast-date');
    const remainingDays = document.getElementById('liberation-remaining-days');
    if (!forecast) {
        if (forecastDate) forecastDate.textContent = 'Set clearable bosses first';
        if (remainingDays) remainingDays.textContent = '—';
    } else if (forecast.completed) {
        if (forecastDate) forecastDate.textContent = 'Liberation Complete';
        if (remainingDays) remainingDays.textContent = '0';
    } else {
        if (forecastDate) forecastDate.textContent = liberationFormatDate(forecast.date);
        if (remainingDays) remainingDays.textContent = liberationFormatNumber(forecast.days);
    }
    window.GMSMGenesisLayout?.update();
}

function liberationReset() {
    const panel = document.getElementById('genesis-panel-liberation');
    if (!panel) return;
    panel.querySelectorAll('input, select').forEach(control => {
        if (control.type === 'checkbox') control.checked = false;
        else if (control.type === 'date') control.value = liberationTodayValue();
        else if (control.id === 'liberation-stage-index') control.value = '0';
        else if (control.tagName === 'SELECT') control.value = '';
        else control.value = '';
    });
    liberationBosses.forEach(boss => {
        const difficulty = document.getElementById(`liberation-${boss.id}-difficulty`);
        const custom = document.getElementById(`liberation-${boss.id}-custom-traces`);
        if (difficulty) difficulty.value = boss.options[0]?.value || '';
        if (custom) custom.value = '';
    });
    const customToggle = document.getElementById('liberation-custom-traces');
    if (customToggle) customToggle.checked = false;
    liberationUpdateUI();
}

/* ========================================== */
/* Genesis Alchemy Calculator                  */
/* ========================================== */
const GENESIS_ALCHEMY_MAX_LEVEL = 20;
const GENESIS_ALCHEMY_AFTERIMAGE_PER_LEVEL = 1000;
const GENESIS_ALCHEMY_MESO_PER_LEVEL = 500000000;
const GENESIS_ALCHEMY_DEFAULTS_VERSION_KEY = 'gmsm-genesis-alchemy-defaults-v2';

function genesisAlchemyAttack(level) {
    const normalizedLevel = Math.max(0, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(level) || 0));
    return normalizedLevel === 0 ? 0 : 1000 + ((normalizedLevel - 1) * 300);
}

function genesisAlchemyGetBossSelection(boss) {
    if (liberationCustomModeEnabled('genesis-alchemy-custom-traces')) {
        return liberationGetCustomBossOption('genesis-alchemy', boss, 'genesis-alchemy-custom-traces');
    }
    const value = document.getElementById(`genesis-alchemy-${boss.id}-difficulty`)?.value;
    return boss.options.find(option => option.value === value) || null;
}

function genesisAlchemyGetBossReward(boss) {
    const option = genesisAlchemyGetBossSelection(boss);
    const tickets = liberationReadNumber(`genesis-alchemy-${boss.id}-tickets`);
    return {
        base: option ? option.traces : 0,
        tickets: option ? option.traces * tickets : 0
    };
}

function genesisAlchemyNormalizeTicketInputs() {
    liberationBosses.forEach(boss => {
        const input = document.getElementById(`genesis-alchemy-${boss.id}-tickets`);
        if (input && liberationReadNumber(input.id) === 0) input.value = '';
    });
}

function genesisAlchemyNormalizeState() {
    const current = document.getElementById('genesis-alchemy-current-level');
    const target = document.getElementById('genesis-alchemy-target-level');
    const validCurrent = Number(current?.value) >= 0 && Number(current?.value) <= GENESIS_ALCHEMY_MAX_LEVEL;
    const validTarget = Number(target?.value) >= 1 && Number(target?.value) <= GENESIS_ALCHEMY_MAX_LEVEL;
    let applyFreshDefaults = false;

    try {
        applyFreshDefaults = localStorage.getItem(GENESIS_ALCHEMY_DEFAULTS_VERSION_KEY) !== '1';
    } catch (error) {
        console.warn('Unable to read Genesis Alchemy default settings:', error);
    }

    if (current && (!validCurrent || current.value === '')) current.value = '0';
    if (target && (!validTarget || applyFreshDefaults)) target.value = String(GENESIS_ALCHEMY_MAX_LEVEL);

    liberationBosses.forEach(boss => {
        const enabled = document.getElementById(`genesis-alchemy-${boss.id}-enabled`);
        const difficulty = document.getElementById(`genesis-alchemy-${boss.id}-difficulty`);
        if (enabled && applyFreshDefaults) enabled.checked = true;
        if (difficulty && (applyFreshDefaults || !boss.options.some(option => option.value === difficulty.value))) {
            difficulty.value = boss.options[0]?.value || '';
        }
    });

    if (applyFreshDefaults) {
        try {
            localStorage.setItem(GENESIS_ALCHEMY_DEFAULTS_VERSION_KEY, '1');
        } catch (error) {
            console.warn('Unable to save Genesis Alchemy default settings:', error);
        }
    }
}

function genesisAlchemyAdjustTickets(bossId, amount) {
    const input = document.getElementById(`genesis-alchemy-${bossId}-tickets`);
    if (!input) return;
    const next = Math.max(0, liberationReadNumber(input.id) + amount);
    input.value = next > 0 ? String(next) : '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function genesisAlchemyForecast(remaining, weeklyReward, monthlyReward, ticketReward, referenceDate, weeklyCleared, monthlyCleared) {
    if (remaining <= 0) return { completed: true, date: referenceDate, days: 0 };
    if (weeklyReward <= 0 && monthlyReward <= 0 && ticketReward <= 0) return null;

    let collected = ticketReward + (weeklyCleared ? 0 : weeklyReward) + (monthlyCleared ? 0 : monthlyReward);
    if (collected >= remaining) return { completed: false, date: referenceDate, days: 0 };

    let weeklyDate = liberationNextThursday(referenceDate);
    let monthlyDate = liberationNextMonth(referenceDate);
    for (let safety = 0; safety < 1000; safety += 1) {
        const eventDate = weeklyDate <= monthlyDate ? weeklyDate : monthlyDate;
        if (weeklyDate.getTime() === eventDate.getTime()) {
            collected += weeklyReward;
            weeklyDate = liberationAddDays(weeklyDate, 7);
        }
        if (monthlyDate.getTime() === eventDate.getTime()) {
            collected += monthlyReward;
            monthlyDate = liberationNextMonth(monthlyDate);
        }
        if (collected >= remaining) {
            return {
                completed: false,
                date: eventDate,
                days: Math.max(0, Math.round((eventDate - referenceDate) / 86400000))
            };
        }
    }
    return null;
}

function initGenesisAlchemyCalculator() {
    const panel = document.getElementById('genesis-panel-alchemy');
    const currentSelect = document.getElementById('genesis-alchemy-current-level');
    const targetSelect = document.getElementById('genesis-alchemy-target-level');
    const bossList = document.getElementById('genesis-alchemy-boss-list');
    const tableRows = document.getElementById('genesis-alchemy-table-rows');
    if (!panel || !currentSelect || !targetSelect || !bossList || !tableRows || panel.dataset.initialized === 'true') return;

    currentSelect.innerHTML = '<option value="0">Not alchemized yet</option>' + Array.from(
        { length: GENESIS_ALCHEMY_MAX_LEVEL },
        (_, index) => `<option value="${index + 1}">Lv.${index + 1}</option>`
    ).join('');
    targetSelect.innerHTML = Array.from(
        { length: GENESIS_ALCHEMY_MAX_LEVEL },
        (_, index) => `<option value="${index + 1}"${index === GENESIS_ALCHEMY_MAX_LEVEL - 1 ? ' selected' : ''}>Lv.${index + 1}</option>`
    ).join('');

    bossList.innerHTML = liberationBosses.map(boss => {
        const options = boss.options.map((option, optionIndex) => `<option value="${option.value}"${optionIndex === 0 ? ' selected' : ''}>${option.label} · ${option.traces} Traces</option>`).join('');
        const difficultyControl = `<select class="liberation-boss-difficulty" id="genesis-alchemy-${boss.id}-difficulty"><option value="">Excluded</option>${options}</select><input class="liberation-boss-custom-traces" id="genesis-alchemy-${boss.id}-custom-traces" type="text" aria-label="${boss.name} custom reward" inputmode="numeric" placeholder="Custom Afterimages" autocomplete="off">`;
        return `<article class="liberation-boss-card" data-alchemy-boss-id="${boss.id}"><div class="liberation-boss-art"><img src="${boss.image}" alt="${boss.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="liberation-boss-art-placeholder" hidden>${boss.name}</span><b>${boss.cycle}</b></div><div class="liberation-boss-body"><header><strong>${boss.name}</strong><span>Gain <b class="genesis-alchemy-boss-reward">0</b> Traces</span></header><div class="liberation-boss-controls">${difficultyControl}</div><div class="liberation-ticket-row"><span class="liberation-ticket-icon" title="${boss.name} Entry Ticket"><img src="${boss.ticket}" alt="${boss.name} Entry Ticket" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><i hidden>Tix</i></span><div class="liberation-ticket-stepper" role="group" aria-label="${boss.name} Entry Ticket count"><button type="button" onclick="genesisAlchemyAdjustTickets('${boss.id}', -1)" aria-label="Decrease ${boss.name} Entry Tickets">−</button><input id="genesis-alchemy-${boss.id}-tickets" type="text" inputmode="numeric" aria-label="${boss.name} Entry Ticket count" autocomplete="off"><button type="button" onclick="genesisAlchemyAdjustTickets('${boss.id}', 1)" aria-label="Increase ${boss.name} Entry Tickets">＋</button></div></div></div></article>`;
    }).join('');

    tableRows.innerHTML = Array.from({ length: GENESIS_ALCHEMY_MAX_LEVEL }, (_, index) => {
        const level = index + 1;
        const isFirstLevel = level === 1;
        const materialImage = isFirstLevel
            ? 'assets/liberation/material/創世鍊成石.png'
            : 'assets/liberation/material/黑暗的殘像.png';
        const materialText = isFirstLevel ? 'Alchemy Stone ×1' : 'Afterimage ×1,000';
        const increase = isFirstLevel ? 1000 : 300;
        return `<div class="genesis-alchemy-table-row data-row" role="row"><span class="genesis-alchemy-table-level" role="rowheader"><b>Lv.${level}</b></span><span class="genesis-alchemy-table-material" role="cell"><span><img src="${materialImage}" alt="">${materialText}</span></span><span class="genesis-alchemy-table-meso" role="cell"><b>500,000,000</b></span><span class="genesis-alchemy-table-attack" role="cell"><b>${liberationFormatNumber(genesisAlchemyAttack(level))}</b></span><span class="genesis-alchemy-table-increase" role="cell"><b>+${liberationFormatNumber(increase)}</b></span></div>`;
    }).join('');

    const dateInput = document.getElementById('genesis-alchemy-reference-date');
    if (dateInput && !dateInput.value) dateInput.value = liberationTodayValue();
    panel.querySelectorAll('input, select').forEach(control => {
        control.addEventListener('input', genesisAlchemyUpdateUI);
        control.addEventListener('change', genesisAlchemyUpdateUI);
    });
    panel.dataset.initialized = 'true';
    genesisAlchemyUpdateUI();
}

function genesisAlchemyUpdateUI() {
    const panel = document.getElementById('genesis-panel-alchemy');
    if (!panel || panel.dataset.initialized !== 'true') return;
    liberationSyncBossCustomMode('genesis-alchemy', 'genesis-alchemy-custom-traces', 'genesis-alchemy-boss-list');

    const currentSelect = document.getElementById('genesis-alchemy-current-level');
    const targetSelect = document.getElementById('genesis-alchemy-target-level');
    const currentLevel = Math.max(0, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(currentSelect?.value) || 0));
    let targetLevel = Math.max(1, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(targetSelect?.value) || GENESIS_ALCHEMY_MAX_LEVEL));
    if (targetLevel < currentLevel) {
        targetLevel = currentLevel;
        if (targetSelect) targetSelect.value = String(targetLevel);
    }

    const heldAfterimages = liberationReadNumber('genesis-alchemy-current-afterimages');
    const afterimageUpgrades = Math.max(0, targetLevel - Math.max(1, currentLevel));
    const requiredAfterimages = afterimageUpgrades * GENESIS_ALCHEMY_AFTERIMAGE_PER_LEVEL;
    const remainingAfterimages = Math.max(0, requiredAfterimages - heldAfterimages);
    const upgradeCount = Math.max(0, targetLevel - currentLevel);
    const neededMesos = upgradeCount * GENESIS_ALCHEMY_MESO_PER_LEVEL;
    const neededStones = currentLevel === 0 && targetLevel >= 1 ? 1 : 0;

    let weeklyReward = 0;
    let monthlyReward = 0;
    let ticketReward = 0;
    liberationBosses.forEach(boss => {
        const reward = genesisAlchemyGetBossReward(boss);
        if (boss.monthly) monthlyReward += reward.base;
        else weeklyReward += reward.base;
        ticketReward += reward.tickets;
        const rewardElement = panel.querySelector(`[data-alchemy-boss-id="${boss.id}"] .genesis-alchemy-boss-reward`);
        if (rewardElement) rewardElement.textContent = liberationFormatNumber(reward.base + reward.tickets);
    });

    const referenceDate = liberationParseDate(document.getElementById('genesis-alchemy-reference-date')?.value);
    const weeklyCleared = Boolean(document.getElementById('genesis-alchemy-weekly-cleared')?.checked);
    const monthlyCleared = Boolean(document.getElementById('genesis-alchemy-monthly-cleared')?.checked);
    const forecast = genesisAlchemyForecast(remainingAfterimages, weeklyReward, monthlyReward, ticketReward, referenceDate, weeklyCleared, monthlyCleared);

    const forecastDate = document.getElementById('genesis-alchemy-forecast-date');
    const remainingDays = document.getElementById('genesis-alchemy-remaining-days');
    if (!forecast) {
        if (forecastDate) forecastDate.textContent = 'Set clearable bosses first';
        if (remainingDays) remainingDays.textContent = '—';
    } else if (forecast.completed) {
        if (forecastDate) forecastDate.textContent = 'Materials sufficient';
        if (remainingDays) remainingDays.textContent = '0';
    } else {
        if (forecastDate) forecastDate.textContent = liberationFormatDate(forecast.date);
        if (remainingDays) remainingDays.textContent = liberationFormatNumber(forecast.days);
    }

    const neededAfterimages = document.getElementById('genesis-alchemy-needed-afterimages');
    const mesos = document.getElementById('genesis-alchemy-needed-mesos');
    const stones = document.getElementById('genesis-alchemy-needed-stones');
    const currentAttack = document.getElementById('genesis-alchemy-current-attack');
    const attackGain = document.getElementById('genesis-alchemy-attack-gain');
    if (neededAfterimages) neededAfterimages.textContent = liberationFormatNumber(remainingAfterimages);
    if (mesos) mesos.textContent = liberationFormatNumber(neededMesos);
    if (stones) stones.textContent = liberationFormatNumber(neededStones);
    if (currentAttack) currentAttack.textContent = liberationFormatNumber(genesisAlchemyAttack(currentLevel));
    if (attackGain) attackGain.textContent = `Gain at target +${liberationFormatNumber(genesisAlchemyAttack(targetLevel) - genesisAlchemyAttack(currentLevel))}`;

    window.GMSMGenesisLayout?.update();
}

function genesisAlchemyReset() {
    const panel = document.getElementById('genesis-panel-alchemy');
    if (!panel) return;
    const current = document.getElementById('genesis-alchemy-current-level');
    const target = document.getElementById('genesis-alchemy-target-level');
    const held = document.getElementById('genesis-alchemy-current-afterimages');
    const date = document.getElementById('genesis-alchemy-reference-date');
    if (current) current.value = '0';
    if (target) target.value = String(GENESIS_ALCHEMY_MAX_LEVEL);
    if (held) held.value = '';
    if (date) date.value = liberationTodayValue();
    const weeklyCleared = document.getElementById('genesis-alchemy-weekly-cleared');
    const monthlyCleared = document.getElementById('genesis-alchemy-monthly-cleared');
    if (weeklyCleared) weeklyCleared.checked = false;
    if (monthlyCleared) monthlyCleared.checked = false;
    liberationBosses.forEach(boss => {
        const difficulty = document.getElementById(`genesis-alchemy-${boss.id}-difficulty`);
        const custom = document.getElementById(`genesis-alchemy-${boss.id}-custom-traces`);
        const tickets = document.getElementById(`genesis-alchemy-${boss.id}-tickets`);
        if (difficulty) difficulty.value = boss.options[0]?.value || '';
        if (custom) custom.value = '';
        if (tickets) tickets.value = '';
    });
    const customToggle = document.getElementById('genesis-alchemy-custom-traces');
    if (customToggle) customToggle.checked = false;
    genesisAlchemyUpdateUI();
}

/* ========================================== */
/* Genesis Alchemy Stone Exchange              */
/* ========================================== */
const GENESIS_STONE_EXCHANGE_COST = 20000;

function genesisStoneGetBossSelection(boss) {
    if (liberationCustomModeEnabled('genesis-stone-custom-traces')) {
        return liberationGetCustomBossOption('genesis-stone', boss, 'genesis-stone-custom-traces');
    }
    const value = document.getElementById(`genesis-stone-${boss.id}-difficulty`)?.value;
    return boss.options.find(option => option.value === value) || null;
}

function genesisStoneGetBossReward(boss) {
    const option = genesisStoneGetBossSelection(boss);
    const tickets = liberationReadNumber(`genesis-stone-${boss.id}-tickets`);
    return {
        base: option ? option.traces : 0,
        tickets: option ? option.traces * tickets : 0
    };
}

function genesisStoneNormalizeTicketInputs() {
    liberationBosses.forEach(boss => {
        const input = document.getElementById(`genesis-stone-${boss.id}-tickets`);
        if (input && liberationReadNumber(input.id) === 0) input.value = '';
    });
}

function genesisStoneAdjustTickets(bossId, amount) {
    const input = document.getElementById(`genesis-stone-${bossId}-tickets`);
    if (!input) return;
    const next = Math.max(0, liberationReadNumber(input.id) + amount);
    input.value = next > 0 ? String(next) : '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function initGenesisStoneCalculator() {
    const panel = document.getElementById('genesis-panel-stone');
    const input = document.getElementById('genesis-stone-held-afterimages');
    const bossList = document.getElementById('genesis-stone-boss-list');
    if (!panel || !input || !bossList || panel.dataset.initialized === 'true') return;

    bossList.innerHTML = liberationBosses.map(boss => {
        const options = boss.options.map((option, optionIndex) => `<option value="${option.value}"${optionIndex === 0 ? ' selected' : ''}>${option.label} · ${option.traces} Traces</option>`).join('');
        const difficultyControl = `<select class="liberation-boss-difficulty" id="genesis-stone-${boss.id}-difficulty"><option value="">Excluded</option>${options}</select><input class="liberation-boss-custom-traces" id="genesis-stone-${boss.id}-custom-traces" type="text" aria-label="${boss.name} custom reward" inputmode="numeric" placeholder="Custom Afterimages" autocomplete="off">`;
        return `<article class="liberation-boss-card" data-stone-boss-id="${boss.id}"><div class="liberation-boss-art"><img src="${boss.image}" alt="${boss.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="liberation-boss-art-placeholder" hidden>${boss.name}</span><b>${boss.cycle}</b></div><div class="liberation-boss-body"><header><strong>${boss.name}</strong><span>Gain <b class="genesis-stone-boss-reward">0</b> Traces</span></header><div class="liberation-boss-controls">${difficultyControl}</div><div class="liberation-ticket-row"><span class="liberation-ticket-icon" title="${boss.name} Entry Ticket"><img src="${boss.ticket}" alt="${boss.name} Entry Ticket" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><i hidden>Tix</i></span><div class="liberation-ticket-stepper" role="group" aria-label="${boss.name} Entry Ticket count"><button type="button" onclick="genesisStoneAdjustTickets('${boss.id}', -1)" aria-label="Decrease ${boss.name} Entry Tickets">−</button><input id="genesis-stone-${boss.id}-tickets" type="text" inputmode="numeric" aria-label="${boss.name} Entry Ticket count" autocomplete="off"><button type="button" onclick="genesisStoneAdjustTickets('${boss.id}', 1)" aria-label="Increase ${boss.name} Entry Tickets">＋</button></div></div></div></article>`;
    }).join('');

    const dateInput = document.getElementById('genesis-stone-reference-date');
    if (dateInput && !dateInput.value) dateInput.value = liberationTodayValue();

    panel.querySelectorAll('input, select').forEach(control => {
        control.addEventListener('input', genesisStoneUpdateUI);
        control.addEventListener('change', genesisStoneUpdateUI);
    });
    panel.dataset.initialized = 'true';
    genesisStoneUpdateUI();
}

function genesisStoneUpdateUI() {
    const panel = document.getElementById('genesis-panel-stone');
    if (!panel || panel.dataset.initialized !== 'true') return;
    liberationSyncBossCustomMode('genesis-stone', 'genesis-stone-custom-traces', 'genesis-stone-boss-list');

    const held = Math.max(0, liberationReadNumber('genesis-stone-held-afterimages'));
    const redeemable = Math.floor(held / GENESIS_STONE_EXCHANGE_COST);
    const remainder = held % GENESIS_STONE_EXCHANGE_COST;
    const needed = GENESIS_STONE_EXCHANGE_COST - remainder;
    const percentage = Math.floor((remainder / GENESIS_STONE_EXCHANGE_COST) * 100);

    let weeklyReward = 0;
    let monthlyReward = 0;
    let ticketReward = 0;
    liberationBosses.forEach(boss => {
        const reward = genesisStoneGetBossReward(boss);
        if (boss.monthly) monthlyReward += reward.base;
        else weeklyReward += reward.base;
        ticketReward += reward.tickets;
        const rewardElement = panel.querySelector(`[data-stone-boss-id="${boss.id}"] .genesis-stone-boss-reward`);
        if (rewardElement) rewardElement.textContent = liberationFormatNumber(reward.base + reward.tickets);
    });

    const referenceDate = liberationParseDate(document.getElementById('genesis-stone-reference-date')?.value);
    const weeklyCleared = Boolean(document.getElementById('genesis-stone-weekly-cleared')?.checked);
    const monthlyCleared = Boolean(document.getElementById('genesis-stone-monthly-cleared')?.checked);
    const forecast = genesisAlchemyForecast(needed, weeklyReward, monthlyReward, ticketReward, referenceDate, weeklyCleared, monthlyCleared);

    const redeemableElement = document.getElementById('genesis-stone-redeemable');
    const progressCurrent = document.getElementById('genesis-stone-progress-current');
    const progressBar = document.getElementById('genesis-stone-progress-bar');
    const progressPercent = document.getElementById('genesis-stone-progress-percent');
    const remainderElement = document.getElementById('genesis-stone-remainder');
    const neededElement = document.getElementById('genesis-stone-needed');
    const forecastDate = document.getElementById('genesis-stone-forecast-date');
    const remainingDays = document.getElementById('genesis-stone-remaining-days');

    if (redeemableElement) redeemableElement.textContent = liberationFormatNumber(redeemable);
    if (progressCurrent) progressCurrent.textContent = liberationFormatNumber(remainder);
    if (progressBar) progressBar.style.width = `${percentage}%`;
    if (progressPercent) progressPercent.textContent = `${percentage}%`;
    if (remainderElement) remainderElement.textContent = liberationFormatNumber(remainder);
    if (neededElement) neededElement.textContent = liberationFormatNumber(needed);

    if (!forecast) {
        if (forecastDate) forecastDate.textContent = 'Set clearable bosses first';
        if (remainingDays) remainingDays.textContent = '—';
    } else {
        if (forecastDate) forecastDate.textContent = liberationFormatDate(forecast.date);
        if (remainingDays) remainingDays.textContent = liberationFormatNumber(forecast.days);
    }
    window.GMSMGenesisLayout?.update();
}

function genesisStoneReset() {
    const input = document.getElementById('genesis-stone-held-afterimages');
    const date = document.getElementById('genesis-stone-reference-date');
    if (input) input.value = '';
    if (date) date.value = liberationTodayValue();
    const weeklyCleared = document.getElementById('genesis-stone-weekly-cleared');
    const monthlyCleared = document.getElementById('genesis-stone-monthly-cleared');
    if (weeklyCleared) weeklyCleared.checked = false;
    if (monthlyCleared) monthlyCleared.checked = false;
    liberationBosses.forEach(boss => {
        const difficulty = document.getElementById(`genesis-stone-${boss.id}-difficulty`);
        const custom = document.getElementById(`genesis-stone-${boss.id}-custom-traces`);
        const tickets = document.getElementById(`genesis-stone-${boss.id}-tickets`);
        if (difficulty) difficulty.value = boss.options[0]?.value || '';
        if (custom) custom.value = '';
        if (tickets) tickets.value = '';
    });
    const customToggle = document.getElementById('genesis-stone-custom-traces');
    if (customToggle) customToggle.checked = false;
    genesisStoneUpdateUI();
}

document.addEventListener("DOMContentLoaded", () => {
    updateNoticeUnreadBadge();
    updateMenuToolBadges();
    switchTab('home');
    updateMobileBackToTopButton();
    window.addEventListener('scroll', handleBackToTopScroll, { passive: true });

    const persistChangedControl = event => {
        const control = event.target;
        if (!(control instanceof HTMLElement)) return;

        const tabElement = control.closest('.tab-content');
        if (!tabElement) return;

        const tabId = Object.keys(calculatorPersistenceConfig).find(
            key => calculatorPersistenceConfig[key].tabId === tabElement.id
        );
        if (tabId) saveCalculatorTabState(tabId);
    };

    document.addEventListener('input', persistChangedControl);
    document.addEventListener('change', persistChangedControl);
    document.addEventListener('click', event => {
        const button = event.target.closest('button');
        const tabElement = button ? button.closest('.tab-content') : null;
        if (!tabElement) return;

        const tabId = Object.keys(calculatorPersistenceConfig).find(
            key => calculatorPersistenceConfig[key].tabId === tabElement.id
        );
        if (tabId) {
            setTimeout(() => saveCalculatorTabState(tabId), 0);
        }
    });
});

// Brand-new iOS-friendly fullscreen button logic (fully locked-down edition)
window.toggleWillFullscreen = function() {
    const wrapper = document.getElementById('will-game-wrapper');
    const isNativeFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    const isFakeFullscreen = wrapper.classList.contains('fake-fullscreen');

    // State 1: exit fullscreen
    if (isNativeFullscreen || isFakeFullscreen) {
        if (isNativeFullscreen) {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
        if (isFakeFullscreen) {
            wrapper.classList.remove('fake-fullscreen');
            document.body.classList.remove('body-no-scroll');
        }
        return;
    }

    // State 2: enter fullscreen
    const isAppleDevice = /Mac|iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (!isAppleDevice && (wrapper.requestFullscreen || wrapper.webkitRequestFullscreen)) {
        // Android and desktop: perfect native fullscreen
        if (wrapper.requestFullscreen) wrapper.requestFullscreen();
        else wrapper.webkitRequestFullscreen();
    } else {
        // iOS fallback: force-apply fake-fullscreen and lock the background
        wrapper.classList.add('fake-fullscreen');
        document.body.classList.add('body-no-scroll');
        window.scrollTo(0, 0);
    }
};

// ⚔️ Shared equipment database (used by the Emblem and Transcendence simulators)
const shared_equip_items = [
    { 
        name: "Arcane Umbra Heavenly Starlight Scepter",
        img: "assets/equipment/神秘冥界幽靈天之星光權杖.webp", 
        hasStar: true, starText: "M", 
        hasLv: true, lvText: "Lv.70",
        hasEmblem: true // 🌟 New: controls display of the diamond emblem
    }/*,
    { 
        name: "Arcane Umbra Kalla",
        img: "assets/equipment/神秘冥界幽靈克拉.webp", 
        hasStar: false, starText: "M", 
        hasLv: true, lvText: "Lv.70",
        hasEmblem: true // 🌟 New: controls display of the diamond emblem
    }*/
];

let emb_equip_idx = 0; // Emblem default equipment (Starlight Scepter)
let tr_equip_idx = 0;  // Transcendence default equipment (Starlight Scepter)

// Automatically populate the equipment dropdowns on page load
document.addEventListener('DOMContentLoaded', () => {
    let embSelect = document.getElementById('emb-equip-select');
    let trSelect = document.getElementById('tr-equip-select');
    
    let optionsHtml = '';
    shared_equip_items.forEach((item, index) => {
        optionsHtml += `<option value="${index}">${item.name}</option>`;
    });

    if (embSelect) {
        embSelect.innerHTML = optionsHtml;
        embSelect.value = emb_equip_idx;
        emb_changeEquip(); // Initialize emblem image
    }
    if (trSelect) {
        trSelect.innerHTML = optionsHtml;
        trSelect.value = tr_equip_idx;
        tr_changeEquip(); // Initialize transcendence image
    }
});

// 🌟 Emblem equipment switching logic
function emb_changeEquip() {
    let select = document.getElementById('emb-equip-select');
    if (!select) return;
    
    emb_equip_idx = parseInt(select.value) || 0;
    let item = shared_equip_items[emb_equip_idx];
    
    // Update main screen
    let uiImg = document.getElementById('emb-ui-img-equip');
    let uiName = document.getElementById('emb-ui-equip-name');
    if (uiImg) { 
        uiImg.src = item.img; 
        uiImg.style.display = ''; // 👈 Add this line: force-clear the display:none caused by onerror
    }
    if (uiName) uiName.innerText = item.name;

    // Dynamically control the main-screen overlays
    let uiStar = document.getElementById('emb-ui-star-badge');
    let uiLv = document.getElementById('emb-ui-lv-badge');
    if (uiStar) { uiStar.style.display = item.hasStar ? 'flex' : 'none'; uiStar.innerHTML = `<span>${item.starText}</span>`; }
    if (uiLv) { uiLv.style.display = item.hasLv ? 'block' : 'none'; uiLv.innerHTML = `<span>${item.lvText}</span>`; }

    // Update popup window
    let mImg = document.getElementById('emb-m-img');
    let mName = document.getElementById('emb-m-equip-name');
    if (mImg) { 
        mImg.src = item.img; 
        mImg.style.display = '';
    }
    if (mName) mName.innerText = item.name;

    // Dynamically control the popup overlays
    let mStar = document.getElementById('emb-m-star-badge');
    let mLv = document.getElementById('emb-m-lv-badge');
    if (mStar) { mStar.style.display = item.hasStar ? 'flex' : 'none'; mStar.innerHTML = `<span>${item.starText}</span>`; }
    if (mLv) { mLv.style.display = item.hasLv ? 'block' : 'none'; mLv.innerHTML = `<span>${item.lvText}</span>`; }
}

// 🌟 Transcendence equipment switching logic
function tr_changeEquip() {
    let select = document.getElementById('tr-equip-select');
    if (!select) return;

    tr_equip_idx = parseInt(select.value) || 0;
    let item = shared_equip_items[tr_equip_idx];
    
    // Update main screen
    let uiImg = document.getElementById('tr-ui-img-equip');
    let uiName = document.getElementById('tr-ui-equip-name');
    if (uiImg) uiImg.src = item.img;
    if (uiName) uiName.innerText = item.name;

    // Dynamically control the main-screen overlays
    let uiStar = document.getElementById('tr-ui-star-badge');
    let uiLv = document.getElementById('tr-ui-lv-badge');
    if (uiStar) { uiStar.style.display = item.hasStar ? 'flex' : 'none'; uiStar.innerHTML = `<span>${item.starText}</span>`; }
    if (uiLv) { uiLv.style.display = item.hasLv ? 'block' : 'none'; uiLv.innerHTML = `<span>${item.lvText}</span>`; } // Initial text; may be overwritten by the Transcendence JS

    // Update popup window
    let mImg = document.getElementById('tr-m-img');
    let mName = document.getElementById('tr-m-equip-name');
    if (mImg) mImg.src = item.img;
    if (mName) mName.innerText = item.name;

    // Dynamically control the popup overlays
    let mStar = document.getElementById('tr-m-star-badge');
    let mLv = document.getElementById('tr-m-lv-badge');
    if (mStar) { mStar.style.display = item.hasStar ? 'flex' : 'none'; mStar.innerHTML = `<span>${item.starText}</span>`; }
    if (mLv) { mLv.style.display = item.hasLv ? 'block' : 'none'; mLv.innerHTML = `<span>${item.lvText}</span>`; }
}

/* ========================================== */
/* 2. 6th Job Progress Calculator Engine       */
/* ========================================== */
const reqData = {
    skill: {
        big: [0, 0, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15],
        small: [0, 0, 40, 50, 60, 70, 80, 90, 100, 110, 125, 140, 155, 170, 185, 200, 215, 230, 245, 260, 280, 300, 320, 340, 360, 380, 400, 420, 440, 460, 500]
    },
    mastery: {
        big: [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 10],
        small: [0, 10, 20, 25, 30, 35, 40, 45, 50, 55, 62, 69, 76, 83, 90, 97, 104, 111, 118, 125, 135, 145, 155, 165, 175, 185, 195, 205, 215, 225, 240]
    },
    enhance: {
        big: [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 15],
        small: [0, 20, 30, 35, 40, 45, 50, 55, 60, 65, 75, 85, 95, 105, 115, 125, 135, 145, 155, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300, 315, 335]
    },
    common: {
        big: [0, 10, 4, 4, 5, 5, 6, 6, 7, 7, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 17, 17, 17, 18, 18, 18, 19, 19, 19, 19, 20],
        small: [0, 200, 55, 69, 83, 97, 110, 124, 138, 152, 173, 193, 214, 235, 255, 276, 297, 317, 338, 359, 386, 414, 442, 469, 497, 525, 552, 580, 607, 635, 670]
    }
};

const coreConfig = [
    { id: 'sk1', label: 'Origin Skill', type: 'skill', mandatory: false, default: true, border: '#6A3CBB', bg: 'rgba(106, 60, 187, 0.08)' },
    { id: 'sk2', label: 'Skill Core 2', type: 'skill', mandatory: false, default: false, border: '#6A3CBB', bg: 'rgba(106, 60, 187, 0.08)' },
    { id: 'ma1', label: 'Mastery Core 1', type: 'mastery', mandatory: false, default: true, border: '#9D3EA8', bg: 'rgba(157, 62, 168, 0.08)' },
    { id: 'ma2', label: 'Mastery Core 2', type: 'mastery', mandatory: false, default: false, border: '#9D3EA8', bg: 'rgba(157, 62, 168, 0.08)' },
    { id: 'ma3', hidden: true, label: 'Mastery Core 3', type: 'mastery', mandatory: false, default: false, border: '#9D3EA8', bg: 'rgba(157, 62, 168, 0.08)' },
    { id: 'ma4', hidden: true, label: 'Mastery Core 4', type: 'mastery', mandatory: false, default: false, border: '#9D3EA8', bg: 'rgba(157, 62, 168, 0.08)' },
    { id: 'en1', label: 'Enhancement Core 1', type: 'enhance', mandatory: false, default: true, border: '#73D6FF', bg: 'rgba(115, 214, 255, 0.15)' },
    { id: 'en2', label: 'Enhancement Core 2', type: 'enhance', mandatory: false, default: true, border: '#73D6FF', bg: 'rgba(115, 214, 255, 0.15)' },
    { id: 'en3', label: 'Enhancement Core 3', type: 'enhance', mandatory: false, default: true, border: '#73D6FF', bg: 'rgba(115, 214, 255, 0.15)' },
    { id: 'en4', label: 'Enhancement Core 4', type: 'enhance', mandatory: false, default: true, border: '#73D6FF', bg: 'rgba(115, 214, 255, 0.15)' },
    { id: 'co1', label: 'Common Core 1', type: 'common', mandatory: false, default: false, border: '#4D518C', bg: 'rgba(77, 81, 140, 0.08)' },
    { id: 'co2', label: 'Common Core 2', type: 'common', mandatory: false, default: false, border: '#4D518C', bg: 'rgba(77, 81, 140, 0.08)' },
    { id: 'co3', wideOnly: true, label: 'Common Core 3', type: 'common', mandatory: false, default: false, border: '#4D518C', bg: 'rgba(77, 81, 140, 0.08)' },
    { id: 'co4', wideOnly: true, label: 'Common Core 4', type: 'common', mandatory: false, default: false, border: '#4D518C', bg: 'rgba(77, 81, 140, 0.08)' }
];

function getCumul(arr, lv) {
    let sum = 0;
    for (let i = 1; i <= lv; i++) sum += arr[i] || 0;
    return sum;
}

function initHexaProg() {
    const container = document.getElementById('prog-cores-container');
    if (container) window.GMSMHexaProgress.renderCores(container, coreConfig);
}

function toggleCoreProg(id) {
    let cb = document.getElementById('cb-' + id);
    let sel = document.getElementById('sel-' + id);
    let item = document.getElementById('item-' + id);
    if (!cb || !sel || !item) return;

    let isChecked = cb.checked;
    sel.disabled = !isChecked;
    item.classList.toggle('is-unselected', !isChecked);
    if (!isChecked) sel.value = '0';
}

function calcHexaProg() {
    let totalBigNeeded = 0;
    let totalSmallNeeded = 0;
    let investedBig = 0;
    let investedSmall = 0;

    coreConfig.forEach(core => {
        if (core.hidden) return;
        let isActive = false;
        if (core.mandatory) {
            isActive = true;
        } else {
            let cb = document.getElementById('cb-' + core.id);
            isActive = cb ? cb.checked : false;
        }

        if (isActive) {
            let sel = document.getElementById('sel-' + core.id);
            let lv = sel ? parseInt(sel.value) : 0;
            if (isNaN(lv)) lv = 0;

            let bigArr = reqData[core.type].big;
            let smallArr = reqData[core.type].small;

            totalBigNeeded += getCumul(bigArr, 30);
            totalSmallNeeded += getCumul(smallArr, 30);
            investedBig += getCumul(bigArr, lv);
            investedSmall += getCumul(smallArr, lv);
        }
    });

    let invBig = parseInt(document.getElementById('inv-big').value) || 0;
    let invFrag = parseInt(document.getElementById('inv-frag').value) || 0;
    let invConc = parseInt(document.getElementById('inv-conc').value) || 0;
    let invNrg = parseInt(document.getElementById('inv-nrg').value) || 0;
    let invNrg100 = parseInt(document.getElementById('inv-nrg100').value) || 0;
    let invWeak = parseInt(document.getElementById('inv-weak').value) || 0;

    let currentBagEnergy = (invBig * 1000) + (invConc * 500) + (invNrg * 200) + (invNrg100 * 100) + (invWeak * 10);
    let remainingFrag = Math.max(0, totalSmallNeeded - investedSmall);
    let remainingEnergy = Math.max(0, (totalBigNeeded - investedBig) * 1000);

    let shortfallFrag = Math.max(0, remainingFrag - invFrag);
    let shortfallEnergy = Math.max(0, remainingEnergy - currentBagEnergy);

    let hrsPerDay = parseFloat(document.getElementById('farm-hours').value) || 0;
    let farmFragHr = parseFloat(document.getElementById('farm-frag-hr').value) || 0;
    let farmNrgHr = parseFloat(document.getElementById('farm-nrg-hr').value) || 0;
    let farmWeakHr = parseFloat(document.getElementById('farm-weak-hr').value) || 0;

    let farmFragWk = parseFloat(document.getElementById('farm-frag-wk').value) || 0;
    let farmConcWk = parseFloat(document.getElementById('farm-conc-wk').value) || 0;
    let farmNrgWk = parseFloat(document.getElementById('farm-nrg-wk').value) || 0;
    let farmWeakWk = parseFloat(document.getElementById('farm-weak-wk').value) || 0;

    let dailyFrag = (farmFragHr * hrsPerDay) + (farmFragWk / 7);
    let daysFrag = dailyFrag > 0 ? shortfallFrag / dailyFrag : (shortfallFrag > 0 ? Infinity : 0);
    let grindHoursFrag = daysFrag * hrsPerDay;

    let dailyEnergy = ((farmNrgHr * 200) + (farmWeakHr * 10)) * hrsPerDay + ((farmConcWk * 500) + (farmNrgWk * 200) + (farmWeakWk * 10)) / 7;
    let daysEnergy = dailyEnergy > 0 ? shortfallEnergy / dailyEnergy : (shortfallEnergy > 0 ? Infinity : 0);
    let grindHoursEnergy = daysEnergy * hrsPerDay;

    document.getElementById('result-hexa-prog').style.display = 'block';

    let fragPct = totalSmallNeeded > 0 ? ((investedSmall + Math.min(invFrag, remainingFrag)) / totalSmallNeeded) * 100 : 100;
    let energyTotalNeeded = totalBigNeeded * 1000;
    let energyInvested = investedBig * 1000;
    let solPct = energyTotalNeeded > 0 ? ((energyInvested + Math.min(currentBagEnergy, remainingEnergy)) / energyTotalNeeded) * 100 : 100;

    window.GMSMHexaProgress.renderResults({
        totalBigNeeded, totalSmallNeeded, investedBig, investedSmall,
        currentBagEnergy, invFrag, remainingEnergy, remainingFrag,
        shortfallEnergy, shortfallFrag, solPct, fragPct,
        daysEnergy, daysFrag, grindHoursEnergy, grindHoursFrag
    });
}

/* ========================================== */
/* 3. Ignore Defense Calculator                */
/* ========================================== */
const equipCategories = [
    { title: "Armor", type: "armor", items: [
        { id: "\u5e3d\u5b50", label: "Hat" },
        { id: "\u624b\u5957", label: "Gloves" },
        { id: "\u5957\u670d", label: "Overall" },
        { id: "\u8b77\u80a9", label: "Shoulder" },
        { id: "\u978b\u5b50", label: "Shoes" },
        { id: "\u8170\u5e36", label: "Belt" },
        { id: "\u62ab\u98a8", label: "Cape" }
    ] },
    { title: "Weapons", type: "weapon", items: [
        { id: "\u8f14\u52a9\u6b66\u5668", label: "Secondary Weapon" },
        { id: "\u5fbd\u7ae0", label: "Emblem" }
    ] },
    { title: "Accessories", type: "acc", items: [
        { id: "\u652f\u914d\u8005\u589c\u98fe", label: "Dominator Pendant" },
        { id: "\u82e6\u75db\u7684\u6839\u6e90", label: "Source of Suffering" },
        { id: "\u5de8\u5927\u7684\u6050\u6016", label: "Endless Terror" },
        { id: "\u88ab\u8a5b\u5492\u7684\u9b54\u5c0e\u66f8", label: "Cursed Spellbook" },
        { id: "\u6307\u63ee\u5b98\u529b\u91cf\u8033\u74b0", label: "Commanding Force Earring" },
        { id: "\u5275\u4e16\u80f8\u7ae0", label: "Genesis Badge" },
        { id: "\u52f3\u7ae0", label: "Medal" }
    ] },
    { title: "Abilities", type: "ability", items: [
        { id: "HEXA\u5c6c\u6027", label: "HEXA Stat" },
        { id: "\u7fa4\u661f\u5171\u632f", label: "Stellar Resonance" }
    ] },
    { title: "Events", type: "special", items: [
        { id: "\u6d3b\u52d5", label: "Event" }
    ] },
    // Reserved slots keep their numbering so input IDs stay unique.
    { title: "Reserved", type: "reserve", items: [
        { id: "\u9810\u75591", label: "Reserved" },
        { id: "\u9810\u75592", label: "Reserved" }
    ] }
];

const equipments = equipCategories.flatMap(cat => cat.items.map(item => item.id));

function initIgnoreGrid() {
    const grid = document.getElementById('equip-grid');
    if (!grid) return;
    grid.innerHTML = '';

    equipCategories.forEach(category => {
        category.items.forEach(item => {
            const equip = item.id;
            const card = document.createElement('div');
            card.className = `equip-card bg-${category.type}`;

            // 👇 2. Key detail: the visible title comes from the English label, keeping the display clean
            const displayTitle = item.label;

            card.innerHTML = `
                <div class="card-title">${displayTitle}</div>
                <div class="card-input-wrapper">
                    <button type="button" class="ignore-sign-toggle" onclick="toggleIgnoreSign('${equip}')" aria-label="Toggle ${displayTitle} positive/negative" aria-pressed="false" title="Make negative"><span class="ignore-sign-symbol" aria-hidden="true">＋</span></button>
                    <input type="text" inputmode="decimal" id="input-${equip}" oninput="calculateIgnore()" placeholder="" autocomplete="off" aria-label="${displayTitle} ignore defense percentage">
                </div>
            `;
            grid.appendChild(card);
        });
    });
}

function syncIgnoreSignToggle(input) {
    const button = input?.parentElement?.querySelector('.ignore-sign-toggle');
    if (!button) return;

    const isNegative = /^[\-−－]/.test(input.value.trim());
    button.classList.toggle('is-negative', isNegative);
    // Sign is a symbol; equipment category alone owns the control's colour.
    const symbol = button.querySelector('.ignore-sign-symbol');
    if (symbol) symbol.textContent = isNegative ? '−' : '＋';
    button.setAttribute('aria-pressed', String(isNegative));
    button.title = isNegative ? 'Make positive' : 'Make negative';
}

function toggleIgnoreSign(equip) {
    const input = document.getElementById('input-' + equip);
    if (!input) return;

    const value = input.value.trim();
    if (/^[\-−－]/.test(value)) {
        input.value = value.slice(1);
    } else if (/^[+＋]/.test(value)) {
        input.value = '-' + value.slice(1);
    } else {
        input.value = '-' + value;
    }

    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
}

function calculateIgnore() {
    const values = [];
    let inputError = '';

    equipments.forEach(equip => {
        const input = document.getElementById('input-' + equip);
        if (!input) return;
        syncIgnoreSignToggle(input);
        // Keep the sign; a negative value removes that source rather than adding negative ignore defense.
        const text = input.value.trim().replace(/[−－]/g, '-').replace(/＋/g, '+');
        // A lone sign counts as unfinished input, so mobile users can toggle the sign before typing digits.
        if (!text || text === '-' || text === '+') return;
        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\s*[%％]?$/.test(text)) {
            inputError = inputError || 'Enter a valid ignore defense value, e.g. 2.4 or -2.4';
            return;
        }
        const value = Number(text.replace(/\s*[%％]?$/, ''));
        if (!Number.isFinite(value) || value > 100 || value <= -100) {
            inputError = inputError || 'A single source cannot exceed 100%, and a 100% source cannot be removed';
            return;
        }
        values.push(value);
    });

    const absolabElem = document.querySelector('input[name="absolab"]:checked');
    const arcaneElem = document.querySelector('input[name="arcane"]:checked');
    const absolabVal = absolabElem ? parseFloat(absolabElem.value) : 0;
    const arcaneVal = arcaneElem ? parseFloat(arcaneElem.value) : 0;
    const setEffectSum = absolabVal + arcaneVal;
    if (setEffectSum > 0) values.push(setEffectSum);

    let multiplier = 1;
    values.forEach(value => {
        if (value < 0) {
            multiplier /= 1 - Math.abs(value) / 100;
        } else {
            multiplier *= 1 - value / 100;
        }
    });
    if (!Number.isFinite(multiplier) || multiplier > 1 + 1e-10) {
        inputError = inputError || 'Ignore defense would drop below 0% after removal; check the values you are removing';
    }

    const result = document.getElementById('result-ignore');
    if (inputError) {
        if (result) result.innerText = inputError;
        return NaN;
    }
    const totalIgnore = Math.max(0, Math.min(100, (1 - multiplier) * 100));
    if (result) result.innerText = 'Total Ignore Defense: ' + totalIgnore.toFixed(2) + '%';
    return totalIgnore;
}

function clearIgnore() {
    equipments.forEach(equip => {
        let inputElem = document.getElementById('input-' + equip);
        if (inputElem) inputElem.value = '';
    });

    let absolabRadios = document.getElementsByName('absolab');
    absolabRadios.forEach(radio => {
        if (radio.value === "0") radio.checked = true;
    });

    let arcaneRadios = document.getElementsByName('arcane');
    arcaneRadios.forEach(radio => {
        if (radio.value === "0") radio.checked = true;
    });

    calculateIgnore();
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof initIgnoreGrid === 'function') {
        initIgnoreGrid();
    }
});

/* ========================================== */
/* 4. Hyper Stat Calculator                    */
/* ========================================== */
const hyperStatSkills = [
    { id: 'final-damage', name: 'Final Damage' },
    { id: 'max-damage', name: 'Max Damage' },
    { id: 'physical-damage', name: 'Physical Damage' },
    { id: 'magic-damage', name: 'Magic Damage' },
    { id: 'critical-rate', name: 'Critical Rate' },
    { id: 'critical-damage', name: 'Critical Damage' },
    { id: 'boss-damage', name: 'Boss Damage' },
    { id: 'exp', name: 'EXP' },
    { id: 'star-force', name: 'Starforce' },
    { id: 'party-exp', name: 'Party EXP' },
    { id: 'knockback-resistance', name: 'Stance' },
    { id: 'fever-duration', name: 'Fever Buff Duration' },
    { id: 'buff-item-duration', name: 'Buff Item Duration' },
    { id: 'ignore-damage-rate', name: 'Ignore Damage Rate' },
    { id: 'additional-skill-damage', name: 'Additional Skill Damage on Attack' }
];

const hyperStatLevelCosts = [
    0,
    1000000, 3000000, 5000000, 10000000, 14000000,
    20000000, 21000000, 22000000, 23000000, 24000000,
    42000000, 44000000, 46000000, 48000000, 50000000,
    80000000, 83000000, 85000000, 88000000, 90000000,
    124000000, 128000000, 130000000, 133000000, 135000000
];

const hyperStatCumulativeCosts = hyperStatLevelCosts.map((cost, level) => {
    let total = 0;
    for (let index = 1; index <= level; index++) total += hyperStatLevelCosts[index];
    return total;
});

const hyperStatStorageKey = 'gmsm-hyper-stat-calculator-v1';
let hyperStatStateReady = false;

function createEmptyHyperProfile() {
    return hyperStatSkills.reduce((profile, skill) => {
        profile[skill.id] = 0;
        return profile;
    }, {});
}

function createDefaultHyperStatState() {
    return {
        characterLevel: '',
        activeProfile: 'boss',
        profiles: {
            boss: createEmptyHyperProfile(),
            farm: createEmptyHyperProfile()
        }
    };
}

let hyperStatState = createDefaultHyperStatState();

function clampHyperLevel(value) {
    return Math.min(25, Math.max(0, Number.parseInt(value, 10) || 0));
}

function loadHyperStatState() {
    let savedState = null;
    try {
        const savedJson = localStorage.getItem(hyperStatStorageKey);
        savedState = savedJson ? JSON.parse(savedJson) : null;
    } catch (error) {
        console.warn('Unable to read Hyper Stat Calculator data:', error);
    }

    const nextState = createDefaultHyperStatState();
    if (savedState && typeof savedState === 'object') {
        const savedCharacterLevel = Number.parseInt(savedState.characterLevel, 10);
        if (savedState.characterLevel !== '' && Number.isFinite(savedCharacterLevel)) {
            nextState.characterLevel = Math.min(300, Math.max(1, savedCharacterLevel));
        }
        if (savedState.activeProfile === 'farm') {
            nextState.activeProfile = 'farm';
        }

        ['boss', 'farm'].forEach(profile => {
            hyperStatSkills.forEach(skill => {
                const savedLevel = savedState.profiles?.[profile]?.[skill.id];
                nextState.profiles[profile][skill.id] = clampHyperLevel(savedLevel);
            });
        });
    }

    hyperStatState = nextState;
}

function saveHyperStatState() {
    if (!hyperStatStateReady) return;
    try {
        localStorage.setItem(hyperStatStorageKey, JSON.stringify(hyperStatState));
    } catch (error) {
        console.warn('Unable to save Hyper Stat Calculator data:', error);
    }
}

function getHyperProfileTotals(profile) {
    const levels = hyperStatState.profiles[profile];
    return hyperStatSkills.reduce((totals, skill) => {
        const level = clampHyperLevel(levels[skill.id]);
        totals.points += level;
        totals.mesos += hyperStatCumulativeCosts[level] || 0;
        return totals;
    }, { points: 0, mesos: 0 });
}

function formatHyperNextCost(value) {
    if (value >= 100000000) {
        return `${Number((value / 1000000).toFixed(1))}M`;
    }
    if (value >= 10000) {
        return `${(value / 1000).toLocaleString('zh-TW')}K`;
    }
    return value.toLocaleString('zh-TW');
}

function formatHyperCompactCost(value) {
    // Display only: calculations and full accessible amounts retain exact values.
    return value >= 10000000 ? `${Number((value / 1000000).toFixed(0))}M` : formatHyperNextCost(value);
}

function formatHyperNextMarkup(level) {
    const full = level < 25 ? `Next level ${formatHyperNextCost(hyperStatLevelCosts[level + 1])}` : 'Max level reached';
    const compact = level < 25 ? `↑${formatHyperCompactCost(hyperStatLevelCosts[level + 1])}` : 'Max';
    return `<span class="hyper-next-full" aria-hidden="true">${full}</span><span class="hyper-next-short" aria-hidden="true">${compact}</span>`;
}

function formatHyperCostMarkup(value) {
    return `<span class="hyper-cost-full" aria-hidden="true">${value.toLocaleString('zh-TW')}</span><span class="hyper-cost-short" aria-hidden="true">${formatHyperCompactCost(value)}</span>`;
}

function decorateHyperStatControls(root) {
    const glass = window.GMSMGlass;
    if (!glass || !root) return;
    glass.decorateAll(root.querySelectorAll('.hyper-skill-card'), 'group');
    glass.decorateControls(root);
    root.querySelectorAll('.hyper-max-button,.hyper-skill-stepper > button').forEach(button => {
        glass.decorateAction(button, {kind:button.classList.contains('is-clear') ? 'danger' : 'neutral'});
    });
}

function renderHyperSkillGrid(profile) {
    const grid = document.getElementById(`hyper-skill-grid-${profile}`);
    if (!grid) return;

    grid.innerHTML = hyperStatSkills.map(skill => {
        const level = clampHyperLevel(hyperStatState.profiles[profile][skill.id]);
        return `
            <article class="hyper-skill-card${level === 25 ? ' is-max' : ''}" id="hyper-card-${profile}-${skill.id}">
                <div class="hyper-skill-heading">
                    <h3>${skill.name}</h3>
                    <div class="hyper-skill-heading-actions">
                        <button id="hyper-max-${profile}-${skill.id}"
                            class="hyper-max-button${level === 25 ? ' is-clear' : ''}" type="button"
                            onclick="toggleHyperSkillMax('${profile}', '${skill.id}')"
                            aria-label="${skill.name} ${level === 25 ? 'reset to 0' : 'set to max level'}">${level === 25 ? 'Reset' : 'MAX'}</button>
                    </div>
                </div>
                <div class="hyper-skill-stepper">
                    <button type="button" aria-label="Decrease ${skill.name} by one level"
                        onclick="adjustHyperSkill('${profile}', '${skill.id}', -1)">−</button>
                    <div class="hyper-skill-level-input site-value-control site-value-centered">
                        <span>Lv.</span>
                        <input id="hyper-level-${profile}-${skill.id}" type="number" inputmode="numeric"
                            min="0" max="25" value="${level === 0 ? '' : level}" aria-label="${skill.name} level"
                            oninput="setHyperSkillLevel('${profile}', '${skill.id}', this.value)"
                            onchange="setHyperSkillLevel('${profile}', '${skill.id}', this.value, true)">
                    </div>
                    <button type="button" aria-label="Increase ${skill.name} by one level"
                        onclick="adjustHyperSkill('${profile}', '${skill.id}', 1)">＋</button>
                </div>
                <div class="hyper-skill-cost">
                    <span class="hyper-skill-cost-main">
                        <img src="assets/common/icon_楓幣.png?v=meso-asset1" alt="" aria-hidden="true">
                        <strong id="hyper-cost-${profile}-${skill.id}" tabindex="0" title="${(hyperStatCumulativeCosts[level] || 0).toLocaleString('zh-TW')} Mesos" aria-label="Current cost ${(hyperStatCumulativeCosts[level] || 0).toLocaleString('zh-TW')} Mesos">${formatHyperCostMarkup(hyperStatCumulativeCosts[level] || 0)}</strong>
                    </span>
                    <small id="hyper-next-${profile}-${skill.id}" title="${level < 25 ? 'Next level ' + hyperStatLevelCosts[level + 1].toLocaleString('zh-TW') + ' Mesos' : 'Max level reached'}" aria-label="${level < 25 ? 'Next level ' + hyperStatLevelCosts[level + 1].toLocaleString('zh-TW') + ' Mesos' : 'Max level reached'}">
                        ${formatHyperNextMarkup(level)}
                    </small>
                </div>
            </article>
        `;
    }).join('');
    decorateHyperStatControls(grid);
}

function updateHyperSkillCard(profile, skillId, syncInput = false) {
    const level = clampHyperLevel(hyperStatState.profiles[profile][skillId]);
    const input = document.getElementById(`hyper-level-${profile}-${skillId}`);
    const cost = document.getElementById(`hyper-cost-${profile}-${skillId}`);
    const next = document.getElementById(`hyper-next-${profile}-${skillId}`);
    const card = document.getElementById(`hyper-card-${profile}-${skillId}`);
    const maxButton = document.getElementById(`hyper-max-${profile}-${skillId}`);
    const skill = hyperStatSkills.find(item => item.id === skillId);

    if (input && syncInput) input.value = level === 0 ? '' : String(level);
    if (cost) {
        const value = hyperStatCumulativeCosts[level] || 0;
        cost.innerHTML = formatHyperCostMarkup(value);
        cost.title = `${value.toLocaleString('zh-TW')} Mesos`;
        cost.setAttribute('aria-label', `Current cost ${value.toLocaleString('zh-TW')} Mesos`);
    }
    if (next) {
        next.innerHTML = formatHyperNextMarkup(level);
        next.title = level < 25 ? `Next level ${hyperStatLevelCosts[level + 1].toLocaleString('zh-TW')} Mesos` : 'Max level reached';
        next.setAttribute('aria-label', next.title);
    }
    if (card) card.classList.toggle('is-max', level === 25);
    if (maxButton) {
        const isMax = level === 25;
        (maxButton.querySelector('.liquid-surface-content') || maxButton).textContent = isMax ? 'Reset' : 'MAX';
        maxButton.classList.toggle('is-clear', isMax);
        window.GMSMGlass?.decorateAction(maxButton, {kind:isMax ? 'danger' : 'neutral'});
        maxButton.setAttribute('aria-label', `${skill?.name || 'Skill'} ${isMax ? 'reset to 0' : 'set to max level'}`);
    }
}

function setHyperSkillLevel(profile, skillId, value, syncInput = false) {
    if (!hyperStatState.profiles[profile] || !(skillId in hyperStatState.profiles[profile])) return;
    hyperStatState.profiles[profile][skillId] = clampHyperLevel(value);
    updateHyperSkillCard(profile, skillId, syncInput);
    updateHyperStatSummary();
    saveHyperStatState();
}

function adjustHyperSkill(profile, skillId, change) {
    const currentLevel = clampHyperLevel(hyperStatState.profiles[profile]?.[skillId]);
    setHyperSkillLevel(profile, skillId, currentLevel + change, true);
}

function toggleHyperSkillMax(profile, skillId) {
    const currentLevel = clampHyperLevel(hyperStatState.profiles[profile]?.[skillId]);
    setHyperSkillLevel(profile, skillId, currentLevel === 25 ? 0 : 25, true);
}

function setHyperCharacterLevel(value, syncInput = false) {
    const parsedLevel = Number.parseInt(value, 10);
    hyperStatState.characterLevel = value !== '' && Number.isFinite(parsedLevel)
        ? Math.min(300, Math.max(1, parsedLevel))
        : '';

    const input = document.getElementById('hyper-character-level');
    if (input && syncInput) input.value = hyperStatState.characterLevel === ''
        ? ''
        : String(hyperStatState.characterLevel);
    updateHyperStatSummary();
    saveHyperStatState();
}

function switchHyperProfile(profile, shouldSave = true) {
    if (!['boss', 'farm'].includes(profile)) return;
    hyperStatState.activeProfile = profile;

    ['boss', 'farm'].forEach(name => {
        const isActive = name === profile;
        const button = document.getElementById(`hyper-profile-btn-${name}`);
        const panel = document.getElementById(`hyper-profile-panel-${name}`);
        if (button) {
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-selected', String(isActive));
            button.tabIndex = isActive ? 0 : -1;
        }
        if (panel) {
            panel.classList.toggle('active', isActive);
            panel.hidden = !isActive;
        }
    });

    updateHyperStatSummary();
    if (shouldSave) saveHyperStatState();
}

function updateHyperStatSummary() {
    const characterLevel = Number.parseInt(hyperStatState.characterLevel, 10);
    const hasCharacterLevel = Number.isFinite(characterLevel);
    const totalPoints = hasCharacterLevel ? Math.max(0, characterLevel - 140) : 0;
    const activeTotals = getHyperProfileTotals(hyperStatState.activeProfile);
    const remainingPoints = totalPoints - activeTotals.points;
    const isOver = hasCharacterLevel && remainingPoints < 0;
    const setText = (id, value) => {const node = document.getElementById(id); if (node) node.textContent = value;};

    setText('hyper-total-points', hasCharacterLevel ? totalPoints.toLocaleString('zh-TW') : '—');
    setText('hyper-used-points', activeTotals.points.toLocaleString('zh-TW'));
    setText('hyper-remaining-points', hasCharacterLevel ? remainingPoints.toLocaleString('zh-TW') : '—');
    setText('hyper-total-mesos', activeTotals.mesos.toLocaleString('zh-TW'));
    setText('hyper-level-hint', hasCharacterLevel ? '' : 'Please enter your character level');
    setText('hyper-budget-status', isOver ? `Over by ${Math.abs(remainingPoints).toLocaleString('zh-TW')} pts` : '');
    const status = document.getElementById('hyper-budget-status');
    if (status) status.hidden = !isOver;
    document.getElementById('hyper-remaining-card')?.classList.toggle('is-over', isOver);
    const reset = document.querySelector('#tab-hyper-stat .hyper-bottom-actions button');
    if (reset) (reset.querySelector('.liquid-surface-content') || reset).textContent =
        `Reset ${hyperStatState.activeProfile === 'boss' ? 'Bossing' : 'AFK Farming'} preset`;

    ['boss', 'farm'].forEach(profile => {
        setText(`hyper-profile-used-${profile}`, `Used ${getHyperProfileTotals(profile).points.toLocaleString('zh-TW')} pts`);
    });
}

function resetHyperProfile() {
    hyperStatState.profiles[hyperStatState.activeProfile] = createEmptyHyperProfile();
    renderHyperSkillGrid(hyperStatState.activeProfile);
    updateHyperStatSummary();
    saveHyperStatState();
}

function initHyperStatCalculator() {
    loadHyperStatState();

    const characterLevelInput = document.getElementById('hyper-character-level');
    if (characterLevelInput) {
        characterLevelInput.value = hyperStatState.characterLevel === ''
            ? ''
            : String(hyperStatState.characterLevel);
    }

    renderHyperSkillGrid('boss');
    renderHyperSkillGrid('farm');
    switchHyperProfile(hyperStatState.activeProfile, false);
    document.querySelector('.hyper-profile-tabs')?.addEventListener('keydown', event => {
        if (!event.target.matches('[role="tab"]') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 'boss' : event.key === 'End' ? 'farm' : hyperStatState.activeProfile === 'boss' ? 'farm' : 'boss';
        switchHyperProfile(next);
        document.getElementById(`hyper-profile-btn-${next}`)?.focus();
    });
    hyperStatStateReady = true;
    updateHyperStatSummary();
}

/* ========================================== */
/* 5. Rune Calculator                          */
/* ========================================== */
const runeUpgradeRequirements = [
    15, 19, 24, 31, 40, 50, 62, 77, 96, 120,
    156, 202, 262, 340, 442, 574, 746, 1007, 1359
];

const arcaneRuneCosts = [
    12600000, 15300000, 18700000, 22700000, 27600000,
    33600000, 40800000, 49700000, 60400000, 73400000,
    92900000, 117500000, 148700000, 188200000, 235300000,
    294100000, 367600000, 459500000, 574300000
];

const arcaneRuneSymbols = [
    { id: 'vanishing', name: 'Vanishing Journey', short: 'VJ', tone: 'violet', image: 'assets/runes/icon_消逝的旅途.png', costs: arcaneRuneCosts },
    { id: 'chu-chu', name: 'Chu Chu Island', short: 'CC', tone: 'aqua', image: 'assets/runes/icon_啾啾艾爾蘭.png', costs: arcaneRuneCosts },
    { id: 'lachelein', name: 'Lachelein', short: 'La', tone: 'rose', image: 'assets/runes/icon_拉契爾恩.png', costs: arcaneRuneCosts },
    { id: 'arcana', name: 'Arcana', short: 'Ar', tone: 'indigo', image: 'assets/runes/icon_阿爾卡娜.png', costs: arcaneRuneCosts },
    { id: 'morass', name: 'Morass', short: 'Mo', tone: 'amber', image: 'assets/runes/icon_魔菈斯.png', costs: arcaneRuneCosts },
    { id: 'esfera', name: 'Esfera', short: 'Es', tone: 'blue', image: 'assets/runes/icon_艾斯佩拉.png', costs: arcaneRuneCosts }
];

const authenticRuneRequirements = [13, 33, 53, 73, 93, 113, 133, 153, 173, 193];
const esetraAuthenticRuneCosts = [
    7600000, 27000000, 65800000, 132600000, 235000000,
    381500000, 579900000, 738300000, 1064800000, 1267500000
];
const cerniumAuthenticRuneCosts = [...esetraAuthenticRuneCosts];
const authenticRuneSymbols = [
    { id: 'esetra', region: 'Elin', name: 'Esetra', short: 'Es', tone: 'aqua', image: 'assets/runes/icon_埃賽特拉.png', costs: esetraAuthenticRuneCosts },
    { id: 'aer', region: 'Elin', name: 'Aer (아에르)', short: 'Ae', tone: 'rose', image: 'assets/runes/icon_阿埃爾.png', locked: true },
    {
        id: 'cernium',
        region: 'Grandis',
        name: 'Cernium',
        short: 'Ce',
        tone: 'indigo',
        image: 'assets/runes/icon_賽爾尼溫.png',
        costs: cerniumAuthenticRuneCosts,
        provisionalCosts: true
    },
    { id: 'arcs', region: 'Grandis', name: 'Arcus', short: 'Ar', tone: 'amber', image: 'assets/runes/icon_阿爾克斯.png', locked: true },
    { id: 'odium', region: 'Grandis', name: 'Odium', short: 'Od', tone: 'blue', image: 'assets/runes/icon_奧迪溫.png', locked: true }
];
const runeStorageKey = 'gmsm-rune-calculator-state-v1';
let runeStateReady = false;

function runeLevelOptions(selectedLevel, maxLevel = 20) {
    let options = '';
    for (let level = 1; level <= maxLevel; level++) {
        options += `<option value="${level}"${level === selectedLevel ? ' selected' : ''}>Lv.${level}</option>`;
    }
    return options;
}

function initRuneCalculator() {
    const cardsGrid = document.getElementById('rune-cards-grid');
    const grandSymbolList = document.getElementById('rune-grand-symbol-list');
    if (!cardsGrid || !grandSymbolList) return;

    cardsGrid.innerHTML = arcaneRuneSymbols.map(symbol => `
        <article class="rune-calc-card rune-tone-${symbol.tone}" id="rune-card-${symbol.id}">
            <div class="rune-card-header">
                <div class="rune-card-symbol" aria-hidden="true">
                    <span>${symbol.short}</span>
                    <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                </div>
                <div class="rune-card-title">
                    <h3>${symbol.name}</h3>
                </div>
                <span class="rune-card-level-badge" id="rune-level-badge-${symbol.id}">Lv.1</span>
            </div>

            <div class="rune-card-inputs">
                <label>
                    <span>Current Level</span>
                    <select id="rune-current-${symbol.id}" aria-label="${symbol.name} current level" onchange="handleRuneLevelChange('${symbol.id}')">
                        ${runeLevelOptions(1)}
                    </select>
                </label>
                <label>
                    <span>Invested Growth</span>
                    <div class="rune-progress-input site-value-centered">
                        <input id="rune-progress-${symbol.id}" type="text" inputmode="numeric" value="0" aria-label="${symbol.name} invested growth" oninput="updateRuneCard('${symbol.id}')">
                        <small class="site-value-affix site-value-suffix">pcs</small>
                    </div>
                    <small class="rune-current-requirement" id="rune-next-requirement-${symbol.id}">Upgrade requires 15</small>
                </label>
                <label>
                    <span>Target Level</span>
                    <select id="rune-target-${symbol.id}" aria-label="${symbol.name} target level" onchange="updateRuneCard('${symbol.id}')">
                        ${runeLevelOptions(20)}
                    </select>
                </label>
            </div>

            <div class="rune-card-results" aria-live="polite">
                <div class="rune-card-result resource" aria-label="Runes still needed">
                    <span class="rune-card-resource-line">
                        <span class="rune-card-resource-icon" aria-hidden="true">
                            <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="rune-needed-${symbol.id}">0</strong>
                    </span>
                </div>
                <div class="rune-card-result meso" aria-label="Enhancement cost">
                    <span class="rune-card-meso-line">
                        <span class="rune-card-coin-icon" aria-hidden="true">
                            <span class="rune-coin-fallback">₥</span>
                            <img src="assets/common/icon_楓幣.png?v=meso-asset1" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="rune-mesos-${symbol.id}">0</strong>
                    </span>
                </div>
            </div>
            <p class="rune-card-status" id="rune-status-${symbol.id}"></p>
        </article>
    `).join('');

    grandSymbolList.innerHTML = arcaneRuneSymbols.map(symbol => `
        <div class="rune-grand-symbol-entry" title="${symbol.name}">
            <span class="rune-grand-symbol-image" aria-hidden="true">
                <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
            </span>
            <strong id="rune-grand-needed-${symbol.id}">0</strong>
        </div>
    `).join('');

    arcaneRuneSymbols.forEach(symbol => updateRuneCard(symbol.id, false));
    updateRuneGrandTotal();
    initAuthenticRuneCalculator();
    restoreRuneCalculatorState();
    runeStateReady = true;
}

function getRuneInputState(runeId) {
    const currentSelect = document.getElementById(`rune-current-${runeId}`);
    const targetSelect = document.getElementById(`rune-target-${runeId}`);
    const progressInput = document.getElementById(`rune-progress-${runeId}`);
    if (!currentSelect || !targetSelect || !progressInput) return null;

    const cleanProgress = progressInput.value.replace(/[^\d]/g, '');
    if (progressInput.value !== cleanProgress) progressInput.value = cleanProgress;

    return {
        currentSelect,
        targetSelect,
        progressInput,
        currentLevel: Math.min(20, Math.max(1, Number(currentSelect.value) || 1)),
        targetLevel: Math.min(20, Math.max(1, Number(targetSelect.value) || 20)),
        investedProgress: Math.max(0, Number(cleanProgress) || 0)
    };
}

function handleRuneLevelChange(runeId) {
    const state = getRuneInputState(runeId);
    if (!state) return;
    if (state.targetLevel < state.currentLevel) {
        state.targetSelect.value = String(state.currentLevel);
    }
    updateRuneCard(runeId);
}

function updateRuneCard(runeId, updateGrandTotal = true) {
    const symbol = arcaneRuneSymbols.find(item => item.id === runeId);
    const state = getRuneInputState(runeId);
    if (!symbol || !state) return;

    let { currentLevel, targetLevel, investedProgress, targetSelect } = state;
    if (targetLevel < currentLevel) {
        targetLevel = currentLevel;
        targetSelect.value = String(targetLevel);
    }

    Array.from(targetSelect.options).forEach(option => {
        option.disabled = Number(option.value) < currentLevel;
    });

    let rangeSymbols = 0;
    let totalMesos = 0;
    for (let level = currentLevel; level < targetLevel; level++) {
        const index = level - 1;
        rangeSymbols += runeUpgradeRequirements[index] || 0;
        totalMesos += symbol.costs[index] || 0;
    }

    const neededSymbols = Math.max(0, rangeSymbols - investedProgress);
    const excessProgress = Math.max(0, investedProgress - rangeSymbols);
    const nextRequirement = currentLevel < 20 ? runeUpgradeRequirements[currentLevel - 1] : 0;
    const neededElement = document.getElementById(`rune-needed-${runeId}`);
    const mesosElement = document.getElementById(`rune-mesos-${runeId}`);
    const statusElement = document.getElementById(`rune-status-${runeId}`);
    const badgeElement = document.getElementById(`rune-level-badge-${runeId}`);
    const nextElement = document.getElementById(`rune-next-requirement-${runeId}`);
    const cardElement = document.getElementById(`rune-card-${runeId}`);

    neededElement.textContent = neededSymbols.toLocaleString('zh-TW');
    mesosElement.textContent = totalMesos.toLocaleString('zh-TW');
    neededElement.dataset.value = String(neededSymbols);
    mesosElement.dataset.value = String(totalMesos);
    badgeElement.textContent = `Lv.${currentLevel}`;
    nextElement.textContent = currentLevel < 20
        ? `Current upgrade requires ${nextRequirement.toLocaleString('zh-TW')}`
        : 'Already at max level';

    cardElement.classList.toggle('is-ready', neededSymbols === 0 && targetLevel > currentLevel);
    cardElement.classList.toggle('is-complete', targetLevel === currentLevel);

    if (targetLevel === currentLevel) {
        statusElement.textContent = `Target is already Lv.${currentLevel}; no extra resources needed.`;
    } else if (neededSymbols === 0) {
        statusElement.textContent = excessProgress > 0
            ? `Invested growth is enough to reach Lv.${targetLevel}, exceeding the target by ${excessProgress.toLocaleString('zh-TW')}.`
            : `Invested growth is exactly enough to reach Lv.${targetLevel}.`;
    } else {
        statusElement.textContent = `Range requirement ${rangeSymbols.toLocaleString('zh-TW')}, invested ${investedProgress.toLocaleString('zh-TW')}.`;
    }

    if (updateGrandTotal) updateRuneGrandTotal();
    saveRuneCalculatorState();
}

function updateRuneGrandTotal() {
    let grandMesos = 0;

    arcaneRuneSymbols.forEach(symbol => {
        const neededElement = document.getElementById(`rune-needed-${symbol.id}`);
        const mesosElement = document.getElementById(`rune-mesos-${symbol.id}`);
        const grandNeededElement = document.getElementById(`rune-grand-needed-${symbol.id}`);
        if (grandNeededElement) {
            grandNeededElement.textContent = (Number(neededElement?.dataset.value) || 0).toLocaleString('zh-TW');
        }
        grandMesos += Number(mesosElement?.dataset.value) || 0;
    });

    const grandMesosElement = document.getElementById('rune-grand-mesos');
    if (grandMesosElement) grandMesosElement.textContent = grandMesos.toLocaleString('zh-TW');
}

function resetAllRuneCards() {
    arcaneRuneSymbols.forEach(symbol => {
        const currentSelect = document.getElementById(`rune-current-${symbol.id}`);
        const targetSelect = document.getElementById(`rune-target-${symbol.id}`);
        const progressInput = document.getElementById(`rune-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;
        currentSelect.value = '1';
        targetSelect.value = '20';
        progressInput.value = '0';
        updateRuneCard(symbol.id, false);
    });
    updateRuneGrandTotal();
}

function renderAuthenticRuneCard(symbol) {
    if (symbol.locked) {
        return `
            <article class="rune-calc-card authentic-rune-card authentic-rune-card-locked rune-tone-${symbol.tone}"
                id="authentic-card-${symbol.id}" aria-disabled="true">
                <div class="rune-card-header">
                    <div class="rune-card-symbol authentic-card-symbol" aria-hidden="true">
                        <span>${symbol.short}</span>
                        <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                    </div>
                    <div class="rune-card-title">
                        <h3>${symbol.name}</h3>
                    </div>
                    <span class="authentic-locked-badge">Not yet available</span>
                </div>
            </article>
        `;
    }

    return `
        <article class="rune-calc-card authentic-rune-card rune-tone-${symbol.tone}" id="authentic-card-${symbol.id}">
            <div class="rune-card-header">
                <div class="rune-card-symbol authentic-card-symbol" aria-hidden="true">
                    <span>${symbol.short}</span>
                    <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                </div>
                <div class="rune-card-title">
                    <h3>${symbol.name}</h3>
                </div>
                <span class="rune-card-level-badge" id="authentic-level-badge-${symbol.id}">Lv.1</span>
            </div>

            <div class="rune-card-inputs">
                <label>
                    <span>Current Level</span>
                    <select id="authentic-current-${symbol.id}" aria-label="${symbol.name} current level" onchange="handleAuthenticLevelChange('${symbol.id}')">
                        ${runeLevelOptions(1, 11)}
                    </select>
                </label>
                <label>
                    <span>Invested Growth</span>
                    <div class="rune-progress-input site-value-centered">
                        <input id="authentic-progress-${symbol.id}" type="text" inputmode="numeric" value="0" aria-label="${symbol.name} invested growth" oninput="updateAuthenticRuneCard('${symbol.id}')">
                        <small class="site-value-affix site-value-suffix">pcs</small>
                    </div>
                    <small class="rune-current-requirement" id="authentic-next-requirement-${symbol.id}">Current upgrade requires 13</small>
                </label>
                <label>
                    <span>Target Level</span>
                    <select id="authentic-target-${symbol.id}" aria-label="${symbol.name} target level" onchange="updateAuthenticRuneCard('${symbol.id}')">
                        ${runeLevelOptions(11, 11)}
                    </select>
                </label>
            </div>

            <div class="rune-card-results" aria-live="polite">
                <div class="rune-card-result resource" aria-label="Runes still needed">
                    <span class="rune-card-resource-line">
                        <span class="rune-card-resource-icon" aria-hidden="true">
                            <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="authentic-needed-${symbol.id}">0</strong>
                    </span>
                </div>
                <div class="rune-card-result meso" aria-label="Enhancement cost">
                    <span class="rune-card-meso-line">
                        <span class="rune-card-coin-icon" aria-hidden="true">
                            <span class="rune-coin-fallback">₥</span>
                            <img src="assets/common/icon_楓幣.png?v=meso-asset1" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="authentic-mesos-${symbol.id}">0</strong>
                    </span>
                </div>
            </div>
            <p class="rune-card-status" id="authentic-status-${symbol.id}"></p>
        </article>
    `;
}

function initAuthenticRuneCalculator() {
    const authenticList = document.getElementById('authentic-rune-list');
    const authenticGrandList = document.getElementById('authentic-grand-symbol-list');
    if (!authenticList || !authenticGrandList || authenticList.children.length) return;

    const authenticRegions = ['Elin', 'Grandis'];
    authenticList.innerHTML = authenticRegions.map(region => {
        const regionSymbols = authenticRuneSymbols.filter(symbol => symbol.region === region);
        return `
            <section class="authentic-rune-group">
                <div class="authentic-region-tab">${region}</div>
                <div class="authentic-region-cards">
                    ${regionSymbols.map(renderAuthenticRuneCard).join('')}
                </div>
            </section>
        `;
    }).join('');

    authenticGrandList.innerHTML = authenticRuneSymbols.filter(symbol => !symbol.locked).map(symbol => `
        <div class="rune-grand-symbol-entry" title="${symbol.name}">
            <span class="rune-grand-symbol-image" aria-hidden="true">
                <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
            </span>
            <strong id="authentic-grand-needed-${symbol.id}">0</strong>
        </div>
    `).join('');

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => updateAuthenticRuneCard(symbol.id));
}

function getAuthenticRuneInputState(runeId) {
    const currentSelect = document.getElementById(`authentic-current-${runeId}`);
    const targetSelect = document.getElementById(`authentic-target-${runeId}`);
    const progressInput = document.getElementById(`authentic-progress-${runeId}`);
    if (!currentSelect || !targetSelect || !progressInput) return null;

    const cleanProgress = progressInput.value.replace(/[^\d]/g, '');
    if (progressInput.value !== cleanProgress) progressInput.value = cleanProgress;

    return {
        currentSelect,
        targetSelect,
        progressInput,
        currentLevel: Math.min(11, Math.max(1, Number(currentSelect.value) || 1)),
        targetLevel: Math.min(11, Math.max(1, Number(targetSelect.value) || 11)),
        investedProgress: Math.max(0, Number(cleanProgress) || 0)
    };
}

function handleAuthenticLevelChange(runeId) {
    const state = getAuthenticRuneInputState(runeId);
    if (!state) return;
    if (state.targetLevel < state.currentLevel) {
        state.targetSelect.value = String(state.currentLevel);
    }
    updateAuthenticRuneCard(runeId);
}

function updateAuthenticRuneCard(runeId) {
    const symbol = authenticRuneSymbols.find(item => item.id === runeId);
    const state = getAuthenticRuneInputState(runeId);
    if (!symbol || symbol.locked || !state) return;

    let { currentLevel, targetLevel, investedProgress, targetSelect } = state;
    if (targetLevel < currentLevel) {
        targetLevel = currentLevel;
        targetSelect.value = String(targetLevel);
    }

    Array.from(targetSelect.options).forEach(option => {
        option.disabled = Number(option.value) < currentLevel;
    });

    let rangeSymbols = 0;
    let totalMesos = 0;
    for (let level = currentLevel; level < targetLevel; level++) {
        const index = level - 1;
        rangeSymbols += authenticRuneRequirements[index] || 0;
        totalMesos += symbol.costs?.[index] || 0;
    }

    const neededSymbols = Math.max(0, rangeSymbols - investedProgress);
    const excessProgress = Math.max(0, investedProgress - rangeSymbols);
    const nextRequirement = currentLevel < 11 ? authenticRuneRequirements[currentLevel - 1] : 0;
    const neededElement = document.getElementById(`authentic-needed-${runeId}`);
    const mesosElement = document.getElementById(`authentic-mesos-${runeId}`);
    const statusElement = document.getElementById(`authentic-status-${runeId}`);
    const badgeElement = document.getElementById(`authentic-level-badge-${runeId}`);
    const nextElement = document.getElementById(`authentic-next-requirement-${runeId}`);
    const cardElement = document.getElementById(`authentic-card-${runeId}`);

    neededElement.textContent = neededSymbols.toLocaleString('zh-TW');
    mesosElement.textContent = totalMesos.toLocaleString('zh-TW');
    neededElement.dataset.value = String(neededSymbols);
    mesosElement.dataset.value = String(totalMesos);
    badgeElement.textContent = `Lv.${currentLevel}`;
    nextElement.textContent = currentLevel < 11
        ? `Current upgrade requires ${nextRequirement.toLocaleString('zh-TW')}`
        : 'Already at max level';

    cardElement.classList.toggle('is-ready', neededSymbols === 0 && targetLevel > currentLevel);
    cardElement.classList.toggle('is-complete', targetLevel === currentLevel);

    if (targetLevel === currentLevel) {
        statusElement.textContent = `Target is already Lv.${currentLevel}; no extra resources needed.`;
    } else if (neededSymbols === 0) {
        statusElement.textContent = excessProgress > 0
            ? `Invested growth is enough to reach Lv.${targetLevel}, exceeding the target by ${excessProgress.toLocaleString('zh-TW')}.`
            : `Invested growth is exactly enough to reach Lv.${targetLevel}.`;
    } else {
        statusElement.textContent = `Range requirement ${rangeSymbols.toLocaleString('zh-TW')}, invested ${investedProgress.toLocaleString('zh-TW')}.`;
    }

    updateAuthenticGrandTotal();
    saveRuneCalculatorState();
}

function updateAuthenticGrandTotal() {
    let grandMesos = 0;

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const neededElement = document.getElementById(`authentic-needed-${symbol.id}`);
        const mesosElement = document.getElementById(`authentic-mesos-${symbol.id}`);
        const grandNeededElement = document.getElementById(`authentic-grand-needed-${symbol.id}`);
        if (grandNeededElement) {
            grandNeededElement.textContent = (Number(neededElement?.dataset.value) || 0).toLocaleString('zh-TW');
        }
        grandMesos += Number(mesosElement?.dataset.value) || 0;
    });

    const grandMesosElement = document.getElementById('authentic-grand-mesos');
    if (grandMesosElement) grandMesosElement.textContent = grandMesos.toLocaleString('zh-TW');
}

function resetAllAuthenticRuneCards() {
    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const currentSelect = document.getElementById(`authentic-current-${symbol.id}`);
        const targetSelect = document.getElementById(`authentic-target-${symbol.id}`);
        const progressInput = document.getElementById(`authentic-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;
        currentSelect.value = '1';
        targetSelect.value = '11';
        progressInput.value = '0';
        updateAuthenticRuneCard(symbol.id);
    });
}

function saveRuneCalculatorState() {
    if (!runeStateReady) return;

    const savedState = { arcane: {}, authentic: {} };

    arcaneRuneSymbols.forEach(symbol => {
        const state = getRuneInputState(symbol.id);
        if (!state) return;
        savedState.arcane[symbol.id] = {
            currentLevel: state.currentLevel,
            investedProgress: state.investedProgress,
            targetLevel: state.targetLevel
        };
    });

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const state = getAuthenticRuneInputState(symbol.id);
        if (!state) return;
        savedState.authentic[symbol.id] = {
            currentLevel: state.currentLevel,
            investedProgress: state.investedProgress,
            targetLevel: state.targetLevel
        };
    });

    try {
        localStorage.setItem(runeStorageKey, JSON.stringify(savedState));
    } catch (error) {
        // In private mode or when browser storage is disabled, keep the calculator working without blocking the user.
    }
}

function restoreRuneCalculatorState() {
    let savedState;
    try {
        savedState = JSON.parse(localStorage.getItem(runeStorageKey) || 'null');
    } catch (error) {
        savedState = null;
    }
    if (!savedState || typeof savedState !== 'object') return;

    arcaneRuneSymbols.forEach(symbol => {
        const data = savedState.arcane?.[symbol.id];
        if (!data) return;
        const currentSelect = document.getElementById(`rune-current-${symbol.id}`);
        const targetSelect = document.getElementById(`rune-target-${symbol.id}`);
        const progressInput = document.getElementById(`rune-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;

        const currentLevel = Math.min(20, Math.max(1, Number(data.currentLevel) || 1));
        const targetLevel = Math.min(20, Math.max(currentLevel, Number(data.targetLevel) || 20));
        currentSelect.value = String(currentLevel);
        targetSelect.value = String(targetLevel);
        progressInput.value = String(Math.max(0, Number(data.investedProgress) || 0));
        updateRuneCard(symbol.id, false);
    });
    updateRuneGrandTotal();

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const data = savedState.authentic?.[symbol.id];
        if (!data) return;
        const currentSelect = document.getElementById(`authentic-current-${symbol.id}`);
        const targetSelect = document.getElementById(`authentic-target-${symbol.id}`);
        const progressInput = document.getElementById(`authentic-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;

        const currentLevel = Math.min(11, Math.max(1, Number(data.currentLevel) || 1));
        const targetLevel = Math.min(11, Math.max(currentLevel, Number(data.targetLevel) || 11));
        currentSelect.value = String(currentLevel);
        targetSelect.value = String(targetLevel);
        progressInput.value = String(Math.max(0, Number(data.investedProgress) || 0));
        updateAuthenticRuneCard(symbol.id);
    });
    updateAuthenticGrandTotal();
}

function switchRuneCategory(category) {
    const isArcane = category === 'arcane';
    const arcaneButton = document.getElementById('rune-tab-arcane');
    const authenticButton = document.getElementById('rune-tab-authentic');
    const arcanePanel = document.getElementById('rune-panel-arcane');
    const authenticPanel = document.getElementById('rune-panel-authentic');
    if (!arcaneButton || !authenticButton || !arcanePanel || !authenticPanel) return;

    arcaneButton.classList.toggle('active', isArcane);
    authenticButton.classList.toggle('active', !isArcane);
    arcaneButton.setAttribute('aria-selected', String(isArcane));
    authenticButton.setAttribute('aria-selected', String(!isArcane));
    arcanePanel.classList.toggle('active', isArcane);
    authenticPanel.classList.toggle('active', !isArcane);
    arcanePanel.hidden = !isArcane;
    authenticPanel.hidden = isArcane;

    if (isArcane && !runeInitialized) {
        initRuneCalculator();
        runeInitialized = true;
    }
    if (!isArcane) initAuthenticRuneCalculator();
}

/* ========================================== */
/* 5. Transcendence Enhancement Simulator      */
/* ========================================== */
let tr_lv = 30;
let tr_fails = 0;
let tr_bonus = 0.0;
let tr_stat_normal = 0;
let tr_stat_radiant = 0;
let tr_stat_chaos = 0;
let tr_stat_scrolls = 0;
let tr_ev_stones_achieved = 0;
let tr_ev_scrolls_achieved = 0;
let tr_current_level_stones = 0;
let tr_current_fail_scrolls = 0;
let tr_isAnimating = false;
let tr_isMuted = false;

const tr_sfxSuccess = createDeferredAudio('assets/audio/AugmentSuccess.wav');
const tr_sfxFail = createDeferredAudio('assets/audio/AugmentFail.wav');

function tr_getStoneEV(baseRate) {
    let expected = 0;
    let cumulativeFailProb = 1.0;
    let currentBonus = 0;
    let bonusStep = Math.max(5, Math.floor(baseRate * 0.2));

    for (let attempts = 1; attempts <= 40; attempts++) {
        let rate = Math.min(100, baseRate + currentBonus) / 100.0;
        let probSuccess = cumulativeFailProb * rate;
        expected += attempts * probSuccess;
        cumulativeFailProb *= (1 - rate);
        currentBonus = Math.min(50, currentBonus + bonusStep);
        if (cumulativeFailProb < 0.0001) break;
    }
    return expected;
}

function tr_toggleSound() {
    tr_isMuted = !tr_isMuted;
    const soundBtn = document.getElementById('btn-sound-toggle');
    if (tr_isMuted) {
        soundBtn.innerText = "🔇 Sound: Off";
        soundBtn.classList.add('muted');
    } else {
        soundBtn.innerText = "🔊 Sound: On";
        soundBtn.classList.remove('muted');
    }
    if (typeof gtag === 'function') {
        gtag('event', 'toggle_sound', {
            'simulator': 'transcend',
            'sound_status': tr_isMuted ? 'off' : 'on'
        });
    }
}

function tr_playSound(isSuccess) {
    if (tr_isMuted) return;
    if (isSuccess) {
        try { tr_sfxSuccess.currentTime = 0; tr_sfxSuccess.play(); } catch (e) { }
    } else {
        try { tr_sfxFail.currentTime = 0; tr_sfxFail.play(); } catch (e) { }
    }
}

function tr_validateCustomRate(inputElem) {
    document.querySelector(`input[name="${inputElem.dataset.group}"][value="custom"]`).checked = true;
    if (inputElem.value !== "") {
        let val = parseInt(inputElem.value);
        if (val > 100) inputElem.value = 100;
    }
    tr_updateUI();
}

function tr_onBlurCustomRate(inputElem) {
    let val = parseInt(inputElem.value);
    if (isNaN(val) || val < 1 || inputElem.value === "") {
        inputElem.value = 1;
    }
    tr_updateUI();
}

function tr_getSelectedRate(groupName, customInputId) {
    let radios = document.getElementsByName(groupName);
    let val = Array.from(radios).find(r => r.checked).value;
    if (val === 'custom') {
        let customVal = parseInt(document.getElementById(customInputId).value);
        return (isNaN(customVal) || customVal < 1) ? 1 : customVal;
    }
    return parseFloat(val);
}

function tr_forceStateChange() {
    if (tr_isAnimating) return;
    let newLv = parseInt(document.getElementById('input-equip-lv').value);
    if (newLv !== tr_lv) tr_bonus = 0.0;
    tr_lv = newLv;
    tr_fails = parseInt(document.getElementById('input-fail-count').value);
    tr_current_level_stones = 0;
    tr_updateUI();
}

function tr_switchMode(mode) {
    if (tr_isAnimating) return;
    let enhanceRadio = document.querySelector('input[name="sim-mode"][value="enhance"]');
    let scrollRadio = document.querySelector('input[name="sim-mode"][value="scroll"]');
    if (mode === 'enhance') enhanceRadio.checked = true;
    else if (mode === 'scroll') scrollRadio.checked = true;
    tr_updateUI();
}

function tr_updateUI() {
    let modeElem = document.querySelector('input[name="sim-mode"]:checked');
    if (!modeElem) return;
    let mode = modeElem.value;
    let container = document.getElementById('game-ui-container');
    if (!container) return;

    document.getElementById('input-equip-lv').value = tr_lv;
    document.getElementById('input-fail-count').value = tr_fails;
    document.getElementById('ui-lv-curr').innerText = tr_lv;
    document.getElementById('ui-lv-next').innerText = (tr_lv >= 70) ? "MAX" : tr_lv + 2;

    // 🌟 Fix 1: main-screen level overlay
    let uiLvBadge = document.getElementById('tr-ui-lv-badge');
    if (uiLvBadge) {
        uiLvBadge.innerHTML = `<span>Lv.${tr_lv}</span>`;
    }

    let failTextDOM = document.getElementById('ui-fails');
    failTextDOM.innerText = `Fail count ${tr_fails} / 7`;
    failTextDOM.style.color = (tr_fails >= 7) ? "#E42123" : "#888";

    let stoneImg = document.getElementById('ui-stone-img');
    let stoneNameDOM = document.getElementById('ui-stone-name');
    let btnMain = document.getElementById('btn-main-action');

    let baseRate = tr_getSelectedRate('stone-rate', 'custom-stone-rate');
    let bonusStep = Math.max(5, Math.floor(baseRate * 0.2));

    if (mode === 'enhance') {
        document.getElementById('menu-enhance').classList.add('active');
        document.getElementById('menu-scroll').classList.remove('active');
        container.classList.remove('scroll-mode-active');
        document.getElementById('ui-coin-box').style.display = 'flex';

        let totalRate = Math.min(100, baseRate + tr_bonus);
        let stoneName = "Transcendence Stone";
        let imgSrc = "assets/transcend/Item_超越石.png";

        if (tr_lv >= 40 && tr_lv < 50) { stoneName = "Radiant Transcendence Stone"; imgSrc = "assets/transcend/Item_發光超越石.png"; }
        if (tr_lv >= 50 && tr_lv <= 70) { stoneName = "Chaos Transcendence Stone"; imgSrc = "assets/transcend/Item_混沌超越石.png"; }

        stoneNameDOM.innerText = `${stoneName} ${baseRate}%`;
        stoneImg.src = imgSrc;

        document.getElementById('ui-total-rate').innerText = `${totalRate.toFixed(0)}%`;
        document.getElementById('ui-base-rate').innerText = `${baseRate}%`;
        document.getElementById('ui-bonus-rate').innerText = `${tr_bonus.toFixed(0)}%`;
        document.getElementById('ui-add-rate').innerText = `+${bonusStep}%`;

        btnMain.innerText = "Transcend";
        btnMain.disabled = (tr_lv >= 70 || tr_fails >= 7 || tr_isAnimating);

    } else {
        document.getElementById('menu-enhance').classList.remove('active');
        document.getElementById('menu-scroll').classList.add('active');
        container.classList.add('scroll-mode-active');
        document.getElementById('ui-coin-box').style.display = 'none';

        let scrollRate = tr_getSelectedRate('scroll-rate', 'custom-scroll-rate');
        let imgSrc = (scrollRate < 70) ? "assets/transcend/Item_超越失敗扣除卷軸A.png" : "assets/transcend/Item_超越失敗扣除卷軸B.png";

        stoneNameDOM.innerText = `Transcendence Fail Deduction Scroll ${scrollRate}%`;
        stoneImg.src = imgSrc;

        btnMain.innerText = "Apply";
        btnMain.disabled = (tr_fails <= 0 || tr_isAnimating);
    }

    document.getElementById('stat-stone-normal').innerText = tr_stat_normal;
    document.getElementById('stat-stone-radiant').innerText = tr_stat_radiant;
    document.getElementById('stat-stone-chaos').innerText = tr_stat_chaos;
    
    let totalStones = tr_stat_normal + tr_stat_radiant + tr_stat_chaos;
    document.getElementById('stat-stones-total').innerText = totalStones;

    let current_stone_ev = tr_current_level_stones > 0 ? tr_getStoneEV(baseRate) : 0;
    document.getElementById('stat-stones-ev').innerText = (tr_ev_stones_achieved + current_stone_ev).toFixed(2);

    document.getElementById('stat-scrolls-total').innerText = tr_stat_scrolls;
    document.getElementById('stat-scrolls-total-bottom').innerText = tr_stat_scrolls;

    let sRate = tr_getSelectedRate('scroll-rate', 'custom-scroll-rate');
    let current_scroll_ev = (tr_current_fail_scrolls > 0 && sRate > 0) ? (100 / sRate) : 0;
    document.getElementById('stat-scrolls-ev').innerText = (tr_ev_scrolls_achieved + current_scroll_ev).toFixed(2);
}

function tr_execute_action() {
    if (tr_isAnimating) return;
    let mode = document.querySelector('input[name="sim-mode"]:checked').value;
    if (mode === 'enhance') tr_action_transcend();
    else tr_action_scroll();
}

function tr_showModal(type, isSuccess, oldLv, newLv, oldBonus, newBonus, oldFails, newFails) {
    document.getElementById('result-modal').classList.add('active');

    if (type === 'enhance') {
        document.getElementById('modal-box-enhance').style.display = 'flex';
        document.getElementById('modal-box-scroll').style.display = 'none';
        
        document.getElementById('m-enh-old-lv').innerText = oldLv;
        document.getElementById('m-enh-new-lv').innerText = newLv;

        // 🌟 Fix 2: level overlay on the transcendence-success popup
        let mLvBadge = document.getElementById('tr-m-lv-badge');
        if (mLvBadge) {
            mLvBadge.innerHTML = `<span>Lv.${newLv}</span>`;
        }

        let header = document.getElementById('m-enh-title');
        let failContainer = document.getElementById('m-enh-fail-text-container');
        let statusTitle = document.getElementById('m-enh-status-title');
        let bonusSection = document.getElementById('m-enh-bonus-section');

        if (isSuccess) {
            header.innerText = "Transcendence Success";
            failContainer.innerHTML = `Fail count <span id="m-enh-fail-count">${oldFails} / 7</span><span id="m-enh-fail-change" class="m-fail-change"></span>`;
            failContainer.style.color = "#777";
            failContainer.style.fontWeight = "normal";
            statusTitle.innerText = "Transcendence succeeded.";
            bonusSection.style.display = 'block';
            document.getElementById('m-enh-status-sub').innerText = "Bonus transcendence success rate reset";
            document.getElementById('m-enh-bonus-rate').innerText = "0%";
            document.getElementById('m-enh-bonus-rate').style.color = "#f3724c";
            document.getElementById('m-enh-bonus-hint').innerText = "";
        } else {
            header.innerText = "Transcendence Failed";
            if (oldFails === 6 && newFails >= 7) {
                failContainer.innerHTML = `Maximum transcendence attempts reached.`;
                failContainer.style.color = "#E42123";
                failContainer.style.fontWeight = "bold";
            } else {
                failContainer.innerHTML = `Fail count <span id="m-enh-fail-count">${oldFails} / 7</span><span id="m-enh-fail-change" class="m-fail-change">(+1)</span>`;
                failContainer.style.color = "#777";
                failContainer.style.fontWeight = "normal";
            }
            statusTitle.innerText = "Transcendence failed.";
            if (newBonus === 0 || oldBonus === newBonus) {
                bonusSection.style.display = 'none';
            } else {
                bonusSection.style.display = 'block';
                document.getElementById('m-enh-status-sub').innerText = "Bonus transcendence success rate gained";
                document.getElementById('m-enh-bonus-rate').innerText = `Bonus rate ${oldBonus.toFixed(0)}% > ${newBonus.toFixed(0)}%`;
                document.getElementById('m-enh-bonus-rate').style.color = "#f3724c";
                document.getElementById('m-enh-bonus-hint').innerText = "Bonus rate can accumulate up to 50%.";
            }
        }
    } else {
        document.getElementById('modal-box-enhance').style.display = 'none';
        document.getElementById('modal-box-scroll').style.display = 'flex';
        
        // 🌟 Fix 3: level overlay on the scroll popup
        let mScrLvBadge = document.getElementById('tr-m-scr-lv-badge');
        if (mScrLvBadge) {
            mScrLvBadge.innerHTML = `<span>Lv.${oldLv}</span>`;
        }

        let topText = document.getElementById('m-scr-top-text');
        let resultBox = document.getElementById('m-scr-result-box');

        if (isSuccess) {
            topText.innerText = "This equipment's transcendence fail count has been reduced by 1.";
            resultBox.innerText = "Fail count deduction succeeded!";
            resultBox.className = "m-scr-grey-box m-scr-text-orange";
        } else {
            topText.innerText = "This equipment's transcendence fail count was not reduced.";
            resultBox.innerText = "Fail count deduction failed";
            resultBox.className = "m-scr-grey-box m-scr-text-grey";
        }
    }
}

function tr_closeModal() {
    document.getElementById('result-modal').classList.remove('active');
    tr_isAnimating = false;
    tr_updateUI();
}

function tr_action_transcend() {
    if (tr_isAnimating || tr_lv >= 70 || tr_fails >= 7) return;

    tr_isAnimating = true;
    tr_current_level_stones++;
    if (tr_lv < 40) tr_stat_normal++;
    else if (tr_lv < 50) tr_stat_radiant++;
    else tr_stat_chaos++;

    tr_updateUI();

    let baseRate = tr_getSelectedRate('stone-rate', 'custom-stone-rate');
    let totalRate = Math.min(100, baseRate + tr_bonus);
    let roll = Math.random() * 100;
    let isSuccess = roll < totalRate;

    let oldLv = tr_lv;
    let oldBonus = tr_bonus;
    let oldFails = tr_fails;

    tr_playSound(isSuccess);
    document.getElementById('ui-lightning').classList.add('active');

    setTimeout(() => {
        document.getElementById('ui-lightning').classList.remove('active');

        if (isSuccess) {
            tr_lv += 2;
            tr_bonus = 0.0;
            tr_ev_stones_achieved += tr_getStoneEV(baseRate);
            tr_current_level_stones = 0;
        } else {
            tr_fails++;
            let bonusStep = Math.max(5, Math.floor(baseRate * 0.2));
            tr_bonus = Math.min(50, tr_bonus + bonusStep);
        }
        tr_showModal('enhance', isSuccess, oldLv, tr_lv, oldBonus, tr_bonus, oldFails, tr_fails);
    }, 200);
}

function tr_action_scroll() {
    if (tr_isAnimating || tr_fails <= 0) return;

    tr_isAnimating = true;
    tr_stat_scrolls++;
    tr_current_fail_scrolls++;
    tr_updateUI();

    let scrollRate = tr_getSelectedRate('scroll-rate', 'custom-scroll-rate');
    let roll = Math.random() * 100;
    let isSuccess = roll < scrollRate;

    let oldLv = tr_lv;
    let oldFails = tr_fails;
    tr_playSound(isSuccess);

    setTimeout(() => {
        if (isSuccess) {
            tr_fails--;
            tr_ev_scrolls_achieved += (100 / scrollRate);
            tr_current_fail_scrolls = 0;
        }
        tr_showModal('scroll', isSuccess, oldLv, oldLv, 0, 0, oldFails, tr_fails);
    }, 200);
}

function tr_action_reset() {
    if (tr_isAnimating) return;
    tr_lv = 30;
    tr_fails = 0;
    tr_bonus = 0.0;
    tr_stat_normal = 0;
    tr_stat_radiant = 0;
    tr_stat_chaos = 0;
    tr_stat_scrolls = 0;
    tr_ev_stones_achieved = 0;
    tr_ev_scrolls_achieved = 0;
    tr_current_level_stones = 0;
    tr_current_fail_scrolls = 0;
    
    document.querySelector('input[name="sim-mode"][value="enhance"]').checked = true;
    tr_updateUI();
}

/* ========================================== */
/* 5. HEXA Stat Simulator (Visual Simulator)     */
/* ========================================== */
function getHexaProb(level) {
    if (level <= 2) return 0.35;
    if (level <= 5) return 0.20;
    if (level == 6) return 0.20;
    if (level == 7) return 0.15;
    if (level == 8) return 0.10;
    if (level == 9) return 0.05;
    return 0.0;
}

function getHexaCost(level) {
    if (level <= 2) return 10;
    if (level <= 5) return 20;
    if (level == 6) return 30;
    if (level == 7) return 30;
    if (level == 8) return 30;
    if (level == 9) return 50;
    return 50;
}

let vA = 0;
let vB = 0;
let vC = 0;
let vClicks = 0;
let totalFragmentsUsed = 0;
let isMuted = false;
let resetCountTracker = 0;
const enhanceSound = createDeferredAudio('assets/audio/HexaCoreEnforcement.mp3');

function initVisualBars() {
    ['a', 'b', 'c'].forEach(type => {
        const container = document.getElementById('vbar-' + type);
        if (!container) return;
        container.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            let segment = document.createElement('div');
            segment.className = 'v-segment';
            container.appendChild(segment);
        }
    });
    updateVisualUI();
}

function formatProb(p) {
    let pct = p * 100;
    return Number.isInteger(pct) ? pct + '%' : pct.toFixed(1) + '%';
}

function updateVisualUI() {
    let levels = { 'a': vA, 'b': vB, 'c': vC };

    ['a', 'b', 'c'].forEach(type => {
        const container = document.getElementById('vbar-' + type);
        if (!container) return;
        const segments = container.children;
        const activeClass = (type === 'a') ? 'active-main' : 'active-sub';

        for (let i = 0; i < 10; i++) {
            if (i < levels[type]) {
                segments[i].classList.add(activeClass);
            } else {
                segments[i].classList.remove(activeClass);
            }
        }
    });

    let probA = getHexaProb(vA);
    let probB = 0;
    let probC = 0;

    if (vA === 10) probA = 0;

    let remProb = 1.0 - probA;
    if (vB === 10 && vC === 10) {
        probB = 0;
        probC = 0;
    } else if (vB === 10) {
        probB = 0;
        probC = remProb;
    } else if (vC === 10) {
        probC = 0;
        probB = remProb;
    } else {
        probB = remProb / 2;
        probC = remProb / 2;
    }

    document.getElementById('vprob-a').innerText = 'Enhance rate: ' + (vA < 10 ? formatProb(probA) : 'MAX');
    document.getElementById('vprob-b').innerText = 'Enhance rate: ' + (vB < 10 ? formatProb(probB) : 'MAX');
    document.getElementById('vprob-c').innerText = 'Enhance rate: ' + (vC < 10 ? formatProb(probC) : 'MAX');

    document.getElementById('v-clicks').innerText = vClicks;

    let resetBtn = document.getElementById('btn-reset-v');
    if (vClicks >= 10) {
        resetBtn.classList.add('highlight');
        resetBtn.disabled = false;
        resetBtn.style.opacity = '1';
        resetBtn.style.cursor = 'pointer';
    } else {
        resetBtn.classList.remove('highlight');
        resetBtn.disabled = true;
        resetBtn.style.opacity = '0.5';
        resetBtn.style.cursor = 'not-allowed';
    }

    let enhance10xBtn = document.getElementById('btn-enhance-10x');
    let enhance1Btn = document.getElementById('btn-enhance-1');
    
    if (vClicks >= 20) {
        enhance10xBtn.style.opacity = '0.5';
        enhance10xBtn.style.cursor = 'not-allowed';
        enhance1Btn.style.opacity = '0.5';
        enhance1Btn.style.cursor = 'not-allowed';
    } else {
        enhance10xBtn.style.opacity = '1';
        enhance10xBtn.style.cursor = 'pointer';
        enhance1Btn.style.opacity = '1';
        enhance1Btn.style.cursor = 'pointer';
    }
}

function toggleMute() {
    isMuted = !isMuted;
    const muteBtn = document.getElementById('btn-mute-v');
    if (isMuted) {
        muteBtn.innerText = '🔇 Sound: Off';
        muteBtn.classList.add('muted-active');
    } else {
        muteBtn.innerText = '🔊 Sound: On';
        muteBtn.classList.remove('muted-active');
    }
    if (typeof gtag === 'function') {
        gtag('event', 'toggle_sound', {
            'simulator': 'hexa-visual',
            'sound_status': isMuted ? 'off' : 'on'
        });
    }
}

function clickVisualEnhance() {
    if (vClicks >= 20) return;

    if (!isMuted) {
        enhanceSound.currentTime = 0;
        enhanceSound.play().catch(error => { console.log("Sound playback failed:", error); });
    }

    let cost = getHexaCost(vA);
    totalFragmentsUsed += cost;
    document.getElementById('v-fragments').innerText = totalFragmentsUsed;

    let probA = getHexaProb(vA);

    if (vA < 10 && Math.random() < probA) {
        vA++;
    } else {
        if (vB < 10 && vC < 10) {
            if (Math.random() < 0.5) vB++; else vC++;
        } else if (vB < 10) {
            vB++;
        } else if (vC < 10) {
            vC++;
        }
    }
    vClicks++;
    updateVisualUI();
}

function clickVisualEnhance10x() {
    if (vClicks >= 20) return;
    let rolls = Math.min(10, 20 - vClicks);

    if (!isMuted) {
        enhanceSound.currentTime = 0;
        enhanceSound.play().catch(error => { console.log("Sound playback failed:", error); });
    }

    for (let i = 0; i < rolls; i++) {
        let cost = getHexaCost(vA);
        totalFragmentsUsed += cost;
        let probA = getHexaProb(vA);

        if (vA < 10 && Math.random() < probA) {
            vA++;
        } else {
            if (vB < 10 && vC < 10) {
                if (Math.random() < 0.5) vB++; else vC++;
            } else if (vB < 10) {
                vB++;
            } else if (vC < 10) {
                vC++;
            }
        }
        vClicks++;
    }

    document.getElementById('v-fragments').innerText = totalFragmentsUsed;
    updateVisualUI();
}

function resetVisual() {
    if (vClicks < 10) {
        alert("⚠️ Per the real in-game rules, you must enhance a full 10 times before you can reset!");
        return;
    }
    resetCountTracker++;
    document.getElementById('v-reset-count').innerText = resetCountTracker;
    
    vA = 0;
    vB = 0;
    vC = 0;
    vClicks = 0;
    
    updateVisualUI();
}

function resetFragments() {
    totalFragmentsUsed = 0;
    resetCountTracker = 0;
    document.getElementById('v-fragments').innerText = totalFragmentsUsed;
    document.getElementById('v-reset-count').innerText = resetCountTracker;
}

/* ========================================== */
/* 6. HEXA Quick Decision Table                */
/* ========================================== */
let currentSort = { col: 'winRate', asc: false };

function generateLazyTable() {
    const trialsOccur = 100000;
    let occurrences = {};

    for (let i = 0; i < trialsOccur; i++) {
        let a = 0, b = 0, c = 0;
        for (let r = 0; r < 10; r++) {
            if (Math.random() < getHexaProb(a) && a < 10) {
                a++;
            } else {
                if (Math.random() < 0.5) { 
                    if (b < 10) b++; else c++; 
                } else { 
                    if (c < 10) c++; else b++; 
                }
            }
        }
        let maxSub = Math.max(b, c);
        let minSub = Math.min(b, c);
        let key = `${a}_${maxSub}_${minSub}`;
        occurrences[key] = (occurrences[key] || 0) + 1;
    }

    let results = [];
    const trialsWin = 15000;

    for (let key in occurrences) {
        let occProb = (occurrences[key] / trialsOccur) * 100;
        if (occProb > 0.05) {
            let parts = key.split('_');
            let startA = parseInt(parts[0]);
            let startB = parseInt(parts[1]);
            let startC = parseInt(parts[2]);
            let success = 0;
            
            for (let i = 0; i < trialsWin; i++) {
                let a = startA, b = startB, c = startC;
                for (let r = 0; r < 10; r++) {
                    if (Math.random() < getHexaProb(a) && a < 10) {
                        a++;
                    } else {
                        if (Math.random() < 0.5) { 
                            if (b < 10) b++; else c++; 
                        } else { 
                            if (c < 10) c++; else b++; 
                        }
                    }
                }
                if (a >= 8 || b === 10 || c === 10) success++;
            }
            let winRate = (success / trialsWin) * 100;
            if (winRate > 5.0) {
                results.push({ 
                    a: startA, 
                    maxSub: startB, 
                    minSub: startC, 
                    winRate: winRate, 
                    occProb: occProb 
                });
            }
        }
    }

    results.sort((x, y) => {
        let diff = x[currentSort.col] - y[currentSort.col];
        return currentSort.asc ? diff : -diff;
    });

    renderTable(results);
}

let cleanupLazyTableRules = () => {};
function renderTable(results) {
    let arrow = currentSort.asc ? " ▲" : " ▼";
    let html = `
        <table class="lazy-table site-data-table site-table-hover site-table-rules site-table-framed">
            <thead>
                <tr>
                    <th onclick="sortTable('a')" style="cursor:pointer;">Main Stat${currentSort.col === 'a' ? arrow : ''}</th>
                    <th>Higher Sub</th>
                    <th>Lower Sub</th>
                    <th onclick="sortTable('occProb')" style="cursor:pointer;">Occurrence Rate${currentSort.col === 'occProb' ? arrow : ''}</th>
                    <th onclick="sortTable('winRate')" style="cursor:pointer;">Completion Rate${currentSort.col === 'winRate' ? arrow : ''}</th>
                    <th>Suggested Decision</th>
                </tr>
            </thead>
            <tbody>
    `;

    results.forEach(r => {
        let tagHtml = "";
        if (r.winRate > 50) {
            tagHtml = `<span class="tag tag-green">Excellent<span class="desktop-space"> </span><br class="mobile-br">(Keep)</span>`;
        } else if (r.winRate > 35) {
            tagHtml = `<span class="tag tag-green">Average<span class="desktop-space"> </span><br class="mobile-br">(Keep)</span>`;
        } else if (r.winRate > 15) {
            tagHtml = `<span class="tag tag-yellow">Weak<span class="desktop-space"> </span><br class="mobile-br">(Reset recommended)</span>`;
        } else {
            tagHtml = `<span class="tag tag-red">Unreachable<span class="desktop-space"> </span><br class="mobile-br">(Reset immediately)</span>`;
        }

        html += `<tr>
            <td><strong>${r.a}</strong></td>
            <td>${r.maxSub}</td>
            <td>${r.minSub}</td>
            <td style="color:#7f8c8d;">${r.occProb.toFixed(2)}%</td>
            <td><strong>${r.winRate.toFixed(1)}%</strong></td>
            <td>${tagHtml}</td>
        </tr>`;
    });
    
    html += `</tbody></table>`;
    cleanupLazyTableRules();
    const wrapper = document.getElementById('lazy-table-wrapper');
    wrapper.innerHTML = html;
    cleanupLazyTableRules = window.GMSMToolShell?.tableRules(wrapper) || (() => {});
}

function sortTable(col) {
    if (currentSort.col === col) {
        currentSort.asc = !currentSort.asc;
    } else {
        currentSort.col = col;
        currentSort.asc = false;
    }
    generateLazyTable();
}

/* ========================================== */
/* 7. HEXA Reset Decision Logic (Reset Decision Sim) */
/* ========================================== */
function checkHexaReset() {
    let a = parseInt(document.getElementById('reset-a').value) || 0;
    let b = parseInt(document.getElementById('reset-b').value) || 0;
    let c = parseInt(document.getElementById('reset-c').value) || 0;
    let rolls = parseInt(document.getElementById('reset-rolls').value) || 0;
    let targetA = parseInt(document.getElementById('reset-target-a').value) || 0;
    let targetSub1 = parseInt(document.getElementById('reset-target-sub').value) || 0;
    let targetSub2 = document.getElementById('reset-target-sub2') ? parseInt(document.getElementById('reset-target-sub2').value) || 0 : 0;

    let useMillionReset = document.getElementById('sim-million-reset') ? document.getElementById('sim-million-reset').checked : false;
    
    // 🌟 New: read whether the player chose "OR" or "AND"
    let conditionRule = document.querySelector('input[name="reset-condition"]:checked');
    let isAndMode = conditionRule ? (conditionRule.value === 'and') : false;

    let mainPanel = document.getElementById('res-main-panel');
    let detailPanel = document.getElementById('res-detail-panel');
    let mainBox = document.getElementById('result-hexa-reset-main');
    let detailBox = document.getElementById('result-hexa-reset-details');

    if (a + b + c + rolls !== 20) {
        mainPanel.style.display = 'block'; detailPanel.style.display = 'none';
        mainBox.innerHTML = `<div class="error-msg" style="text-align: center;"><div style="color: #FF3B30; font-weight: bold;">⚠️ Error</div>Current level total + remaining attempts must equal 20!</div>`;
        detailBox.innerHTML = ""; return;
    }

    if (targetA === 0 && targetSub1 === 0 && targetSub2 === 0) {
        mainPanel.style.display = 'block'; detailPanel.style.display = 'none';
        mainBox.innerHTML = `<div class="error-msg" style="text-align: center;"><div style="color: #FF3B30; font-weight: bold;">⚠️ Error</div>Please set at least one target stat!</div>`;
        detailBox.innerHTML = ""; return;
    }
    
    // ==========================================
    // 🌟 Dual-mode dynamic sanity check
    // ==========================================
    let currMaxStart = Math.max(b, c);
    let currMinStart = Math.min(b, c);
    
    let reqA = targetA > 0 ? Math.max(0, targetA - a) : 0;
    let reqS1 = targetSub1 > 0 ? Math.max(0, targetSub1 - currMaxStart) : 0;
    let reqS2 = targetSub2 > 0 ? Math.max(0, targetSub2 - currMinStart) : 0;

    let impossible = false;
    let reqMsg = "";

    if (isAndMode) {
        // AND mode: if all gaps combined exceed the remaining attempts, it's absolutely impossible
        let totalReq = reqA + reqS1 + reqS2;
        if (totalReq > rolls) {
            impossible = true;
            reqMsg = `You chose "reach all targets": a total of <strong>${totalReq}</strong> more level(s) is needed, but only <strong>${rolls}</strong> attempt(s) remain.`;
        }
    } else {
        // OR mode: only impossible if even the easiest target exceeds the remaining attempts
        let arrReq = [];
        if (targetA > 0) arrReq.push(reqA);
        if (targetSub1 > 0) arrReq.push(reqS1);
        if (targetSub2 > 0) arrReq.push(reqS2);
        let minReq = Math.min(...arrReq);
        if (minReq > rolls) {
            impossible = true;
            reqMsg = `You chose "reach any target": the easiest target still needs <strong>${minReq}</strong> more level(s), but only <strong>${rolls}</strong> attempt(s) remain.`;
        }
    }

    if (impossible) {
        mainPanel.style.display = 'block'; detailPanel.style.display = 'none';
        mainBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ Mathematically impossible</div>
                <div style="display: inline-block; text-align: left;">${reqMsg}<br>This is physically impossible; resetting immediately is recommended.</div>
            </div>`;
        detailBox.innerHTML = "";
        return;
    }

    const trials = useMillionReset ? 1000000 : 30000;
    let gradSuccess = 0;
    let baseSuccess = 0;

    let countA = new Array(11).fill(0);
    let countB = new Array(11).fill(0);
    let countC = new Array(11).fill(0);

    // 🌟 1. Simulate the "current state"
    for (let i = 0; i < trials; i++) {
        let simA = a, simB = b, simC = c;
        for (let roll = 0; roll < rolls; roll++) {
            if (Math.random() < getHexaProb(simA) && simA < 10) simA++;
            else { if (Math.random() < 0.5) { if (simB < 10) simB++; else simC++; } else { if (simC < 10) simC++; else simB++; } }
        }

        let maxSub = Math.max(simB, simC);
        let minSub = Math.min(simB, simC);
        
        let passA = targetA > 0 ? (simA >= targetA) : false;
        let passS1 = targetSub1 > 0 ? (maxSub >= targetSub1) : false;
        let passS2 = targetSub2 > 0 ? (minSub >= targetSub2) : false;
        
        let isSuccess = false;
        if (isAndMode) {
            isSuccess = true; // Assume success; if any requirement is unmet, flip to failure
            if (targetA > 0 && !passA) isSuccess = false;
            if (targetSub1 > 0 && !passS1) isSuccess = false;
            if (targetSub2 > 0 && !passS2) isSuccess = false;
        } else {
            isSuccess = passA || passS1 || passS2;
        }
        
        if (isSuccess) gradSuccess++;

        countA[simA]++; countB[simB]++; countC[simC]++;
    }

    // 🌟 2. Simulate a "brand-new core (0,0,0)"
    for (let i = 0; i < trials; i++) {
        let simA = 0, simB = 0, simC = 0;
        for (let roll = 0; roll < 20; roll++) {
            if (Math.random() < getHexaProb(simA) && simA < 10) simA++;
            else { if (Math.random() < 0.5) { if (simB < 10) simB++; else simC++; } else { if (simC < 10) simC++; else simB++; } }
        }
        
        let maxSub = Math.max(simB, simC);
        let minSub = Math.min(simB, simC);
        
        let passA = targetA > 0 ? (simA >= targetA) : false;
        let passS1 = targetSub1 > 0 ? (maxSub >= targetSub1) : false;
        let passS2 = targetSub2 > 0 ? (minSub >= targetSub2) : false;
        
        let isSuccess = false;
        if (isAndMode) {
            isSuccess = true;
            if (targetA > 0 && !passA) isSuccess = false;
            if (targetSub1 > 0 && !passS1) isSuccess = false;
            if (targetSub2 > 0 && !passS2) isSuccess = false;
        } else {
            isSuccess = passA || passS1 || passS2;
        }
        
        if (isSuccess) baseSuccess++;
    }

    function formatProb(p) {
        if (p === 0) return "0.00%";
        if (p < 0.01) return p.toFixed(4) + "%";
        return p.toFixed(2) + "%";
    }

    let winRate = (gradSuccess / trials) * 100;
    let baseWinRate = (baseSuccess / trials) * 100;
    let suggestion = "";

    if (winRate === 0) {
        suggestion = "Unreachable (0% chance) — reset immediately.";
    } else if (winRate >= baseWinRate * 3) {
        suggestion = `Incredibly lucky! (Current win rate ${formatProb(winRate)} > fresh core ${formatProb(baseWinRate)} — go for it!)`;
    } else if (winRate >= baseWinRate) {
        suggestion = `Looking good! (Current win rate ${formatProb(winRate)} > fresh core ${formatProb(baseWinRate)} — keep going)`;
    } else if (winRate >= baseWinRate * 0.5) {
        suggestion = `Somewhat weak (current win rate ${formatProb(winRate)} < fresh core ${formatProb(baseWinRate)} — reset recommended)`;
    } else {
        suggestion = `Very poor (odds are far below starting over — reset immediately)`;
    }

    mainPanel.style.display = 'block';
    detailPanel.style.display = 'block';

    let conditionText = isAndMode ? "(reach all targets)" : "(reach any target)";

    mainBox.innerHTML = `
        <div style="font-size: 18px; font-weight: 800; color: var(--text-main, #333); margin-bottom: 8px;">Estimated completion win rate <span style="font-size: 14px; font-weight: normal; color: #888;">${conditionText}</span>: ${formatProb(winRate)}</div>
        <div style="font-size: 15px; color: ${winRate >= baseWinRate ? '#34C759' : '#FF3B30'}; font-weight: 600;">${suggestion}</div>
    `;

    let htmlA = `<div style="flex: 1; min-width: 150px; color: var(--text-main, #333);"><div style="color:#007AFF; font-weight:bold; border-bottom: 1px solid var(--glass-border, #eee); padding-bottom: 5px; margin-bottom: 8px;">[Main Stat (A)]</div>`;
    for (let i = Math.max(0, a); i <= 10; i++) { htmlA += `<div style="margin-bottom: 4px;">• Lv.${i}: ${((countA[i] / trials) * 100).toFixed(3)}%</div>`; }
    htmlA += `</div>`;

    let htmlB = `<div style="flex: 1; min-width: 150px; color: var(--text-main, #333);"><div style="color:#FF3B30; font-weight:bold; border-bottom: 1px solid var(--glass-border, #eee); padding-bottom: 5px; margin-bottom: 8px;">[Sub Stat (B)]</div>`;
    for (let i = Math.max(0, b); i <= 10; i++) { htmlB += `<div style="margin-bottom: 4px;">• Lv.${i}: ${((countB[i] / trials) * 100).toFixed(3)}%</div>`; }
    htmlB += `</div>`;

    let htmlC = `<div style="flex: 1; min-width: 150px; color: var(--text-main, #333);"><div style="color:#FF9500; font-weight:bold; border-bottom: 1px solid var(--glass-border, #eee); padding-bottom: 5px; margin-bottom: 8px;">[Sub Stat (C)]</div>`;
    for (let i = Math.max(0, c); i <= 10; i++) { htmlC += `<div style="margin-bottom: 4px;">• Lv.${i}: ${((countC[i] / trials) * 100).toFixed(3)}%</div>`; }
    htmlC += `</div>`;

    detailBox.innerHTML = `
        <div style="width:100%; text-align: left; font-size: 14px; color: var(--text-main, #333);">
            <strong style="display:block; margin-bottom: 6px; font-size: 15px;">Probability distribution of possible outcomes after all attempts:</strong>
            <span style="font-size: 13px; color: var(--text-muted, #888); display: block; margin-bottom: 15px;">(A fresh core reaches the target about ${formatProb(baseWinRate)} of the time)</span>
            <div style="display: flex; flex-wrap: wrap; gap: 20px; margin-top: 10px;">
                ${htmlA}${htmlB}${htmlC}
            </div>
        </div>
    `;
}

/* ========================================== */
/* 8. HEXA Target Stat Simulation Logic (Target Goal Sim) */
/* ========================================== */
function runHexaSimulation() {
    let valA = document.getElementById('sim-a').value;
    let valB = document.getElementById('sim-b').value;
    let valC = document.getElementById('sim-c').value;
    let valRolls = document.getElementById('sim-rolls').value;

    let sA = valA === "" ? 0 : parseInt(valA);
    let sB = valB === "" ? 0 : parseInt(valB);
    let sC = valC === "" ? 0 : parseInt(valC);
    let rolls = valRolls === "" ? 20 : parseInt(valRolls);

    let valTa = document.getElementById('target-a').value;
    let valTsub1 = document.getElementById('target-sub').value;
    let valTsub2 = document.getElementById('target-sub2') ? document.getElementById('target-sub2').value : "";

    let tA = valTa === "" ? 0 : parseInt(valTa);
    let tSub1 = valTsub1 === "" ? 0 : parseInt(valTsub1);
    let tSub2 = valTsub2 === "" ? 0 : parseInt(valTsub2);

    let useStopLoss = document.getElementById('sim-stoploss').checked;
    let useMillion = document.getElementById('sim-million') ? document.getElementById('sim-million').checked : false;
    let resBox = document.getElementById('result-hexa-sim');

    if (sA + sB + sC + rolls !== 20) {
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ Error</div>
                <div style="display: inline-block; text-align: left;">Current level total (${sA + sB + sC}) + remaining attempts (${rolls}) must equal 20!<br>Please double-check the numbers you entered.</div>
            </div>`;
        return;
    }

    if (tA === 0 && tSub1 === 0 && tSub2 === 0) {
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ Error</div>
                <div>Please set at least one target stat level (>0) to run the simulation!</div>
            </div>`;
        return;
    }

    let currMaxStart = Math.max(sB, sC);
    let currMinStart = Math.min(sB, sC);
    
    let reqA = tA > 0 ? Math.max(0, tA - sA) : Infinity;
    let reqS1 = tSub1 > 0 ? Math.max(0, tSub1 - currMaxStart) : Infinity;
    let reqS2 = tSub2 > 0 ? Math.max(0, tSub2 - currMinStart) : Infinity;

    let minReq = Math.min(reqA, reqS1, reqS2);

    if (minReq > rolls) {
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ Mathematically impossible</div>
                <div style="display: inline-block; text-align: left;">
                    Even the easiest of your targets still needs <strong>${minReq}</strong> more level(s),<br>
                    but only <strong>${rolls}</strong> attempt(s) remain — this is physically impossible!<br>
                    Please lower your targets or re-check the starting state.
                </div>
            </div>`;
        return; 
    }

    const trials = useMillion ? 1000000 : 100000;
    
    let cHitA = 0;
    let cHitSub1 = 0;
    let cHitSub2 = 0;
    let cHitAny = 0;   
    let cHitAll = 0;   

    // Original: only counts the fragments spent on the core that succeeded
    let totalFragFirst = 0; 
    let totalFragAll = 0;   

    // 🌟 New: counts the total fragments spent on all failed attempts (true cumulative expected cost)
    let globalFragFirst = 0;
    let globalFragAll = 0;

    let hasA = tA > 0;
    let hasS1 = tSub1 > 0;
    let hasS2 = tSub2 > 0;
    let targetCount = (hasA ? 1 : 0) + (hasS1 ? 1 : 0) + (hasS2 ? 1 : 0);

    for (let i = 0; i < trials; i++) {
        let a = sA, b = sB, c = sC;
        let attFrag = 0;
        let hitFirstFrag = -1;

        let startHitAny = (hasA && sA >= tA) || (hasS1 && Math.max(sB, sC) >= tSub1) || (hasS2 && Math.min(sB, sC) >= tSub2);
        let startHitAll = (hasA ? sA >= tA : true) && (hasS1 ? Math.max(sB, sC) >= tSub1 : true) && (hasS2 ? Math.min(sB, sC) >= tSub2 : true);

        if (startHitAny) hitFirstFrag = 0;

        for (let r = 0; r < rolls; r++) {
            if (startHitAll) break; 

            let currMax = Math.max(b, c);
            let currMin = Math.min(b, c);

            let passA = hasA ? (a >= tA) : true;
            let passS1 = hasS1 ? (currMax >= tSub1) : true;
            let passS2 = hasS2 ? (currMin >= tSub2) : true;

            if (passA && passS1 && passS2) {
                break;
            }

            if (useStopLoss) {
                let remaining = rolls - r;
                let posA = (hasA && !passA) ? (a + remaining >= tA) : false;
                let posS1 = (hasS1 && !passS1) ? (currMax + remaining >= tSub1) : false;
                let posS2 = (hasS2 && !passS2) ? (currMin + remaining >= tSub2) : false;

                let currentTotalRolls = sA + sB + sC + r;
                if (currentTotalRolls === 10) {
                    if (tA === 10 && a < 5) posA = false;
                    if (tA === 9 && a < 4) posA = false;
                }

                if (!posA && !posS1 && !posS2) {
                    break;
                }
            }

            attFrag += getHexaCost(a);
            
            if (Math.random() < getHexaProb(a) && a < 10) {
                a++;
            } else {
                if (Math.random() < 0.5) {
                    if (b < 10) b++; else c++;
                } else {
                    if (c < 10) c++; else b++;
                }
            }

            if (hitFirstFrag === -1) {
                let nMax = Math.max(b, c);
                let nMin = Math.min(b, c);
                if ((hasA && a >= tA) || (hasS1 && nMax >= tSub1) || (hasS2 && nMin >= tSub2)) {
                    hitFirstFrag = attFrag;
                }
            }
        }

        let finalMax = Math.max(b, c);
        let finalMin = Math.min(b, c);

        let finalPassA = hasA && (a >= tA);
        let finalPassS1 = hasS1 && (finalMax >= tSub1);
        let finalPassS2 = hasS2 && (finalMin >= tSub2);

        let hitAny = finalPassA || finalPassS1 || finalPassS2;
        let hitAll = (hasA ? finalPassA : true) && (hasS1 ? finalPassS1 : true) && (hasS2 ? finalPassS2 : true);

        if (finalPassA) cHitA++;
        if (finalPassS1) cHitSub1++;
        if (finalPassS2) cHitSub2++;

        // 🌟 Cost of the "stop at any target" strategy
        if (hitAny) {
            cHitAny++;
            if (hitFirstFrag === -1) hitFirstFrag = attFrag; 
            totalFragFirst += hitFirstFrag;
            globalFragFirst += hitFirstFrag; // On success, this universe spends the fragments used at the moment of success
        } else {
            globalFragFirst += attFrag; // On failure, all fragments burned in this universe are added in
        }
        
        // 🌟 Cost of the "pursue all targets" strategy
        if (hitAll) {
            cHitAll++;
            totalFragAll += attFrag;
        }
        globalFragAll += attFrag; // Win or lose, the all-in strategy spends everything to the very end
    }

    function formatProb(count) {
        let p = (count / trials) * 100;
        if (p === 0) return "0.00 %";
        if (p < 0.01) return p.toFixed(4) + " %";
        return p.toFixed(2) + " %";
    }

    let htmlOutput = `<div style="font-size: 18px; font-weight: 800; color: var(--text-main, #333); margin-bottom: 8px;">[ Results of ${trials.toLocaleString()} Simulations ]</div>`;

    if (useStopLoss) {
        htmlOutput += `<div style="color:var(--text-muted, #888); font-size: 13px; margin-bottom: 15px;">`;
        htmlOutput += `(Smart stop-loss applied: gives up early to save fragments only when ALL configured targets are hopeless)`;
        htmlOutput += `</div>`;
    } else {
        htmlOutput += `<div style="margin-bottom: 15px;"></div>`;
    }

    htmlOutput += `<div style="text-align: left; line-height: 1.8; color: var(--text-main, #333); font-size: 15px;">`;

    if (hasA) htmlOutput += `• Chance of reaching [Main Stat Lv.${tA}]: <strong style="color:#007AFF; font-size: 16px;">${formatProb(cHitA)}</strong><br>`;
    if (hasS1) htmlOutput += `• Chance of reaching [Higher Sub Lv.${tSub1}]: <strong style="color:#FF3B30; font-size: 16px;">${formatProb(cHitSub1)}</strong><br>`;
    if (hasS2) htmlOutput += `• Chance of reaching [Lower Sub Lv.${tSub2}]: <strong style="color:#FF9500; font-size: 16px;">${formatProb(cHitSub2)}</strong><br>`;

    if (targetCount > 1) {
        htmlOutput += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed #ccc;">`;
        htmlOutput += `• Chance of reaching <strong>[Any Target]</strong>: <strong style="color:#34C759; font-size: 16px;">${formatProb(cHitAny)}</strong><br>`;
        htmlOutput += `• Chance of reaching <strong>[All Targets]</strong> simultaneously: <strong style="color:#AF52DE; font-size: 18px;">${formatProb(cHitAll)}</strong>`;
        htmlOutput += `</div>`;
    }
    htmlOutput += `</div>`;
    htmlOutput += `<div style="width: 100%; height: 1px; background-color: var(--glass-border, #eee); margin: 20px 0;"></div>`;

    // 🌟 Output the true expected cost and the per-core build cost
    if (cHitAny > 0) {
        let winCostFirst = Math.round(totalFragFirst / cHitAny);
        let trueCostFirst = Math.round(globalFragFirst / cHitAny);
        
        // The outer wrapper already sets var(--text-main, #333); inner text inherits automatically as long as no color is hard-coded!
        htmlOutput += `<div style="color: var(--text-main, #333); font-size: 15px;">`;
        
        if (targetCount > 1) {
            let winCostAll = cHitAll > 0 ? Math.round(totalFragAll / cHitAll).toLocaleString() : "∞";
            let trueCostAll = cHitAll > 0 ? Math.round(globalFragAll / cHitAll).toLocaleString() : "∞";
            
            htmlOutput += `<div style="margin-bottom:6px; font-weight:bold;">Estimated cumulative fragment requirement (including reroll costs):</div>`;
            
            // 💡 Fix 1: removed the hard-coded #555; small text now uses var(--text-muted, #888)
            htmlOutput += `<div style="font-size: 14px; margin-bottom:12px;">▶ If you stop at <strong>any target</strong>, prepare on average <strong style="font-size: 17px; color:#34C759;">${trueCostFirst.toLocaleString()}</strong> fragments<br><span style="font-size:12px; color:var(--text-muted, #888);">(the successful core itself costs about ${winCostFirst.toLocaleString()})</span></div>`;
            
            if (cHitAll > 0) {
                // 💡 Fix 2
                htmlOutput += `<div style="font-size: 14px;">▶ If you pursue <strong>all targets</strong>, prepare on average <strong style="font-size: 17px; color:#AF52DE;">${trueCostAll}</strong> fragments<br><span style="font-size:12px; color:var(--text-muted, #888);">(the successful core itself costs about ${winCostAll})</span></div>`;
            } else {
                // 💡 Fix 3
                htmlOutput += `<div style="font-size: 14px; color:var(--text-muted, #888);">▶ The success rate of pursuing all targets is close to 0 — strongly not recommended.</div>`;
            }
        } else {
             htmlOutput += `<div style="margin-bottom:6px; font-weight:bold;">Estimated cumulative fragment requirement (including reroll costs):</div>`;
             // 💡 Fix 4
             htmlOutput += `<div style="font-size: 14px;">Prepare on average about <strong style="font-size: 19px; color:#FF3B30;">${trueCostFirst.toLocaleString()}</strong> fragments to reach the target<br><span style="font-size:13px; color:var(--text-muted, #888);">(the successful core itself costs about ${winCostFirst.toLocaleString()})</span></div>`;
        }
        htmlOutput += `</div>`;
    } else {
        htmlOutput += `<div style="color: #FF3B30; font-size: 15px; font-weight: bold;">With the current starting point and remaining attempts, the chance of reaching the target is 0%. Consider lowering your standards or re-running the simulation.</div>`;
    }

    resBox.style.display = 'block';
    resBox.innerHTML = htmlOutput;
}
/* ========================================== */
/* 9. Crafting Simulator Logic (Craft Simulator) */
/* ========================================== */

// 🌟 The crafting simulator database also needs hasEmblem added
const cr_equip_db = [
    {
        label: "Heavenly Starlight Scepter",
        mythic: { name: "Dragon Tail Heavenly Starlight Scepter", img: "assets/equipment/龍尾巴天之星光權杖.png", hasEmblem: true },
        ancient: { name: "Dragon Tail Heavenly Starlight Scepter", img: "assets/equipment/龍尾巴天之星光權杖.webp", hasEmblem: true },
        chaos: { name: "Chaos Heavenly Starlight Scepter", img: "assets/equipment/混沌天之星光權杖.webp", hasEmblem: true },
        necro: { name: "Necro Heavenly Starlight Scepter", img: "assets/equipment/死靈天之星光權杖.webp", hasEmblem: true },
        absolab: { name: "AbsoLab Heavenly Starlight Scepter", img: "assets/equipment/航海師天之星光權杖.webp", hasEmblem: true },
        arcane: { name: "Arcane Umbra Heavenly Starlight Scepter", img: "assets/equipment/神秘冥界幽靈天之星光權杖.webp", hasEmblem: true }
    }/*,
    {
        label: "Kalla",
        mythic: { name: "Lionheart Kalla", img: "assets/equipment/獅子心形克拉.png", hasEmblem: true },
        ancient: { name: "Lionheart Kalla", img: "assets/equipment/獅子心形克拉.webp", hasEmblem: true },
        necro: { name: "Necro Kalla", img: "assets/equipment/死靈克拉.webp", hasEmblem: true },
        absolab: { name: "AbsoLab Kalla", img: "assets/equipment/航海師克拉.webp", hasEmblem: true },
        arcane: { name: "Arcane Umbra Kalla", img: "assets/equipment/神秘冥界幽靈克拉.webp", hasEmblem: true }
    }*/
];

let cr_equip_idx = 0; // Defaults to the scepter
let cr_fails = 0;
let cr_successes = 0;
let cr_crystals_used = 0;
let cr_scrolls_used = 0;
let cr_isAnimating = false;
let cr_isMuted = false;
let cr_current_attempts = 0;
let cr_mythic_type = 'necro';
let cr_stage = 'arcane';
const cr_failure_records = Object.create(null);

const cr_sfx_success = createDeferredAudio('assets/audio/AncientSuccess.wav');
const cr_sfx_fail = createDeferredAudio('assets/audio/AncientFail.wav');

for (const sfx of [cr_sfx_success, cr_sfx_fail]) {
    sfx.loop = false;
    sfx.volume = 1;
}

function cr_stopCraftSounds() {
    for (const sfx of [cr_sfx_success, cr_sfx_fail]) {
        sfx.pause();
        sfx.currentTime = 0;
    }
}

function cr_playCraftResultSound(isSuccess) {
    cr_stopCraftSounds();
    if (cr_isMuted) return;

    const sfx = isSuccess ? cr_sfx_success : cr_sfx_fail;
    sfx.play().catch(error => {
        if (error?.name !== 'AbortError' && error?.name !== 'NotAllowedError') {
            console.warn('Craft result sound playback failed:', error);
        }
    });
}

// 🌟 Change: hard-coded images and names removed; fromKey and toKey now point into the database
const CRAFT_DATA = {
    mythic_inherit: {
        fromKey: 'mythic', toKey: 'ancient',
        baseRate: 30, additionalRate: 0,
        fromText: "Mythic", toText: "Ancient", fromColor: "#E42123", toColor: "#1cd1ed",
        desc: "<br>Perform Inheritance Crafting on the selected equipment.<br><br>You can obtain an <span class='txt-sharp' style='color:#1cd1ed;'>Ancient equipment</span> of the same category as the selected equipment.",
        meso: "1,204", crystalName: "Ancient Weapon Crystal", crystalImg: "assets/craft/Item_古代武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Ancient Crafting Scroll", scrollImg: "assets/common/Item_卷軸空格.png", scrollReq: 2,
        confirmCustomHTML: `
            Perform <span style="color:#f3724c; font-weight:bold;">Inheritance Crafting</span> of an Ancient-tier item?<br>
            When crafting equipment of Lv.31 or above succeeds, the equipment level resets and stats may appear reduced.<br>
            The original equipment's base stats are maintained at the same ratio.<br><br>
            Necro Conversion Crafting: crafts an <span style="color:#1cd1ed; font-weight:bold;">Ancient-tier</span> Necro item<br>
            Inheritance Crafting: obtains an <span style="color:#1cd1ed; font-weight:bold;">Ancient</span> item of the same category
        `,
        confirmHighlight: "Ancient", confirmTier: "Ancient-tier", confirmTierColor: "#ed7245",
        successFromText: "Mythic", successFromColor: "#E42123", successToText: "Ancient", successToColor: "#1cd1ed",
        failFromText: "Mythic", failFromColor: "#E42123", failToText: "Mythic", failToColor: "#E42123"
    },
    mythic_necro: {
        fromKey: 'mythic', toKey: 'necro',
        baseRate: 4, additionalRate: 4,
        fromText: "Mythic", toText: "Ancient", fromColor: "#E42123", toColor: "#1cd1ed",
        desc: "Perform Necro Conversion Crafting on the selected equipment.<br><br>On success you can obtain an <span class='txt-sharp' style='color:#1cd1ed;'>Ancient</span> Necro item.<br>Using a Mythic alchemized item as the base increases the crafting success rate.<br>",
        meso: "1,204", crystalName: "Ancient Weapon Crystal", crystalImg: "assets/craft/Item_古代武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Ancient Crafting Scroll", scrollImg: "assets/common/Item_卷軸空格.png", scrollReq: 2,
        confirmCustomHTML: `
            Perform <span style="color:#f3724c; font-weight:bold;">Necro Conversion Crafting</span> of an Ancient-tier item?<br>
            When crafting equipment of Lv.31 or above succeeds, the equipment level resets and stats may appear reduced.<br>
            The original equipment's base stats are maintained at the same ratio.<br><br>
            Necro Conversion Crafting: crafts an <span style="color:#1cd1ed; font-weight:bold;">Ancient-tier</span> Necro item<br>
            Inheritance Crafting: obtains an <span style="color:#1cd1ed; font-weight:bold;">Ancient</span> item of the same category
        `,
        confirmHighlight: "Necro", confirmTier: "Necro-tier", confirmTierColor: "#1cd1ed",
        successFromText: "Mythic", successFromColor: "#E42123", successToText: "Necro", successToColor: "#1cd1ed",
        failFromText: "Mythic", failFromColor: "#E42123", failToText: "Mythic", failToColor: "#E42123"
    },
    absolab: {
        fromKey: 'necro', toKey: 'absolab',
        baseRate: 12, additionalRate: 0,
        fromText: "Necro", toText: "AbsoLab", fromColor: "#1cd1ed", toColor: "#CC9ED8",
        desc: "Craft <span class='txt-sharp' style='color:#CC9ED8;'>AbsoLab equipment</span> from <span class='txt-sharp' style='color:#1cd1ed;'>Necro equipment</span>.",
        meso: "1,204", crystalName: "Branded Weapon Crystal", crystalImg: "assets/craft/Item_烙印武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Chaos Crafting Scroll (Weapon)", scrollImg: "assets/common/Item_卷軸空格.png", scrollReq: 2,
        confirmHighlight: "AbsoLab", confirmHighlightColor: "#ed7245", confirmTier: "Chaos-tier", confirmTierColor: "#D02E9D",
        successFromText: "Ancient", successFromColor: "#1cd1ed", successToText: "Chaos", successToColor: "#CC9ED8",
        failFromText: "Ancient", failFromColor: "#1cd1ed", failToText: "Ancient", failToColor: "#1cd1ed"
    },
    chaos_absolab: {
        fromKey: 'chaos', toKey: 'absolab',
        baseRate: 7, additionalRate: 0,
        fromLevel: 40, fromStar: "30", resultStar: "29",
        fromText: "Chaos", toText: "AbsoLab", fromColor: "#CC9ED8", toColor: "#CC9ED8",
        desc: "Craft <span class='txt-sharp' style='color:#CC9ED8;'>AbsoLab equipment</span> from <span class='txt-sharp' style='color:#CC9ED8;'>Chaos equipment</span>.",
        meso: "1,204", crystalName: "Chaos Weapon Crystal", crystalImg: "assets/craft/Item_混沌武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Chaos Crafting Scroll (Weapon)", scrollImg: "assets/common/Item_卷軸空格.png", scrollReq: 2,
        confirmHighlight: "AbsoLab", confirmHighlightColor: "#ed7245", confirmTier: "Chaos-tier", confirmTierColor: "#D02E9D",
        successFromText: "Chaos", successFromColor: "#CC9ED8", successToText: "Chaos", successToColor: "#CC9ED8",
        failFromText: "Chaos", failFromColor: "#CC9ED8", failToText: "Chaos", failToColor: "#CC9ED8"
    },
    arcane: {
        fromKey: 'absolab', toKey: 'arcane',
        baseRate: 10, additionalRate: 0,
        fromText: "AbsoLab", toText: "Arcane Umbra", fromColor: "#CC9ED8", toColor: "#CC9ED8",
        desc: "Craft <span class='txt-sharp' style='color:#CC9ED8;'>Arcane Umbra equipment</span> from <span class='txt-sharp' style='color:#CC9ED8;'>AbsoLab equipment</span>.",
        meso: "1,204", crystalName: "Shadebell Crystal (Weapon)", crystalImg: "assets/craft/Item_夏德貝爾結晶(武器).png", crystalReq: 1,
        scrollName: "Lucky Chaos Crafting Scroll (Weapon)", scrollImg: "assets/common/Item_卷軸空格.png", scrollReq: 2,
        confirmHighlight: "Arcane Umbra", confirmHighlightColor: "#ed7245", confirmTier: "Chaos-tier", confirmTierColor: "#D02E9D",
        successFromText: "Chaos", successFromColor: "#CC9ED8", successToText: "Chaos", successToColor: "#CC9ED8",
        failFromText: "Chaos", failFromColor: "#CC9ED8", failToText: "Chaos", failToColor: "#CC9ED8"
    }
};

function cr_getActiveDataKey() {
    return (cr_stage === 'necro') ? `mythic_${cr_mythic_type}` : cr_stage;
}

function cr_getFailureStateKey(activeKey = cr_getActiveDataKey()) {
    return `${cr_equip_idx}:${activeKey}`;
}

function cr_getAccumulatedFailures(activeKey = cr_getActiveDataKey()) {
    return Math.max(0, Number(cr_failure_records[cr_getFailureStateKey(activeKey)]) || 0);
}

function cr_setAccumulatedFailures(value, activeKey = cr_getActiveDataKey()) {
    cr_failure_records[cr_getFailureStateKey(activeKey)] = Math.max(0, Math.floor(Number(value) || 0));
}

function cr_getFailureRewardRate(accumulatedFailures = cr_getAccumulatedFailures()) {
    return Math.floor(Math.max(0, accumulatedFailures) / 5) * 2;
}

function cr_getRateBreakdown(data, scrollInfo, accumulatedFailures = cr_getAccumulatedFailures()) {
    const baseRate = Math.max(0, Number(data?.baseRate) || 0);
    const alchemyRate = Math.max(0, Number(data?.additionalRate) || 0);
    const scrollRate = Math.max(0, Number(scrollInfo?.rate) || 0);
    const failureRewardRate = cr_getFailureRewardRate(accumulatedFailures);
    const uncappedRate = baseRate + alchemyRate + scrollRate + failureRewardRate;

    return {
        baseRate,
        alchemyRate,
        scrollRate,
        failureRewardRate,
        uncappedRate,
        totalRate: Math.min(100, uncappedRate)
    };
}

function cr_formatRateFormula(rateBreakdown) {
    const parts = [rateBreakdown.baseRate];
    if (rateBreakdown.scrollRate > 0) parts.push(rateBreakdown.scrollRate);
    if (rateBreakdown.alchemyRate > 0) parts.push(rateBreakdown.alchemyRate);
    if (rateBreakdown.failureRewardRate > 0) parts.push(rateBreakdown.failureRewardRate);
    return parts.length > 1
        ? `${rateBreakdown.totalRate}(${parts.join(' + ')}) %`
        : `${rateBreakdown.totalRate}%`;
}

function cr_calculateExpectedAttempts(fixedRate, startingFailures) {
    let expectedAttempts = 0;
    let survivalChance = 1;

    for (let attempt = 0; attempt < 10000 && survivalChance > 0.0000000001; attempt++) {
        expectedAttempts += survivalChance;
        const futureFailureReward = cr_getFailureRewardRate(startingFailures + attempt);
        const attemptRate = Math.min(100, fixedRate + futureFailureReward) / 100;
        survivalChance *= (1 - attemptRate);
    }

    return expectedAttempts;
}

function cr_updateRateDetails(data, rateBreakdown) {
    const detail = document.getElementById('cr-rate-detail');
    if (!detail) return;
    const rateTitle = cr_stage === 'necro'
        ? (cr_mythic_type === 'necro' ? 'Necro Conversion' : 'Inheritance')
        : data.toText;

    detail.innerHTML = `
        <div class="cr-rate-detail-title">${rateTitle} Crafting Success Rate</div>
        <div class="cr-rate-detail-row is-total"><span>Final Success Rate</span><strong>${rateBreakdown.totalRate}%</strong></div>
        <div class="cr-rate-detail-row"><span>Base Success Rate</span><strong>${rateBreakdown.baseRate}%</strong></div>
        <div class="cr-rate-detail-row"><span>Alchemy Bonus</span><strong>${rateBreakdown.alchemyRate}%</strong></div>
        <div class="cr-rate-detail-row"><span>Craft Failure Bonus</span><strong>${rateBreakdown.failureRewardRate}%</strong></div>
        <div class="cr-rate-detail-row"><span>Lucky Crafting Scroll</span><strong>${rateBreakdown.scrollRate}%</strong></div>
    `;
}

function cr_toggleRateDetails(event) {
    event?.stopPropagation();
    const detail = document.getElementById('cr-rate-detail');
    const button = document.getElementById('cr-rate-info-button');
    if (!detail || !button) return;

    const shouldOpen = detail.hidden;
    detail.hidden = !shouldOpen;
    button.setAttribute('aria-expanded', String(shouldOpen));
}

function cr_closeRateDetails() {
    const detail = document.getElementById('cr-rate-detail');
    const button = document.getElementById('cr-rate-info-button');
    if (detail) detail.hidden = true;
    if (button) button.setAttribute('aria-expanded', 'false');
}

document.addEventListener('click', (event) => {
    const detail = document.getElementById('cr-rate-detail');
    const button = document.getElementById('cr-rate-info-button');
    if (!detail || detail.hidden || detail.contains(event.target) || button?.contains(event.target)) return;
    cr_closeRateDetails();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') cr_closeRateDetails();
});

// Automatically initialize the dropdown on page load
document.addEventListener('DOMContentLoaded', () => {
    let selectElem = document.getElementById('cr-equip-select');
    if (selectElem) {
        let optionsHtml = '';
        cr_equip_db.forEach((item, index) => {
            optionsHtml += `<option value="${index}">${item.label}</option>`;
        });
        selectElem.innerHTML = optionsHtml;
        selectElem.value = cr_equip_idx;
        cr_updateUI(); 
    }
});

function cr_changeEquip() {
    if (cr_isAnimating) return;
    let select = document.getElementById('cr-equip-select');
    if (select) {
        cr_equip_idx = parseInt(select.value) || 0;
        cr_updateUI();
    }
}

function cr_toggleSound() {
    cr_isMuted = !cr_isMuted;
    if (cr_isMuted) cr_stopCraftSounds();
    document.getElementById('btn-sound-toggle-cr').innerText = cr_isMuted ? "🔇 Sound: Off" : "🔊 Sound: On";
    document.getElementById('btn-sound-toggle-cr').className = cr_isMuted ? "btn-sound muted" : "btn-sound";
}

function cr_changeMythicSub(type) {
    if (cr_isAnimating) return;
    cr_mythic_type = type;
    cr_updateUI();
}

function cr_getScrollRate() {
    if (cr_stage === 'necro') {
        let n1 = document.getElementById('cr-scroll-n1');
        let n2 = document.getElementById('cr-scroll-n2');
        let v1 = n1 ? parseInt(n1.value) : 0;
        let v2 = n2 ? parseInt(n2.value) : 0;
        let count = (v1 > 0 ? 1 : 0) + (v2 > 0 ? 1 : 0);
        let firstRate = (v1 > 0) ? v1 : v2;
        return { rate: (v1 + v2), count: count, firstRate: firstRate };
    } else {
        let c1 = document.getElementById('cr-scroll-c1');
        let c2 = document.getElementById('cr-scroll-c2');
        let v1 = c1 ? parseInt(c1.value) : 0;
        let v2 = c2 ? parseInt(c2.value) : 0;
        let count = (v1 > 0 ? 1 : 0) + (v2 > 0 ? 1 : 0);
        let firstRate = (v1 > 0) ? v1 : v2;
        return { rate: (v1 + v2), count: count, firstRate: firstRate };
    }
}

function cr_forceStageChange() {
    if (cr_isAnimating) return;

    let stageRadio = document.querySelector('input[name="cr-stage"]:checked');
    if (stageRadio) cr_stage = stageRadio.value;

    cr_fails = 0; cr_successes = 0; cr_crystals_used = 0; cr_scrolls_used = 0; cr_current_attempts = 0;
    cr_closeRateDetails();

    if (cr_stage === 'necro') {
        let necroDiv = document.getElementById('cr-scroll-necro-div');
        let chaosDiv = document.getElementById('cr-scroll-chaos-div');
        if (necroDiv) necroDiv.style.display = 'grid';
        if (chaosDiv) chaosDiv.style.display = 'none';

        let n1 = document.getElementById('cr-scroll-n1');
        let n2 = document.getElementById('cr-scroll-n2');
        if (n1) n1.value = "0";
        if (n2) n2.value = "0";
    } else {
        let necroDiv = document.getElementById('cr-scroll-necro-div');
        let chaosDiv = document.getElementById('cr-scroll-chaos-div');
        if (necroDiv) necroDiv.style.display = 'none';
        if (chaosDiv) chaosDiv.style.display = 'grid';

        let c1 = document.getElementById('cr-scroll-c1');
        let c2 = document.getElementById('cr-scroll-c2');
        if (c1) c1.value = "0";
        if (c2) c2.value = "0";
    }
    cr_updateUI();
}

function cr_getDynamicScrollImg(stage, firstRate, defaultImg) {
    if (!firstRate || firstRate === 0) return defaultImg;
    let folder = 'assets/craft/';
    if (stage === 'necro') {
        if (firstRate >= 1 && firstRate <= 6) return `assets/craft/Item_幸運的古代製作卷軸${firstRate}.png`;
        if (firstRate === 10 || firstRate === 15) return `assets/craft/Item_幸運的古代製作卷軸5_10.png`;
    } else {
        if (firstRate === 3 || firstRate === 5 || firstRate === 7) return `assets/craft/Item_幸運的混沌製作卷軸(武器)3_5_7.png`;
        if (firstRate === 10) return `assets/craft/Item_幸運的混沌製作卷軸_武器_10.png`;
    }
    return defaultImg;
}

function cr_updateUI() {
    let activeKey = cr_getActiveDataKey();
    let data = CRAFT_DATA[activeKey];
    let scrollInfo = cr_getScrollRate();
    let accumulatedFailures = cr_getAccumulatedFailures(activeKey);
    let rateBreakdown = cr_getRateBreakdown(data, scrollInfo, accumulatedFailures);
    let rateFormula = cr_formatRateFormula(rateBreakdown);

    // 🌟 Pull the image and name of the currently selected weapon from the database
    let equipData = cr_equip_db[cr_equip_idx];
    let fromEquip = equipData[data.fromKey];

    let equipImgElem = document.getElementById('cr-equip-from-img');
    let equipNameElem = document.getElementById('cr-equip-from-name');
    let uiLvBadge = document.getElementById('cr-ui-lv-badge');
    let uiStarBadge = document.getElementById('cr-ui-star-badge');

    if (equipImgElem) {
        equipImgElem.style.display = '';
        equipImgElem.src = fromEquip.img;
    }
    if (equipNameElem) equipNameElem.innerHTML = fromEquip.name;
    
    // 🌟 Dynamically update the main-screen overlay badges: the starting screen always shows star M and the corresponding initial level
    let startLv = data.fromLevel ?? ((cr_stage === 'necro') ? 30 : (cr_stage === 'absolab' ? 40 : 60));
    let startStar = data.fromStar ?? "M";
    if (uiLvBadge) { uiLvBadge.style.display = 'block'; uiLvBadge.innerHTML = `<span>Lv.${startLv}</span>`; }
    if (uiStarBadge) { uiStarBadge.style.display = 'flex'; uiStarBadge.innerHTML = `<span>${startStar}</span>`; }

    let crystalImgElem = document.getElementById('cr-crystal-img');
    let crystalNameElem = document.getElementById('cr-crystal-name');
    if (crystalImgElem) { crystalImgElem.style.display = ''; crystalImgElem.src = data.crystalImg; }
    if (crystalNameElem) crystalNameElem.innerHTML = `${data.crystalName}<br><span style="color:#555; font-weight:normal; font-size:0.85em;">1/${data.crystalReq}</span>`;

    let fromTextElem = document.getElementById('cr-stage-from-text');
    let toTextElem = document.getElementById('cr-stage-to-text');
    if (fromTextElem) { fromTextElem.innerText = data.fromText; fromTextElem.style.color = data.fromColor; }
    if (toTextElem) { toTextElem.innerText = data.toText; toTextElem.style.color = data.toColor; }

    let descElem = document.getElementById('cr-desc-text');
    let descParent = descElem ? descElem.parentElement : null;
    let midGreySection = document.querySelector('#cr-game-ui-container .sec-grey-mid');

    if (cr_stage === 'necro') {
        if (descParent) { descParent.style.padding = '0'; descParent.style.backgroundColor = '#F0F0F0'; descParent.style.borderBottom = 'none'; }
        if (midGreySection) midGreySection.style.padding = '0';
    } else {
        if (descParent) { descParent.style.padding = '8px 0 8px 0'; descParent.style.backgroundColor = '#ffffff'; descParent.style.borderBottom = '1px solid #e1e4e8'; }
        if (midGreySection) midGreySection.style.padding = '12px 0 0 0';
    }

    if (descElem) {
        let descHTML = "";
        if (cr_stage === 'necro') {
            descHTML += `
                <div style="background-color: #FFFFFF; border-bottom: 1px solid #e1e4e8; padding: 4px 0; display: flex; justify-content: center;">
                    <div style="display: flex; gap: 110px; width: 400px; padding-left: 0px;">
                        <label style="cursor: pointer; display: flex; align-items: center; user-select: none; font-size: 14px; font-weight: bold; color: #555;">
                            <input type="checkbox" ${cr_mythic_type === 'inherit' ? 'checked' : ''} onchange="cr_changeMythicSub('inherit')" style="margin-right: 8px; width: 18px; height: 18px; accent-color: #3498db; cursor: pointer;"> Inheritance
                        </label>
                        <label style="cursor: pointer; display: flex; align-items: center; user-select: none; font-size: 14px; font-weight: bold; color: #555;">
                            <input type="checkbox" ${cr_mythic_type === 'necro' ? 'checked' : ''} onchange="cr_changeMythicSub('necro')" style="margin-right: 8px; width: 18px; height: 18px; accent-color: #3498db; cursor: pointer;"> Necro Conversion
                        </label>
                    </div>
                </div>
                <div style="background-color: #F0F0F0; padding: 15px 20px; font-size: 13px; color: #555; line-height: 1.6; text-align: center; font-weight: normal;">
                    ${data.desc}
                </div>
            `;
        } else {
            descHTML = data.desc;
        }
        descElem.innerHTML = descHTML;
    }

    let chaosTierList = document.getElementById('cr-chaos-tier-list');
    if (chaosTierList) {
        if (cr_stage === 'necro') chaosTierList.style.display = 'none';
        else chaosTierList.style.display = 'block';
    }

    let scrollCol = document.getElementById('cr-scroll-col');
    let scrollName = document.getElementById('cr-scroll-name');
    let scrollImgElem = document.getElementById('cr-scroll-img');

    if (scrollImgElem) {
        scrollImgElem.style.display = '';
        scrollImgElem.src = cr_getDynamicScrollImg(cr_stage, scrollInfo.firstRate, data.scrollImg);
    }

    if (scrollCol && scrollName) {
        if (scrollInfo.rate > 0 || scrollInfo.count > 0) {
            scrollCol.style.opacity = '1';
            scrollName.style.color = '#555';
            scrollName.style.fontWeight = 'bold';
            let scrollDisplayName = (cr_stage === 'necro') ? `${data.scrollName}` : `${data.scrollName}${scrollInfo.rate}%`;
            scrollName.innerHTML = `${scrollDisplayName}<br><span style="color:#555; font-weight:normal; font-size:0.85em;">${scrollInfo.count}/${data.scrollReq}</span>`;
        } else {
            scrollCol.style.opacity = '0.3';
            scrollName.style.color = '#555';
            scrollName.style.fontWeight = 'normal';
            scrollName.innerHTML = `Scroll`;
        }
    }

    let rateBox = document.querySelector('#cr-game-ui-container .rate-box');
    if (rateBox) {
        const rateInfoButtonHTML = `
            <button id="cr-rate-info-button" class="cr-rate-info-button" type="button"
                aria-label="View crafting success rate details" aria-expanded="false"
                onclick="cr_toggleRateDetails(event)">!</button>
        `;
        const rateInfoPopoverHTML = `<div id="cr-rate-detail" class="cr-rate-detail-popover" hidden></div>`;
        rateBox.style.marginTop = 'auto';
        rateBox.style.marginBottom = '12px';
        rateBox.style.width = '100%';
        rateBox.style.position = 'relative';
        if (cr_stage === 'necro' && cr_mythic_type === 'necro') {
            rateBox.innerHTML = `
                <div style="background-color: #F0F0F0; width: 100%; padding: 10px 0;">
                    <div class="txt-sharp cr-craft-rate-line" style="color: #f3724c; font-size: 15px;">
                        Necro Conversion Crafting Success Rate : ${rateFormula}
                        ${rateInfoButtonHTML}
                    </div>
                </div>
                ${rateInfoPopoverHTML}
            `;
        } else if (cr_stage === 'necro' && cr_mythic_type === 'inherit') {
            rateBox.innerHTML = `
                <div style="background-color: #F0F0F0; width: 100%; padding: 10px 0 10px 0;">
                    <div class="txt-sharp cr-craft-rate-line" style="color: #f3724c; font-size: 15px;">
                        Inheritance Crafting Success Rate : ${rateFormula}
                        ${rateInfoButtonHTML}
                    </div>
                </div>
                ${rateInfoPopoverHTML}
            `;
        } else {
            rateBox.innerHTML = `
                <div class="txt-sharp cr-craft-rate-line" style="color: #f3724c; font-size: 15px; padding-bottom: 10px; margin-bottom: 0;"> 
                    <span id="cr-stage-to-name-color">${data.toText}</span> Crafting Success Rate :
                    <span id="cr-total-rate" style="margin-left: 2px;">${rateFormula}</span>
                    ${rateInfoButtonHTML}
                </div>
                ${rateInfoPopoverHTML}
            `;
        }
    }
    cr_updateRateDetails(data, rateBreakdown);

    let mesoElem = document.getElementById('cr-meso-cost');
    if (mesoElem) mesoElem.innerText = data.meso;

    let statSuccess = document.getElementById('cr-stat-success');
    let statFails = document.getElementById('cr-stat-fails');
    let statPityFails = document.getElementById('cr-stat-pity-fails');
    let statFailBonus = document.getElementById('cr-stat-fail-bonus');
    let statCrys = document.getElementById('cr-stat-crystals');
    let statScr = document.getElementById('cr-stat-scrolls');
    let statTotalUsed = document.getElementById('cr-stat-total-used');
    let evFixedAtmpt = document.getElementById('cr-ev-fixed-attempts');
    let evAtmpt = document.getElementById('cr-ev-attempts');

    if (statSuccess) statSuccess.innerText = cr_successes;
    if (statFails) statFails.innerText = cr_fails;
    if (statPityFails) statPityFails.innerText = accumulatedFailures;
    if (statFailBonus) statFailBonus.innerText = rateBreakdown.failureRewardRate;
    if (statCrys) statCrys.innerText = cr_crystals_used;
    if (statScr) statScr.innerText = cr_scrolls_used;
    if (statTotalUsed) statTotalUsed.innerText = cr_crystals_used;

    const fixedExpectedAttempts = rateBreakdown.totalRate > 0
        ? 100 / rateBreakdown.totalRate
        : Infinity;
    const fixedRate = rateBreakdown.baseRate + rateBreakdown.alchemyRate + rateBreakdown.scrollRate;
    const expectedAttempts = cr_calculateExpectedAttempts(fixedRate, accumulatedFailures);
    if (evFixedAtmpt) evFixedAtmpt.innerText = Number.isFinite(fixedExpectedAttempts)
        ? fixedExpectedAttempts.toFixed(2)
        : '∞';
    if (evAtmpt) evAtmpt.innerText = expectedAttempts.toFixed(2);
}

function cr_showConfirm() {
    if (cr_isAnimating) return;
    cr_closeRateDetails();
    let modal = document.getElementById('cr-confirm-modal');
    if (modal) {
        let activeKey = cr_getActiveDataKey();
        let data = CRAFT_DATA[activeKey];
        let confirmBody = modal.querySelector('.cr-confirm-body');
        if (confirmBody) {
            if (data.confirmCustomHTML) {
                confirmBody.innerHTML = data.confirmCustomHTML;
            } else {
                let highlightColor = data.confirmHighlightColor || data.toColor;
                confirmBody.innerHTML = `
                    Craft a <span style="color:${highlightColor}; font-weight:bold;">${data.confirmHighlight}</span> item?<br>
                    The equipment level will reset and stats may appear reduced.<br>
                    The original equipment's base stats are maintained at the same ratio.<br><br>
                    ${data.confirmHighlight} Crafting: crafts a <span style="color:${data.confirmTierColor}; font-weight:bold;">${data.confirmTier}</span> ${data.confirmHighlight}
                `;
            }
        }
        modal.classList.add('active');
    }
}

function cr_cancelConfirm() {
    let modal = document.getElementById('cr-confirm-modal');
    if (modal) modal.classList.remove('active');
}

function cr_setCraftingBackgroundEmpty(isEmpty) {
    const container = document.getElementById('cr-game-ui-container');
    if (!container) return;

    container.classList.toggle('cr-crafting-slots-empty', isEmpty);
    if (!isEmpty) return;

    const emptySlotImage = 'assets/common/Item_卷軸空格.png';
    ['cr-equip-from-img', 'cr-crystal-img', 'cr-scroll-img'].forEach((id) => {
        const image = document.getElementById(id);
        if (!image) return;
        image.style.display = '';
        image.src = emptySlotImage;
    });

    const equipName = document.getElementById('cr-equip-from-name');
    const crystalName = document.getElementById('cr-crystal-name');
    const scrollName = document.getElementById('cr-scroll-name');
    const scrollColumn = document.getElementById('cr-scroll-col');

    if (equipName) equipName.textContent = 'Base';
    if (crystalName) crystalName.textContent = 'Ancient Crystal';
    if (scrollName) scrollName.textContent = 'Scroll';
    if (scrollColumn) scrollColumn.style.opacity = '1';
}

async function cr_executeCraft() {
    let confirmModal = document.getElementById('cr-confirm-modal');
    if (confirmModal) confirmModal.classList.remove('active');
    cr_isAnimating = true;

    try {
        let activeKey = cr_getActiveDataKey();
        let data = CRAFT_DATA[activeKey];
        let scrollInfo = cr_getScrollRate();
        let accumulatedFailures = cr_getAccumulatedFailures(activeKey);
        let rateBreakdown = cr_getRateBreakdown(data, scrollInfo, accumulatedFailures);
        let totalRate = rateBreakdown.totalRate;

        cr_current_attempts++;
        cr_crystals_used++;
        cr_scrolls_used += scrollInfo.count;
        cr_updateUI();
        cr_setCraftingBackgroundEmpty(true);

        let isSuccess = (Math.random() * 100) < totalRate;
        let animOverlay = document.getElementById('cr-anim-overlay');

        const effectFamily = cr_stage === 'necro' ? 'upgrade' : 'chaos';
        const effectResult = isSuccess ? 'success' : 'fail';
        const effectKey = `${effectFamily}-${effectResult}`;
        const fallbackClass = isSuccess
            ? (effectFamily === 'upgrade' ? 'cr-anim-success-gold' : 'cr-anim-success')
            : (effectFamily === 'upgrade' ? 'cr-anim-fail-gold' : 'cr-anim-fail');
        let soundStarted = false;

        const startSound = () => {
            if (soundStarted) return;
            soundStarted = true;
            cr_playCraftResultSound(isSuccess);
        };

        let playedOriginalEffect = false;
        if (animOverlay && typeof window.cr_playOriginalCraftEffect === 'function') {
            try {
                playedOriginalEffect = await window.cr_playOriginalCraftEffect(effectKey, startSound);
            } catch (effectError) {
                console.warn('Failed to load the original in-game crafting effect; falling back to the CSS effect.', effectError);
            }
        }

        if (!playedOriginalEffect) {
            if (animOverlay && typeof window.cr_playFallbackCraftEffect === 'function') {
                await window.cr_playFallbackCraftEffect(fallbackClass, startSound);
            } else {
                startSound();
            }
        }

        if (isSuccess) {
            cr_successes++;
            let attempts_taken = cr_current_attempts;
            cr_setAccumulatedFailures(0, activeKey);
            cr_current_attempts = 0;
            cr_showResult(true, attempts_taken);
        } else {
            cr_fails++;
            cr_setAccumulatedFailures(accumulatedFailures + 1, activeKey);
            cr_showResult(false);
        }
    } catch (e) {
        if (typeof window.cr_stopCraftEffect === 'function') window.cr_stopCraftEffect();
        cr_setCraftingBackgroundEmpty(false);
        console.error(e); cr_isAnimating = false;
        cr_updateUI();
    }
}

function cr_showResult(isSuccess, attempts_taken = 0) {
    let modal = document.getElementById('cr-result-modal');
    if (!modal) return;
    modal.classList.add('active');

    let statsBox = document.getElementById('cr-m-stats-box');
    let mLvBadge = document.getElementById('cr-m-lv-badge');
    let mStarBadge = document.getElementById('cr-m-star-badge'); // 🌟 Also grab the star badge
    let failCont = document.getElementById('cr-m-fail-text-container');
    let resultImgElem = document.getElementById('cr-m-equip-img');

    let activeKey = cr_getActiveDataKey();
    let data = CRAFT_DATA[activeKey];
    let equipData = cr_equip_db[cr_equip_idx];
    
    let toEquip = equipData[data.toKey];
    let fromEquip = equipData[data.fromKey];

    let stageFromElem = document.getElementById('cr-m-stage-from-color');
    let stageToElem = document.getElementById('cr-m-stage-to-color');

    if (isSuccess) {
        if (stageFromElem && stageToElem) {
            stageFromElem.innerText = data.successFromText; stageFromElem.style.color = data.successFromColor;
            stageToElem.innerText = data.successToText; stageToElem.style.color = data.successToColor;
        }

        document.getElementById('cr-m-title').innerText = "Craft Success";
        if (resultImgElem) { resultImgElem.style.display = ''; resultImgElem.src = toEquip.img; }
        document.getElementById('cr-m-equip-name').innerText = toEquip.name;
        
        // 🌟 After success, the level is force-reset to Lv.1
        if (mLvBadge) { mLvBadge.style.display = 'block'; mLvBadge.innerHTML = `<span>Lv.1</span>`; }

        // 🌟 After success, stars drop depending on the stage
        if (mStarBadge) {
            let newStar = data.resultStar ?? "M";
            if (cr_stage === 'necro') newStar = "29";      // Mythic ➔ Ancient/Necro drops stars to 29
            else if (cr_stage === 'absolab') newStar = "29"; // Necro ➔ AbsoLab drops stars to 29
            else if (cr_stage === 'arcane') newStar = "34";  // AbsoLab ➔ Arcane drops stars to 34
            
            mStarBadge.style.display = 'flex'; 
            mStarBadge.innerHTML = `<span>${newStar}</span>`; 
        }

        if (failCont) {
            failCont.style.display = "block";
            failCont.innerHTML = `Total crafts: <span style="color:#e67e22; font-weight:bold;">${attempts_taken}</span>`;
        }
        if (statsBox) {
            statsBox.innerHTML = `
                <div class="cr-stat-row"><span style="color:#333;">Attack</span><span style="color:#f3724c;">1,204 <span style="color:#58C701;">(▲1,204)</span></span></div>
                <div class="cr-stat-row"><span style="color:#E42123;">Final Damage Increase</span><span style="color:#E42123;">1,204</span></div>
                <div class="cr-stat-row"><span style="color:#E42123;">Final Damage Increase</span><span style="color:#E42123;">1,204</span></div>
            `;
        }
    } else {
        if (stageFromElem && stageToElem) {
            stageFromElem.innerText = data.failFromText; stageFromElem.style.color = data.failFromColor;
            stageToElem.innerText = data.failToText; stageToElem.style.color = data.failToColor;
        }

        document.getElementById('cr-m-title').innerText = "Craft Failed";
        if (resultImgElem) { resultImgElem.style.display = ''; resultImgElem.src = fromEquip.img; }
        document.getElementById('cr-m-equip-name').innerText = fromEquip.name;

        // 🌟 After failure, the level stays the same (sanity-check the initial level)
        if (mLvBadge) {
            let failLv = data.fromLevel ?? ((cr_stage === 'necro') ? 30 : (cr_stage === 'absolab' ? 40 : 60));
            mLvBadge.style.display = 'block'; mLvBadge.innerHTML = `<span>Lv.${failLv}</span>`;
        }
        
        // 🌟 After failure, the star badge keeps the original M
        if (mStarBadge) { 
            mStarBadge.style.display = 'flex'; 
            mStarBadge.innerHTML = `<span>${data.fromStar ?? "M"}</span>`; 
        }

        if (failCont) {
            const accumulatedFailures = cr_getAccumulatedFailures(activeKey);
            const failureRewardRate = cr_getFailureRewardRate(accumulatedFailures);
            failCont.style.display = "block";
            failCont.innerHTML = `Accumulated fails: <span style="color:#e74c3c; font-weight:bold;">${accumulatedFailures}</span> · Success rate +${failureRewardRate}%`;
        }
        if (statsBox) { statsBox.innerHTML = `<div style="text-align:center; padding: 15px 0; color:#555; font-size:14px; font-weight:bold;">Stats did not change.</div>`; }
    }
}

function cr_closeResult() {
    let modal = document.getElementById('cr-result-modal');
    if (modal) modal.classList.remove('active');
    cr_setCraftingBackgroundEmpty(false);
    cr_isAnimating = false;
    cr_updateUI();
}

function cr_action_reset() {
    if (cr_isAnimating) return;
    Object.keys(cr_failure_records).forEach(key => delete cr_failure_records[key]);
    cr_fails = 0; cr_successes = 0; cr_crystals_used = 0; cr_scrolls_used = 0; cr_current_attempts = 0;
    cr_closeRateDetails();
    cr_updateUI();
}

/* ========================================== */
/* 10. Will Phase Training Simulation Engine (Ultimate Clean Edition) */
/* ========================================== */
const wCanvas = document.getElementById('willCanvas');
const wCtx = wCanvas ? wCanvas.getContext('2d') : null;

const WORLD_W = 1741;
const WORLD_H = 713;
const WORLD_CENTER = 870;

const CONFIG = {
    camera: { zoom: 1.3, offsetY: 100 },
    scale: { player: 1, boss: 1, legTop: 1, legBot: 1, crack: 0.85, hitEffect: 1 },
    pos: { floorY: 445, bossY: 600, crackX: 820, crackY: 450, legTopY: -280, legBotY: 1100, legTopOffsetX: 100, legBotOffsetX: 50 },
    time: { warn: 900, strike: 900, idle: 300 },
    player: { speed: 7, nativeFacingLeft: true, hitBot: 110, hitTop: 140 },
    boss: { speed: 2.5, followDistance: 30 }
};

const POS = { LL: 225, L2: 440, L1: 655, M: 870, R1: 1085, R2: 1300, RR: 1515 };

function will_zoomStep(amount) {
    let newZoom = Math.max(1.0, Math.min(2.5, CONFIG.camera.zoom + amount));
    CONFIG.camera.zoom = Number(newZoom.toFixed(1));
    const display = document.getElementById('zoom-glass-val');
    if (display) display.innerText = CONFIG.camera.zoom.toFixed(1) + 'x';
}

// =========================================================================
// 🖼️ [Asset Customization Area]
// =========================================================================
const wAssets = {
    bgSmooth: new Image(), bgCrack: new Image(), boss: new Image(),
    pWalk: new Image(), pIdle: new Image(), legTop: new Image(), legBot: new Image(), crack: new Image()
};

wAssets.hitEffect = new Image();

const willAssetSources = {
    bgSmooth: 'assets/will/bg_Deep_Mirror.png',
    bgCrack: 'assets/will/bg_Deep_Mirror.png',
    crack: 'assets/will/effect_畫面裂痕.png',
    pWalk: 'assets/will/sprite_玩家_行走.png',
    pIdle: 'assets/will/sprite_玩家_待機.png',
    boss: 'assets/will/sprite_威爾.png',
    legTop: 'assets/will/sprite_蜘蛛腳_上.png',
    legBot: 'assets/will/sprite_蜘蛛腳_下.png',
    hitEffect: 'assets/will/effect_蜘蛛腳命中.png'
};
let willAssetsLoadPromise = null;

function will_loadAssets() {
    if (willAssetsLoadPromise) return willAssetsLoadPromise;

    const loadTasks = Object.entries(willAssetSources).map(([key, src]) => {
        const image = wAssets[key];
        image.decoding = 'async';

        return new Promise(resolve => {
            image.addEventListener('load', () => resolve({ key, loaded: true }), { once: true });
            image.addEventListener('error', () => {
                console.warn(`Failed to load Will asset: ${src}`);
                resolve({ key, loaded: false });
            }, { once: true });
            image.src = src;
        });
    });

    willAssetsLoadPromise = Promise.all(loadTasks);
    return willAssetsLoadPromise;
}

const wSprites = {
    pWalk: { cols: 6, rows: 7, frames: 37, speed: 60, curr: 0, tick: 0 },
    pIdle: { cols: 9, rows: 9, frames: 80, speed: 60, curr: 0, tick: 0 },
    boss: { cols: 4, rows: 4, frames: 16, speed: 60, curr: 0, tick: 0 },
    legTop: { cols: 5, rows: 6, frames: 30, speed: 60, curr: 0, tick: 0 },
    legBot: { cols: 5, rows: 6, frames: 30, speed: 60, curr: 0, tick: 0 },
    crack: { cols: 3, rows: 3, frames: 8, speed: 60, curr: 0, tick: 0 },
    hitEffect: { cols: 3, rows: 3, frames: 9, speed: 80, curr: 0, tick: 0, active: false, hitX: 0, hitY: 0 }
};

// =========================================================================
// 🕷️ Ultimate 1:1 spider-leg formation question bank settings
// =========================================================================
const WILL_PATTERNS = [
    {
        name: "Hard/Chaos, no crack 1 (Mid ➔ Slight Left ➔ Mid)", crack: false, hint: "Mid ➔ Slight Left ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.LL, POS.L2, POS.L1], top: [POS.R1, POS.R2, POS.RR] },
            { safe: POS.L1, bot: [POS.LL - 150, POS.M, POS.R1, POS.R2, POS.RR, POS.RR + 200], top: [POS.L2] },
            { safe: POS.M, bot: [POS.LL, POS.L2, POS.L1], top: [POS.R1, POS.R2, POS.RR] }
        ]
    },
    {
        name: "Hard/Chaos, no crack 2 (Mid ➔ Slight Right ➔ Far Right ➔ Mid)", crack: false, hint: "Mid ➔ Slight Right ➔ Far Right ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.L2, POS.R1, POS.L2, POS.RR], top: [POS.L1 - 50, POS.LL, POS.R2] },
            { safe: POS.R1, bot: [POS.L1, POS.R2], top: [POS.L2 - 50, POS.M - 50, POS.RR - 50] },
            { safe: POS.R2, bot: [POS.M - 30, POS.RR], top: [POS.R1 - 50, POS.L1 - 50] },
        ]
    },
    {
        name: "Chaos, no crack 3 (Mid ➔ Far Right ➔ Slight Right ➔ Mid)", crack: false, hint: "Mid ➔ Far Right ➔ Slight Right (Mid) ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.L2, POS.L1 + 130, POS.RR + 50], top: [POS.LL, POS.L1 - 80, ] },
            { safe: POS.R2, bot: [POS.LL, POS.L1 - 30, POS.RR - 30], top: [POS.L2 - 50, POS.M - 130, POS.M + 50] },
            { safe: POS.R1, bot: [POS.RR - 50], top: [POS.LL, POS.M - 120, POS.R2 - 90, POS.RR + 50] },
        ]
    },
    {
        name: "Chaos, no crack 4 (Mid ➔ Far Left ➔ Stay ➔ Mid) ", crack: false, hint: "Mid ➔ Far Left ➔ Stay ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.LL - 70, POS.M - 80, POS.M + 100, POS.RR - 80, POS.RR + 80], top: [POS.L2 - 50, POS.R1 + 90], noDeduct: true },
            { safe: POS.L2, bot: [POS.RR - 50], top: [POS.LL - 100, POS.M - 100, POS.R1 - 120, POS.R2 - 150] },
            { safe: POS.L2, bot: [POS.R1 - 90, POS.R1 + 90], top: [POS.LL - 20, POS.M - 80, POS.R2 - 10] },
        ]
    },
    {
        name: "Chaos, crack 1 (Mid ➔ Far Left ➔ Farther Left ➔ Mid)", crack: true, hint: "Mid ➔ Far Left ➔ Farther Left ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.M, POS.R1 + 50, POS.R2 + 100], top: [POS.RR + 30] },
            { safe: POS.L2, bot: [POS.LL], top: [POS.L2 + 100] },
            { safe: POS.LL, bot: [POS.LL, POS.R1 - 50], top: [POS.L2 - 50, POS.R1] },
        ]
    },
    {
        name: "Chaos, crack 2 - Form 1 (Mid ➔ Far Right ➔ Mid)", crack: true, hint: "Mid ➔ Far Right ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.M, POS.R1], top: [POS.LL - 150, POS.LL + 50] },
            { safe: POS.R2, bot: [POS.L2 - 80, POS.L2 + 120], top: [POS.R1 + 80, POS.R2 + 30] },
            { safe: POS.M, bot: [POS.LL - 150, POS.LL + 50], top: [POS.M - 30, POS.R1 - 40] }
        ]
    },
    {
        name: "Chaos, crack 3 - Form 2 (Mid ➔ Far Right ➔ Mid)", crack: true, hint: "Mid ➔ Far Right ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.LL - 100, POS.M], top: [POS.LL, POS.R1 - 80] },
            { safe: POS.R2, bot: [POS.L2 + 70, POS.R2 + 50], top: [POS.LL + 70, POS.R1 + 70] },
            { safe: POS.M, bot: [POS.L1 - 30, POS.RR - 80], top: [POS.M - 30, POS.RR + 70] }
        ]
    },
    {
        name: "Hard/Chaos, with crack (Mid ➔ Far Left ➔ Mid)", crack: true, hint: "Mid ➔ Far Left ➔ Mid",
        strikes: [
            { safe: POS.M, bot: [POS.LL - 100, POS.M], top: [POS.LL, POS.R1 - 80] },
            { safe: POS.R2, bot: [POS.L2 + 70, POS.R2 + 50], top: [POS.LL + 70, POS.R1 + 70] },
            { safe: POS.M, bot: [POS.L1 - 30, POS.RR - 80], top: [POS.M - 30, POS.RR + 70] }
        ]
    }
];

let wPlayer = { x: WORLD_CENTER, y: CONFIG.pos.floorY, radius: 15, targetX: null, facing: 'right' };
let wBoss = { x: WORLD_CENTER, facing: 'left' };
let wKeys = { ArrowLeft: false, ArrowRight: false, a: false, d: false };
let wLastTime = 0;
let cameraX = 0;
let mTouchLeft = false;
let mTouchRight = false;
let isJoyDragging = false;

// 🌟 Core game state (includes anti-cheat mechanism and the draw bag)
let wGame = {
    hits: 0,
    questionsAnswered: 0,
    totalQuestions: 7,
    currentPatternIdx: 0,
    phase: 'stopped',
    strikeIndex: 0,
    timer: 0,
    flashRed: 0,
    hasEvaluated: false,
    isPaused: false,
    playerName: "",
    maxHp: 1204000,
    currentHp: 1204000,
    targetHp: 1204000,
    healTimer: 0,
    patternBag: [], // Draw bag
    hasUsedHintThisGame: false // 🌟 Anti-cheat tracker
};

// 🌟 Background music management
let willBgm = createDeferredAudio('assets/audio/MirrorCage.mp3');
willBgm.loop = true;
willBgm.volume = 0.3;
let isBgmPlaying = false;

// 🌟 Settings state
let wSettings = {
    mode: 'chaos',
    endless: false,
    isCustom: false,
    customRounds: 2,
    hint: false,
    bgm: true
};

function will_drawSprite(ctx, img, cfg, x, y, scale = 1, flip = false, align = 'bottom-center') {
    if (!img.complete || img.naturalWidth === 0) return;
    const fw = img.naturalWidth / cfg.cols;
    const fh = img.naturalHeight / cfg.rows;
    const col = cfg.curr % cfg.cols;
    const row = Math.floor(cfg.curr / cfg.cols);
    
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    
    let drawX = -fw / 2;
    let drawY = -fh / 2;
    
    if (align === 'bottom-center') drawY = -fh;
    if (align === 'top-center') drawY = 0;
    
    ctx.drawImage(img, col * fw, row * fh, fw, fh, drawX * scale, drawY * scale, fw * scale, fh * scale);
    ctx.restore();
}

function tickSprite(cfg, dt, loop = true) {
    cfg.tick += dt;
    if (cfg.tick >= cfg.speed) {
        cfg.tick = 0;
        cfg.curr++;
        if (cfg.curr >= cfg.frames) cfg.curr = loop ? 0 : cfg.frames - 1;
    }
}

// 🌟 Update the settings panel
window.will_updateSettings = function() {
    let modeRadio = document.querySelector('input[name="will-mode"]:checked');
    let lengthRadio = document.querySelector('input[name="will-length"]:checked');
    let hintCheck = document.getElementById('will-hint-toggle');
    let bgmCheck = document.getElementById('will-bgm-toggle');
    let customInput = document.getElementById('will-custom-rounds');

    if (modeRadio) wSettings.mode = modeRadio.value;
    
    if (lengthRadio) {
        wSettings.endless = (lengthRadio.value === 'endless');
        wSettings.isCustom = (lengthRadio.value === 'custom');
    }

    if (customInput) {
        wSettings.customRounds = parseInt(customInput.value) || 1;
        if (wSettings.customRounds < 1) wSettings.customRounds = 1;
    }

    if (hintCheck) wSettings.hint = hintCheck.checked;

    // 🎵 Handle background music
    if (bgmCheck) {
        wSettings.bgm = bgmCheck.checked;
        if (!wSettings.bgm && isBgmPlaying) {
            willBgm.pause();
            isBgmPlaying = false;
        }
        if (wSettings.bgm && !isBgmPlaying && wGame.phase !== 'stopped') {
            willBgm.play().then(() => { isBgmPlaying = true; }).catch(e => console.log(e));
        }
    }

    const hintBtn = document.getElementById('btn-will-hint');
    if (hintBtn) {
        if (wSettings.hint) hintBtn.classList.add('active-hint');
        else hintBtn.classList.remove('active-hint');
    }
};

// 🌟 Click the in-game pause button
window.will_togglePauseState = function() {
    if (wGame.phase === 'stopped') return;
    wGame.isPaused = !wGame.isPaused;

    const pauseBtn = document.getElementById('btn-will-pause');
    
    if (wGame.isPaused) {
        if (pauseBtn) pauseBtn.innerText = '►';
        will_updateUI("⏸ Game Paused", "#f1c40f", "Click ► in the top-right to resume");

        // 🌟 Music sync: pause the music when the game pauses (without resetting playback position)
        if (isBgmPlaying) {
            willBgm.pause();
        }
    } else {
        if (pauseBtn) pauseBtn.innerText = '❚❚';
        will_updateUI("▶ Game Resumed", "#2ecc71", "Get ready...");

        // 🌟 Music sync: when the game resumes, if music is enabled in settings, "continue" playback
        if (wSettings.bgm) {
            willBgm.play().then(() => { isBgmPlaying = true; }).catch(e => console.log(e));
        }
    }
};

// 🌟 Click the in-game light bulb to toggle hints (with anti-cheat)
window.will_toggleHintClick = function() {
    if (wGame.phase === 'stopped') return;
    let hintCheck = document.getElementById('will-hint-toggle');
    if (hintCheck) {
        hintCheck.checked = !hintCheck.checked;
    }
    will_updateSettings();

    // 🛡️ Anti-cheat core: once hints are opened in a round, it is permanently flagged
    if (wSettings.hint === true) {
        wGame.hasUsedHintThisGame = true;
    }
};

// 🌟 Show the start screen (reset and stop the music)
window.will_showStartScreen = function() {
    wGame.phase = 'stopped';
    willBgm.pause();
    isBgmPlaying = false;

    // 🎯 Call the central controller: switch to the START state
    will_updateUIState('START');
};

// 🌟 Pressing the "Start" button (with question count and anti-cheat initialization)
window.will_startGame = function() {
    will_updateSettings();
    let nameInput = document.getElementById('will-player-name').value.trim();
    if (typeof gtag === 'function') {
        gtag('event', 'use_simulator', {
            'simulator_name': 'will'
        });
    }

    wGame.playerName = nameInput !== "" ? nameInput : "nickname1204";

    const hudName = document.getElementById('ms-name-text');
    if (hudName) hudName.innerText = wGame.playerName;

    wPlayer.x = WORLD_CENTER;
    wPlayer.targetX = null;
    wBoss.x = WORLD_CENTER;
    wBoss.facing = 'left';
    
    wGame.hits = 0;
    wGame.questionsAnswered = 0;
    wGame.hasUsedHintThisGame = wSettings.hint;

    let baseQuestions = (wSettings.mode === 'hard') ? 3 : 7;

    if (wSettings.endless) {
        wGame.totalQuestions = Infinity;
    } else if (wSettings.isCustom) {
        wGame.totalQuestions = wSettings.customRounds * baseQuestions;
    } else {
        wGame.totalQuestions = baseQuestions;
    }

    wGame.currentHp = wGame.maxHp;
    wGame.targetHp = wGame.maxHp;
    wGame.healTimer = 0;

    const hitHud = document.getElementById('ms-hit-text');
    if (hitHud) hitHud.innerText = `Times hit: 0`;
    const hpBar = document.getElementById('ms-hp-bar');
    const hpText = document.getElementById('ms-hp-text');
    if (hpBar) hpBar.style.width = `100%`;
    if (hpText) hpText.innerText = wGame.maxHp.toLocaleString();

    wGame.patternBag = [];

    wGame.currentPatternIdx = will_pickNextPattern();
    wGame.strikeIndex = 0;
    wGame.phase = 'ready';
    wGame.timer = 2000;
    wGame.flashRed = 0;
    wGame.hasEvaluated = false;
    wGame.isPaused = false;

    const pauseBtn = document.getElementById('btn-will-pause');
    if (pauseBtn) pauseBtn.innerText = '❚❚';

    // 🎯 Call the central controller: switch to the PLAYING state (replaces several lines of manual hiding code)
    will_updateUIState('PLAYING');

    will_updateUI("Practice Start", "#2ecc71", "Get ready...");

    willBgm.currentTime = 0;
    if (wSettings.bgm) {
        willBgm.play().then(() => { isBgmPlaying = true; }).catch(e => console.log("Interaction required"));
    } else {
        isBgmPlaying = false;
    }

    wLastTime = performance.now();
};

// 🌟 Show the score report (clean version: JS only handles logic; appearance is delegated to CSS classes)
window.will_showResultScreen = function() {
    document.getElementById('res-name').innerText = wGame.playerName || "nickname1204";

    let diffStr = "Chaos";
    if (wSettings.mode === 'hard') diffStr = "Hard";
    else if (wSettings.mode === 'random') diffStr = "Dynamic Random";

    document.getElementById('res-diff').innerText = diffStr;

    let modeStr = "All mechanics ×1";
    if (wSettings.isCustom) {
        modeStr = `All mechanics ×${wSettings.customRounds}`;
    }

    // 🛡️ JS only applies clean HTML structure and classes; no more hard-coded styles
    if (wSettings.endless) {
        modeStr = `<span class="mode-title-wrapper">Endless Practice<span class="mode-subtitle note-gray">(completed ${wGame.questionsAnswered} question(s))</span></span>`;
    } else if (wGame.questionsAnswered < wGame.totalQuestions) {
        modeStr = `<span class="mode-title-wrapper">${modeStr}<span class="mode-subtitle note-red">(incomplete)</span></span>`;
    }

    document.getElementById('res-mode').innerHTML = modeStr;
    document.getElementById('res-hint').innerText = wGame.hasUsedHintThisGame ? "Used" : "Not used";

    // 🌟 Perfect-clear color handling (must be 0 hits AND a full clear to turn green)
    const hitValueElem = document.getElementById('res-hits');
    hitValueElem.innerText = wGame.hits;

    const hitWrapper = hitValueElem.parentElement;
    hitWrapper.removeAttribute('style');

    // 🛡️ New strict check: 0 hits AND (endless mode OR all questions answered) counts as truly perfect
    let isPerfectClear = (wGame.hits === 0) && (wSettings.endless || wGame.questionsAnswered >= wGame.totalQuestions);

    if (isPerfectClear) {
        hitWrapper.classList.remove('hit-danger');
        hitWrapper.classList.add('hit-success');
    } else {
        // If hit at all, or "0 hits but incomplete", always show red!
        hitWrapper.classList.remove('hit-success');
        hitWrapper.classList.add('hit-danger');
    }

    // 🎯 Call the central controller: switch to the RESULT state
    will_updateUIState('RESULT');
};

// 🌟 🏁 Early finish feature (pure scoring; does not force-add hit counts)
window.will_forceEndGame = function() {
    if (wGame.phase === 'stopped' || wGame.phase === 'victory') return;

    wGame.phase = 'victory';
    will_updateUI("Early Finish", "#f1c40f", "Calculating results...");

    setTimeout(() => {
        will_showResultScreen();
    }, 800);
};

window.will_playAgain = function() {
    document.getElementById('will-result-overlay').style.display = 'none';
    will_startGame();
};

window.will_updateVolume = function() {
    let volSlider = document.getElementById('will-bgm-volume');
    if (volSlider && typeof willBgm !== 'undefined') {
        willBgm.volume = parseFloat(volSlider.value);
    }
};

// 🌟 Game initialization bindings
function will_init() {
    if (!wCanvas) return;
    wCanvas.width = WORLD_W;
    wCanvas.height = WORLD_H;

    window.addEventListener('keydown', e => { if (wKeys.hasOwnProperty(e.key)) wKeys[e.key] = true; });
    window.addEventListener('keyup', e => { if (wKeys.hasOwnProperty(e.key)) wKeys[e.key] = false; });

    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const joyBase = document.getElementById('joystick-base');
    if (joyBase) {
        if (!isTouchDevice) {
            joyBase.style.display = 'none';
        } else {
            joyBase.addEventListener('touchstart', joyStart, { passive: false });
            joyBase.addEventListener('touchmove', joyMove, { passive: false });
            joyBase.addEventListener('touchend', joyEnd);
            joyBase.addEventListener('touchcancel', joyEnd);
        }
    }

    will_updateSettings();
    will_showStartScreen();
    requestAnimationFrame(will_gameLoop);
}

// 🌟 Smart pattern picker (supports the original fixed question bank and the new dynamic random mode)
function will_pickNextPattern() {
    // =========================================================================
    // 🌟 New: when the player selects the brand-new "Dynamic Random" mode
    // =========================================================================
    if (wSettings.mode === 'random') {
        const lanes = [POS.LL, POS.L2, POS.L1, POS.M, POS.R1, POS.R2, POS.RR];
        const isCrack = Math.random() < 0.5; // 50% chance of a ground crack, 50% chance of none
        let randomStrikes = [];
        let lastSafeIdx = 3; // The first wave's safe zone starts from the center (M) to prevent wild swings

        for (let s = 0; s < 3; s++) {
            // Algorithm sanity check: the next wave's safe lane can only shift one slot left/right (-1, 0, 1)
            let shift = Math.floor(Math.random() * 3) - 1;
            let currentSafeIdx = lastSafeIdx + shift;
            if (currentSafeIdx < 0) currentSafeIdx = 0;
            if (currentSafeIdx > 6) currentSafeIdx = 6;

            lastSafeIdx = currentSafeIdx;
            let safeX = lanes[currentSafeIdx];
            let botLegs = [];
            let topLegs = [];

            if (isCrack === false) {
                // [No-crack mode: dodge the legs] The safe zone never spawns legs; other lanes have a 40% chance to grow spider legs
                for (let i = 0; i < lanes.length; i++) {
                    if (i === currentSafeIdx) continue;
                    if (Math.random() < 0.4) botLegs.push(lanes[i]);
                    if (Math.random() < 0.4) topLegs.push(lanes[i]);
                }
            } else {
                // [Crack mode: catch the legs] The safe zone always spawns a spider leg for the player to step on; other lanes have a 15% chance to spawn decoy legs
                let legType = Math.random();
                if (legType < 0.4) {
                    botLegs.push(safeX);
                } else if (legType < 0.8) {
                    topLegs.push(safeX);
                } else {
                    botLegs.push(safeX);
                    topLegs.push(safeX);
                }

                for (let i = 0; i < lanes.length; i++) {
                    if (i === currentSafeIdx) continue;
                    if (Math.random() < 0.15) {
                        if (Math.random() < 0.5) botLegs.push(lanes[i]);
                        else topLegs.push(lanes[i]);
                    }
                }
            }

            randomStrikes.push({ safe: safeX, bot: botLegs, top: topLegs });
        }

        // 🎯 Core safety trick: stash the freshly generated random pattern into virtual slot 8, so slots 0–7 of the original bank stay untouched!
        WILL_PATTERNS[8] = {
            name: `Dynamic random mechanic (${isCrack ? "with crack" : "no crack"})`,
            crack: isCrack,
            hint: isCrack ? "Find a leg and step on it!" : "Avoid all the legs!",
            strikes: randomStrikes
        };
        return 8; // Tell the game engine to read slot 8 directly
    }

    // =========================================================================
    // 🔒 The original fixed question-bank logic, 100% preserved and untouched!
    // =========================================================================
    let allowedIndices = (wSettings.mode === 'hard') ? [0, 1, 7] : [0, 1, 2, 3, 4, 5, 6];

    if (!wGame.patternBag || wGame.patternBag.length === 0) {
        wGame.patternBag = [...allowedIndices];
        for (let i = wGame.patternBag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [wGame.patternBag[i], wGame.patternBag[j]] = [wGame.patternBag[j], wGame.patternBag[i]];
        }
    }
    return wGame.patternBag.pop();
}

let activeTouchId = null;

function joyStart(e) {
    if (typeof willGameActive !== 'undefined' && !willGameActive) return;
    if (wGame.phase === 'stopped') return;
    e.preventDefault();
    if (isJoyDragging) return;
    
    const touch = e.changedTouches[0];
    activeTouchId = touch.identifier;
    isJoyDragging = true;
    
    const stick = document.getElementById('joystick-stick');
    stick.style.transition = 'none';
    joyUpdate(touch);
}

function joyMove(e) {
    if (!isJoyDragging) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
            joyUpdate(e.changedTouches[i]);
            break;
        }
    }
}

function joyEnd(e) {
    if (!isJoyDragging) return;
    let isOurTouchReleased = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
            isOurTouchReleased = true;
            break;
        }
    }
    if (!isOurTouchReleased) return;
    
    isJoyDragging = false;
    activeTouchId = null;
    
    const stick = document.getElementById('joystick-stick');
    stick.style.transform = `translate(0px, 0px)`;
    stick.style.transition = 'transform 0.2s ease-out';
    mTouchLeft = false;
    mTouchRight = false;
}

function joyUpdate(touch) {
    const rect = document.getElementById('joystick-base').getBoundingClientRect();
    const stick = document.getElementById('joystick-stick');
    let dx = touch.clientX - (rect.left + rect.width / 2);
    let dy = touch.clientY - (rect.top + rect.height / 2);
    let dist = Math.sqrt(dx * dx + dy * dy);
    let maxR = (rect.width / 2) - (stick.offsetWidth / 2);
    
    if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
    }
    
    stick.style.transform = `translate(${dx}px, ${dy}px)`;
    let threshold = maxR * 0.4;
    mTouchLeft = dx < -threshold;
    mTouchRight = dx > threshold;
}

function will_updateUI(text, color, subtext = "") {
    const statusEl = document.getElementById('will-status');
    const timerEl = document.getElementById('will-timer');
    if (statusEl) {
        statusEl.innerText = text;
        statusEl.style.color = color;
    }
    if (timerEl) {
        timerEl.innerText = subtext;
    }
}

// 🌟 Smart dynamic hint-text translator
function will_getHintText(currPattern) {
    if (!wSettings.hint) return " ";
    // For the original fixed modes, simply return the pre-written hint
    if (wSettings.mode !== 'random') return `Hint: ${currPattern.hint}`;

    // For the new dynamic random mode, automatically translate the random coordinates (870, 440) into a nice text path!
    let pathNames = currPattern.strikes.map(s => {
        if (s.safe === POS.M) return "Mid";
        if (s.safe === POS.L1) return "Slight Left";
        if (s.safe === POS.L2) return "Far Left";
        if (s.safe === POS.LL) return "Farthest Left";
        if (s.safe === POS.R1) return "Slight Right";
        if (s.safe === POS.R2) return "Far Right";
        if (s.safe === POS.RR) return "Farthest Right";
        return "Unknown";
    }).join(" ➔ ");

    return `Hint [${currPattern.crack ? "catch legs" : "dodge legs"}]: ${pathNames}`;
}

// =========================================================================
// 🎮 Central game UI state controller (clean, no-accidental-hiding edition)
// =========================================================================
function will_updateUIState(state) {
    const startOverlay = document.getElementById('will-start-overlay');
    const resultOverlay = document.getElementById('will-result-overlay');
    const joystick = document.getElementById('joystick-base');
    const hud = document.getElementById('ms-player-hud');

    const pnlMid = document.getElementById('glass-controls-mid');
    const pnlBot = document.getElementById('glass-controls-bottom');
    const btnPause = document.getElementById('btn-will-pause');
    const btnRestart = document.getElementById('btn-will-restart');
    const btnEnd = document.getElementById('btn-will-end');

    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    if (state === 'START') {
        if (startOverlay) startOverlay.style.display = 'flex';
        if (resultOverlay) resultOverlay.style.display = 'none';
        if (hud) hud.style.display = 'none';
        if (joystick) joystick.style.display = 'none';

        const statusEl = document.getElementById('will-status');
        const timerEl = document.getElementById('will-timer');
        if (statusEl) statusEl.innerText = '';
        if (timerEl) timerEl.innerText = '';

        if (pnlMid) pnlMid.style.display = 'none';
        if (pnlBot) pnlBot.style.display = 'none';
        if (btnPause) btnPause.style.display = 'none';
        if (btnRestart) btnRestart.style.display = 'none';
        if (btnEnd) btnEnd.style.display = 'none';
    }
    else if (state === 'PLAYING') {
        if (startOverlay) startOverlay.style.display = 'none';
        if (resultOverlay) resultOverlay.style.display = 'none';
        if (hud) hud.style.display = 'flex';
        if (joystick && isTouchDevice) joystick.style.display = 'flex';

        if (pnlMid) pnlMid.style.display = 'flex';
        if (pnlBot) pnlBot.style.display = 'flex';
        if (btnPause) btnPause.style.display = '';
        if (btnRestart) btnRestart.style.display = '';
        if (btnEnd) btnEnd.style.display = '';
    }
    else if (state === 'RESULT') {
        if (startOverlay) startOverlay.style.display = 'none';
        if (resultOverlay) resultOverlay.style.display = 'flex';
        if (hud) hud.style.display = 'none';
        if (joystick) joystick.style.display = 'none';

        if (pnlMid) pnlMid.style.display = 'none';
        if (pnlBot) pnlBot.style.display = 'none';
        if (btnPause) btnPause.style.display = 'none';
        if (btnRestart) btnRestart.style.display = '';
        if (btnEnd) btnEnd.style.display = 'none';
    }
}

function will_nextQuestion() {
    wGame.questionsAnswered++;

    if (!wSettings.endless && wGame.questionsAnswered >= wGame.totalQuestions) {
        wGame.phase = 'victory';
        will_updateUI("Practice Complete", "#f1c40f", "Calculating results...");

        setTimeout(() => {
            will_showResultScreen();
        }, 800);
        return;
    }

    wGame.currentPatternIdx = will_pickNextPattern();
    wGame.strikeIndex = 0;
    wGame.phase = 'ready';
    wGame.timer = 1500;
    wPlayer.targetX = null;
}

function will_update(dt) {
    if (wGame.isPaused || wGame.phase === 'stopped') return;

    let dx = 0;
    if (wKeys.ArrowLeft || wKeys.a || mTouchLeft) dx -= 1;
    if (wKeys.ArrowRight || wKeys.d || mTouchRight) dx += 1;

    let moveDistance = CONFIG.player.speed * (dt / 16.666);
    if (dx !== 0) {
        wPlayer.targetX = null;
        wPlayer.x += dx * moveDistance;
        wPlayer.facing = dx > 0 ? 'right' : 'left';
    }
    wPlayer.x = Math.max(0, Math.min(WORLD_W, wPlayer.x));

    let isMoving = (dx !== 0);
    if (isMoving) {
        tickSprite(wSprites.pWalk, dt);
        wSprites.pIdle.curr = 0;
    } else {
        tickSprite(wSprites.pIdle, dt);
        wSprites.pWalk.curr = 0;
    }
    tickSprite(wSprites.boss, dt);

    // ============================================
    // 🌟 Paste this block here: update the hit effect (auto-disables when the animation finishes)
    // ============================================
    if (wSprites.hitEffect.active) {
        wSprites.hitEffect.tick += dt;
        if (wSprites.hitEffect.tick >= wSprites.hitEffect.speed) {
            wSprites.hitEffect.tick = 0;
            wSprites.hitEffect.curr++;
            if (wSprites.hitEffect.curr >= wSprites.hitEffect.frames) {
                wSprites.hitEffect.active = false; // All 9 frames played; disable the effect
            }
        }
    }

    // ============================================
    // 🌟 New: boss auto-tracking system that follows the player
    // ============================================
    let distToPlayer = wPlayer.x - wBoss.x;
    let absDist = Math.abs(distToPlayer);

    // The boss only starts moving once the distance exceeds our configured "keep distance"
    if (absDist > CONFIG.boss.followDistance) {
        let dir = distToPlayer > 0 ? 1 : -1; // 1 means walking right, -1 means walking left
        let moveDistance = CONFIG.boss.speed * (dt / 16.666);

        // Anti-jitter handling: if the boss is nearly at the keep distance, snap into position to avoid twitching back and forth
        if (absDist - CONFIG.boss.followDistance < moveDistance) {
            wBoss.x = wPlayer.x - (dir * CONFIG.boss.followDistance);
        } else {
            wBoss.x += dir * moveDistance; // Move the boss
        }
    }

    // Keep the boss always facing the player
    wBoss.facing = distToPlayer > 0 ? 'right' : 'left';

    if (wGame.flashRed > 0) wGame.flashRed -= dt;

    if (wGame.healTimer > 0) {
        wGame.healTimer -= dt;
        if (wGame.healTimer <= 0) {
            wGame.targetHp = wGame.maxHp;
        }
    }

    if (wGame.currentHp > wGame.targetHp) {
        wGame.currentHp -= (wGame.maxHp / 500) * dt;
        if (wGame.currentHp < wGame.targetHp) wGame.currentHp = wGame.targetHp;
    } else if (wGame.currentHp < wGame.targetHp) {
        wGame.currentHp += (wGame.maxHp / 300) * dt;
        if (wGame.currentHp > wGame.targetHp) wGame.currentHp = wGame.targetHp;
    }

    if (wGame.phase !== 'victory' && wGame.phase !== 'stopped') {
        wGame.timer -= dt;
        let currPattern = WILL_PATTERNS[wGame.currentPatternIdx];

        if (wGame.phase === 'ready' && wGame.timer <= 0) {
            wGame.phase = 'warn';
            wGame.timer = CONFIG.time.warn;
            wSprites.crack.curr = 0;
            wSprites.legTop.curr = 0;
            wSprites.legBot.curr = 0;
            wSprites.crack.tick = 0;
            wSprites.legTop.tick = 0;
            wSprites.legBot.tick = 0;

            let qNumStr = wSettings.endless ? `${wGame.questionsAnswered + 1}` : `${wGame.questionsAnswered + 1}/${wGame.totalQuestions}`;
            let hintStr = will_getHintText(currPattern);
            will_updateUI(`Question ${qNumStr}`, "white", hintStr);
        }

        if (wGame.phase === 'warn' || wGame.phase === 'strike' || wGame.phase === 'idle') {
            tickSprite(wSprites.legTop, dt, false);
            tickSprite(wSprites.legBot, dt, false);
            if (currPattern.crack) tickSprite(wSprites.crack, dt, false);
        }

        if (wGame.phase === 'warn' && wGame.timer <= 0) {
            wGame.phase = 'strike';
            wGame.timer = CONFIG.time.strike;
            wGame.hasEvaluated = false;
        }
        else if (wGame.phase === 'strike') {
            if (!wGame.hasEvaluated && wSprites.legBot.curr >= 22 && wSprites.legBot.curr <= 25) {
                wGame.hasEvaluated = true;
                let currentStrike = currPattern.strikes[wGame.strikeIndex];
                let inDangerZone = false;

                currentStrike.bot.forEach(dangerX => {
                    if (Math.abs(wPlayer.x - dangerX) <= CONFIG.player.hitBot) inDangerZone = true;
                });
                currentStrike.top.forEach(dangerX => {
                    if (Math.abs(wPlayer.x - dangerX) <= CONFIG.player.hitTop) inDangerZone = true;
                });

                let isHit = currPattern.crack ? !inDangerZone : inDangerZone;

                if (isHit) {
                    // 🌟 Trigger the effect: every hit restarts playback from frame 0
                    wSprites.hitEffect.active = true;
                    wSprites.hitEffect.curr = 0;
                    wSprites.hitEffect.tick = 0;

                    wSprites.hitEffect.hitX = wPlayer.x;
                    // Also lock the Y axis, so even if the boss floats up later, the effect still explodes in place
                    wSprites.hitEffect.hitY = CONFIG.pos.floorY - 70;

                    if (currentStrike.noDeduct) {
                        wGame.flashRed = 500;
                        will_updateUI("This hit does not add to the count", "#f39c12", " ");
                    } else {
                        wGame.hits++;
                        wGame.flashRed = 500;

                        wGame.targetHp = 1204;
                        wGame.healTimer = 600;

                        const hitHud = document.getElementById('ms-hit-text');
                        if (hitHud) hitHud.innerText = `Times hit: ${wGame.hits}`;
                    }
                }
            }
            if (wGame.timer <= 0) {
                wGame.phase = 'idle';
                wGame.timer = CONFIG.time.idle;
                // 🌟 Keep this spot clean! Don't wipe the text here, so the hint can "survive" the upcoming 300ms
            }
        }
        else if (wGame.phase === 'idle' && wGame.timer <= 0) {
            // ============================================
            // 🌟 Core fix: moved here! Only wipe the text after the 300ms gap "ends", right before the next wave of spider legs comes out
            // ============================================
            let currPattern = WILL_PATTERNS[wGame.currentPatternIdx];
            let qNumStr = wSettings.endless ? `${wGame.questionsAnswered + 1}` : `${wGame.questionsAnswered + 1}/${wGame.totalQuestions}`;
            let hintStr = will_getHintText(currPattern);
            will_updateUI(`Question ${qNumStr}`, "white", hintStr);

            wGame.strikeIndex++;
            if (wGame.strikeIndex >= currPattern.strikes.length) {
                will_updateUI("✅ Question complete!", "#2ecc71", " ");
                wGame.phase = 'next_wait';
                wGame.timer = 1000;
            } else {
                wGame.phase = 'warn';
                wGame.timer = CONFIG.time.warn;
                wSprites.legTop.curr = 0;
                wSprites.legBot.curr = 0;
                wSprites.legTop.tick = 0;
                wSprites.legBot.tick = 0;
            }
        }
        else if (wGame.phase === 'next_wait' && wGame.timer <= 0) {
            will_nextQuestion();
        }
    }
}

function will_draw() {
    wCtx.clearRect(0, 0, wCanvas.width, wCanvas.height);
    wCtx.imageSmoothingEnabled = true;
    wCtx.imageSmoothingQuality = 'high';

    const renderScale = 1 * CONFIG.camera.zoom;

    let cameraX = wPlayer.x - ((wCanvas.width / renderScale) / 2);
    let maxCameraX = WORLD_W - (wCanvas.width / renderScale);
    cameraX = Math.max(0, Math.min(Math.max(0, maxCameraX), cameraX));

    let focusY = CONFIG.pos.floorY - 120;
    let cameraY = focusY - ((wCanvas.height / renderScale) / 2);
    let maxCameraY = WORLD_H - (wCanvas.height / renderScale);
    cameraY = Math.max(0, Math.min(Math.max(0, maxCameraY), cameraY));

    wCtx.save();
    wCtx.scale(renderScale, renderScale);
    wCtx.translate(-cameraX, -cameraY);

    let currPattern = WILL_PATTERNS[wGame.currentPatternIdx] || WILL_PATTERNS[0];
    let bgImg = (wGame.phase !== 'ready' && wGame.phase !== 'victory' && wGame.phase !== 'stopped' && currPattern.crack) ? wAssets.bgCrack : wAssets.bgSmooth;
    if (bgImg.complete && bgImg.naturalWidth > 0) {
        wCtx.drawImage(bgImg, 0, 0, WORLD_W, WORLD_H);
    }

    if (wGame.phase !== 'ready' && wGame.phase !== 'victory' && wGame.phase !== 'stopped' && currPattern.crack) {
        will_drawSprite(wCtx, wAssets.crack, wSprites.crack, CONFIG.pos.crackX, CONFIG.pos.crackY, CONFIG.scale.crack, false, 'center');
    }

    // 🌟 Replaced the hard-coded WORLD_CENTER with wBoss.x and added a turn-around mechanic
    let isBossFlipped = (wBoss.facing === 'right'); // Assumes your boss sprite faces left by default
    will_drawSprite(wCtx, wAssets.boss, wSprites.boss, wBoss.x, CONFIG.pos.bossY, CONFIG.scale.boss, isBossFlipped, 'bottom-center');

    if ((wGame.phase === 'warn' || wGame.phase === 'strike' || wGame.phase === 'idle') && wGame.strikeIndex < currPattern.strikes.length) {
        let currentStrike = currPattern.strikes[wGame.strikeIndex];
        currentStrike.top.forEach(xPos => {
            will_drawSprite(wCtx, wAssets.legTop, wSprites.legTop, xPos + CONFIG.pos.legTopOffsetX, CONFIG.pos.legTopY, CONFIG.scale.legTop, false, 'top-center');
        });
        currentStrike.bot.forEach(xPos => {
            will_drawSprite(wCtx, wAssets.legBot, wSprites.legBot, xPos + CONFIG.pos.legBotOffsetX, CONFIG.pos.legBotY, CONFIG.scale.legBot, false, 'bottom-center');
        });
    }

    //if (!(wGame.flashRed > 0 && Math.floor(wGame.flashRed / 100) % 2 === 0)) {
    let isMoving = (wKeys.ArrowLeft || wKeys.ArrowRight || wKeys.a || wKeys.d || mTouchLeft || mTouchRight);
    let pImg = isMoving ? wAssets.pWalk : wAssets.pIdle;
    let pCfg = isMoving ? wSprites.pWalk : wSprites.pIdle;
    let isFlipped = CONFIG.player.nativeFacingLeft ? (wPlayer.facing === 'right') : (wPlayer.facing === 'left');
    will_drawSprite(wCtx, pImg, pCfg, wPlayer.x, CONFIG.pos.floorY, CONFIG.scale.player, isFlipped, 'bottom-center');
    //}

    // ============================================
    // 🌟 Paste this block: draw the hit effect
    // ============================================
    if (wSprites.hitEffect.active) {
        // Use 'center' alignment and set the Y axis to floorY - 70 (roughly the player's body center)
        will_drawSprite(wCtx, wAssets.hitEffect, wSprites.hitEffect, wSprites.hitEffect.hitX, wSprites.hitEffect.hitY, CONFIG.scale.hitEffect, false, 'center');
    }

    wCtx.restore();

    if (wGame.phase !== 'stopped') {
        const hpBar = document.getElementById('ms-hp-bar');
        const hpText = document.getElementById('ms-hp-text');
        if (hpBar) hpBar.style.width = `${(wGame.currentHp / wGame.maxHp) * 100}%`;
        if (hpText) hpText.innerText = Math.floor(wGame.currentHp).toLocaleString();
    }

    /*if (wGame.flashRed > 0) {
        wCtx.fillStyle = 'rgba(231, 76, 60, 0.3)';
        wCtx.fillRect(0, 0, wCanvas.width, wCanvas.height);
    }*/
}

function will_gameLoop(timestamp) {
    if (typeof willGameActive !== 'undefined' && !willGameActive) return;
    if (!wLastTime) wLastTime = timestamp;
    
    const dt = timestamp - wLastTime;
    wLastTime = timestamp;

    if (dt > 0 && dt < 100) {
        will_update(dt);
    }

    will_draw();
    requestAnimationFrame(will_gameLoop);
}


// ==========================================
// 💍 Accessory Enhancement Simulator logic (ultimate clean 100% logic edition)
// ==========================================

// 1. Build the accessory database
const acc_items = [
    { name: "Select an accessory", mat: "", isPlaceholder: true },
    { name: "Dominator Pendant", img: "assets/equipment/支配者墜飾.png", embImg: "assets/equipment/紋章支配者墜飾.png", mat: "Twisted Time Fragment", matImg: "assets/equipment/扭曲的時間碎片.png" },
    { name: "Loose Control Machine Mark", img: "assets/equipment/口紅控制器標誌.png", embImg: "assets/equipment/紋章口紅控制器標誌.png", mat: "Dimmed Core Fragment", matImg: "assets/equipment/失去光芒的核心碎片.png" },
    { name: "Magic Eyepatch", img: "assets/equipment/充滿魔力的眼罩.png", embImg: "assets/equipment/紋章充滿魔力的眼罩.png", mat: "Ruined Sword Fragment", matImg: "assets/equipment/破滅的劍碎片.png" },
    { name: "Endless Terror", img: "assets/equipment/巨大的恐怖.png", embImg: "assets/equipment/紋章巨大的恐怖.png", mat: "Endless Terror", matImg: "assets/equipment/巨大的恐怖.png" },
    { name: "Black Light Slayer: Warrior", img: "assets/equipment/黑色光芒屠殺者：劍士.png", embImg: "assets/equipment/紋章黑色光芒屠殺者：劍士.png", mat: "Black Light Remnant", matImg: "assets/equipment/黑色光芒的殘骸.png" },
    { name: "Black Light Slayer: Magician", img: "assets/equipment/黑色光芒屠殺者：法師.png", embImg: "assets/equipment/紋章黑色光芒屠殺者：法師.png", mat: "Black Light Remnant", matImg: "assets/equipment/黑色光芒的殘骸.png" },
    { name: "Black Light Slayer: Bowman", img: "assets/equipment/黑色光芒屠殺者：弓箭手.png", embImg: "assets/equipment/紋章黑色光芒屠殺者：弓箭手.png", mat: "Black Light Remnant", matImg: "assets/equipment/黑色光芒的殘骸.png" },
    { name: "Black Light Slayer: Thief", img: "assets/equipment/黑色光芒屠殺者：盜賊.png", embImg: "assets/equipment/紋章黑色光芒屠殺者：盜賊.png", mat: "Black Light Remnant", matImg: "assets/equipment/黑色光芒的殘骸.png" },
    { name: "Black Light Slayer: Pirate", img: "assets/equipment/黑色光芒屠殺者：海盜.png", embImg: "assets/equipment/紋章黑色光芒屠殺者：海盜.png", mat: "Black Light Remnant", matImg: "assets/equipment/黑色光芒的殘骸.png" },
    { name: "Cursed Red Spellbook", img: "assets/equipment/被詛咒的紅魔導書.png", embImg: "assets/equipment/紋章被詛咒的紅魔導書.png", mat: "Broken Mirror Fragment", matImg: "assets/equipment/破碎的鏡子碎片.png" },
    { name: "Cursed Blue Spellbook", img: "assets/equipment/被詛咒的藍魔導書.png", embImg: "assets/equipment/紋章被詛咒的藍魔導書.png", mat: "Broken Mirror Fragment", matImg: "assets/equipment/破碎的鏡子碎片.png" },
    { name: "Source of Suffering", img: "assets/equipment/苦痛的根源.png", embImg: "assets/equipment/紋章苦痛的根源.png", mat: "Source of Suffering", matImg: "assets/equipment/苦痛的根源.png" },
    { name: "Commanding Force Earring", img: "assets/equipment/指揮官力量耳環.png", embImg: "assets/equipment/紋章指揮官力量耳環.png", mat: "Commanding Force Earring", matImg: "assets/equipment/指揮官力量耳環.png" },
    { name: "Genesis Badge", img: "assets/equipment/創世胸章.png", embImg: "assets/equipment/紋章創世胸章.png", mat: "Breath of Genesis and Destruction", matImg: "assets/equipment/創世與破壞的氣息.png" }
];

// 2. Default probability table
const acc_default_probs = [
    [100, 0, 0, 0],   // +0 » +1 
    [60, 40, 0, 0],   // +1 » +2 
    [30, 70, 0, 0],   // +2 » +3 
    [20, 80, 0, 0],   // +3 » +4 
    [16, 84, 0, 0],   // +4 » +5 
    [12, 88, 0, 0],   // +5 » +6 
    [10, 90, 0, 0],   // +6 » +7 
    [8, 92, 0, 0],    // +7 » +8
    [4, 96, 0, 0],    // +8 » +9
    [3, 97, 0, 0]     // +9 » +10
];

// 3. Emblem database
const acc_emblems = [
    "Lv.1 Cruel Emblem",
    "Lv.1 Powerful Emblem",
    "Lv.1 Holy Emblem",
    "Lv.1 Conquest Emblem",
    "Lv.1 Clever Emblem",
    "Lv.1 Sharp Emblem"
];

const acc_sfxSuccess = createDeferredAudio('assets/audio/Enchant.wav'); 
const acc_sfxFail = createDeferredAudio('assets/audio/EnchantFail.mp3');

// State variables
let acc_current_emblem = ""; 
let acc_selected_idx = 0; 
let acc_stars = 0;
let acc_attempts = 0;
let acc_successes = 0;
let acc_fails = 0;
let acc_isAnimating = false;
let acc_isMuted = false;
let acc_current_level_attempts = 0; 
let acc_stats_history = Array.from({length: 10}, () => ({ attempts: 0, fails: 0 }));

function acc_toggleSound() {
    acc_isMuted = !acc_isMuted;
    let btn = document.getElementById('btn-sound-toggle-acc');
    if (btn) {
        btn.innerText = acc_isMuted ? "🔇 Sound: Off" : "🔊 Sound: On";
        btn.className = acc_isMuted ? "btn-sound muted" : "btn-sound";
    }
    if (typeof gtag === 'function') {
        gtag('event', 'toggle_sound', { 'simulator': 'acc_enhance', 'sound_status': acc_isMuted ? 'off' : 'on' });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const selectElem = document.getElementById('acc-item-select');
    if (selectElem) {
        let html = '';
        acc_items.forEach((item, index) => {
            html += `<option value="${index}" ${index === acc_selected_idx ? 'selected' : ''}>${item.name}</option>`;
        });
        selectElem.innerHTML = html;
    }
    acc_forceStateChange();
});

function acc_forceStateChange() {
    if (acc_isAnimating) return;
    acc_selected_idx = parseInt(document.getElementById('acc-item-select').value) || 0;
    
    let starSel = document.getElementById('acc-star-select');

    if (acc_items[acc_selected_idx].isPlaceholder) {
        acc_stars = 0;
        acc_current_emblem = "";
        if (starSel) starSel.value = "0";
    } else {
        acc_stars = parseInt(starSel ? starSel.value : 0) || 0;
        acc_current_emblem = ""; 
    }

    if (acc_stars < 10 && starSel) {
        let opt10 = starSel.querySelector('option[value="10"]');
        if (opt10) opt10.remove();
    }

    acc_current_level_attempts = 0;

    if (acc_stars < 10) {
        let inS = document.getElementById('acc-in-s');
        let inM = document.getElementById('acc-in-m');
        let inD = document.getElementById('acc-in-d');
        let inR = document.getElementById('acc-in-r');
        
        if (inS) inS.value = acc_default_probs[acc_stars][0];
        if (inM) inM.value = acc_default_probs[acc_stars][1];
        if (inD) inD.value = acc_default_probs[acc_stars][2];
        if (inR) inR.value = acc_default_probs[acc_stars][3];
    }
    acc_updateUI();
}

function acc_customProbChange() {
    let inS = document.getElementById('acc-in-s');
    if (inS && inS.value !== "") {
        let val = parseFloat(inS.value);
        if (val > 100) {
            inS.value = 100; // Values above 100 are forced back down to 100
        } else if (val < 0) {
            inS.value = 0;   // Prevent players from entering negative numbers to break things
        }
    }
    acc_updateUI();
}

function acc_updateUI() {
    let item = acc_items[acc_selected_idx];
    const statDetailElem = document.getElementById('acc-stat-detail');
    const nameDisp = document.getElementById('acc-equip-name-display');
    const matDisp = document.getElementById('acc-mat-name-display'); 
    const lvTextElem = document.getElementById('acc-ui-lv-text'); 

    if (item.isPlaceholder) {
        if (nameDisp) { nameDisp.innerText = "Base"; nameDisp.className = 'equip-name acc-equip-placeholder'; nameDisp.style.color = ''; }
        if (matDisp) { matDisp.innerText = "Material"; matDisp.className = 'equip-name acc-equip-placeholder'; matDisp.style.color = ''; }

        document.getElementById('acc-ui-img-main').src = "";
        document.getElementById('acc-ui-img-mat').src = "";
        
        let starOverlay = document.getElementById('acc-overlay-star');
        if (starOverlay) starOverlay.parentElement.style.display = 'none';
        if (document.getElementById('acc-star-select')) document.getElementById('acc-star-select').value = "0";
        
        if (lvTextElem) lvTextElem.innerHTML = `<span>-</span> <span class="acc-lv-arrow">»</span> <span class="lv-next" style="color: #f3724c;">-</span>`;
        
        if (statDetailElem) {
            statDetailElem.style.removeProperty('flex-direction');
            statDetailElem.style.removeProperty('align-items');
            statDetailElem.style.removeProperty('justify-content');
            statDetailElem.style.removeProperty('gap');
            statDetailElem.innerHTML = `
                <div class="acc-placeholder-text">
                    <div class="acc-placeholder-main">You can use two identical accessories to enhance Starforce stats.</div>
                    <div class="acc-placeholder-sub">Check the info in the menu above for detailed conditions.</div>
                </div>`;
        }

        ['s', 'm', 'd', 'r'].forEach(id => {
            if (document.getElementById(`acc-ui-prob-${id}`)) document.getElementById(`acc-ui-prob-${id}`).innerText = "-";
            if (document.getElementById(`acc-in-${id}`)) document.getElementById(`acc-in-${id}`).value = "0";
        });

        if (document.getElementById('btn-acc-action')) document.getElementById('btn-acc-action').disabled = true;
        let statsContainer = document.getElementById('acc-stats-container');
        if (statsContainer) statsContainer.innerHTML = "";
        return; 
    }

    if (nameDisp) { nameDisp.innerText = item.name; nameDisp.classList.remove('acc-equip-placeholder'); }
    if (matDisp) { matDisp.innerHTML = `${item.mat}`; matDisp.classList.remove('acc-equip-placeholder'); }
    
    let starOverlay = document.getElementById('acc-overlay-star');
    if (acc_stars >= 10) {
        document.getElementById('acc-ui-img-main').src = item.embImg;
        if (starOverlay) { starOverlay.parentElement.style.display = 'flex'; starOverlay.innerText = 'M'; }
    } else {
        document.getElementById('acc-ui-img-main').src = item.img;
        if (starOverlay) { starOverlay.parentElement.style.display = 'flex'; starOverlay.innerText = acc_stars; }
    }
    
    document.getElementById('acc-ui-img-mat').src = item.matImg;
    document.getElementById('acc-ui-img-main').style.display = '';
    document.getElementById('acc-ui-img-mat').style.display = '';

    let starSel = document.getElementById('acc-star-select');
    if (starSel) {
        if (acc_stars === 10 && !starSel.querySelector('option[value="10"]')) {
            starSel.insertAdjacentHTML('beforeend', `<option value="10">+ 10</option>`);
        }
        starSel.value = acc_stars;
    }
    
    let nextStarText = acc_stars >= 10 ? "MAX" : `+${acc_stars + 1}`;
    if (lvTextElem) lvTextElem.innerHTML = `+<span id="acc-star-curr">${acc_stars}</span> <span class="acc-lv-arrow">»</span> <span class="lv-next" style="color: #f3724c;"><span id="acc-star-next">${nextStarText}</span></span>`;

    let isCmd = (item.name === "Commanding Force Earring" || item.name === "Genesis Badge");
    let cumulative_normal = [0, 195000, 520000, 1170000, 2340000, 3900000, 5460000, 7020000, 8580000, 10140000, 11700000];
    let cumulative_cmd = [0, 292500, 780000, 1755000, 3510000, 5850000, 8190000, 10530000, 12870000, 15210000, 17550000];
    let inc_normal = [195000, 325000, 650000, 1170000, 1560000, 1560000, 1560000, 1560000, 1560000, 1560000];
    let inc_cmd = [292500, 487500, 975000, 1755000, 2340000, 2340000, 2340000, 2340000, 2340000, 2340000];

    let current_cumulative = isCmd ? cumulative_cmd[acc_stars] : cumulative_normal[acc_stars];
    let increase = (acc_stars < 10) ? (isCmd ? inc_cmd[acc_stars] : inc_normal[acc_stars]) : 0;
    let total_curr = current_cumulative + increase; 
    
    if (statDetailElem) {
        statDetailElem.style.setProperty('flex-direction', 'column', 'important');
        statDetailElem.style.setProperty('align-items', 'flex-start', 'important');
        statDetailElem.style.setProperty('justify-content', 'center', 'important');
        statDetailElem.style.setProperty('gap', '8px', 'important');

        let statHtml = `
            <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                <span class="acc-stat-title">Max Damage</span>
                <div class="acc-stat-values">
                    <span class="acc-stat-total">${total_curr.toLocaleString()}</span>
                    <span class="acc-stat-base">(${current_cumulative.toLocaleString()} + ${increase.toLocaleString()})</span>
                    ${acc_stars < 10 ? `<span class="acc-stat-up">(▲${increase.toLocaleString()})</span>` : ''}
                </div>
            </div>`;

        if (acc_stars >= 10 && acc_current_emblem) {
            statHtml += `
            <div style="width: 100%; display: flex; justify-content: flex-start; align-items: center;">
                <span class="acc-stat-title" style="color: #4a5468; display: flex; align-items: center;">
                    <svg style="width:16px; height:16px; margin-right:6px;" viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="4" fill="#636e82"/>
                        <path d="M12 6.5 L17.5 12 L12 17.5 L6.5 12 Z" fill="none" stroke="#fff" stroke-width="1.8"/>
                        <circle cx="12" cy="12" r="2.5" fill="#fff"/>
                    </svg>
                    ${acc_current_emblem}
                </span> 
            </div>`;
        }
        statDetailElem.innerHTML = statHtml;
    }

    let inS = document.getElementById('acc-in-s');
    let inM = document.getElementById('acc-in-m');
    let inD = document.getElementById('acc-in-d');
    let inR = document.getElementById('acc-in-r');

    let p_s = inS ? parseFloat(inS.value) || 0 : 0;
    let p_m = Math.max(0, 100 - p_s); 
    let p_d = inD ? parseFloat(inD.value) || 0 : 0;
    let p_r = inR ? parseFloat(inR.value) || 0 : 0;

    if (acc_stars >= 10) { p_s = 0; p_m = 0; p_d = 0; p_r = 0; }

    if (inM && acc_stars < 10) inM.value = p_m.toFixed(0); 

    if (document.getElementById('acc-ui-prob-s')) document.getElementById('acc-ui-prob-s').innerText = p_s.toFixed(2) + "%";
    if (document.getElementById('acc-ui-prob-m')) document.getElementById('acc-ui-prob-m').innerText = p_m.toFixed(2) + "%";
    if (document.getElementById('acc-ui-prob-d')) document.getElementById('acc-ui-prob-d').innerText = p_d.toFixed(2) + "%";
    if (document.getElementById('acc-ui-prob-r')) document.getElementById('acc-ui-prob-r').innerText = p_r.toFixed(2) + "%";

    if (document.getElementById('btn-acc-action')) document.getElementById('btn-acc-action').disabled = (acc_stars >= 10 || acc_isAnimating);

    let statsContainer = document.getElementById('acc-stats-container');
    if (statsContainer && !item.isPlaceholder) {
        let statsHtmlContent = `
            <div class="acc-stats-header">
                <div>Per-star usage <span class="acc-stats-hint">(hidden until attempted)</span></div>
                <div class="acc-stats-hint-ev">Theoretical Expected</div>
            </div>
            <div class="acc-stats-body">
        `;
        
        for (let i = 0; i < 10; i++) {
            let s_rate = acc_default_probs[i][0];
            let ev = s_rate > 0 ? (100 / s_rate).toFixed(2) : "∞";
            let hist = acc_stats_history[i];
            
            if (hist.attempts > 0 || i === acc_stars) {
                let isCurrent = (i === acc_stars) ? 'current-lv' : '';
                
                statsHtmlContent += `
                <div class="acc-stat-hist-row ${isCurrent}">
                    <div class="acc-hist-lv"><span class="lv-num">${i}</span><span class="arr">»</span><span class="lv-next-num">${i+1}</span></div>
                    <div class="acc-hist-main">Attempts: <span class="val-try">${hist.attempts}</span></div>
                    <div class="acc-hist-ev">${ev}</div>
                </div>`;
            }
        }
        statsHtmlContent += `</div>
        <div class="acc-stats-footer">
            <span>Total attempts: <span class="val-try">${acc_attempts}</span></span>
            <span>Fails: <span class="val-fail">${acc_fails}</span></span>
        </div>`;
        
        statsContainer.innerHTML = statsHtmlContent;
    }
}

function acc_executeEnhance() {
    if (acc_items[acc_selected_idx].isPlaceholder || acc_isAnimating || acc_stars >= 10) return;
    acc_isAnimating = true;

    let inS = document.getElementById('acc-in-s');
    let p_s = inS ? parseFloat(inS.value) || 0 : 0;

    let roll = Math.random() * 100;
    let isSuccess = false, isMaintain = false, isDecrease = false, isReset = false;

    if (roll < p_s) { isSuccess = true; }
    else { isMaintain = true; }

    acc_attempts++;
    acc_current_level_attempts++;
    let oldStar = acc_stars;
    
    if (oldStar < 10) {
        acc_stats_history[oldStar].attempts++;
        if (!isSuccess) {
            acc_stats_history[oldStar].fails++;
        }
    }
    
    if (!acc_isMuted) {
        let sfx = isSuccess ? acc_sfxSuccess : acc_sfxFail;
        sfx.currentTime = 0;
        sfx.play().catch(e => console.log("Sound not enabled", e));
    }

    let animOverlay = document.getElementById('acc-anim-overlay');
    
    if (animOverlay) {
        animOverlay.style.display = '';
        animOverlay.classList.add('active');

        setTimeout(() => {
            animOverlay.classList.remove('active');
            
            if (isSuccess) { 
                acc_stars++; acc_successes++; 
                if (acc_stars === 10) {
                    acc_current_emblem = acc_emblems[Math.floor(Math.random() * acc_emblems.length)];
                }
            }
            else if (isMaintain) { acc_fails++; }
            
            let statusObj = { isSuccess, isMaintain, isDecrease, isReset };
            acc_showResult(statusObj, oldStar, acc_stars);
        }, 200); 
    } else {
        if (isSuccess) { 
            acc_stars++; acc_successes++; 
            if (acc_stars === 10) acc_current_emblem = acc_emblems[Math.floor(Math.random() * acc_emblems.length)];
        }
        else if (isMaintain) { acc_fails++; }
        
        let statusObj = { isSuccess, isMaintain, isDecrease, isReset };
        acc_showResult(statusObj, oldStar, acc_stars);
    }

    if (typeof gtag === 'function') {
        gtag('event', 'use_simulator', { 'simulator_name': 'acc_enhance' });
    }
}

function acc_showResult(statusObj, oldStar, newStar) {
    let modal = document.getElementById('acc-result-modal');
    if (!modal) return;

    let titleElem = document.getElementById('acc-m-title');
    let colorHex = "#4a5468"; 
    let titleStr = "";

    if (statusObj.isSuccess) { titleStr = "Enhancement Success"; colorHex = "#4a5468"; }
    else if (statusObj.isMaintain) { titleStr = "Level Maintained"; colorHex = "#4a5468"; }
    else if (statusObj.isDecrease) { titleStr = "Enhancement Decreased"; colorHex = "#c0392b"; }
    else if (statusObj.isReset) { titleStr = "Equipment Destroyed"; colorHex = "#8e44ad"; }

    titleElem.innerText = titleStr;
    titleElem.style.backgroundColor = colorHex;

    let item = acc_items[acc_selected_idx];
    let isCmd = (item.name === "Commanding Force Earring" || item.name === "Genesis Badge");
    let cumulative_normal = [0, 195000, 520000, 1170000, 2340000, 3900000, 5460000, 7020000, 8580000, 10140000, 11700000];
    let cumulative_cmd = [0, 292500, 780000, 1755000, 3510000, 5850000, 8190000, 10530000, 12870000, 15210000, 17550000];
    let inc_normal = [195000, 325000, 650000, 1170000, 1560000, 1560000, 1560000, 1560000, 1560000, 1560000];
    let inc_cmd = [292500, 487500, 975000, 1755000, 2340000, 2340000, 2340000, 2340000, 2340000, 2340000];

    let emblemHtml = '';
    if (newStar >= 10 && acc_current_emblem) {
        emblemHtml = `
        <div style="width: 100%; display: flex; justify-content: flex-start; align-items: center; margin-top: 8px;">
            <span class="acc-stat-title" style="color: #4a5468; display: flex; align-items: center;">
                <svg style="width:16px; height:16px; margin-right:6px;" viewBox="0 0 24 24">
                    <rect x="2" y="2" width="20" height="20" rx="4" fill="#636e82"/>
                    <path d="M12 6.5 L17.5 12 L12 17.5 L6.5 12 Z" fill="none" stroke="#fff" stroke-width="1.8"/>
                    <circle cx="12" cy="12" r="2.5" fill="#fff"/>
                </svg>
                ${acc_current_emblem}
            </span> 
        </div>`;
    }

    let statHtml = '';
    if (statusObj.isSuccess) {
        let oldCumulative = isCmd ? cumulative_cmd[oldStar] : cumulative_normal[oldStar];
        let increase = isCmd ? inc_cmd[oldStar] : inc_normal[oldStar];
        let newTotal = isCmd ? cumulative_cmd[newStar] : cumulative_normal[newStar];
        
        statHtml = `
            <div class="acc-stat-container acc-modal-stat">
                <div class="acc-stat-wrapper" style="flex-direction: column; align-items: flex-start; gap: 0;">
                    <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                        <span class="acc-stat-title">Max Damage</span>
                        <div class="acc-stat-values">
                            <span class="acc-stat-total">${newTotal.toLocaleString()}</span>
                            <span class="acc-stat-base">(${oldCumulative.toLocaleString()} + ${increase.toLocaleString()})</span>
                            <span class="acc-stat-up">(▲${increase.toLocaleString()})</span>
                        </div>
                    </div>
                    ${emblemHtml}
                </div>
            </div>`;
    } else {
        let currentCumulative = isCmd ? cumulative_cmd[newStar] : cumulative_normal[newStar];
        
        statHtml = `
            <div class="acc-stat-container acc-modal-stat">
                <div class="acc-stat-wrapper" style="flex-direction: column; align-items: flex-start; gap: 0;">
                    <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                        <span class="acc-stat-title">Max Damage</span>
                        <div class="acc-stat-values">
                            <span class="acc-stat-total">${currentCumulative.toLocaleString()}</span>
                            <span class="acc-stat-base">(${currentCumulative.toLocaleString()} + 0)</span>
                        </div>
                    </div>
                    ${emblemHtml}
                </div>
            </div>`;
    }
    
    if (document.getElementById('acc-m-white-mid')) document.getElementById('acc-m-white-mid').innerHTML = statHtml;

    let mImg = document.getElementById('acc-m-img');
    let mStarTag = document.getElementById('acc-m-star-tag');

    if (newStar >= 10) {
        if (mImg) mImg.src = item.embImg;
        if (mStarTag) {
            mStarTag.parentElement.style.display = 'flex';
            mStarTag.innerText = 'M';
        }
    } else {
        if (mImg) mImg.src = item.img;
        if (mStarTag) {
            mStarTag.parentElement.style.display = 'flex';
            mStarTag.innerText = newStar;
        }
    }
    
    if (mImg) mImg.style.display = ''; 
    if (document.getElementById('acc-m-equip-name')) document.getElementById('acc-m-equip-name').innerText = item.name;
    
    let attemptsElem = document.getElementById('acc-m-attempts-text');
    if (attemptsElem) {
        attemptsElem.innerHTML = `Total attempts: <span class="acc-m-attempts-num">${acc_current_level_attempts}</span>`;
    }

    if (document.getElementById('acc-m-old-star')) document.getElementById('acc-m-old-star').innerText = oldStar;
    if (document.getElementById('acc-m-new-star')) document.getElementById('acc-m-new-star').innerText = newStar;
    
    let newColor = (statusObj.isSuccess || statusObj.isMaintain) ? "#f3724c" : (statusObj.isDecrease || statusObj.isReset ? "#c0392b" : "#7f8c8d");
    if (document.getElementById('acc-m-new-color')) document.getElementById('acc-m-new-color').style.color = newColor;

    if (oldStar !== newStar) {
        acc_current_level_attempts = 0; 
        if (newStar < 10) {
            let inS = document.getElementById('acc-in-s');
            let inM = document.getElementById('acc-in-m');
            let inD = document.getElementById('acc-in-d');
            let inR = document.getElementById('acc-in-r');
            if(inS) inS.value = acc_default_probs[newStar][0];
            if(inM) inM.value = acc_default_probs[newStar][1];
            if(inD) inD.value = acc_default_probs[newStar][2];
            if(inR) inR.value = acc_default_probs[newStar][3];
        }
    }

    modal.classList.add('active');
    acc_updateUI();
}

function acc_closeResult() {
    let modal = document.getElementById('acc-result-modal');
    if (modal) modal.classList.remove('active');
    acc_isAnimating = false;
    acc_updateUI();
}

function acc_reset() {
    if (acc_isAnimating) return;
    acc_stars = 0;
    acc_attempts = 0;
    acc_successes = 0;
    acc_fails = 0;
    acc_current_emblem = ""; 
    acc_current_level_attempts = 0;
    acc_stats_history = Array.from({length: 10}, () => ({ attempts: 0, fails: 0 }));
    
    let starSel = document.getElementById('acc-star-select');
    if (starSel) {
        let opt10 = starSel.querySelector('option[value="10"]');
        if (opt10) opt10.remove(); 
        starSel.value = "0";
    }
    acc_forceStateChange();
}

// ==========================================
// 🛡️ Emblem Enhancement Simulator logic (Emblem Enhance)
// ==========================================

// 1. Stat database (Lv 1 ~ 15)
const emb_stats_data = [
    { lv: 1, maxDmg: 0, critDmg: 5.0 },
    { lv: 2, maxDmg: 0, critDmg: 8.0 },
    { lv: 3, maxDmg: 0, critDmg: 11.0 },
    { lv: 4, maxDmg: 0, critDmg: 15.0 },
    { lv: 5, maxDmg: 0, critDmg: 20.0 },
    { lv: 6, maxDmg: 100000, critDmg: 20.8 },
    { lv: 7, maxDmg: 250000, critDmg: 21.6 },
    { lv: 8, maxDmg: 420000, critDmg: 22.4 },
    { lv: 9, maxDmg: 600000, critDmg: 23.2 },
    { lv: 10, maxDmg: 960000, critDmg: 24.0 },
    { lv: 11, maxDmg: 1710000, critDmg: 24.8 },
    { lv: 12, maxDmg: 2760000, critDmg: 25.6 },
    { lv: 13, maxDmg: 4260000, critDmg: 26.4 },
    { lv: 14, maxDmg: 6660000, critDmg: 27.2 },
    { lv: 15, maxDmg: 12000000, critDmg: 28.0 }
];

// 2. Upgrade rate & material database (cost of upgrading "to" that level)
const emb_rate_data = [
    { baseRate: 80, maxMat: 2, matName: "Emblem Trace" },       // 1->2
    { baseRate: 60, maxMat: 2, matName: "Emblem Trace" },       // 2->3
    { baseRate: 30, maxMat: 4, matName: "Emblem Trace" },       // 3->4
    { baseRate: 20, maxMat: 5, matName: "Emblem Trace" },       // 4->5
    { baseRate: 20, maxMat: 5, matName: "Emblem Trace" },       // 5->6
    { baseRate: 15, maxMat: 5, matName: "Emblem Trace" },       // 6->7
    { baseRate: 100, maxMat: 1, matName: "Chaos Emblem Trace" },   // 7->8
    { baseRate: 100, maxMat: 1, matName: "Chaos Emblem Trace" },   // 8->9
    { baseRate: 50, maxMat: 2, matName: "Chaos Emblem Trace" },    // 9->10
    { baseRate: 25, maxMat: 3, matName: "Chaos Emblem Trace" },    // 10->11
    { baseRate: 20, maxMat: 3, matName: "Chaos Emblem Trace" },    // 11->12
    { baseRate: 15, maxMat: 3, matName: "Chaos Emblem Trace" },    // 12->13
    { baseRate: 10, maxMat: 4, matName: "Chaos Emblem Trace" },    // 13->14
    { baseRate: 5, maxMat: 6, matName: "Chaos Emblem Trace" }      // 14->15
];

// Asset filenames stay in Chinese; matName is the English display label.
const emb_mat_assets = {
    "Emblem Trace": { item: "assets/emblem/Item_紋章的痕跡.png", icon: "assets/emblem/icon_紋章的痕跡.png" },
    "Chaos Emblem Trace": { item: "assets/emblem/Item_混沌紋章的痕跡.png", icon: "assets/emblem/icon_混沌紋章的痕跡.png" }
};

const emb_sfxSuccess = createDeferredAudio('assets/audio/Enchant.wav'); 
const emb_sfxFail = createDeferredAudio('assets/audio/Enchant.wav'); // TODO: swap this file name if a failure sound becomes available

// State variables
let emb_lv = 1; 
let emb_mat_count = 1;
let emb_premium_mat_count = 0;
let emb_isAnimating = false;
let emb_attempts = 0;
let emb_successes = 0;
let emb_fails = 0;
let emb_current_level_attempts = 0;
let emb_mats_normal_used = 0;
let emb_mats_chaos_used = 0;
let emb_mats_premium_used = 0;
let emb_isMuted = false; 
let emb_stats_history = Array.from({length: 15}, () => ({
    attempts: 0,
    fails: 0,
    mats: 0,
    premiumMats: 0,
    lastMatCount: 1,
    lastPremiumCount: 0
}));

function emb_toggleSound() {
    emb_isMuted = !emb_isMuted;
    let btn = document.getElementById('btn-sound-toggle-emb');
    if (btn) {
        btn.innerText = emb_isMuted ? "🔇 Sound: Off" : "🔊 Sound: On";
        btn.className = emb_isMuted ? "btn-sound muted" : "btn-sound";
    }
    if (typeof gtag === 'function') {
        gtag('event', 'toggle_sound', { 'simulator': 'emb_enhance', 'sound_status': emb_isMuted ? 'off' : 'on' });
    }
}

document.addEventListener('DOMContentLoaded', () => { emb_updateUI(); });

function emb_forceStateChange() {
    if (emb_isAnimating) return;
    
    let selectElem = document.getElementById('emb-lv-select');
    if (!selectElem) return; // Added sanity check

    emb_lv = parseInt(selectElem.value) || 1;
    
    // If the manually selected level is below 15, make sure Lv.15 is not in the dropdown
    if (emb_lv < 15) {
        let opt15 = selectElem.querySelector('option[value="15"]');
        if (opt15) opt15.remove();
    }
    
    emb_mat_count = emb_lv >= 7 ? 0 : 1;
    emb_premium_mat_count = 0;
    emb_current_level_attempts = 0;
    emb_updateUI();
}

function emb_getMaxPremiumMat(rateInfo = emb_rate_data[emb_lv - 1]) {
    if (!rateInfo || emb_lv < 7 || emb_lv >= 15) return 0;
    const remainingRate = Math.max(0, 100 - (rateInfo.baseRate * emb_mat_count));
    return Math.ceil(remainingRate / rateInfo.baseRate);
}

// ==========================================
// 🔄 Emblem simulator: update the UI (final clean edition)
// ==========================================
function emb_updateUI() {
    let selectElem = document.getElementById('emb-lv-select');
    if (selectElem) {
        // Dynamically unlock the Lv.15 option
        if (emb_lv === 15 && !selectElem.querySelector('option[value="15"]')) {
            selectElem.insertAdjacentHTML('beforeend', `<option value="15">Lv.15</option>`);
        }
        selectElem.value = emb_lv; // Set the currently selected value
    }
    
    let currData = emb_stats_data[emb_lv - 1];
    let nextData = emb_lv < 15 ? emb_stats_data[emb_lv] : currData;
    
    // Update the on-screen values
    if (document.getElementById('emb-ui-curr-lv')) document.getElementById('emb-ui-curr-lv').innerText = emb_lv;
    
    let diamondLvElem = document.getElementById('emb-ui-diamond-lv');
    let diamondBadgeElem = document.getElementById('emb-ui-diamond-badge');
    
    if (diamondLvElem) diamondLvElem.innerText = emb_lv;
    if (diamondBadgeElem) {
        let doubleClass = emb_lv >= 10 ? ' is-double' : '';
        diamondBadgeElem.className = 'emb-diamond-badge ' + (emb_lv >= 8 ? 'emb-bg-purple' : 'emb-bg-blue') + doubleClass;
    }
    
    let nextLvElem = document.getElementById('emb-ui-next-lv');
    if (nextLvElem) nextLvElem.innerText = emb_lv >= 15 ? "MAX" : (emb_lv + 1);
    
    let statHtml = '';
    if (nextData.maxDmg > 0 || currData.maxDmg > 0) {
        let increase = nextData.maxDmg - currData.maxDmg;
        statHtml += `
            <div class="emb-stat-item">
                <span class="emb-stat-label">Max Damage</span>
                <span class="emb-stat-val">
                    ${nextData.maxDmg.toLocaleString()}
                    ${emb_lv < 15 ? `(<span class="emb-val-highlight">▲${increase.toLocaleString()}</span>)` : ''}
                </span>
            </div>`;
    }
    
    let critInc = (nextData.critDmg - currData.critDmg).toFixed(1);
    statHtml += `
        <div class="emb-stat-item">
            <span class="emb-stat-label">Critical Damage</span>
            <span class="emb-stat-val">
                ${nextData.critDmg.toFixed(1)}%
                ${emb_lv < 15 ? `(<span class="emb-val-highlight">▲${critInc}%</span>)` : ''}
            </span>
        </div>`;
        
    if (document.getElementById('emb-ui-stat-list')) document.getElementById('emb-ui-stat-list').innerHTML = statHtml;

    let btnAction = document.getElementById('btn-emb-action');
    let ctrlWrap = document.getElementById('emb-ui-controller-wrap');
    let maxMatBtn = document.getElementById('emb-ui-mat-max-btn');
    let premiumRow = document.getElementById('emb-ui-premium-row');
    let premiumCtrl = document.getElementById('emb-ui-premium-controller');
    const setPremiumDisabled = (disabled) => {
        if (premiumRow) {
            premiumRow.hidden = false;
            premiumRow.classList.toggle('is-disabled', disabled);
            premiumRow.setAttribute('aria-disabled', String(disabled));
        }
        if (premiumCtrl) {
            premiumCtrl.classList.toggle('disabled', disabled);
            premiumCtrl.querySelectorAll('button').forEach(button => {
                button.disabled = disabled;
            });
        }
    };
    
    if (emb_lv >= 15) {
        if (document.getElementById('emb-ui-prob-s')) document.getElementById('emb-ui-prob-s').innerText = "0%";
        if (document.getElementById('emb-ui-prob-m')) document.getElementById('emb-ui-prob-m').innerText = "0%";
        if (ctrlWrap) ctrlWrap.classList.add('disabled');
        if (maxMatBtn) maxMatBtn.hidden = true;
        emb_premium_mat_count = 0;
        if (document.getElementById('emb-ui-premium-curr')) {
            document.getElementById('emb-ui-premium-curr').innerText = "0";
        }
        setPremiumDisabled(true);
        if (btnAction) btnAction.disabled = true;
    } else {
        let rateInfo = emb_rate_data[emb_lv - 1];
        if (document.getElementById('emb-ui-img-mat')) document.getElementById('emb-ui-img-mat').src = emb_mat_assets[rateInfo.matName].item;
        if (maxMatBtn) maxMatBtn.hidden = rateInfo.matName === "Chaos Emblem Trace";
        
        const premiumAvailable = emb_lv >= 7;
        const maxPremiumMat = premiumAvailable ? emb_getMaxPremiumMat(rateInfo) : 0;
        emb_premium_mat_count = Math.min(emb_premium_mat_count, maxPremiumMat);

        setPremiumDisabled(!premiumAvailable || maxPremiumMat === 0);
        if (document.getElementById('emb-ui-premium-curr')) {
            document.getElementById('emb-ui-premium-curr').innerText = emb_premium_mat_count;
        }

        const normalSuccessRate = Math.min(100, rateInfo.baseRate * emb_mat_count);
        const premiumSuccessRate = Math.min(
            100 - normalSuccessRate,
            rateInfo.baseRate * emb_premium_mat_count
        );
        let successRate = normalSuccessRate + premiumSuccessRate;
        let maintainRate = 100 - successRate;
        
        if (document.getElementById('emb-ui-prob-s')) {
            document.getElementById('emb-ui-prob-s').innerHTML = emb_premium_mat_count > 0
                ? `<span class="emb-rate-success-main">${successRate}</span><span class="emb-rate-breakdown emb-rate-formula">(${normalSuccessRate}+<span class="emb-rate-premium-value">${premiumSuccessRate}</span>)</span><span class="emb-rate-percent">%</span>`
                : `<span class="emb-rate-success-main">${successRate}</span><span class="emb-rate-percent">%</span>`;
        }
        if (document.getElementById('emb-ui-prob-m')) document.getElementById('emb-ui-prob-m').innerText = maintainRate + "%";
        
        if (document.getElementById('emb-ui-mat-curr')) document.getElementById('emb-ui-mat-curr').innerText = emb_mat_count;
        if (document.getElementById('emb-ui-mat-max')) document.getElementById('emb-ui-mat-max').innerText = rateInfo.maxMat;
        
        if (ctrlWrap) ctrlWrap.classList.remove('disabled');
        if (btnAction) btnAction.disabled = (emb_mat_count + emb_premium_mat_count) === 0;
    }

    // 📊 Render the dynamic stats panel below
    let statsContainer = document.getElementById('emb-stats-container');
    if (statsContainer) {
        let statsHtmlContent = `
            <div class="acc-stats-header">
                <div>Per-level usage <span class="acc-stats-hint">(hidden until attempted)</span></div>
                <div class="acc-stats-hint-ev">Current Expected</div>
            </div>
            <div class="acc-stats-body">
        `;
        
        for (let i = 1; i < 15; i++) {
            let hist = emb_stats_history[i];
            let rateInfo = emb_rate_data[i - 1];
            
            let matToUse = (i === emb_lv) ? emb_mat_count : hist.lastMatCount;
            let premiumToUse = (i === emb_lv) ? emb_premium_mat_count : hist.lastPremiumCount;
            let totalMatToUse = matToUse + premiumToUse;
            let currentSuccessRate = Math.min(100, rateInfo.baseRate * totalMatToUse); 
            
            let evText = "∞";
            if (currentSuccessRate > 0) {
                let evAttempts = 100 / currentSuccessRate; 
                let evMats = evAttempts * totalMatToUse;
                
                // Single-line expected value, no <br>
                evText = `${evAttempts.toFixed(1)} tries <span style="font-size: 11px; color:#888;">(~${evMats.toFixed(1)} mats)</span>`;
            }
            
            if (hist.attempts > 0 || i === emb_lv) {
                let isCurrent = (i === emb_lv) ? 'current-lv' : '';
                const standardMatsUsed = Math.max(0, hist.mats - hist.premiumMats);
                const materialParts = [];

                if (standardMatsUsed > 0) {
                    materialParts.push(`
                        <span class="emb-hist-material-item" title="${rateInfo.matName}">
                            <img src="${emb_mat_assets[rateInfo.matName].icon}" alt="${rateInfo.matName}" onerror="this.style.display='none'">
                            <strong>${standardMatsUsed}</strong>
                        </span>
                    `);
                }

                if (hist.premiumMats > 0) {
                    materialParts.push(`
                        <span class="emb-hist-material-item" title="Premium Chaos Emblem Trace">
                            <img src="assets/emblem/icon_優質混沌紋章的痕跡.png" alt="Premium Chaos Emblem Trace" onerror="this.style.display='none'">
                            <strong>${hist.premiumMats}</strong>
                        </span>
                    `);
                }

                const materialUsageHtml = materialParts.length > 0
                    ? materialParts.join('<span class="emb-hist-material-plus">+</span>')
                    : '<span class="emb-hist-empty">None used yet</span>';
                
                // 🌟 1. Change the grid to 1fr auto 1fr (equal sides, auto-sized center)
                statsHtmlContent += `
                <div class="acc-stat-hist-row ${isCurrent}" style="grid-template-columns: 1fr auto 1fr; align-items: center;">
                    
                    <div class="acc-hist-lv" style="text-align: left;"><span class="lv-num">${i}</span><span class="arr">»</span><span class="lv-next-num">${i+1}</span></div>
                    
                    <div class="acc-hist-main emb-hist-materials" style="text-align: center;">${materialUsageHtml}</div>
                    
                    <div class="acc-hist-ev" style="text-align: right;">${evText}</div>
                    
                </div>`;
            }
        }
        
        // 🌟 Attempts/successes/fails removed entirely; keep only the centered material summary
        statsHtmlContent += `</div>
        <div class="emb-material-summary">
            <div>Normal Traces: <span style="color: #f3724c; font-size: 16px;">${emb_mats_normal_used}</span></div>
            <div>Chaos Traces: <span style="color: #8e44ad; font-size: 16px;">${emb_mats_chaos_used}</span></div>
            <div>Premium Chaos: <span style="color: #d49a13; font-size: 16px;">${emb_mats_premium_used}</span></div>
        </div>`;
        
        statsContainer.innerHTML = statsHtmlContent;
    }
}

function emb_changeMat(amount) {
    if (emb_lv >= 15 || emb_isAnimating) return;
    let max = emb_rate_data[emb_lv - 1].maxMat;
    let min = emb_lv >= 7 ? 0 : 1;
    emb_mat_count += amount;
    if (emb_mat_count < min) emb_mat_count = min;
    if (emb_mat_count > max) emb_mat_count = max;
    emb_premium_mat_count = Math.min(emb_premium_mat_count, emb_getMaxPremiumMat());
    emb_updateUI();
}

function emb_setMaxMat() {
    if (emb_lv >= 15 || emb_isAnimating) return;
    emb_mat_count = emb_rate_data[emb_lv - 1].maxMat;
    emb_premium_mat_count = Math.min(emb_premium_mat_count, emb_getMaxPremiumMat());
    emb_updateUI();
}

function emb_changePremiumMat(amount) {
    if (emb_lv < 7 || emb_lv >= 15 || emb_isAnimating) return;
    const max = emb_getMaxPremiumMat();
    emb_premium_mat_count += amount;
    if (emb_premium_mat_count < 0) emb_premium_mat_count = 0;
    if (emb_premium_mat_count > max) emb_premium_mat_count = max;
    emb_updateUI();
}

function emb_setMaxPremiumMat() {
    if (emb_lv < 7 || emb_lv >= 15 || emb_isAnimating) return;
    emb_premium_mat_count = emb_getMaxPremiumMat();
    emb_updateUI();
}


function emb_executeEnhance() {
    if (emb_lv >= 15 || emb_isAnimating || (emb_mat_count + emb_premium_mat_count) <= 0) return;
    emb_isAnimating = true;

    let rateInfo = emb_rate_data[emb_lv - 1];
    let successRate = Math.min(
        100,
        rateInfo.baseRate * (emb_mat_count + emb_premium_mat_count)
    );
    
    let roll = Math.random() * 100;
    let isSuccess = roll < successRate;

    emb_attempts++;
    emb_current_level_attempts++;
    let oldLv = emb_lv;

    emb_stats_history[oldLv].mats += emb_mat_count + emb_premium_mat_count;
    emb_stats_history[oldLv].premiumMats += emb_premium_mat_count;

    emb_stats_history[oldLv].lastMatCount = emb_mat_count;
    emb_stats_history[oldLv].lastPremiumCount = emb_premium_mat_count;

    if (rateInfo.matName === "Emblem Trace") {
        emb_mats_normal_used += emb_mat_count;
    } else {
        emb_mats_chaos_used += emb_mat_count;
    }
    emb_mats_premium_used += emb_premium_mat_count;

    emb_stats_history[oldLv].attempts++;
    if (!isSuccess) {
        emb_stats_history[oldLv].fails++;
        emb_fails++;
    }

    if (!emb_isMuted) {
        let sfx = isSuccess ? emb_sfxSuccess : emb_sfxFail; 
        sfx.currentTime = 0;
        sfx.play().catch(e => console.log("Sound not enabled", e));
    }

    let animOverlay = document.getElementById('emb-anim-overlay');
    if (animOverlay) {
        animOverlay.style.display = '';
        animOverlay.classList.add('active');

        setTimeout(() => {
            animOverlay.classList.remove('active');
            
            if (isSuccess) { 
                emb_lv++; 
                emb_successes++; 
            }
            emb_showResult(isSuccess, oldLv, emb_lv);
        }, 200); 
    } else {
        if (isSuccess) { emb_lv++; emb_successes++; }
        emb_showResult(isSuccess, oldLv, emb_lv);
    }
}

function emb_showResult(isSuccess, oldLv, newLv) {
    let modal = document.getElementById('emb-result-modal');
    if (!modal) return;

    if (document.getElementById('emb-m-title')) document.getElementById('emb-m-title').innerText = isSuccess ? "Emblem Enhancement Success" : "Emblem Enhancement Failed";
    if (document.getElementById('emb-m-old-lv')) document.getElementById('emb-m-old-lv').innerText = oldLv;
    if (document.getElementById('emb-m-new-lv')) document.getElementById('emb-m-new-lv').innerText = newLv;
    
    let mDiamondLvElem = document.getElementById('emb-m-diamond-lv');
    let mDiamondBadgeElem = document.getElementById('emb-m-diamond-badge');
    
    if (mDiamondLvElem) mDiamondLvElem.innerText = newLv;
    if (mDiamondBadgeElem) {
        let doubleClass = newLv >= 10 ? ' is-double' : '';
        mDiamondBadgeElem.className = 'emb-diamond-badge ' + (newLv >= 8 ? 'emb-bg-purple' : 'emb-bg-blue') + doubleClass;
    }

    let oldData = emb_stats_data[oldLv - 1];
    let newData = emb_stats_data[newLv - 1];
    let statHtml = '';

    if (oldData.maxDmg > 0 || newData.maxDmg > 0) {
        let increase = newData.maxDmg - oldData.maxDmg;
        statHtml += `
            <div class="emb-m-stat-item">
                <span class="emb-m-stat-label ${isSuccess ? 'success' : ''}">Max Damage</span>
                <span class="emb-m-stat-val ${isSuccess ? 'success-val' : 'fail-val'}">
                    ${isSuccess ? newData.maxDmg.toLocaleString() : oldData.maxDmg.toLocaleString()}
                    ${isSuccess ? `<span>(▲${increase.toLocaleString()})</span>` : ''}
                </span>
            </div>`;
    }

    let critInc = (newData.critDmg - oldData.critDmg).toFixed(1);
    statHtml += `
        <div class="emb-m-stat-item">
            <span class="emb-m-stat-label">Critical Damage</span>
            <span class="emb-m-stat-val ${isSuccess ? 'success-val' : 'fail-val'}">
                ${isSuccess ? newData.critDmg.toFixed(1) : oldData.critDmg.toFixed(1)}%
                ${isSuccess ? `<span>(▲${critInc}%)</span>` : ''}
            </span>
        </div>`;
        
    if (document.getElementById('emb-m-stat-list')) document.getElementById('emb-m-stat-list').innerHTML = statHtml;

    let attemptsElem = document.getElementById('emb-m-attempts-text');
    if (attemptsElem) {
        attemptsElem.innerHTML = `Total attempts: <span class="acc-m-attempts-num">${emb_current_level_attempts}</span>`;
    }

    let costBox = document.getElementById('emb-m-bottom-cost');
    if (costBox) {
        if (isSuccess) {
            costBox.innerHTML = `1,204 <span>(▲1,204)</span>`;
        } else {
            costBox.innerHTML = `1,204`;
        }
    }

    if (isSuccess) {
        emb_current_level_attempts = 0; 
        emb_mat_count = emb_lv >= 7 ? 0 : 1;
        emb_premium_mat_count = 0;
    }

    modal.classList.add('active');
    emb_updateUI();
}

function emb_closeResult() {
    let modal = document.getElementById('emb-result-modal');
    if (modal) modal.classList.remove('active');
    emb_isAnimating = false;
    emb_updateUI();
}

function emb_reset() {
    if (emb_isAnimating) return;

    // 1. Reset JavaScript variables
    emb_lv = 1;
    emb_mat_count = 1;
    emb_premium_mat_count = 0;
    emb_attempts = 0;
    emb_successes = 0;
    emb_fails = 0;
    emb_current_level_attempts = 0;
    emb_mats_normal_used = 0;
    emb_mats_chaos_used = 0;
    emb_mats_premium_used = 0;
    
    // 🌟 Kept in sync: make sure this new field also returns to its default of 1 when clearing state
    emb_stats_history = Array.from({length: 15}, () => ({
        attempts: 0,
        fails: 0,
        mats: 0,
        premiumMats: 0,
        lastMatCount: 1,
        lastPremiumCount: 0
    }));
    
    let selectElem = document.getElementById('emb-lv-select');
    if (selectElem) {
        selectElem.value = "1"; // Force the dropdown back to Lv.1
        
        // Make sure the Lv.15 option is removed
        let opt15 = selectElem.querySelector('option[value="15"]');
        if (opt15) opt15.remove();
    }
    
    // 3. Finally, refresh the UI
    emb_forceStateChange();
}
