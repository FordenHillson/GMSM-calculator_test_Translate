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
        return `${(value / 1000).toLocaleString('en-US')}K`;
    }
    return value.toLocaleString('en-US');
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
    return `<span class="hyper-cost-full" aria-hidden="true">${value.toLocaleString('en-US')}</span><span class="hyper-cost-short" aria-hidden="true">${formatHyperCompactCost(value)}</span>`;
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
                        <img src="../assets/common/icon_楓幣.png?v=meso-asset1" alt="" aria-hidden="true">
                        <strong id="hyper-cost-${profile}-${skill.id}" tabindex="0" title="${(hyperStatCumulativeCosts[level] || 0).toLocaleString('en-US')} Mesos" aria-label="Current cost ${(hyperStatCumulativeCosts[level] || 0).toLocaleString('en-US')} Mesos">${formatHyperCostMarkup(hyperStatCumulativeCosts[level] || 0)}</strong>
                    </span>
                    <small id="hyper-next-${profile}-${skill.id}" title="${level < 25 ? 'Next level ' + hyperStatLevelCosts[level + 1].toLocaleString('en-US') + ' Mesos' : 'Max level reached'}" aria-label="${level < 25 ? 'Next level ' + hyperStatLevelCosts[level + 1].toLocaleString('en-US') + ' Mesos' : 'Max level reached'}">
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
        cost.title = `${value.toLocaleString('en-US')} Mesos`;
        cost.setAttribute('aria-label', `Current cost ${value.toLocaleString('en-US')} Mesos`);
    }
    if (next) {
        next.innerHTML = formatHyperNextMarkup(level);
        next.title = level < 25 ? `Next level ${hyperStatLevelCosts[level + 1].toLocaleString('en-US')} Mesos` : 'Max level reached';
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

    setText('hyper-total-points', hasCharacterLevel ? totalPoints.toLocaleString('en-US') : '—');
    setText('hyper-used-points', activeTotals.points.toLocaleString('en-US'));
    setText('hyper-remaining-points', hasCharacterLevel ? remainingPoints.toLocaleString('en-US') : '—');
    setText('hyper-total-mesos', activeTotals.mesos.toLocaleString('en-US'));
    setText('hyper-level-hint', hasCharacterLevel ? '' : 'Please enter your character level');
    setText('hyper-budget-status', isOver ? `Over by ${Math.abs(remainingPoints).toLocaleString('en-US')} pts` : '');
    const status = document.getElementById('hyper-budget-status');
    if (status) status.hidden = !isOver;
    document.getElementById('hyper-remaining-card')?.classList.toggle('is-over', isOver);
    const reset = document.querySelector('#tab-hyper-stat .hyper-bottom-actions button');
    if (reset) (reset.querySelector('.liquid-surface-content') || reset).textContent =
        `Reset ${hyperStatState.activeProfile === 'boss' ? 'Bossing' : 'AFK Farming'} preset`;

    ['boss', 'farm'].forEach(profile => {
        setText(`hyper-profile-used-${profile}`, `Used ${getHyperProfileTotals(profile).points.toLocaleString('en-US')} pts`);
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

document.addEventListener('DOMContentLoaded', () => {
    initHyperStatCalculator();
    decorateHyperPage();
    window.GMSMAnalytics?.viewMain('hyper-stat');
});
