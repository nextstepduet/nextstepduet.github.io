(()=>{
/* Photosynthesis of one leaf. Rates are in umol CO2 per m2 of leaf per second.
   Steady state, C3: Farquhar, von Caemmerer & Berry 1980. Net = min(rubisco-limited, light-limited) - respiration.
     rubisco-limited  Ac = Vcmax (Ci - G*) / (Ci + Kc (1 + O/Ko))
     light-limited    Aj = J/4 (Ci - G*) / (Ci + 2 G*),  0.7 J^2 - (a I + Jmax) J + a I Jmax = 0
     Kc, Ko, G* and their change with temperature: Bernacchi et al. 2001 (value = exp(c - Ha/RT)).
     Vcmax 90 and Jmax 180 at 25 C are typical of a crop leaf (Wullschleger 1993); both fall off in heat with the
     peaked curve of Medlyn et al. 2002 (Hd 200 kJ/mol). a = 0.306 electrons per photon that lands on the leaf.
     Ci is 0.7 of the CO2 in the air for C3 and 0.4 for C4 (Wong, Cowan & Farquhar 1979).
   C4: von Caemmerer 2000, short form. The pump (PEP carboxylase, Vpmax 120, Kp 80) keeps rubisco full of CO2, so there is
     no loss to oxygen, but each CO2 costs 5 electrons' worth instead of 4 (Aj = 0.2 J). Rubisco 30: a C4 leaf carries less.
   CAM: for show. By day the pores are shut and the leaf spends the acid it stored at night, capped at 6.
   Water: pores that let CO2 in let water out. E/A = 1.6 x dryness of the air / (Ca - Ci), from Fick's law; air at 50% humidity.
   After the light goes off: a small pool model (for show, shaped by Calvin's 1950s experiments: PGA rises, RuBP falls).
     RuBP + CO2 -> 2 PGA (needs no ATP);  PGA -> triose (1 ATP + 1 NADPH);  2 triose -> RuBP + 1 C of sugar (1 ATP)
     Its two speeds are Ac and Aj, each divided by (Ci - G*)/(Ci + 2 G*): the work done on every RuBP, oxygen mistakes included.
     So the slower one is the same as in the leaf model, and with no CO2 the ATP and RuBP pile up instead of running out.
   Bubbles follow net oxygen: the leaf breathes some of it in first.
   Nothing here is random, so every run is the same. */
const Rg=8.314e-3,K25=298.15,TMAX=40,OFF=10,VREF=60;
const abs=(c,Ha,T)=>Math.exp(c-Ha/(Rg*(T+273.15)));
const arr=(Ha,T)=>Math.exp(Ha*(T-25)/(K25*Rg*(T+273.15)));
const peak=(Ha,dS,T)=>{const f=k=>1+Math.exp((dS*k-200)/(Rg*k));return arr(Ha,T)*f(K25)/f(T+273.15)};
const Jof=(I2,Jm)=>{const b=I2+Jm;return(b-Math.sqrt(Math.max(0,b*b-2.8*I2*Jm)))/1.4};
const es=T=>.6108*Math.exp(17.27*T/(T+237.3)); // kPa, Tetens
/* how well each colour drives a thin water plant, white = 1. Made-up round numbers with the real order: see "What is real here?" */
const HUE={white:1,red:1.1,blue:.9,green:.5},HUECOL={white:'c',red:'a',blue:'e',green:'d'};
function leaf(kind,I,Ca,T,hue){
  const I2=I*.306*HUE[hue],Rd=arr(46.39,T);
  if(kind==='c3'){const Ci=.7*Ca,Kc=abs(38.05,79.43,T),Ko=abs(20.30,36.38,T),G=abs(19.02,37.83,T),Vc=90*peak(65.33,.635,T),J=Jof(I2,180*peak(50,.64,T));
    const Ac=Vc*(Ci-G)/(Ci+Kc*(1+210/Ko)),Aj=J/4*(Ci-G)/(Ci+2*G),g=Ci>G?Math.min(Ac,Aj):Math.max(Ac,Aj);
    return{Ac,Aj,gross:g,A:g-Rd,Rd,lim:Ci>G&&Aj<=Ac?'light':'rubisco',vs:J/4,vd:Vc*(Ci+2*G)/(Ci+Kc*(1+210/Ko)),water:1.6/(.3*Ca*1e-6)*es(T)*.5/101.3}}
  if(kind==='c4'){const Cm=.4*Ca,Vp=120*arr(51,T)*Cm/(Cm+80),Vc=30*peak(65.33,.64,T),Aj=.2*Jof(I2,250*peak(50,.64,T)),Ac=Math.min(Vp,Vc),g=Math.min(Ac,Aj);
    return{Ac,Aj,gross:g,A:g-Rd,Rd,lim:Aj<=Ac?'light':Vp<Vc?'pump':'rubisco',water:1.6/(.6*Ca*1e-6)*es(T)*.5/101.3}}
  const Cm=.5*Ca,store=6*Cm/(Cm+80),Aj=.2*Jof(I2,100*peak(50,.63,T)),g=Math.min(store,Aj);
  return{Ac:store,Aj,gross:g,A:g-.5*Rd,Rd:.5*Rd,lim:Aj<=store?'light':'store',water:1.6/(.5*Ca*1e-6)*es(Math.max(0,T-10))*.2/101.3}; // pores open in a cooler, damper night
}
/* the pools after the switch. E = ATP and NADPH (0..1), R = RuBP, P = PGA, G = triose; R + P/2 + G/2 = 1 */
function pools(a,l){
  let E=.5,R=.3,P=.7,G=.7;const out={E:[],R:[],P:[],sug:[],o2:[]},dt=.02;
  // both capacities in the same units (0.1 pool a second at VREF), so the slower one sets the pace, as in the steady model
  const step=L=>{const vc=.1*a*R/(R+.08),vr=.5*P*E,vg=.5*G*E,o=.5*L*(1-E)/(1.1-E);
    R+=dt*(vg/2-vc);P+=dt*(2*vc-vr);G+=dt*(vr-vg);E=Math.min(1,Math.max(0,E+dt*.9*(o-2*vr-vg/2)));R=Math.max(0,R);return[vg/2,o]};
  for(let i=0;i<15000;i++)step(l);
  for(let i=0;i<=TMAX/dt;i++){const lit=i*dt<OFF,[s,o]=step(lit?l:0);if(i%5===0){out.E.push(E);out.R.push(R);out.P.push(P/2);out.sug.push(s);out.o2.push(o)}}
  const s0=out.sug[0],o0=out.o2[0];out.sug=out.sug.map(v=>s0>1e-6?v/s0:0);out.o2=out.o2.map(v=>o0>1e-6?v/o0:0);return out;
}
function run(p){
  const I=p.light*20,f=k=>leaf(k,I,p.co2,p.T,p.hue),c3=f('c3'),c4=f('c4'),cam=f('cam');
  const curve=[],temp={c3:[],c4:[],cam:[]};
  for(let x=0;x<=100;x+=2)curve.push([x,leaf('c3',x*20,p.co2,p.T,p.hue).A]);
  for(let T=0;T<=50;T++)for(const k in temp)temp[k].push([T,Math.max(0,leaf(k,I,p.co2,T,p.hue).A)]);
  return{c3,c4,cam,curve,temp,tr:pools(c3.vd/VREF,c3.vs/VREF),A:c3.A};
}
const at=(r,u)=>{const tt=u*TMAX,i=Math.min(400,Math.round(tt*10)),q=r.tr,dark=tt>=OFF,sug=q.sug[i],o2=q.o2[i],g=Math.max(0,r.c3.gross);
  return{tt,dark,E:q.E[i],R:q.R[i],P:q.P[i],sug,o2,net:r.c3.gross*sug-r.c3.Rd,bub:Math.round(3*Math.max(0,g*o2-r.c3.Rd))}};
const n0=v=>v<.5?'0':v.toFixed(0),wat=w=>w<20?Math.max(1,Math.round(w)):Math.round(w/10)*10;
let cur='plant';

function rays(c,x1,y1,x2,y2,lx,ly,p,s,n){
  if(s.dark||!p.light){c.text('lamp off',lx,ly,{size:14,c:'soft'});return}
  const k=HUECOL[p.hue],al=.25+.75*p.light/100;
  for(let i=0;i<n;i++){const o=(i-(n-1)/2)*17;c.arrow(x1+o*.3,y1,x2+o,y2,{s:k,w:2+p.light/34,al})}
  c.text(p.hue+' light',lx,ly,{size:14,c:k,b:1});
}
function plant(c,r,p,u,t){
  cur='plant';const s=at(r,u);
  // lamp
  c.path('M-34 0 Q-30 -34 0 -34 Q30 -34 34 0Z',{x:74,y:84,rot:-.6,f:'inkf',s:'soft',w:3});
  rays(c,98,102,214,160,80,26,p,s,4);
  // beaker and water
  c.box(206,52,250,268,{f:'card',s:'soft',w:3,r:18});c.box(210,86,242,230,{f:'ef',r:14,al:.55});
  for(let i=0;i<Math.round(p.co2/40);i++){const[a,b]=c.wob(i,t,3);c.o(222+c.rnd(i)*218+a,100+c.rnd(i+70)*204+b,3.5,{f:'soft',al:.55})}
  if(!c.small)c.text('dots: CO₂ in the water',331,332,{size:12,c:'soft',halo:0});
  // the sprig
  const sway=Math.sin(t*.8)*3,stem=k=>[331+sway*k*k+Math.sin(k*5)*10,306-k*196];
  const pts=[];for(let k=0;k<=1.001;k+=.1)pts.push(stem(k));c.line(pts,{s:'d',w:6});
  const tips=[];for(let i=0;i<11;i++){const k=.12+i*.082,[x,y]=stem(k),d=i%2?1:-1;c.at(x,y,1,d>0?-.45:Math.PI+.45,()=>c.el(27,0,27,9,{f:'df',s:'d',w:2.5}));tips.push([x+d*30,y-14])}
  // oxygen bubbles: the count follows the rate, the speed never changes
  const n=Math.min(40,Math.round(s.bub/2.2));
  for(let i=0;i<n;i++){const[x,y]=tips[i%11],z=(t*.33+c.rnd(i+5))%1,yy=y-z*(y-92);c.o(x+Math.sin(z*12+i)*5,yy,3+3*c.rnd(i+9),{f:'card',s:'e',w:2})}
  c.text(s.bub?`${s.bub} bubbles a minute`:'no bubbles',331,26,{size:18,b:1});
  if(s.bub)c.text('O₂',446,70,{size:14,c:'e',b:1,halo:'card'});
  // thermometer
  const h=c.clamp(p.T/50)*150;c.box(520,84,16,170,{f:'card',s:'soft',w:2.5,r:8});c.box(524,250-h,8,h+2,{f:'a',r:4});c.o(528,262,13,{f:'a',s:'soft',w:2.5});
  c.text(p.T+' °C',528,300,{size:15,b:1});
}
function chloro(c,r,p,u,t){
  cur='chloro';const s=at(r,u),sm=c.small;
  c.el(300,176,286,140,{f:'df',s:'d',w:4,al:.45});
  // thylakoid stack: the light reactions
  for(let i=0;i<4;i++)c.box(70,118+i*30,130,24,{f:'d',r:12,al:s.dark?.55:1});
  rays(c,84,38,122,110,104,18,p,s,3);
  c.text('light reactions',135,256,{size:14,b:1});
  c.text('H₂O',42,190,{size:14,c:'e',b:1});c.arrow(30,206,68,206,{s:'e',w:3});
  const nb=Math.round(s.o2*r.c3.gross/4);for(let i=0;i<Math.min(9,nb);i++){const z=(t*.4+c.rnd(i+3))%1;c.o(100+c.rnd(i)*70,110-z*62,3+2.5*c.rnd(i+8),{f:'card',s:'e',w:2})}
  c.text(nb?'O₂ out':'no O₂ out',208,44,{size:14,c:'e',b:1,align:'left'});
  // the carriers between the two halves
  c.box(238,102,104,26,{f:'card',s:'c',w:3,r:9});c.box(242,106,96*s.E,18,{f:'c',r:5});
  c.text('ATP + NADPH',290,84,{size:14,c:'c',b:1});
  c.arrow(206,152,352,152,{s:'c',w:2+6*s.E,al:.35+.65*s.E});
  if(!sm){c.arrow(352,214,206,214,{s:'soft',w:2.5,dash:[5,5]});c.text('used ones go back',279,232,{size:12,c:'soft',halo:0})}
  // the Calvin cycle
  const X=446,Y=182,Rr=66,turn=r.c3.gross*s.sug;
  c.o(X,Y,Rr,{s:'b',w:5,al:.5});c.arrow(X+Rr-1,Y-4,X+Rr,Y+6,{s:'b',w:4});
  const nd=Math.min(12,Math.round(turn/2.5));for(let i=0;i<nd;i++){const a=t*.9+i/nd*6.283;c.o(X+Math.cos(a)*Rr,Y+Math.sin(a)*Rr,6,{f:'b'})}
  c.text('Calvin cycle',X,Y+Rr+24,{size:14,b:1});
  for(const[lab,v,x]of[['RuBP',s.R,X-30],['PGA',s.P,X+30]]){c.box(x-11,Y-34,22,58,{f:'card',s:'b',w:2,r:5});c.box(x-8,Y+21-52*c.clamp(v),16,52*c.clamp(v),{f:'b',r:3});c.text(lab,x,Y+38,{size:12,halo:'bg'})}
  c.text('CO₂',X+50,40,{size:14,b:1});c.arrow(X+46,54,X+30,Y-Rr+6,{s:'ink',w:3});
  c.arrow(X+Rr+6,Y-14,X+Rr+52,Y-34,{s:'d',w:2+Math.min(7,turn/4),al:turn>.3?1:.3});c.text(turn>.3?'sugar':'no sugar',X+Rr+44,Y-56,{size:14,c:'d',b:1});
}
const WHO=[['c3','C3','🌾','wheat'],['c4','C4','🌽','maize'],['cam','CAM','🌵','cactus']];
function three(c,r,p,u,t){
  cur='three';const s=at(r,u),sm=c.small,base=250;
  c.line([[20,base],[580,base]],{s:'soft',w:2});
  WHO.forEach(([k,lab,pic,name],i)=>{const x=100+i*200,q=r[k],A=Math.max(0,q.gross*s.sug-q.Rd),open=k==='cam'?s.dark:!s.dark&&p.light>0,hh=Math.min(112,A*2);
    c.text(`${lab} · ${name}`,x,20,{size:16,b:1});c.text(pic,x,58,{size:34,halo:0});
    c.text(open?'pores open':'pores shut',x,94,{size:13,c:open?'e':'soft',b:open});
    c.box(x-24,base-hh,48,hh,{f:'df',s:'d',w:2.5,r:6});c.text(n0(A),x,base-hh-13,{size:17,b:1});
    const w=wat(q.water);
    c.text(A>.5&&p.co2>0?(sm?'💧 '+w:w+' water per CO₂'):k==='cam'&&s.dark&&p.co2>0?(sm?'stores CO₂':'storing CO₂ as acid'):(sm?'no sugar':'no sugar now'),x,base+22,{size:13,c:'e'});
    if(!sm)c.para(k==='c3'?'rubisco takes CO₂ straight from the air':k==='c4'?'a pump feeds CO₂ to rubisco':'saves CO₂ at night, uses it by day',x,base+62,{size:12.5,c:'soft',wide:178,halo:0})});
  if(!sm)c.text('bars: sugar made',14,126,{size:12,c:'soft',align:'left',halo:0});
}
const S={id:'photosynthesis',icon:'🌿',title:'Photosynthesis: what holds it back?',line:'Change the light, its colour, CO₂ and heat. Switch the lamp off and see what stops first.',concept:['photosynthesis','light-reactions','calvin-cycle','c4-cam'],
  ask:'Turn up the light. What runs short then?',point:'Light makes ATP and NADPH and sets oxygen free from water. The Calvin cycle spends them to turn CO₂ into sugar. The rate follows whatever runs short. C4 and CAM plants put a CO₂ store in front of the same cycle.',
  params:[{id:'light',label:'Light',min:0,max:100,step:2,start:20,unit:'% of full sun'},
    {id:'co2',label:'CO₂ in the air',min:0,max:1000,step:10,start:420,unit:'ppm'},
    {id:'T',label:'Temperature',min:0,max:50,step:1,start:25,unit:'°C'},
    {id:'hue',label:'Colour of the light',options:[{v:'white',label:'White'},{v:'blue',label:'Blue'},{v:'green',label:'Green'},{v:'red',label:'Red'}],start:'white'}],
  time:{max:TMAX,label:'Clock',play:9,rest:0,button:'Switch the lamp off',fmt:v=>v<OFF?'lamp on':(v-OFF).toFixed(1)+' s in the dark'},run,
  get graphTime(){return cur==='chloro'},
  views:[{id:'plant',icon:'🌿',label:'Plant',draw:plant},{id:'chloro',icon:'🔬',label:'Chloroplast',draw:chloro},{id:'three',icon:'🌵',label:'Three plants',draw:three}],
  graph(c,r,p,u){const s=at(r,u);
    if(cur==='chloro')return c.chart({x:{min:0,max:TMAX,label:'Seconds',ticks:[0,10,20,30,40],fmt:v=>v===OFF?'off':v<OFF?'on':'+'+(v-OFF)},y:{min:0,max:1,ticks:[0,.5,1],label:'Full (%)',fmt:v=>v*100},
      lines:[{pts:[[OFF,0],[OFF,1]],color:'soft',dash:[3,5],w:2},{pts:r.tr.E.map((v,i)=>[i/10,v]),color:'c',name:'ATP + NADPH'},{pts:r.tr.R.map((v,i)=>[i/10,v]),color:'b',dash:[7,4],w:2.5,name:'RuBP'},{pts:r.tr.P.map((v,i)=>[i/10,v]),color:'a',dash:[2,5],w:2.5,name:'PGA'}],cursor:s.tt});
    if(cur==='three'){const m=k=>({x:p.T,y:r.temp[k][p.T][1]*(s.dark?0:1),color:k==='c3'?'d':k==='c4'?'c':'b'});
      return c.chart({x:{min:0,max:50,label:'Temperature (°C)',ticks:[0,10,20,30,40,50]},y:{min:0,max:60,ticks:[0,20,40,60],label:'Sugar'},
        lines:[{pts:r.temp.c3,color:'d',name:'C3 wheat'},{pts:r.temp.c4,color:'c',dash:[7,4],name:'C4 maize'},{pts:r.temp.cam,color:'b',dash:[2,5],name:'CAM cactus'}],marks:[m('c3'),m('c4'),m('cam')]})}
    const top=Math.max(20,Math.ceil(r.curve.at(-1)[1]/10)*10);
    c.chart({x:{min:0,max:100,label:'Light (% of full sun)',ticks:[0,25,50,75,100]},y:{min:Math.min(-5,Math.floor(Math.min(...r.curve.map(q=>q[1])))),max:top,ticks:[0,top/2,top],label:'Sugar'},
      lines:[{pts:[[0,0],[100,0]],color:'soft',dash:[3,5],w:2},{pts:r.curve,color:'d',name:'This leaf, with this CO₂ and heat'}],marks:[{x:s.dark?0:p.light,y:s.dark?s.net:r.A,color:'d',label:s.dark?'dark':'now',dy:-16,dx:p.light>80&&!s.dark?8:-6,align:p.light>80&&!s.dark?'right':'left'}]})},
  graphAlt:'Graph for this view: sugar making against light, the pools against time, or three plants against temperature',
  chips(r,p,u){const s=at(r,u);
    if(cur==='three')return WHO.map(([k,lab,,name])=>{const A=Math.max(0,r[k].gross*s.sug-r[k].Rd);return[`${lab} ${name}`,n0(A),A>.5&&p.co2>0?`sugar, ${wat(r[k].water)} water lost per CO₂`:'']});
    if(cur==='chloro')return[['ATP + NADPH',Math.round(s.E*100)+'%'],['RuBP',Math.round(s.R*100)+'%'],['PGA',Math.round(s.P*100)+'%'],['Sugar making',n0(Math.max(0,s.net))]];
    return[['Sugar making',n0(Math.max(0,s.net)),'µmol CO₂/m²/s'],['Oxygen',s.bub+' bubbles a minute'],['More light would',(s.dark||!p.light?leaf('c3',2000,p.co2,p.T,p.hue).gross>0:r.c3.lim==='light')?'help':'not help']]},
  say(r,p,u){const s=at(r,u),q=r.c3;
    if(cur==='three'){if(s.dark)return'In the dark the cactus opens its pores and stores CO₂ as acid. The cool night air takes little water.';
      if(!p.light)return'No light, no sugar, for all three.';
      const a=r.c3.A,b=r.c4.A;return Math.max(a,b)<=.5?'With no CO₂ in the air, no plant can make sugar.':p.light<8?'So little light that all three are slow.':b>a*1.15?'Maize is ahead. Its pump keeps rubisco full of CO₂, so heat and thin air cost it little. The cactus is slow but loses the least water.':a>b*1.15?'Wheat is ahead. Rubisco seldom grabs oxygen here, so the maize pump brings little gain.':'Wheat and maize are close here. The cactus is slow, but it loses the least water.'}
    if(!p.light)return'No light: no ATP, no NADPH, no oxygen. The leaf only uses sugar now.';
    if(s.dark){if(s.tt-OFF<.3)return'Lamp off. Water is no longer split, so the oxygen stops at once.';
      if(q.gross<=0)return'Lamp off, and hardly any CO₂ either. No sugar is made.';
      if(s.sug>.1)return'No light, but the Calvin cycle still turns. It is spending the ATP and NADPH that are left.';
      if(s.R>.04)return'ATP and NADPH are used up. Sugar has stopped. CO₂ still joins RuBP, so PGA piles up and RuBP runs out.';
      return'The cycle has stopped. PGA is stuck, because turning it into sugar needs ATP and NADPH.'}
    if(cur==='chloro')return q.gross<=0?'Too little CO₂. ATP and NADPH pile up, and so does RuBP, with almost nothing to join it.':q.lim==='light'?'ATP and NADPH are spent as fast as the light makes them. The Calvin cycle waits for more, so RuBP is low and PGA high.':'ATP and NADPH pile up. The Calvin cycle cannot spend them faster, so RuBP waits for CO₂.';
    if(q.A<0)return q.lim==='light'?'The light is so weak that the leaf uses sugar faster than it makes it.':p.T>38?'Too hot. Rubisco grabs oxygen by mistake, and the leaf uses sugar faster than it makes it.':'Too little CO₂. Rubisco grabs oxygen instead, and the leaf loses sugar.';
    if(q.lim==='light')return p.hue==='green'?'Light is what runs short. Chlorophyll takes in little green light, so much of it goes unused.':'Light is what runs short: more light, more sugar.';
    return p.T>38?'The curve is flat, so more light changes nothing. It is too hot: rubisco grabs oxygen by mistake and the enzymes begin to fail.':p.T<12?'The curve is flat, so more light changes nothing. In the cold the enzymes of the Calvin cycle are slow.':'The curve is flat, so more light changes nothing. Something else runs short.'},
  guess:{q:'A leaf is making sugar in the light. The lamp is switched off. What stops first?',choices:['Making sugar','The oxygen bubbles','Both stop at the same instant'],answer:1,from:{light:60},to:{},at:0,view:'chloro',
    why:'Oxygen comes from splitting water, and that needs light right now, so it stops at once. The Calvin cycle needs no light itself, only ATP and NADPH. It runs on what is left for a few seconds. Then it stops too.'},
  goals:[{goal:'This leaf sits in bright light but makes little sugar. Get sugar making to 15 or more.',use:['light','co2'],set:{light:70,co2:150},view:'plant',concept:'photosynthesis',
      check:(r,p)=>Math.round(r.A)>=15?true:p.co2<150?'less-co2':p.co2===150?(p.light>70?'more-light':p.light<70?'less-light':'no-change'):p.light<70&&leaf('c3',1400,p.co2,p.T,p.hue).A>=14.5?'too-dim':'too-little',
      hints:{'no-change':['Nothing has changed yet. Look at the curve: is the dot on the slope or on the flat part?','On the flat part, light is not what runs short. What else does the leaf take in?'],
        'more-light':['More light, same sugar. The dot only slid along the flat part of the curve.','The leaf already has more ATP and NADPH than it can spend. What does the Calvin cycle spend them on?'],
        'less-light':['Less light cannot help. But notice how far you can dim before the dot drops.','Light is not the short one here. Put it back and look at the other slider.'],
        'less-co2':['Sugar went down. CO₂ is the carbon that sugar is built from.','Slide CO₂ the other way and watch the whole curve lift.'],
        'too-little':['That is the right thing to change: the whole curve lifted. It needs more.','Keep going until the number reaches 15.'],
        'too-dim':['There is enough CO₂ now. But the dot has slid down the slope. What is short there?','Put the light back up and watch the dot climb.']},win:'CO₂ was the limiting factor. Once there was more of it, the flat part of the curve moved up, and brighter light is of use again.'},
    {goal:'Switch the lamp off. Stop the clock at a moment when sugar is still being made in the dark.',use:['time'],set:{light:60},at:0,view:'chloro',concept:'calvin-cycle',
      check:(r,p,u)=>{const s=at(r,u);return!s.dark?'light-on':s.sug>.1?true:'too-late'},
      hints:{'light-on':['The lamp is still on here. Move the clock past the dashed line.','Use the Clock slider, or press "Switch the lamp off" and watch the sugar arrow.'],
        'too-late':['Too late: sugar has stopped. The Calvin cycle needs no light, but what does it need?','Watch the ATP + NADPH bar. Find a moment just after the lamp goes off, before the bar is empty.']},win:'The Calvin cycle runs without light for a few seconds, on leftover ATP and NADPH. It is not a night-time reaction: with no light reactions it soon stops.'},
    {goal:'Maize (C4) is ahead. Find air or weather where wheat (C3) makes more sugar than maize.',use:['T','co2'],set:{light:100},view:'three',concept:'c4-cam',
      check:(r,p)=>r.c3.A>r.c4.A&&r.c3.A>1?true:p.co2<420?'less-co2':p.T>25?'hotter':p.T===25&&p.co2===420?'no-change':'not-enough',
      hints:{'no-change':['Maize still leads. Its pump saves it from something that hurts wheat. When is that no problem?','Look at the graph. Is there a place where the wheat line is on top?'],
        'hotter':['Heat makes rubisco grab oxygen more often. Which plant is hurt by that?','Wheat has no pump, so heat costs it more. Try the other way.'],
        'less-co2':['Thin air suits the pump. Maize gathers CO₂ even when there is little of it.','Wheat takes CO₂ straight from the air. What kind of air would suit it?'],
        'not-enough':['That is the right direction. The gap is closing, but maize still leads.','Go further the same way, and watch the two numbers.']},win:'In cool weather, or in air rich in CO₂, rubisco rarely grabs oxygen. Then the C4 pump brings little gain, and wheat, which carries more rubisco, wins.'}],
  real:{text:['Real: the sugar numbers for wheat come from the standard leaf model of Farquhar, von Caemmerer and Berry (1980), with enzyme values measured by Bernacchi and others (2001). Maize uses the C4 model of von Caemmerer (2000). Full sun is about 2000 µmol of photons per m² each second. A real C3 leaf fixes about 15 to 30 µmol CO₂ per m² each second, a C4 leaf 30 to 60. After the lamp goes off, PGA rises and RuBP falls: this is what Calvin\'s group measured, and it is how they worked out the cycle.','Real, but rounded: water lost per CO₂ gained. In dry fields it is nearer 500 for C3, 250 for C4 and 50 for CAM. The order and the ratios are the point.','For show: the number of bubbles, the speed of the run-down after dark (real leaves take seconds to a minute), the cactus (a simple cap for the acid it stored), and the colour numbers (white 1, red 1.1, blue 0.9, green 0.5). A thin water plant uses little green light. A thick crop leaf catches about three quarters of it.'],
    sources:[['OpenStax Biology 2e: the light-dependent reactions','https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis'],['OpenStax Biology 2e: using light energy to make organic molecules','https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules'],['Farquhar, von Caemmerer and Berry 1980, Planta 149','https://doi.org/10.1007/BF00386231'],['Bernacchi and others 2001, Plant, Cell and Environment 24','https://doi.org/10.1111/j.1365-3040.2001.00668.x'],['Calvin 1961, Nobel lecture: the path of carbon in photosynthesis','https://www.nobelprize.org/prizes/chemistry/1961/calvin/lecture/']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
