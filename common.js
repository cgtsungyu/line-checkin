const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function initLiff() {
  await liff.init({ liffId: APP_CONFIG.LIFF_ID });
  if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return false; }
  return true;
}

// LINE 的 ID token 約 1 小時過期，過期就重新登入取得新的
function idToken() {
  const dec = liff.getDecodedIDToken();
  if (!dec || dec.exp * 1000 < Date.now() + 60000) {
    if (liff.isInClient()) location.reload();
    else { liff.logout(); liff.login({ redirectUri: location.href }); }
    throw new Error('登入已逾時，重新載入中…');
  }
  return liff.getIDToken();
}

async function api(fn, ...args) {
  const res = await fetch(APP_CONFIG.API_URL, {
    method: 'POST',
    body: JSON.stringify({ fn, args: [idToken(), ...args] })
  });
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || '伺服器錯誤');
  return j.data;
}
