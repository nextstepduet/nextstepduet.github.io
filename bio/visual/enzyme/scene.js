/* Enzyme: a real human enzyme (glucokinase) and one sugar. You are the sugar. */
(()=>{
const N=26,home=[],R=VIS.rnd(11);for(let i=0;i<N;i++){const a=R()*6.28,r=26+R()*62;home.push([Math.cos(a)*r*1.25,(R()-.5)*92,Math.sin(a)*r-24,R()*360,R()*360,R()*6])}
/* one sugar turned over: x runs 0..1. Returns the pose of every part. */
const turn=x=>{const s=VIS.sm,shut=s(.18,.42,x)*(1-s(.66,.86,x)),hop=s(.46,.56,x),out=s(.80,1,x),inn=1-s(0,.2,x);return{shape:3*shut,hop,sug:[inn*26+out*30,inn*46+out*58,inn*26+out*34],atp:[inn*-20-out*30,inn*50+out*52,inn*34+out*30],glow:Math.max(0,1-Math.abs(x-.52)/.09)}};
const JUMP=[.26,4.8,-2.7],HOP=[-.4,-.94,.33];
VIS.start({id:'enzyme',title:'Enzymes',icon:'🧩',open:'The hug that runs your body',concept:['enzymes','enzyme-control','metabolism'],
  alt:'A human enzyme, drawn from its real shape. A sugar enters its pocket, the enzyme closes, and one phosphate moves from ATP to the sugar.',
  cam:{t:[0,-6,0],d:190,yaw:0,pitch:4,up:.065},env:{fog:[1.1,2.1],aoR:.03,wide:.2},
  set:{gk:{fade:1,shape:0,p:[0,0,0]},sugar:{p:[0,0,0]},adp:{p:[0,0,0],fade:0},phos:{p:[0,0,0],fade:0},crowdS:{fade:1},crowdA:{fade:1}},
  build(S){S.add('gk',{mol:'gk'});S.add('sugar',{mol:'glucose'});S.add('adp',{mol:'adp'});S.add('phos',{mol:'phos'});S.add('crowdS',{mol:'glucose'});S.add('crowdA',{mol:'adp'});S.add('crowdP',{mol:'phos'})},
  beats:[
    {name:'Alone',d:9,move:1,say:'Sugar and ATP bump all day. Almost nothing happens.',cam:{d:78,t:[34,10,24],yaw:-8},set:{gk:{p:[0,-150,-60],fade:0},sugar:{p:[34,10,24]}},tags:[{text:'sugar',at:[37,13,24]}]},
    {name:'The enzyme',d:9,move:6,say:'Now add an enzyme. It has a pocket.',cam:{d:185,t:[0,2,0],yaw:-16,pitch:8},set:{gk:{p:[0,0,0],fade:1},sugar:{p:[9,31,26]}},tags:[{text:'pocket',at:[0,4,4],from:.72}]},
    {name:'You are the sugar',d:3,move:1.5,say:'You are the sugar. Get in.',cam:{d:182,t:[4,12,0],yaw:-8,pitch:4},hold:true,be:{actor:'sugar',goal:[0,0,0],hint:matchMedia('(pointer:coarse)').matches?'Drag yourself in':'Drag, or use arrow keys'},tags:[{text:'you',actor:'sugar',at:[4,3,0],from:0,side:'big'}]},
    {name:'The hug',d:9,move:6,say:'It closes around you. A real enzyme changes shape.',cam:{d:160,t:[0,0,0],yaw:22,pitch:10},set:{gk:{shape:3},sugar:{p:[0,0,0]},adp:{fade:1}}},
    {name:'The swap',d:10,move:3,say:'ATP hands you one phosphate. That is the whole trick.',cam:{d:44,t:[0,-1,2],yaw:38,pitch:14},set:{gk:{hole:15,back:3,shape:3}},tags:[{text:'phosphate',actor:'phos',at:JUMP,from:.3,side:'up'}]},
    {name:'Real speed',d:14,move:2.5,say:'You leave, changed. The enzyme does not.',cam:{d:200,t:[2,8,0],yaw:-10,pitch:6},set:{gk:{hole:0}},dial:{key:'speed',label:'Speed',min:0,max:1,value:0,left:'🐢',right:'⚡',show:v=>{const n=60**v*.5*2**v;return(n<10?n.toFixed(1):Math.round(n))+' / s'}}},
    {name:'Too hot',d:11,move:2,say:'What if it gets too hot?',cam:{d:215,t:[0,0,0],yaw:-14,pitch:6},set:{sugar:{p:[0,0,0]}},dial:{key:'heat',label:'Temperature',min:37,max:60,value:37,right:'🔥',show:v=>Math.round(v)+' °C'},env:{fog:[1.2,2.4]}}
  ],
  prep(v){v.many=(n,rows,s=1)=>{v.st[n].many=rows.map(q=>VIS.M.trs(q.slice(0,3),q.slice(3,6),s));}},
  frame(v){
    const s=v.st,t=v.time,i=v.i,A=[],B=[];home.forEach((h,k)=>{const w=[h[0]+Math.sin(t*.7+k)*4,h[1]+Math.sin(t*.55+k*2.1)*5,h[2]+Math.cos(t*.6+k*1.7)*4,h[3]+t*22,h[4]+t*15,0];(k%2?A:B).push(w)});
    v.many('crowdS',A);v.many('crowdA',B);s.crowdS.tint=[.97,.88,.72,.5];s.crowdP={fade:s.crowdA.fade};v.many('crowdP',B);
    s.gk.jit=i<6?.35:.35;s.sugar.rad=1;
    if(i<2){s.sugar.r=[t*30,t*22,0]}else if(i===2){s.sugar.glow=.35+.3*Math.sin(t*4);s.sugar.rad=1.12}if(i===2)s.sugar.r=[Math.sin(t)*20,Math.sin(t*.7)*25,0];
    if(i<3){s.adp.fade=0;s.phos.fade=0}
    if(i===3){const q=VIS.ease(VIS.clamp(v.x/.45));s.adp.p=[-34*(1-q),52*(1-q),40*(1-q)];s.adp.fade=1;s.phos={...s.phos,p:s.adp.p,fade:1};s.gk.shape=3*VIS.sm(.25,.72,v.x)}
    if(i===4){const q=VIS.sm(.5,.62,v.x);s.adp.fade=s.phos.fade=1;s.phos.p=HOP.map(x=>x*q);s.phos.glow=Math.max(0,1-Math.abs(v.x-.56)/.2)*.8;s.phos.rad=1+s.phos.glow*.18}
    if(i>=5){let x=v.x;if(i===5){let sp=v.dial.speed??0;if(sp===0&&!v.calm)sp=VIS.sm(.4,.75,v.x);v.show(sp);const rate=.16+sp*sp*5.2;v.ph=(v.ph??.62)+v.dt*rate*(v.calm?0:1);x=v.ph%1}else x=0;const q=turn(x);s.gk.shape=q.shape;s.sugar.p=q.sug;s.adp.p=q.atp;s.adp.fade=1;s.phos.fade=1;s.phos.p=q.hop>.5?q.sug:q.atp;s.phos.glow=q.glow*.7;s.gk.glow=q.glow*.12;if(i===5){const sp=(v.dial.speed??0)||(v.calm?0:VIS.sm(.4,.75,v.x));v.sum=(v.sum||0)+v.dt*60**sp*.5*2**sp;v.tag(Math.floor(v.sum).toLocaleString('en')+(Math.floor(v.sum)===1?' sugar':' sugars')+(sp>.5?' (picture slowed)':''),[46,30,0])}}
    if(i!==6)v.bad=0;if(i===6){let H=v.dial.heat??37;if(!v.touched&&H===37&&!v.calm)H=lerpHeat(v.x);else v.touched=1;v.show(H);if(v.calm&&H===37)H=52;/* wild type melts near 41-42 C and does not fold back */const f0=VIS.sm(39.5,45.5,H);v.bad=Math.max(v.bad||0,f0);const f=v.calm?f0:v.bad;s.gk.shape=f*4;s.gk.jit=.35+(H-37)*.05;s.gk.tint=[1,.45,.3,f*.28];s.sugar.p=[24+f*16,44,24];s.adp.fade=s.phos.fade=0;if(f>.8)v.tag(H<39.5?'cool again, still broken':'no pocket',[0,8,8]);
      if(f>0){s.gk.shape=f<.0?0:f*4}}
  },
  win:{beat:5,dial:{speed:1}},
  guess:{question:'One enzyme has changed 1,000 sugars. How much of the enzyme is used up?',choices:['All of it','About half','None'],answer:'None',hint:'Think back. What did the enzyme look like after the sugar left?',why:'It opens again, ready for the next one. That is why a tiny amount is enough.'},
  ask:'I just watched an enzyme (glucokinase) close around glucose and move one phosphate from ATP to it. Ask me two short questions, one at a time, to check that I understand induced fit and why heat stops an enzyme. Give hints, not answers.'});
const lerpHeat=x=>37+VIS.sm(.2,.8,x)*17;
})();
