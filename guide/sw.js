/* 투어 꿀팁 가이드: 앱과 글꼴, 그림을 저장해 인터넷 없이 열림 */
var C='tour-guide-1.35-f1ae982a',S='tour-static',F=['./','./index.html','./guide.css','./app.bin','./manifest.json','./icon-192.png','../pack.js','../pin.js','../admin/fonts/fonts.css'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('tour-guide-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function keep(n,r,x){if(x.ok){var c=x.clone();caches.open(n).then(function(k){k.put(r,c)})}return x}
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\/p\/[^/]+$/.test(u.pathname))return;
 if(/\/(fonts|images)\//.test(u.pathname)&&!/fonts\.css$/.test(u.pathname))return e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request).then(function(x){return keep(S,e.request,x)})}));
 e.respondWith(new Promise(function(y,n){var t=setTimeout(function(){caches.match(e.request,{ignoreSearch:true}).then(function(r){if(r)y(r)})},3500);fetch(e.request,{cache:'no-cache'}).then(function(x){clearTimeout(t);y(keep(C,e.request.mode==='navigate'?'./index.html':e.request,x))}).catch(function(){clearTimeout(t);caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match('./index.html')}).then(y,n)})}))});
