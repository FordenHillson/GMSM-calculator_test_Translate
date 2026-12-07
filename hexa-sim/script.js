const calculatorPersistenceConfig={'hexa-sim':{tabId:'tab-hexa-sim',storageKey:'gmsm-calculator-hexa-sim-v1'}};
const restoredCalculatorTabs=new Set();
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
                <div>Please set at least one target stat level (&gt;0) to run the simulation!</div>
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
 decorateSimPage();restoreCalculatorTabState('hexa-sim');
 const root=document.getElementById('tab-hexa-sim');
 root.addEventListener('input',()=>saveCalculatorTabState('hexa-sim'));
 root.addEventListener('change',()=>saveCalculatorTabState('hexa-sim'));
 root.querySelector('.clear-btn').addEventListener('click',()=>saveCalculatorTabState('hexa-sim'));
 window.GMSMAnalytics?.viewMain('hexa-sim');
});
