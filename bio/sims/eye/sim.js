(()=>{
/* EYE. Emsley's reduced eye: one bending surface of 60 D in front of fluid with index 4/3, so a relaxed normal
   eye focuses far light 4/3 / 60 = 22.2 mm back, and that is where its retina sits.
   Thin lenses in contact add up:  bending V = 60 + lens + glasses - 1/distance  (D),  focus = 4/3 / V  (m).
   Blur spot on the retina = pupil x |focus - retina| / focus  (similar triangles).
   The young lens can add about 10 D (Duane's accommodation data for age 20). Glasses sit at the eye (no gap).
   "Sharp" = blur spot of 17 um or less, about 1 mrad: a line chosen for this picture, not a clinical one.
   Sources: OpenStax College Physics 2e 26.1-26.2; Emsley, Visual Optics (1952); Duane, JAMA 1922.
   EAR. Greenwood's map of pitch to place (J Acoust Soc Am 1990): f = 165.4 (10^(2.1 x) - 0.88) Hz, x = share of
   the 35 mm membrane measured from the tip. Quietest audible level: Terhardt 1979,
   Tq = 3.64 f^-0.8 - 6.5 exp(-0.6 (f-3.3)^2) + 0.001 f^4 dB (f in kHz). Spread of the push around the peak:
   27 dB/Bark toward the tip, 24 + 0.23/f - 0.2 L dB/Bark toward the base (Terhardt, Stoll & Seewann 1982),
   with 1 Bark about 1.3 mm. About 3500 inner hair cells, so 100 per mm. Safe time: NIOSH, 8 h at 85 dB, halved
   for each 3 dB more. Nothing here is random, so every run is the same. */
const N=4/3,F0=60,L0=N/F0*1000,SHARP=17,MAXLENS=10;
const CASE={far:{d:100,len:0,pupil:4},near:{d:.25,len:0,pupil:3},long:{d:100,len:1,pupil:4},short:{d:.25,len:-1,pupil:3}};
function focus(cs,lens,glass){const q=CASE[cs],V=F0+lens+glass-1/q.d,img=N/V*1000,ret=L0+q.len,miss=img-ret;return{V,img,ret,miss,blur:Math.abs(miss)/img*q.pupil*1000}}
function run(p){const f=focus(p.case,p.lens,p.glass),curve=[];for(let a=0;a<=MAXLENS+.001;a+=.125)curve.push([a,focus(p.case,a,p.glass).blur]);
  return{...f,sharp:f.blur<=SHARP,curve,front:f.miss<0,need:N/(f.ret/1000)+1/CASE[p.case].d-F0-p.glass}}
const hz=u=>20*800**u,place=f=>35*(1-Math.log10(f/165.4+.88)/2.1),quiet=f=>{const k=f/1000;return 3.64*k**-.8-6.5*Math.exp(-.6*(k-3.3)**2)+1e-3*k**4};
function ear(u,db){const f=hz(u),zp=place(f),T=quiet(f),sa=27/1.3,sb=Math.max(5,24+230/f-.2*db)/1.3,over=db-T,heard=over>0;
  const z0=heard?Math.max(0,zp-over/sb):zp,z1=heard?Math.min(35,zp+over/sa):zp;
  return{f,zp,T,over,heard,z0,z1,push:z=>db-(z>zp?sa*(z-zp):sb*(zp-z)),cells:heard?Math.max(10,Math.round((z1-z0)*10)*10):0,safe:db<=85?8*3600:8*3600/2**((db-85)/3)}}
const hzT=f=>f<100?Math.round(f)+' Hz':f<1000?Math.round(f/10)*10+' Hz':(f/1000).toFixed(f<9950?1:0)+' kHz';
const safeT=(s,db)=>db<85?'more than 8 h':s>=8*3600?'8 h':s>=3600?(s/3600).toFixed(1)+' h':s>=60?Math.round(s/60)+' min':Math.round(s)+' s';
const mm=v=>Math.abs(v).toFixed(Math.abs(v)<1?2:1);
let cur='eye'; // which picture is on screen: the words and the graph follow it
// Try it: show only the controls that change the picture on screen; for the ear, pitch takes the lens's place under the picture
function controls(v){cur=v;if(typeof document==='undefined')return;const d=document.querySelector('.card [data-more]'),part=v==='ear'?'ear':'eye';if(!d||d.dataset.part===part)return;
  d.dataset.part=part;const ear=part==='ear',hide=(e,h)=>{const c=e&&e.closest('.ctl');if(c)c.hidden=h};
  for(const q of['#p-lens','#p-glass','[data-param=case]'])hide(document.querySelector('.card '+q),ear);for(const q of['#p-db','#p-time'])hide(document.querySelector('.card '+q),!ear);
  document.querySelector('.card [data-act=play]').hidden=!ear;document.querySelector('.card h2').textContent=ear?'Change the pitch. Where is the peak?':S.ask;
  d.querySelector('summary').textContent=ear?'More to change (1)':'More to change (2)';
  const t=document.querySelector('.card #p-time').closest('.ctl');if(ear)document.querySelector('.card .stage').after(t);else d.querySelector('.ctls').append(t)}

const along=(pts,k)=>{const L=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]));let d=k*L.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const e=L[i]?Math.min(1,d/L[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*e,pts[i][1]+(pts[i+1][1]-pts[i][1])*e]}d-=L[i]}};
function thing(c,near,x,y,k=1){c.at(x,y,k,0,()=>{
  if(near){c.box(-15,-30,30,60,{f:'card',s:'ink',w:3,r:7});c.box(-9,-20,18,7,{f:'ef',r:3});c.box(-9,-8,12,7,{f:'df',r:3});c.box(-3,4,12,7,{f:'ef',r:3})}
  else{c.line([[-38,30],[-8,-26],[6,-6],[16,-16],[40,30]],{f:'df',s:'d',w:3,close:true});c.line([[-14,-15],[-8,-26],[-1,-16]],{s:'d',w:3})}})}

function eyeView(c,r,p,u,t){controls('eye');
  const q=CASE[p.case],Y=165,ax=215+27*q.len,xr=300+ax-7,ap=q.pupil*4.5,near=q.d<1,xf=xr+r.miss*27,g=Math.abs(p.glass),sm=c.small;
  thing(c,near,near?34:44,Y);c.text(near?'phone':'far hill',46,Y+52,{size:14});
  c.el(310,Y,22,48,{f:'ef',s:'e',w:3});c.el(300+ax/2,Y,ax/2,104,{f:'card',s:'soft',w:4});
  c.box(300+ax-5,Y+26,34,22,{f:'cf',s:'c',w:3,r:6});
  c.x.beginPath();c.x.ellipse(300+ax/2,Y,ax/2-7,97,0,-1.15,1.15);c.ink({s:'a',w:7});
  // ring of muscle, its threads, and the lens they pull on
  const k=p.lens/MAXLENS,ly=40-p.lens*.6;
  for(const d of[-1,1]){const my=Y+d*(66-k*7);c.box(346-8-k*5,my-9,16+k*10,18,{f:'af',s:'a',w:2.5,r:6});
    for(const o of[-5,5])c.line([[346+o,my-d*9],[346+o+k*4,(my-d*9+Y+d*ly)/2],[346+o*.6,Y+d*ly]],{s:'soft',w:1.5,curve:k>0})}
  c.el(346,Y,9+p.lens*1.5,ly,{f:'ef',s:'e',w:3});
  if(g){const m=p.glass<0?1.5:2+g*1.6,e=p.glass<0?2+g*1.6:1.5,x=c.x;x.beginPath();x.moveTo(252-e,Y-52);x.quadraticCurveTo(252-(2*m-e),Y,252-e,Y+52);x.lineTo(252+e,Y+52);x.quadraticCurveTo(252+(2*m-e),Y,252+e,Y-52);x.closePath();c.ink({f:'bf',s:'b',w:2.5});
    c.text((p.glass>0?'+':'−')+g+' D',252,Y-68,{b:1,c:'b'});c.text(p.glass<0?'thin middle':'fat middle',252,Y+68,{size:13,c:'b'})}
  // three rays from one point of the thing, through the pupil
  const yb=Math.min(92,ap*Math.abs(xr-xf)/(xf-304));
  [-1,0,1].forEach((s,i)=>{const yG=(near?s*ap*194/246:s*ap)*(1+p.glass*.05),pts=[near?[50,Y]:[84,Y+yG],[252,Y+yG],[304,Y+s*ap]];
    if(xf<=xr){if(s)pts.push([xf,Y]);pts.push([xr,Y-s*yb])}else pts.push([xr,Y+s*yb]);
    c.line(pts,{s:'c',w:s?2.5:1.5,al:s?1:.6});
    if(xf>xr&&s)c.line([[xr,Y+s*yb],[Math.min(xf,592),Y+s*yb*(1-(Math.min(xf,592)-xr)/(xf-xr))]],{s:'c',w:1.5,dash:[3,5]});
    if(s){const[a,b]=along(pts,(t*.3+i*.21)%1);c.o(a,b,4.5,{f:'c',s:'card',w:1.5})}});
  for(const d of[-1,1])c.line([[327,Y+d*62],[327,Y+d*ap]],{s:'d',w:7});
  if(r.sharp)c.o(xr,Y,7,{f:'c',s:'ink',w:2.5});
  else{c.line([[xr,Y-yb],[xr,Y+yb]],{s:'ink',w:6});if(xf<590){c.o(xf,Y,6,{f:'c',s:'ink',w:2});c.line([[xf-9,Y-9],[xf+9,Y+9]],{s:'ink',w:2});c.line([[xf-9,Y+9],[xf+9,Y-9]],{s:'ink',w:2})}}
  c.text(p.lens?(p.lens<3?'muscle a bit tight, lens a bit round':'muscle tight, lens round'):'muscle relaxed, lens flat',sm?300:346,20,{size:14,c:'a',b:1});
  if(!sm){c.text('retina',300+ax/2+18,Y-70,{size:13,c:'a',halo:'card'});c.text('pupil',296,Y+112,{size:13,c:'d'});c.line([[306,Y+102],[322,Y+70]],{s:'d',w:1.5});c.text('to brain',300+ax+2,Y+66,{size:13,c:'c',align:'left'})}
  c.text(r.sharp?'Focus on the retina: sharp ✓':`Focus ${mm(r.miss)} mm ${r.front?'in front of':'behind'} the retina: blurry`,300,318,{size:16,b:1});
}
let buf;
function seeView(c,r,p,u,t){controls('see');
  const q=CASE[p.case],near=q.d<1,R=r.sharp?0:Math.min(30,r.blur*.1),x=c.x,cv=c.cv;
  const scene=()=>{c.box(60,26,480,250,{f:near?'softf':'ef',r:18});
    if(near){c.box(205,40,190,226,{f:'card',s:'ink',w:4,r:20});c.box(222,62,120,30,{f:'ef',r:12});c.text('see you at 8?',282,77,{size:14,halo:0});c.box(288,104,90,30,{f:'df',r:12});c.text('ok! where',333,119,{size:14,halo:0});c.box(222,146,136,30,{f:'ef',r:12});c.text('the usual place',290,161,{size:14,halo:0});c.box(308,188,70,30,{f:'df',r:12});c.text('on my way',343,203,{size:12,halo:0});c.o(300,246,7,{s:'soft',w:2})}
    else{c.o(455,78,24,{f:'cf',s:'c',w:3});c.line([[40,280],[150,120],[215,200],[300,70],[420,215],[470,170],[560,280]],{f:'df',s:'d',w:4,close:true});c.line([[276,106],[300,70],[322,104]],{s:'d',w:3});
      for(const[a,b]of[[120,236],[168,250],[390,246]]){c.line([[a,b],[a,b+22]],{s:'c',w:4});c.line([[a-12,b+6],[a,b-22],[a+12,b+6]],{f:'d',s:'d',w:2,close:true})}
      c.box(228,214,104,34,{f:'card',s:'ink',w:3,r:6});c.text('TOP 2 km',280,231,{size:14,halo:0,b:1})}};
  x.save();x.beginPath();x.roundRect(60,26,480,250,18);x.clip();
  if(R<.7)scene();
  else{ // every point becomes a disc: the mean of 64 copies of the sharp picture, spread evenly over that disc
    buf=buf||document.createElement('canvas');if(buf.width!==cv.width||buf.height!==cv.height){buf.width=cv.width;buf.height=cv.height}
    const g=buf.getContext('2d'),k=cv.width/600;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,600,340);g.lineJoin=g.lineCap='round';c.x=g;try{scene()}finally{c.x=x}
    for(let i=0;i<64;i++){const d=R*Math.sqrt((i+.5)/64),a=i*2.39996;x.globalAlpha=1/(i+1);x.drawImage(buf,d*Math.cos(a),d*Math.sin(a),600,340)}}
  x.restore();c.box(60,26,480,250,{s:'soft',w:3,r:18});
  if(!c.small)c.text(near?'phone, 25 cm away':'far hill',300,14,{size:14,c:'soft'});
  c.text(r.sharp?'Sharp ✓':`Blurry: each point is smeared over ${Math.round(r.blur)} µm`,300,300,{size:16,b:1});
  c.text(r.sharp?'light from each point comes back together':r.front?'the light crossed too early':'the light has not met yet',300,324,{size:14,c:'soft'});
}
function earView(c,r,p,u,t){controls('ear');
  const e=ear(u,p.db),Y=170,X=z=>150+z*12,sm=c.small,amp=z=>e.heard?22*c.clamp((e.push(z)-e.T)/e.over)*c.clamp(e.over/40,.3,1):0,wave=z=>amp(z)*Math.sin(z*3.4-t*7);
  // sound comes in: air, drum, three bones
  for(let i=0;i<4;i++){const rad=14+((t*26+i*17)%68);c.x.beginPath();c.x.arc(2,Y,rad,-.55,.55);c.ink({s:'ink',w:1.5+p.db/40,al:.15+.5*p.db/120*(1-rad/90)})}
  const dx=Math.sin(t*14)*p.db/40;c.line([[96+dx,Y-30],[96+dx,Y+30]],{s:'c',w:5});c.line([[96+dx,Y],[110+dx,Y-17],[124+dx,Y-3],[138+dx,Y-11],[150,Y]],{s:'ink',w:3});
  if(!sm){c.text('drum',96,Y+44,{size:13,c:'c'});c.text('3 bones',104,Y-46,{size:13})}
  c.line([[150,Y-48],[568,Y-24],[584,Y],[568,Y+24],[150,Y+48]],{f:'ef',s:'e',w:3,close:true});
  const top=[],bot=[],mid=[];for(let z=0;z<=35.01;z+=.25){top.push([X(z),Y-amp(z)]);bot.push([X(z),Y+amp(z)]);mid.push([X(z),Y+wave(z)])}
  if(e.heard){c.line(top,{s:'a',w:1.5,dash:[3,4],al:.8});c.line(bot,{s:'a',w:1.5,dash:[3,4],al:.8})}
  for(let z=.5;z<35;z+=1){const on=e.heard&&z>e.z0&&z<e.z1,x=X(z),y=Y+wave(z);
    if(on){c.line([[x,y],[x,y-13]],{s:'a',w:3.5});c.o(x,y-15,3.5,{f:'a'});c.line([[x,Y+26],[x,Y+66]],{s:'a',w:1.5,al:.5});const k=(t*(.6+e.over/60)+c.rnd(Math.round(z)))%1;c.o(x,Y+30+k*34,3,{f:'a'})}
    else c.line([[x,y],[x,y-8]],{s:'soft',w:2})}
  c.line(mid,{s:'a',w:4});
  if(e.heard){c.line([[X(e.z0),Y+66],[X(e.z1),Y+66]],{s:'a',w:3});c.text(`about ${e.cells} hair cells at work`,(X(e.z0)+X(e.z1))/2,Y+84,{size:14,b:1,c:'a'});c.arrow(X(e.zp),Y-84,X(e.zp),Y-54,{s:'ink',w:3})}
  else c.text('too quiet: no hair cells respond',360,Y+84,{size:15,b:1});
  c.text(hzT(e.f)+(e.heard?' peaks here':''),X(e.zp),Y-98,{size:15,b:1});
  c.text('the cochlea, unrolled',sm?300:360,18,{size:14,c:'soft'});
  if(p.db>85)c.text('⚠ too loud: safe for only '+safeT(e.safe,p.db)+' a day',300,Y+112,{size:15,b:1});
  if(!sm)for(const z of[0,10,20,30])c.text(z+(z?'':' mm'),X(z),Y+132,{size:12.5,c:'soft'});
  c.text('base: stiff',150,Y+154,{align:'left',size:14,c:'e'});c.text('tip: floppy',588,Y+154,{align:'right',size:14,c:'e'});
}
const S={id:'eye',icon:'👁️',title:'Eye and ear: focus and pitch',line:'Shape the lens, pick glasses, then send a sound along the cochlea.',concept:['senses'],
  ask:'Change the lens. Where does the focus land?',point:'The lens rounds up for near things and flattens for far ones. Glasses move a focus that the eyeball puts in the wrong place. In the ear, pitch picks the place and loudness sets how much moves.',
  params:[{id:'lens',label:'Lens',min:0,max:MAXLENS,step:.5,start:0,fmt:v=>v?`round, +${v} D`:'flat'},
    {id:'case',label:'Eye and what it looks at',options:[{v:'far',label:'Far hill'},{v:'near',label:'Phone, 25 cm'},{v:'long',label:'Long eyeball, far hill'},{v:'short',label:'Short eyeball, phone'}],start:'far'},
    {id:'glass',label:'Glasses',min:-6,max:6,step:.5,start:0,fmt:v=>v?(v>0?'+':'−')+Math.abs(v)+' D, '+(v<0?'thin':'fat')+' middle':'none'},
    {id:'db',label:'Ear: loudness',min:0,max:120,step:5,start:60,unit:'dB'}],
  time:{max:1,label:'Ear: pitch',play:9,loop:true,rest:Math.log(50)/Math.log(800),fmt:v=>hzT(hz(v)),button:'Slide the pitch up'},graphTime:false,run,
  views:[{id:'eye',icon:'👁️',label:'Eye',draw:eyeView},{id:'see',icon:'🖼️',label:'You see',draw:seeView},{id:'ear',icon:'👂',label:'Ear',draw:earView}],
  graph(c,r,p,u){
    if(cur==='ear'){const e=ear(u,p.db),pts=[],T=Math.min(120,Math.max(0,e.T));for(let z=0;z<=35.01;z+=.25)pts.push([z,Math.max(0,e.push(z))]);
      c.chart({x:{min:0,max:35,ticks:[0,10,20,30],label:'From base to tip (mm)'},y:{min:0,max:120,ticks:[0,40,80,120],label:'Push (dB)'},
        lines:[{pts:[[0,T],[35,T]],color:'ink',dash:[4,5],w:2,name:'Hair cells respond above this'},{pts,color:'a',name:'Push at each place'}],marks:[{x:e.zp,y:p.db,color:'a',label:hzT(e.f),align:e.zp>22?'right':'left',dx:e.zp>22?-12:12}]})}
    else c.chart({x:{min:0,max:MAXLENS,ticks:[0,2,4,6,8,10],label:'Extra bending by the lens (D)'},y:{min:0,max:300,ticks:[0,100,200,300],label:'Blur (µm)'},bands:[{from:0,to:SHARP,color:'df'}],
      lines:[{pts:r.curve,color:'a',name:'Blur spot on the retina'},{pts:[[0,SHARP],[MAXLENS,SHARP]],color:'d',dash:[4,5],w:2,name:'Sharp below this'}],marks:[{x:p.lens,y:Math.min(r.blur,300),color:'a',label:r.sharp?'sharp':r.blur>300?'off the top':'now',align:p.lens>6?'right':'left',dx:p.lens>6?-12:12,dy:r.blur>230?16:-12}]})},
  graphAlt:'Blur spot against lens shape for the eye, or push along the cochlea for the ear',
  chips(r,p,u){if(cur==='ear'){const e=ear(u,p.db);return[['Peak',e.zp.toFixed(0)+' mm','from the base'],['Hair cells at work',e.heard?'about '+e.cells:'none'],['Safe for',safeT(e.safe,p.db),'a day']]}
    return[['Focus',r.sharp?'on the retina':mm(r.miss)+' mm '+(r.front?'in front':'behind')],['Blur spot',Math.round(r.blur)+' µm',r.sharp?'sharp':'blurry'],['Total bending',r.V.toFixed(1)+' D']]},
  say(r,p,u){
    if(cur==='ear'){const e=ear(u,p.db),where=e.zp>23.3?'near the floppy tip':e.zp>11.7?'in the middle':'near the stiff base',kind=e.zp>23.3?'low':e.zp>11.7?'middle':'high';
      if(!e.heard)return`This ${kind} sound is too quiet for the ear. The membrane hardly moves, so no hair cells respond.`;
      return`A ${kind} sound swings the membrane most ${where}. The brain reads that place as pitch.`+(p.db>85?' This loud, hair cells can die, and they do not grow back.':p.db>60?' Louder means a bigger swing and more cells at work. The peak stays put.':'')}
    const q=CASE[p.case],stuck=r.front&&!p.lens;
    if(r.sharp)return(p.glass?'The glasses do part of the bending. ':'')+(p.lens?'The ring of muscle is tight, the threads are slack and the lens is round. The focus sits on the retina.':'The muscle is relaxed and the lens is pulled flat. The focus sits on the retina.');
    if(r.front)return'The light is bent too much. It crosses before the retina and spreads out again.'+(stuck&&q.len>0&&p.glass<=0?' The lens is already as flat as it goes: this eyeball is too long.':stuck&&p.glass>0?' These glasses add bending.':'');
    return'The light is not bent enough. It reaches the retina before it has come to a point.'+(q.d<1&&p.lens<r.need?' Light from a near thing spreads out more, so it needs more bending.':'')},
  guess:{q:'You look up from your phone to a far hill. To keep it sharp, what does the lens in your eye do?',choices:['It gets rounder','It gets flatter','Nothing: the pupil does the focusing'],answer:1,from:{case:'near',lens:4},to:{case:'far',lens:0},view:'eye',
    why:'Light from far away arrives almost parallel, so it needs less bending. The ring of muscle relaxes, the threads pull tight, and the lens is pulled flat. The pupil sets how much light gets in. It does not move the focus.'},
  goals:[{goal:'The phone is blurry. Use the lens to put the focus on the retina.',use:['lens'],set:{case:'near'},view:'eye',check:r=>r.sharp?true:r.front?'too-round':'too-flat',
      hints:{'too-flat':['The light hits the retina before it meets. Does near light need more bending, or less?','A rounder lens bends more. Slide until the crossing point reaches the retina.'],'too-round':['Now the light crosses before the retina. More bending is not always better.','Ease the lens back until the crossing point sits on the retina.']},win:'Near light spreads out more, so the lens must add about 4 D. The muscle tightens to do it, one reason long close work can feel tiring.'},
    {goal:'This eyeball is 1 mm too long, so the far hill is blurry. Find the glasses that fix it.',use:['glass'],set:{case:'long'},view:'eye',check:(r,p)=>r.sharp?true:p.glass>0?'wrong-kind':p.glass===0?'no-glasses':r.front?'too-weak':'too-strong',
      hints:{'no-glasses':['Look where the light crosses: in front of the retina. Is it bent too much, or too little?','The focus must move back. Should the glasses squeeze the light in, or spread it out first?'],'wrong-kind':['A lens with a fat middle adds bending. The crossing point moved even further from the retina.','This eye already bends too much for its length. Which shape spreads light out?'],'too-weak':['Right kind of lens. The focus is still short of the retina.','Go a little stronger and watch the crossing point.'],'too-strong':['Too much spread: the focus is now behind the retina.','Come back half a step at a time.']},win:'A lens with a thin middle spreads the light first, so the focus lands further back. Each extra millimetre of eyeball needs about −2.5 to −3 D.'},
    {goal:'Get hair cells working at the tip of the cochlea, 30 mm or more from the base. Keep it safe for 8 hours.',use:['time','db'],set:{},view:'ear',check:(r,p,u)=>{const e=ear(u,p.db);return e.zp<30?(p.db>60&&Math.abs(hz(u)/1000-1)<.05?'louder-not-further':'wrong-pitch'):!e.heard?'too-quiet':p.db>85?'too-loud':true},
      hints:{'wrong-pitch':['The peak is not at the tip yet. Which sounds does the floppy end answer to: high or low?','Slide the pitch down and watch the peak travel.'],'louder-not-further':['Louder made more of the membrane move, but the peak did not travel. What sets the place?','Loudness sets how much. Pitch sets where. Change the pitch.'],'too-quiet':['Right place, but nothing responds. The ear is poor at very low sounds.','Make it a little louder, or raise the pitch a little, and stay at the tip.'],'too-loud':['The tip responds, but this level is only safe for a short time. Look at "Safe for".','Bring the loudness down to 85 dB or less.']},win:'Low sounds travel all the way to the floppy tip. Loudness never moved the peak: it changed how many cells respond, and how strongly.'}],
  real:{text:['Real: a relaxed eye bends light by about 60 D, mostly at the cornea, and a young lens can add about 10 D more. One extra millimetre of eyeball length needs close to −2.7 D. The map from pitch to place in the cochlea (35 mm long, about 3,500 inner hair cells), the quietest level an ear can hear at each pitch, and the safe listening times (8 hours at 85 dB, half that for every 3 dB more) are published values.','For show: the eye is a simple model that does all its bending at the front and is 22.2 mm long, while a real eye is about 24 mm. Differences in length and focus are drawn about 3 times bigger. "Sharp" is a line we chose (a blur spot of 17 µm). The pupil is fixed at 4 mm for far and 3 mm for near. Glasses sit right on the eye. The smear in "You see" is drawn stronger than life. The picture on a real retina is upside down, and the brain reads it that way without trouble. The width of the moving patch in the ear is a rule of thumb. In a real ear a very loud sound shifts the peak a little toward the base, and for low sounds the brain also uses the timing of the signals. The safe times are for a working day and for sound in general, not for one pure tone. This is not an eye test or a hearing test.'],
    sources:[['OpenStax College Physics 2e: physics of the eye','https://openstax.org/books/college-physics-2e/pages/26-1-physics-of-the-eye'],['OpenStax College Physics 2e: vision correction','https://openstax.org/books/college-physics-2e/pages/26-2-vision-correction'],['OpenStax Anatomy and Physiology 2e: hearing and vision','https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception'],['Greenwood 1990: pitch and place in the cochlea','https://doi.org/10.1121/1.399052'],['NIOSH: noise and hearing loss','https://www.cdc.gov/niosh/noise/']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
