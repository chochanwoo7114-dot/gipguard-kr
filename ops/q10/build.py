# -*- coding: utf-8 -*-
"""GIP 보안관 — GUARD CORE 퀀텀 10단 섹션 생성. index.html 의 Q10 마커 사이를 교체한다."""
import re, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
IDX = ROOT / 'index.html'

LAYERS = [
 (1,'경계 방화벽','기본은 모두 막고 필요한 문만 엽니다. 원격 접속·파일 공유 같은 위험한 문부터 닫습니다.','gc','GUARD CORE 규칙 생성기'),
 (2,'웹방화벽·디도스 방어','홈페이지·쇼핑몰의 관리자·결제·조회 페이지를 노리는 공격을 걸러 냅니다. 보안 헤더로 브라우저 쪽 문도 잠급니다.','p5','보안 헤더 생성기'),
 (3,'메일 방어','회사 도메인을 사칭한 메일과 피싱 링크를 막습니다. SPF·DMARC로 위조 메일을 거절하게 합니다.','p4','메일 위조 방지 레코드 생성기'),
 (4,'단말 방어(EDR)','직원 PC의 이상 행동을 잡아 백신이 놓친 악성코드를 멈춥니다.','p7','의심 링크 판별 도우미'),
 (5,'계정·접근 통제','관리자 2단계 인증, 퇴사자 계정 정리, 최소 권한. 해킹 사고의 출발점인 계정을 지킵니다.','p6','비밀번호 강도 검사기'),
 (6,'망 분리','감염돼도 번지지 않게 사무·생산·결제망을 나눕니다.','gc','GUARD CORE 규칙 생성기'),
 (7,'데이터 보호·무결성','중요 파일은 암호화하고, 받은 파일이 바뀌지 않았는지 해시로 확인합니다.','p10','파일 무결성 확인기'),
 (8,'백업·복구','3-2-1 백업과 정기 복구 시험으로 랜섬웨어 뒤에도 되살아납니다.','p8','백업 3-2-1 설계기'),
 (9,'탐지·사고 대응','기록을 남기고, 사고가 나면 누가 무엇을 먼저 할지 미리 정해 둡니다.','p9','사고 대응 플레이북 생성기'),
 (10,'양자내성암호(PQC)','오늘 빼돌린 암호문을 미래의 양자 컴퓨터가 풀지 못하게, 암호를 양자내성암호로 단계 전환합니다.','p2','양자 위험 계산기'),
]

PROGS = [
 ('p1','10단 방화벽 자가 진단','20문항으로 우리 회사가 10단 중 몇 단까지 막고 있는지 단별 점수로 봅니다.','전 단'),
 ('p2','양자 위험 계산기','데이터를 몇 년 지켜야 하는지와 전환에 걸릴 기간으로, 지금 양자 대비가 필요한지 판단합니다.','10단'),
 ('p3','암호 자산 목록 작성기','시스템마다 쓰는 암호를 적으면 양자에 취약한지 자동으로 표시하고 표로 내려받습니다.','10단·7단'),
 ('p4','메일 위조 방지 레코드 생성기','회사 도메인의 SPF·DMARC 설정값을 만들어 DNS에 그대로 붙여 넣게 합니다.','3단'),
 ('p5','보안 헤더 생성기','홈페이지 서버(nginx·Apache·정적 호스팅)에 넣을 보안 헤더 설정을 만듭니다.','2단'),
 ('p6','비밀번호 강도 검사·안전 문구 생성기','입력한 비밀번호가 얼마나 버티는지 보고, 외우기 쉬운 안전 문구를 만듭니다.','5단'),
 ('p7','의심 링크 판별 도우미','문자·메일로 온 링크를 붙여 넣으면 사칭·우회 주소의 흔한 특징을 짚어 줍니다.','3단·4단'),
 ('p8','백업 3-2-1 설계기','데이터 양과 감당 가능한 손실 시간으로 백업 횟수·보관 위치·복구 시험 일정을 짭니다.','8단'),
 ('p9','사고 대응 플레이북 생성기','랜섬웨어·정보 유출·계정 탈취별로 첫 1시간·24시간에 할 일을 체크리스트로 만듭니다.','9단'),
 ('p10','파일 무결성 확인기','내려받은 파일의 SHA-256·SHA-384 값을 계산해 원본과 같은지 확인합니다.','7단'),
]

# (상품 id, 이름, 공급가, 연결 프로그램, 설명)
PRODS = [
 ('GRD-10F','10단 방화벽 정밀 진단 리포트',99000,'p1','자가 진단 결과와 회사가 보낸 현황표를 바탕으로 10단별 빈틈, 우선순위 10가지, 3개월 실행표를 정리한 리포트(PDF). 결제 후 10영업일.'),
 ('GRD-QRISK','양자 위험 평가 리포트',49000,'p2','지켜야 할 데이터별 보존 기간과 전환 기간을 따져 양자 대비가 급한 순서를 정한 리포트(PDF).'),
 ('GRD-CBOM','암호 자산 목록화·PQC 전환 로드맵',290000,'p3','시스템 최대 20곳의 암호 사용 현황을 목록으로 정리하고, 기존 암호와 양자내성암호를 함께 쓰는 하이브리드 전환 순서를 설계(원격, 회사 제공 자료 기준).'),
 ('GRD-MAIL','메일 위조 방지 설정 지원',79000,'p4','도메인 1개의 SPF·DKIM·DMARC 설정값 작성과 적용 확인을 원격으로 돕습니다(DNS 관리 화면은 회사가 열어 줌).'),
 ('GRD-HDR','홈페이지 보안 헤더 점검·설정 파일',99000,'p5','도메인 1개의 공개 응답 헤더·인증서 상태를 점검하고, 서버에 맞는 설정 파일을 드립니다. 공격 시도(모의 해킹)는 하지 않습니다.'),
 ('GRD-PW','직원 계정 보안 키트',29000,'p6','비밀번호·2단계 인증 사내 규정 서식, 퇴사자 계정 정리 점검표, 직원 안내문(HWP·DOCX·PDF).'),
 ('GRD-PHISH','피싱 대응 직원 교육 키트',39000,'p7','교안 20장, 사례 퀴즈 30문항, 의심 메일 신고 절차 포스터(PDF·PPTX).'),
 ('GRD-BACKUP','랜섬웨어 대비 백업·복구 설계',149000,'p8','회사 데이터 현황을 받아 3-2-1 백업 구성, 보관 기간, 분기 복구 시험 시나리오를 설계해 드립니다(원격).'),
 ('GRD-IR','사고 대응 플레이북 맞춤 작성',149000,'p9','회사 조직·연락처·시스템에 맞춘 사고 대응 플레이북 3종(랜섬웨어·유출·계정 탈취)과 KISA 신고 절차(DOCX·PDF).'),
 ('GRD-Q10','퀀텀 10단 연간 이용권',490000,'all','위 자료·키트 전부, 10단 정밀 진단 리포트 연 2회, 양자 위험 평가, 암호 자산 목록화(10곳까지), 분기 보안 위협 브리핑.'),
]

def vat(p): return p + p//10
def won(n): return f'{n:,}원'

def html():
    L=[]
    L.append('<!-- Q10:START -->')
    L.append('<section class="sec" id="gg-q10" aria-labelledby="gg-q10-h"><div class="q10">')
    L.append('<p class="tag">GUARD CORE 10단 · 양자보안 대비</p>')
    L.append('<h2 id="gg-q10-h">해킹은 한 겹을 뚫고 들어옵니다.<br>그래서 열 겹으로 막습니다.</h2>')
    L.append('<p class="lead">GIP 보안관의 방어 체계를 경계 방화벽부터 양자내성암호까지 <b>10단</b>으로 나눴습니다. 한 단이 뚫려도 다음 단이 막고, 맨 위 10단은 미래의 양자 컴퓨터까지 대비합니다. 아래 무료 프로그램 10개로 오늘 바로 점검하고, 필요한 단만 골라 맡기세요.</p>')
    # tower
    L.append('<div class="q10-top"><ol class="tower" aria-label="방화벽 10단 구조">')
    for n,name,desc,prog,pname in reversed(LAYERS):
        tgt = '#gc-gen' if prog=='gc' else f'#q10-{prog}'
        L.append(f'<li data-l="{n}"><details><summary><span class="n">{n}단</span><b>{name}</b></summary><p>{desc}</p><a href="{tgt}" data-open="{prog}">무료로 점검: {pname}</a></details></li>')
    L.append('</ol>')
    # why quantum
    L.append('<aside class="why"><h3>왜 지금 양자보안인가</h3><ul>')
    L.append('<li><b>미국 표준 기관이 날짜를 박았습니다.</b> NIST는 2026년 10월 27일 최종 전환 지침(IR 8547)에서 RSA·타원곡선처럼 양자 컴퓨터에 취약한 공개키 암호를 2030년 이후 사용 중단 권고, 2035년 이후 사용 금지로 정했습니다.</li>')
    L.append('<li><b>한국도 일정을 앞당겼습니다.</b> 정부는 2023년 마스터플랜에서 2035년 전환을 목표로 잡았고, 2026년 11월에는 국가 기밀·기반시설 같은 중요 시스템 목표를 2031년으로 당겼습니다.</li>')
    L.append('<li><b>“지금 훔치고 나중에 푼다.”</b> 오늘 빼돌린 암호문을 보관했다가 양자 컴퓨터가 나오면 해독하는 공격입니다. 5년, 10년 지켜야 할 고객 정보·설계도·계약서는 지금부터 준비해야 합니다.</li>')
    L.append('<li><b>대칭키 암호는 길이를 충분히.</b> AES 같은 대칭키 암호와 SHA-2 해시는 충분한 길이(AES-256, SHA-384 등)로 계속 쓰는 것이 일반적인 권고입니다. 바꿔야 할 것은 주로 공개키 쪽입니다.</li>')
    L.append('</ul><p class="src">출처: <a href="https://csrc.nist.gov/Projects/Post-Quantum-Cryptography" target="_blank" rel="noopener">NIST 양자내성암호 프로젝트</a> · <a href="https://zdnet.co.kr/view?no=20261116155444" target="_blank" rel="noopener">지디넷코리아(2026-11-16)</a> · <a href="https://m.boannews.com/html/detail.html?idx=142139" target="_blank" rel="noopener">보안뉴스(2026-02-12)</a></p>')
    L.append('<p class="note">GIP 보안관은 양자내성암호를 직접 개발·판매하지 않습니다. 회사의 암호 사용 현황을 정리하고, 검증된 국내외 제품으로 단계 전환하도록 설계·연결합니다.</p></aside></div>')
    # programs
    L.append('<h3 class="h3">무료 프로그램 10개 — 입력값은 이 화면 안에서만 계산되고 어디로도 보내지 않습니다</h3>')
    L.append('<div class="tabs" role="tablist" aria-label="무료 보안 프로그램 10개">')
    for i,(pid,name,desc,lay) in enumerate(PROGS):
        L.append(f'<button type="button" role="tab" id="q10-t-{pid}" aria-controls="q10-{pid}" aria-selected="{"true" if i==0 else "false"}" data-p="{pid}"><span>{lay}</span>{name}</button>')
    L.append('</div>')
    for i,(pid,name,desc,lay) in enumerate(PROGS):
        hid = '' if i==0 else ' hidden'
        L.append(f'<div class="panel" role="tabpanel" id="q10-{pid}" aria-labelledby="q10-t-{pid}"{hid}><h4>{name}</h4><p class="pd">{desc}</p><div class="app" data-app="{pid}"><noscript>이 프로그램은 자바스크립트를 켜야 동작합니다.</noscript></div></div>')
    # products
    L.append('<h3 class="h3" id="gg-q10-shop">10단 보안 상품 10가지 — 정해진 가격으로 바로 결제</h3>')
    L.append('<p class="pd">위 무료 프로그램으로 스스로 점검한 뒤, 손이 더 필요한 단만 골라 맡기세요. 가격은 부가세 포함이며, 원격으로 진행합니다. 장비 설치·24시간 관제가 필요하면 위 <a href="#gg-prod">4대 보안 상품</a>으로 견적을 드립니다.</p>')
    L.append('<ul class="prods">')
    for k,(pid,name,price,prog,desc) in enumerate(PRODS,1):
        link = '' if prog=='all' else f'<a class="try" href="#q10-{prog}" data-open="{prog}">먼저 무료로 해 보기</a>'
        best = ' best' if pid=='GRD-Q10' else ''
        L.append(f'<li class="pc{best}"><span class="k">{k:02d}</span><h4>{name}</h4><p>{desc}</p><p class="pr"><b>{won(vat(price))}</b><small>({won(price)} + 부가세)</small></p><div class="act"><a class="buy" href="https://www.gipax.kr/pay/#{pid}">결제하기</a>{link}</div></li>')
    L.append('</ul>')
    L.append('<p class="fine">판매: 지팍스(GIPAX) · 결제는 지팍스 결제 센터에서 진행합니다. 자료 상품은 결제 후 이메일로 보내 드리고, 원격 작업 상품은 결제 후 일정을 잡아 10영업일 안에 결과물을 드립니다. 모든 작업은 회사가 동의한 범위에서만 하며, 허락 없는 해킹 시도는 하지 않습니다. 보안 상품은 위험을 줄이는 수단이며 사고가 전혀 일어나지 않는다고 약속하지 않습니다. 사고가 나면 KISA 118로 먼저 신고하세요.</p>')
    L.append('</div></section>')
    L.append('<!-- Q10:END -->')
    return '\n'.join(L)

CSS = r'''<style id="gg-q10-css">
html body #gg-q10{max-width:1240px;margin:18px auto 0;padding:0 12px}
html body #gg-q10 .q10{background:#071228;color:#DCE6F2;border-radius:28px;padding:30px 20px;border:1px solid #1C3D6E}
@media(min-width:900px){html body #gg-q10 .q10{padding:46px 50px}}
html body #gg-q10 .tag{display:inline-block;background:#5EEAD4;color:#04122B;font:800 13px/1 var(--font-body);padding:8px 12px;border-radius:999px;margin:0}
html body #gg-q10 h2{color:#fff;font-size:clamp(27px,4.2vw,44px);line-height:1.2;margin:14px 0 10px;word-break:keep-all}
html body #gg-q10 .lead{font-size:clamp(16px,1.6vw,18.5px);color:#C3D1E3;max-width:880px;word-break:keep-all;line-height:1.65}
html body #gg-q10 .lead b{color:#FBBF24}
html body #gg-q10 .q10-top{display:grid;gap:22px;margin-top:20px}
@media(min-width:1000px){html body #gg-q10 .q10-top{grid-template-columns:1.1fr .9fr;align-items:start}}
html body #gg-q10 .tower{list-style:none;margin:0;padding:0;display:grid;gap:6px}
html body #gg-q10 .tower li{border-radius:14px;background:#0B1F42;border:1px solid #234A85}
html body #gg-q10 .tower li[data-l="10"]{background:linear-gradient(90deg,#063A3A,#0B2A5C);border-color:#5EEAD4}
html body #gg-q10 .tower summary{cursor:pointer;display:flex;gap:12px;align-items:center;min-height:48px;padding:6px 14px;list-style:none;color:#fff}
html body #gg-q10 .tower summary::-webkit-details-marker{display:none}
html body #gg-q10 .tower summary:after{content:"+";margin-left:auto;color:#93C5FD;font-weight:700}
html body #gg-q10 .tower details[open] summary:after{content:"−"}
html body #gg-q10 .tower .n{flex:0 0 auto;min-width:46px;text-align:center;font:800 14px/1.8 var(--font-mono);color:#04122B;background:#93C5FD;border-radius:8px}
html body #gg-q10 .tower li[data-l="10"] .n{background:#5EEAD4}
html body #gg-q10 .tower b{font-size:16px}
html body #gg-q10 .tower details p{margin:0;padding:0 14px 6px 72px;color:#C3D1E3;font-size:14.5px;line-height:1.6;word-break:keep-all}
html body #gg-q10 .tower details a{display:inline-flex;min-height:40px;align-items:center;margin:0 14px 10px 72px;color:#5EEAD4;font-weight:700}
html body #gg-q10 .why{background:#0A1A36;border:1px solid #2A4F86;border-radius:20px;padding:18px 20px}
html body #gg-q10 .why h3{color:#fff;margin:0 0 10px;font-size:20px}
html body #gg-q10 .why ul{margin:0;padding-left:18px;display:grid;gap:10px}
html body #gg-q10 .why li{font-size:14.5px;line-height:1.65;color:#C3D1E3;word-break:keep-all}
html body #gg-q10 .why li b{color:#fff;display:block}
html body #gg-q10 .src,html body #gg-q10 .note{font-size:13px;color:#9FB2CC;margin:12px 0 0;line-height:1.6}
html body #gg-q10 .src a,html body #gg-q10 .fine a,html body #gg-q10 .pd a{color:#93C5FD}
html body #gg-q10 .h3{color:#fff;font-size:clamp(19px,2.2vw,24px);margin:34px 0 12px;word-break:keep-all;line-height:1.4}
html body #gg-q10 .tabs{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}
html body #gg-q10 .tabs button{flex:0 0 auto;min-height:56px;max-width:210px;text-align:left;border:1px solid #2A4F86;background:#0B1F42;color:#DCE6F2;border-radius:14px;padding:8px 12px;font:700 14px/1.35 var(--font-body);cursor:pointer;word-break:keep-all}
@media(min-width:900px){html body #gg-q10 .tabs{display:grid;grid-template-columns:repeat(5,1fr);overflow:visible}html body #gg-q10 .tabs button{max-width:none}}
html body #gg-q10 .tabs button span{display:block;font:600 12px var(--font-mono);color:#93C5FD}
html body #gg-q10 .tabs button[aria-selected="true"]{background:#FBBF24;color:#04122B;border-color:#FBBF24}
html body #gg-q10 .tabs button[aria-selected="true"] span{color:#5A3B00}
html body #gg-q10 .tabs button:focus-visible,html body #gg-q10 a:focus-visible,html body #gg-q10 summary:focus-visible{outline:3px solid #5EEAD4;outline-offset:2px}
html body #gg-q10 .panel{background:#F5F8FC;color:#0F172A;border-radius:20px;padding:20px;margin-top:10px}
html body #gg-q10 .panel h4{margin:0 0 4px;font-size:20px;color:#0A1630}
html body #gg-q10 .panel .pd{color:#334155;margin:0 0 12px}
html body #gg-q10 .pd{color:#C3D1E3;font-size:15px;line-height:1.6;word-break:keep-all}
html body #gg-q10 .app label{display:block;font-weight:700;font-size:14.5px;margin:10px 0 4px;color:#0F172A}
html body #gg-q10 .app input[type=text],html body #gg-q10 .app input[type=number],html body #gg-q10 .app input[type=password],html body #gg-q10 .app select,html body #gg-q10 .app textarea{width:100%;box-sizing:border-box;min-height:44px;border:1px solid #94A3B8;border-radius:10px;padding:8px 12px;font:15px var(--font-body);background:#fff;color:#0F172A}
html body #gg-q10 .app textarea{min-height:90px;font-family:var(--font-mono);font-size:13.5px}
html body #gg-q10 .app .row{display:grid;gap:10px}
@media(min-width:700px){html body #gg-q10 .app .row{grid-template-columns:repeat(3,1fr)}}
html body #gg-q10 .app .chk{display:flex;gap:8px;align-items:flex-start;font-weight:500;margin:6px 0}
html body #gg-q10 .app .chk input{width:20px;height:20px;margin-top:2px;flex:0 0 auto}
html body #gg-q10 .app button.go{min-height:46px;padding:10px 20px;border:0;border-radius:999px;background:#0A1630;color:#fff;font:800 15px var(--font-body);cursor:pointer;margin:12px 8px 0 0}
html body #gg-q10 .app button.sub{background:#fff;color:#0A1630;border:1px solid #0A1630}
html body #gg-q10 .app .out{margin-top:14px;background:#fff;border:1px solid #CBD5E1;border-radius:14px;padding:14px;font-size:15px;line-height:1.65;word-break:keep-all}
html body #gg-q10 .app .out:empty{display:none}
html body #gg-q10 .app pre{white-space:pre-wrap;word-break:break-all;background:#0A1630;color:#E2E8F0;border-radius:10px;padding:12px;font:13px/1.55 var(--font-mono);overflow-x:auto}
html body #gg-q10 .app .bar{display:grid;grid-template-columns:120px 1fr 44px;gap:8px;align-items:center;margin:4px 0;font-size:14px}
html body #gg-q10 .app .bar i{display:block;height:12px;border-radius:6px;background:#E2E8F0;overflow:hidden}
html body #gg-q10 .app .bar i em{display:block;height:100%;background:#0E7C6B}
html body #gg-q10 .app .bad{color:#B42318;font-weight:700}
html body #gg-q10 .app .ok{color:#0E7C6B;font-weight:700}
html body #gg-q10 .app .warn{color:#A15C00;font-weight:700}
html body #gg-q10 .app table{width:100%;border-collapse:collapse;font-size:14px}
html body #gg-q10 .app th,html body #gg-q10 .app td{border:1px solid #CBD5E1;padding:6px 8px;text-align:left;vertical-align:top}
html body #gg-q10 .app .tw{overflow-x:auto}
html body #gg-q10 .app ol.q{padding-left:22px;margin:0}
html body #gg-q10 .app ol.q li{margin:8px 0}
html body #gg-q10 .app ol.q .opts{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
html body #gg-q10 .app ol.q .opts label{display:inline-flex;align-items:center;gap:6px;margin:0;font-weight:500;min-height:40px;padding:0 12px;border:1px solid #CBD5E1;border-radius:999px;background:#fff;cursor:pointer}
html body #gg-q10 .prods{list-style:none;margin:0;padding:0;display:grid;gap:12px}
@media(min-width:700px){html body #gg-q10 .prods{grid-template-columns:1fr 1fr}}
@media(min-width:1100px){html body #gg-q10 .prods{grid-template-columns:repeat(3,1fr)}}
html body #gg-q10 .pc{background:#0B1F42;border:1px solid #234A85;border-radius:18px;padding:16px 18px;display:flex;flex-direction:column}
html body #gg-q10 .pc.best{border:2px solid #FBBF24;background:#14254A}
html body #gg-q10 .pc .k{font:700 13px var(--font-mono);color:#93C5FD}
html body #gg-q10 .pc h4{color:#fff;margin:4px 0 6px;font-size:17.5px;word-break:keep-all}
html body #gg-q10 .pc p{margin:0 0 8px;font-size:14.5px;line-height:1.6;color:#C3D1E3;word-break:keep-all}
html body #gg-q10 .pc .pr{margin-top:auto}
html body #gg-q10 .pc .pr b{font-size:22px;color:#FBBF24;display:block}
html body #gg-q10 .pc .pr small{color:#9FB2CC}
html body #gg-q10 .pc .act{display:flex;gap:8px;flex-wrap:wrap}
html body #gg-q10 .pc .act a{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border-radius:999px;font-weight:800;text-decoration:none;font-size:14.5px}
html body #gg-q10 .pc .buy{background:#FBBF24;color:#04122B}
html body #gg-q10 .pc .try{border:1px solid #5EEAD4;color:#5EEAD4}
html body #gg-q10 .fine{font-size:13px;color:#9FB2CC;line-height:1.65;margin:16px 0 0;word-break:keep-all}
@media print{html body #gg-q10 .q10{background:#fff;color:#000}}
</style>'''

def main():
    s = IDX.read_text(encoding='utf-8')
    block = html()
    if '<!-- Q10:START -->' in s:
        s = re.sub(r'<!-- Q10:START -->.*?<!-- Q10:END -->', lambda m: block, s, flags=re.S)
    else:
        i = s.find('<section class="sec" id="gg-value"')
        assert i > 0
        s = s[:i] + block + '\n' + s[i:]
    if 'id="gg-q10-css"' in s:
        s = re.sub(r'<style id="gg-q10-css">.*?</style>', lambda m: CSS, s, flags=re.S)
    else:
        s = s.replace('<style id="gg-core-css">', CSS + '\n<style id="gg-core-css">', 1)
    if 'guard-q10.js' not in s:
        s = s.replace('<script src="guard-core.js?v=2" defer></script>', '<script src="guard-core.js?v=2" defer></script><script src="guard-q10.js?v=1" defer></script>', 1)
    IDX.write_text(s, encoding='utf-8')
    (ROOT/'ops/q10/products.json').write_text(json.dumps([{'id':p[0],'name':p[1],'price':vat(p[2]),'supply':p[2],'prog':p[3],'desc':p[4]} for p in PRODS],ensure_ascii=False,indent=1),encoding='utf-8')
    print('ok', len(block))
if __name__ == '__main__': main()
