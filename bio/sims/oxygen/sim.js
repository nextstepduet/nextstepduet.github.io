(()=>{
/* Oxygen from air to blood to muscle. Pressures in kPa. The curve is the standard Hill shape; the shift with CO2 is the Bohr effect. */
const n=2.7,hill=(p,p50)=>100*p**n/(p**n+p50**n),P50=co2=>3.5*(1+.085*(co2-5.3));
function run(p){
  const atm=101.3*Math.exp(-p.alt/7990),v=p.breath/100,
    co2=Math.max(2.6,5.3/v*(p.work==='hard'?1.5:p.work==='light'?1.15:1)),
    PA=Math.max(1,atm*.21-6.3*.21-co2/.8),p50=P50(co2),
    tis=p.work==='hard'?2.7:p.work==='light'?4:5.3,
    sat=hill(PA,p50),tsat=Math.min(hill(tis,p50),sat),given=Math.max(0,sat-tsat),
    o2=given/100*20.1*(p.work==='hard'?4.5:p.work==='light'?2:1);
  const line=q=>{const o=[];for(let x=0;x<=14;x+=.25)o.push([x,hill(x,q)]);return o};
  return{atm,PA,co2,p50,sat,tsat,tis,given,o2,line:line(p50),norm:line(3.5),work:p.work,alt:p.alt}}
function bodyV(c,r,p,u,t){
  const s=Math.round(r.sat),low=r.sat<90;
  c.text(['At sea level','In the hills','High up a mountain'][r.alt>3500?2:r.alt>1200?1:0]+` · air pressure ${Math.round(r.atm)} kPa`,300,20,{b:1});
  c.path('M-56 -70 Q-86 -20 -70 60 Q-30 76 -10 50 L-10 -62 Z',{x:230,y:150,f:'ef',s:'e',w:4});
  c.path('M56 -70 Q86 -20 70 60 Q30 76 10 50 L10 -62 Z',{x:370,y:150,f:'ef',s:'e',w:4});
  c.line([[300,60],[300,96]],{s:'e',w:9});c.line([[300,96],[250,110]],{s:'e',w:7});c.line([[300,96],[350,110]],{s:'e',w:7});
  c.text('lungs',300,52,{b:1});
  for(let i=0;i<Math.round(r.PA*1.6);i++){const[a,b]=c.wob(i,t,5);c.o(180+c.rnd(i*2)*240+a,110+c.rnd(i*2+1)*110+b,6,{f:'c'})}
  c.box(150,236,300,42,{f:'af',s:'a',w:3,r:21});
  for(let i=0;i<22;i++){const x=160+((c.rnd(i)*280+t*34)%280),full=i/22<r.sat/100;c.o(x,248+c.rnd(i+9)*18,8,{f:full?'a':'card',s:'a',w:2})}
  c.text(`${s}% of the carriers are full`,300,300,{b:1,size:19,c:low?'a':'ink'});
  c.text(p.work==='rest'?'resting':p.work==='light'?'walking':'working hard',500,150,{b:1,size:16});
  c.text(`breathing ${p.breath}% of normal`,110,150,{size:15});
  if(low)c.text('below 90%: this is where altitude sickness starts',300,326,{size:14,c:'a'});
}
function alveolus(c,r,p,u,t){
  const cx=230,cy=160;
  c.o(cx,cy,96,{f:'card',s:'e',w:5});c.text('air sac',cx,cy-116,{b:1,c:'e'});
  for(let i=0;i<Math.round(r.PA*1.4);i++){const[a,b]=c.wob(i,t,6),q=c.rnd(i*3)*6.28,d=Math.sqrt(c.rnd(i*3+1))*78;c.o(cx+Math.cos(q)*d+a,cy+Math.sin(q)*d+b,6,{f:'c'})}
  for(let i=0;i<Math.round(r.co2*2.4);i++){const q=c.rnd(i*5+77)*6.28,d=Math.sqrt(c.rnd(i*5+78))*78;c.line([[cx+Math.cos(q)*d-5,cy+Math.sin(q)*d],[cx+Math.cos(q)*d+5,cy+Math.sin(q)*d]],{s:'b',w:4})}
  c.box(336,40,150,250,{f:'af',s:'a',w:4,r:60});c.text('blood going past',411,20,{b:1,c:'a'});
  for(let i=0;i<5;i++){const k=((t*.3+i/5)%1),y=280-k*230,full=k>.35?r.sat/100:.65;
    c.el(411+Math.sin(k*8+i)*22,y,24,17,{f:'a',al:.35+.65*full});c.text(Math.round(full*100)+'%',411+Math.sin(k*8+i)*22,y,{size:11,halo:0,c:'bg',b:1})}
  for(let i=0;i<5;i++){const k=(t*.8+i/5)%1;c.arrow(326,110+i*34,336-10+ -k*0,110+i*34,{s:'c',w:4})}
  c.text('O₂ in',300,96,{c:'c',b:1,size:15});c.arrow(348,300,300,316,{s:'b',w:4});c.text('CO₂ out',250,316,{c:'b',b:1,size:15});
  c.text(`air sac: O₂ ${r.PA.toFixed(1)} kPa, CO₂ ${r.co2.toFixed(1)} kPa`,300,334,{size:14,c:'soft'});
  c.text('The wall here is one cell thick, so gases cross in under a second.',300,312,{size:14,c:'soft'});
}
const S={id:'oxygen',icon:'🫁',title:'Oxygen: lungs to muscle',line:'Climb a mountain, breathe harder, work harder. See how much oxygen the blood gives up.',concept:['gas-exchange','blood-vessels'],
  ask:'Change the air or the work. How much oxygen reaches the muscle?',point:'The carrier fills up in the lungs and lets go in working muscle. Warm, acid, busy muscle makes it let go more easily.',
  params:[{id:'alt',label:'Height above the sea',min:0,max:8000,step:500,start:0,unit:'m'},{id:'breath',label:'How much you breathe',min:50,max:250,step:10,start:100,fmt:v=>v+' % of normal'},
    {id:'work',label:'What the muscle is doing',options:[{v:'rest',label:'Resting'},{v:'light',label:'Walking'},{v:'hard',label:'Working hard'}],start:'rest'}],run,
  views:[{id:'body',icon:'🧍',label:'Whole',draw:bodyV},{id:'alveolus',icon:'🫧',label:'Air sac',draw:alveolus},
    {id:'real',icon:'🧬',label:'Real 3D',mol:'1A3N',alt:'Real haemoglobin from human blood, PDB entry 1A3N: four chains, each holding one iron-containing group that grips one oxygen. Drag to turn it.',
      style(g,r,p,col){g.setStyle({},{cartoon:{color:col('e')}});g.setStyle({resn:'HEM'},{stick:{radius:.2,color:col('a')},sphere:{scale:.4,color:col('a')}});if(!g._l){g._l=1;g.addLabel('one of four oxygen grips',{fontSize:13,backgroundOpacity:.65,inFront:true},{resn:'HEM'})}}}],
  graph(c,r,p){c.chart({x:{min:0,max:14,label:'Oxygen pressure (kPa)',ticks:[0,3.5,7,10.5,14]},y:{min:0,max:100,ticks:[0,25,50,75,100],label:'% of carriers full'},
    lines:[{pts:r.norm,color:'soft',dash:[5,5],w:2,name:'At rest'},{pts:r.line,color:'a',name:'Now'}],
    marks:[{x:r.PA,y:r.sat,color:'c',label:'lungs',dy:-14,dx:-4,align:'center'},{x:r.tis,y:r.tsat,color:'b',label:'muscle',dy:16,align:'center',dx:0}]})},
  graphAlt:'The oxygen carrying curve, with the lungs and the muscle marked',
  chips(r,p){return[['Full in the lungs',Math.round(r.sat)+'%'],['Still full at the muscle',Math.round(r.tsat)+'%'],['Given up there',Math.round(r.given)+'%']]},
  say(r,p){
    if(r.sat<75)return'The air is so thin that the carriers cannot fill. This is why climbers use bottled oxygen.';
    if(r.sat<90)return'Below 90% full. Breathing harder is the first thing your body does about it.';
    if(p.work==='hard')return`Working muscle is warm, acid and full of CO₂, so the carrier lets go more easily: ${Math.round(r.given)}% is handed over instead of about 25% at rest.`;
    if(p.breath>170)return'Breathing hard blows off CO₂. The carriers fill, but they also hold on more tightly.';
    return `The carriers fill to ${Math.round(r.sat)}% in the lungs and hand over about ${Math.round(r.given)}% of their load.`},
  guess:{q:'Muscle is working hard: warmer, more acid, full of CO₂. What does blood do there?',choices:['Gives up more oxygen','Gives up less','No difference'],answer:0,from:{work:'rest'},to:{work:'hard'},view:'body',why:'More CO₂ and acid make the carrier let go of oxygen more easily, exactly where the oxygen is needed. The curve slides to the right. This is called the Bohr effect.'},
  goals:[{goal:'You are at 5000 m. Get the carriers back to 90% full or more.',use:['breath','alt'],set:{alt:5000},view:'body',concept:'gas-exchange',check:(r,p)=>p.alt<4000?'came-down':r.sat>=90?true:'too-little',
      hints:{'too-little':['Still under 90%. What does your body do by itself at altitude?','Breathing more brings more air in each minute, so the air sacs hold more oxygen.'],'came-down':['Coming down the mountain works, but the goal is to cope at 5000 m.','Put the height back to 5000 and use your breathing.']},win:'Breathing more raises the oxygen in the air sacs. Climbers also make more red cells over weeks.'},
    {goal:'Hand over more than 50% of the load to the muscle, at sea level.',use:['work','breath'],set:{},view:'body',concept:'gas-exchange',check:(r,p)=>p.alt>500?'went-up':r.given>50?true:p.work==='rest'?'still-resting':'too-little',
      hints:{'still-resting':['At rest the blood only hands over about a quarter. What changes in a working muscle?','Set the muscle to working hard and watch the curve move.'],'too-little':['Closer. Breathing very hard blows off CO₂, which makes the carrier hold on tighter.','Bring your breathing back near normal while the muscle works hard.'],'went-up':['Stay near sea level for this one.','Put the height back to 0.']},win:'The shift to the right is what hands over the extra oxygen. Hard work can more than double what is given up.'},
    {goal:'Make the carriers less than 70% full in the lungs.',use:['alt','breath'],set:{},view:'alveolus',concept:'gas-exchange',check:(r,p)=>r.sat<70?true:r.sat<90?'nearly':'too-full',
      hints:{'too-full':['Still nearly full. The curve is flat at the top: small drops in pressure change little.','Go much higher up, where the air pressure itself is low.'],'nearly':['Almost. You are now on the steep part of the curve, where a small drop matters a lot.','A little higher, or breathe less.']},win:'The curve is flat at the top and steep below about 8 kPa. That is why you stay safe until the air gets really thin, and then drop fast.'}],
  real:{text:['Real values: air is 21% oxygen; at sea level the air sacs hold about 13 to 14 kPa of oxygen and blood leaves the lungs about 97 to 98% full. Resting muscle sits near 5.3 kPa and takes about a quarter of the load. The 3D picture is real human haemoglobin, PDB entry 1A3N.','For show: the curve uses the usual school equation with a half-full point of 3.5 kPa, and the shift with CO₂ is simplified. Air pressure falls with height by the standard formula.'],
    sources:[['OpenStax Biology 2e: transport of gases','https://openstax.org/books/biology-2e/pages/39-4-transport-of-gases-in-human-bodily-fluids'],['NCBI Bookshelf: oxygen transport and the Bohr effect','https://www.ncbi.nlm.nih.gov/books/NBK538336/'],['RCSB PDB 1A3N: haemoglobin','https://www.rcsb.org/structure/1A3N']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
