/* 투어 꿀팁 관리자 앱: 앱과 글꼴, 그림, 지도 자료를 저장해 인터넷 없이도 열림. 고객 자료는 여기에 두지 않음 */
var C='tour-admin-1.35-390335ec',S='tour-static',D='tour-admin-data',F=['./','./index.html','./app.json','./manifest.json','./scan.js','./inst.js','./icon-180.png','./icon-192.png','./icon-512.png','./fonts/fonts.css'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('tour-admin-')===0&&x!==C&&x!==D}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function keep(n,r,x){if(x.ok){var c=x.clone();caches.open(n).then(function(k){k.put(r,c)})}return x}
self.addEventListener('fetch',function(e){var u=new URL(e.request.url),p=u.pathname;if(e.request.method!=='GET'||u.origin!==location.origin||/\/p\/[^/]+$/.test(p)||/version\.json$/.test(p))return;
 /* 이름이 바뀌지 않는 한 그대로인 것: 저장본 먼저 */
 if(/\/(fonts|images)\//.test(p)&&!/fonts\.css$/.test(p))return e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request).then(function(x){return keep(S,e.request,x)})}));
 if(/\/(ocr|map\/data)\//.test(p))return e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request).then(function(x){return keep(D,e.request,x)})}));
 /* 앱 본체: 새 판을 먼저 확인하고, 4초 안에 안 되면 저장본 */
 e.respondWith(new Promise(function(y,n){var hit=function(){return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||(e.request.mode==='navigate'?caches.match('./index.html'):undefined)})},t=setTimeout(function(){hit().then(function(r){if(r)y(r)})},4000);fetch(e.request,{cache:'no-cache'}).then(function(x){clearTimeout(t);y(keep(C,e.request.mode==='navigate'?'./index.html':e.request,x))}).catch(function(){clearTimeout(t);hit().then(function(r){r?y(r):n(new Error('offline'))})})}))});
