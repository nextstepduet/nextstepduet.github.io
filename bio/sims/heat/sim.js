(()=>{
/* Two hours in the chosen weather, starting from a comfortable room.

   HUMAN: the two-node model of Gagge, Stolwijk and Nishi (1971; Gagge, Fobelets and Berglund 1986), the one behind the
   ASHRAE comfort standard. The body is a core and a thin skin shell; every number is per m2 of skin.
     core:  stored = made - breathing loss - flow to skin          skin:  stored = flow from core - dry loss - evaporation
     flow to skin  = (5.28 + 1.163 x skin blood flow) x (core - skin)     W/m2, blood flow in L/(m2 h)
     blood flow    = (6.3 + 120 x warm core signal) / (1 + 0.5 x cold skin signal), kept between 0.5 and 90
     sweat         = 170 x warm body signal x exp(warm skin signal / 10.7) g/(m2 h), at most 500; 0.68 W h/g when it evaporates
     shivering     = 19.4 x cold skin signal x cold core signal W/m2
     signals are distances from 36.8 (core), 33.7 (skin) and 36.49 (whole body) in degrees C
     dry loss      = (skin - air) / (clothing + air layer);  air layer uses hc = 8.3 v^0.6 (at least 3.1) and hr = 4.7 W/(m2 K)
     most sweat that can evaporate = (vapour pressure at the skin - in the air) / resistance, Lewis ratio 16.5 K/kPa
     breathing     = 0.0173 M (5.87 - Pa) + 0.0014 M (34 - Ta)
   Air is one of four kinds: humidity 30% or 85%, wind 0 or 25 km/h.
   Constants as in ASHRAE Handbook of Fundamentals (Thermal Comfort) and the open code pythermalcomfort `two_nodes_gagge`.
   Fixed here: 70 kg, 1.8 m2, 3490 J/(kg K), shorts and T-shirt = 0.4 clo, heat made 58 / 175 / 350 W/m2 (1, 3 and 6 met,
   Compendium of Physical Activities). Added by us: shivering stops rising at 200 W/m2, about 4.5 x resting heat in all
   (Eyolfson et al. 2001 measured a peak near 5 x), and walking or running adds its own air speed (1.3 or 3 m/s).
   The run stops at a core of 42 C: past that a real person has collapsed.  Saturation vapour pressure: Tetens formula, kPa.

   LIZARD and FISH: no heat of their own worth counting, so the body moves toward its surroundings (Newton's law of
   cooling). The lizard shuttles: into the sun when under about 35 C, into the shade when over. The sun's 12 C, the time
   constants (8 and 4 minutes) and the preferred 35 C and 24 C are round numbers for show. Working speed is 100% at the preferred
   temperature, falls with Q10 = 2.3 below it and as a parabola to 0 at the danger line above it (the usual shape of a
   thermal performance curve).
   Nothing here is random: the same settings always give the same two hours. */
const A=1.8,MASS=70,CP=3490,CLO=.4,RCL=.155*CLO,FCL=1+.3*CLO,LR=16.5,ICL=.45,SHIVMAX=200,N=120,HOT=42;
const psat=T=>.6108*Math.exp(17.27*T/(T+237.3));
const MET={rest:58,walk:175,run:350},OWN={rest:0,walk:1.3,run:3};
const AIR={dry:[30,0],humid:[85,0],wind:[30,25],both:[85,25]},AIRSAY={dry:'dry, still air',humid:'humid, still air',wind:'dry wind',both:'humid wind'}; // humidity %, wind km/h
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function human(p){
  const Ta=p.T,[rh,wind]=AIR[p.air],v=Math.max(.1,wind/3.6+OWN[p.move]),hc=Math.max(3.1,8.3*v**.6),Pa=rh/100*psat(Ta),M=MET[p.move];
  const Rdry=RCL+1/(FCL*(hc+4.7)),Rev=RCL/(LR*ICL)+1/(FCL*LR*hc),dt=5,per=60/dt,rows=[];let Tc=36.8,Ts=33.7;
  for(let i=0;i<=N*per;i++){
    const warmS=Math.max(0,Ts-33.7),coldS=Math.max(0,33.7-Ts),warmC=Math.max(0,Tc-36.8),coldC=Math.max(0,36.8-Tc);
    const bf=cl((6.3+120*warmC)/(1+.5*coldS),.5,90),al=.0418+.745/(bf+.585),warmB=Math.max(0,al*Ts+(1-al)*Tc-36.49);
    const sw=Math.min(500,170*warmB*Math.exp(warmS/10.7)),shiv=Math.min(SHIVMAX,19.4*coldS*coldC),Mt=M+shiv;
    const Emax=Math.max(0,(psat(Ts)-Pa)/Rev),want=.68*sw,wet=Emax>0?.06+.94*want/Emax:1,E=Math.min(1,wet)*Emax;
    const dry=(Ts-Ta)/Rdry,res=.0173*Mt*(5.87-Pa)+.0014*Mt*(34-Ta),flow=(5.28+1.163*bf)*(Tc-Ts);
    if(i%per===0)rows.push({min:i/per,core:cl(Tc,25,HOT),skin:Ts,bf,sw:sw*A/1000,drip:want>Emax?(want-Emax)/.68*A/1000:0,shiv:shiv*A,made:Mt*A,evap:E*A,dry:dry*A,net:(Mt-res-dry-E)*A,out:Ta});
    if(Tc>=HOT)continue; // collapsed: hold the last state
    Tc+=dt*(Mt-res-flow)*A/(MASS*(1-al)*CP);Ts+=dt*(flow-dry-E)*A/(MASS*al*CP)}
  return rows}
const KIND={lizard:{pref:35,lo:33,hi:37,max:42,tau:8},fish:{pref:24,lo:20,hi:28,max:34,tau:4}};
const perf=(T,K)=>T<=K.pref?2.3**((T-K.pref)/10):Math.max(0,1-((T-K.pref)/(K.max-K.pref))**2);
function ecto(p){
  const fish=p.who==='fish',K=KIND[p.who],v=fish?0:AIR[p.air][1]/3.6,out=fish?cl(p.T,0,45):p.T,sunAdd=fish?0:12/(1+.25*v),own=p.move==='run'?(fish?.5:1):p.move==='walk'?.3:0;
  const tau=K.tau/(1+.3*Math.sqrt(v)),rows=[];let Tb=25,sun=false;
  for(let i=0;i<=N*4;i++){
    if(!fish){if(Tb<K.pref-.7)sun=true;if(Tb>K.pref+.7)sun=false}
    if(i%4===0)rows.push({min:i/4,core:Tb,sun,out,rate:perf(Tb,K),own});
    Tb+=(out+own+(sun?sunAdd:0)-Tb)*(1-Math.exp(-.25/tau))}
  return rows}
function run(p){
  const man=p.who==='human',rows=man?human(p):ecto(p),c=rows.map(r=>r.core);
  return{man,who:p.who,K:KIND[p.who],rows,pts:rows.map(r=>[r.min,r.core]),end:rows[N],max:Math.max(...c),min:Math.min(...c),late:c.slice(-20).reduce((a,b)=>a+b)/20}}
const at=(r,u)=>r.rows[Math.round(cl(u)*N)];
const vessel=s=>s.bf>12?'wide':s.bf<4?'narrow':'normal';
const deg=v=>v.toFixed(1)+' °C',hdeg=v=>v>=HOT?'over 42 °C':deg(v);
const drift=(r,u)=>{const i=Math.round(cl(u)*N),a=Math.max(0,i-5);return i?(r.rows[i].core-r.rows[a].core)/(i-a):0}; // degrees a minute, lately
const mood=(r,s)=>s.core>r.K.max?'in danger':s.core>r.K.hi+.05?'too warm':s.rate<.25?'barely moves':s.rate<.6?'slow':'lively';

/* ---------- pictures ---------- */
function thermo(c,x,val,lo,hi,b0,b1,name,band='normal'){
  const y=v=>250-cl((v-lo)/(hi-lo))*196;
  c.box(x-10,50,20,204,{f:'card',s:'soft',w:2.5,r:10});c.box(x-8,y(b1),16,y(b0)-y(b1),{f:'df',s:'d',w:1.5,r:2});
  c.box(x-4,y(val),8,262-y(val),{f:'a',r:4});c.o(x,264,13,{f:'a',s:'soft',w:2.5});
  c.text(name,x,28,{b:1,size:15});c.text(b0>36&&b1<38&&val>=HOT?'over 42°':val.toFixed(1)+'°',x,298,{b:1,size:17});
  if(!c.small)c.text(band,x-16,(y(b0)+y(b1))/2,{size:12,align:'right',c:'d'})}
function weather(c,p,t,fish){
  c.box(0,0,600,340,{f:p.T<15?'ef':p.T>28?'cf':'softf',al:.45,r:0});
  const[rh,wind]=AIR[p.air];
  if(!fish&&wind)for(let i=0;i<7;i++){const x=(t*160+c.rnd(i)*700)%700-60,y=40+c.rnd(i+30)*230;c.line([[x,y],[x+46,y]],{s:'soft',w:2.5,al:.55})}
  if(!fish&&rh>60)for(let i=0;i<26;i++){const[a,b]=c.wob(i,t,5);c.o(20+c.rnd(i+7)*560+a,36+c.rnd(i+70)*240+b,3,{f:'e',al:.35})}
  c.text(`${fish?'water':'outside'} ${fish?cl(p.T,0,45):p.T} °C`,14,22,{align:'left',b:1});
  if(!fish)c.text(AIRSAY[p.air],14,c.small?50:44,{align:'left',size:14,c:'soft'})}
function person(c,s,p,t){
  const x=300+(s.shiv>5?Math.sin(t*46)*1.6:0),y=286,sw=p.move==='run'?Math.sin(t*9):p.move==='walk'?Math.sin(t*5)*.55:0,tone=s.bf>12?['a','af']:s.bf<4?['soft','softf']:['c','cf'];
  const limb=(a,b,d,e,w)=>{c.line([[a,b],[d,e]],{s:tone[0],w:w+5});c.line([[a,b],[d,e]],{s:tone[1],w})};
  limb(x-11,y-96,x-11-sw*36,y-9,15);limb(x+11,y-96,x+11+sw*36,y-9,15);limb(x-29,y-166,x-42+sw*28,y-104,12);limb(x+29,y-166,x+42-sw*28,y-104,12);
  c.box(x-31,y-184,62,100,{f:'ef',s:'e',w:3,r:22});c.o(x,y-213,27,{f:tone[1],s:tone[0],w:4});
  c.o(x-9,y-217,2.6,{f:'ink'});c.o(x+9,y-217,2.6,{f:'ink'});c.line(s.core>38.5||s.shiv>5?[[x-8,y-201],[x+8,y-201]]:[[x-8,y-203],[x,y-199],[x+8,y-203]],{s:'ink',w:2.5,curve:true});
  c.text(s.core>=HOT?'>42°':s.core.toFixed(1)+'°',x,y-138,{b:1,halo:0,size:17});
  if(s.shiv>5)for(const d of[-1,1])for(const q of[0,1])c.line([0,1,2,3,4].map(i=>[x+d*(50+q*13+(i%2)*7),y-190+i*11+q*34]),{s:'b',w:3});
  const n=Math.min(9,Math.round(s.sw*10));for(let i=0;i<n;i++){const a=-.25-c.rnd(i+3)*2.64;c.el(x+Math.cos(a)*20,y-213+Math.sin(a)*20,3.2,4.6,{f:'e'})}
  if(s.sw>.05){const ev=s.evap<15?0:cl(Math.round(s.evap/70),1,7);for(let i=0;i<ev;i++){const k=(t*.45+c.rnd(i+60))%1,wx=x-54+i*18,wy=y-244-k*44;c.line([[wx,wy+16],[wx+5,wy+8],[wx-3,wy]],{s:'e',w:2.5,curve:true,al:.9-k*.8})}}
  if(s.drip>.05){const m=cl(Math.round(s.drip*8),1,6);c.el(x,y+6,58,7,{f:'ef',s:'e',w:2});for(let i=0;i<m;i++){const k=(t*.9+c.rnd(i+80))%1;c.el(x+(i%2?1:-1)*(40+c.rnd(i+9)*18),y-110+k*108,3.4,5,{f:'e'})}}
  return x}
function body(c,r,p,u,t){
  const s=at(r,u),fish=p.who==='fish';weather(c,p,t,fish);
  if(r.man){
    c.box(0,290,600,50,{f:'softf',r:0});const x=person(c,s,p,t),d=s.dry,len=cl(Math.abs(d)/5,0,78),w=cl(Math.abs(d)/40,3,11),q=(t*22)%12;
    if(Math.abs(d)>12){for(const k of[-1,1]){const a=x+k*(64+q*(d>0?1:-1)*.5),b=a+k*len+k*22;d>0?c.arrow(a,148,b,148,{s:'c',w}):c.arrow(b,148,a,148,{s:'c',w})}
      c.text(`${d>0?'to':'from'} the air ${Math.round(Math.abs(d)/10)*10} W`,150,112,{c:'c',b:1,size:15})}
    thermo(c,546,s.core,34,42,36.5,37.5,'core');
    const say=[s.shiv>5?'shivering':null,s.drip>.05?'sweat drips':s.sw>.05?'sweat evaporates':null,vessel(s)==='normal'?null:`${vessel(s)} skin vessels`].filter(Boolean);
    c.text(say.length?say.slice(0,c.small?2:3).join(' · '):'nothing extra needed',300,318,{b:1,size:16,halo:'softf'})}
  else if(fish){
    c.box(0,64,600,276,{f:'ef',r:0});const pts=[];for(let i=0;i<=20;i++)pts.push([i*30,64+Math.sin(i*1.1+t*1.5)*4]);c.line(pts,{s:'e',w:3,curve:true});
    if(p.T<=0){c.box(40,52,520,16,{f:'card',s:'e',w:2,r:6});c.text('ice',300,40,{size:14,c:'e',b:1})}
    for(const[a,b]of[[60,1],[96,-1],[452,1],[486,-1]])c.line([[a,340],[a+b*10+Math.sin(t+a)*5,290],[a-b*6+Math.sin(t*1.3+a)*7,244]],{s:'d',w:6,curve:true});
    const k=cl(s.rate,0,1.3),x=290+Math.sin(t*1.1*k+.6)*70*k,y=182+Math.sin(t*.7*k)*10*k,wag=Math.sin(t*7*k)*9*k;
    c.line([[x+54,y],[x+92,y-24+wag],[x+84,y],[x+92,y+24+wag]],{f:'cf',s:'c',w:3,close:true});c.el(x,y,62,30,{f:'cf',s:'c',w:3});c.line([[x-4,y-28],[x+14,y-44],[x+26,y-26]],{f:'cf',s:'c',w:3,close:true});
    c.o(x-38,y-7,5,{f:'card',s:'ink',w:2});c.o(x-39,y-7,2,{f:'ink'});c.line([[x-22,y-16],[x-16,y],[x-22,y+16]],{s:'c',w:2.5,curve:true});
    for(let i=0;i<Math.round(4*k);i++){const z=(t*.3+c.rnd(i))%1;c.o(x-70-c.rnd(i+5)*30,y-10-z*100,3+c.rnd(i+2)*3,{s:'e',w:2,al:1-z})}
    c.text(`body ${deg(s.core)}`,x,y+52,{b:1,halo:'ef'});thermo(c,546,s.core,0,45,r.K.lo,r.K.hi,'body','likes');
    c.text(mood(r,s)==='in danger'?'too hot: in danger':`${Math.abs(s.core-s.out)<1?'same as the water':s.core>s.out?'cooling to the water':'warming to the water'} · ${mood(r,s)}`,300,318,{b:1,size:16,halo:'ef'})}
  else{
    c.box(0,262,600,78,{f:'softf',r:0});c.o(268,62,30,{f:'cf',s:'c',w:4});for(let i=0;i<10;i++){const a=i*.628+t*.1;c.line([[268+Math.cos(a)*39,62+Math.sin(a)*39],[268+Math.cos(a)*50,62+Math.sin(a)*50]],{s:'c',w:3.5})}
    c.text('sun',268,62,{halo:0,b:1,size:15});for(const a of[150,205,260])c.line([[252,98],[a,240]],{s:'c',w:2,dash:[3,9],al:.8});
    c.el(205,262,96,17,{f:'inkf',s:'soft',w:2.5});c.path('M0 112 L0 30 Q0 0 30 0 L150 0 Q182 0 182 30 L182 112 L150 112 L150 44 Q150 34 140 34 L0 34Z',{x:330,y:150,f:'inkf',s:'soft',w:2.5});
    c.box(334,188,142,74,{f:'soft',al:.28,r:4});c.text('shade',421,168,{halo:0,b:1,size:15});
    const x=s.sun?205:404,y=s.sun?236:248,k=cl(s.rate,0,1.2),w=Math.sin(t*5*k)*5*k;
    c.line([[x+34,y],[x+64,y+7+w],[x+92,y-1-w]],{s:'d',w:8,curve:true});for(const a of[-20,22])c.line([[x+a,y+6],[x+a-7,y+16],[x+a-15,y+16]],{s:'d',w:5});
    c.el(x,y,40,12,{f:'df',s:'d',w:3});c.el(x-46,y-3,15,9,{f:'df',s:'d',w:3});c.o(x-51,y-6,2.2,{f:'ink'});
    c.text(`body ${deg(s.core)}`,x,y-36,{b:1});thermo(c,546,s.core,0,45,r.K.lo,r.K.hi,'body','likes');
    c.text(mood(r,s)==='in danger'?'too hot, even in the shade':`${s.sun?'basking in the sun':'cooling in the shade'} · ${mood(r,s)}`,300,318,{b:1,size:16,halo:'softf'})}
}
function skin(c,r,p,u,t){
  const s=at(r,u),fish=p.who==='fish';
  if(!r.man){
    const gap=s.out+s.own+(s.sun?12/(1+.25*AIR[p.air][1]/3.6):0)-s.core,q=(t*20)%12;
    c.box(0,0,600,150,{f:fish?'ef':'softf',al:.7,r:0});c.box(0,150,600,190,{f:'df',al:.5,r:0});for(let x=18;x<600;x+=36)c.el(x,150,21,10,{f:'df',s:'d',w:3});
    c.text(fish?`water ${s.out} °C`:`air ${s.out} °C${s.sun?' + sun':''}`,300,36,{b:1});c.text(`body ${deg(s.core)}`,300,306,{b:1});
    if(Math.abs(gap)>.6)for(const x of[120,480])gap>0?c.arrow(x,70+q*.5,x,200+q*.5,{s:'c',w:cl(Math.abs(gap)*.8,4,11)}):c.arrow(x,200-q*.5,x,70-q*.5,{s:'c',w:cl(Math.abs(gap)*.8,4,11)});
    c.text(Math.abs(gap)>.6?(gap>0?'heat comes in':'heat goes out'):'same as outside: no flow',300,84,{c:'c',b:1,size:15});
    c.para(fish?'Blood meets the water in the gills and takes its temperature.':'No sweat glands. No shivering. The heat comes from outside.',300,232,{size:15,wide:330});return}
  const V=vessel(s),w=4+17*Math.sqrt(s.bf/90),cold=cl((33.7-s.skin)/5),on=s.sw>.05,q=(t*20)%12,d=s.dry;
  c.box(0,0,600,120,{f:p.T<15?'ef':p.T>28?'cf':'softf',al:.45,r:0});c.box(0,120,600,24,{f:'cf',s:'c',w:2,r:0});c.box(0,144,600,118,{f:'softf',r:0});c.box(0,262,600,78,{f:'af',s:'a',w:2,r:0});
  for(let x=14;x<600;x+=22){const j=s.shiv>5?Math.sin(t*46+x)*3:0;c.line([[x+j,274],[x+j,330]],{s:'a',w:2,al:.45})}
  const pts=[[150,262],[158,204],[200,168],[270,160],[340,168],[382,204],[390,262]];c.line(pts,{s:'a',w,curve:true});
  for(let i=0;i<7;i++){const k=((t*(.05+s.bf/300)+i/7)%1)*6,j=Math.min(5,Math.floor(k)),f=k-j;c.o(c.lerp(pts[j][0],pts[j+1][0],f),c.lerp(pts[j][1],pts[j+1][1],f),Math.max(1.6,w/5),{f:'card',al:.85})}
  c.text('skin blood vessel',270,204,{size:14});c.text(V,270,228,{b:1,c:'a'});
  c.line([[62,214],[70,120],[c.lerp(128,80,cold),c.lerp(96,34,cold)]],{s:'ink',w:3.5});c.o(62,216,7,{f:'ink'});c.text(cold>.5?'hair up':'hair flat',70,244,{size:14});
  c.o(492,196,15,{s:'e',w:4,f:'ef'});c.o(492,196,6,{s:'e',w:3});c.line([[492,181],[500,164],[486,144],[492,120]],{s:'e',w:on?5:3,curve:true});c.text(s.drip>.05?'sweat: dripping':on?'sweat: on':'sweat: off',492,236,{size:14,b:on,c:'e'});
  if(on){for(let i=0;i<Math.min(7,2+Math.round(s.sw*6));i++)c.el(446+i*15,114,6,4,{f:'e'});
    const ev=s.evap<15?0:cl(Math.round(s.evap/70),1,6);for(let i=0;i<ev;i++){const k=(t*.45+c.rnd(i+60))%1,wx=450+i*17,wy=92-k*46;c.line([[wx,wy+16],[wx+5,wy+8],[wx-3,wy]],{s:'e',w:2.5,curve:true,al:.9-k*.8})}}
  if(Math.abs(d)>12){const len=cl(Math.abs(d)/5,18,62),aw=cl(Math.abs(d)/40,3,11);for(const x of[210,330])d>0?c.arrow(x,112-q*.4,x,112-len-q*.4,{s:'c',w:aw}):c.arrow(x,112-len+q*.4,x,112+q*.4,{s:'c',w:aw})}
  c.text(`air ${p.T} °C`,270,22,{b:1});c.text(s.shiv>5?'muscle: shivering':p.move==='rest'?'muscle: resting':'muscle: working',300,304,{b:1,halo:'af'});
}
function loop(c,r,p,u,t){
  const s=at(r,u),B=(x,y,a,b,col,on)=>{c.box(x-126,y-34,252,68,{f:col+'f',s:col,w:on?6:2.5,r:14});c.text(a,x,y-12,{halo:0,b:1,size:15});c.text(b,x,y+13,{halo:0,size:14})},ring=(col)=>{c.arrow(270,64,330,64,{s:col,w:5});c.arrow(460,102,460,162,{s:col,w:5});c.arrow(330,200,270,200,{s:col,w:5});c.arrow(140,162,140,102,{s:col,w:5})};
  if(p.who==='fish'){B(140,110,'water',deg(s.out),'e');B(460,110,'body',deg(s.core),'c');c.arrow(270,110,330,110,{s:'e',w:5});
    c.text('no control loop here',300,200,{b:1,size:18});c.para('The body follows the water. It cannot hold its own temperature.',300,272,{size:15});return}
  if(!r.man){const low=s.core<r.K.pref;B(140,64,'skin sensors',low?'too cool':'too warm','e');B(460,64,'brain','picks a spot','b');B(460,200,'behaviour',s.sun?'into the sun':'into the shade','c',1);B(140,200,'body',deg(s.core),'a');ring('soft');
    c.text('feedback by moving',300,132,{b:1,size:16});c.para(s.core>r.K.max?'Shade is the only tool, and it is not enough.':s.core<r.K.lo-1&&s.sun?'Sun is the only heat source, and today it is not enough.':s.core>r.K.hi+.05?'The shade is as warm as the air. It cannot get cooler.':'Almost no heat of its own: it moves between sun and shade.',300,284,{size:15});return}
  const V=vessel(s),hot=s.sw>.05||V==='wide',coldR=s.shiv>5||V==='narrow',dev=s.core-36.8,calm=Math.abs(s.net)<25;
  B(140,64,'sensors','skin and brain','e');B(460,64,'hypothalamus','compares with 37 °C','b');
  B(460,200,hot?(s.sw>.05?'sweat on':'vessels wide'):coldR?(s.shiv>5?'shivering':'vessels narrow'):'responses',hot?(s.sw>.05?`vessels ${V}`:'no sweat yet'):coldR?(s.shiv>5?'vessels narrow':'no shivering yet'):'nothing extra','c',hot||coldR);
  B(140,200,'core',hdeg(s.core),'a');ring('soft');c.text('negative feedback',300,132,{b:1,size:16});
  c.para(s.core>40?'The responses cannot keep up. The loop is losing.':hot?(s.drip>.05?'Sweat is on, but it drips. Little heat leaves.':calm?'The responses carry the extra heat out as fast as it builds.':'Heat is building. The responses carry some of it out.'):coldR?'Heat is escaping. The responses slow the loss'+(s.shiv>5?' and make more.':'.'):calm?'In balance. Heat made equals heat lost.':'The weather has changed. The sensors are about to notice.',300,284,{size:15});
  if(Math.abs(dev)>.15&&!c.small)c.text(dev>2?'far too high':dev>1?'high':dev>0?'a little high':'a little low',140,256,{size:13,c:'soft'});
}
const MOVE={rest:'at rest',walk:'walking',run:'running'};
const S={id:'heat',icon:'🌡️',title:'Staying warm, staying cool',line:'Put a person, a lizard or a fish in cold or heat. See who holds steady, and how.',concept:['thermoregulation','homeostasis'],
  ask:'Change the weather. What does the body do about it?',point:'The hypothalamus compares body temperature with about 37 °C. Too warm: wide skin vessels and sweat. Too cool: narrow vessels and shivering. Each response undoes the change. A lizard gets the same job done by moving.',
  params:[{id:'T',label:'Outside temperature',min:-10,max:45,step:1,start:25,unit:'°C'},
    {id:'who',label:'Who',options:[{v:'human',label:'Human'},{v:'lizard',label:'Lizard'},{v:'fish',label:'Fish'}],start:'human'},
    {id:'move',label:'Exercise',options:[{v:'rest',label:'Rest'},{v:'walk',label:'Walk'},{v:'run',label:'Run'}],start:'rest'},
    {id:'air',label:'Air',options:[{v:'dry',label:'Dry, still'},{v:'humid',label:'Humid, still'},{v:'wind',label:'Dry, windy'},{v:'both',label:'Humid, windy'}],start:'dry'}],
  time:{max:N,label:'Time',play:6,fmt:v=>Math.round(v)+' min',button:'Run two hours'},run,
  views:[{id:'body',icon:'🧍',label:'Body',draw:body},{id:'skin',icon:'🔬',label:'Skin',draw:skin},{id:'loop',icon:'🔁',label:'The loop',draw:loop}],
  graph(c,r,p,u){const x={min:0,max:N,label:'Minutes',ticks:[0,30,60,90,120]};
    if(r.man)c.chart({x,y:{min:34,max:42,ticks:[35,37,39,41],label:'Core (°C)'},bands:[{from:36.5,to:37.5},{from:35.4,to:36.4,color:'none',label:'normal ↑'},{from:40,to:42,color:'af'},{from:41.1,to:42,color:'none',label:'heat stroke'}],lines:[{pts:r.pts,color:'a',name:'Core temperature'}],cursor:u*N});
    else c.chart({x,y:{min:r.end.out<0?-15:0,max:45,ticks:r.end.out<0?[-15,0,15,30,45]:[0,15,30,45],label:'Body (°C)'},bands:[{from:r.K.lo,to:r.K.hi},{from:r.K.hi+1,to:r.K.hi+7,color:'none',label:'likes ↓'}],lines:[{pts:[[0,r.end.out],[N,r.end.out]],color:'e',dash:[5,5],w:2.5,name:r.who==='fish'?'Water':'Air'},{pts:r.pts,color:'a',name:'Body temperature'}],cursor:u*N})},
  graphAlt:'Core or body temperature over two hours',
  chips(r,p,u){const s=at(r,u);
    if(!r.man)return[['Body',deg(s.core)],[r.who==='fish'?'Water':'Air',s.out+' °C'],['Working speed',s.core>r.K.max?'failing':Math.round(s.rate*100)+'%'],...(r.who==='lizard'?[['Spot',s.sun?'sun':'shade']]:[])];
    return[['Core',hdeg(s.core)],['Skin',hdeg(s.skin)],['Heat made',Math.round(s.made)+' W',s.shiv>5?`shivering adds ${Math.round(s.shiv)}`:''],['Sweat',s.sw.toFixed(1)+' L/h',s.drip>.05?'dripping':s.sw>.05?'evaporating':'']]},
  say(r,p,u){const s=at(r,u);
    const v=drift(r,u),moving=Math.abs(v)>.04;
    if(r.who==='fish')return s.core>r.K.max?'The water is hotter than this fish can take. It has no way to cool itself.':Math.abs(s.core-s.out)>=1?`The fish is ${s.core>s.out?'cooling':'warming'} toward its water, ${s.out} °C. Nothing in its body fights the change.`:`The fish is as warm as its water, ${deg(s.core)}. ${s.core>r.K.hi+.05?'That is warmer than it likes, and it cannot cool itself.':`It works at ${Math.round(s.rate*100)}% of its best speed.`} Only the water matters here, not wind or humid air.`;
    if(!r.man){
      if(s.core>r.K.max)return'Even the shade is too hot. A lizard cannot sweat, so it is in danger.';
      if(s.core>r.K.hi+.05)return`The shade is as warm as the air, so the body is at ${deg(s.core)}, above what it likes. It cannot sweat, so it has no other way to cool.`;
      if(s.core<r.K.lo&&s.sun)return moving||u===0?(r.late<s.core?'It basks, but the cold air takes heat faster than the sun gives it.':'It is basking and warming up.'):s.core<0?'Below freezing, even in the sun. Real lizards spend such cold hidden in the ground.':`It basks, but the sun only lifts it to ${deg(s.core)}. Cool muscles are slow muscles.`;
      if(s.out+s.own>34.3)return`The air alone keeps it at ${deg(s.core)}, so it stays out of the sun. Much hotter and the shade would not help.`;
      return'The lizard makes almost no heat. It holds about 35 °C by moving between sun and shade. That is feedback too, done by behaviour.'}
    const V=vessel(s);
    if(s.core>40)return'The core is past 40 °C. This is heat stroke range, an emergency. Heat builds up faster than the body can lose it.';
    if(s.drip>.05)return`Sweat is on, ${s.sw.toFixed(1)} L/h, but ${s.drip>s.sw/2?'most':'part'} of it drips off. Only sweat that evaporates takes heat away, and this air takes up too little.${v>.004?' The core climbs.':''}`;
    if(s.sw>.05)return`${s.core>38?`The core is up to ${deg(s.core)}`:'Skin and core are a little warm'}, so the hypothalamus widens skin vessels and turns on sweat. Evaporation carries off ${Math.round(s.evap/10)*10} W.`;
    if(s.shiv>5)return`Skin vessels are narrow, so the skin cools to ${deg(s.skin)} and leaks less heat. Shivering muscles add ${Math.round(s.shiv)} W. The core is at ${deg(s.core)}.`;
    if(V==='narrow'&&s.net<-25)return'Skin vessels narrow to slow the loss, but heat still leaves faster than it is made. If the core starts to drop, shivering comes next.';
    if(V==='narrow')return`Cool air. Skin vessels narrow and keep warm blood deep in the body. That is enough for now: no shivering${p.move==='rest'?'':', because '+MOVE[p.move]+' muscles already make heat'}.`;
    if(V==='wide')return'Warm blood is sent to the skin, and the extra heat leaves without much sweat.';
    return Math.abs(s.net)<25?`Heat made equals heat lost. The core sits at ${deg(s.core)} and nothing extra is needed.`:s.net<0?'Heat is leaving faster than it is made. The skin cools first, and its sensors report it.':'Heat is made faster than it leaves, so the body is warming up.'},
  guess:{q:'A person in shorts and a T-shirt steps from a warm room into 0 °C air and stands still. What is the core temperature two hours later?',choices:['About 37 °C, almost the same','About 30 °C','Close to 0 °C, like the air'],answer:0,from:{T:25},to:{T:0},view:'body',
    why:'The skin cooled a lot, but the core hardly moved. Sensors reported the drop. The hypothalamus narrowed the skin vessels and started shivering, and that nearly made up for the loss. A response that undoes the change is negative feedback.'},
  goals:[{goal:'This runner is soaked in sweat and the core keeps climbing. Keep the run going. Change the air so the core stays under 39 °C.',use:['air','move'],set:{T:30,move:'run',air:'humid'},view:'body',concept:'thermoregulation',
      check:(r,p)=>p.move!=='run'?'slowed-down':r.max<39?true:p.air==='both'?'wind-only':'no-change',
      hints:{'no-change':['Look at the sweat: it drips to the ground. What has to happen to sweat before it cools the skin?','Sweat cools only when it evaporates. What kind of air takes up water fast?'],
        'slowed-down':['Slowing down makes less heat, and in real life that is wise. But here the run goes on. What is stopping the sweat from working?','Put the run back. The trouble is not the heat made. It is the heat that cannot leave.'],
        'wind-only':['Wind helps a little, but the sweat still drips. This air is nearly full of water. What does sweat need?','Moving wet air is still wet air. Change how much water is in it.']},
      win:'Same run, and less sweat than before. In dry air nearly all of it evaporates, and each gram takes heat with it. That is why humid heat is so dangerous.'},
    {goal:'Make this person shiver hard: 60 W or more of extra heat. Then read the core.',use:['T','air'],set:{},view:'skin',concept:'homeostasis',
      check:r=>Math.round(r.end.shiv)>=60?true:r.end.sw>.05||r.end.bf>12?'warmer':r.end.shiv>5?'mild-shiver':'vessels-only',
      hints:{'warmer':['The skin vessels are wide and heat is being sent out. Shivering makes heat. When would the body want more?','Shivering answers a cold skin and a core that starts to drop. Which way is that?'],
        'vessels-only':['No shivering yet. Narrow skin vessels are the first answer, and they cost nothing. What if that is not enough?','Wind in mild air only cools the skin a little. The air itself has to be colder.'],
        'mild-shiver':['It has started: look at the muscle. The colder the skin, the harder the shiver. Go further.','Colder air, or wind as well. Watch "shivering adds" in the heat chip.']},
      win:'Hard shivering, and the core is still close to 37 °C. Shivering is not the system failing. It is the system working.'},
    {goal:'This lizard is stuck near 12 °C and barely moves. Get its body into the range it likes, 33 to 37 °C.',use:['T','move'],set:{who:'lizard',T:0},view:'body',concept:'thermoregulation',
      check:(r,p)=>r.late>37.05?'too-hot':r.late>=32.95?true:p.move!=='rest'&&p.T<=4?'muscle-heat':'still-cold',
      hints:{'muscle-heat':['Running warms you because your cells burn fuel fast. A lizard makes far too little heat for that. Where does its heat come from?','Look at the Skin view: the heat comes in from outside. Change the outside.'],
        'still-cold':['It stays in the sun all the time and is still too cool. Sun adds about 12 °C here. What else can change?','Body is about air plus 12 °C in full sun. What air gets it to 33 °C?'],
        'too-hot':['Now the shade itself is too hot. It cannot sweat, so shade is its only tool. Come back down.','Find air where it can choose: sun when cool, shade when warm.']},
      win:'Given warm enough air, it stays in its range just by choosing sun or shade. Cold-blooded does not mean cold.'}],
  real:{text:['Real: the human is the two-node model used for comfort standards (Gagge and others), with its published numbers for skin blood flow, sweat and shivering, for a 70 kg adult in shorts and a T-shirt. Rest, walk and run are 1, 3 and 6 times resting heat. Core near 37 °C, heat stroke from about 40 °C and sweat up to about 1 L/h match medical sources.',
      'Not real enough: the model keeps the core safe in cold too easily. It has no wet clothes, tiredness, or fingers and toes, so real people get into trouble in cold and wind much sooner. In great heat a real person collapses; this picture simply stops at 42 °C. Do not use it to plan a trip.',
      'For show: the lizard and fish. Body temperature follows the surroundings, as it should, but the 12 °C from the sun, the speed of warming, the preferred 35 °C and 24 °C and the danger lines are round numbers. So is the working speed: 100% at the preferred temperature, less on both sides. Some fast fish, such as tuna, keep their swimming muscles warmer than the water; this fish does not.'],
    sources:[['pythermalcomfort: the two-node model (open code and papers)','https://pythermalcomfort.readthedocs.io/en/latest/_modules/pythermalcomfort/models/two_nodes_gagge.html'],['OpenStax Anatomy and Physiology 2e: energy and heat balance','https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance'],['OpenStax Biology 2e: homeostasis and thermoregulation','https://openstax.org/books/biology-2e/pages/33-3-homeostasis'],['CDC: heat stress and heat-related illness','https://www.cdc.gov/niosh/heat-stress/about/illnesses.html']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
