// Optional simulation rule inferred from the supplied event screenshot.
(() => {
    'use strict';
    let enabled = false;
    let notice;
    const cache = new WeakMap();

    function eventPool(base) {
        if (!base || !base.rows.length || base.total <= 0) return base;
        if (cache.has(base)) return cache.get(base);
        const legendary = base.rows.reduce((sum, row) => sum + (row.gradeName === 'Legendary' ? Math.max(0, Math.round(Number(row.rate) || 0)) : 0), 0);
        if (!legendary || legendary === base.total) return base;
        const boosted = Math.min(base.total, legendary * 1.3);
        const otherScale = (base.total - boosted) / (base.total - legendary);
        const cumulative = new Float64Array(base.rows.length);
        let total = 0;
        base.rows.forEach((row, index) => {
            total += Math.max(0, Math.round(Number(row.rate) || 0)) * (row.gradeName === 'Legendary' ? boosted / legendary : otherScale);
            cumulative[index] = total;
        });
        const result = { rows: base.rows, cumulative, total };
        cache.set(base, result);
        return result;
    }

    function sample(base, random) {
        const pool = eventPool(base);
        if (!pool || !pool.rows.length || pool.total <= 0) return null;
        const ticket = random() * pool.total;
        let lo = 0, hi = pool.rows.length - 1;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (ticket < pool.cumulative[mid]) hi = mid; else lo = mid + 1;
        }
        return pool.rows[lo];
    }

    function showNotice(show) {
        if (!notice && enabled) {
            notice = document.createElement('aside');
            notice.className = 'pray-event-notice';
            notice.setAttribute('aria-label', 'Legendary Blessing Prayer Time');
            notice.innerHTML = '<button type="button" aria-label="Close event info">×</button><h2>Legendary Blessing Prayer Time</h2><p>Time remaining: 12h 04m<br>Legendary blessing rate increased by 30% while praying!</p>';
            notice.querySelector('button').addEventListener('click', () => showNotice(false));
            document.getElementById('surface').appendChild(notice);
        }
        if (notice) notice.hidden = !(enabled && show);
    }

    function setEnabled(value) {
        enabled = value === true;
        showNotice(enabled);
    }

    window.GMSMPrayEvent = Object.freeze({
        get enabled() { return enabled; },
        eventPool, sample, setEnabled,
        toggleNotice() { showNotice(!notice || notice.hidden); }
    });
})();
