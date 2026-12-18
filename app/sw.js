// Funziona offline. La versione sta in js/version.js: cambiala a ogni modifica dei file.
importScripts('js/version.js');
const VERSION = 'ricorsore-' + self.APP_VERSION;
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/version.js', 'js/data-base.js', 'js/data-types.js', 'js/data-descriptors.js', 'js/data-foci-core.js', 'js/data-foci-extra.js',
  'js/data-equip.js', 'js/data-cyphers.js', 'js/rules.js', 'js/generator.js', 'js/pdf.js', 'js/dossier.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ricorsore-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
