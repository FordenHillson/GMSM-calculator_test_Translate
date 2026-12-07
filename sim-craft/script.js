function createDeferredAudio(src){const audio=new Audio();audio.preload='none';audio.src=src;return audio;}
const cr_equip_db = [
    {
        label: "Heavenly Starlight Scepter",
        mythic: { name: "Dragon Tail Heavenly Starlight Scepter", img: "../assets/equipment/龍尾巴天之星光權杖.png", hasEmblem: true },
        ancient: { name: "Dragon Tail Heavenly Starlight Scepter", img: "../assets/equipment/龍尾巴天之星光權杖.webp", hasEmblem: true },
        chaos: { name: "Chaos Heavenly Starlight Scepter", img: "../assets/equipment/混沌天之星光權杖.webp", hasEmblem: true },
        necro: { name: "Necro Heavenly Starlight Scepter", img: "../assets/equipment/死靈天之星光權杖.webp", hasEmblem: true },
        absolab: { name: "AbsoLab Heavenly Starlight Scepter", img: "../assets/equipment/航海師天之星光權杖.webp", hasEmblem: true },
        arcane: { name: "Arcane Umbra Heavenly Starlight Scepter", img: "../assets/equipment/神秘冥界幽靈天之星光權杖.webp", hasEmblem: true }
    }/*,
    {
        label: "Kalla",
        mythic: { name: "Lionheart Kalla", img: "../assets/equipment/獅子心形克拉.png", hasEmblem: true },
        ancient: { name: "Lionheart Kalla", img: "../assets/equipment/獅子心形克拉.webp", hasEmblem: true },
        necro: { name: "Necro Kalla", img: "../assets/equipment/死靈克拉.webp", hasEmblem: true },
        absolab: { name: "AbsoLab Kalla", img: "../assets/equipment/航海師克拉.webp", hasEmblem: true },
        arcane: { name: "Arcane Umbra Kalla", img: "../assets/equipment/神秘冥界幽靈克拉.webp", hasEmblem: true }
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

const cr_sfx_success = createDeferredAudio('../assets/audio/AncientSuccess.wav');
const cr_sfx_fail = createDeferredAudio('../assets/audio/AncientFail.wav');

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
        meso: "1,204", crystalName: "Ancient Weapon Crystal", crystalImg: "../assets/craft/Item_古代武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Ancient Crafting Scroll", scrollImg: "../assets/common/Item_卷軸空格.png", scrollReq: 2,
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
        meso: "1,204", crystalName: "Ancient Weapon Crystal", crystalImg: "../assets/craft/Item_古代武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Ancient Crafting Scroll", scrollImg: "../assets/common/Item_卷軸空格.png", scrollReq: 2,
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
        meso: "1,204", crystalName: "Branded Weapon Crystal", crystalImg: "../assets/craft/Item_烙印武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Chaos Crafting Scroll (Weapon)", scrollImg: "../assets/common/Item_卷軸空格.png", scrollReq: 2,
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
        meso: "1,204", crystalName: "Chaos Weapon Crystal", crystalImg: "../assets/craft/Item_混沌武器結晶.png", crystalReq: 1,
        scrollName: "Lucky Chaos Crafting Scroll (Weapon)", scrollImg: "../assets/common/Item_卷軸空格.png", scrollReq: 2,
        confirmHighlight: "AbsoLab", confirmHighlightColor: "#ed7245", confirmTier: "Chaos-tier", confirmTierColor: "#D02E9D",
        successFromText: "Chaos", successFromColor: "#CC9ED8", successToText: "Chaos", successToColor: "#CC9ED8",
        failFromText: "Chaos", failFromColor: "#CC9ED8", failToText: "Chaos", failToColor: "#CC9ED8"
    },
    arcane: {
        fromKey: 'absolab', toKey: 'arcane',
        baseRate: 10, additionalRate: 0,
        fromText: "AbsoLab", toText: "Arcane Umbra", fromColor: "#CC9ED8", toColor: "#CC9ED8",
        desc: "Craft <span class='txt-sharp' style='color:#CC9ED8;'>Arcane Umbra equipment</span> from <span class='txt-sharp' style='color:#CC9ED8;'>AbsoLab equipment</span>.",
        meso: "1,204", crystalName: "Shadebell Crystal (Weapon)", crystalImg: "../assets/craft/Item_夏德貝爾結晶(武器).png", crystalReq: 1,
        scrollName: "Lucky Chaos Crafting Scroll (Weapon)", scrollImg: "../assets/common/Item_卷軸空格.png", scrollReq: 2,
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
    let folder = '../assets/craft/';
    if (stage === 'necro') {
        if (firstRate >= 1 && firstRate <= 6) return `${folder}Item_幸運的古代製作卷軸${firstRate}.png`;
        if (firstRate === 10 || firstRate === 15) return `${folder}Item_幸運的古代製作卷軸5_10.png`;
    } else {
        if (firstRate === 3 || firstRate === 5 || firstRate === 7) return `${folder}Item_幸運的混沌製作卷軸(武器)3_5_7.png`;
        if (firstRate === 10) return `${folder}Item_幸運的混沌製作卷軸_武器_10.png`;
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

    const emptySlotImage = '../assets/common/Item_卷軸空格.png';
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

document.addEventListener('DOMContentLoaded',()=>{
 cr_updateUI();window.GMSMSimulatorSettings.decorateTab('craft');window.cr_preloadCraftEffects?.(cr_stage==='necro'?'upgrade':'chaos');window.GMSMAnalytics?.viewMain('craft');
});
