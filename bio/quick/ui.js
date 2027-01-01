/* Quick: the four things on the screen. Quick.mount(element, options) returns {destroy}. No framework, no network. */
(()=>{
'use strict';
const C=QuickCore,ST=QuickStore;
const h=(t,a={},...kids)=>{const e=document.createElement(t);for(const k in a){if(k.startsWith('on'))e[k]=a[k];else if(a[k]!=null&&a[k]!==false)e.setAttribute(k,a[k]===true?'':a[k])}kids.flat(Infinity).forEach(k=>k!=null&&k!==false&&e.append(k));return e};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const rich=t=>String(t||'').split(/\*\*(.+?)\*\*/).map((x,i)=>i%2?h('b',{},x):x);
const btn=(t,f,c='',a={})=>h('button',{type:'button',class:c,onclick:f,...a},t);
const ico=x=>h('span',{class:'ico','aria-hidden':'true'},x),list=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L.at(-1);
let count=0;

/* ---------- a picture; hide: 'all' labels, or the number of one label ---------- */
function pic(p,{hide=null,show=null,zoom=false}={}){
  const n=++count,box=h('div',{class:'pic',role:'img','aria-label':hide==='all'||hide!=null?'A picture. '+(hide==='all'?'The labels are hidden.':'One label is hidden.'):p.title+'. '+p.desc});
  box.innerHTML=p.svg.replace(/(\bid="|url\(#|href="#)([\w-]+)/g,(_,a,b)=>a+b+'_'+n);
  const svg=box.firstElementChild,G=svg.querySelector('[id^="labels_"]');svg.setAttribute('aria-hidden','true');svg.removeAttribute('role');
  // small letters on a phone: a tap makes the picture larger, another tap makes it small again
  if(zoom){box.classList.add('can');box.onclick=e=>{if(box.clientWidth>480)return;e.stopPropagation();box.classList.toggle('zoom');if(box.classList.contains('zoom')){box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;box.scrollTop=(box.scrollHeight-box.clientHeight)/2}}}
  if(!G)return{el:box};
  if(hide==='all')G.style.display='none';
  const T=[...G.querySelectorAll('text')];
  const mark=()=>{for(const[i,cls]of[[hide,'cov'],[show,'lit']]){if(typeof i!=='number'||!p.labels[i])continue;
    const same=p.labels.filter(x=>C.low(x.t)===C.low(p.labels[i].t));
    for(const L of same){const B=L.at.map(k=>T[k].getBBox()),x=Math.min(...B.map(b=>b.x))-14,y=Math.min(...B.map(b=>b.y))-6,X=Math.max(...B.map(b=>b.x+b.width))+14,Y=Math.max(...B.map(b=>b.y+b.height))+6;
      const s=(t,a)=>{const e=document.createElementNS(svg.namespaceURI,t);for(const k in a)e.setAttribute(k,a[k]);return e};
      const r=s('rect',{x,y,width:X-x,height:Y-y,rx:18,class:cls});
      // on a phone, come closer to the label that is asked for
      if(L===same[0]&&box.clientWidth<480){const w=900,hh=700,cx=(x+X)/2*.65+800*.35,cy=(y+Y)/2*.65+500*.35;svg.setAttribute('viewBox',`${Math.max(0,Math.min(1600-w,cx-w/2,x-10))} ${Math.max(0,Math.min(1000-hh,cy-hh/2))} ${w} ${hh}`)}
      if(cls==='cov'){L.at.forEach(k=>{T[k].style.display='none'});const q=s('text',{x:(x+X)/2,y:(y+Y)/2+16,'text-anchor':'middle','font-size':46,'font-weight':800,class:'covq'});q.textContent='?';G.append(r,q)}
      else G.insertBefore(r,G.firstChild)}}};
  return{el:box,ready:mark}}

/* ---------- a question. learn: hints, then the reason. exam: nothing is said, and the choice can be changed ---------- */
function ask(t,{exam=false,given=null,done}={}){
  const q=t.q,fb=h('div',{class:'fb','aria-live':'polite'}),el=h('div',{class:'ask'});let tries=0,over=false,key=()=>false,last='';
  const end=(ok,v)=>{over=true;done(ok,v)},why=(ok,a)=>fb.replaceChildren(h('p',{},h('b',{class:ok?'ok':''},ok?'Yes. ':'The answer: '),ok?'':String(a).replace(/[.!?]$/,'')+'. ',...(t.form==='odd'?['Really: ']:[]),...rich(q.why)));
  const hint=x=>fb.replaceChildren(h('p',{},ico('🪜'),h('b',{},' Hint. '),x));
  if(t.form==='order'){
    const r=C.rng(C.hash(t.title+Date.now())),n=t.steps.length;let idx=C.mix(t.steps.map((_,i)=>i),r);if(idx.every((x,i)=>x===i))idx=[...idx.slice(1),idx[0]];
    let picked=[];const B=idx.map((s,i)=>{const b=h('button',{type:'button',class:'opt',onclick:()=>tap(s)},h('span',{class:'num'},''),h('span',{},t.steps[s]));b.s=s;return b});
    const paint=()=>B.forEach(b=>{const k=picked.indexOf(b.s);b.firstChild.textContent=k<0?'':k+1;b.classList.toggle('chosen',k>=0);b.setAttribute('aria-pressed',k>=0)});
    const tap=s=>{if(over)return;picked=picked.includes(s)?picked.filter(x=>x!==s):[...picked,s];if(picked.length===n-1)picked.push(idx.find(x=>!picked.includes(x)));paint();
      if(picked.length===n){const ok=picked.every((x,i)=>x===i);B.forEach(b=>{b.disabled=true;b.classList.remove('chosen');b.classList.add(picked[b.s]===b.s?'yes':'no')});
        if(!ok)B.sort((a,b)=>a.s-b.s).forEach((b,i)=>{b.firstChild.textContent=i+1;b.classList.remove('no');b.classList.add('yes');opts.append(b)});
        fb.replaceChildren(h('p',{},h('b',{class:ok?'ok':''},ok?'Yes, that is the order.':'Here is the order. Read it once from the top.')));end(ok,'')}};
    const opts=h('div',{class:'opts'},B);el.append(opts,fb);key=k=>+k&&B[k-1]&&!over&&(B[k-1].click(),true)}
  else if(q.kind==='number'||t.form==='number'){
    const inp=h('input',{type:'text',inputmode:'decimal',autocomplete:'off','aria-label':'Your number'}),go=h('button',{class:'pick'},exam?'Keep it':'Check');if(given!=null)inp.value=given;
    el.append(h('form',{class:'numf',onsubmit:e=>{e.preventDefault();if(over&&!exam)return;const v=parseFloat(inp.value.replace(/[,\s]/g,'').replace('−','-'));if(!Number.isFinite(v)){fb.textContent='Type a number first.';return}
      const ok=Math.abs(v-q.answer)<=(q.within||0)+1e-9;tries++;if(exam)return end(ok,String(v));last=last||String(v);
      if(ok){inp.disabled=go.disabled=true;why(true);end(tries===1,last)}else if(tries<=(q.hints||[]).length){hint(q.hints[tries-1]);inp.select()}else{inp.disabled=go.disabled=true;why(false,q.answer+(q.unit?' '+q.unit:''));end(false,last)}}},inp,q.unit?h('span',{},q.unit):null,go),fb)}
  else{
    const O=t.shown||=C.mix(q.choices,Math.random),B=O.map((c,i)=>{const b=h('button',{type:'button',class:'opt'+(exam&&given===c?' chosen':''),onclick:()=>take(b,c)},h('kbd',{'aria-hidden':'true'},i+1),h('span',{},c));b.v=c;return b});
    const take=(b,c)=>{if(b.disabled||over&&!exam)return;const ok=c===q.answer;
      if(exam){B.forEach(x=>{x.classList.toggle('chosen',x===b);x.setAttribute('aria-pressed',x===b)});return end(ok,c)}
      tries++;last=last||c;if(ok){b.classList.add('yes');b.append(h('span',{class:'mark'},'✓'));B.forEach(x=>{x.disabled=true});why(true);return end(tries===1,last)}
      b.classList.add('no');b.append(h('span',{class:'mark'},'not this'));b.disabled=true;
      if(tries<=(q.hints||[]).length&&B.filter(x=>!x.disabled).length>1){hint(q.hints[tries-1]);B.find(x=>!x.disabled).focus({preventScroll:true})}
      else{B.forEach(x=>{x.disabled=true;if(x.v===q.answer){x.classList.add('yes');x.append(h('span',{class:'mark'},'✓'))}});why(false,q.answer);end(false,last)}};
    el.append(h('div',{class:'opts'+(O.length===2&&O.every(x=>x.length<24)?' two':'')},B),fb);key=k=>+k&&B[k-1]&&(B[k-1].click(),true)}
  return{el,key,get over(){return over}}}
const titleOf=t=>t.form==='order'?'Tap the steps in order':t.q.question;
const labelText=t=>t.label||({odd:'Spot it',split:'Which of the two?',order:t.title}[t.form]||(t.why==='missed'?'Another look':t.why==='new'?'New':''));

/* ---------- mount ---------- */
function mount(el,o={}){
  const D=o.deck,store=o.store||ST.nil(),root=h('div',{class:'qk','data-subject':o.subject||'biology'});el.replaceChildren(root);
  let K={},stop=()=>{};
  const draw=(cls,...kids)=>{root.className='qk '+cls;root.replaceChildren(...kids.flat().filter(Boolean));};
  const leave=()=>{stop();stop=()=>{};K={};o.mood?.('calm')};
  const home=()=>{leave();o.onHome?o.onHome():viewHome()};
  const focus=()=>root.querySelector('[data-first]')?.focus({preventScroll:true});
  const keys=e=>{if(!root.isConnected||e.metaKey||e.ctrlKey||e.altKey)return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='checkbox';
    const k=e.key===' '?'Space':e.key;if(typing&&k!=='Escape')return;
    // Space and Enter on a button that has focus press that button, unless it is the page itself that has it
    if((k==='Enter'||k==='Space')&&e.target.closest?.('button,a,summary,[role=switch]'))return;
    const f=K[k]||(/^[1-9]$/.test(k)&&K.digit);if(f&&f(k)!==false){e.preventDefault();e.stopImmediatePropagation()}};
  document.addEventListener('keydown',keys,true);   // first in line, so the page around it does not act on the same key

  /* ---- I have… ---- */
  function viewHome(){leave();
    const big=(m,i)=>btn([h('b',{},m),h('span',{},' min')],()=>viewQuick(m),'time t'+m,{'data-first':i===1});
    draw('home',h('h1',{},'I have…'),h('div',{class:'times'},[2,5,10].map(big)),
      h('p',{class:'soft mid'},'Tap one and it starts. Stop whenever you like; it all counts.'),
      h('nav',{class:'ways','aria-label':'Or choose'},[['🃏','Cards',()=>viewCards()],['▶️','Slides',()=>viewShelf()],['✏️','Test',()=>viewTest()]].map(([i,t,f])=>btn([ico(i),t],f,'way'))),
      store.saved?null:h('p',{class:'soft mid'},'This browser is not keeping progress right now. You can still practise.'));
    K={1:()=>viewQuick(2),2:()=>viewQuick(5),3:()=>viewQuick(10)};focus()}

  /* ---- a run of cards: used by "I have…" and by Cards ---- */
  let sitting=0;
  function viewQuick(minutes,only){store.tidy();run(C.plan(D,store.state(),{minutes,today:store.today(),only,seed:sitting++}),{again:()=>viewQuick(2)})}
  function viewCards(){store.tidy();run(C.plan(D,store.state(),{minutes:8,today:store.today(),cardsOnly:true,seed:sitting++}).filter(t=>t.form!=='mcq'||!t.link),{again:viewCards,cardsOnly:true,name:'A few more'})}
  function run(L,{again,cardsOnly,name='2 more minutes'}){
    leave();const done=[],back=[],total=L.length+1;let i=0,lastOne=false;
    const mark=(t,ok,given)=>{t.ok=ok;if(!t.again)store.mark(t,ok,{given});done.push(t);if(!ok&&t.front&&!t.again&&t.why!=='easy')back.push({...t,again:true})};
    const next=()=>{i++;show()};
    const top=()=>h('div',{class:'top'},btn('Stop',finish,'quiet',{'aria-label':'Stop here'}),h('div',{class:'dots',role:'img','aria-label':`Card ${Math.min(i+1,total)} of about ${total}`},Array.from({length:Math.max(total,i+1)},(_,k)=>h('i',{class:k<i?'was':k===i?'now':''}))));
    function finish(){leave();if(!done.length)return home();const miss=[...new Set(done.filter(t=>!t.ok&&t.form!=='look').map(t=>t.l.name))].slice(0,2);
      draw('end',h('div',{class:'huge','aria-hidden':'true'},'🌱'),h('h1',{tabindex:-1},'That counts'),h('p',{class:'mid'},miss.length?`${list(miss)} will come back in a day or two, asked another way.`:'What you did today will come back later, just before you would forget it.'),
        h('div',{class:'foot'},btn(name,again,'pick'),btn('Done',home,'go',{'data-first':true})));K={Enter:home,Space:home,Escape:home};focus()}
    function show(){
      let t=L[i];if(!t&&back.length&&!lastOne){t=L[i]=back.shift()}
      if(!t&&!lastOne){lastOne=true;t=L[i]=C.easy(D,store.state(),done,{cardsOnly})}
      if(!t)return finish();
      card(t,{top:top(),mark,next,finish})}
    show()}

  function card(t,{top,mark,next,finish}){
    if(t.form==='look'){const p=t.l.pic&&pic(t.l.pic,{zoom:true});draw('run',top,h('section',{class:'face'},h('p',{class:'kind'},ico(t.l.icon),' '+t.l.name),p?.el,h('h2',{class:'say'},...rich(t.l.raw.one_line))),h('div',{class:'foot'},btn('Next',()=>{next()},'go',{'data-first':true})));p?.ready?.();K={Space:next,Enter:next,ArrowRight:next,Escape:finish};focus();return}
    if(['word','cover','name'].includes(t.form))return flip(t,{top,mark,next,finish});
    const nextB=btn('Next',next,'go');nextB.hidden=true;const A=ask(t,{done:(ok,v)=>{mark(t,ok,v);nextB.hidden=false;nextB.focus({preventScroll:true});nextB.scrollIntoView({block:'nearest'})}});
    const p=t.pic&&t.l.pic&&pic(t.l.pic);
    draw('run',top,h('section',{class:'face q'},h('p',{class:'kind'},labelText(t)),p?.el,h('h2',{tabindex:-1,'data-first':true},titleOf(t)),A.el),h('div',{class:'foot'},nextB));p?.ready?.();
    K={digit:A.key,Space:()=>A.over&&(next(),true),Enter:()=>A.over&&(next(),true),ArrowRight:()=>A.over&&(next(),true),Escape:finish};focus()}

  function flip(t,{top,mark,next,finish}){
    const P=t.l.pic;let turned=false,gone=false;
    const f=t.form==='word'?null:pic(P,{hide:t.form==='name'?'all':t.at}),b=P?pic(P,t.form==='cover'?{show:t.at}:{zoom:true}):null;
    const front=h('div',{class:'side front'},h('p',{class:'kind'},t.form==='name'?'What does this picture show?':t.form==='cover'?'What is hidden here?':t.label),f?.el,t.form==='word'?h('h2',{class:t.front.length>40?'':'word'},t.front):null,h('p',{class:'soft tap'},'Say it in your head first'));
    const rear=h('div',{class:'side rear'},b?.el,h('h2',{},t.form==='name'?P.title:t.form==='cover'?t.front:t.item?.kind==='term'?t.front:t.back),
      t.form==='name'?h('p',{},t.l.name):t.form==='cover'||t.item?.kind==='term'?h('p',{class:'say'},t.back):t.more?h('p',{},t.more):null);
    const box=h('div',{class:'cardbox',tabindex:-1,onclick:()=>!turned&&turn()},h('div',{class:'inner'},front,rear)),foot=h('div',{class:'foot'},btn('Turn it over',()=>turn(),'go',{'data-first':true}));
    rear.setAttribute('aria-hidden','true');rear.inert=true;
    const turn=()=>{if(turned)return;turned=true;box.classList.add('turned');rear.inert=false;rear.removeAttribute('aria-hidden');front.inert=true;front.setAttribute('aria-hidden','true');
      foot.replaceChildren(btn([h('span',{'aria-hidden':'true'},'← '),'Again'],()=>rate(false),'pick'),btn(['Got it',h('span',{'aria-hidden':'true'},' →')],()=>rate(true),'go'));live.textContent=rear.innerText;box.focus({preventScroll:true})};
    const rate=ok=>{if(!turned||gone)return;gone=true;mark(t,ok,'');if(calm())return next();box.classList.add(ok?'right':'left');setTimeout(next,190)};
    const live=h('div',{class:'vh','aria-live':'polite'});
    // swipe, only after the turn, so that there is always a moment to think
    let x0=null,dx=0;box.onpointerdown=e=>{if(turned&&!gone&&!e.target.closest('.zoom')){x0=e.clientX;dx=0}};
    box.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;if(Math.abs(dx)>8){box.setPointerCapture?.(e.pointerId);box.style.transition='none';box.style.transform=calm()?'':`translateX(${dx}px) rotate(${dx/28}deg)`;box.dataset.way=dx>40?'Got it':dx<-40?'Again':''}};
    box.onpointerup=box.onpointercancel=e=>{if(x0==null)return;x0=null;box.style.transition='';box.style.transform='';box.dataset.way='';if(e.type==='pointerup'&&Math.abs(dx)>80)rate(dx>0)};
    draw('run',top,box,foot,live);f?.ready?.();b?.ready?.();
    K={Space:()=>turn(),Enter:()=>turn(),ArrowRight:()=>turned?rate(true):turn(),ArrowLeft:()=>turned&&rate(false),1:()=>rate(false),2:()=>rate(true),Escape:finish};focus()}

  /* ---- slides ---- */
  function viewShelf(){leave();const S=store.state();
    draw('shelf',h('div',{class:'top'},btn('Back',home,'quiet')),h('h1',{},'Slides'),h('div',{class:'tiles'},D.lessons.filter(l=>l.pic||(l.raw.see||[]).length).map((l,i)=>{const p=l.pic&&pic(l.pic,{hide:'all'});return btn([p?p.el:ico(l.icon),h('b',{},l.icon+' '+l.name)],()=>viewSlides(l.id),'tile',{'data-first':i===0})})));K={Escape:home};focus()}
  function viewSlides(id){
    leave();const l=D.by[id],L=C.slides(l),SP=['slow','normal','fast'],full=root.requestFullscreen&&document.fullscreenEnabled;let i=0,on=!calm(),sp=1,timer=0,I=null,Iat=-1,wait=false;
    const stage=h('section',{class:'stage','aria-live':'polite'}),bars=h('div',{class:'dots','aria-hidden':'true'},L.map(()=>h('i')));
    const play=btn('',()=>{on=!on;go()},'round main',{'data-first':true}),speed=btn('',()=>{sp=(sp+1)%3;go()},'quiet');
    const show=()=>{clearTimeout(timer);const x=L[i];wait=false;stage.className='stage s-'+x.kind;const kids=[];let after=()=>{};
      if(x.kind==='ask'){wait=true;const t={...x.turn,shown:null},A=ask(t,{done:(ok,v)=>{if(!x.done){x.done=1;if(t.item||t.link)store.mark(t,ok,{given:v})}wait=false;timer2(C.readMs(t.q.why))}});K.digit=A.key;kids.push(h('p',{class:'kind'},ico('❓'),' A small question'),h('h2',{},titleOf(t)),A.el)}
      else{delete K.digit;
        if(x.kind==='see'){const[e,run]=seen(x);kids.push(e);after=run}
        else if(x.kind==='bin')kids.push(h('div',{class:'binv'},x.see.cards.filter(c=>c.bin===x.bin).map(c=>h('span',{},c.text))));
        else if(x.kind==='mix')kids.push(h('div',{class:'wrong'},h('span',{class:'kind'},'Not quite'),h('p',{},h('s',{},x.wrong))));
        else if((x.kind==='cover'||x.kind==='pic')&&l.pic){const p=pic(l.pic,x.kind==='cover'?{hide:'all'}:{zoom:true});kids.push(p.el);after=p.ready}
        else kids.push(h('div',{class:'huge','aria-hidden':'true'},l.icon));
        kids.push(h('h2',{class:'say'},x.kind==='mix'?h('b',{class:'ok'},'Really: '):null,...rich(x.say)))}
      stage.replaceChildren(...kids);after?.();[...bars.children].forEach((b,k)=>{b.className=k<i?'was':k===i?'now':''});if(!wait)timer2(C.slideMs(x,SP[sp]))};
    const timer2=ms=>{clearTimeout(timer);if(on&&!document.hidden)timer=setTimeout(()=>i<L.length-1?move(1):(on=false,go()),ms)};
    // the lesson's own moving picture, driven one step at a time
    const seen=x=>{const s=x.see,mk=()=>{I=SEE.make(s);I.box=h('div',{class:'seebox'},I.el);I.of=s;Iat=0};if(!I||I.of!==s||x.at<Iat)mk();
      if(x.to!=null){const r=I.el.querySelector('input[type=range]'),a=+r.value;return[I.box,()=>{I.ready?.();const t0=performance.now(),ms=calm()?0:900;const f=t=>{const p=ms?Math.min(1,Math.max(0,(t-t0)/ms)):1;r.value=a+(x.to-a)*p;r.oninput();if(p<1&&r.isConnected)requestAnimationFrame(f)};f(ms?t0:t0+1)}]}
      while(Iat<x.at-1){I.enter();Iat++}return[I.box,()=>{I.ready?.();if(Iat<x.at){I.enter();Iat=x.at}}]};
    const move=d=>{const n=Math.max(0,Math.min(L.length-1,i+d));if(n===i)return;i=n;show()};
    const face=()=>{play.textContent=on?'⏸':'▶';play.setAttribute('aria-label',on?'Pause':'Play');speed.textContent=['Slower','Normal','Faster'][sp];speed.setAttribute('aria-label','Speed: '+speed.textContent)};
    const go=()=>{face();clearTimeout(timer);if(on&&i===L.length-1&&!wait){i=0;I=null;return show()}if(on&&!wait)timer2(C.slideMs(L[i],SP[sp]))};
    const hid=()=>{if(document.hidden){on=false;face();clearTimeout(timer)}};document.addEventListener('visibilitychange',hid);
    stop=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',hid);if(document.fullscreenElement===root)document.exitFullscreen()};
    draw('slides',h('div',{class:'top'},btn('Back',()=>viewShelf(),'quiet'),bars,h('button',{type:'button',class:'quiet',onclick:()=>sheet(l)},ico('🖨️'),h('span',{class:'wide'},' One page'),h('span',{class:'vh'},'Print a one-page sheet'))),stage,
      h('div',{class:'foot play'},speed,btn('‹',()=>move(-1),'round',{'aria-label':'Slide back'}),play,btn('›',()=>move(1),'round',{'aria-label':'Next slide'}),full?btn('⛶',()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen(),'quiet',{'aria-label':'Full screen',title:'Full screen'}):h('span')));
    K={Space:()=>play.click(),ArrowRight:()=>move(1),ArrowLeft:()=>move(-1),Escape:()=>viewShelf()};store.open?.(l);face();show();focus()}
  function sheet(l){
    const L=l.raw,p=l.pic&&pic(l.pic),s=h('section',{class:'qk qk-sheet','data-subject':o.subject||'biology'},h('h1',{},l.icon+' '+l.name),h('p',{class:'lead'},...rich(L.one_line)),p?.el,h('h2',{},'In three sentences'),h('ol',{},L.three.map(x=>h('li',{},...rich(x)))),
      h('div',{class:'cols'},h('div',{},h('h2',{},'Words'),h('dl',{},L.terms.map(t=>h('div',{},h('dt',{},t.term),h('dd',{},t.meaning))))),h('div',{},h('h2',{},'Easy to mix up'),h('ul',{},L.mixups.map(m=>h('li',{},h('s',{},m.wrong),' ',h('b',{},m.right)))),h('p',{class:'hook'},'📌 '+L.remember.hook))));
    document.body.append(s);document.body.classList.add('qk-print');const end=()=>{s.remove();document.body.classList.remove('qk-print');removeEventListener('afterprint',end)};addEventListener('afterprint',end);
    if(o.print)o.print(s,end);else print()}

  /* ---- mock test ---- */
  let clockOn=!!o.clock;
  function viewTest(){leave();
    const sw=h('input',{type:'checkbox',role:'switch',onchange:e=>{clockOn=e.target.checked}});sw.checked=clockOn;
    const mode=(i,t,d,f,first)=>btn([ico(i),h('span',{},h('b',{},t),h('small',{},d))],f,'mode',{'data-first':first});
    draw('testhome',h('div',{class:'top'},btn('Back',home,'quiet')),h('h1',{},'Test'),mode('🪜','Practice','A hint when you need it. The reason straight after.',()=>doTest(false),true),mode('✏️','Exam','Just the questions. All the answers at the end.',()=>doTest(true)),
      h('label',{class:'switch'},sw,h('span',{},'Show a clock')));K={1:()=>doTest(false),2:()=>doTest(true),Escape:home};focus()}
  function doTest(exam){
    leave();o.mood?.('focus');const T=C.test(D,store.state(),{size:o.size||(exam?15:10),seed:Date.now(),lessons:o.lessons||null}),R=[],t0=Date.now();let i=0,auto=true,timer=0,tick=0;
    const clk=clockOn?h('span',{class:'clock',role:'timer'},'0:00'):null;if(clk)tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);clk.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`},1000);
    const hid=()=>{if(document.hidden)clearTimeout(timer)};document.addEventListener('visibilitychange',hid);let kept=false;
    const keep=()=>{if(kept||!exam)return;kept=true;R.forEach(x=>x.given!=null&&store.mark(x.t,x.ok,{given:x.given,exam:true}))};
    stop=()=>{keep();clearTimeout(timer);clearInterval(tick);document.removeEventListener('visibilitychange',hid)};
    const at=k=>{clearTimeout(timer);if(k<0)return;if(!R[k]){const it=T.next();if(!it)return over();R[k]={t:{item:it,l:it.l,q:it.q,form:it.q.kind},ok:null,given:null,flag:false}}i=k;show()};
    const over=()=>{const f=exam?R.filter(x=>x.flag||x.given==null):[];if(!f.length||over.asked)return result();over.asked=true;
      draw('end',h('div',{class:'huge','aria-hidden':'true'},'🔖'),h('h1',{},'You marked '+(f.length===1?'one question':`${f.length} questions`)),h('p',{class:'mid'},'Want another look before you see the answers?'),h('div',{class:'foot'},btn('See how it went',result,'pick'),btn('Look again',()=>{tour=f.map(x=>R.indexOf(x));at(tour.shift())},'go',{'data-first':true})));K={Escape:result};focus()};
    let tour=null;const fwd=()=>{if(tour)return tour.length?at(tour.shift()):result();at(i+1)};
    function show(){
      const x=R[i],t=x.t,settled=!exam&&x.ok!=null;
      const flag=btn([ico('🔖'),h('span',{},'')],()=>{x.flag=!x.flag;fl()},'quiet flag'),fl=()=>{flag.lastChild.textContent=x.flag?' Marked':' Mark';flag.setAttribute('aria-pressed',x.flag)};fl();
      const nx=btn(exam&&x.given==null?'Skip':'Next',()=>{if(exam&&x.given==null)x.flag=true;fwd()},exam&&x.given==null?'pick':'go'),pause=btn('',()=>{auto=!auto;turning()},'quiet pause'),bar=h('div',{class:'auto'},h('i'));bar.hidden=true;pause.hidden=true;nx.hidden=!exam&&!settled;let ms=0;
      const turning=()=>{clearTimeout(timer);pause.hidden=!ms;pause.textContent=auto?'⏸ Wait, I am reading':'▶ Turn pages for me';bar.hidden=!auto||!ms;if(!auto||!ms)return;bar.firstChild.style.animation='none';void bar.offsetWidth;bar.firstChild.style.animation=`qkfill ${ms}ms linear forwards`;timer=setTimeout(fwd,ms)};
      const A=ask(t,{exam,given:x.given,done:(ok,v)=>{const first=x.ok==null;x.ok=ok;x.given=v;if(first)T.answered(ok);if(!exam&&first)store.mark(t,ok,{given:v});nx.hidden=false;nx.textContent='Next';nx.className='go';
        ms=exam?1500:C.readMs((ok?'':t.q.answer+' ')+t.q.why+' '+(ok?'':t.q.question));turning();if(!exam||t.form==='number')nx.focus({preventScroll:true});nx.scrollIntoView({block:'nearest'})}});
      A.el.querySelector('.fb')?.addEventListener('pointerdown',()=>{if(ms&&auto){auto=false;turning()}});
      draw('run test',h('div',{class:'top'},btn('Stop',result,'quiet'),h('div',{class:'dots',role:'img','aria-label':`Question ${i+1} of ${T.size}`},Array.from({length:T.size},(_,k)=>h('i',{class:(k===i?'now':R[k]?.given!=null?'was':'')+(R[k]?.flag?' fl':'')}))),clk,flag),
        h('section',{class:'face q'},h('h2',{tabindex:-1,'data-first':true},t.q.question),A.el),bar,h('div',{class:'foot'},exam&&i?btn('‹',()=>at(i-1),'round',{'aria-label':'Question before'}):null,pause,nx));
      K={digit:A.key,Space:()=>ms?(pause.click(),true):false,Enter:()=>!nx.hidden&&(nx.click(),true),ArrowRight:()=>!nx.hidden&&(nx.click(),true),ArrowLeft:()=>exam&&i>0&&at(i-1),Escape:result};focus()}
    function result(){
      const rows=R.filter(x=>x&&x.given!=null).map(x=>({item:x.t.item,ok:x.ok,x}));leave();if(!rows.length)return viewTest();
      const v=C.verdict(D,rows),five=v.first||D.lessons.find(l=>!v.steady.includes(l))||D.lessons[0],names=v.steady.slice(0,3).map(l=>l.name);
      draw('end result',h('h1',{tabindex:-1},'Three things'),h('ul',{class:'three'},h('li',{},ico('✅'),h('div',{},h('small',{},'Steady'),h('b',{},names.length?list(names):'Still growing, and that is fine'))),h('li',{},ico('🎯'),h('div',{},h('small',{},'Do this one first'),h('b',{},v.first?v.first.name:'Nothing needs mending')))),
        btn([h('b',{},'Take 5 minutes'),h('small',{},v.first?`on ${five.name}`:`and look at ${five.name}`)],()=>viewQuick(5,five.id),'go five',{'data-first':true}),
        h('details',{},h('summary',{},'See every answer'),h('ol',{class:'all'},[...rows].sort((a,b)=>b.x.flag-a.x.flag||a.ok-b.ok).map(({item,ok,x})=>h('li',{},h('p',{},x.flag?ico('🔖 '):null,h('b',{},item.q.question)),ok?h('p',{class:'ok'},'✓ '+item.q.answer):h('p',{},exam||x.given!==item.q.answer?h('span',{class:'soft'},'You: '+x.given+'. '):null,'Answer: '+item.q.answer+(item.q.unit?' '+item.q.unit:'')),h('p',{class:'soft'},...rich(item.q.why)))))),btn('Done',home,'quiet'));K={Escape:home};focus()}
    at(0)}

  const V={home:viewHome,quick:()=>viewQuick(o.minutes||5,o.lesson),cards:viewCards,slides:()=>o.lesson&&D.by[o.lesson]?viewSlides(o.lesson):viewShelf(),test:viewTest,practice:()=>doTest(false),exam:()=>doTest(true)};
  (V[o.view]||viewHome)();
  return{go:(v,p={})=>{Object.assign(o,{lesson:null},p);(V[v]||viewHome)()},destroy(){leave();document.removeEventListener('keydown',keys,true);root.remove()}}}

window.Quick={mount,deck:C.deck,fromBank:C.fromBank,store:ST};
})();
