/* =====================================================================
   AI 스윙 모션 랩 · Service Worker
   - 앱 셸(index.html · manifest · 아이콘)만 캐시합니다.
   - HTML 은 네트워크 우선(오프라인일 때만 캐시 폴백) → 업데이트가 바로 반영됩니다.
   - GET 이 아니거나 교차 출처(MediaPipe CDN · YouTube · 모델 파일)인 요청은 건드리지 않습니다.
   - /api/* (로컬 server.py) 도 그대로 통과시킵니다.
   ===================================================================== */
var CACHE_VERSION = 'swingai-shell-v1';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      /* addAll 은 하나만 404 여도 전체가 실패하므로 개별 put 으로 안전하게 */
      return Promise.all(APP_SHELL.map(function (url) {
        return fetch(url, { cache: 'reload' })
          .then(function (res) { if (res && res.ok) return cache.put(url, res); })
          .catch(function () { /* 개별 실패는 무시 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return; /* POST(/api/*) 등은 그대로 통과 */

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; /* CDN · YouTube · 외부 모델: 그대로 통과 */
  if (url.pathname.indexOf('/api/') !== -1) return; /* 로컬 server.py API: 그대로 통과 */

  var accept = (req.headers && req.headers.get && req.headers.get('accept')) || '';
  var isHTML = req.mode === 'navigate' || accept.indexOf('text/html') !== -1;

  if (isHTML) {
    /* 네트워크 우선 → 실패 시 캐시 폴백 */
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (c) { c.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) { return hit || caches.match('./'); });
      })
    );
    return;
  }

  /* 정적 자산: 캐시 우선 → 없으면 네트워크(받으면 캐시) */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
