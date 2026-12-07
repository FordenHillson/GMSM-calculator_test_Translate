function createDeferredAudio(src){const audio=new Audio();audio.preload='none';audio.src=src;return audio;}
let willGameActive=true;
window.toggleWillFullscreen = function() {
    const wrapper = document.getElementById('will-game-wrapper');
    const isNativeFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    const isFakeFullscreen = wrapper.classList.contains('fake-fullscreen');

    // State 1: Exit fullscreen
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

    // State 2: Enter fullscreen
    const isAppleDevice = /Mac|iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const enterPageFullscreen = () => {
        wrapper.classList.add('fake-fullscreen');
        document.body.classList.add('body-no-scroll');
        window.scrollTo(0, 0);
    };

    if (!isAppleDevice && (wrapper.requestFullscreen || wrapper.webkitRequestFullscreen)) {
        // Android & desktop: native fullscreen
        try {
            const request = wrapper.requestFullscreen
                ? wrapper.requestFullscreen()
                : wrapper.webkitRequestFullscreen();
            Promise.resolve(request).catch(enterPageFullscreen);
        } catch (error) {
            enterPageFullscreen();
        }
    } else {
        // iOS workaround: force fake-fullscreen and lock background scrolling
        enterPageFullscreen();
    }
};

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
    bgSmooth: '../assets/will/bg_Deep_Mirror.png',
    bgCrack: '../assets/will/bg_Deep_Mirror.png',
    crack: '../assets/will/effect_畫面裂痕.png',
    pWalk: '../assets/will/sprite_玩家_行走.png',
    pIdle: '../assets/will/sprite_玩家_待機.png',
    boss: '../assets/will/sprite_威爾.png',
    legTop: '../assets/will/sprite_蜘蛛腳_上.png',
    legBot: '../assets/will/sprite_蜘蛛腳_下.png',
    hitEffect: '../assets/will/effect_蜘蛛腳命中.png'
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
let willBgm = createDeferredAudio('../assets/audio/MirrorCage.mp3');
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
    // 🌟 Update the hit effect (auto-disables when the animation finishes)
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
    // 🌟 Boss auto-tracking system that follows the player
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
    // 🌟 Draw the hit effect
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


document.addEventListener('DOMContentLoaded',()=>{
 const start=document.getElementById('will-start-btn');start.disabled=true;start.textContent='Loading assets…';
 will_loadAssets().finally(()=>{start.disabled=false;start.textContent='Start';});
 will_init();window.GMSMSimulatorSettings.decorateTab('will');window.GMSMAnalytics?.viewMain('will');
});
window.addEventListener('pagehide',()=>{willGameActive=false;willBgm.pause();isBgmPlaying=false;});
window.addEventListener('pageshow',()=>{if(!willGameActive){willGameActive=true;wLastTime=0;requestAnimationFrame(will_gameLoop);}});
