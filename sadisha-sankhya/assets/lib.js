(function(){
'use strict';
var rnd=function(n){return Math.floor(Math.random()*n)};
var cl=function(x){return Math.round(x*1e4)/1e4};
var sg=function(n){n=cl(n);return n>0?'(+'+n+')':n<0?'(-'+Math.abs(n)+')':'(0)'};
var sd=function(n){n=cl(n);return n>0?'+'+n:n<0?'-'+Math.abs(n):'0'};
var $=function(s,r){return (r||document).querySelector(s)};
var AC=null;
function tone(f,d,type,v,t0){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;o.connect(g);g.connect(AC.destination);var t=AC.currentTime+(t0||0);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.start(t);o.stop(t+d+.03)}catch(e){}}
var sound={ok:function(){tone(660,.15,'sine',.18);tone(880,.28,'sine',.18,.12)},bad:function(){tone(200,.3,'sawtooth',.08)},tick:function(){tone(520,.07,'triangle',.08)},fin:function(){tone(523,.15);tone(659,.15,'sine',.15,.15);tone(784,.35,'sine',.15,.3)}};
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
/* ---- answer widget ---- */
function mkAns(mode,fixed){
  var w=el('span','answ'),inp=el('input','abox');
  inp.setAttribute('inputmode','decimal');inp.setAttribute('autocomplete','off');inp.setAttribute('autocapitalize','off');inp.setAttribute('aria-label','පිළිතුර');
  var s=mode==='tri'?'':'+',tb=[],sb=null;
  if(mode==='free'){sb=el('button','sgn','+');sb.type='button';sb.setAttribute('aria-label','ධන / ඍණ');
    sb.onclick=function(){s=s==='+'?'-':'+';sb.textContent=s==='+'?'+':'−'};w.appendChild(sb)}
  else if(mode==='tri'){var g=el('span','tris');[['','නැත'],['+','+'],['-','−']].forEach(function(p){var b=el('button','tri',p[1]);b.type='button';b.dataset.v=p[0];
      b.onclick=function(){s=p[0];ref()};tb.push(b);g.appendChild(b)});w.appendChild(g);}
  else if(mode==='fixed'){w.appendChild(el('span','eq',fixed==='-'?'−':'+'))}
  w.appendChild(inp);
  function ref(){tb.forEach(function(b){b.classList.toggle('on',b.dataset.v===s)})}
  ref();
  w.get=function(){var t=inp.value.trim().replace(',','.');if(t===''||isNaN(+t))return null;var m=Math.abs(+t);return {m:m,neg:t.charAt(0)==='-',s:s}};
  w.value=function(){var g=w.get();if(!g)return null;if(mode==='fixed')return fixed==='-'?-g.m:g.m;return (g.neg||s==='-')?-g.m:g.m};
  w.reset=function(){inp.value='';s=mode==='tri'?'':'+';if(sb)sb.textContent='+';ref()};
  w.lock=function(b){inp.disabled=b;if(sb)sb.disabled=b;tb.forEach(function(x){x.disabled=b})};
  w.focus=function(){inp.focus()};
  w.shake=function(){w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake')};
  w.sign=function(){return s};
  return w;
}
function near(a,b){return Math.abs(a-b)<5e-4}
/* ---- single question exercise ---- */
function exercise(root,o){
  root.innerHTML='<div class="qrow"><span class="qn"></span><span class="qt"></span><span class="eq">=</span><span class="slot"></span><span class="mk"></span></div><div class="fix"></div><div class="btns2"><button class="gold chk" type="button">හරිවැරදි</button><button class="gold nx" type="button" disabled>වෙනත්</button></div><div class="cnt"><span>නිවැරදි සංඛ්‍යාව. <b class="cc">0</b></span><span>වැරදි සංඛ්‍යාව. <b class="ww">0</b></span></div>';
  var qn=$('.qn',root),qt=$('.qt',root),slot=$('.slot',root),mk=$('.mk',root),fix=$('.fix',root),chk=$('.chk',root),nx=$('.nx',root),cc=$('.cc',root),ww=$('.ww',root);
  var A=mkAns(o.mode,o.fixed);slot.appendChild(A);
  var n=1,q,c=0,w=0,done=false;
  function load(first){q=first?o.first:o.gen(n);qn.textContent=n+').';qt.innerHTML=q.text;A.reset();A.lock(false);mk.textContent='';mk.className='mk';fix.textContent='';chk.disabled=false;nx.disabled=true;done=false}
  chk.onclick=function(){
    if(done)return;var g=A.get();if(!g){A.shake();A.focus();return}
    var ok;
    if(o.mode==='tri'){var es=q.ans<0?'-':q.ans>0?'+':'';ok=A.sign()===es&&near(g.m,Math.abs(q.ans))}
    else if(o.mode==='fixed'){ok=near(g.m,Math.abs(q.ans))}
    else ok=near(A.value(),q.ans);
    done=true;A.lock(true);chk.disabled=true;nx.disabled=false;
    if(ok){c++;cc.textContent=c;mk.textContent='✔';mk.className='mk ok';sound.ok()}
    else{w++;ww.textContent=w;mk.textContent='✘';mk.className='mk no';fix.textContent='නිවැරදි පිළිතුර: '+sd(q.ans);sound.bad()}
  };
  nx.onclick=function(){n++;load(false);A.focus&&0};
  o.api={reset:function(){n=1;c=w=0;cc.textContent=0;ww.textContent=0;load(true)}};
  load(true);
  return o.api;
}
/* ---- 5 row sheet ---- */
function evalRow(r){var v=r.t[0];for(var i=0;i<r.o.length;i++){var t=r.t[i+1],p=r.o[i];v=p==='+'?v+t:p==='-'?v-t:p==='×'?v*t:v/t}return cl(v)}
function rowText(r){var s=sg(r.t[0]);for(var i=0;i<r.o.length;i++)s+=' '+(r.o[i]==='-'?'−':r.o[i])+' '+sg(r.t[i+1]);return s}
function sheet(root,o){
  root.innerHTML='<div class="rows"></div><div class="marks"></div><div class="btns2"><button class="gold chk" type="button">හරිවැරදි</button><button class="gold nx" type="button" disabled>වෙනත්</button></div>';
  var rows=$('.rows',root),marks=$('.marks',root),chk=$('.chk',root),nx=$('.nx',root),R,AS=[],MK=[];
  function build(rs){R=rs;rows.innerHTML='';AS=[];MK=[];marks.textContent='';
    rs.forEach(function(r,i){var d=el('div','qrow'),a=mkAns('free'),m=el('span','mk');
      d.appendChild(el('span','qn',(i+1)+').'));d.appendChild(el('span','qt',rowText(r)));d.appendChild(el('span','eq','='));d.appendChild(a);d.appendChild(m);rows.appendChild(d);AS.push(a);MK.push(m)});
    chk.disabled=false;nx.disabled=true}
  chk.onclick=function(){
    var empty=AS.some(function(a){return a.get()===null});
    if(empty){AS.forEach(function(a){if(a.get()===null)a.shake()});return}
    var m=0;R.forEach(function(r,i){var ok=near(AS[i].value(),evalRow(r));MK[i].textContent=ok?'✔':'✘';MK[i].className='mk '+(ok?'ok':'no');if(ok)m++;AS[i].lock(true);
      if(!ok){MK[i].title=sd(evalRow(r))}});
    marks.textContent='ලකුණු: '+(m*100/R.length)+'%';if(m===R.length)sound.fin();else sound.ok();
    R.forEach(function(r,i){if(MK[i].classList.contains('no'))MK[i].textContent='✘ '+sd(evalRow(r))});
    chk.disabled=true;nx.disabled=false};
  nx.onclick=function(){build(o.gen())};
  build(o.initial);
}
/* ---- number line demo ---- */
function numberLine(root,o){
  var min=o.min,max=o.max,S=40,W=(max-min)*S+80,FS=Math.max(15,Math.round(W/26)),X=function(v){return 40+(v-min)*S};
  var svg='<svg class="nl" viewBox="0 0 '+W+' 70" role="img" aria-label="සංඛ්‍යා රේඛාව"><line class="ax" x1="10" x2="'+(W-10)+'" y1="22" y2="22"/><polyline class="trail" points="'+X(0)+',22 '+X(0)+',22"/>';
  for(var v=min;v<=max;v++){svg+='<line class="tk" x1="'+X(v)+'" x2="'+X(v)+'" y1="12" y2="32"/><text x="'+X(v)+'" y="56" style="font-size:'+FS+'px">'+(v>0?'+'+v:v)+'</text>'}
  svg+='<circle class="ball" cx="'+X(0)+'" cy="22" r="8"/></svg>';
  root.innerHTML=svg+'<div class="sum"><div class="nb"><i class="s1">+</i><input class="box i1" inputmode="numeric" value="1" aria-label="පළමු සංඛ්‍යාව"></div><span class="op">+</span><div class="nb"><i class="s2">+</i><input class="box i2" inputmode="numeric" value="1" aria-label="දෙවන සංඛ්‍යාව"></div><span class="eqm">=</span><span class="res"></span></div>'+
  '<div class="orbs"><button class="orb orange b1" type="button" aria-label="පළමු සංඛ්‍යාව"><svg viewBox="0 0 24 24"><path d="M12 3l9 10h-6v8H9v-8H3z" fill="#222"/></svg></button><button class="orb yellow b2" type="button" disabled aria-label="දෙවන සංඛ්‍යාව"><svg viewBox="0 0 24 24"><path d="M12 3l9 10h-6v8H9v-8H3z" fill="#222"/></svg></button><button class="orb gray b3" type="button">වෙනත්</button></div><p class="hint">ඔබට කැමති සංඛ්‍යා යෙදිය හැක.</p>';
  var ball=$('.ball',root),trail=$('.trail',root),i1=$('.i1',root),i2=$('.i2',root),b1=$('.b1',root),b2=$('.b2',root),b3=$('.b3',root),res=$('.res',root),s1=$('.s1',root),s2=$('.s2',root);
  var pos=0,d1=o.kind==='nn'?-1:1,d2=o.kind==='mix'?-d1:d1,a=0,busy=false,pts;
  function sch(d){return d>0?'+':'−'}
  function setS(){s1.textContent=sch(d1);s2.textContent=sch(d2)}
  function draw(){ball.setAttribute('cx',X(pos));pts.push(X(pos)+',22');trail.setAttribute('points',pts.join(' '))}
  function anim(dir,n,done){if(n<=0){done();return}busy=true;var k=0;var t=setInterval(function(){pos+=dir;draw();sound.tick();k++;if(k>=n){clearInterval(t);busy=false;done()}},650)}
  function room(dir){return dir>0?max-pos:pos-min}
  function num(inp){var v=parseInt(inp.value,10);return isNaN(v)||v<0?0:v}
  function reset(rand){pos=0;pts=[X(0)+',22'];trail.setAttribute('points',pts.join(' '));ball.setAttribute('cx',X(0));res.textContent='';busy=false;
    if(o.kind==='mix'){d1=rnd(2)?1:-1;d2=-d1}setS();
    if(rand){i1.value=1+rnd(5);i2.value=1+rnd(5)}else{i1.value=1;i2.value=1}
    b1.disabled=false;b2.disabled=true;i1.disabled=false;i2.disabled=false}
  b1.onclick=function(){if(busy||b1.disabled)return;var n=Math.min(num(i1),room(d1));i1.value=n;a=n;b1.disabled=true;i1.disabled=true;anim(d1,n,function(){b2.disabled=false;if(n===0)res.textContent=''})};
  b2.onclick=function(){if(busy||b2.disabled)return;var n=Math.min(num(i2),room(d2));i2.value=n;b2.disabled=true;i2.disabled=true;anim(d2,n,function(){var t=d1*a+d2*n;res.textContent=sd(t).replace('-','−');sound.ok()})};
  b3.onclick=function(){reset(true)};
  [i1,i2].forEach(function(i){i.addEventListener('input',function(){i.value=i.value.replace(/[^0-9]/g,'').slice(0,2)})});
  pts=[X(0)+',22'];reset(false);
}
/* ---- subtraction/mult/div demo + exercise ---- */
function demoPage(root,o){
  root.innerHTML='<div class="demo"><div class="qrow"><span class="qn"></span><span class="qt"></span></div><div class="rv"></div><div class="orbs"><div class="orbw"><button class="orb green" type="button" aria-label="පිළිතුර"></button><label>පිළිතුර</label></div><div class="orbw"><button class="orb red" type="button" aria-label="වෙනත්"></button><label>වෙනත්</label></div></div></div><h3 class="sub">අභ්‍යාස</h3><p class="hint">මෙහිදී පිළිතුරට වරහන් නොයොදන්න.</p><div class="ex"></div><div class="again"><button class="grayb" type="button">නැවතත්</button></div>';
  var qn=$('.qn',root),qt=$('.qt',root),rv=$('.rv',root),g=$('.green',root),r=$('.red',root),n=1,q;
  function show(first){q=first?o.first:o.gen(n);qn.textContent=n+').';qt.innerHTML=o.fmt(q);rv.innerHTML=''}
  g.onclick=function(){rv.innerHTML=o.reveal(q);sound.tick()};
  r.onclick=function(){n++;show(false)};
  var ex=exercise($('.ex',root),{mode:'free',first:o.exFirst,gen:function(k){var z=o.gen(k);return {text:o.fmt(z),ans:z.ans}}});
  $('.again button',root).onclick=function(){n=1;show(true);ex.reset()};
  show(true);
}
/* ---- fixed timed test ---- */
function testPage(root,Q){
  var html='<div class="cover-wrap"><div class="startov"><button class="gold st" type="button">අරඹන්න</button></div><div class="tbar"><span>මි. <b class="mm">0</b></span><span>තත්. <b class="ss">0</b></span><span>කාලය මිනිත්තු 05</span></div><p class="hint">ධන සංඛ්‍යා සඳහා + ලකුණ අත්‍යාවශ්‍ය නැත. වරහන් නොයොදන්න.</p><div class="qs"></div><div class="marks"></div><div class="btns2"><button class="gold chk" type="button" disabled>හරිවැරදි</button></div></div><div class="again"><button class="grayb" type="button">නැවතත්</button></div>';
  root.innerHTML=html;
  var qs=$('.qs',root),marks=$('.marks',root),chk=$('.chk',root),st=$('.st',root),ov=$('.startov',root),mm=$('.mm',root),ss=$('.ss',root),AS=[],MK=[],t=null,sec=0;
  function build(){qs.innerHTML='';AS=[];MK=[];Q.forEach(function(q,i){var d=el('div','tq'),a=mkAns('free'),m=el('span','mk');d.appendChild(el('span','qn',(i+1)+').'));d.appendChild(el('span','qt',q.h));d.appendChild(el('span','eq','='));d.appendChild(a);d.appendChild(m);qs.appendChild(d);AS.push(a);MK.push(m)});marks.textContent=''}
  function finish(){clearInterval(t);t=null;var m=0;Q.forEach(function(q,i){var a=AS[i].value();var ok=a!==null&&near(a,q.a);MK[i].textContent=ok?'✔':'✘ '+sd(q.a);MK[i].className='mk '+(ok?'ok':'no');if(ok)m++;AS[i].lock(true)});
    marks.textContent='ලකුණු: '+(m*100/Q.length)+'%';chk.disabled=true;if(m>=Q.length*.5)sound.fin();else sound.bad()}
  st.onclick=function(){ov.style.display='none';chk.disabled=false;sec=0;t=setInterval(function(){sec++;mm.textContent=Math.floor(sec/60);ss.textContent=sec%60;if(sec>=300)finish()},1000)};
  chk.onclick=finish;
  function reset(){clearInterval(t);t=null;sec=0;mm.textContent=0;ss.textContent=0;build();chk.disabled=true;ov.style.display=''}
  $('.again button',root).onclick=reset;
  build();
}
/* ---- parent messaging / swipe ---- */
function go(i){try{parent.postMessage({t:'go',i:i},'*')}catch(e){}}
function step(d){try{parent.postMessage({t:'step',d:d},'*')}catch(e){}}
var tx=0,ty=0,tt=0;
document.addEventListener('touchstart',function(e){var t=e.touches[0];tx=t.clientX;ty=t.clientY;tt=Date.now()},{passive:true});
document.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;
  if(Date.now()-tt<600&&Math.abs(dx)>90&&Math.abs(dy)<45&&Math.abs(dx)>Math.abs(dy)*2.5){var a=document.activeElement;if(a&&a.tagName==='INPUT')return;step(dx<0?1:-1)}},{passive:true});
window.SB={rnd:rnd,sg:sg,sd:sd,cl:cl,$:$,exercise:exercise,sheet:sheet,numberLine:numberLine,demoPage:demoPage,testPage:testPage,go:go,step:step,sound:sound};
})();
