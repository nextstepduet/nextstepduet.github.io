/* The moving pictures. SEE.make(spec) returns {el, enter(), key(k)}; enter() returns true while it still has a step to show. */
(()=>{
const NS='http://www.w3.org/2000/svg';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const s=(t,a={},...kids)=>{const e=document.createElementNS(NS,t);for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);kids.forEach(k=>e.append(k));return e};
const h=(t,a={},...kids)=>{const e=document.createElement(t);for(const k in a){if(k.startsWith('on'))e[k]=a[k];else if(a[k]!=null&&a[k]!==false)e.setAttribute(k,a[k]===true?'':a[k])}kids.flat(Infinity).forEach(k=>k!=null&&e.append(k));return e};
const load=src=>load[src]||(load[src]=new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{delete load[src];e.remove();no(Error('could not load '+src))};document.head.append(e)}));
const board=(spec,w=600,hh=320)=>s('svg',{viewBox:`0 0 ${w} ${hh}`,class:'board',role:'img','aria-label':spec.title});
const lerp=(a,b,t)=>a+(b-a)*t;

/* Step buttons shared by "steps" and "svg" */
function stepper(n,go){
  let at=0;const say=h('p',{class:'say','aria-live':'polite'}),count=h('span',{class:'soft'});
  const back=h('button',{onclick:()=>to(at-1),'aria-label':'One step back'},'Back'),next=h('button',{class:'pick',onclick:()=>at===n-1?to(0):to(at+1)});
  function to(i){at=i;say.textContent=go(i);count.textContent=`Step ${i+1} of ${n}`;back.disabled=!i;next.textContent=i===n-1?'Play again':'Next step'}
  return{say,bar:h('div',{class:'ctl'},back,next,count),start:()=>to(0),enter:()=>at<n-1&&(to(at+1),true)};
}

function steps(spec){
  const svg=board(spec),now={},nodes={};let raf;
  const tip=h('p',{class:'soft tip'});
  for(const o of spec.shapes){
    const c=o.color||(o.type==='text'?'ink':'a'),line=o.type==='line'||o.type==='path';
    now[o.id]={x:0,y:0,opacity:1,...o,color:c};
    const g=s('g'),b=s(o.type==='text'?'text':o.type,o.type==='path'?{d:o.d}:{});
    if(o.type==='text'){b.textContent=o.text;b.setAttribute('class','t')}
    g.append(b);
    let l;if(o.label&&o.type!=='text'){l=s('text',{class:'t lab'});l.textContent=o.label;g.append(l)}
    if(o.tip){g.setAttribute('class','hot');g.setAttribute('tabindex',0);g.setAttribute('role','button');g.setAttribute('aria-label',(o.label||o.text||o.id)+': '+o.tip);
      const f=()=>{tip.textContent=o.tip};g.onclick=g.onfocus=g.onmouseenter=f}
    nodes[o.id]={g,b,l,line};svg.append(g);
  }
  if(!spec.shapes.some(o=>o.tip))tip.hidden=true;
  function paint(id){
    const o=now[id],{g,b,l,line}=nodes[id];g.setAttribute('opacity',o.opacity);g.style.pointerEvents=o.opacity<.1?'none':'';
    if(o.type==='circle'){b.setAttribute('cx',o.x);b.setAttribute('cy',o.y);b.setAttribute('r',o.r)}
    if(o.type==='rect'){b.setAttribute('x',o.x-o.w/2);b.setAttribute('y',o.y-o.h/2);b.setAttribute('width',o.w);b.setAttribute('height',o.h);b.setAttribute('rx',o.round??10)}
    if(o.type==='line')for(const[k,v]of[['x1','x'],['y1','y'],['x2','x2'],['y2','y2']])b.setAttribute(k,o[v]);
    if(o.type==='path')b.setAttribute('transform',`translate(${o.x} ${o.y})`);
    if(o.type==='text'){b.setAttribute('x',o.x);b.setAttribute('y',o.y);b.style.setProperty('--s',(o.size||18)+'px');if(b.textContent!==o.text)b.textContent=o.text;b.style.fill=`var(--${o.color})`}
    else{b.style.stroke=o.color==='none'?'none':`var(--${o.color})`;b.style.strokeWidth=o.width||(line?4:2);b.style.fill=line||o.color==='none'?'none':`var(--${o.color}f,var(--${o.color}))`}
    if(l){const mid=o.type==='line';l.setAttribute('x',mid?(o.x+o.x2)/2:o.x);l.setAttribute('y',mid?(o.y+o.y2)/2-12:o.y);if(o.label!==l.textContent)l.textContent=o.label;
      // a label shrinks to fit its shape, and turns in a tall narrow one
      const up=o.type==='rect'&&o.h>1.8*o.w&&o.label.length>3,room=o.type==='rect'?(up?o.h:o.w)-8:o.type==='circle'?2*o.r-4:0;if(room>0)l.style.fontSize=`min(calc(16px*var(--k,1)),${(room/(o.label.length*.58)).toFixed(1)}px)`;up?l.setAttribute('transform',`rotate(-90 ${o.x} ${o.y})`):l.removeAttribute('transform')}
  }
  const S=stepper(spec.steps.length,i=>{
    const goal={};for(const o of spec.shapes)goal[o.id]={x:0,y:0,opacity:1,...o,color:now[o.id].color&&(o.color||(o.type==='text'?'ink':'a'))};
    for(let k=0;k<=i;k++)for(const id in spec.steps[k].set||{})Object.assign(goal[id],spec.steps[k].set[id]);
    const from={};for(const id in now)from[id]={...now[id]};
    const t0=performance.now(),ms=calm()||!svg.isConnected?0:700;cancelAnimationFrame(raf);
    const tick=t=>{let p=ms?Math.min(1,Math.max(0,(t-t0)/ms)):1;const e=p<.5?2*p*p:1-(2-2*p)**2/2;
      for(const id in goal){for(const k in goal[id]){const a=from[id][k],b=goal[id][k];now[id][k]=typeof b==='number'&&typeof a==='number'?lerp(a,b,e):b}paint(id)}
      if(p<1)raf=requestAnimationFrame(tick)};
    ms?raf=requestAnimationFrame(tick):tick(t0);
    return spec.steps[i].say});
  S.start();
  return{el:h('div',{},svg,tip,S.say,S.bar),enter:S.enter};
}

function drawing(spec){
  const box=h('div',{class:'board svgbox',role:'img','aria-label':spec.title});box.innerHTML=spec.svg;
  // ids from two drawings on one page must not meet, so groups are looked up inside this box only
  const all=[...new Set(spec.steps.flatMap(x=>x.show||[]))],find=i=>box.querySelector('#'+CSS.escape(i));
  const S=stepper(spec.steps.length,i=>{const on=new Set(spec.steps.slice(0,i+1).flatMap(x=>x.show||[]));for(const g of all){const e=find(g);if(e){e.style.opacity=on.has(g)?1:0;e.style.transition=calm()?'':'opacity .5s'}}return spec.steps[i].say});
  S.start();return{el:h('div',{},box,S.say,S.bar),enter:S.enter};
}

function graph(spec){
  const{x,y,curves,zones}=spec,L=54,R=570,T=16,B=256,X=v=>L+(v-x.min)/(x.max-x.min)*(R-L),Y=v=>B-(v-y.min)/(y.max-y.min)*(B-T);
  const svg=board(spec);svg.append(s('path',{d:`M${L} ${T}V${B}H${R}`,class:'axis'}));
  for(let i=0;i<=4;i++){const v=x.min+(x.max-x.min)*i/4,t=s('text',{x:X(v),y:B+19,class:'t ax'});t.textContent=+v.toFixed(2);svg.append(t)}
  const xl=s('text',{x:(L+R)/2,y:B+46,class:'t ax'});xl.textContent=x.label+(x.unit?` (${x.unit})`:'');
  const yl=s('text',{x:20,y:(T+B)/2,class:'t ax',transform:`rotate(-90 20 ${(T+B)/2})`});yl.textContent=y.label;svg.append(xl,yl);
  const at=(p,v)=>{if(v<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(v<=p[i][0])return lerp(p[i-1][1],p[i][1],(v-p[i-1][0])/(p[i][0]-p[i-1][0]));return p.at(-1)[1]};
  // smooth line that never overshoots the points
  const path=p=>{const d=p.slice(1).map((q,i)=>(q[1]-p[i][1])/(q[0]-p[i][0])),m=p.map((_,i)=>!i?d[0]:i===p.length-1?d.at(-1):d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
    return p.map((q,i)=>{if(!i)return`M${X(q[0])} ${Y(q[1])}`;const o=p[i-1],k=(q[0]-o[0])/3;return`C${X(o[0]+k)} ${Y(o[1]+m[i-1]*k)} ${X(q[0]-k)} ${Y(q[1]-m[i]*k)} ${X(q[0])} ${Y(q[1])}`}).join('')};
  const line=s('path',{class:'cur'});svg.append(line);
  const dash=['','10 6','3 5','14 5 3 5'];
  const dots=curves.map((c,i)=>{const col=`var(--${c.color||'abde'[i]})`,p=s('path',{d:path(c.points),class:'curve','stroke-dasharray':dash[i]});p.style.stroke=col;const o=s('circle',{r:8});o.style.fill=col;svg.append(p,o);return[p,o]});
  const say=h('p',{class:'say','aria-live':'polite'}),val=h('b');
  const r=h('input',{type:'range',min:x.min,max:x.max,step:(x.max-x.min)/100,'aria-label':x.label});r.value=x.start;
  r.oninput=()=>{const v=+r.value;line.setAttribute('d',`M${X(v)} ${T}V${B}`);
    dots.forEach(([p,o],i)=>{let yy=Y(at(curves[i].points,v));try{let a=0,b=p.getTotalLength();for(let k=0;k<18;k++){const m=(a+b)/2;p.getPointAtLength(m).x<X(v)?a=m:b=m}if(b)yy=p.getPointAtLength(a).y}catch{}o.setAttribute('cx',X(v));o.setAttribute('cy',yy)});
    const t=`${+v.toFixed(v<10&&x.max<=10?1:0)} ${x.unit||''}`.trim();val.textContent=t;r.setAttribute('aria-valuetext',t);const z=zones.find(z=>v<=z.to)||zones.at(-1);if(say.textContent!==z.say)say.textContent=z.say};
  r.oninput();
  const key=curves.length>1&&h('p',{class:'legend'},curves.map((c,i)=>{const k=s('svg',{width:34,height:10,'aria-hidden':true},s('path',{d:'M0 5H34','stroke-dasharray':dash[i],class:'curve'}));k.firstChild.style.stroke=`var(--${c.color||'abde'[i]})`;return h('span',{},k,' '+c.name)}));
  return{el:h('div',{},svg,key||null,h('label',{class:'range'},h('span',{},x.label+' ',val),r),say),enter:()=>false,ready:()=>r.oninput()};
}

function sort(spec){
  let i=0;const card=h('p',{class:'sortcard'}),say=h('p',{class:'say','aria-live':'polite'},'Pick a box for this card.');
  const lists=spec.bins.map(()=>h('ul'));
  const btn=spec.bins.map((b,n)=>h('button',{onclick:()=>put(n)},h('kbd',{},n+1),b));
  const show=()=>{const c=spec.cards[i];card.textContent=c?c.text:'All sorted.';if(!c)btn.forEach(b=>b.disabled=true)};
  function put(n){const c=spec.cards[i];if(!c||!btn[n])return;
    if(spec.bins[n]===c.bin){lists[n].append(h('li',{},c.text));say.textContent='Yes. '+c.why;i++;show()}else say.textContent='Not that box. Think again, or try another.'}
  show();
  return{el:h('div',{},card,h('div',{class:'bins'},spec.bins.map((b,n)=>h('div',{},btn[n],lists[n]))),say),enter:()=>false,key:k=>+k&&btn[k-1]&&(put(k-1),true)};
}

function hill(spec){
  const svg=board(spec),top=[70,166],Y0=230,Y1=275,P=t=>`M20 ${Y0}H150C220 ${Y0} 230 ${t} 300 ${t}S390 ${Y1} 450 ${Y1}H580`;
  const ghost=s('path',{d:P(top[0]),class:'ghost'}),path=s('path',{d:P(top[0]),class:'curve big'});path.style.stroke='var(--a)';
  const lab=(x,y,t,a)=>{const e=s('text',{x,y,class:'t ax','text-anchor':a||'middle'});e.textContent=t;svg.append(e);return e};
  svg.append(ghost,path);lab(85,262,'start');lab(515,300,'end');const tl=lab(300,44,'top of the hill');
  const dots=[...Array(40)].map((_,i)=>{const c=s('circle',{r:6,class:'mol'});svg.append(c);return{c,x:26+(i%10)*12,y:Y0-10-13*Math.floor(i/10),run:0}});
  let on=false,done=0,rate=[],h0=top[0],last=0,tick=0,raf;const out=h('b',{},'0'),say=h('p',{class:'say','aria-live':'polite'},'No enzyme. Few molecules get over the top.');
  const draw=()=>{path.setAttribute('d',P(h0));tl.setAttribute('y',h0-26);dots.forEach(d=>{let x=d.x,y=d.y;if(d.run){const L=path.getTotalLength();const p=path.getPointAtLength(L*(.16+.84*d.run));x=p.x;y=p.y-9}d.c.setAttribute('cx',x);d.c.setAttribute('cy',y)})};
  const frame=t=>{if(!svg.isConnected){raf=0;return}
    const dt=Math.min(50,t-last||16);last=t;h0+=((on?top[1]:top[0])-h0)*Math.min(1,dt/150);tick+=dt;
    if(tick>250){tick=0;for(const d of dots)if(!d.run&&-Math.log(Math.random())>(on?3.4:6.4)){d.run=.001}}
    for(const d of dots)if(d.run){d.run+=dt/1500;if(d.run>=1){d.run=0;done++;rate.push(t)}}
    rate=rate.filter(r=>t-r<4000);out.textContent=(rate.length/4).toFixed(1);draw();raf=requestAnimationFrame(frame)};
  const sw=h('button',{class:'pick','aria-pressed':'false',onclick:()=>{on=!on;sw.setAttribute('aria-pressed',on);sw.textContent=on?'Take the enzyme out':'Put the enzyme in';ghost.style.opacity=on?1:0;
    say.textContent=on?'Enzyme in. The top is lower, so more molecules get over. Start and end did not move.':'No enzyme. Few molecules get over the top.';if(calm()){h0=on?top[1]:top[0];draw()}}},'Put the enzyme in');
  ghost.style.opacity=0;let used=false;
  return{el:h('div',{},svg,say,h('div',{class:'ctl'},sw,calm()?null:h('span',{class:'soft'},'Reactions each second: ',out))),ready:()=>{draw();if(!calm()&&!raf)raf=requestAnimationFrame(frame)},enter:()=>!used&&(used=true,sw.click(),true)};
}

function model(spec){
  const box=h('div',{class:'mol3d',role:'img','aria-label':spec.title}),note=h('p',{class:'soft','aria-live':'polite'},'');
  const go=async()=>{b.disabled=true;note.textContent='Loading…';
    try{await load('vendor/3Dmol-min.js');await load('mol/'+spec.file+'.js');const sdf=spec.file.endsWith('.sdf');
      b.remove();box.classList.add('on');const css=getComputedStyle(document.documentElement).getPropertyValue('--card').trim();
      const v=$3Dmol.createViewer(box,{backgroundColor:css});v.addModel(BIO.mol[spec.file],sdf?'sdf':'pdb');v.setStyle({},sdf?{stick:{radius:.14},sphere:{scale:.28}}:{cartoon:{color:'spectrum'}});
      if(!sdf)v.setStyle({hetflag:true,not:{resn:'HOH'}},{stick:{radius:.25}});if(!sdf)v.setStyle({resn:'HOH'},{});
      v.zoomTo();v.render();
      const turn=(a,ax)=>()=>{v.spin(false);v.rotate(a,ax)};
      const spin=h('button',{onclick:()=>{on=!on;v.spin(on?'y':false,.6);spin.textContent=on?'Stop':'Spin'}},calm()?'Spin':'Stop');let on=!calm();if(on)v.spin('y',.6);
      ctl.append(h('button',{onclick:turn(-30,'y'),'aria-label':'Turn left'},'↺'),h('button',{onclick:turn(30,'y'),'aria-label':'Turn right'},'↻'),h('button',{onclick:turn(30,'x'),'aria-label':'Tip forward'},'⤵'),h('button',{onclick:()=>v.zoom(1.25),'aria-label':'Closer'},'+'),h('button',{onclick:()=>v.zoom(.8),'aria-label':'Further away'},'−'),spin);
      note.textContent='Drag to turn it. Pinch or scroll to come closer.'}
    catch(e){b.disabled=false;note.textContent='The 3D model did not load. The words below say what it shows. You can try again when you are online.'}};
  const b=h('button',{class:'pick',onclick:go},'Open the 3D model'),ctl=h('div',{class:'ctl'});box.append(b);
  return{el:h('div',{},box,ctl,note,(spec.parts||[]).length?h('ul',{class:'parts'},spec.parts.map(p=>h('li',{},h('b',{},p.name+'. '),p.say))):null),enter:()=>b.isConnected&&!b.disabled&&(go(),true)};
}

window.SEE={h,s,load,make:spec=>({steps,graph,sort,hill,model,svg:drawing})[spec.kind](spec)};
})();
