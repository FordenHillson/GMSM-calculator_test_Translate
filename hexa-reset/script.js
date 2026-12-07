const calculatorPersistenceConfig={'hexa-reset':{tabId:'tab-hexa-reset',storageKey:'gmsm-calculator-hexa-reset-v1'}};
const restoredCalculatorTabs=new Set();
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

function checkHexaReset() {
    let a = parseInt(document.getElementById('reset-a').value) || 0;
    let b = parseInt(document.getElementById('reset-b').value) || 0;
    let c = parseInt(document.getElementById('reset-c').value) || 0;
    let rolls = parseInt(document.getElementById('reset-rolls').value) || 0;
    let targetA = parseInt(document.getElementById('reset-target-a').value) || 0;
    let targetSub1 = parseInt(document.getElementById('reset-target-sub').value) || 0;
    let targetSub2 = document.getElementById('reset-target-sub2') ? parseInt(document.getElementById('reset-target-sub2').value) || 0 : 0;

    let useMillionReset = document.getElementById('sim-million-reset') ? document.getElementById('sim-million-reset').checked : false;
    
    // 🌟 Read whether the player chose "OR" or "AND"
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
        console.warn(`Unable to save ${tabId} calculator data:`, error);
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
        console.warn(`Unable to read ${tabId} calculator data:`, error);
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

document.addEventListener('DOMContentLoaded',()=>{
 decorateResetPage();restoreCalculatorTabState('hexa-reset');
 const root=document.getElementById('tab-hexa-reset');
 root.addEventListener('input',()=>saveCalculatorTabState('hexa-reset'));
 root.addEventListener('change',()=>saveCalculatorTabState('hexa-reset'));
 root.querySelector('.clear-btn').addEventListener('click',()=>saveCalculatorTabState('hexa-reset'));
 window.GMSMAnalytics?.viewMain('hexa-reset');
});
