/* ToolMater service worker — instant caching and offline access.
   Multi-page edition (v56): the site is now one real HTML page per tool,
   blog article and info page (183 pages), so the worker no longer treats
   every navigation as the single app page. It precaches only the shared
   shell assets (CSS, JS, data files, manifest and icons) plus the
   homepage on install. Each page a visitor opens is then cached under
   its own URL as it is fetched; navigations are network-first, fall back
   to that page's cached copy when offline, and finally to the cached
   homepage — so visited tools keep working without a connection and
   ToolMater opens from the home screen like an app. Third-party
   libraries that tools lazy-load on demand (jsPDF, QR Code, Barcode)
   are cached at runtime the first time they are fetched, so those tools
   keep working offline too.
   This file is location-aware: served from the site root (sw.js) its
   scope covers the whole site; the identical copy in assets/ resolves
   the same paths one level down. */
"use strict";var CACHE="toolmater-v103",RUNTIME="toolmater-runtime-v17",IN_ASSETS=/\/assets\/[^\/]+$/.test(self.location.pathname);function appURL(e){return new URL((IN_ASSETS?"../":"./")+e,self.location.href).toString()}function assetURL(e){return new URL((IN_ASSETS?"./":"./assets/")+e+(e.indexOf("?")<0?"?v=103":""),self.location.href).toString()}var CORE=[appURL(""),appURL("index.html"),assetURL("site.css"),assetURL("core.js"),assetURL("app.js"),assetURL("features.js"),assetURL("blog.js"),assetURL("emoji-all.json"),assetURL("llms.txt"),assetURL("llms-full.txt"),assetURL("index.md"),assetURL("server-card.json"),assetURL("manifest.json"),assetURL("favicon.svg"),assetURL("favicon.png"),assetURL("apple-touch-icon.png"),assetURL("icon-192.png"),assetURL("icon-512.png"),assetURL("icon-maskable-512.png")];self.addEventListener("install",function(e){e.waitUntil(caches.open(CACHE).then(function(e){return Promise.all(CORE.map(function(t){return e.add(t).catch(function(){})}))}).then(function(){return self.skipWaiting()}))}),self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(e){return Promise.all(e.map(function(e){if(e!==CACHE&&e!==RUNTIME)return caches.delete(e)}))}).then(function(){return self.clients.claim()}))}),self.addEventListener("fetch",function(e){var t=e.request;if("GET"===t.method){var s;try{s=new URL(t.url)}catch(e){return}if("http:"!==s.protocol&&"https:"!==s.protocol)return;if("navigate"===t.mode){e.respondWith(fetch(t).then(function(e){if(e&&200===e.status){var r=e.clone();caches.open(CACHE).then(function(e){e.put(t,r)})}return e}).catch(function(){return caches.match(t,{ignoreSearch:!0}).then(function(e){return e||caches.match(appURL("index.html")).then(function(e){return e||caches.match(appURL(""))})})}))}else{e.respondWith(caches.match(t).then(function(e){var s=fetch(t).then(function(e){if(e&&(200===e.status||"opaque"===e.type)){var s=e.clone();caches.open(RUNTIME).then(function(e){e.put(t,s)})}return e}).catch(function(){return e});return e||s}))}}});
