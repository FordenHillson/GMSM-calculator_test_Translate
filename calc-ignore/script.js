const calculatorPersistenceConfig={ignore:{tabId:'tab-ignore',storageKey:'gmsm-calculator-ignore-v1',afterRestore:()=>calculateIgnore()}};
const restoredCalculatorTabs=new Set();
const equipCategories = [
    { title: "Armor", type: "armor", items: [
        { id: "帽子", label: "Hat" },
        { id: "手套", label: "Gloves" },
        { id: "套服", label: "Overall" },
        { id: "護肩", label: "Shoulder" },
        { id: "鞋子", label: "Shoes" },
        { id: "腰帶", label: "Belt" },
        { id: "披風", label: "Cape" }
    ] },
    { title: "Weapons", type: "weapon", items: [
        { id: "輔助武器", label: "Secondary Weapon" },
        { id: "徽章", label: "Emblem" }
    ] },
    { title: "Accessories", type: "acc", items: [
        { id: "支配者墜飾", label: "Dominator Pendant" },
        { id: "苦痛的根源", label: "Source of Suffering" },
        { id: "巨大的恐怖", label: "Endless Terror" },
        { id: "被詛咒的魔導書", label: "Cursed Spellbook" },
        { id: "指揮官力量耳環", label: "Commanding Force Earring" },
        { id: "創世胸章", label: "Genesis Badge" },
        { id: "勳章", label: "Medal" }
    ] },
    { title: "Abilities", type: "ability", items: [
        { id: "HEXA屬性", label: "HEXA Stat" },
        { id: "群星共振", label: "Stellar Resonance" }
    ] },
    { title: "Events", type: "special", items: [
        { id: "活動", label: "Event" }
    ] },
    // Reserved slots keep their numbering so input IDs stay unique.
    { title: "Reserved", type: "reserve", items: [
        { id: "預留1", label: "Reserved" },
        { id: "預留2", label: "Reserved" }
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

            // Key detail: the visible title comes from the English label, keeping the display clean.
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
 initIgnoreGrid();restoreCalculatorTabState('ignore');decorateIgnorePage();
 const root=document.getElementById('tab-ignore');
 root.addEventListener('input',()=>saveCalculatorTabState('ignore'));
 root.addEventListener('change',()=>saveCalculatorTabState('ignore'));
 root.querySelector('.btn-clear').addEventListener('click',()=>saveCalculatorTabState('ignore'));
 window.GMSMAnalytics?.viewMain('ignore');
});
