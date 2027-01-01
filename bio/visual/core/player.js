/* The player: turns one data object into a film you can stop, drag, turn and change. See VISUAL.md. Nothing is stored or sent. */
(()=>{
const V=window.VIS,{clamp,lerp,ease,mix,M}=V,Q=new URLSearchParams(location.search);
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const x in a)x.startsWith('on')?e[x]=a[x]:a[x]!=null&&a[x]!==false&&e.setAttribute(x,a[x]===true?'':a[x]);k.flat().forEach(c=>c!=null&&c!==false&&e.append(c));return e};
const calmQ=matchMedia('(prefers-reduced-motion:reduce)'),darkQ=matchMedia('(prefers-color-scheme:dark)');
const DEF={p:[0,0,0],r:[0,0,0],s:1,shape:0,fade:1,glass:0,jit:0,glow:0,hole:0,rad:1,tint:[0,0,0,0],wob:0};
/* dive: things of very different size share one picture. unit = metres in one of its own units; show = [largest, smallest] field of view (m) where it is drawn; open = [start, end, size] of the opening we fall through */
const VH=2*10*Math.tan(14*Math.PI/180);V.opening=(f,a,b,big=4)=>f>=a?0:big*V.sm(Math.log10(a),Math.log10(b),Math.log10(f))**1.5;
V.layers=(v,L)=>{const f=10**v.cam.f;v.ruler(f/VH);for(const n in L){const{unit,show,open,...o}=L[n];if(f>show[0]||f<show[1]){delete v.st[n];continue}v.st[n]={...v.st[n],s:unit/f*VH,soft:.02,...o,hole:open?V.opening(f,...open):0}}};
const NICE=[1,2,5],unit=m=>m>=.01?[m*100,'cm']:m>=.001?[m*1e3,'mm']:m>=1e-6?[m*1e6,'µm']:[m*1e9,'nm'];
V.start=S=>{
  const root=document.getElementById('vis'),dark=()=>document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':darkQ.matches;
  let calm=calmQ.matches,T=0,on=false,begun=false,done=new Set,seen=-1,tm=0,last=0,dirty=2,open=false,yaw=0,pitch=0,vy=0,vp=0,drag=null,be=null,slow=0,frames=[],ended=false,show=null;
  /* timeline */
  let t0=0;const B=S.beats.map(b=>{const o={move:b.d*.75,...b,t0};t0+=b.d;return o}),END=t0;
  const st=[];let c={...S.cam},a={};for(const k in S.set||{})a[k]={...S.set[k]};
  for(const b of B){c={...c,...b.cam};const n={};for(const k in a)n[k]={...a[k]};for(const k in b.set||{})n[k]={...n[k],...b.set[k]};a=n;st.push({c,a})}
  const first={c:{...S.cam},a:S.set||{}};
  const at=T=>{let i=B.length-1;while(i&&T<B[i].t0)i--;const b=B[i],u=T-b.t0,k=calm?1:ease(clamp(u/b.move)),A=i?st[i-1]:first,Z=st[i],o={i,b,u,k,x:clamp(u/b.d),cam:{},st:{}};
    for(const q in Z.c)o.cam[q]=A.c[q]==null?Z.c[q]:mix(A.c[q],Z.c[q],k);
    for(const n in Z.a){const p=A.a[n]||Z.a[n],z=Z.a[n],r=o.st[n]={};for(const q of new Set([...Object.keys(p),...Object.keys(z)])){const x=p[q]??DEF[q],y=z[q]??DEF[q]??x;r[q]=x===y||typeof y==='string'||y?.length===undefined&&typeof y!=='number'?y:mix(x??y,y,k)}}return o};
  /* page */
  const cv=h('canvas',{tabindex:0,role:'img','aria-label':S.alt}),tags=h('div',{class:'tags','aria-hidden':'true'}),say=h('p',{class:'say','aria-live':'polite'}),act=h('div',{class:'act'}),rule=h('div',{class:'rule',hidden:true},h('i'),h('b')),
    play=h('button',{class:'play','aria-label':'Play',onclick:()=>toggle()},'▶'),nb=h('button',{class:'step','aria-label':'Next part',onclick:()=>step(1)},'›'),pb=h('button',{class:'step','aria-label':'Part before',onclick:()=>step(-1)},'‹'),
    bar=h('input',{type:'range',min:0,max:END,step:.05,value:0,'aria-label':'Move through the picture',oninput:e=>{begin();pause();go(+e.target.value)}}),dots=h('div',{class:'dots','aria-hidden':'true'},B.slice(1).map(b=>h('i',{style:`left:${b.t0/END*100}%`}))),
    head=h('header',{},h('a',{href:S.back||'../index.html','aria-label':'Back'},'←'),h('span',{},S.icon+' '+S.title)),photo=h('div',{class:'photo',hidden:true}),
    foot=h('footer',{},say,act,h('div',{class:'bar'},pb,play,h('div',{class:'line'},dots,bar),nb)),sheet=h('section',{class:'sheet',hidden:true,'aria-label':'One question'}),
    cover=h('div',{class:'cover'},h('h1',{},S.open||S.title),h('button',{class:'go',onclick:()=>{begin();calm?go(B[0].d-.02):toggle(true);play.focus({preventScroll:true})}},'▶ Start')),
    poster=h('img',{class:'poster',src:dark()?'poster-dark.jpg':'poster.jpg',alt:''});
  root.append(cv,poster,photo,tags,rule,head,foot,cover,sheet);foot.inert=true;
  const css=()=>{document.documentElement.classList.toggle('dk',dark());if(stage)stage.look=V.LOOK[dark()?'dark':'light'];dirty=2};
  /* the state the scene file can read */
  const v={dial:{},on:{},calm,time:0,user:{},tag:null,B,END,get T(){return T},finish:()=>free(),stage:null};V.now={v,go:t=>{begin();go(t)},pause:()=>pause(),at,B,END,get on(){return on},get T(){return T},frames:()=>frames,get level(){return stage?.level},set level(n){lock=true;stage.level=n;dirty=2},get stage(){return stage},ready:false,render:()=>paint(0)};
  let stage=null,lock=!!Q.get('level');
  const begin=()=>{if(begun)return;begun=true;cover.hidden=true;root.classList.add('run');foot.inert=false;dirty=2};
  const go=t=>{T=clamp(t,0,END);if(T<END-.01&&ended){ended=false;shut()}dirty=2};
  const pause=()=>{on=false;play.textContent='▶';play.setAttribute('aria-label','Play')};
  const toggle=f=>{begin();if(on&&!f)return pause();if(calm)return step(1);if(T>=END-.01||ended){shut();ended=false;done.clear();go(0)}const b=at(T).b;if(b.hold&&!done.has(b)&&T>=b.t0+b.d-.1){finish(b)}on=true;play.textContent='❚❚';play.setAttribute('aria-label','Pause');dirty=2};
  const step=n=>{begin();const i=at(T).i;if(n>0&&i===B.length-1){pause();T=END;return end()}const j=clamp(i+n,0,B.length-1);if(n>0&&B[i].hold)finish(B[i],true);go(n<0&&T-B[i].t0>1.2&&!calm?B[i].t0:B[j].t0+(calm?B[j].d-.02:0));if(!calm&&n>0&&!on)toggle(true)};
  const finish=(b,quiet)=>{if(done.has(b))return;done.add(b);be=null;b.after&&!quiet&&b.after(v)};
  const free=()=>{const b=at(T).b;if(b.hold&&!done.has(b)){finish(b);go(Math.max(T,b.t0+b.d));if(!calm)toggle(true)}};
  /* the changing part under the words */
  const enter=o=>{const b=o.b;seen=o.i;say.textContent=b.say;act.replaceChildren();be=null;v.show=()=>{};cv.classList.remove('grab');photo.hidden=true;root.classList.remove('real');for(const n in v.user)if(!b.be||n!==b.be.actor)delete v.user[n];
    if(b.be&&!done.has(b)){be=b.be;cv.classList.add('grab');act.append(h('span',{class:'hint'},be.hint||'Drag it in'),h('button',{onclick:()=>{const s=T;be=null;v.auto=b;v.a0=tm}},'Show me'))}
    if(b.dial){const d=b.dial,i=h('input',{type:'range',min:d.min,max:d.max,step:d.step||'any',value:v.dial[d.key]??d.value,'aria-label':d.label,oninput:e=>{pause();v.dial[d.key]=+e.target.value;w();dirty=2}}),out=h('output'),w=()=>{out.textContent=d.show?d.show(+i.value):i.value;i.setAttribute('aria-valuetext',out.textContent)};v.dial[d.key]??=d.value;w();v.show=(x,t)=>{i.value=x;out.textContent=t??(d.show?d.show(x):x)};act.append(h('span',{},d.left||''),i,h('span',{},d.right||''),out)}
    if(b.swap){const s=b.swap;photo.replaceChildren(h('img',{src:s.photo,alt:s.alt}),h('small',{},s.credit));photo.hidden=false;const i=h('input',{type:'range',min:0,max:100,value:0,'aria-label':'Slide from drawing to photo',oninput:e=>{pause();photo.style.setProperty('--w',e.target.value+'%');root.classList.toggle('real',+e.target.value>3);dirty=2}});photo.style.setProperty('--w','0%');act.append(h('span',{},s.a||'Drawing'),i,h('span',{},s.b||'Real photo'))}
    if(b.without){const w=b.without,e=h('button',{'aria-pressed':'false',onclick:()=>{pause();const z=v.on[w.label]=!v.on[w.label];e.setAttribute('aria-pressed',z);e.textContent=z?w.back||'Put it back':w.label;say.textContent=z&&w.say?w.say:b.say;dirty=40}},w.label);v.on[w.label]=false;act.append(e)}
    if(b.pick)act.append(...b.pick.options.map(x=>h('button',{class:'pick','data-k':x,style:b.pick.color?`--c:${b.pick.color[x]}`:null,onclick:()=>{const r=b.pick.on(x,v);dirty=2;if(r==='done'){setTimeout(free,calm?0:900)}}},x)));
    b.enter&&b.enter(v)};
  const end=()=>{if(ended)return;ended=true;pause();quiz()};
  const win=()=>{const w=S.win;if(!w)return;if(w.dial)Object.assign(v.dial,w.dial);if(calm){if(w.rewind)T=0;dirty=2;return}show={t:0,w}};
  const shut=()=>{show=null;sheet.hidden=true;root.classList.remove('quiz')};
  const quiz=()=>{const g=S.guess,note=h('p',{class:'why',role:'status'}),row=h('div',{class:'row'});let ok=false;
    const pick=(b,x)=>{if(ok)return;if(x===g.answer){ok=true;b.classList.add('yes');[...b.parentNode.children].forEach(q=>q!==b&&q.remove());win();note.textContent=g.why;dispatchEvent(new CustomEvent('vis:result',{detail:{id:S.id,right:true}}));row.replaceChildren(h('button',{class:'duet',onclick:ask},'💬 Ask Duet'),h('button',{onclick:()=>{shut();ended=false;done.clear();go(0);calm||toggle(true)}},'Watch again'))}else{b.classList.add('no');b.disabled=true;note.textContent=g.hint}};
    const ask=()=>{dispatchEvent(new CustomEvent('vis:ask',{detail:{id:S.id,text:S.ask}}));const t=h('textarea',{readonly:true,rows:6,'aria-label':'Question for Duet'});t.value=S.ask;const b=h('button',{onclick:async()=>{try{await navigator.clipboard.writeText(S.ask)}catch{t.select();document.execCommand('copy')}b.textContent='Copied'}},'Copy for Duet');sheet.replaceChildren(h('h2',{},'Ask Duet'),t,h('div',{class:'row'},b,h('button',{onclick:quiz},'Back')));b.focus()};
    sheet.replaceChildren(h('h2',{tabindex:-1},g.question),h('div',{class:'ch'},g.choices.map(x=>{const b=h('button',{onclick:()=>pick(b,x)},x);return b})),note,row);sheet.hidden=false;root.classList.add('quiz');sheet.firstChild.focus({preventScroll:true})};
  /* touch: turn, or steer the molecule you are; wheel and pinch move through time */
  /* a screen has no depth, so nearness is judged by eye and the part is drawn to the right depth on the way */
  const away=(b,x,y)=>{const g=stage.px(b.goal);return Math.hypot(g[0]-x,g[1]-y)},near=b=>{const s=stage.px(v.user[b.actor]);return away(b,s[0],s[1])<(b.near||38)},hand=(b,x,y,p)=>stage.unpx(x,y,mix(b.goal,p,clamp(away(b,x,y)/160))),pts=new Map;let pin=0;
  const steer=p=>{v.user[be.actor]=p;dirty=2;if(near(be)){const b=at(T).b;v.a0=tm;v.from=p;v.auto=b;be=null;cv.classList.remove('grab')}};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;return}
    drag={x:e.clientX,y:e.clientY,be:false};if(be){const o=at(T),p=v.user[be.actor]||o.st[be.actor].p,s=stage.px(p);if(Math.hypot(s[0]-e.offsetX,s[1]-e.offsetY)<110)drag.be=p}};
  cv.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);begin();pause();go(T+(d-pin)*.03);pin=d;return}if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(drag.be&&be){steer(hand(be,e.offsetX,e.offsetY,drag.be))}else{vy=dx*.35;vp=dy*.3;yaw+=vy;pitch=clamp(pitch+vp,-55,55)}dirty=2};
  cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);drag=null};
  cv.addEventListener('wheel',e=>{e.preventDefault();begin();pause();go(T-e.deltaY*.006)},{passive:false});
  addEventListener('keydown',e=>{if(e.target.closest('input,textarea,.sheet')||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key,ar={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];
    if(k===' '&&!e.target.closest('button,a')){e.preventDefault();toggle()}else if(ar&&be){e.preventDefault();const p=v.user[be.actor]||at(T).st[be.actor].p,s=stage.px(p);steer(hand(be,s[0]+ar[0]*22,s[1]-ar[1]*22,at(T).st[be.actor].p))}
    else if(ar){e.preventDefault();if(e.shiftKey){yaw+=ar[0]*8;pitch=clamp(pitch-ar[1]*8,-55,55)}else if(ar[0])step(ar[0]);else pitch=clamp(pitch-ar[1]*8,-55,55);dirty=2}});
  /* forms that need no code: a dial bound to a part or to time, and a switch that takes parts away */
  const gone={};const forms=(o,dt)=>{const d=o.b.dial;v.speed=1;if(d&&d.bind){const x=v.dial[d.key]??d.value,q=(x-d.min)/(d.max-d.min);if(d.bind==='time')v.speed=x;else for(const w of[].concat(d.bind))for(const k of[].concat(w.actor))o.st[k][w.prop]=mix(w.from,w.to,q*(calm?1:ease(clamp(o.u/1.5))))}
    for(const b of B)if(b.without)for(const n of b.without.actors){const w=o.b===b&&v.on[b.without.label]?1:0;gone[n]=calm?w:clamp((gone[n]||0)+(w?1:-1)*dt*1.8);if(gone[n]&&o.st[n])o.st[n].fade=(o.st[n].fade??1)*(1-gone[n])}};
  /* drawing one moment */
  const paint=dt=>{const o=at(T);if(o.i!==seen)enter(o);for(const n in v.user)if(o.st[n])o.st[n].p=v.user[n];
    Object.assign(v,{i:o.i,b:o.b,u:o.u,k:o.k,x:o.x,st:o.st,cam:o.cam,time:tm,dt,calm,done:done.has(o.b),stage});const env={...S.env,...o.b.env};v.env=env;
    if(v.auto&&v.auto!==o.b)v.auto=null;
    if(v.auto){const b=v.auto.be,q=clamp((tm-v.a0)/(calm?.001:1.1)),p0=v.from||o.st[b.actor].p;o.st[b.actor].p=mix(p0,b.goal,ease(q));v.user[b.actor]=o.st[b.actor].p;if(q>=1){const B=v.auto;v.auto=null;v.from=null;delete v.user[b.actor];free()}}
    const tg=[];v.tag=(t,p,s)=>tg.push([t,p,s]);let mpu=0;v.ruler=m=>mpu=m;if(S.unit)v.ruler(S.unit);if(S.layers)V.layers(v,S.layers);forms(o,dt);S.frame&&S.frame(v);(o.b.tags||[]).forEach(t=>o.x>(t.from??.35)&&tg.push([t.text,t.actor?M.pt(o.st[t.actor].m||M.trs(o.st[t.actor].p||DEF.p,o.st[t.actor].r||DEF.r,o.st[t.actor].s??1),t.at||[0,0,0]):t.at,t.side]));
    const cam={...o.cam,yaw:o.cam.yaw+yaw,pitch:clamp(o.cam.pitch+pitch,-85,85)};stage.draw(cam,o.st,tm,env);
    while(tags.children.length<tg.length)tags.append(h('span'));[...tags.children].forEach((e,i)=>{const t=tg[i];e.hidden=!t||!begun||ended;if(!t)return;const s=stage.px(t[1]);e.textContent=t[0];let c=t[2]||'',x=s[0];if(!c||c==='big'){const w=e.offsetWidth+30,W=tags.clientWidth||innerWidth;if(x+w>W&&x<W+40){if(x-w>8){c=(c+' left').trim();x=Math.min(x,W-8)}else x=W-w}}e.className=c;e.style.transform=`translate(${x.toFixed(1)}px,${s[1].toFixed(1)}px)`});
    rule.hidden=!mpu||!begun||ended;if(mpu){const W=cv.clientWidth,p=stage.P[0]*W/2/cam.d/mpu,want=Math.min(130,W*.26)/p,e=10**Math.floor(Math.log10(want)),n=NICE.filter(x=>x*e<=want).pop()*e,[q,u]=unit(n*1.0001);rule.firstChild.style.width=n*p+'px';rule.lastChild.textContent=+q.toPrecision(1)+' '+u}
    bar.value=T;bar.style.setProperty('--f',T/END*100+'%');bar.setAttribute('aria-valuetext',o.b.name||`part ${o.i+1} of ${B.length}`)};
  let still=0;for(const e of['pointermove','pointerdown','keydown','focusin'])addEventListener(e,()=>{still=0;root.classList.remove('hush')},{passive:true});
  const loop=t=>{requestAnimationFrame(loop);if(document.hidden){last=0;return}const raw=last?(t-last)/1000:0,dt=Math.min(raw,.05);last=t;if(!stage)return;
    if(!calm)tm+=dt*(v.speed??1);const o=at(T);
    if(on){still+=dt;if(still>2.2)root.classList.add('hush')}else if(still){still=0;root.classList.remove('hush')}
    if(on){const b=o.b,e=b.t0+b.d;if(!b.hold||done.has(b)||T+dt<e-.02)T+=dt;else T=e-.02;if(T>=END){T=END;end()}}
    if(!drag&&!calm){yaw+=vy;pitch=clamp(pitch+vp,-55,55);vy*=.92;vp*=.92;if(on){yaw*=1-dt*.35;pitch*=1-dt*.35}}
    if(show){show.t+=dt;const w=show.w,b=B[w.beat];T=w.rewind?END*(1-ease(clamp(show.t/w.rewind))):b.t0+b.d*.75;yaw*=.97;pitch*=.97}
    const idle=calm?dirty>0:true;if(idle)paint(dt);if(dirty)dirty--;
    if(raw&&raw<3&&!calm){frames.push(raw*1000);if(frames.length>240)frames.shift();
      /* too slow: lower the quality, a big step when it is very slow; if even the lowest is slow, show still parts instead of a stutter */
      if(!lock){slow=raw>.0235?slow+Math.min(14,raw/.03):Math.max(0,slow-.6);if(slow>28){if(stage.level<4){stage.level=Math.min(4,stage.level+(raw>.09?2:1));slow=-20}else if(raw>.07&&slow>60){calm=true;pause();root.classList.add('lite');go(at(T).b.t0+at(T).b.d-.02);dirty=2}}}}};
  calmQ.addEventListener?.('change',()=>{calm=calmQ.matches;dirty=2});darkQ.addEventListener?.('change',css);new ResizeObserver(()=>dirty=2).observe(cv);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();stage=null;poster.classList.remove('off')});cv.addEventListener('webglcontextrestored',()=>location.reload());
  setTimeout(()=>{try{stage=new V.Stage(cv);const mob=Math.min(screen.width,screen.height)<500;stage.level=Q.get('level')?+Q.get('level'):mob?1:(navigator.hardwareConcurrency||8)<5?2:0;css();S.build(stage,v);if(S.prep)S.prep(v);v.stage=stage;if(calm)tm=1;paint(0);poster.classList.add('off');V.now.ready=true}
    catch(e){console.warn('Still picture only:',e.message);stage=null;root.classList.add('flat');flat()}requestAnimationFrame(loop)},30);
  /* no 3D on this device: the same words with the still picture */
  const flat=()=>{let i=0;cover.hidden=true;root.classList.add('run');foot.inert=false;act.replaceChildren();const w=()=>say.textContent=B[i].say;w();play.hidden=true;nb.onclick=()=>{if(i===B.length-1)return quiz();i++;w()};pb.onclick=()=>{i=Math.max(0,i-1);w()};bar.parentNode.hidden=true};
  css();
};
})();
