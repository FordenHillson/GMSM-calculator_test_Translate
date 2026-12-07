const latestNoticeVersion = '2026-12-02';
const noticeReadStorageKey = 'gmsm-notice-last-read';
function updateNoticeUnreadBadge() {
    const badge = document.getElementById('notice-unread-badge');
    if (!badge) return;

    let lastReadVersion = '';
    try {
        lastReadVersion = localStorage.getItem(noticeReadStorageKey) || '';
    } catch (error) {
        console.warn('Unable to read Notice Board unread status:', error);
    }

    badge.hidden = lastReadVersion === latestNoticeVersion;
}

function markNoticeAsRead() {
    try {
        localStorage.setItem(noticeReadStorageKey, latestNoticeVersion);
    } catch (error) {
        console.warn('Unable to save Notice Board read status:', error);
    }

    const badge = document.getElementById('notice-unread-badge');
    if (badge) badge.hidden = true;
}

window.addEventListener('pageshow',updateNoticeUnreadBadge);
window.addEventListener('storage',event=>{if(event.key===noticeReadStorageKey||event.key===null)updateNoticeUnreadBadge();});
