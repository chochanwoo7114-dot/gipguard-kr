/* 계약 브리핑 묶음(ops/brief10): 손님 숫자로 셈하기, 크게 보기, 인쇄. 적은 숫자는 저장하지도 보내지도 않는다 */
window.BF=function(o){'use strict';
var D=document,R=D.getElementById('brief');if(!R)return;
function won(v){v=Math.round(v/1e4)*1e4;if(v<1e4)return Math.round(v).toLocaleString('ko-KR')+'원';var e=Math.floor(v/1e8),m=Math.round(v%1e8/1e4);return(e?e.toLocaleString('ko-KR')+'억'+(m?' ':''):'')+(m?m.toLocaleString('ko-KR')+'만':'')+' 원'}
function f(v,u){return u==='원'?(v>=1e4?won(v):Math.round(v).toLocaleString('ko-KR')+'원'):(Math.round(v*(v<10||u==='%'&&v<100?10:1))/(v<10||u==='%'&&v<100?10:1)).toLocaleString('ko-KR')+u}
var I=[].slice.call(R.querySelectorAll('.bf-in input')),N=[].slice.call(R.querySelectorAll('.bf-r [data-i]'));
function go(){var a=I.map(function(i){var v=parseFloat(i.value);return isFinite(v)&&v>=0?Math.min(v,1e12):0});N.forEach(function(n){var q=o.f[+n.dataset.i];if(q)n.textContent=f(q.apply(0,a),n.dataset.u)})}
I.forEach(function(i){i.addEventListener('input',go)});go();
/* 공용 간격 맞추기가 묶음 안쪽을 벌려 놓지 않게 되돌린다 */
var z=0;function un(n){if(z<600&&n!==R&&n.getAttribute&&n.getAttribute('style')){z++;n.removeAttribute('style')}}R.querySelectorAll('[style]').forEach(un);new MutationObserver(function(m){m.forEach(function(x){un(x.target)})}).observe(R,{subtree:true,attributes:true,attributeFilter:['style']});
/* 근거 100: 첫 화면이 무거운 홈은 눌렀을 때 가져온다 */
function fill(cb){var h=R.querySelector('.bf-g[data-src]');if(!h)return cb&&cb();fetch(h.dataset.src).then(function(r){return r.json()}).then(function(j){h.removeAttribute('data-src');h.textContent='';var n=1;j.forEach(function(g,k){var d=D.createElement('details'),s=D.createElement('summary'),l=D.createElement('ol');d.open=!k;s.textContent=g[0];l.start=n;n+=g[1].length;g[1].forEach(function(t){var i=D.createElement('li');i.textContent=t;l.append(i)});d.append(s,l);h.append(d)});cb&&cb()}).catch(function(){h.textContent='불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.'})}
var ld=R.querySelector('.bf-ld');if(ld)ld.onclick=function(){fill()};
/* 크게 보기: 한 장에 한 가지. 화살표와 누르기로 넘긴다 */
function show(){fill(function(){var g=D.createElement('dialog'),S=[],c=0,w=D.createElement('div');g.className=R.className+' bf-d';g.setAttribute('aria-label','계약 브리핑 크게 보기');
function add(x){var s=D.createElement('div');s.className='bf-s';[].concat(x).forEach(function(n){if(n)s.append(n.cloneNode(true))});s.querySelectorAll('.bf-bt,.bf-in,.bf-ld').forEach(function(n){n.remove()});s.querySelectorAll('[id]').forEach(function(n){n.removeAttribute('id')});S.push(s);return s}
add(R.querySelector('.bf-h'));R.querySelectorAll('.bf-c').forEach(function(n){add(n)});
var t=R.querySelector('.bf-t4'),L=[].slice.call(R.querySelectorAll('.bf-r>li'));[0,6].forEach(function(k){var s=add(t),u=D.createElement('ol');u.className='bf-r';u.start=k+1;L.slice(k,k+6).forEach(function(l){u.append(l.cloneNode(true))});s.append(u)});
R.querySelectorAll('.bf-g details').forEach(function(d){var s=D.createElement('div'),h=D.createElement('h3');s.className='bf-s bf-gs';h.textContent=d.querySelector('summary').textContent;s.append(h,d.querySelector('ol').cloneNode(true));S.push(s)});
add([R.querySelector('.bf-e')]);
w.className='bf-w';g.append(w);var b=D.createElement('div');b.className='bf-nav';var M=[['이전',-1],['다음',1]].map(function(q){var e=D.createElement('button');e.type='button';e.textContent=q[0];e.onclick=function(){mv(q[1])};return e}),p=D.createElement('span'),x=D.createElement('button');x.type='button';x.textContent='닫기';x.onclick=function(){g.close()};b.append(M[0],p,M[1],x);g.append(b);
function mv(d){c=Math.max(0,Math.min(S.length-1,c+d));w.textContent='';w.append(S[c]);w.scrollTop=0;p.textContent=(c+1)+' / '+S.length;M[0].disabled=!c;M[1].disabled=c===S.length-1}
g.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowRight'||k==='PageDown'||(k===' '&&e.target.tagName!=='BUTTON')){e.preventDefault();mv(1)}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();mv(-1)}});
g.addEventListener('close',function(){g.remove()});D.body.append(g);g.style.setProperty('margin','0','important');g.showModal();mv(0);M[1].focus()})}
/* 인쇄: 이 묶음만 종이로 */
function pr(){fill(function(){var c=R.cloneNode(true);c.removeAttribute('id');c.classList.add('bf-p');c.querySelectorAll('details').forEach(function(d){d.open=true});var v=R.querySelectorAll('input');c.querySelectorAll('input').forEach(function(i,k){i.setAttribute('value',v[k].value)});D.body.append(c);D.documentElement.classList.add('bf-print');function end(){D.documentElement.classList.remove('bf-print');c.remove();removeEventListener('afterprint',end)}addEventListener('afterprint',end);print()})}
R.addEventListener('click',function(e){var b=e.target.closest('[data-bf]');if(b)(b.dataset.bf==='show'?show:pr)()});
if(/[?&]brief=1/.test(location.search))show()};
