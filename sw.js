const CACHE_NAME = 'body-tracker-v4';

// Локальные файлы для кеширования
const LOCAL_URLS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Внешние CDN скрипты
const CDN_URLS = [
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone/babel.min.js'
];

// Установка — кешируем локальные файлы
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(LOCAL_URLS))
      .then(() => self.skipWaiting())
  );
});

// Активация — удаляем старые кеши
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch — разная стратегия для локальных и CDN
self.addEventListener('fetch', event => {
  const url = event.request.url;
  
  // Для CDN — сначала сеть, потом кеш, и сохраняем в кеш
  if (CDN_URLS.some(cdn => url.includes(cdn.split('/').pop()))) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
  
  // Для локальных — сначала кеш, потом сеть
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});;);
