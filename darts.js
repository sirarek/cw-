/* Tryb „Tarcza”: dodawanie 1–9 na podstawie wbitych lotek */
(()=>{
const main=document.querySelector('main'), h1=main.querySelector('h1');
const written=document.createElement('section');
[...main.children].filter(e=>e!==h1).forEach(e=>written.appendChild(e));
const css=document.createElement('style');
css.textContent=`
 .tabs{display:flex;gap:10px;margin-bottom:14px}
 .tabs button[aria-pressed=true]{background:#1e1e1e;color:#fff}
 #darts .wrap{display:flex;flex-wrap:wrap;gap:30px;align-items:flex-start}
 #dboard{width:min(100%,430px);height:auto}
 #dwork{flex:1;min-width:300px;font-size:44px}
 .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:74px}
 .row input{width:84px;height:66px;font-size:42px;text-align:center;padding:0;border-style:dashed}
 .row input.ok{border-color:#2f8a4a;background:#e7f5ea;border-style:solid}
 .row input.bad{border-color:#cd4239;background:#fdeceb;border-style:solid}
 .row input:disabled{opacity:1;color:#1e1e1e}
 .lab{font-size:21px;color:#555;margin-top:8px}
 #dmsg{font-size:22px;min-height:30px;margin:10px 0}
 #ddots{display:flex;flex-wrap:wrap;gap:14px;margin-top:10px}`;
document.head.appendChild(css);
const tabs=document.createElement('div');
tabs.className='tabs';
tabs.innerHTML='<button data-t="darts">Tarcza 1–9</button><button data-t="classic">Tarcza klasyczna</button><button data-t="written">Rozpisywanie</button>';
const sec=document.createElement('section');
sec.id='darts';
sec.innerHTML=`
<div class="bar">
 <label>Lotki <select id="dn"><option value="2">2</option><option value="3">3</option></select></label>
 <label id="dmultl">Pola <select id="dmult"><option value="1">pojedyncze i środek</option><option value="all">także podwójne i potrójne</option></select></label>
 <label id="dhardl">Przykłady <select id="dhard"><option value="all">wszystkie</option><option value="hard">trudne (ponad 10)</option></select></label>
 <label><input type="checkbox" id="dsplit" checked> <span id="dsplitl"></span></label>
 <button id="dnew">Nowy rzut</button>
 <span id="dscore" style="margin-left:auto"></span>
</div>
<div class="wrap"><svg id="dboard" viewBox="-200 -200 400 400" role="img"></svg><div id="dwork"></div></div>
<div id="dmsg" aria-live="polite"></div>
<div class="bar"><button id="dcheck" class="main">Sprawdź</button><button id="dshow">Pokaż odpowiedź</button><button id="dhelp">Pokaż kropki</button></div>
<div id="ddots"></div>`;
h1.after(tabs,sec,written);

const $=id=>document.getElementById(id);
const COL=['#e8730c','#2563c9','#b0269a'], NAMES=['pomarańczowa','niebieska','fioletowa'];
const rand=n=>Math.floor(Math.random()*n);
const pt=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)].map(v=>+v.toFixed(1));
let classic=false,hits=[],steps=[],at=0,mistake=false,help=false,ok=0,all=0,missed=[];

const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function darts(scale){
  return hits.map((h,k)=>{const c=COL[k];
    return `<g transform="rotate(${h.ang}) translate(0 ${-h.r}) rotate(${h.in?180:0}) scale(${scale})">
     <line y2="-30" stroke="#fff" stroke-width="8" stroke-linecap="round"/><line y2="-30" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
     <path d="M0 -26L13 -42L13 -56L0 -48L-13 -56L-13 -42Z" fill="${c}" stroke="#fff" stroke-width="2.5"/>
     <circle r="7" fill="${c}" stroke="#fff" stroke-width="3"/></g>`;}).join('');
}
function classicBoard(){
  let s='<circle r="199" fill="#1e1e1e"/>';
  ORDER.forEach((n,i)=>{
    const a0=i*18-9,a1=i*18+9;
    // od zewnątrz: podwójne, pojedyncze, potrójne, pojedyncze
    [[165,true],[145,false],[108,true],[88,false]].forEach(([R,ring])=>{
      const [x0,y0]=pt(R,a0),[x1,y1]=pt(R,a1);
      const f=ring?(i%2?'#2f8a4a':'#cd4239'):(i%2?'#f3e6c4':'#2b2b2b');
      s+=`<path d="M0 0L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" fill="${f}" stroke="#bbb" stroke-width="1"/>`;
    });
    const [tx,ty]=pt(182,i*18);
    s+=`<text x="${tx}" y="${ty+8}" text-anchor="middle" font-size="24" fill="#fff">${n}</text>`;
  });
  return s+'<circle r="32" fill="#2f8a4a" stroke="#bbb"/><circle r="14" fill="#cd4239" stroke="#bbb"/>';
}
function board(){
  if(classic){
    $('dboard').innerHTML=classicBoard()+darts(.75);
    $('dboard').setAttribute('aria-label','Tarcza z lotkami: '+hits.map(h=>(h.m>1?h.m+' razy ':'')+h.n).join(', '));
    return;
  }
  let s='<circle r="198" fill="#1e1e1e"/>';
  const fill=['#f3e6c4','#3a3a3a','#2f8a4a'];
  for(let i=0;i<9;i++){
    const a0=i*40-20,a1=i*40+20,[x0,y0]=pt(160,a0),[x1,y1]=pt(160,a1),[tx,ty]=pt(179,i*40);
    s+=`<path d="M0 0L${x0} ${y0}A160 160 0 0 1 ${x1} ${y1}Z" fill="${fill[i%3]}" stroke="#bbb" stroke-width="2"/>`;
    s+=`<text x="${tx}" y="${ty+11}" text-anchor="middle" font-size="34" fill="#fff">${i+1}</text>`;
  }
  s+='<circle r="14" fill="#cd4239" stroke="#bbb" stroke-width="2"/>';
  // lotka leży wzdłuż promienia, więc cała zostaje w swoim polu
  s+=darts(1);
  $('dboard').innerHTML=s;
  $('dboard').setAttribute('aria-label','Tarcza z lotkami w polach: '+hits.map(h=>h.v).join(', '));
}

/* każdy krok: {lab, parts:[tekst | {ans}], add:[x,y]} */
function addSteps(x,y){
  const a=Math.max(x,y), b=Math.min(x,y);
  if($('dsplit').checked && b>=10 && (a%10 || b%10)){
    const tens=a-a%10+b-b%10, units=a%10+b%10;
    return [
      {lab:'Dodaj osobno dziesiątki i osobno jedności.',parts:[`${a} + ${b} =`,{ans:tens},'+',{ans:units}],add:[a,b]},
      {lab:'Złóż wynik.',parts:[`${tens} + ${units} =`,{ans:a+b}],add:[a,b]}
    ];
  }
  const big=Math.max(x,y), small=Math.min(x,y), need=10-big%10, sum=x+y;
  if(!$('dsplit').checked || big%10===0 || small<=need)
    return [{lab:'Dodaj.',parts:[`${big} + ${small} =`,{ans:sum}],add:[big,small]}];
  const ten=big+need, rest=small-need;
  return [
    {lab:`Ile brakuje od ${big} do ${ten}? Rozbij ${small} na dwie części.`,parts:[`${big} + ${small} = ${big} +`,{ans:need},'+',{ans:rest}],add:[big,small]},
    {lab:`Teraz od ${ten} jest łatwo.`,parts:[`${ten} + ${rest} =`,{ans:sum}],add:[big,small]}
  ];
}
function build(){
  const v=hits.map(h=>h.v);
  const read={lab:classic?'W jakie liczby trafiły lotki? (środek: 25 lub 50)':'Jakie liczby trafiły lotki?',read:true,parts:[]};
  hits.forEach((h,k)=>{if(k)read.parts.push(classic?'i':'+');read.parts.push({ans:h.n,color:COL[k]});});
  const times=[];
  hits.forEach((h,k)=>{ if(h.m>1) times.push({lab:`Lotka ${NAMES[k]} trafiła w pole ${h.m===2?'podwójne (zewnętrzny pierścień)':'potrójne (wewnętrzny pierścień)'}.`,
    parts:[`${h.m} × ${h.n} =`,{ans:h.v}],add:[h.n,h.n]}); });
  steps=[read,...times,...addSteps(v[0],v[1])];
  if(v.length===3) steps.push(...addSteps(v[0]+v[1],v[2]));
  at=0; mistake=false; help=false;
}
function rollClassic(n){
  const all=$('dmult').value==='all';
  hits=Array.from({length:n},(_,k)=>{
    const off=(k-(n-1)/2)*5;
    if(Math.random()<.08){ const red=Math.random()<.5, val=red?50:25;
      return {n:val,m:1,v:val,ang:k*120+rand(20),r:red?5:23}; }
    const i=rand(20), num=ORDER[i], x=Math.random(), m=!all?1:x<.25?2:x<.5?3:1;
    const r=m===2?155:m===3?98:(Math.random()<.5?60:127);
    return {n:num,m,v:num*m,ang:i*18+off,r,in:r>90};
  });
}
function roll(){
  const n=+$('dn').value, hard=$('dhard').value==='hard';
  if(classic){ rollClassic(n); build(); board(); draw(); say(''); return; }
  let v;
  // co jakiś czas wraca para, która sprawiła kłopot
  if(missed.length && Math.random()<.35){
    v=[...missed[rand(missed.length)]];
    while(v.length<n) v.push(1+rand(9));
  } else {
    do v=Array.from({length:n},()=>1+rand(9));
    while(hard && v[0]+v[1]<=10);
  }
  hits=v.map((val,k)=>({n:val,m:1,v:val,ang:(val-1)*40+rand(17)-8,r:[52,76,100][(k+rand(3))%3]}));
  build(); board(); draw(); say('');
}
function say(s,c='#1e1e1e'){$('dmsg').textContent=s;$('dmsg').style.color=c;}
function draw(){
  const w=$('dwork'); w.innerHTML='';
  steps.slice(0,at+1).forEach((st,i)=>{
    const lab=document.createElement('div'); lab.className='lab'; lab.textContent=st.lab;
    const row=document.createElement('div'); row.className='row';
    st.parts.forEach(p=>{
      if(typeof p==='string'){const s=document.createElement('span');s.textContent=p;row.appendChild(s);return;}
      const el=document.createElement('input');
      el.inputMode='numeric'; el.autocomplete='off'; el.maxLength=3; el.setAttribute('aria-label',st.lab);
      if(p.color){el.style.borderColor=p.color;el.style.color=p.color;}
      el.dataset.ans=p.ans;
      if(i<at){el.value=st.vals?st.vals.shift():p.ans;el.disabled=true;el.className='ok';}
      else el.onkeydown=e=>{ if(e.key!=='Enter')return; const f=[...row.querySelectorAll('input')], nx=f[f.indexOf(el)+1]; nx?nx.focus():check(); };
      el.oninput=()=>el.className='';
      row.appendChild(el);
    });
    if(st.vals&&i<at) st.vals=[...row.querySelectorAll('input')].map(e=>e.value);
    w.append(lab,row);
  });
  const done=at>=steps.length;
  $('dcheck').hidden=$('dshow').hidden=$('dhelp').hidden=done;
  $('dscore').textContent=`Dobrze bez błędów: ${ok} / ${all}`;
  dots();
}
function current(){const r=$('dwork').querySelectorAll('.row');return [...r[r.length-1].querySelectorAll('input')];}
function check(){
  if(at>=steps.length)return;
  const els=current(), st=steps[at];
  if(els.some(e=>!/^\d+$/.test(e.value.trim()))) return say('Uzupełnij wszystkie pola.','#cd4239');
  let good;
  if(st.read){ // kolejność lotek dowolna
    const left=hits.map(h=>h.n);
    good=els.map(e=>{const k=left.indexOf(+e.value);if(k<0)return false;left.splice(k,1);return true;});
  } else good=els.map(e=>+e.value===+e.dataset.ans);
  els.forEach((e,i)=>e.className=good[i]?'ok':'bad');
  if(!good.every(Boolean)){
    mistake=true;
    if(!classic && !st.read && !missed.some(m=>m.join()===st.add.join()) && st.add.every(n=>n<10)) missed.push(st.add);
    return say(st.read?'Spójrz jeszcze raz, w którym polu jest koniec lotki (kropka).':classic?'Jeszcze nie. Popraw czerwone pola.':'Jeszcze nie. Popraw czerwone pola albo pokaż kropki.','#cd4239');
  }
  st.vals=els.map(e=>e.value); at++; help=false;
  if(at>=steps.length){
    all++;
    if(!mistake&&!classic){ok++; const v=hits.map(h=>h.v).slice(0,2).sort().join(); missed=missed.filter(m=>[...m].sort().join()!==v);}
    else if(!mistake) ok++;
    draw();
    const v=hits.map(h=>h.v);
    say(`${mistake?'Zadanie skończone':'Brawo, bezbłędnie'}! ${v.join(' + ')} = ${v.reduce((a,b)=>a+b)}. Enter = nowy rzut.`,'#2f8a4a');
    $('dnew').focus();
  } else { draw(); say('Dobrze!','#2f8a4a'); current()[0].focus({preventScroll:true}); }
}
/* kropki w ramkach po 10: pierwsza liczba, potem druga */
function dots(){
  const box=$('ddots'); box.innerHTML='';
  const st=steps[at];
  $('dhelp').textContent=help?'Ukryj kropki':'Pokaż kropki';
  $('dhelp').hidden=classic||!st||!!st.read;
  if(classic||!help||!st||st.read)return;
  const [x,y]=st.add, total=x+y;
  for(let f=0;f<Math.ceil(total/10);f++){
    let s='';
    for(let i=0;i<10;i++){
      const n=f*10+i, cx=(i%5)*34+19, cy=Math.floor(i/5)*34+19;
      s+=`<rect x="${cx-17}" y="${cy-17}" width="34" height="34" fill="none" stroke="#999" stroke-width="1.5"/>`;
      if(n<total) s+=`<circle cx="${cx}" cy="${cy}" r="12" fill="${n<x?'#3a3a3a':'#2f8a4a'}"/>`;
    }
    box.insertAdjacentHTML('beforeend',`<svg width="174" height="72" viewBox="0 0 174 72">${s}</svg>`);
  }
}
$('dcheck').onclick=check;
$('dshow').onclick=()=>{mistake=true;current().forEach(e=>{e.value=e.dataset.ans;e.className='ok';});say('To są odpowiedzi. Kliknij „Sprawdź”, żeby iść dalej.');};
$('dhelp').onclick=()=>{help=!help;dots();};
$('dnew').onclick=$('dmult').onchange=$('dn').onchange=$('dhard').onchange=$('dsplit').onchange=roll;

function show(t){
  if(!['darts','classic','written'].includes(t)) t='darts';
  sec.hidden=t==='written'; written.hidden=t!=='written';
  if(t!=='written'){
    classic=t==='classic';
    $('dmultl').hidden=!classic; $('dhardl').hidden=classic;
    $('dsplitl').textContent=classic?'rozpisuj na dziesiątki i jedności':'rozpisuj przez 10';
    $('dn').value=classic?'3':'2'; ok=all=0; roll();
  }
  tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  if(t==='written'){ try{window.draw?.()}catch(e){} }
  try{localStorage.setItem('tryb',t)}catch(e){}
}
tabs.onclick=e=>{const t=e.target.dataset.t;if(t)show(t);};
let t='darts'; try{t=localStorage.getItem('tryb')||t}catch(e){}
show(t);
})();
