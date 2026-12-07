function createDeferredAudio(src){const audio=new Audio();audio.preload='none';audio.src=src;return audio;}
let emb_equip_idx=0;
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
        uiImg.style.display = ''; // 👈 Force-clear the display:none caused by onerror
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
    "Emblem Trace": { item: "../assets/emblem/Item_紋章的痕跡.png", icon: "../assets/emblem/icon_紋章的痕跡.png" },
    "Chaos Emblem Trace": { item: "../assets/emblem/Item_混沌紋章的痕跡.png", icon: "../assets/emblem/icon_混沌紋章的痕跡.png" }
};

const emb_sfxSuccess = createDeferredAudio('../assets/audio/Enchant.wav');
const emb_sfxFail = createDeferredAudio('../assets/audio/Enchant.wav'); // TODO: swap this file name if a failure sound becomes available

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
                            <img src="../assets/emblem/icon_優質混沌紋章的痕跡.png" alt="Premium Chaos Emblem Trace" onerror="this.style.display='none'">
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
document.addEventListener('DOMContentLoaded',()=>{
 const select=document.getElementById('emb-equip-select');select.innerHTML=shared_equip_items.map((item,index)=>'<option value="'+index+'">'+item.name+'</option>').join('');select.value=String(emb_equip_idx);emb_changeEquip();
 window.GMSMSimulatorSettings.decorateTab('emb-enhance');
 window.GMSMAnalytics?.viewMain('emb-enhance');
});
