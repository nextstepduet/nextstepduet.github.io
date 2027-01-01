(()=>{
/* Voltage in one spot on an axon over 50 ms. A stimulus at 5 ms. Nothing happens below -55 mV; above it, every spike is the same size. */
const W=50,REST=-70,TH=-55,PEAK=40;
const shape=(d,p)=>{const kb=1+p.kout/60,na=1-p.nain/100;
  if(d<0)return 0;if(d<1)return (PEAK-REST)*na*d;
  if(d<1+1.6*kb)return (PEAK-REST)*na*(1-(d-1)/(1.6*kb))-(d-1)/(1.6*kb)*(10/kb);
  const e=(d-1-1.6*kb)/(4*kb);return e<1?-(10/kb)*(1-e):0};
function run(p){
  const fires=p.stim>=45&&p.nain<70,hz=fires?Math.min(140,8+(p.stim-45)*2.3)/(1+p.kout/70):0,gap=hz?1000/hz:1e9,spikes=[];
  if(fires)for(let k=0;k<12;k++){const t=5+k*gap;if(t>W)break;spikes.push(t)}
  const v=t=>{let x=REST+(fires?0:(p.stim>=20&&t>5?Math.min(14,(p.stim-20)*.32)*Math.exp(-(t-5)/2.5):0));
    for(const s of spikes)x+=shape(t-s,p);return x};
  const line=[];for(let t=0;t<=W;t+=.2)line.push([t,v(t)]);
  const peak=Math.max(...line.map(q=>q[1]));
  return{v,line,spikes,hz,fires,peak,gates:p.nain,sub:p.stim>=20&&p.stim<45}}
const ph=(r,u)=>{const t=u*W,v=r.v(t),near=r.spikes.filter(s=>t>=s-.1&&t<s+6).map(s=>t-s)[0];
  return{t,v,d:near,open:near!=null?(near<1.2?'na':near<3?'k':'pump'):'rest'}};
function axon(c,r,p,u,t){
  const s=ph(r,u),y=150;
  c.el(70,y,46,54,{f:'df',s:'d',w:3});c.text('cell body',70,y+74,{size:14});
  for(let i=0;i<5;i++)c.line([[46,y],[16,y-46+i*23]],{s:'d',w:4});
  c.line([[114,y-13],[520,y-13]],{s:'d',w:3});c.line([[114,y+13],[520,y+13]],{s:'d',w:3});
  for(let i=0;i<5;i++)c.box(130+i*78,y-20,62,40,{f:'cf',s:'c',w:2.5,r:18});
  c.text('fatty wrap (myelin)',310,y-44,{size:14,c:'c'});
  c.line([[520,y],[560,y-40]],{s:'d',w:4});c.line([[520,y],[560,y+40]],{s:'d',w:4});c.text('to the next cell',540,y+70,{size:14});
  for(const sp of r.spikes){const k=(s.t-sp)/7;if(k>0&&k<1.1){const x=118+k*400;c.o(x,y,19,{f:'af',s:'a',w:3});c.text('+',x,y,{halo:0,b:1})}}
  c.box(16,246,568,44,{f:'softf',s:'line',r:12});
  c.text(r.fires?`${Math.round(r.hz)} impulses each second`:r.sub?'a small bump, but no impulse':'nothing is firing',300,268,{b:1,size:19,halo:0});
  const arr=c.clamp(p.stim/100);c.arrow(30,y,30+arr*60,y,{s:'e',w:4+arr*7});c.text('stimulus',30,y-34,{align:'left',c:'e',b:1});
  c.text('Every impulse is the same size. A stronger poke makes more of them, not bigger ones.',300,314,{size:14,c:'soft'});
}
function gates(c,r,p,u,t){
  const s=ph(r,u),y=170,na=s.open==='na',k=s.open==='k';
  c.box(0,y-26,600,52,{f:'af',al:.4,r:0});
  for(let x=10;x<600;x+=20){c.o(x,y-20,7,{f:'af',s:'a',w:1.5});c.o(x,y+20,7,{f:'af',s:'a',w:1.5})}
  const gate=(x,open,col,lab,n)=>{const g=open?16:3;c.box(x-28,y-30,20,60,{f:col+'f',s:col,w:3,r:6});c.box(x+8,y-30,20,60,{f:col+'f',s:col,w:3,r:6});
    c.x.save();c.x.translate(x,y);c.x.rotate(open?0:.0);c.x.restore();
    c.text(lab,x,y+58,{size:14,c:col,b:1});c.text(open?'open':'shut',x,y-50,{size:14,b:1});
    if(open)for(let i=0;i<n;i++){const z=(t*1.3+i/n)%1,yy=col==='e'?-44+z*88:44-z*88;c.o(x+(c.rnd(i)-.5)*18,y+yy,7,{f:col});}};
  const blocked=Math.round(p.nain/100*4);
  for(let i=0;i<4;i++){const x=90+i*72,off=i<blocked;c.at(0,0,1,0,()=>gate(x,na&&!off,'e','Na⁺',3));if(off){c.line([[x-30,y-34],[x+30,y+34]],{s:'soft',w:5});c.text('blocked',x,y+84,{size:13,c:'soft',b:1})}}
  const kb=Math.round(p.kout/100*3);
  for(let i=0;i<3;i++){const x=400+i*72,off=i<kb;gate(x,k&&!off,'c','K⁺',3);if(off)c.line([[x-30,y-34],[x+30,y+34]],{s:'soft',w:5})}
  c.text('OUTSIDE: lots of Na⁺',10,18,{align:'left',b:1});c.text('INSIDE: lots of K⁺',10,330,{align:'left',b:1});
  c.text(na?'Na⁺ rushes in: the inside swings positive':k?'K⁺ leaves: the inside falls back':'resting: both kinds of gate are shut',300,y+116,{b:1,size:17});
}
function pump(c,r,p,u,t){
  const s=ph(r,u),y=160,k=(t*.5)%1,out=s.open!=='na';
  c.box(0,y-24,600,48,{f:'af',al:.4,r:0});for(let x=10;x<600;x+=20){c.o(x,y-18,7,{f:'af',s:'a',w:1.5});c.o(x,y+18,7,{f:'af',s:'a',w:1.5})}
  c.box(252,y-44,96,88,{f:'bf',s:'b',w:4,r:18});c.text('pump',300,y,{halo:0,b:1});
  c.text('It uses ATP all the time, even when nothing is firing.',300,y+92,{size:15,c:'soft'});
  for(let i=0;i<3;i++){const z=(k+i/3)%1;c.o(300+(c.rnd(i)-.5)*40,y+40-z*110,8,{f:'e'});c.text('Na⁺',300+(c.rnd(i)-.5)*40,y+40-z*110,{size:11,halo:0,c:'bg'})}
  for(let i=0;i<2;i++){const z=(k+i/2)%1;c.o(300+(c.rnd(i+9)-.5)*40,y-40+z*110,8,{f:'c'});c.text('K⁺',300+(c.rnd(i+9)-.5)*40,y-40+z*110,{size:11,halo:0,c:'bg'})}
  c.text('3 Na⁺ out',180,y-66,{c:'e',b:1});c.text('2 K⁺ in',420,y+66,{c:'c',b:1});
  const atp=(t*.9)%1;c.o(300,y+78-atp*18,10,{f:'d',al:1-atp});c.text('ATP',300,y+96,{size:13,c:'d',b:1});
  c.text('This is what keeps Na⁺ outside and K⁺ inside, ready for the next impulse.',300,312,{size:15});
}
const S={id:'impulse',icon:'⚡',title:'The nerve impulse',line:'Poke a nerve. Find the level where it fires, and see why a bigger poke is not a bigger impulse.',concept:['neuron-signal','membrane'],
  ask:'How hard do you have to poke before it fires?',point:'Below the threshold nothing happens; above it, every impulse is the same size. A stronger stimulus just makes more of them.',
  params:[{id:'stim',label:'How hard you poke',min:0,max:100,step:5,start:30,fmt:v=>v+' %'},{id:'nain',label:'Na⁺ gates blocked',min:0,max:100,step:25,start:0,unit:'%'},{id:'kout',label:'K⁺ gates blocked',min:0,max:100,step:25,start:0,unit:'%'}],
  time:{max:W,unit:'ms',label:'Time',play:8,rest:0,dp:1,button:'Poke it'},run,
  views:[{id:'axon',icon:'🧍',label:'Whole cell',draw:axon},{id:'gates',icon:'🚪',label:'Gates',draw:gates},{id:'pump',icon:'🔬',label:'Pump',draw:pump}],
  graph(c,r,p,u){c.chart({x:{min:0,max:W,label:'Milliseconds',ticks:[0,10,20,30,40,50]},y:{min:-90,max:50,ticks:[-90,-70,-55,0,40],label:'Voltage inside (mV)'},
    bands:[{from:-55,to:-54,color:'cf'}],lines:[{pts:[[0,TH],[W,TH]],color:'c',dash:[5,5],w:2,name:'Threshold −55'},{pts:r.line,color:'a',name:'Inside the cell'}],cursor:u*W})},
  graphAlt:'Voltage inside the nerve cell over 50 milliseconds',
  chips(r,p,u){const s=ph(r,u);return[['Voltage now',s.v.toFixed(0)+' mV'],['Highest',r.peak.toFixed(0)+' mV'],['Impulses',r.fires?Math.round(r.hz)+' a second':'none']]},
  say(r,p,u){const s=ph(r,u);
    if(p.nain>=70)return'Most Na⁺ gates are blocked, so the inside cannot swing positive. This is how a local anaesthetic works.';
    if(!r.fires)return r.sub?'The poke moved the voltage a little, but not up to −55 mV, so nothing fires.':'Too small to do anything. The inside stays near −70 mV.';
    if(p.kout>=50)return'With K⁺ gates blocked the fall back is slow, so each impulse drags on and fewer fit in a second.';
    return s.open==='na'?'Na⁺ gates are open and Na⁺ pours in. The inside shoots up to about +40 mV.':s.open==='k'?'Na⁺ gates shut and K⁺ leaves, so the inside falls back past its resting level.':`Resting. At this stimulus it fires ${Math.round(r.hz)} times a second, and every impulse is the same size.`},
  guess:{q:'You poke a nerve twice as hard. What does one impulse look like?',choices:['Twice as tall','Exactly the same height','Half as tall'],answer:1,from:{stim:50},to:{stim:100},view:'axon',at:0,why:'Once the voltage passes −55 mV the gates open all the way, every time. A harder poke cannot make a taller impulse, only more of them.'},
  goals:[{goal:'Find the smallest poke that makes it fire at all.',use:['stim'],set:{stim:0},view:'axon',concept:'neuron-signal',check:(r,p)=>r.fires&&p.stim<=45?true:r.fires?'too-strong':'too-weak',
      hints:{'too-weak':['Still nothing. Look at the dashed line on the graph: the voltage has to reach it.','Go up in steps and watch how close the bump gets to −55 mV.'],'too-strong':['It fires, but you have gone past the smallest poke. Come down in small steps.','Step down until the firing just stops, then go back one step.']},win:'At 45% the voltage just reaches −55 mV. Below that, nothing. This is the threshold.'},
    {goal:'Fire at more than 60 impulses a second, with no gates blocked.',use:['stim','nain'],set:{stim:50},view:'axon',concept:'neuron-signal',check:(r,p)=>p.nain>0?'gates-blocked':r.hz>60?true:'too-weak',
      hints:{'too-weak':['It is firing, but not often enough. What does a harder poke change?','The height stays the same, so look at the number instead. Push the poke higher.'],'gates-blocked':['Blocked gates make firing harder, not easier. Set them back to 0.','Put Na⁺ gates blocked back to 0 and use the poke.']},win:'The strength of a stimulus is carried by how often it fires, not by how big each impulse is.'},
    {goal:'A dentist numbs your gum. Stop a full-strength poke from firing at all.',use:['nain','stim'],set:{stim:100},view:'gates',concept:'membrane',check:(r,p)=>p.stim<80?'turned-poke-down':!r.fires?true:'not-enough-block',
      hints:{'not-enough-block':['Still firing. Which gate lets the inside swing positive?','Block more of the Na⁺ gates and watch the graph flatten.'],'turned-poke-down':['Turning the poke down is not what an anaesthetic does. Put it back to 100.','The pain is still there; the drug stops the message. Work on the gates.']},win:'Local anaesthetics block Na⁺ gates, so the impulse never starts and the message never arrives.'}],
  real:{text:['Real values: resting about −70 mV, threshold about −55 mV, the top of the impulse about +40 mV, and one impulse takes a few milliseconds. Nerve cells fire up to a few hundred times a second. The pump moves 3 Na⁺ out for every 2 K⁺ in, using ATP.','For show: the shape of the curve here is drawn, not calculated from the real gate equations, and the numbers of impulses are rounded. Blocking K⁺ gates is shown simply as a slower fall.'],
    sources:[['OpenStax Biology 2e: how neurons communicate','https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate'],['NCBI Bookshelf, Neuroscience: the action potential','https://www.ncbi.nlm.nih.gov/books/NBK11084/'],['MedlinePlus: local anesthesia','https://medlineplus.gov/ency/article/007395.htm']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
