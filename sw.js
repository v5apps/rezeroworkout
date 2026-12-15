// 맨몸운동 퀘스트 · 채팅/전체 알림 푸시용 서비스 워커 (파일 캐시는 하지 않음)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || '새 채팅';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'cq-chat',
    data: { url: d.url || './?chat=1' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './?chat=1', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const chat = /[?&]chat=1/.test(url);
    for (const c of cs) {
      if ('focus' in c) { if (chat) c.postMessage({ type: 'open-chat' }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
