(()=>{
/* Building big molecules. Nothing here is random: the same settings always give the same picture.
   Counting: every link made by dehydration synthesis lets go of one H2O, and a molecule with no rings of units has
   links = units - 1. So water out = units - 1, and cutting a link (hydrolysis) takes one water back in.
   Mass (u) = sum of the free units - 18.015 x links. Unit masses from PubChem: glucose 180.16, glycine 75.07 (every amino
   acid is counted as glycine, the smallest), glycerol 92.09, stearic acid 284.48, oleic acid 282.47, water 18.015.
   Check: glycerol + 3 stearic - 3 water = 891.48, the published mass of tristearin; with oleic it is 885.43, triolein.
   Length along the chain, nm per unit:
     cellulose (beta 1-4 links)  0.515  half of the 1.038 nm two-glucose repeat, Nishiyama 2002, J Am Chem Soc 124:9074
     amylose coil (alpha 1-4)    0.133  6 glucose per turn, 0.79 to 0.82 nm per turn (V-amylose, Gessler 1999, PNAS 96:4246)
     beta strand                 0.34   Pauling and Corey 1951: 0.34 nm antiparallel, 0.32 nm parallel
     alpha helix                 0.15   3.6 amino acids per turn, 0.54 nm per turn (Pauling, Corey and Branson 1951)
   Melting points of 18-carbon fatty acids with 0, 1, 2, 3 cis double bonds (stearic, oleic, linoleic, alpha-linolenic):
     69.3, 13.4, -5, -11 C (PubChem / CRC Handbook; other tables differ by a degree or two, and give linoleic -5 to -12). Whole fats differ from their free tails:
     tristearin 73, triolein -4 C (PubChem), still on the same side of 20 C.
   One unit alone has no coil, so its length is the unit itself. A coil's length is measured along its axis. */
const W=18.015,M={glucose:180.16,amino:75.07,glycerol:92.09,straight:284.48,bent:282.47};
const RISE={glucose:{straight:.515,bent:.133},amino:{straight:.34,bent:.15}},TURN={glucose:6,amino:3.6},MELT=[69.3,13.4,-5,-11],ROOM=20;
const NAME={glucose:{straight:['glucose','cellobiose','a short piece of cellulose'],bent:['glucose','maltose','a short piece of starch']},amino:['amino acid','dipeptide','polypeptide'],fat:['glycerol','one tail on','two tails on','a whole fat']};
let was={},talk='count';
function run(p){
  if(p.n!==was.n)talk='count';else if(p.shape!==was.shape||p.unit!==was.unit)talk='shape';was={...p};
  const fat=p.unit==='fat',bent=p.shape==='bent',units=fat?Math.min(p.n,4):p.n,links=units-1,left=p.n-units;
  const mass=fat?M.glycerol+links*M[p.shape]-links*W:units*M[p.unit]-links*W;
  const melt=fat?MELT[bent?1:0]:null,k=Math.min(units,3)-1;
  return{talk,fat,bent,units,links,water:links,left,mass,melt,solid:fat?melt>ROOM:null,length:fat?null:units===1?RISE[p.unit].straight:units*RISE[p.unit][p.shape],turns:!fat&&bent&&units>1?units/TURN[p.unit]:null,
    name:fat?(units===4&&bent?'a whole fat: an oil':NAME.fat[links]):p.unit==='glucose'?NAME.glucose[p.shape][k]:NAME.amino[k]}}
const s=n=>n===1?'':'s';

/* ---------- pieces ---------- */
const water=(c,x,y)=>{c.o(x-6,y+5,3.4,{f:'ef',s:'e',w:1.5});c.o(x+6,y+5,3.4,{f:'ef',s:'e',w:1.5});c.o(x,y,7,{f:'e'})};
const SIDE=['a','d','e','c'];
/* glucose: a hexagon with a knob that shows which way up it is. amino acid: a box with a side group of its own shape. */
function unit(c,kind,x,y,r,up,i,al=1){c.fade(al,()=>{const d=up?-1:1;
  if(kind==='glucose'){const pts=[];for(let k=0;k<6;k++)pts.push([x+r*Math.cos(k*Math.PI/3),y+r*Math.sin(k*Math.PI/3)]);c.line(pts,{close:true,f:'cf',s:'c',w:2.5});c.o(x+r*.3,y+d*(r*.87+3),r*.28,{f:'c'})}
  else{const q=y+d*(r*1.2),k=i%4,o={f:SIDE[k]+'f',s:SIDE[k],w:2},e=r*.42;c.box(x-r,y-r*.72,2*r,r*1.44,{f:'bf',s:'b',w:2.5,r:r*.4});
    k===0?c.o(x,q,e,o):k===1?c.box(x-e,q-e,2*e,2*e,{...o,r:2}):k===2?c.line([[x-e,q-d*e],[x+e,q-d*e],[x,q+d*e]],{...o,close:true}):c.line([[x-e,q],[x,q-e],[x+e,q],[x,q+e]],{...o,close:true})}})}
/* a fatty acid: acid head, 17 zigzag steps; a cis double bond after carbon 9 turns the rest of the tail */
function tail(c,x,y,dir,bent,al=1,seg=20,len=17){const pts=[[x,y]];let a=0,px=x,py=y,db;
  for(let i=1;i<=len;i++){if(bent&&i===10)a=dir*.42;const q=a+(i%2?-.5:.5),nx=px+seg*Math.cos(q),ny=py+seg*Math.sin(q);if(bent&&i===9)db=[[px+4,py+5],[nx+4,ny+5]];pts.push([px=nx,py=ny])}
  c.fade(al,()=>{c.line(pts,{s:'c',w:4});db&&c.line(db,{s:'c',w:3});c.o(x,y,8,{f:'af',s:'a',w:2.5})});return pts}
const coil=(c,x,y,L,turns,rx,ry,o)=>{const pts=[];for(let i=0;i<=turns*14;i++){const q=i/14*6.283;pts.push([x+L*i/(turns*14)+rx*Math.sin(q),y+ry*Math.cos(q)])}c.line(pts,o)};

/* ---------- views ---------- */
function fat(c,r,p,t,loose){
  const gx=56,Y=[84,150,216];c.text(r.name,300,24,{b:1,size:19});
  c.box(gx-18,48,36,204,{f:'df',s:'d',w:3,r:12});c.text('glycerol',gx,272,{size:14,c:'d',b:1});
  Y.forEach((y,j)=>{const on=j<r.links;if(!on&&!loose){c.o(gx+18,y,7,{f:'card',s:'d',w:2,dash:[3,3]});return}
    const[a,b]=on?[0,0]:c.wob(j+5,t,5),x=gx+32+(on?0:52)+a;
    if(on){c.line([[gx+18,y],[x-8,y]],{s:'ink',w:5});const[q,w]=c.wob(j+30,t,3);water(c,gx+36+q,y-30+w)}else c.o(gx+18,y,7,{f:'card',s:'d',w:2,dash:[3,3]});
    tail(c,x,y+b,1,r.bent,on?1:.45,on?20:17)});
  if(loose){for(let i=0;i<Math.min(r.left,8);i++){const[a,b]=c.wob(i+60,t,5),x=466+(i%2)*62+a,y=52+i*30+b;c.fade(.5,()=>{c.line([[x,y],[x+16,y-6],[x+32,y],[x+48,y-6]],{s:'c',w:4});c.o(x,y,7,{f:'af',s:'a',w:2.5})})}
    c.text(r.left?`${r.left} with nowhere to join`:r.links<3?`${3-r.links} place${s(3-r.links)} still free`:'all three places are taken',590,322,{align:'right',size:15,b:1,c:r.left?'a':'ink'})}
  else if(r.links)c.para(r.bent?'double bond: a fixed kink in the tail':'single bonds only: the tail lies straight',r.bent?474:300,r.bent?72:316,{wide:r.bent?230:560,size:15,b:1})}
function build(c,r,p,u,t){
  if(r.fat)return fat(c,r,p,t,true);
  const dx=46,x0=47,y=172,R=17,up=i=>r.bent||i%2===0,n=r.units;c.text(r.name,300,24,{b:1,size:19});
  for(let i=11;i>=0;i--){const on=i<n,[a,b]=on?[0,0]:c.wob(i,t,4),x=x0+i*dx+a,yy=y+(on?0:i===n?34:62+(i%2)*14)+b;
    if(on&&i>0)c.line([[x-dx,y],[x,y]],{s:'ink',w:5});unit(c,p.unit,x,yy,R,on?up(i):true,i,on?1:.5)}
  for(let i=1;i<n;i++){const[a,b]=c.wob(i+30,t,3.5);water(c,x0+(i-.5)*dx+a,y-58-(i%2)*20+b)}
  c.text(`${r.links} water${s(r.links)} out`,12,60,{align:'left',c:'e',b:1,size:16});
  if(n<12)c.o(x0+(n-.5)*dx,y+14,15,{s:'e',w:2,dash:[4,4]});
  c.text(n===12?'all 12 joined by 11 links':n===1?'one unit alone: a monomer':'next link: an OH and an H leave as water',300,316,{size:15})}
function shape(c,r,p,u,t){
  if(r.fat)return fat(c,r,p,t,false);
  const g=p.unit==='glucose',k=g?84:120,rise=RISE[p.unit][p.shape]*k,x0=40,n=r.units,len=r.length.toFixed(1)+(r.turns?' nm along the coil':' nm long'),cs=c.small?18:15;
  c.text(r.name,300,22,{b:1,size:19});c.line([[12,40],[12,52],[12,46],[12+k,46],[12+k,40],[12+k,52]],{s:'soft',w:2});c.text('1 nm',20+k,46,{align:'left',size:13,c:'soft'});
  if(!r.bent){const R=g?15:11,y=152,X=i=>x0+R+i*rise,Yy=i=>g?0:(i%2?6:-6),gap=g?60:52;
    for(const d of[-1,1]){for(let i=0;i<n;i++)c.line([[X(i),y+d*(R+7)],[X(i),y+d*(gap-R-7)]],{s:'e',w:2.5,dash:[3,5]});
      c.fade(.4,()=>{for(let i=n-1;i>=0;i--){i&&c.line([[X(i-1),y+d*gap+Yy(i-1)],[X(i),y+d*gap+Yy(i)]],{s:'ink',w:4});unit(c,p.unit,X(i),y+d*gap+Yy(i),R,i%2===(d>0?1:0),i+d+4)}})}
    for(let i=n-1;i>=0;i--){i&&c.line([[X(i-1),y+Yy(i-1)],[X(i),y+Yy(i)]],{s:'ink',w:4});unit(c,p.unit,X(i),y+Yy(i),R,i%2===0,i)}
    c.line([[x0,246],[x0+Math.max(2*R,n*rise),246]],{s:'ink',w:2});c.text(len,x0,266,{align:'left',size:15,b:1});
    c.para(n<3?'Join more units to see the chain.':g?'Straight chains line up. Hydrogen bonds (dashes) tie them into a fibre.':'Stretched chains line up. Hydrogen bonds (dashes) tie them into a sheet.',300,310,{size:cs})}
  else{const per=TURN[p.unit],rad=g?40:27,R=g?11:9,y=150,hand=g?1:-1,P=[],curl=[];/* seen from the side the protein coil is right-handed, the amylose coil left-handed */
    for(let i=0;i<=(n-1)*8;i++){const q=6.283*i/8/per+t*.5;curl.push([x0+24+i/8*rise+rad*.4*Math.sin(q),y+hand*rad*Math.cos(q)])}
    for(let i=0;i<n;i++){const q=6.283*i/per+t*.5,z=Math.sin(q);P.push({i,z,x:x0+24+i*rise+rad*.4*z,y:y+hand*rad*Math.cos(q)})}
    n>1&&c.line(curl,{s:'soft',w:3});
    for(const q of[...P].sort((a,b)=>a.z-b.z))unit(c,p.unit,q.x,q.y,R*(.88+.12*q.z),true,q.i,.6+.2*(q.z+1));
    c.line([[x0+10,y+rad+30],[x0+10+r.length*k,y+rad+30]],{s:'ink',w:2});c.text(len,x0+10,y+rad+50,{align:'left',size:15,b:1});
    c.para(n<(g?3:4)?'Join more units to see the coil.':g?'Same way up every time, so the chain curls: 6 glucose per turn. A lot of fuel in a small space.':'The chain winds into a coil: 3.6 amino acids per turn, held by hydrogen bonds.',446,150,{wide:270,size:cs})}}
function bulk(c,r,p,u,t){
  const b=r.bent,cap=(a,q)=>{c.text(a,300,24,{b:1,size:18});c.para(q,300,310,{size:c.small?18:15})};
  if(r.fat?r.links<3:r.units<3){/* too small to make a material yet */
    for(let i=0;i<9;i++){const[a,q]=c.wob(i,t,6),x=90+(i%3)*180+c.rnd(i)*40+a,y=92+Math.floor(i/3)*74+q;
      if(r.fat){c.box(x-20,y-15,10,30,{f:'df',s:'d',w:2,r:4});[-11,0,11].slice(0,r.links).forEach(d=>c.line([[x-10,y+d],[x+40,y+d],[x+80,y+d+(b?16:0)]],{s:'c',w:4}))}
      else for(let j=0;j<r.units;j++){j&&c.line([[x+j*34-34,y],[x+j*34,y]],{s:'ink',w:4});unit(c,p.unit,x+j*34,y,12,b||j%2===0,i+j)}}
    return cap(r.name,r.fat?'Not a whole fat yet. Fill all three places on the glycerol.':'Still small, loose molecules. Join more to see what long chains make.')}
  if(r.fat){
    if(!b)for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=60+j*168+(i%2)*14,y=76+i*40;c.box(x-8,y-15,10,30,{f:'df',s:'d',w:2,r:4});for(const d of[-11,0,11])c.line([[x+2,y+d],[x+140,y+d]],{s:'c',w:4})}
    else for(let i=0;i<6;i++){const[a,q]=c.wob(i,t,7),x=62+(i%3)*182+c.rnd(i)*24+a,y=96+Math.floor(i/3)*104+c.rnd(i+9)*14+q,rot=(c.rnd(i+20)-.5)*.5+Math.sin(t*.7+i)*.1;
      c.at(x,y,1,rot,()=>{c.box(-8,-15,10,30,{f:'df',s:'d',w:2,r:4});[-11,0,11].forEach((d,j)=>c.line([[2,d],[52,d],[96,d+(j?24:-24)]],{s:'c',w:4}))})}
    return cap(b?'At 20 °C: liquid, like olive oil':'At 20 °C: solid, like the fat in butter',b?'Kinked tails keep their neighbours away, so the molecules slide about.':'Straight tails pack close and hold on to each other.')}
  if(p.unit==='glucose'){
    if(!b){for(let i=0;i<9;i++){c.line([[36,84+i*19],[564,84+i*19]],{s:'c',w:7});if(i)for(let j=0;j<13;j++){const x=56+j*40+(i%2)*20;c.line([[x,84+i*19-14],[x,84+i*19-5]],{s:'e',w:2})}}
      return cap('Cellulose: a fibre','Plant walls, cotton and paper. Your enzymes do not fit these links, so you cannot digest it.')}
    c.el(270,158,178,98,{f:'cf',s:'c',w:4});for(let i=0;i<13;i++){const a=c.rnd(i)*6.283,d=Math.sqrt(c.rnd(i+30))*.78;coil(c,270+Math.cos(a)*d*150-22,158+Math.sin(a)*d*74,44,3,4,9,{s:'c',w:2.5})}
    const m=.25+.2*Math.sin(t*3);c.x.beginPath();c.x.moveTo(470,158);c.x.arc(470,158,24,Math.PI+m,Math.PI-m);c.x.closePath();c.ink({f:'bf',s:'b',w:3});c.text('amylase',486,118,{size:14,c:'b',b:1});
    for(let i=0;i<3;i++){const z=(t*.25+i/3)%1;unit(c,'glucose',502+z*76,158+(i-1)*22*z,7,true,0,1-z*.6)}
    return cap('Starch: a food store','Coils pack into grains. The enzyme amylase fits these links and cuts off sugars.')}
  if(!b){for(let i=0;i<7;i++){const pts=[];for(let j=0;j<=26;j++)pts.push([40+j*20,88+i*24+(j%2?6:-6)]);c.line(pts,{s:'b',w:4});if(i)for(let j=1;j<26;j+=2)c.line([[40+j*20,88+i*24-16],[40+j*20,88+i*24-2]],{s:'e',w:2,dash:[2,4]})}
    return cap('Silk: sheets of stretched chains','Strong, and it stretches less than wool: the chains are already pulled out.')}
  const f=1+.07*Math.sin(t*1.6);for(let i=0;i<5;i++)coil(c,50,78+i*38,480*f,14,8,13,{s:'b',w:3.5});
  return cap('Hair and wool: coils','A coil can be pulled longer and spring back, so wool is stretchy.')}

const S={id:'builder',icon:'🧱',title:'Build a big molecule',line:'Join small units, count the water that leaves, and change the shape of the chain.',concept:['monomers-polymers','carbohydrates','lipids','proteins'],
  ask:'Join units one at a time. What leaves each time?',point:'Each link made lets go of one water, and each link cut takes one back. The same units make very different stuff when the chain is straight or bent.',
  params:[{id:'n',label:'Units',min:1,max:12,step:1,start:4},
    {id:'shape',label:'Shape of the chain',options:[{v:'bent',label:'Bent'},{v:'straight',label:'Straight'}],start:'bent'},
    {id:'unit',label:'Building block',options:[{v:'glucose',label:'Glucose'},{v:'amino',label:'Amino acids'},{v:'fat',label:'Glycerol + fatty acids'}],start:'glucose'}],
  run,
  views:[{id:'build',icon:'🔗',label:'Build',draw:build},{id:'shape',icon:'🌀',label:'Shape',draw:shape},{id:'bulk',icon:'🧵',label:'Lots of them',draw:bulk}],
  graph(c,r,p){
    if(r.fat){c.chart({x:{min:0,max:3,ticks:[0,1,2,3],label:'Double bonds in each tail'},y:{min:-20,max:80,ticks:[-20,0,20,40,60,80],label:'Melts, °C'},bands:[{from:-20,to:ROOM,color:'ef'}],
      lines:[{pts:MELT.map((m,i)=>[i,m]),color:'c',name:'Fatty acids, 18 carbons'}],marks:[{x:r.bent?1:0,y:r.melt,color:'a',label:r.melt+' °C',dy:r.bent?-12:4}]});return void c.text('liquid at 20 °C',c.map.px(0)+8,c.map.py(-8),{size:12.5,align:'left',halo:0})}
    const g=p.unit==='glucose',R=RISE[p.unit],L=(v,a=1)=>[[a,a*v],[12,12*v]];
    c.chart({x:{min:1,max:12,ticks:[1,4,8,12],label:'Units joined'},y:{min:0,max:g?7:5,ticks:g?[0,2,4,6]:[0,1,2,3,4,5],label:'nm long'},
      lines:[{pts:L(R.straight),color:'d',name:g?'Straight: cellulose':'Straight: sheet'},{pts:L(R.bent,2),color:'b',dash:[6,5],name:g?'Bent: starch':'Bent: coil'}],
      marks:[{x:r.units,y:r.length,color:'a',label:r.length.toFixed(1)+' nm',align:r.units>7?'right':'left',dx:r.units>7?-12:12,dy:r.turns?-17:r.units>7?-6:8}]})},
  graphAlt:'Length of a straight and a bent chain as units join; for a fat, the melting point of its tails',
  chips(r){return r.fat?[['Tails joined',r.links+' of 3'],['Water out',String(r.water)],['Tails melt at',r.melt+' °C',r.solid?'solid at 20 °C':'liquid at 20 °C'],['Mass',r.mass.toFixed(0)+' u']]
    :[['Links',String(r.links)],['Water out',String(r.water),'one per link'],r.turns?['Coil length',r.length.toFixed(1)+' nm',r.turns.toFixed(1)+' turns']:['Length',r.length.toFixed(1)+' nm'],['Mass',r.mass.toFixed(0)+' u']]},
  say(r,p){const L=r.links,shaped=r.talk==='shape';
    if(r.fat){
      if(r.left)return`Glycerol has only three places, so ${r.left} fatty acid${s(r.left)} cannot join. A fat is not a chain that keeps growing.`;
      if(!L)return'Glycerol alone, with three places free. Each fatty acid that joins lets go of one water.';
      if(!shaped&&L<3)return`${L} of 3 tails joined, so ${L} water${s(L)} came out. Taking a tail off again would use one water.`;
      return r.bent?'A double bond puts a kink in each tail. Kinked tails cannot pack close, so they melt at 13 °C: liquid in a warm room.':'Only single bonds, so the tails lie straight and pack close. It takes 69 °C to melt them: solid in a warm room.'}
    const g=p.unit==='glucose';
    if(r.units===1)return`One ${g?'glucose':'amino acid'} on its own is a monomer. Join another and one water comes out.`;
    if(!shaped)return`${r.units} units joined by ${L} link${s(L)}. Each link let go of one water, so ${L} came out. Cutting a link takes one back in.`;
    if(r.units<(g||!r.bent?3:4))return`Only ${r.units} units: too short to ${r.bent?'coil':'line up into much'}. Join more to see what the shape does.`;
    return g?(r.bent?'Every glucose sits the same way up, so the chain curls into a coil. This is starch: compact, and your enzymes can cut its links.':'Every second glucose is flipped. That is a different link, so the chain runs straight. This is cellulose, and your enzymes cannot cut it.')
      :(r.bent?'The chain winds into a coil, as in hair. The links are the same as in a sheet: the order of the amino acids decides the shape.':'The chain is stretched out and lines up with its neighbours in a sheet, as in silk. The links are the same as in a coil.')},
  guess:{q:'You join 6 glucose into one chain. How many waters come out?',choices:['6: one for each glucose','5: one for each link','None: building uses water up'],answer:1,from:{n:1},to:{n:6},view:'build',
    why:'Each new link lets go of one water. Six units need five links, so five waters come out. Cutting the chain up again, as digestion does, takes five waters back in.'},
  goals:[{goal:'This chain of 12 amino acids is built. Cut it back until the cutting has used exactly 4 waters.',use:['n'],set:{unit:'amino',n:12,shape:'straight'},view:'build',concept:'monomers-polymers',
      check:(r,p)=>p.n===8?true:p.n===12?'no-cut':p.n===4?'units-for-waters':p.n>8?'too-few':'too-many',
      hints:{'no-cut':['Nothing is cut yet. Slide down to take units off the end.','Each cut puts one water back in: an OH on one side, an H on the other.'],
        'units-for-waters':['You left 4 units on the chain. The goal counts waters used, not units left.','One water for each link you cut. There were 11 links. How many have you cut?'],
        'too-few':['Fewer than 4 cuts so far. Each link you cut uses one water.','There were 11 links at the start. How many should be left after 4 cuts?'],
        'too-many':['More than 4 cuts. Every one of them used a water.','There were 11 links. Take away 4. How many units does that many links hold?']},
      win:'Four cuts, four waters used. This is hydrolysis, building run backwards. It is how you digest a protein.'},
    {goal:'This is starch, a food store. Turn it into cellulose, the stuff of plant walls.',use:['shape','unit'],set:{unit:'glucose',shape:'bent',n:10},view:'shape',concept:'carbohydrates',
      check:(r,p)=>p.unit!=='glucose'?'changed-unit':p.shape==='straight'?true:'still-coiled',
      hints:{'changed-unit':['Cellulose is not made of a different unit. Starch and cellulose are both pure glucose.','Put glucose back. What else can differ between two chains of the same unit?'],
        'still-coiled':['Still a coil: compact, good for storing. A wall needs chains that lie flat side by side.','Same units, different link. Which chain shape lets neighbours line up?']},
      win:'Same glucose, but every second one flipped. Straight chains bond side by side into fibres, and your enzymes cannot cut them.'},
    {goal:'Build one whole fat that is liquid at 20 °C, like olive oil.',use:['n','shape'],set:{unit:'fat',shape:'straight',n:2},view:'build',concept:'lipids',
      check:(r,p)=>p.n<4?'not-full':p.n>4?'kept-adding':p.shape==='bent'?true:'straight-tails',
      hints:{'not-full':['Glycerol still has a free place. A whole fat has a tail on all three.','Count the units: glycerol plus three fatty acids.'],
        'kept-adding':['The fat was full at three tails. The extra fatty acids have nowhere to join.','A fat is not a chain that keeps growing. Go back to glycerol plus three.'],
        'straight-tails':['Straight tails pack close, like pencils in a box. That makes a solid.','What shape of tail would keep the neighbours apart?']},
      win:'A double bond kinks each tail. Kinked tails cannot pack close, so the fat stays liquid: an oil. Three tails, three waters out.'}],
  real:{text:['Real: one water for every link, and the masses (glucose 180, water 18, glycerol 92, stearic acid 284, oleic acid 282; the whole fats come out at 891 and 885, the published values). Cellulose is 0.515 nm per glucose; the starch coil has 6 glucose in a 0.8 nm turn. A stretched protein chain is 0.34 nm per amino acid and a coil 0.15 nm. The melting points are for loose 18-carbon fatty acids: 69, 13, -5 and -11 °C. Whole fats differ: 73 °C with three straight tails, -4 °C with three kinked ones.',
    'For show: shapes are flat sketches, and 12 units is tiny. Real chains have hundreds to many thousands. Every amino acid is weighed as glycine, the smallest. Real starch also has branches, and in its grains the coils are often two chains twisted together. The kinks are cis double bonds; trans ones stay nearly straight. Real fats mix different tails, and butter and olive oil are mixtures. Cells join units with enzymes and activated units, not by bumping them together.'],
    sources:[['OpenStax Biology 2e: synthesis of biological macromolecules','https://openstax.org/books/biology-2e/pages/3-1-synthesis-of-biological-macromolecules'],['OpenStax Biology 2e: carbohydrates','https://openstax.org/books/biology-2e/pages/3-2-carbohydrates'],['OpenStax Biology 2e: lipids','https://openstax.org/books/biology-2e/pages/3-3-lipids'],
      ['OpenStax Biology 2e: proteins','https://openstax.org/books/biology-2e/pages/3-4-proteins'],['Gessler 1999: the V-amylose coil, 6 glucose per turn','https://pmc.ncbi.nlm.nih.gov/articles/PMC16317/'],['Wikipedia: beta sheet (0.32 to 0.34 nm per amino acid)','https://en.wikipedia.org/wiki/Beta_sheet'],['Wikipedia: alpha helix (0.15 nm per amino acid)','https://en.wikipedia.org/wiki/Alpha_helix'],['Nishiyama 2002: the crystal structure of cellulose','https://doi.org/10.1021/ja0257319'],['PubChem: stearic acid','https://pubchem.ncbi.nlm.nih.gov/compound/Stearic-acid'],['PubChem: oleic acid','https://pubchem.ncbi.nlm.nih.gov/compound/Oleic-acid'],['PubChem: tristearin','https://pubchem.ncbi.nlm.nih.gov/compound/Tristearin'],['PubChem: triolein','https://pubchem.ncbi.nlm.nih.gov/compound/Triolein']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
