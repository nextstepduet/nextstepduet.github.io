(()=>{
/* A finger touches a hot mug. The signal runs finger -> spinal cord -> arm muscle (the reflex), and on a side branch up to the brain.
   Every time is distance / speed, plus a fixed delay at each synapse and in the muscle:
     sensory nerve   0.9 m (fingertip to the cord in the neck) at the chosen speed. Thin myelinated pain fibres (A-delta) run 5-30 m/s,
                     so the slider stops at 30; thick touch fibres are faster but do not carry burning heat (Purves, Neuroscience, Nociceptors)
     synapse         0.5 ms each (Purves, Neuroscience: synaptic delay)
     motor nerve     0.45 m (cord to biceps) at 60 m/s; measured motor speed in the arm is 50-60 m/s
     up to the brain 0.3 m at 20 m/s, with one relay on the way
     muscle          40 ms from the order arriving to the arm starting to move (measured lag is 30-100 ms)
     brain decides   80 ms. Made up, chosen so that a pull decided by the brain takes about 195 ms; measured reaction time to touch is 150-250 ms
   Automatic side: straight-line rules. Heart = 100 + 0.9 x sympathetic% - 0.5 x parasympathetic% (its own pace is about 100 a minute,
   range about 50 to 190; OpenStax A&P 2e 19.4). Pupil = 4.5 + 0.035 s - 0.025 p mm (real range 2-8 mm). Gut = 50 + 0.5 p - 0.5 s %.
   Nothing here is random. */
const K={dS:.9,dM:.45,dUp:.3,vM:60,vUp:20,syn:.5,lag:40,think:80},TMAX=300;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
function run(p){
  const b=p.block,tS=K.dS/p.speed*1000,tM=K.dM/K.vM*1000,tUp=K.dUp/K.vUp*1000,tDown=K.dUp/K.vM*1000,seg=[];
  const add=(k,from,to,f=1)=>seg.push({k,from,to,f});
  const reflex=tS+2*K.syn+tM+K.syn+K.lag,news=tS+2*K.syn+tUp,chosen=news+K.think+tDown+K.syn+tM+K.syn+K.lag;
  let move=null,brain=null,how=null,order=null;
  if(b==='sensory')add('sens',0,tS/2,.5);
  else{
    add('sens',0,tS);
    if(b==='up')add('up',tS+K.syn,tS+K.syn+tUp/2,.5);else{add('up',tS+K.syn,news);brain=news}
    let m0;
    if(b!=='relay'){add('relay',tS,tS+2*K.syn);m0=order=tS+2*K.syn;how='reflex'}
    else{add('think',news,news+K.think);add('down',news+K.think,news+K.think+tDown);order=news+K.think;m0=order+tDown+K.syn;how='brain'}
    if(b==='motor'){add('motor',m0,m0+tM/2,.5);how=null}
    else{add('motor',m0,m0+tM);add('muscle',m0+tM,m0+tM+K.syn+K.lag);move=m0+tM+K.syn+K.lag}
  }
  const hr=clamp(100+.9*p.symp-.5*p.para,40,200),pupil=clamp(4.5+.035*p.symp-.025*p.para,2,8),gut=clamp(50+.5*p.para-.5*p.symp,0,100);
  return{seg,tS,move,brain,how,order,block:b,reflex,news,chosen,end:Math.max(...seg.map(s=>s.to)),hr,pupil,gut}}
const ms=v=>Math.round(v)+' ms';
let look='body';
/* On the Automatic view the mug controls do nothing, so put them away and bring out the two sliders that do. */
const see=v=>{look=v;if(typeof document==='undefined')return;const a=v==='auto';
  for(const q of['[data-act=play]','.card>.ctl']){const e=document.querySelector(q);if(e)e.style.display=a?'none':''}
  const d=document.querySelector('[data-more]');if(a&&d&&!d.dataset.shown){d.dataset.shown=1;d.open=true}};

/* the part of a bent line up to fraction f; its last point is where the signal is */
const walk=(pts,f)=>{const d=[];let L=0;for(let i=1;i<pts.length;i++){d.push(Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));L+=d[i-1]}
  const out=[pts[0]];let w=f*L;for(let i=1;i<pts.length;i++){const q=d[i-1];if(w>=q){out.push(pts[i]);w-=q}else{const k=q?w/q:0;out.push([pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k]);break}}return out};
function cross(c,x,y,dx,dy){c.o(x,y,13,{f:'card',s:'ink',w:2.5});c.line([[x-6,y-6],[x+6,y+6]],{s:'ink',w:3.5});c.line([[x+6,y-6],[x-6,y+6]],{s:'ink',w:3.5});c.text('blocked',x+dx,y+dy,{size:14,b:1})}
function nerve(c,r,now,pts,k,col,dash,dx=0,dy=-28){
  const s=r.seg.find(x=>x.k===k);c.line(pts,{s:col,w:3,al:.5,dash});if(!s)return;
  const f=clamp((now-s.from)/(s.to-s.from))*s.f;
  if(f>0){const q=walk(pts,f);c.line(q,{s:col,w:6,dash});if(now>=s.from&&now<s.to){const e=q.at(-1);c.o(e[0],e[1],9,{f:'card',s:col,w:4})}}
  if(s.f<1){const e=walk(pts,s.f).at(-1);cross(c,e[0],e[1],dx,dy)}}

function body(c,r,p,u,t){
  see('body');const now=u*TMAX,mv=r.move!=null?ease(clamp((now-r.move)/45)):0,mix=(a,b)=>[a[0]+(b[0]-a[0])*mv,a[1]+(b[1]-a[1])*mv];
  const C=[112,172],Sh=[158,172],E=mix([292,246],[284,256]),Hd=mix([422,226],[372,150]),Bi=[Sh[0]+(E[0]-Sh[0])*.55,Sh[1]+(E[1]-Sh[1])*.55];
  // the mug on the table
  c.line([[384,266],[592,266]],{s:'soft',w:5});c.o(498,228,15,{s:'a',w:5});c.box(436,198,62,66,{f:'af',s:'a',w:3,r:9});c.text('hot',467,232,{halo:0,b:1,size:15});
  for(let i=0;i<3;i++){const x=450+i*17,pts=[];for(let j=0;j<=6;j++)pts.push([x+Math.sin(j*1.1+t*1.6+i*2)*4,190-j*7]);c.line(pts,{s:'a',w:2.5,al:.5,curve:true})}
  // the person
  c.line([[112,124],[112,150]],{s:'soft',w:26});c.box(62,140,100,170,{f:'card',s:'soft',w:3,r:40});c.line([[112,126],[112,148]],{s:'card',w:20});
  c.o(112,84,48,{f:'card',s:'soft',w:3});c.el(112,74,33,24,{f:'ef',s:'e',w:2.5});
  c.line([[112,98],[112,284]],{s:'cf',w:9});c.line([[112,98],[112,284]],{s:'c',w:2});
  c.line([Sh,E,Hd],{s:'soft',w:30});c.line([Sh,E,Hd],{s:'card',w:24});c.o(Hd[0],Hd[1],15,{f:'card',s:'soft',w:3});
  const mu=r.seg.find(s=>s.k==='muscle'),pull=mu?clamp((now-mu.from)/(mu.to-mu.from)):0;
  c.el(Bi[0]-10,Bi[1]-6,34,6+7*pull,{f:'bf',s:'b',w:2},Math.atan2(E[1]-Sh[1],E[0]-Sh[0]));
  // the nerves: in, up, down, out
  nerve(c,r,now,[[Hd[0]+6,Hd[1]-4],[E[0],E[1]-7],[Sh[0],Sh[1]-7],C],'sens','a',null,0,-28);
  nerve(c,r,now,[C,[112,100]],'up','e',null,62,0);
  nerve(c,r,now,[[121,100],[121,172]],'down','e',[3,5]);
  nerve(c,r,now,[C,[Sh[0],Sh[1]+7],[Bi[0],Bi[1]+7]],'motor','b',[8,5],20,30);
  if(r.block==='relay')cross(c,C[0],C[1],0,30);else c.o(C[0],C[1],6,{f:now>=r.tS&&r.block!=='sensory'?'c':'card',s:'c',w:2.5});
  c.text('brain',112,20,{size:14,b:1});c.text('spinal cord',112,326,{size:14,b:1});
  c.text(ms(now),588,22,{align:'right',b:1,size:20});
  if(r.brain!=null&&now>=r.brain)c.text('“hot!”',212,56,{b:1,size:18,c:'e'});else if(now>=r.end)c.text('feels nothing',232,56,{size:15,c:'soft'});
  if(mv>.5)c.text(r.how==='reflex'?'reflex pull':'chosen pull',Hd[0]+30,Hd[1]-34,{b:1,size:16,c:'b'});else if(r.move==null&&now>=r.end)c.text('hand stays',380,168,{size:15,c:'soft'});
  // solid = in, dashed = out
  let w=c.text('in: sensory',588,294,{align:'right',size:13,c:'a'});c.line([[560-w,294],[580-w,294]],{s:'a',w:4});
  w=c.text('out: motor',588,320,{align:'right',size:13,c:'b'});c.line([[560-w,320],[580-w,320]],{s:'b',w:4,dash:[6,4]});
}
function cord(c,r,p,u,t){
  see('cord');const now=u*TMAX;
  c.el(270,182,172,122,{f:'card',s:'soft',w:3});c.el(214,182,40,84,{f:'inkf'},.18);c.el(326,182,40,84,{f:'inkf'},-.18);c.box(214,166,112,32,{f:'inkf',r:6});
  c.text('back',270,44,{size:13,c:'soft'});c.text('front',270,322,{size:13,c:'soft'});
  c.line([[500,92],[500,98]],{s:'a',w:3});c.o(500,80,12,{f:'af',s:'a',w:2.5});c.o(328,240,13,{f:'bf',s:'b',w:2.5});
  nerve(c,r,now,[[598,96],[500,98],[414,118],[340,130]],'sens','a',null,0,34);
  nerve(c,r,now,[[332,128],[262,120],[170,62],[140,42]],'up','e',null,-64,6);c.arrow(170,62,136,39,{s:'e',w:3,al:.6});
  nerve(c,r,now,[[92,56],[170,204],[312,244]],'down','e',[3,5]);
  nerve(c,r,now,[[328,142],[328,224]],'relay','c');c.o(328,160,8,{f:'cf',s:'c',w:2.5});
  nerve(c,r,now,[[340,244],[420,262],[598,288]],'motor','b',[8,5],0,-30);
  if(r.block==='relay')cross(c,328,186,72,0);else c.text('relay',262,184,{size:13,c:'c',b:1,halo:'inkf'});
  c.text('brain',96,22,{size:14,b:1,c:'e'});c.text('from finger',500,50,{size:14,b:1,c:'a'});c.text('to muscle',500,318,{size:14,b:1,c:'b'});
  c.text(ms(now),12,322,{align:'left',b:1,size:18});
}
const HEART='M0 11 C-24 -6 -13 -25 0 -11 C13 -25 24 -6 0 11Z';
function auto(c,r,p,u,t){
  see('auto');const S=p.symp/100,Pa=p.para/100,ys=[100,188,276];
  c.text('Sympathetic',12,20,{align:'left',b:1,c:'a',size:16});c.text('Parasympathetic',588,20,{align:'right',b:1,c:'e',size:16});
  c.box(12,38,150,12,{f:'card',s:'a',w:2,r:6});c.box(12,38,150*S,12,{f:'a',r:6});c.box(438,38,150,12,{f:'card',s:'e',w:2,r:6});c.box(588-150*Pa,38,150*Pa,12,{f:'e',r:6});
  ys.forEach((y,i)=>{c.line([[40,52],[40,y],[222,y]],{s:'a',w:2+S*5,al:.35+S*.65});c.line([[560,52],[560,y],[378,y]],{s:'e',w:2+Pa*5,al:.35+Pa*.65,dash:[8,6]});
    c.o(222,y,13,{f:'card',s:'a',w:2.5});c.text(i<2?'+':'−',222,y,{halo:0,b:1,size:15,c:'a'});c.o(378,y,13,{f:'card',s:'e',w:2.5});c.text(i<2?'−':'+',378,y,{halo:0,b:1,size:15,c:'e'})});
  c.path(HEART,{x:300,y:100,k:1.6*(1+.1*Math.max(0,Math.sin(t*r.hr/60*6.283))**2),f:'af',s:'a',w:2});
  c.el(300,188,36,21,{f:'card',s:'soft',w:2.5});c.o(300,188,18,{f:'ef',s:'e',w:2});c.o(300,188,r.pupil*2,{f:'ink'});
  const g=r.gut/100,pts=[];for(let x=262;x<=338;x+=6)pts.push([x,274+Math.sin((x-262)/12+t*(.6+3*g))*(2+6*g)]);c.line(pts,{s:'c',w:12,curve:true});c.line(pts,{s:'cf',w:6,curve:true});
  c.text(Math.round(r.hr)+' beats a minute',300,136,{size:14,b:1});c.text('pupil '+r.pupil.toFixed(1)+' mm',300,224,{size:14,b:1});c.text('gut '+Math.round(r.gut)+'% busy',300,310,{size:14,b:1});
}

/* the second pane: a timeline of who is busy when, or three bars on the automatic view */
const ROW={sens:0,relay:1,up:2,think:2,down:2,motor:3,muscle:4},HUE={sens:'a',relay:'c',up:'e',think:'e',down:'e',motor:'b',muscle:'d'};
function timeline(c,r,p,u){
  const W=c.W,H=c.H,L=66,R=W-14,T=6,B=H-24,rh=(B-T)/5,bh=Math.min(18,rh-8),px=v=>L+v/TMAX*(R-L),now=u*TMAX,f=12.5;c.map={L,R};
  for(let v=0;v<=TMAX;v+=50){c.line([[px(v),T],[px(v),B]],{s:'line',w:1});v%100||c.text(v===TMAX?v+' ms':String(v),v===TMAX?R:px(v),B+12,{size:f,halo:0,c:'soft',align:v===TMAX?'right':'center'})}
  ['Sensory','Relay','Brain','Motor','Muscle'].forEach((n,i)=>c.text(n,L-8,T+i*rh+rh/2,{align:'right',size:f,halo:0}));
  const note=(i,x0,x1,str)=>{const y=T+i*rh+rh/2,w=str.length*6.9;x1+8+w<W-2?c.text(str,x1+8,y,{size:f,align:'left',b:1}):c.text(str,x0-8,y,{size:f,align:'right',b:1})};
  const last={},first={};
  for(const s of r.seg){const i=ROW[s.k],y=T+i*rh+rh/2-bh/2,x0=px(s.from),x1=Math.max(x0+3,px(s.to)),xn=Math.max(x0,Math.min(x1,px(now)));
    if(s.k==='think'){c.box(x0,y,x1-x0,bh,{s:'e',w:2,dash:[4,3],r:4,al:now>=s.from?1:.4})}
    else{c.box(x0,y,x1-x0,bh,{f:HUE[s.k],r:4,al:.28});if(now>s.from)c.box(x0,y,Math.max(3,xn-x0),bh,{f:HUE[s.k],r:4})}
    if(first[i]==null)first[i]=x0;last[i]=[x1,s]}
  for(const i in last){const[x1,s]=last[i];if(s.f<1){c.text('✕',x1+8,T+i*rh+rh/2,{size:14,b:1,halo:0});note(+i,first[i],x1+14,'blocked')}
    else if(+i===2)note(2,first[2],x1,s.k==='down'?'decides':'gets the news');else if(+i===4)note(4,first[4],x1,'hand moves')}
  if(r.block==='relay'){c.text('✕',px(r.tS)+8,T+rh*1.5,{size:14,b:1,halo:0});note(1,px(r.tS),px(r.tS)+14,'blocked')}
  c.line([[px(now),T],[px(now),B]],{s:'ink',w:1.5,dash:[4,4]});
}
function bars(c,r){
  const W=c.W,H=c.H,L=58,R=W-76,f=12.5,rh=(H-12)/3;c.map=null;
  [['Heart',r.hr,40,200,Math.round(r.hr)+' /min','a'],['Pupil',r.pupil,0,8,r.pupil.toFixed(1)+' mm','e'],['Gut',r.gut,0,100,Math.round(r.gut)+'% busy','c']].forEach(([n,v,a,b,str,col],i)=>{
    const y=6+i*rh+rh/2-9;c.text(n,L-8,y+9,{align:'right',size:f,halo:0});c.box(L,y,R-L,18,{f:'card',s:'line',w:1.5,r:6});c.box(L,y,Math.max(4,(v-a)/(b-a)*(R-L)),18,{f:col,r:6});
    c.text(str,R+6,y+9,{align:'left',size:f,halo:0,b:1});
    if(!i){const x=L+(100-a)/(b-a)*(R-L);c.line([[x,y-4],[x,y+22]],{s:'ink',w:1.5,dash:[3,3]});c.text('its own pace: 100',x,y+33,{size:f,halo:0,c:'soft'})}})}

const D=run({block:'none',speed:20,symp:10,para:75});
const S={id:'reflex',icon:'☕',title:'Reflex: quicker than thinking',line:'Touch a hot mug. Follow the signal, block one place and see what is lost.',concept:['nervous-system-map','neuron-signal'],
  ask:'Block one place. What is lost: the pull, the feeling, or both?',point:'A reflex runs from finger to cord to muscle without waiting for the brain. The brain hears about it on a side branch. The automatic system has two sides that pull opposite ways.',
  params:[{id:'block',label:'Block the signal at',options:[{v:'none',label:'Nowhere'},{v:'sensory',label:'Sensory nerve'},{v:'relay',label:'Relay in the cord'},{v:'motor',label:'Motor nerve'},{v:'up',label:'Path to the brain'}],start:'none'},
    {id:'speed',label:'Sensory fibre speed',min:10,max:30,step:1,start:20,unit:'m/s'},
    {id:'symp',label:'Sympathetic firing',min:0,max:100,step:5,start:10,unit:'%'},
    {id:'para',label:'Parasympathetic firing',min:0,max:100,step:5,start:75,unit:'%'}],
  time:{max:TMAX,unit:'ms',label:'Time since the touch',play:6,dp:0,button:'Touch the mug'},run,
  views:[{id:'body',icon:'🧍',label:'Body',draw:body},{id:'cord',icon:'🔬',label:'Cord',draw:cord},{id:'auto',icon:'⚖️',label:'Automatic',draw:auto}],
  graph(c,r,p,u){look==='auto'?bars(c,r):timeline(c,r,p,u)},graphAlt:'Timeline of the signal in each part; on the Automatic view, bars for heart, pupil and gut',
  chips(r){return look==='auto'?[['Heart',Math.round(r.hr)+' a minute'],['Pupil',r.pupil.toFixed(1)+' mm'],['Gut',Math.round(r.gut)+'% busy']]:[['Hand moves',r.move!=null?ms(r.move):'stays'],['Brain gets the news',r.brain!=null?ms(r.brain):'never']]},
  say(r,p,u){const now=u*TMAX;
    if(look==='auto'){
      if(p.symp<=10&&p.para<=20)return'Neither side is firing much. The heart runs close to its own pace, about 100 a minute.';
      if(p.symp>30&&p.para>=40)return'Both sides are firing and pull opposite ways. Each organ ends up in between.';
      if(p.symp>=p.para+20)return'The sympathetic side leads: faster heart, wider pupils, slower gut. The body is ready to move.';
      if(p.para>=p.symp+20&&r.hr<95)return'The parasympathetic side leads. It holds the heart below its own pace of 100 and keeps the gut working.';
      return'Neither side clearly leads. Slide one and watch all three organs answer.'}
    if(now<r.seg[0].to)return`The heat sensors fire. The signal runs up the sensory nerve at ${p.speed} m/s. Nothing has moved yet.`;
    if(r.block==='sensory')return'The signal stopped in the sensory nerve. No pull and no feeling: the finger stays on the mug.';
    if(now<r.end)return r.how==='brain'?'The short cut in the cord is blocked. The news goes up to the brain, which must decide and send its own order down.':r.block==='motor'?'The cord sends the order, but it stops in the motor nerve.':'The cord passes the order straight to the motor nerve. It does not wait for the brain.';
    if(r.block==='motor')return`The brain got the news at ${ms(r.brain)}, but no order can reach the muscle. The arm stays where it is.`;
    if(r.block==='up')return`The reflex still works: the hand moved at ${ms(r.move)}. But the news never reached the brain, so nothing was felt.`;
    if(r.block==='relay')return`No reflex. The brain got the news at ${ms(r.brain)}, decided, and sent its own order. The hand moved at ${ms(r.move)} instead of ${ms(r.reflex)}.`;
    return`The cord gave the order at ${ms(r.order)}, before the news reached the brain at ${ms(r.brain)}. The hand moved at ${ms(r.move)}.`},
  guess:{q:'Your finger touches a hot mug. What tells your arm to pull back?',choices:['The brain, once it feels the heat','The spinal cord, before the brain gets the news','The finger, straight to the muscle'],answer:1,from:{},to:{},at:0,view:'body',
    why:`The cord passes the signal to the motor nerve through one relay neuron. That order leaves at ${ms(D.order)}. The news only reaches the brain at ${ms(D.brain)}. A pull decided by the brain would come at about ${ms(D.chosen)}, twice as late.`},
  goals:[{goal:'Make the hand pull back while the brain never gets the news.',use:['block'],set:{},view:'body',concept:'nervous-system-map',
      check:(r,p)=>p.block==='up'?true:p.block==='none'?'nothing-blocked':p.block==='sensory'?'shared-start':p.block==='relay'?'wrong-branch':'way-out',
      hints:{'nothing-blocked':['Nothing is blocked, so the news still reaches the brain. Which path carries it there?','The signal splits inside the cord: one branch to the muscle, one branch up. Block only the branch that goes up.'],
        'shared-start':['Now nothing happens at all. Both routes begin with this one nerve.','Follow the signal into the cord, to where it splits. Block it after the split.'],
        'wrong-branch':['The hand still moved, but late, and the brain did get the news. You blocked the short cut, not the way up.','You want the opposite: keep the relay, and stop the branch that climbs to the brain.'],
        'way-out':['The brain got the news, but the arm cannot move. This nerve is the only way out to the muscle.','A reflex needs a way in, a relay and a way out. Which path is not part of that loop?']},
      win:'A reflex needs only the cord and the two nerves. The feeling travels on a separate branch, so one can work without the other.'},
    {goal:'Get the reflex to move the hand in under 85 ms.',use:['speed'],set:{},view:'body',concept:'neuron-signal',
      check:(r,p)=>Math.round(r.move)<85?true:p.speed<20?'slower':p.speed===20?'no-change':'not-enough',
      hints:{'no-change':[`It takes ${ms(D.move)} now. Look at the timeline: which bar is the longest?`,`The signal spends ${ms(D.tS)} in the sensory nerve. What would shorten that?`],
        'slower':['The hand now moves later. A slower fibre means a longer wait in the sensory nerve.','Thicker fibres with more myelin carry the signal faster. Which way is that on the slider?'],
        'not-enough':['Quicker, but not under 85 ms yet. The synapses, motor nerve and muscle take about 49 ms whatever you do.','That leaves about 35 ms for 0.9 m of sensory nerve. Keep going.']},
      win:'You changed the speed along the fibre. Thicker fibres with more myelin are faster. The synapses hardly count: half a millisecond each.'},
    {goal:'You ran for the bus. Now you sit down to eat. Get the heart below 70 and the gut above 70% busy.',use:['symp','para'],set:{symp:85,para:5},view:'auto',concept:'nervous-system-map',
      check:(r,p)=>Math.round(r.hr)<70&&Math.round(r.gut)>70?true:p.symp>30?(p.para>=40?'both-on':'still-alert'):p.para<40?'brake-missing':'nearly',
      hints:{'still-alert':['The body is still set for running: fast heart, gut on hold. Which side does that?','Turn the sympathetic side down first, and watch all three organs.'],
        'brake-missing':['The sympathetic side is low now, but the heart is still too fast. Left alone, it runs at about 100.','Calm is not just "sympathetic off". The parasympathetic side slows the heart and starts the gut.'],
        'both-on':['Both sides are firing, so each organ is pushed two ways at once.','Let one side go quiet. Which one fits sitting down to eat?'],
        'nearly':['Both sides are set the right way. Check both numbers: heart below 70, gut above 70%.','A little more parasympathetic, or a little less sympathetic.']},
      win:'Rest is an active state: the parasympathetic side brakes the heart and runs digestion. Two pedals, not an on-off switch.'}],
  real:{text:['Real values: thin myelinated pain fibres carry signals at 5 to 30 m/s, so the slider stops at 30. Motor fibres in the arm run at 50 to 60 m/s. A synapse adds about 0.5 ms. A heart left alone beats about 100 times a minute; at rest the parasympathetic side holds it lower. Pupils range from about 2 to 8 mm.',
      'Rounded or made up: the path lengths (0.9 m in, 0.45 m out, 0.3 m up), the 40 ms a muscle takes to start moving (measured: 30 to 100 ms) and the 80 ms for the brain to decide, picked so a chosen pull lands inside measured reaction times of 150 to 250 ms. The straight-line rules for heart, pupil and gut are for show.',
      'Left out: the news reaching the brain is not yet the feeling of pain, which takes longer to form. A second, slower set of bare fibres (about 1 m/s) brings the dull ache about a second later. A real pull uses many relay neurons, and it also relaxes the opposite muscle. In real life the relay cannot be blocked on its own.'],
    sources:[['OpenStax Anatomy and Physiology 2e: motor responses and reflexes','https://openstax.org/books/anatomy-and-physiology-2e/pages/14-3-motor-responses'],
      ['Purves, Neuroscience 2e: pain fibres and their speeds','https://www.ncbi.nlm.nih.gov/books/NBK10965/'],
      ['Purves, Neuroscience 2e: myelin and conduction speed','https://www.ncbi.nlm.nih.gov/books/NBK10921/'],
      ['OpenStax Anatomy and Physiology 2e: divisions of the autonomic nervous system','https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-divisions-of-the-autonomic-nervous-system'],
      ['OpenStax Anatomy and Physiology 2e: cardiac physiology','https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
