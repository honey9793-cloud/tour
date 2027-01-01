/* 투어 꿀팁: 모든 기기에서 앱으로 설치(바로가기가 아님). PC는 어디서나, 폰과 아이패드는 첫 화면과 잠긴 화면, ⋯ 메뉴에 단추 하나.
   누르면 크롬의 설치 창이 뜨고, 바탕화면과 시작 메뉴에 아이콘이 생겨 주소창 없는 자기 창으로 열림 */
(function () {
  var N = navigator, A = N.userAgent, home = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || N.standalone === true;
  var ios = /iPhone|iPad|iPod/.test(A) || N.platform === 'MacIntel' && N.maxTouchPoints > 1, and = /Android/.test(A), pc = !ios && !and, chrome = /Chrome\//.test(A) && !/SamsungBrowser|KAKAOTALK|NAVER/i.test(A), mac = pc && /Mac/.test(A) && !chrome;
  if (home || window.top !== window) return;
  { /* 첫 화면에서 앱으로 바뀔 때 듣던 것이 지워지므로 늘 다시 붙임 */ addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.INST = e; }); addEventListener('appinstalled', function () { window.INST = null; off(); say('<b>설치했습니다.</b><br>' + (pc ? '바탕화면과 시작 메뉴' : '홈 화면') + '의 투어 꿀팁 아이콘으로 여세요. 이 창은 닫으셔도 됩니다.'); }); }
  function el(id) { return document.getElementById(id); }
  function off() { var b = el('insb'); if (b) b.remove(); }
  function say(h) { var d = el('insm') || document.createElement('div'); d.id = 'insm'; d.setAttribute('role', 'dialog'); d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#071d22b3;display:grid;place-items:center;padding:20px'; d.innerHTML = '<div style="background:#fff;color:#12282d;border-radius:15px;padding:20px 24px;max-width:430px;font:17px/1.6 sans-serif;text-align:left;word-break:keep-all">' + h + '<div style="text-align:right;margin-top:14px"><button type="button" style="width:auto;height:auto;border:0;border-radius:9px;background:#0e4a56;color:#fff;font:700 16px sans-serif;padding:9px 20px;cursor:pointer">확인</button></div></div>'; document.body.appendChild(d); d.querySelector('button').onclick = function () { d.remove(); }; }
  /* 크롬이 설치 창을 바로 내주지 않을 때: 이미 설치했거나, 다른 브라우저거나, 방금 연 때 */
  function guide() {
    say(ios ? "<b>아이패드와 아이폰은 이렇게 설치합니다</b><br>1. <b>사파리</b>로 이 주소를 엽니다.<br>2. 주소창 옆의 <b>공유</b>(네모에서 위로 나온 화살표)를 누릅니다.<br>3. <b>홈 화면에 추가</b>를 누르고 <b>추가</b>를 누릅니다.<br><br>홈 화면의 앱은 사파리와 따로라, 처음 한 번 초대 번호나 앱 암호를 다시 넣습니다."
      : and ? (chrome ? "<b>크롬 메뉴에서 설치해 주세요</b><br>1. 오른쪽 위 <b>⋮</b>를 누릅니다.<br>2. <b>홈 화면에 추가</b>를 누르고 <b>설치</b>를 고릅니다.<br><br>'앱 열기'로 나오면 이미 설치된 것입니다." : '<b>크롬에서 열어 주세요</b><br>카카오톡이나 다른 브라우저에서는 앱으로 설치되지 않을 수 있습니다. 크롬으로 같은 주소를 열고 이 단추를 누르세요.')
      : mac ? '<b>맥의 사파리에서는</b><br>위 메뉴의 <b>파일</b>에서 <b>Dock에 추가</b>를 누르세요. 크롬으로 열면 이 단추로 바로 설치됩니다.'
      : chrome ? "<b>크롬의 주소창에서 설치해 주세요</b><br>1. 주소창 오른쪽 끝의 <b>설치 그림</b>(모니터에 아래 화살표)을 누릅니다.<br>2. 나온 창에서 <b>설치</b>를 누릅니다.<br><br>그림이 '앱에서 열기'로 나오면 이미 설치된 것입니다. 시작 메뉴에서 '투어 꿀팁'을 찾으세요." : '<b>크롬에서 열어 주세요</b><br>이 브라우저에서는 앱으로 설치할 수 없습니다. 크롬으로 같은 주소를 열고 이 단추를 누르세요.');
  }
  window.INSTGO = function () { var e = window.INST; if (!e) return guide(); window.INST = null; e.prompt(); };
  function put() { if (el('insb') || !document.body) return; var b = document.createElement('button'); b.id = 'insb'; b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M4 5h16v11H4zM9 20h6M12 8v5M9.500 11l2.500 2.500 2.500-2.500"/></svg>' + (pc ? 'PC에 앱으로 설치' : '홈 화면에 앱 설치'); b.style.cssText = 'position:fixed;right:10px;bottom:22px;z-index:61;width:auto;height:auto;border:0;border-radius:22px;background:#ffd98a;color:#12282d;font:700 15px/1.3 sans-serif;padding:9px 17px;box-shadow:0 3px 12px #0005;cursor:pointer'; b.onclick = window.INSTGO; document.body.appendChild(b); /* 폰과 아이패드: 앱을 쓰는 동안에는 가리지 않게 숨김 */ if (!pc) { var s = document.createElement('style'); s.textContent = 'body:has(#gate[hidden]) #insb{display:none}'; document.head.appendChild(s); } }
  if (document.body) put(); else addEventListener('DOMContentLoaded', put);
})();
