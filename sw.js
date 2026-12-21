/* Cabina OMG: abre sin internet. Guarda la pagina, la libreria del QR y las tipografias. */
var V='omg-cab-v1',SHELL=['./','./index.html','https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){
    return Promise.all(SHELL.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}))
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
function isLib(u){return u.hostname==='cdnjs.cloudflare.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'}
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(r.mode==='navigate'&&u.origin===self.location.origin){
    e.respondWith(fetch(r).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put('./index.html',cp)})}
      return res;
    }).catch(function(){return caches.match('./index.html').then(function(m){return m||Response.error()})}));
    return;
  }
  if(isLib(u)){
    e.respondWith(caches.match(r).then(function(m){
      var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return m});
      return m||net;
    }));
    return;
  }
  if(u.origin===self.location.origin){
    e.respondWith(fetch(r).catch(function(){return caches.match(r)}));
  }
});
