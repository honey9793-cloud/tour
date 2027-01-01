/* 투어 꿀팁: QR 비추기. 카메라를 켜 두고 QR이 보이면 바로 읽어 글로 돌려줌. 카메라를 쓸 수 없으면 사진 한 장으로 읽음.
   첫 화면(loader.html)과 앱(real.js)이 함께 씀. 비밀은 들어 있지 않음. 그만두면 빈 글 */
window.Scan = function () {
  'use strict';
  return new Promise(function (done) {
    var box = document.createElement('div'), cam = null, end = false, busy = false, turn = 0, det = null, jq = null, can = document.createElement('canvas'), x = can.getContext('2d', { willReadFrequently: true }), slow = 0;
    box.className = 'qscan'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'QR 비추기');
    box.innerHTML = '<style>.qscan{position:fixed;inset:0;z-index:2147483000;background:#04181c;color:#fff;display:flex;flex-direction:column;font:17px/1.45 "IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-align:center}.qscan .v{flex:1;min-height:0;position:relative;overflow:hidden;background:#000}.qscan video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.qscan .v i{position:absolute;left:50%;top:50%;width:min(66vw,56vh);height:min(66vw,56vh);transform:translate(-50%,-50%);border:4px solid #ffcf5e;border-radius:22px;box-shadow:0 0 0 200vmax #04181c8c}.qscan p{margin:0;padding:12px 18px 4px;word-break:keep-all}.qscan .b{display:flex;gap:10px;justify-content:center;padding:8px 18px calc(16px + env(safe-area-inset-bottom))}.qscan button,.qscan label{display:inline-flex;align-items:center;justify-content:center;height:50px;width:auto;margin:0;padding:0 20px;border:0;border-radius:10px;background:#2d6b78;color:#fff;font-family:inherit;font-size:17px;font-weight:700;line-height:1;cursor:pointer}.qscan input{position:absolute;width:1px;height:1px;opacity:0}</style>'
      + '<div class="v"><video playsinline muted autoplay></video><i></i></div><p role="status">카메라를 켜는 중입니다.</p><div class="b"><label>사진으로 찍기<input type="file" accept="image/*" capture="environment"></label><button type="button">닫기</button></div>';
    document.body.appendChild(box);
    var v = box.querySelector('video'), msg = box.querySelector('p'), pic = box.querySelector('input');
    function fin(t) { if (end) return; end = true; if (cam) cam.getTracks().forEach(function (k) { k.stop(); }); v.srcObject = null; box.remove(); document.removeEventListener('keydown', key, true); if (t && navigator.vibrate) try { navigator.vibrate(30); } catch (e) { } done(t || ''); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); fin(''); } }
    document.addEventListener('keydown', key, true); box.querySelector('button').onclick = function () { fin(''); };
    /* 읽는 도구: 브라우저에 있으면 그것, 없으면(사파리) jsQR */
    var ready = (async function () {
      if ('BarcodeDetector' in window) try { var f = await BarcodeDetector.getSupportedFormats(); if (f.indexOf('qr_code') >= 0) det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { }
      if (!window.jsQR) await new Promise(function (y, n) { var s = document.createElement('script'); s.src = 'ocr/jsqr.js'; s.onload = y; s.onerror = n; document.head.appendChild(s); });
      jq = window.jsQR;
    })().catch(function () { });
    function part(src, w, h, k, size) { /* 가운데 k만큼을 size로 줄여서 봄 */ var a = Math.min(w, h) * k, s = Math.min(size, Math.round(a)); can.width = s; can.height = s; x.fillStyle = '#fff'; x.fillRect(0, 0, s, s); x.drawImage(src, (w - a) / 2, (h - a) / 2, a, a, 0, 0, s, s); return x.getImageData(0, 0, s, s); }
    function whole(src, w, h, size) { var k = Math.min(1, size / Math.max(w, h)); can.width = Math.round(w * k); can.height = Math.round(h * k); x.fillStyle = '#fff'; x.fillRect(0, 0, can.width, can.height); x.drawImage(src, 0, 0, can.width, can.height); return x.getImageData(0, 0, can.width, can.height); }
    function js(d, inv) { var r = jq && jq(d.data, d.width, d.height, { inversionAttempts: inv ? 'attemptBoth' : 'dontInvert' }); return r && r.data || ''; }
    async function look() {
      if (end) return; if (!busy && v.readyState >= 2 && v.videoWidth) {
        busy = true; var w = v.videoWidth, h = v.videoHeight, t = '';
        try { if (det) { var r = await det.detect(v); t = r[0] && r[0].rawValue || ''; } if (!t && jq) { var T = performance.now(); t = js(turn % 3 === 2 ? whole(v, w, h, 900) : part(v, w, h, turn % 3 ? 1 : .72, 640)); slow = performance.now() - T; } } catch (e) { }
        turn++; busy = false; if (t) return fin(t);
      } setTimeout(look, Math.max(60, Math.min(260, slow)));
    }
    /* 사진 한 장: 크기와 자리를 바꿔 가며 */
    pic.onchange = async function () {
      var f = pic.files[0]; pic.value = ''; if (!f) return; msg.textContent = '사진을 읽는 중입니다.'; await ready;
      try {
        var b; try { b = await createImageBitmap(f); } catch (e) { b = new Image(); var u = URL.createObjectURL(f); b.src = u; await b.decode(); URL.revokeObjectURL(u); b = Object.assign(b, {}); }
        var w = b.naturalWidth || b.width, h = b.naturalHeight || b.height, t = '';
        if (det) try { var r = await det.detect(b); t = r[0] && r[0].rawValue || ''; } catch (e) { }
        for (var m of [900, 1300, 600, 1800]) if (!t) t = js(whole(b, w, h, m), 1); for (var k of [.8, .6, .45]) for (var z of [700, 1000]) if (!t) t = js(part(b, w, h, k, z), 1);
        if (t) return fin(t); msg.textContent = 'QR을 읽지 못했습니다. QR이 사진에 크게 나오게 다시 찍거나, 닫고 번호를 넣어 주세요.';
      } catch (e) { msg.textContent = '사진을 읽지 못했습니다. 닫고 번호를 넣어 주세요.'; }
    };
    ready.then(async function () {
      try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw 0; var s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } } }); if (end) return s.getTracks().forEach(function (k) { k.stop(); }); cam = s; v.srcObject = s; await v.play().catch(function () { }); msg.textContent = 'QR을 네모 안에 비추면 저절로 읽습니다.'; look(); }
      catch (e) { msg.textContent = e && e.name === 'NotAllowedError' ? "카메라를 허용하지 않아 켤 수 없습니다. '사진으로 찍기'를 누르거나, 닫고 번호를 넣어 주세요." : "카메라를 켜지 못했습니다. '사진으로 찍기'를 누르거나, 닫고 번호를 넣어 주세요."; }
    });
  });
};
