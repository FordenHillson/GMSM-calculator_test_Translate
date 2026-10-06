(() => {
    'use strict';

    const DEFAULT_REASON = '';
    const MAX_REASON_LENGTH = 120;
    const MAX_PREFIX_LENGTH = 60;
    const MAX_ENDING_LENGTH = 100;

    const STYLES = {
        classic: {
            width: 1604,
            height: 963,
            label: 'Style 1: White 1204 meme',
            fileSuffix: 'style-1'
        },
        'game-ui': {
            width: 1320,
            height: 963,
            label: 'Style 2: In-game notice window UI',
            fileSuffix: 'style-2'
        }
    };

    const reasonInput = document.getElementById('reason-input');
    const customModeToggle = document.getElementById('custom-mode-toggle');
    const normalFields = document.getElementById('normal-fields');
    const customFields = document.getElementById('custom-fields');
    const customPrefixInput = document.getElementById('custom-prefix-input');
    const customReasonInput = document.getElementById('custom-reason-input');
    const customEndingInput = document.getElementById('custom-ending-input');
    const messagePreview = document.getElementById('message-preview-text');
    const previewSize = document.getElementById('preview-size');
    const canvas = document.getElementById('meme-canvas');
    const ctx = canvas.getContext('2d');
    const memeImage = document.getElementById('meme-image');
    const previewHint = document.getElementById('preview-hint');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const styleRadios = Array.from(document.querySelectorAll('input[name="image-style"]'));

    function normalizeReason(value) {
        return String(value || '')
            .replace(/\r\n?/g, '\n')
            .replace(/[\t ]+/g, ' ')
            .replace(/ *\n */g, '\n')
            .trim()
            .slice(0, MAX_REASON_LENGTH);
    }

    function normalizeFragment(value, maxLength) {
        return String(value || '')
            .replace(/\r\n?/g, ' ')
            .replace(/\n+/g, ' ')
            .replace(/[\t ]+/g, ' ')
            .trim()
            .slice(0, maxLength);
    }

    function getSelectedStyle() {
        const selected = styleRadios.find((radio) => radio.checked);
        return selected ? selected.value : 'classic';
    }

    function isCustomModeEnabled() {
        return Boolean(customModeToggle && customModeToggle.checked);
    }

    function getActiveReason() {
        return normalizeReason(isCustomModeEnabled() ? customReasonInput.value : reasonInput.value);
    }

    function buildCustomMessage() {
        const prefix = normalizeFragment(customPrefixInput.value, MAX_PREFIX_LENGTH);
        const reason = normalizeReason(customReasonInput.value);
        const ending = normalizeFragment(customEndingInput.value, MAX_ENDING_LENGTH).replace(/[。．.]+$/g, '');
        return `${prefix ? `${prefix} ` : ''}According to internal policy (Reason: ${reason}), ${ending} has been restricted. (1204)`;
    }

    function buildMessage(reason, style = getSelectedStyle()) {
        if (isCustomModeEnabled()) {
            return buildCustomMessage();
        }
        if (style === 'game-ui') {
            return `According to internal policy (Reason: ${reason}), game service has been restricted. (1204)`;
        }
        return `According to internal policy (Reason: ${reason}), game service has been permanently restricted. (1204)`;
    }

    // CJK line-breaking rule: these punctuation marks must not start a new line.
    // Canvas does not apply CJK line-breaking rules like browser text layout, so they are handled manually when wrapping.
    const NO_LINE_START_PUNCTUATION = new Set(Array.from('，。！？：；、）》】」』〕〉”’…,.!?;:%)]}'));

    function splitTextToLines(text, maxWidth, fontSize, maxLines, weight = 500) {
        const lines = [];
        const paragraphs = String(text).split('\n');
        ctx.font = `${weight} ${fontSize}px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif`;

        for (let paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex += 1) {
            const paragraph = paragraphs[paragraphIndex] || '';
            let current = '';

            // Latin words stay whole; every other character (including CJK) is its own token.
            const tokens = paragraph.match(/[A-Za-z0-9'’\-]+ ?|./gu) || [];
            for (const token of tokens) {
                const test = current + token;
                if (ctx.measureText(test.trimEnd()).width <= maxWidth || current.length === 0) {
                    current = test;
                    continue;
                }

                // e.g. when "...Reason: single since birth)," hits the line width,
                // keep the comma after the closing parenthesis instead of pushing it alone to the next line.
                if (NO_LINE_START_PUNCTUATION.has(token)) {
                    current += token;
                    lines.push(current.trimEnd());
                    current = '';
                } else {
                    lines.push(current.trimEnd());
                    current = token === ' ' ? '' : token;
                }

                if (lines.length >= maxLines) break;
            }

            if (lines.length >= maxLines) break;
            if (current || paragraph === '') lines.push(current.trimEnd());
            if (lines.length >= maxLines) break;
        }

        return lines;
    }

    function fitText(message, options) {
        const {
            maxWidth,
            maxLines,
            startFontSize,
            minFontSize,
            step = 1,
            weight = 500
        } = options;

        let fontSize = startFontSize;
        let lines = splitTextToLines(message, maxWidth, fontSize, maxLines + 1, weight);

        while (lines.length > maxLines && fontSize > minFontSize) {
            fontSize -= step;
            lines = splitTextToLines(message, maxWidth, fontSize, maxLines + 1, weight);
        }

        if (lines.length > maxLines) {
            lines = lines.slice(0, maxLines);
            let last = lines[maxLines - 1];
            ctx.font = `${weight} ${fontSize}px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif`;
            while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
                last = last.slice(0, -1);
            }
            lines[maxLines - 1] = `${last}…`;
        }

        return { fontSize, lines };
    }

    function roundedRectPath(context, x, y, width, height, radius) {
        const r = Math.max(0, Math.min(radius, width / 2, height / 2));
        context.beginPath();
        context.moveTo(x + r, y);
        context.arcTo(x + width, y, x + width, y + height, r);
        context.arcTo(x + width, y + height, x, y + height, r);
        context.arcTo(x, y + height, x, y, r);
        context.arcTo(x, y, x + width, y, r);
        context.closePath();
    }

    function drawClassic(reason) {
        const width = STYLES.classic.width;
        const height = STYLES.classic.height;
        const message = buildMessage(reason, 'classic');

        canvas.width = width;
        canvas.height = height;

        ctx.save();
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        const fitted = fitText(message, {
            maxWidth: 1278,
            maxLines: 3,
            startFontSize: 62,
            minFontSize: 34,
            step: 2,
            weight: 400
        });
        const lineHeight = fitted.fontSize * 1.34;
        const textBlockHeight = fitted.lines.length * lineHeight;
        const textCenterY = 383;
        let y = textCenterY - textBlockHeight / 2 + lineHeight * 0.72;

        ctx.fillStyle = '#111111';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.font = `400 ${fitted.fontSize}px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif`;

        for (const line of fitted.lines) {
            ctx.fillText(line, width / 2, y);
            y += lineHeight;
        }

        const buttonX = 74;
        const buttonY = 680;
        const buttonWidth = 1456;
        const buttonHeight = 210;
        ctx.fillStyle = '#000000';
        ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 60px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        ctx.fillText('OK', width / 2, buttonY + buttonHeight / 2 + 2);
        ctx.restore();
    }

    function drawGameUI(reason) {
        const width = STYLES['game-ui'].width;
        const height = STYLES['game-ui'].height;
        const message = buildMessage(reason, 'game-ui');

        // Use the reference UI's 614 × 448 as design coordinates, then scale up proportionally to roughly match Style 1's output size.
        const designWidth = 614;
        const designHeight = 448;
        const scale = height / designHeight;
        const scaledWidth = designWidth * scale;
        const offsetX = (width - scaledWidth) / 2;

        canvas.width = width;
        canvas.height = height;

        ctx.save();
        ctx.clearRect(0, 0, width, height);
        ctx.translate(offsetX, 0);
        ctx.scale(scale, scale);

        // Only output the in-game notice window itself; the area outside the corners stays transparent.
        roundedRectPath(ctx, 0, 0, designWidth, designHeight, 12);
        ctx.clip();

        ctx.fillStyle = '#F2F2F2';
        ctx.fillRect(0, 0, designWidth, designHeight);

        const headerHeight = 82;
        ctx.fillStyle = '#525F6F';
        ctx.fillRect(0, 0, designWidth, headerHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 34px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        ctx.fillText('Notice', designWidth / 2, headerHeight / 2 + 1);

        const fitted = fitText(message, {
            maxWidth: 520,
            maxLines: 3,
            startFontSize: 21,
            minFontSize: 14,
            step: 1,
            weight: 500
        });
        const lineHeight = fitted.fontSize * 1.55;
        const textBlockHeight = fitted.lines.length * lineHeight;
        const textCenterY = 224;
        let y = textCenterY - textBlockHeight / 2 + lineHeight / 2;

        ctx.fillStyle = '#4A4D52';
        ctx.font = `500 ${fitted.fontSize}px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (const line of fitted.lines) {
            ctx.fillText(line, designWidth / 2, y);
            y += lineHeight;
        }

        const buttonWidth = 276;
        const buttonHeight = 64;
        const buttonX = (designWidth - buttonWidth) / 2;
        const buttonY = 364;

        ctx.fillStyle = '#CC5F3A';
        roundedRectPath(ctx, buttonX, buttonY + 4, buttonWidth, buttonHeight, 8);
        ctx.fill();

        ctx.fillStyle = '#EE7047';
        roundedRectPath(ctx, buttonX, buttonY, buttonWidth, buttonHeight, 8);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 24px "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        ctx.fillText('OK', designWidth / 2, buttonY + buttonHeight / 2 - 1);

        ctx.restore();
    }

    function drawCanvas(reason, style = getSelectedStyle()) {
        if (style === 'game-ui') {
            drawGameUI(reason);
        } else {
            drawClassic(reason);
        }
    }

    function updateCanvasPresentation(style) {
        const config = STYLES[style] || STYLES.classic;
        previewSize.textContent = `${config.width} × ${config.height}`;
        memeImage.style.aspectRatio = `${config.width} / ${config.height}`;
        document.querySelector('.canvas-shell').classList.toggle('transparent-preview', style === 'game-ui');
    }

    function updateGenerator() {
        const reason = getActiveReason();
        const style = getSelectedStyle();
        messagePreview.textContent = buildMessage(reason, style);
        updateCanvasPresentation(style);
        drawCanvas(reason, style);
        memeImage.src = canvas.toDataURL('image/png');
    }

    function updateCustomMode(syncReason = true) {
        const enabled = isCustomModeEnabled();

        if (syncReason) {
            if (enabled) {
                customReasonInput.value = normalizeReason(reasonInput.value);
            } else {
                reasonInput.value = normalizeReason(customReasonInput.value);
            }
        }

        normalFields.hidden = enabled;
        customFields.hidden = !enabled;
        updateGenerator();
    }

    function applyTheme(theme, shouldSave = false) {
        const isDark = theme === 'dark';
        if (isDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }

        themeToggle.setAttribute('aria-pressed', String(isDark));
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';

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

    function isIOSDevice() {
        const ua = navigator.userAgent || '';
        const platform = navigator.platform || '';
        const touchMac = platform === 'MacIntel' && navigator.maxTouchPoints > 1;
        return /iPad|iPhone|iPod/i.test(ua) || touchMac;
    }

    function downloadImage() {
        const analyticsContext = window.GMSMAnalytics?.captureContext?.();
        const reason = getActiveReason();
        const style = getSelectedStyle();
        const config = STYLES[style] || STYLES.classic;
        drawCanvas(reason, style);
        const dataUrl = canvas.toDataURL('image/png');
        memeImage.src = dataUrl;

        if (isIOSDevice()) {
            memeImage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            previewHint.textContent = 'Long-press the image above, then choose "Save to Photos" or "Save Image".';
        } else {
            const link = document.createElement('a');
            link.download = `1204 產生器_${config.fileSuffix}.png`;
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            link.remove();
        }

        window.GMSMAnalytics?.exportImage?.(analyticsContext, isIOSDevice() ? 'long_press' : 'download');

        if (typeof window.gtag === 'function') {
            window.gtag('event', 'download_1204_generator', {
                event_category: '1204_generator',
                image_style: style,
                custom_mode: isCustomModeEnabled() ? 'on' : 'off',
                save_method: isIOSDevice() ? 'long_press' : 'download'
            });
        }
    }

    function resetGenerator() {
        customModeToggle.checked = false;
        reasonInput.value = DEFAULT_REASON;
        customPrefixInput.value = '';
        customReasonInput.value = '';
        customEndingInput.value = '';
        updateCustomMode(false);
        reasonInput.focus();
    }

    reasonInput.addEventListener('input', () => {
        if (!isCustomModeEnabled()) customReasonInput.value = reasonInput.value;
        updateGenerator();
    });
    customPrefixInput.addEventListener('input', updateGenerator);
    customReasonInput.addEventListener('input', () => {
        if (isCustomModeEnabled()) reasonInput.value = customReasonInput.value;
        updateGenerator();
    });
    customEndingInput.addEventListener('input', updateGenerator);
    customModeToggle.addEventListener('change', () => updateCustomMode(true));
    styleRadios.forEach((radio) => radio.addEventListener('change', updateGenerator));
    downloadBtn.addEventListener('click', downloadImage);
    resetBtn.addEventListener('click', resetGenerator);
    themeToggle.addEventListener('click', toggleTheme);

    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem('msm-theme') === 'dark' ? 'dark' : 'light';
    } catch (error) {
        console.warn('Unable to read theme setting:', error);
    }

    if (isIOSDevice()) {
        const downloadLabel = downloadBtn.querySelector(':scope > .liquid-surface-content') || downloadBtn;
        downloadLabel.textContent = 'Long-press image to save';
        previewHint.textContent = 'iPhone / iPad: once generated, long-press the preview and choose "Save to Photos" or "Save Image".';
    }

    applyTheme(savedTheme);
    updateCustomMode(false);
})();
