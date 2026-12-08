/* GIP GUARD CORE — 자체 개발 방화벽 정책 생성기 (브라우저 안에서만 동작, 입력값은 어디로도 전송하지 않음) */
(function () {
  var R = document.getElementById('gc-gen'); if (!R || R.__gc) return; R.__gc = 1;
  var $ = function (s) { return R.querySelector(s); };
  function ipOk(v) {
    if (!v) return true;
    return v.split(/[\s,]+/).filter(Boolean).every(function (x) {
      var m = x.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(\/(\d{1,2}))?$/);
      if (!m) return false;
      for (var i = 1; i <= 4; i++) if (+m[i] > 255) return false;
      return !m[6] || +m[6] <= 32;
    });
  }
  function ips(v) { return v.split(/[\s,]+/).filter(Boolean); }
  function opts() {
    return {
      os: $('#gc-os').value,
      web: $('#gc-web').checked,
      mail: $('#gc-mail').checked,
      admin: $('#gc-admin').value.trim(),
      remote: $('#gc-remote').checked,
      smbout: $('#gc-smbout').checked,
      log: $('#gc-log').checked
    };
  }
  function ps(o) {
    var L = [], a = ips(o.admin);
    L.push('# GIP GUARD CORE — Windows 방화벽 기본 정책 (관리자 권한 PowerShell에서 실행)');
    L.push('# 생성일: ' + new Date().toISOString().slice(0, 10) + ' | 적용 전 현재 설정 백업: netsh advfirewall export "C:\\gipguard-backup.wfw"');
    L.push('# 되돌리기: netsh advfirewall import "C:\\gipguard-backup.wfw"');
    L.push('netsh advfirewall export "C:\\gipguard-backup.wfw"');
    L.push('');
    L.push('# 1) 모든 프로필 켜기 + 들어오는 연결은 기본 차단(허용 규칙만 통과)');
    var prof = 'Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True -DefaultInboundAction Block -DefaultOutboundAction Allow';
    if (o.log) prof += ' -LogBlocked True -LogMaxSizeKilobytes 16384';
    L.push(prof);
    L.push('');
    L.push('# 2) 원격 데스크톱(RDP) — 랜섬웨어의 대표 침입 경로');
    L.push('Get-NetFirewallRule -Group "@FirewallAPI.dll,-28752" -ErrorAction SilentlyContinue | Disable-NetFirewallRule');
    if (o.remote && a.length) {
      L.push('New-NetFirewallRule -DisplayName "GIPGUARD RDP office only" -Direction Inbound -Protocol TCP -LocalPort 3389 -RemoteAddress ' + a.join(',') + ' -Action Allow');
    } else {
      L.push('# 외부 원격 접속을 쓰지 않으므로 RDP 허용 규칙을 만들지 않습니다(기본 차단).');
    }
    L.push('');
    L.push('# 3) 파일 공유(SMB)·NetBIOS — 공용(Public) 네트워크에서 들어오는 연결 차단');
    L.push('New-NetFirewallRule -DisplayName "GIPGUARD block SMB/NetBIOS on Public" -Direction Inbound -Profile Public -Protocol TCP -LocalPort 135,139,445 -Action Block');
    L.push('New-NetFirewallRule -DisplayName "GIPGUARD block NetBIOS UDP on Public" -Direction Inbound -Profile Public -Protocol UDP -LocalPort 137,138 -Action Block');
    if (o.smbout) {
      L.push('');
      L.push('# 4) 인터넷으로 나가는 SMB 차단(자격 증명 유출·확산 방지). 사내망 공유는 영향 없음');
      L.push('New-NetFirewallRule -DisplayName "GIPGUARD block SMB to Internet" -Direction Outbound -Protocol TCP -RemotePort 445,139 -RemoteAddress Internet -Action Block');
    }
    if (o.web) {
      L.push('');
      L.push('# 5) 이 PC/서버가 웹 서비스를 제공하는 경우에만: 80·443 허용');
      L.push('New-NetFirewallRule -DisplayName "GIPGUARD allow web" -Direction Inbound -Protocol TCP -LocalPort 80,443 -Action Allow');
    }
    if (o.mail) {
      L.push('');
      L.push('# 6) 메일 서버인 경우에만: SMTP·제출·IMAPS 허용');
      L.push('New-NetFirewallRule -DisplayName "GIPGUARD allow mail" -Direction Inbound -Protocol TCP -LocalPort 25,587,993 -Action Allow');
    }
    L.push('');
    L.push('# 확인: Get-NetFirewallProfile | Format-Table Name,Enabled,DefaultInboundAction');
    L.push('# 차단 기록 위치: %systemroot%\\system32\\LogFiles\\Firewall\\pfirewall.log');
    return L.join('\r\n') + '\r\n';
  }
  function nft(o) {
    var L = [], a = ips(o.admin), tcp = [];
    if (o.web) tcp.push('80', '443');
    if (o.mail) tcp.push('25', '587', '993');
    L.push('#!/usr/sbin/nft -f');
    L.push('# GIP GUARD CORE — Linux 서버 기본 방화벽 (nftables)');
    L.push('# 생성일: ' + new Date().toISOString().slice(0, 10));
    L.push('# 적용 전: 콘솔(원격이 끊겨도 들어갈 수 있는 경로)을 확보하고, 기존 규칙을 백업하세요: nft list ruleset > /root/nft-backup.conf');
    L.push('# 시험 적용: nft -c -f 이파일 (문법 검사)  →  nft -f 이파일');
    L.push('# Docker 등 다른 프로그램이 만든 규칙이 있다면 아래 flush 줄을 지우고 표만 추가하세요.');
    L.push('flush ruleset');
    L.push('');
    L.push('table inet gipguard {');
    L.push('  chain input {');
    L.push('    type filter hook input priority 0; policy drop;');
    L.push('    ct state established,related accept');
    L.push('    ct state invalid drop');
    L.push('    iif "lo" accept');
    L.push('    ip protocol icmp icmp type { echo-request, destination-unreachable, time-exceeded } limit rate 5/second accept');
    L.push('    meta l4proto ipv6-icmp accept');
    if (o.remote && a.length) {
      L.push('    ip saddr { ' + a.join(', ') + ' } tcp dport 22 accept');
    } else if (o.remote) {
      L.push('    tcp dport 22 ct state new limit rate 6/minute accept');
    }
    if (tcp.length) L.push('    tcp dport { ' + tcp.join(', ') + ' } accept');
    if (o.log) L.push('    limit rate 10/minute log prefix "GIPGUARD-DROP " level info');
    L.push('  }');
    L.push('  chain forward {');
    L.push('    type filter hook forward priority 0; policy drop;');
    L.push('  }');
    L.push('  chain output {');
    L.push('    type filter hook output priority 0; policy accept;');
    if (o.smbout) L.push('    tcp dport { 139, 445 } ip daddr != { 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 } drop');
    L.push('    tcp dport 23 drop');
    L.push('  }');
    L.push('}');
    return L.join('\n') + '\n';
  }
  function dl(name, text, type) {
    var b = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var u = URL.createObjectURL(b), x = document.createElement('a');
    x.href = u; x.download = name; document.body.appendChild(x); x.click();
    setTimeout(function () { URL.revokeObjectURL(u); x.remove(); }, 500);
  }
  function render() {
    var o = opts(), err = $('#gc-err');
    if (!ipOk(o.admin)) { err.textContent = '사무실 IP 형식을 확인해 주세요. 예: 203.0.113.10 또는 203.0.113.0/24'; return null; }
    err.textContent = '';
    if (o.remote && !o.admin) err.textContent = '사무실 IP를 넣지 않으면 원격 접속은 ' + (o.os === 'win' ? '허용하지 않습니다(기본 차단).' : '분당 6회로 제한해서만 엽니다.');
    var t = o.os === 'win' ? ps(o) : nft(o);
    $('#gc-out').textContent = t;
    return { o: o, t: t };
  }
  R.addEventListener('change', render);
  R.addEventListener('input', function (e) { if (e.target.id === 'gc-admin') render(); });
  $('#gc-dl').addEventListener('click', function () {
    var r = render(); if (!r) return;
    if (r.o.os === 'win') dl('gipguard-windows-firewall.ps1', '\ufeff' + r.t);
    else dl('gipguard-nftables.conf', r.t);
  });
  $('#gc-copy').addEventListener('click', function () {
    var r = render(); if (!r) return;
    var btn = this;
    try { navigator.clipboard.writeText(r.t).then(function () { btn.textContent = '복사됨'; setTimeout(function () { btn.textContent = '복사'; }, 1500); }); } catch (e) {}
  });
  render();
})();

/* GIP GUARD 4대 상품 가격표 — 업종 위험도 × 회사 규모 */
(function () {
  var R = document.getElementById('gp-calc'); if (!R || R.__gp) return; R.__gp = 1;
  var IND = [["제조(부품·금형)",3],["식품 제조",2],["도소매·유통",2],["온라인 쇼핑몰",3],["음식점·프랜차이즈",1],["카페·베이커리",1],["병·의원",3],["치과·한의원",2],["약국",2],["학원·교육",2],["어린이집·유치원",2],["부동산 중개",2],["건설·인테리어",2],["물류·운송",2],["여행·숙박",2],["미용·뷰티",1],["피트니스·스포츠",1],["세무·회계 사무소",3],["법무·특허 사무소",3],["IT·소프트웨어 개발",3],["디자인·광고·마케팅",2],["미디어·출판",2],["핀테크·결제",3],["가상자산·블록체인",3],["보험·대출 중개",3],["자동차 정비·판매",1],["농축수산",1],["화학·바이오 연구",3],["콜센터·고객센터 대행",3],["비영리·협회·단체",1],["제조 — 자동차 부품", 3],["제조 — 반도체·전자부품", 3],["제조 — 전기·전자기기", 3],["제조 — 디스플레이·2차전지 소재", 3],["제조 — 기계·장비", 3],["제조 — 금속 가공·주조", 2],["제조 — 플라스틱·고무 제품", 2],["제조 — 화학 제품", 3],["제조 — 의약품·의료기기", 3],["제조 — 화장품", 2],["제조 — 섬유·의류", 2],["제조 — 가구·목재", 1],["제조 — 인쇄·포장재", 2],["제조 — 음료·주류", 2],["제조 — 건축자재", 2],["제조 — 조선·해양 기자재", 3],["제조 — 방산·항공 부품", 3],["제조 — 정밀광학·계측기기", 3],["제조 — 로봇·자동화 설비", 3],["제조 — 에너지·발전 설비 부품", 3]];
  var BASE = { lite: [69000, 139000, 249000], std: [290000, 590000, 1090000], tri: [690000, 1390000, 2490000], qtm: [990000, 1990000, 3490000] };
  var SETUP = { lite: [99000, 290000, 690000], std: [390000, 990000, 2490000], tri: [990000, 2900000, 6900000], qtm: [1900000, 4900000, 9900000] };
  var SNOTE = { lite: '원격 1일 · 12개월 약정 시 50% 할인', std: '방문 설치 3~5일 · 장비 별도', tri: '2~3주 · 모의 해킹 점검 포함 · 2회 분납', qtm: '4~8주 · 진단 30% · 전환 70% 분납' };
  var MUL = { 1: 1, 2: 1.15, 3: 1.3 };
  var NAME = { lite: '라이트', std: '스탠다드', tri: '트리플', qtm: '퀀텀' };
  var RISK = { 1: '일반', 2: '주의', 3: '고위험' };
  function price(v, m) { if (m === 1) return v; return Math.ceil(v * m / 10000) * 10000 - 1000; }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  var sel = R.querySelector('#gp-ind'), sz = R.querySelector('#gp-size'), out = R.querySelector('#gp-out');
  sel.innerHTML = IND.map(function (r, i) { return '<option value="' + i + '">' + r[0] + '</option>'; }).join('');
  function rec(risk, s) { if (s === 0) return risk >= 3 ? 'std' : 'lite'; if (s === 1) return risk >= 2 ? 'std' : 'lite'; return risk >= 3 ? 'tri' : 'std'; }
  function render() {
    var r = IND[+sel.value], risk = r[1], s = +sz.value, m = MUL[risk], best = rec(risk, s);
    var h = '<p class="gp-meta">' + r[0] + ' · 위험도 <b>' + RISK[risk] + '</b>' + (m > 1 ? ' (기준가 × ' + m + ')' : ' (기준가 그대로)') + '</p><div class="gp-cards">';
    ['lite', 'std', 'tri', 'qtm'].forEach(function (k) {
      var setup = SETUP[k][s];
      h += '<div class="gp-c' + (k === best ? ' best' : '') + '">' + (k === best ? '<span class="gp-b">추천</span>' : '') +
        '<b>' + NAME[k] + '</b><span class="gp-m">월 ' + won(price(BASE[k][s], m)) + ' 관리비</span><span class="gp-s">최초 설치비 1회 ' + won(setup) + '</span><span class="gp-s" style="opacity:.8;font-size:12.5px">' + SNOTE[k] + '</span></div>';
    });
    out.innerHTML = h + '</div>';
  }
  sel.addEventListener('change', render); sz.addEventListener('change', render);
  var q = new URLSearchParams(location.search);
  if (q.get('ind')) { var n = +q.get('ind') - 1; if (n >= 0 && n < IND.length) sel.value = String(n); }
  if (q.get('size')) { var z = { S: 0, M: 1, L: 2 }[q.get('size')]; if (z !== undefined) sz.value = String(z); }
  render();
})();
