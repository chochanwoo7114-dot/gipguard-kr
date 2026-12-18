/* GIP 보안관 — GUARD CORE 10단 무료 프로그램 10개
   모든 계산은 브라우저 안에서만 이루어집니다. 입력값을 서버로 보내지 않습니다. */
(function () {
  'use strict';
  var root = document.getElementById('gg-q10');
  if (!root) return;
  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var YEAR = new Date().getFullYear();

  function dl(name, text, type) {
    var b = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function copy(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = '복사했습니다'; setTimeout(function () { btn.textContent = o; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
  }

  /* ---------- 탭 ---------- */
  var tabs = root.querySelectorAll('.tabs [role=tab]');
  function openTab(pid, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-p') === pid;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById('q10-' + t.getAttribute('data-p')).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', function () { openTab(t.getAttribute('data-p')); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length, j = -1;
      if (k === 'ArrowRight') j = (i + 1) % n; else if (k === 'ArrowLeft') j = (i - 1 + n) % n;
      if (j >= 0) { e.preventDefault(); openTab(tabs[j].getAttribute('data-p'), true); }
    });
  });
  root.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-open]');
    if (!a) return;
    var p = a.getAttribute('data-open');
    if (p === 'gc') return;
    e.preventDefault(); openTab(p);
    var el = document.getElementById('q10-' + p);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#q10-' + p);
  });
  if (/^#q10-p\d+$/.test(location.hash)) openTab(location.hash.slice(5));

  var apps = {};

  /* ---------- P1 10단 자가 진단 ---------- */
  apps.p1 = function (el) {
    var L = ['경계 방화벽', '웹방화벽·디도스', '메일 방어', '단말 방어', '계정·접근', '망 분리', '데이터 보호', '백업·복구', '탐지·대응', '양자내성암호'];
    var Q = [
      [0, '사무실 PC·서버 방화벽이 켜져 있고, 원격 접속(3389·22)은 외부에 열려 있지 않다'],
      [0, '공유기·방화벽 관리자 비밀번호를 기본값에서 바꿨다'],
      [1, '홈페이지·쇼핑몰 앞에 웹방화벽(클라우드 포함)을 두었다'],
      [1, '홈페이지가 HTTPS만 쓰고, 보안 헤더(HSTS 등)를 설정했다'],
      [2, '회사 도메인에 SPF와 DMARC 레코드를 등록했다'],
      [2, '직원이 피싱 메일을 신고하는 방법을 알고 있다'],
      [3, '모든 PC에 백신이 켜져 있고 자동 업데이트된다'],
      [3, '운영체제·브라우저 보안 업데이트를 한 달 안에 적용한다'],
      [4, '관리자 계정과 메일·클라우드에 2단계 인증을 쓴다'],
      [4, '퇴사자·외주 계정을 그날 바로 정리한다'],
      [5, '와이파이를 손님용과 업무용으로 나눴다'],
      [5, '결제·생산·사무 장비가 같은 망에 섞여 있지 않다'],
      [6, '고객 정보·중요 파일은 암호화해 보관한다'],
      [6, '노트북 디스크 암호화(BitLocker·FileVault)를 켰다'],
      [7, '중요 데이터를 다른 장소에도 백업한다(3-2-1)'],
      [7, '최근 6개월 안에 백업에서 실제로 복구해 봤다'],
      [8, '접속·차단 기록을 최소 6개월 보관한다'],
      [8, '사고가 나면 누가 무엇을 먼저 할지 문서로 정해 두었다'],
      [9, '회사에서 쓰는 암호(인증서·VPN·전자서명)가 어디에 무엇인지 목록이 있다'],
      [9, '5년 이상 비밀을 지켜야 할 데이터가 무엇인지 알고, 양자 대비 계획이 있다']
    ];
    var h = '<ol class="q">';
    Q.forEach(function (q, i) {
      h += '<li><span>' + (q[0] + 1) + '단 · ' + esc(q[1]) + '</span><div class="opts">' +
        ['예', '일부', '아니요·모름'].map(function (t, v) { return '<label><input type="radio" name="q10p1-' + i + '" value="' + (2 - v) + '"> ' + t + '</label>'; }).join('') + '</div></li>';
    });
    h += '</ol><button type="button" class="go">결과 보기</button><div class="out" aria-live="polite"></div>';
    el.innerHTML = h;
    $('button.go', el).addEventListener('click', function () {
      var sc = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], miss = 0;
      Q.forEach(function (q, i) {
        var r = el.querySelector('input[name="q10p1-' + i + '"]:checked');
        if (!r) miss++; else sc[q[0]] += +r.value;
      });
      var out = $('.out', el);
      if (miss) { out.innerHTML = '<span class="warn">아직 답하지 않은 문항이 ' + miss + '개 있습니다.</span> 모르는 문항은 “아니요·모름”을 고르세요.'; return; }
      var total = sc.reduce(function (a, b) { return a + b; }, 0), held = 0;
      for (var i = 0; i < 10; i++) { if (sc[i] >= 3) held++; }
      var weak = [];
      var bars = sc.map(function (v, i) { if (v < 3) weak.push((i + 1) + '단 ' + L[i]); return '<div class="bar"><span>' + (i + 1) + '단 ' + L[i] + '</span><i><em style="width:' + (v * 25) + '%"></em></i><b>' + (v * 25) + '</b></div>'; }).join('');
      out.innerHTML = '<p><b>총점 ' + Math.round(total / 40 * 100) + '점</b> · 제대로 막고 있는 단: <b>' + held + ' / 10단</b></p>' + bars +
        (weak.length ? '<p class="bad">먼저 채울 단: ' + weak.join(', ') + '</p><p>각 단 이름을 누르면 위 10단 구조에서 무료 점검 프로그램으로 이어집니다. 정밀 진단이 필요하면 아래 「10단 방화벽 정밀 진단 리포트」를 이용하세요.</p>' : '<p class="ok">10단 모두 기본 이상입니다. 분기마다 다시 점검하세요.</p>');
    });
  };

  /* ---------- P2 양자 위험 계산기 (모스카 부등식) ---------- */
  apps.p2 = function (el) {
    el.innerHTML = '<p>판단 기준: <b>데이터를 지켜야 하는 기간(X) + 암호를 바꾸는 데 걸릴 기간(Y)</b>이 <b>암호를 깨는 양자 컴퓨터가 나올 때까지 남은 기간(Z)</b>보다 길면, 지금 이미 늦어지고 있다는 뜻입니다(모스카 부등식). Z는 아무도 정확히 모르므로 시나리오로 고릅니다.</p>' +
      '<div class="row"><div><label for="q2x">지켜야 할 기간 X (년)</label><input id="q2x" type="number" min="0" max="50" value="10"></div>' +
      '<div><label for="q2y">전환에 걸릴 기간 Y (년)</label><input id="q2y" type="number" min="0" max="20" value="3"></div>' +
      '<div><label for="q2z">양자 위협 시점 Z (가정)</label><select id="q2z"><option value="2030">이른 경우 — 2030년</option><option value="2035" selected>NIST 사용 금지 기준 — 2035년</option><option value="2040">늦은 경우 — 2040년</option></select></div></div>' +
      '<label for="q2k">어떤 데이터인가요?</label><select id="q2k"><option value="5">거래·결제 기록 (보통 5년)</option><option value="10" selected>고객 개인정보·계약서 (10년)</option><option value="20">설계도·핵심 기술·특허 전 자료 (20년)</option><option value="30">의료·법률·장기 기밀 (30년 이상)</option></select>' +
      '<button type="button" class="go">판단하기</button><div class="out" aria-live="polite"></div>';
    $('#q2k', el).addEventListener('change', function () { $('#q2x', el).value = this.value; });
    $('button.go', el).addEventListener('click', function () {
      var x = +$('#q2x', el).value || 0, y = +$('#q2y', el).value || 0, zy = +$('#q2z', el).value, z = Math.max(0, zy - YEAR);
      var gap = x + y - z, out = $('.out', el);
      var lvl = gap > 0 ? '<span class="bad">위험 — ' + gap + '년만큼 이미 늦었습니다.</span> 지금 빼돌려진 암호문은 ' + zy + '년 이후 풀릴 수 있는데, 그때까지도 지켜야 합니다. 암호 자산 목록부터 만들고 오래 지킬 데이터부터 하이브리드 전환을 시작하세요.'
        : gap > -3 ? '<span class="warn">주의 — 여유가 ' + (-gap) + '년뿐입니다.</span> 전환이 예상보다 늘어지면 바로 위험 구간에 들어갑니다. 올해 안에 암호 자산 목록을 만드세요.'
          : '<span class="ok">여유 — ' + (-gap) + '년의 여유가 있습니다.</span> 다만 시나리오가 앞당겨질 수 있으니 2~3년마다 다시 판단하세요.';
      out.innerHTML = '<p>X ' + x + '년 + Y ' + y + '년 = <b>' + (x + y) + '년</b> / Z (' + zy + '년까지) = <b>' + z + '년</b></p><p>' + lvl + '</p><p style="font-size:13px;color:#475569">이 계산은 판단을 돕는 단순 모델입니다. 양자 컴퓨터 등장 시점은 전문가마다 의견이 다릅니다.</p>';
    });
  };

  /* ---------- P3 암호 자산 목록 작성기 ---------- */
  apps.p3 = function (el) {
    var ALG = {
      'RSA-2048': ['bad', '양자 취약 — NIST: 2030년 이후 중단 권고, 2035년 이후 금지', 'ML-KEM(키 교환) 또는 ML-DSA(서명)로, 우선 하이브리드'],
      'RSA-3072 이상': ['bad', '양자 취약 — 2035년 이후 금지', 'ML-KEM·ML-DSA 하이브리드 전환'],
      'ECDSA·ECDH(P-256 등)': ['bad', '양자 취약 — 2035년 이후 금지', 'ML-KEM·ML-DSA 하이브리드 전환'],
      'Ed25519·X25519': ['bad', '양자 취약 — 2035년 이후 금지', 'X25519+ML-KEM-768 하이브리드 등'],
      'DH(유한체)': ['bad', '양자 취약', 'ML-KEM 하이브리드'],
      '3DES·RC4·MD5·SHA-1': ['bad', '지금도 약함 — 양자와 무관하게 즉시 교체', 'AES-256, SHA-384 등으로 바로 교체'],
      'AES-128': ['warn', '대칭키 — 당장 위험은 아님', '오래 지킬 데이터는 AES-256 권장'],
      'AES-256': ['ok', '대칭키 — 충분한 길이', '유지'],
      'SHA-256': ['ok', '해시 — 대부분 용도에 충분', '유지(장기 보관 서명은 SHA-384 검토)'],
      'SHA-384·SHA-512·SHA-3': ['ok', '해시 — 충분한 길이', '유지'],
      'ML-KEM(FIPS 203)': ['ok', '양자내성 키 교환 표준', '유지'],
      'ML-DSA·SLH-DSA(FIPS 204·205)': ['ok', '양자내성 서명 표준', '유지'],
      '모름': ['warn', '확인 필요 — 모르는 것이 가장 큰 위험', '담당 업체에 알고리즘·키 길이를 물어 기록']
    };
    var USE = ['홈페이지 HTTPS 인증서', 'VPN·원격 접속', '메일(S/MIME·TLS)', '전자서명·공동인증서', '데이터베이스 암호화', '백업 파일 암호화', '코드 서명·업데이트', '사내 프로그램 로그인', '결제·PG 연동', '기타'];
    var opt = function (arr) { return arr.map(function (a) { return '<option>' + esc(a) + '</option>'; }).join(''); };
    el.innerHTML = '<div class="row"><div><label for="q3n">시스템 이름</label><input id="q3n" type="text" placeholder="예: 쇼핑몰 웹서버"></div><div><label for="q3u">용도</label><select id="q3u">' + opt(USE) + '</select></div><div><label for="q3a">쓰는 암호</label><select id="q3a">' + opt(Object.keys(ALG)) + '</select></div></div>' +
      '<label for="q3y">이 시스템의 데이터를 지켜야 하는 기간</label><select id="q3y"><option value="1">1년 이하</option><option value="5">5년</option><option value="10" selected>10년</option><option value="20">20년 이상</option></select>' +
      '<button type="button" class="go">목록에 추가</button><button type="button" class="go sub" data-csv>표 내려받기(CSV)</button><button type="button" class="go sub" data-clr>목록 비우기</button>' +
      '<div class="out tw" aria-live="polite"></div><p style="font-size:13px;color:#475569">목록은 이 브라우저에만 저장됩니다. 인증서 정보는 브라우저 주소창 자물쇠 → 인증서 보기에서 “공개 키 알고리즘”으로 확인할 수 있습니다.</p>';
    var KEY = 'gg-q10-cbom', rows = [];
    try { rows = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { rows = []; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
    function prio(r) { var a = ALG[r.a][0]; return a === 'bad' ? (r.y >= 10 ? 1 : 2) : a === 'warn' ? 3 : 4; }
    function draw() {
      var out = $('.out', el);
      if (!rows.length) { out.innerHTML = ''; return; }
      var s = rows.slice().sort(function (a, b) { return prio(a) - prio(b); });
      out.innerHTML = '<table><thead><tr><th>우선</th><th>시스템</th><th>용도</th><th>암호</th><th>판정</th><th>권고</th><th></th></tr></thead><tbody>' +
        s.map(function (r) { var g = ALG[r.a]; return '<tr><td>' + prio(r) + '</td><td>' + esc(r.n) + '</td><td>' + esc(r.u) + '</td><td>' + esc(r.a) + '</td><td class="' + g[0] + '">' + esc(g[1]) + '</td><td>' + esc(g[2]) + '</td><td><button type="button" data-del="' + rows.indexOf(r) + '" aria-label="삭제">✕</button></td></tr>'; }).join('') +
        '</tbody></table><p>양자 취약 ' + rows.filter(function (r) { return ALG[r.a][0] === 'bad'; }).length + '곳 / 전체 ' + rows.length + '곳. 우선순위 1(취약 + 10년 이상 보관)부터 전환하세요.</p>';
    }
    $('button.go', el).addEventListener('click', function () {
      var n = $('#q3n', el).value.trim() || ('시스템 ' + (rows.length + 1));
      rows.push({ n: n.slice(0, 60), u: $('#q3u', el).value, a: $('#q3a', el).value, y: +$('#q3y', el).value });
      $('#q3n', el).value = ''; save(); draw();
    });
    el.addEventListener('click', function (e) {
      var d = e.target.closest('[data-del]');
      if (d) { rows.splice(+d.getAttribute('data-del'), 1); save(); draw(); }
      if (e.target.closest('[data-clr]')) { rows = []; save(); draw(); }
      if (e.target.closest('[data-csv]')) {
        var csv = '\ufeff우선순위,시스템,용도,암호,보관기간(년),판정,권고\n' + rows.map(function (r) { var g = ALG[r.a]; return [prio(r), r.n, r.u, r.a, r.y, g[1], g[2]].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
        dl('암호자산목록_' + YEAR + '.csv', csv, 'text/csv;charset=utf-8');
      }
    });
    draw();
  };

  /* ---------- P4 SPF·DMARC 생성기 ---------- */
  apps.p4 = function (el) {
    el.innerHTML = '<label for="q4d">회사 메일 도메인</label><input id="q4d" type="text" placeholder="예: mycompany.co.kr">' +
      '<label>메일을 보내는 서비스 (해당하는 것 모두)</label>' +
      [['include:_spf.google.com', '구글 워크스페이스(Gmail)'], ['include:spf.protection.outlook.com', '마이크로소프트 365'], ['include:_spf.mail.hiworks.com', '하이웍스'], ['include:mailplug.co.kr', '메일플러그'], ['include:spf.daumcorp.net', '다음 스마트워크'], ['include:servers.mcsv.net', '메일침프(뉴스레터)'], ['include:sendgrid.net', '센드그리드']].map(function (o) { return '<label class="chk"><input type="checkbox" value="' + o[0] + '"> ' + o[1] + '</label>'; }).join('') +
      '<label for="q4ip">직접 운영하는 메일 서버 IP (선택, 쉼표로 구분)</label><input id="q4ip" type="text" placeholder="예: 203.0.113.10">' +
      '<label for="q4p">DMARC 단계</label><select id="q4p"><option value="none">1단계: 감시만(none) — 처음 2~4주</option><option value="quarantine" selected>2단계: 의심 메일 격리(quarantine)</option><option value="reject">3단계: 위조 메일 거절(reject)</option></select>' +
      '<label for="q4r">보고서 받을 메일 (선택)</label><input id="q4r" type="text" placeholder="예: security@mycompany.co.kr">' +
      '<button type="button" class="go">설정값 만들기</button><div class="out" aria-live="polite"></div>' +
      '<p style="font-size:13px;color:#475569">서비스별 SPF 값은 각 회사 안내에 따라 바뀔 수 있으니 적용 전 해당 서비스 도움말에서 한 번 더 확인하세요. 실제 확인은 메일 업체 관리 화면의 안내 값이 우선입니다.</p>';
    $('button.go', el).addEventListener('click', function () {
      var d = $('#q4d', el).value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      var out = $('.out', el);
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) { out.innerHTML = '<span class="warn">도메인을 예: mycompany.co.kr 형식으로 적어 주세요.</span>'; return; }
      var inc = [].map.call(el.querySelectorAll('.chk input:checked'), function (c) { return c.value; });
      var ips = $('#q4ip', el).value.split(',').map(function (s) { return s.trim(); }).filter(function (s) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(s); }).map(function (s) { return 'ip4:' + s; });
      var spf = ['v=spf1'].concat(ips, inc, ['-all']).join(' ');
      var rua = $('#q4r', el).value.trim(), p = $('#q4p', el).value;
      var dmarc = 'v=DMARC1; p=' + p + (p !== 'none' ? '; pct=100' : '') + (rua ? '; rua=mailto:' + rua : '') + '; adkim=r; aspf=r';
      var warn = (inc.length + ips.length === 0) ? '<p class="warn">메일 보내는 서비스를 하나도 고르지 않았습니다. 이대로 등록하면 회사 메일도 거절될 수 있습니다.</p>' : '';
      if (inc.length > 8) warn += '<p class="warn">SPF는 DNS 조회 10회 제한이 있습니다. 서비스가 너무 많으면 정리가 필요합니다.</p>';
      out.innerHTML = warn + '<p><b>① SPF</b> — 호스트: <code>@</code> (또는 ' + esc(d) + '), 유형: TXT</p><pre>' + esc(spf) + '</pre>' +
        '<p><b>② DMARC</b> — 호스트: <code>_dmarc</code>, 유형: TXT</p><pre>' + esc(dmarc) + '</pre>' +
        '<p><b>③ DKIM</b> — 메일 서비스 관리 화면에서 “DKIM 키 생성”을 눌러 나온 값을 등록하세요(서비스마다 다름).</p><button type="button" class="go sub" data-cp>두 값 복사</button>';
      $('[data-cp]', out).addEventListener('click', function () { copy('SPF (@ TXT)\n' + spf + '\n\nDMARC (_dmarc TXT)\n' + dmarc, this); });
    });
  };

  /* ---------- P5 보안 헤더 생성기 ---------- */
  apps.p5 = function (el) {
    el.innerHTML = '<label for="q5s">서버 종류</label><select id="q5s"><option value="nginx">nginx</option><option value="apache">Apache (.htaccess)</option><option value="headers">정적 호스팅 _headers (Netlify·Cloudflare Pages)</option></select>' +
      '<label class="chk"><input type="checkbox" id="q5h" checked> HTTPS만 쓴다 (HSTS 1년)</label>' +
      '<label class="chk"><input type="checkbox" id="q5f" checked> 다른 사이트가 우리 페이지를 틀(iframe)에 넣지 못하게</label>' +
      '<label class="chk"><input type="checkbox" id="q5c"> 콘텐츠 보안 정책(CSP)도 넣기 — 외부 스크립트를 쓰면 먼저 보고 모드로 시험</label>' +
      '<label for="q5x">허용할 외부 스크립트 주소 (CSP용, 공백으로 구분)</label><input id="q5x" type="text" placeholder="예: https://www.googletagmanager.com https://cdn.jsdelivr.net">' +
      '<button type="button" class="go">설정 만들기</button><div class="out" aria-live="polite"></div>';
    $('button.go', el).addEventListener('click', function () {
      var H = [['X-Content-Type-Options', 'nosniff'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()']];
      if ($('#q5h', el).checked) H.unshift(['Strict-Transport-Security', 'max-age=31536000; includeSubDomains']);
      if ($('#q5f', el).checked) H.push(['X-Frame-Options', 'SAMEORIGIN']);
      var csp = false;
      if ($('#q5c', el).checked) {
        var x = $('#q5x', el).value.trim().split(/\s+/).filter(function (u) { return /^https:\/\/[a-z0-9.-]+/i.test(u); }).join(' ');
        H.push(['Content-Security-Policy-Report-Only', "default-src 'self'; script-src 'self'" + (x ? ' ' + x : '') + "; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'"]);
        csp = true;
      }
      var s = $('#q5s', el).value, t;
      if (s === 'nginx') t = '# server { ... } 블록 안에 넣으세요\n' + H.map(function (h) { return 'add_header ' + h[0] + ' "' + h[1] + '" always;'; }).join('\n') + '\nserver_tokens off;';
      else if (s === 'apache') t = '<IfModule mod_headers.c>\n' + H.map(function (h) { return '  Header always set ' + h[0] + ' "' + h[1] + '"'; }).join('\n') + '\n</IfModule>\nServerSignature Off';
      else t = '/*\n' + H.map(function (h) { return '  ' + h[0] + ': ' + h[1]; }).join('\n');
      var out = $('.out', el);
      out.innerHTML = '<pre>' + esc(t) + '</pre>' + (csp ? '<p class="warn">CSP는 보고 모드(Report-Only)로 만들었습니다. 1~2주 동안 화면이 깨지지 않는지 확인한 뒤 이름에서 “-Report-Only”를 빼세요.</p>' : '') +
        '<p>적용 전 설정 파일을 백업하고, 적용 후 홈페이지·결제·로그인 화면이 정상인지 확인하세요.</p><button type="button" class="go sub" data-cp>복사</button><button type="button" class="go sub" data-dl>파일로 받기</button>';
      $('[data-cp]', out).addEventListener('click', function () { copy(t, this); });
      $('[data-dl]', out).addEventListener('click', function () { dl(s === 'headers' ? '_headers' : s === 'apache' ? 'security-headers.htaccess' : 'security-headers.conf', t); });
    });
  };

  /* ---------- P6 비밀번호 강도 검사·안전 문구 생성기 ---------- */
  apps.p6 = function (el) {
    var COMMON = ['123456', '123456789', 'password', 'qwerty', '111111', '12345678', 'abc123', '1q2w3e4r', '1q2w3e4r!', 'qwer1234', 'asdf1234', 'admin', 'admin123', 'iloveyou', 'password1', 'zxcvbnm', '000000', 'a123456', 'p@ssw0rd', 'welcome', 'dragon', 'sunshine', 'qwerty123', '1234qwer', 'love', 'korea', 'samsung'];
    var WORDS = ['바다', '구름', '연필', '사과', '기차', '노을', '호랑이', '우체국', '자전거', '등대', '달빛', '소나무', '고래', '나비', '시계', '모래', '한강', '단풍', '별빛', '창문', '커피', '보리', '참새', '두부', '김밥', '라디오', '우산', '책상', '편지', '거울', '피아노', '감자', '토끼', '분수', '안개', '정원', '열쇠', '사다리', '풍선', '수박', '은행잎', '돌다리', '파도', '지도', '나침반', '등불', '여우', '눈사람', '오솔길', '벽돌', '연못', '갈매기', '선인장', '종이배', '망원경', '밀가루', '도토리', '무지개', '항구', '빗방울', '산책', '카메라', '손수건', '연꽃'];
    el.innerHTML = '<label for="q6p">검사할 비밀번호 (화면에서만 계산, 저장·전송 안 함)</label><input id="q6p" type="password" autocomplete="off" spellcheck="false">' +
      '<label class="chk"><input type="checkbox" id="q6s"> 글자 보이기</label><div class="out" id="q6o" aria-live="polite"></div>' +
      '<h4 style="margin-top:18px;font-size:17px">외우기 쉬운 안전 문구 만들기</h4><p class="pd">무작위로 고른 낱말 4~5개를 이어 붙이면 길고 외우기 쉽습니다. 무작위 선택은 브라우저의 암호용 난수(crypto)를 씁니다.</p>' +
      '<label for="q6n">낱말 수</label><select id="q6n"><option>4</option><option selected>5</option><option>6</option></select><button type="button" class="go">문구 만들기</button><div class="out" id="q6g" aria-live="polite"></div>';
    function rnd(n) { var a = new Uint32Array(1); var lim = Math.floor(4294967296 / n) * n, v; do { crypto.getRandomValues(a); v = a[0]; } while (v >= lim); return v % n; }
    function check() {
      var p = $('#q6p', el).value, o = $('#q6o', el);
      if (!p) { o.innerHTML = ''; return; }
      var pool = 0;
      if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^A-Za-z0-9가-힣]/.test(p)) pool += 33; if (/[가-힣]/.test(p)) pool += 2350;
      var bits = Math.round(p.length * Math.log2(Math.max(pool, 2)));
      var tips = [];
      var low = p.toLowerCase();
      if (COMMON.indexOf(low) >= 0) { bits = 5; tips.push('가장 흔한 비밀번호 목록에 있습니다. 공격자가 맨 처음 시도합니다.'); }
      if (/(.)\1{2,}/.test(p)) { bits -= 10; tips.push('같은 글자가 3번 이상 반복됩니다.'); }
      if (/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|zxcv)/i.test(p)) { bits -= 12; tips.push('키보드·숫자 순서가 들어 있습니다.'); }
      if (/(19|20)\d{2}/.test(p)) { bits -= 6; tips.push('연도처럼 보이는 숫자가 있습니다(생일·입사 연도는 추측하기 쉽습니다).'); }
      if (p.length < 12) tips.push('12자 이상을 권합니다.');
      bits = Math.max(bits, 0);
      var lv = bits < 40 ? ['bad', '매우 약함 — 몇 분~몇 시간이면 뚫릴 수 있습니다'] : bits < 60 ? ['warn', '보통 — 중요한 계정에는 부족합니다'] : bits < 80 ? ['ok', '강함'] : ['ok', '매우 강함'];
      o.innerHTML = '<p class="' + lv[0] + '">' + lv[1] + ' (추정 ' + (bits < 10 ? '10비트 미만' : '약 ' + bits + '비트') + ')</p>' + (tips.length ? '<ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '') +
        '<p style="font-size:13px;color:#475569">강한 비밀번호도 유출되면 소용없습니다. 관리자·메일·클라우드 계정은 2단계 인증을 함께 켜세요. 이 점수는 대략적인 추정입니다.</p>';
    }
    $('#q6p', el).addEventListener('input', check);
    $('#q6s', el).addEventListener('change', function () { $('#q6p', el).type = this.checked ? 'text' : 'password'; });
    $('button.go', el).addEventListener('click', function () {
      var n = +$('#q6n', el).value, w = [];
      for (var i = 0; i < n; i++) w.push(WORDS[rnd(WORDS.length)]);
      var num = String(rnd(90) + 10), sym = '!@#$%^&*'[rnd(8)];
      var phrase = w.join('-') + sym + num;
      var bits = Math.round(n * Math.log2(WORDS.length) + Math.log2(8 * 90));
      var g = $('#q6g', el);
      g.innerHTML = '<pre>' + esc(phrase) + '</pre><p>추정 약 ' + bits + '비트. 한글 자판 그대로 입력되지 않는 사이트는 영문 자판으로 친 글자(예: 바다 → qkek)로 써도 됩니다.</p><button type="button" class="go sub" data-cp>복사</button>';
      $('[data-cp]', g).addEventListener('click', function () { copy(phrase, this); });
    });
  };

  /* ---------- P7 의심 링크 판별 도우미 ---------- */
  apps.p7 = function (el) {
    var BRANDS = ['naver', 'kakao', 'coupang', 'google', 'apple', 'microsoft', 'paypal', 'kbstar', 'shinhan', 'wooribank', 'hanabank', 'nhbank', 'toss', 'samsung', 'hometax', 'gov', 'epost', 'cjlogistics', 'hanjin', 'lotteglogis', 'kepco', 'nhis', 'nps'];
    var SHORT = ['bit.ly', 'han.gl', 'me2.do', 'url.kr', 'tinyurl.com', 'is.gd', 'vo.la', 'buly.kr', 'c11.kr', 't.ly', 'shorturl.at', 'cutt.ly', 'rb.gy', 'ow.ly', 'goo.gl', 'naver.me'];
    el.innerHTML = '<label for="q7u">의심되는 링크를 붙여 넣으세요 (열지 말고 복사만)</label><input id="q7u" type="text" placeholder="예: http://naver-security.co/login">' +
      '<button type="button" class="go">살펴보기</button><div class="out" aria-live="polite"></div>' +
      '<p style="font-size:13px;color:#475569">이 도우미는 주소의 모양만 봅니다. 문제가 없어 보여도 안전하다는 뜻은 아닙니다. 의심되면 열지 말고 회사 담당자나 118(KISA)에 물어보세요.</p>';
    $('button.go', el).addEventListener('click', function () {
      var raw = $('#q7u', el).value.trim(), out = $('.out', el), f = [], score = 0;
      if (!raw) { out.innerHTML = ''; return; }
      var u;
      try { u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : 'http://' + raw); } catch (e) { out.innerHTML = '<span class="warn">주소 형식을 읽을 수 없습니다.</span>'; return; }
      var host = u.hostname.toLowerCase();
      var add = function (w, t) { score += w; f.push(t); };
      if (u.protocol === 'http:') add(1, '암호화되지 않은 http 주소입니다. 로그인·결제를 요구하면 피하세요.');
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.indexOf(':') >= 0) add(3, '도메인 대신 숫자 IP 주소를 씁니다. 정상 기업 안내 링크에서는 드뭅니다.');
      if (host.indexOf('xn--') >= 0) add(3, '국제화 도메인(xn--)입니다. 비슷하게 생긴 글자로 유명 사이트를 흉내 낼 수 있습니다.');
      if (SHORT.indexOf(host) >= 0) add(2, '단축 주소입니다. 실제 목적지가 숨겨져 있습니다.');
      if (u.username || raw.indexOf('@') > raw.indexOf('//') + 2 && raw.indexOf('@') < (raw.indexOf('/', 8) > 0 ? raw.indexOf('/', 8) : raw.length)) add(3, '주소 안에 @가 있습니다. @ 앞부분은 무시되고 뒤쪽 주소로 갑니다.');
      var parts = host.split('.');
      if (parts.length > 4) add(1, '하위 도메인이 많습니다(' + parts.length + '단계). 진짜 회사 이름은 맨 끝 두세 마디를 보세요.');
      var reg = parts.slice(-3).join('.');
      var base = /\.(co|or|go|ac|ne|re)\.kr$/.test(host) ? parts.slice(-3)[0] : parts.slice(-2)[0];
      BRANDS.forEach(function (b) {
        if (host.indexOf(b) >= 0 && base !== b) add(3, '“' + b + '”라는 이름이 들어 있지만 실제 도메인의 주인은 “' + base + '”입니다. 사칭 주소에서 흔한 모양입니다.');
      });
      if (/[0-9]/.test(base) && /(naver|kakao|coupang|toss|nav3r|kakA0)/i.test(base.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e'))) add(3, '숫자로 글자를 흉내 낸 도메인입니다(예: 0→o, 1→l).');
      if (/-(login|secure|verify|update|security|account|support|event|gift)|(login|secure|verify|update|security|account)-/.test(host)) add(2, '도메인에 login·secure·verify 같은 말이 붙어 있습니다.');
      if (/\.(zip|mov|top|xyz|click|shop|icu|cyou|buzz|rest|cam|monster)$/.test(host)) add(1, '최근 악용 신고가 잦은 최상위 도메인입니다(그 자체로 위험하다는 뜻은 아님).');
      if (/\.(apk|exe|scr|bat|js|vbs|msi|iso)(\?|$)/i.test(u.pathname)) add(4, '파일을 바로 내려받는 주소입니다(' + u.pathname.split('.').pop() + '). 특히 .apk는 휴대폰 악성 앱 설치에 쓰입니다.');
      if (raw.length > 150) add(1, '주소가 매우 깁니다.');
      var lv = score >= 4 ? '<p class="bad">위험 신호가 많습니다. 열지 마세요.</p>' : score >= 2 ? '<p class="warn">주의가 필요합니다. 공식 앱이나 직접 입력한 주소로 확인하세요.</p>' : '<p class="ok">눈에 띄는 위험 신호는 없습니다. 그래도 개인정보·결제를 요구하면 공식 경로로 다시 확인하세요.</p>';
      out.innerHTML = lv + '<p>실제로 접속하게 되는 도메인: <b>' + esc(reg) + '</b></p>' + (f.length ? '<ul>' + f.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '');
    });
  };

  /* ---------- P8 백업 3-2-1 설계기 ---------- */
  apps.p8 = function (el) {
    el.innerHTML = '<div class="row"><div><label for="q8g">백업할 데이터 양 (GB)</label><input id="q8g" type="number" min="1" value="200"></div>' +
      '<div><label for="q8r">잃어도 버틸 수 있는 작업 시간</label><select id="q8r"><option value="1">1시간</option><option value="4">4시간</option><option value="24" selected>하루</option><option value="168">일주일</option></select></div>' +
      '<div><label for="q8t">멈춰도 되는 최대 시간</label><select id="q8t"><option value="4">4시간</option><option value="24" selected>하루</option><option value="72">사흘</option></select></div></div>' +
      '<label for="q8c">변경되는 비율 (하루)</label><select id="q8c"><option value="0.02">적음 — 문서 위주 2%</option><option value="0.05" selected>보통 — 5%</option><option value="0.15">많음 — 디자인·영상 15%</option></select>' +
      '<button type="button" class="go">설계하기</button><div class="out" aria-live="polite"></div>';
    $('button.go', el).addEventListener('click', function () {
      var g = Math.max(1, +$('#q8g', el).value || 1), r = +$('#q8r', el).value, t = +$('#q8t', el).value, c = +$('#q8c', el).value;
      var freq = r <= 1 ? '1시간마다 (스냅샷)' : r <= 4 ? '4시간마다' : r <= 24 ? '매일 밤' : '매주';
      var keepD = 30, keepW = 12, keepM = 12;
      var daily = g * c;
      var store = Math.ceil((g + daily * keepD + daily * 7 * 0.6 * keepW + daily * 30 * 0.4 * keepM) * 1.2);
      var rest = t <= 4 ? '같은 건물의 NAS에서 바로 복구 + 예비 PC 1대 준비' : t <= 24 ? 'NAS에서 복구, 실패 시 클라우드에서 내려받기' : '클라우드·외장 디스크 복구로 충분';
      var hours = Math.ceil(g / 100 * 0.5 * 10) / 10;
      var out = $('.out', el);
      out.innerHTML = '<table><tbody>' +
        '<tr><th>사본 3개</th><td>원본(업무 PC·서버) + 사내 백업(NAS) + 외부 백업(클라우드 또는 다른 장소 보관 디스크)</td></tr>' +
        '<tr><th>매체 2종</th><td>NAS 디스크 + 클라우드(또는 외장 디스크)</td></tr>' +
        '<tr><th>외부 1곳</th><td>랜섬웨어가 닿지 않게 <b>변경 불가(불변) 보관</b> 또는 평소엔 연결을 끊어 두는 디스크</td></tr>' +
        '<tr><th>백업 주기</th><td>' + freq + ', 외부 사본은 하루 1번 이상</td></tr>' +
        '<tr><th>보관 기간</th><td>일별 ' + keepD + '일 · 주별 ' + keepW + '주 · 월별 ' + keepM + '개월</td></tr>' +
        '<tr><th>필요 용량(추정)</th><td>사본마다 약 <b>' + store.toLocaleString() + 'GB</b> (여유 20% 포함)</td></tr>' +
        '<tr><th>복구 방법</th><td>' + rest + '</td></tr>' +
        '<tr><th>복구 시험</th><td>분기 1회 — 파일 10개 무작위 복구 + 반기 1회 PC 1대 전체 복구. 1Gbps 사내망 기준 전체 복구에 대략 ' + hours + '시간 이상(장비 성능에 따라 다름)</td></tr>' +
        '</tbody></table><p>백업 관리자 계정은 업무 계정과 따로 만들고 2단계 인증을 켜세요. 랜섬웨어는 백업부터 지우려 합니다.</p>';
    });
  };

  /* ---------- P9 사고 대응 플레이북 생성기 ---------- */
  apps.p9 = function (el) {
    var BOOK = {
      ransom: ['랜섬웨어(파일이 잠기고 돈을 요구)', [
        '감염 PC의 랜선을 뽑고 와이파이를 끕니다. 전원은 끄지 않습니다(증거 보존).',
        '같은 망의 NAS·공유 폴더 연결을 끊고, 백업 장치가 연결돼 있으면 즉시 분리합니다.',
        '화면(협박 문구)을 휴대폰으로 촬영하고 발견 시각을 기록합니다.',
        '책임자에게 알리고 KISA 118 또는 경찰청 사이버수사국(ecrm.police.go.kr)에 신고합니다.',
        '돈을 보내기 전에 반드시 전문가와 상의합니다. 보내도 복구된다는 확신이 없습니다.'
      ], [
        '감염 범위(어느 PC·서버까지)를 확인하고, 깨끗한 백업이 언제 것인지 찾습니다.',
        '모든 관리자·메일 비밀번호를 깨끗한 기기에서 바꿉니다.',
        '고객 정보가 들어 있던 시스템이면 개인정보 유출 여부를 확인합니다(유출 시 신고 의무 확인).',
        '복구는 깨끗하게 다시 설치한 기기에 백업을 되살리는 순서로 합니다.'
      ]],
      leak: ['정보 유출(고객 정보·자료가 밖으로 나감)', [
        '유출 경로로 보이는 계정·서버 접속을 막고, 접속 기록을 지우지 말고 보존합니다.',
        '무엇이 몇 건, 언제부터 나갔는지 아는 만큼 기록합니다.',
        '책임자와 개인정보 보호책임자에게 바로 알립니다.',
        'KISA 118(개인정보침해 신고)에 문의해 신고 대상·기한을 확인합니다.'
      ], [
        '개인정보 유출이면 법령에 따른 정보주체 통지·기관 신고 기한을 확인해 지킵니다(전문가 확인).',
        '같은 방법이 또 쓰이지 않게 취약점을 고치고, 관련 계정 비밀번호를 모두 바꿉니다.',
        '고객 안내문을 사실대로, 할 일(비밀번호 변경 등)과 함께 보냅니다.',
        '재발 방지 대책을 문서로 남깁니다.'
      ]],
      acct: ['계정 탈취(메일·관리자 계정이 남의 손에)', [
        '깨끗한 기기에서 해당 계정 비밀번호를 바꾸고 “모든 기기에서 로그아웃”을 누릅니다.',
        '2단계 인증을 켜고, 복구 이메일·전화번호가 바뀌지 않았는지 확인합니다.',
        '메일 자동 전달·필터 규칙이 몰래 추가됐는지 확인하고 지웁니다.',
        '거래처에 “우리 이름으로 온 계좌 변경 요청은 전화로 확인해 달라”고 알립니다.'
      ], [
        '같은 비밀번호를 쓰던 다른 계정도 모두 바꿉니다.',
        '로그인 기록에서 낯선 장소·기기 접속을 확인합니다.',
        '송금 피해가 있으면 바로 은행에 지급 정지를 요청하고 경찰에 신고합니다.',
        '직원 대상으로 피싱 사례를 공유합니다.'
      ]]
    };
    el.innerHTML = '<label for="q9k">어떤 사고인가요?</label><select id="q9k"><option value="ransom">랜섬웨어</option><option value="leak">정보 유출</option><option value="acct">계정 탈취</option></select>' +
      '<div class="row"><div><label for="q9c">회사 이름</label><input id="q9c" type="text"></div><div><label for="q9a">사고 책임자 (이름·연락처)</label><input id="q9a" type="text"></div><div><label for="q9i">IT 담당·협력 업체 연락처</label><input id="q9i" type="text"></div></div>' +
      '<button type="button" class="go">플레이북 만들기</button><div class="out" aria-live="polite"></div>';
    $('button.go', el).addEventListener('click', function () {
      var k = $('#q9k', el).value, b = BOOK[k], co = $('#q9c', el).value.trim() || '우리 회사', a = $('#q9a', el).value.trim() || '(적어 두세요)', it = $('#q9i', el).value.trim() || '(적어 두세요)';
      var txt = co + ' 사고 대응 플레이북 — ' + b[0] + '\n작성일 ' + new Date().toLocaleDateString('ko-KR') + '\n\n[연락처]\n사고 책임자: ' + a + '\nIT 담당·협력 업체: ' + it + '\nKISA 118 (24시간) · 경찰청 사이버수사국 ecrm.police.go.kr\n\n[처음 1시간]\n' +
        b[1].map(function (s, i) { return (i + 1) + '. [ ] ' + s; }).join('\n') + '\n\n[24시간 안에]\n' + b[2].map(function (s, i) { return (i + 1) + '. [ ] ' + s; }).join('\n') +
        '\n\n[기록할 것]\n발견 시각 / 발견한 사람 / 처음 본 증상 / 한 조치와 시각 / 연락한 곳\n\n※ 법적 신고 의무와 기한은 사고 내용에 따라 다르므로 KISA·전문가에게 확인하세요.';
      var out = $('.out', el);
      out.innerHTML = '<pre>' + esc(txt) + '</pre><p>출력해서 사무실 벽과 책임자 휴대폰에 함께 두세요. 사고 때는 회사 PC가 안 켜질 수 있습니다.</p><button type="button" class="go sub" data-dl>파일로 받기</button><button type="button" class="go sub" data-pr>인쇄</button>';
      $('[data-dl]', out).addEventListener('click', function () { dl(co.replace(/[^\w가-힣 ._-]/g, '') + ' 사고대응 플레이북.txt', txt); });
      $('[data-pr]', out).addEventListener('click', function () { var w = window.open('', '_blank'); if (!w) return; w.document.write('<pre style="font:15px/1.7 sans-serif;white-space:pre-wrap">' + esc(txt) + '</pre>'); w.document.close(); w.print(); });
    });
  };

  /* ---------- P10 파일 무결성 확인기 ---------- */
  apps.p10 = function (el) {
    el.innerHTML = '<label for="q10f">확인할 파일 (컴퓨터 안에서만 계산, 업로드하지 않음)</label><input id="q10f" type="file">' +
      '<label for="q10h">원본에 적힌 해시값 (선택 — 붙여 넣으면 자동 비교)</label><input id="q10h" type="text" placeholder="예: 3a7bd3e2360a3d...">' +
      '<div class="out" aria-live="polite"></div><p style="font-size:13px;color:#475569">프로그램·업데이트 파일을 내려받은 뒤, 제작사가 공개한 해시값과 같으면 중간에 바뀌지 않은 파일입니다. 양자 시대에도 SHA-384처럼 긴 해시는 계속 쓸 수 있습니다. 2GB가 넘는 파일은 브라우저에서 느릴 수 있습니다.</p>';
    function hex(buf) { return [].map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
    function run() {
      var f = $('#q10f', el).files[0], out = $('.out', el);
      if (!f) return;
      if (!(window.crypto && crypto.subtle)) { out.innerHTML = '<span class="warn">이 브라우저는 해시 계산을 지원하지 않습니다(https 주소에서 열어 주세요).</span>'; return; }
      out.textContent = '계산 중…';
      f.arrayBuffer().then(function (ab) {
        return Promise.all([crypto.subtle.digest('SHA-256', ab), crypto.subtle.digest('SHA-384', ab)]);
      }).then(function (r) {
        var h256 = hex(r[0]), h384 = hex(r[1]);
        var want = $('#q10h', el).value.trim().toLowerCase().replace(/\s+/g, ''), cmp = '';
        if (want) cmp = (want === h256 || want === h384) ? '<p class="ok">원본 해시와 같습니다. 파일이 바뀌지 않았습니다.</p>' : '<p class="bad">원본 해시와 다릅니다. 파일을 쓰지 말고 공식 경로에서 다시 받으세요.</p>';
        out.innerHTML = cmp + '<p><b>' + esc(f.name) + '</b> (' + f.size.toLocaleString() + '바이트)</p><p>SHA-256</p><pre>' + h256 + '</pre><p>SHA-384</p><pre>' + h384 + '</pre>';
      }).catch(function () { out.innerHTML = '<span class="warn">파일을 읽지 못했습니다. 파일이 너무 크면 다른 도구를 쓰세요.</span>'; });
    }
    $('#q10f', el).addEventListener('change', run);
    $('#q10h', el).addEventListener('change', run);
  };

  root.querySelectorAll('.app[data-app]').forEach(function (el) {
    var f = apps[el.getAttribute('data-app')];
    if (f) { try { f(el); } catch (e) { el.textContent = '프로그램을 불러오지 못했습니다. 새로고침해 주세요.'; } }
  });
})();
