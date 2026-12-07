// Theme initialization is owned by assets/js/site-theme.js.

/* ========================================== */
/* 1. Global System & Tab Routing (GA4 tracking added) */
/* ========================================== */

const menuToolBadgeConfig = {
    'hexa-visual': {
        elementId: 'menu-badge-hexa-visual',
        version: '2026-12-02'
    },
    'Crystal-Treasure-Box': {elementId:'menu-badge-Crystal-Treasure-Box',version:'2026-11-25'},
    'pet-food-calculator': {
        elementId: 'menu-badge-pet-food-calculator',
        version: '2026-10-06'
    },
    'game-info': {
        elementId: 'menu-badge-game-info',
        version: '2026-11-12'
    },
    'liberation': {
        elementId: 'menu-badge-liberation',
        version: '2026-11-12'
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
        version: '2026-12-02'
    }
};
const menuToolBadgeStoragePrefix = 'gmsm-menu-badge-seen-v1:';

function updateMenuToolBadges() {
    Object.entries(menuToolBadgeConfig).forEach(([tabId, config]) => {
        const badge = document.getElementById(config.elementId);
        if (!badge) return;

        let seenVersion = '';
        try {
            seenVersion = localStorage.getItem(menuToolBadgeStoragePrefix + tabId) || '';
        } catch (error) {
            console.warn(`Unable to read ${tabId} menu badge state:`, error);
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
        console.warn(`Unable to save ${tabId} menu badge state:`, error);
    }

    const badge = document.getElementById(config.elementId);
    if (badge) badge.hidden = true;
}

const siteDataBackupFormat = 'gmsm-calculator-backup';
const siteDataBackupVersion = 1;

function getSiteDataStorageKeys() {
    return Array.from(new Set([
        'gmsm-calculator-ignore-v1',
        'gmsm-calculator-hexa-reset-v1',
        'gmsm-calculator-hexa-sim-v1',
        'gmsm-calculator-hexa-prog-v1',
        'gmsm-calculator-liberation-v1',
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
            console.warn('Error restoring data before import:', rollbackError);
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

function switchTab(tabId) {
    if(tabId==='notice'){
        const entry=new URL('notice/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='will'){
        const entry=new URL('tool-will/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='craft'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('sim-craft/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='transcend'){
        const entry=new URL('sim-transcend/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='emb-enhance'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('sim-emblem-enhance/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='acc-enhance'){
        const entry=new URL('sim-accessory-enhance/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='liberation'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('calc-liberation/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-prog'){
        const entry=new URL('hexa-progress/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-sim'){
        const entry=new URL('hexa-sim/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-reset'){
        const entry=new URL('hexa-reset/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-lazy'){
        const entry=new URL('hexa-lazy/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='ignore'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('calc-ignore/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if (tabId === 'hyper-stat') {
        markMenuToolBadgeAsRead(tabId);
        const entry = new URL('calc-hyper-stat/', document.baseURI);
        if (entry.protocol === 'file:') entry.pathname += 'index.html';
        window.location.assign(entry.href);
        return;
    }
    if (tabId === 'rune') {
        markMenuToolBadgeAsRead(tabId);
        const entry = new URL('calc-rune/', document.baseURI);
        if (entry.protocol === 'file:') entry.pathname += 'index.html';
        window.location.assign(entry.href);
        return;
    }
    // Legacy deep links also enter the canonical standalone route.
    if (tabId === 'hexa-visual') {
        markMenuToolBadgeAsRead(tabId);
        const entry = new URL('hexa-stat/', document.baseURI);
        if (entry.protocol === 'file:') entry.pathname += 'index.html';
        window.location.assign(entry.href);
        return;
    }
    // 1. Hide all tab buttons and contents (remove active without overriding CSS display)
    document.querySelectorAll('.tab-menu button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

    // 2. Show target button and tab content
    const targetBtn = document.getElementById('btn-' + tabId);
    if (targetBtn) targetBtn.classList.add('active');

    const targetTab = document.getElementById('tab-' + tabId);
    if (targetTab) targetTab.classList.add('active');

    if (tabId === 'notice') {
        markNoticeAsRead();
    }
    markMenuToolBadgeAsRead(tabId);

    // ==========================================
    // Top Navigation Dynamic Control
    // ==========================================
    const subPageTitle = document.getElementById('sub-page-title');
    const backBtn = document.getElementById('btn-home');

    if (subPageTitle && backBtn) {
        // Define subtitle for each tab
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

// Initialize homepage badges and navigation.
document.addEventListener('DOMContentLoaded', () => {
    updateNoticeUnreadBadge();
    updateMenuToolBadges();
    switchTab('home');
});
