(()=>{
/* 28 days of the menstrual cycle. Four hormones, the follicle and the lining of the uterus. Day 1 is the first day of bleeding. */
const D=28;
const bump=(d,c,w,h)=>h*Math.exp(-(((d-c)/w)**2));
function run(p){
  const pill=p.pill==='yes',preg=p.after==='pregnant';
  const ov=pill?null:14;
  const oest=d=>pill?6+bump(d,14,9,4):6+bump(d,12.5,3.4,26)+bump(d,21,5,13)*(preg?1.25:1),
    prog=d=>pill?3+bump(d,14,10,3):2+(d>14?bump(d,22,5.2,30)*(preg?1:1)*(preg&&d>24?1+(d-24)*.18:1):0),
    lh=d=>pill?3+bump(d,14,8,2):4+bump(d,14,.85,46),
    fsh=d=>pill?3+bump(d,14,9,2):7+bump(d,2.5,3.2,7)+bump(d,14,.9,16);
  const L=f=>{const o=[];for(let d=0;d<=D;d+=.25)o.push([d,f(d)]);return o};
  const lining=d=>pill?4+Math.min(d,5)*.5:(d<5?8-d*1.2:d<14?2.4+(d-5)*.95:preg?11+(d-14)*.5:d<26?11+(d-14)*.35:11-(d-26)*4);
  return{ov,pill,preg,oest,prog,lh,fsh,lining,Lo:L(oest),Lp:L(prog),Ll:L(lh),Lf:L(fsh),Lin:L(lining),
    surge:14,thick:preg?28:25,bleed:d=>!preg&&!pill?d<5||d>27.4:pill?d>26:false}}
const at=(r,u)=>{const d=u*D;return{d,o:r.oest(d),p:r.prog(d),l:r.lh(d),f:r.fsh(d),lin:r.lining(d),bleed:r.bleed(d)}};
function ovary(c,r,p,u,t){
  const s=at(r,u),d=s.d;
  c.o(300,160,112,{f:'af',s:'a',w:4});c.text('one ovary',300,296,{b:1});
  if(r.pill){for(let i=0;i<5;i++){const a=i*1.257;c.o(300+Math.cos(a)*62,160+Math.sin(a)*62,13,{f:'card',s:'soft',w:2.5})}
    c.para('the pill keeps FSH and LH low, so no egg is let go',300,40,{b:1,size:16,c:'b'});return}
  if(d<13.4){const k=d/13.4;for(let i=0;i<4;i++){const a=i*1.57,g=i===0?1:.45;c.o(300+Math.cos(a)*54,160+Math.sin(a)*54,10+22*k*g,{f:'cf',s:'c',w:3});if(i===0)c.o(300+54,160,6+5*k,{f:'c'})}
    c.text('follicles grow; one takes the lead',300,40,{b:1,size:16})}
  else if(d<15){const k=(d-13.4)/1.6;c.o(300+54+k*70,160-k*40,13,{f:'c'});c.o(300+54,160,30-k*18,{s:'c',w:4,dash:[5,5]});
    c.text('the egg is let go: ovulation',300,40,{b:1,size:17,c:'c'})}
  else{const k=Math.min(1,(d-15)/4),fade=d>26?1-(d-26)/2:0;c.o(354,160,36,{f:'cf',s:'c',w:4,al:1-fade*.7});c.text('yellow body',354,160,{halo:0,size:13});
    c.para(r.preg?'it keeps going: the embryo sends its own signal':d>25?'it breaks down, so progesterone falls':'what is left makes progesterone',300,40,{b:1,size:16})}
  c.text(`day ${Math.round(d)}`,300,322,{size:15,c:'soft'});
}
function uterus(c,r,p,u,t){
  const s=at(r,u),th=Math.max(1,s.lin);
  c.path('M-120 -40 Q-80 -86 -34 -70 L-34 86 Q0 108 34 86 L34 -70 Q80 -86 120 -40',{x:300,y:140,f:'none',s:'a',w:6});
  c.box(266,70+ (0),68,120,{f:'card',s:'a',w:5,r:10});
  c.box(270,186-th*5.5,60,th*5.5,{f:'af',s:'a',w:3,r:4});
  c.text('the lining',392,130,{b:1,size:15,c:'a'});c.arrow(362,134,336,150,{s:'a',w:3});
  c.text(`${th.toFixed(0)} mm thick`,300,218,{size:16,b:1});
  if(s.bleed){for(let i=0;i<10;i++){const k=(t*.6+i/10)%1;c.o(300+(c.rnd(i)-.5)*40,196+k*90,7,{f:'a',al:.8})}c.text('the lining comes away: a period',300,292,{b:1,size:17,c:'a'})}
  else if(r.preg&&s.d>22)c.text('an embryo has settled in, so the lining stays',300,292,{b:1,size:16,c:'d'});
  else c.para(s.d<14?'oestrogen builds the lining up again':'progesterone keeps the lining ready',300,296,{size:16});
  c.text('about the size of a pear',300,24,{size:14,c:'soft'});
}
function loop(c,r,p,u,t){
  const s=at(r,u),box=(x,y,w,h,lab,col)=>{c.box(x-w/2,y-h/2,w,h,{f:col+'f',s:col,w:3,r:14});c.text(lab,x,y,{halo:0,b:1,size:15})};
  box(300,56,190,52,'brain',  'b');box(150,190,170,52,'ovary','a');box(450,190,170,52,'lining','c');
  c.arrow(240,82,170,164,{s:'b',w:5});c.text('FSH and LH',196,114,{size:13,c:'b',b:1});
  c.arrow(236,196,364,196,{s:'a',w:5});c.text('oestrogen, progesterone',300,172,{size:13,c:'a',b:1});
  c.arrow(170,164,250,86,{s:'a',w:5,dash:[6,5]});c.text('feedback',360,110,{size:13,c:'a',b:1});
  c.arrow(380,164,330,92,{s:'a',w:5,dash:[6,5]});
  c.para(r.pill?'The pill keeps oestrogen and progesterone steady, so the brain never sends the LH burst.':s.d>13&&s.d<15.5?'Two days of high oestrogen flip the feedback: the brain sends a burst of LH, and the egg is let go.':s.d<13?'Oestrogen rising holds FSH and LH down.':'Progesterone holds FSH and LH down until it falls, and then the cycle starts again.',300,284,{size:15});
  c.text(`FSH ${s.f.toFixed(0)} · LH ${s.l.toFixed(0)} · oestrogen ${s.o.toFixed(0)} · progesterone ${s.p.toFixed(0)}`,300,320,{size:14,c:'soft'});
}
const S={id:'cycle',icon:'🌙',title:'The monthly cycle',line:'Follow four hormones through 28 days, and see what the pill changes.',concept:['reproduction-human','hormones','homeostasis'],
  ask:'Move through the month. What makes the egg leave?',point:'Oestrogen builds the lining; a burst of LH lets the egg go; progesterone keeps the lining. When progesterone falls, the lining comes away.',
  params:[{id:'pill',label:'Taking the pill',options:[{v:'no',label:'No'},{v:'yes',label:'Yes'}],start:'no'},
    {id:'after',label:'After the egg leaves',options:[{v:'none',label:'No pregnancy'},{v:'pregnant',label:'An embryo settles'}],start:'none'}],
  time:{max:D,unit:'',label:'Day of the cycle',play:12,rest:.25,dp:0,fmt:v=>'day '+Math.max(1,Math.round(v)),button:'Run the month'},run,
  views:[{id:'ovary',icon:'🥚',label:'Ovary',draw:ovary},{id:'uterus',icon:'🫙',label:'Lining',draw:uterus},{id:'loop',icon:'🔁',label:'The loop',draw:loop}],
  graph(c,r,p,u){c.chart({x:{min:0,max:D,label:'Day',ticks:[1,7,14,21,28]},y:{min:0,max:52,ticks:[0,10,20,30,40,50],label:'Hormone level'},
    lines:[{pts:r.Lf,color:'e',dash:[2,5],w:2.5,name:'FSH'},{pts:r.Ll,color:'b',name:'LH'},{pts:r.Lo,color:'a',dash:[7,4],w:2.5,name:'Oestrogen'},{pts:r.Lp,color:'d',w:2.5,name:'Progesterone'}],cursor:u*D})},
  graphAlt:'FSH, LH, oestrogen and progesterone across 28 days',
  chips(r,p,u){const s=at(r,u);return[['Lining',s.lin.toFixed(0)+' mm'],['LH',s.l.toFixed(0)],['Progesterone',s.p.toFixed(0)]]},
  say(r,p,u){const s=at(r,u);
    if(r.pill)return'The pill keeps oestrogen and progesterone steady. The brain reads that as "nothing to do", so there is no LH burst and no egg is let go.';
    if(s.bleed)return'Progesterone has fallen, so the lining is not kept any more and comes away. Day 1 is the first day of bleeding.';
    if(s.d<13)return'FSH is growing follicles in the ovary, and the oestrogen they make is building the lining up again.';
    if(s.d<15.5)return'Two days of high oestrogen flip the feedback: the brain sends a burst of LH, and the egg is let go within about a day.';
    if(r.preg&&s.d>22)return'An embryo has settled in and sends its own signal, so the yellow body keeps making progesterone and the lining stays.';
    return'What is left behind in the ovary makes progesterone, which keeps the lining ready. If nothing settles, it breaks down after about 12 days.'},
  guess:{q:'Which hormone makes the ovary let the egg go?',choices:['A burst of LH','Progesterone','Oestrogen falling'],answer:0,from:{},to:{},at:.5,view:'ovary',why:'Oestrogen rises first and builds the lining. When it has been high for about two days, the brain answers with a short burst of LH, and that burst is what sets the egg free, about a day later.'},
  goals:[{goal:'Stop on the day the egg is let go.',use:['time'],set:{},at:0,view:'ovary',concept:'reproduction-human',check:(r,p,u)=>Math.abs(u*D-14)<1?true:u*D<14?'too-early':'too-late',
      hints:{'too-early':['Not yet. Watch the purple LH line on the graph.','The egg goes about a day after LH shoots up. Where does that happen?'],'too-late':['You have gone past it. The follicle has already become the yellow body.','Come back to the tall thin LH spike.']},win:'The LH burst is around day 14 in a 28 day cycle, but real cycles vary a lot, from about 21 to 35 days.'},
    {goal:'Find a day when the lining is at its thickest.',use:['time'],set:{},at:0,view:'uterus',concept:'reproduction-human',check:(r,p,u)=>u*D>21&&u*D<26.5?true:u*D<=21?'too-early':'too-late',
      hints:{'too-early':['Still building. Which hormone keeps the lining after the egg goes?','Move past the middle of the month and watch the millimetres.'],'too-late':['Too far: progesterone has fallen and the lining is coming away.','Come back a few days, to while progesterone is still high.']},win:'The lining is thickest about a week after the egg leaves, which is when an embryo would arrive.'},
    {goal:'Make a month with no egg let go at all.',use:['pill','after'],set:{},view:'loop',concept:'hormones',check:(r,p)=>p.pill==='yes'?true:'no-change',
      hints:{'no-change':['An egg still goes each month. What could keep the hormones flat?','Look at the loop picture: if the brain never sees a rise, it never sends the burst.']},win:'The pill holds the hormones steady, so the brain never sends the LH burst. No burst, no egg.'}],
  real:{text:['Real: the signal from an embryo is a different hormone, hCG, which is what a pregnancy test looks for; it is not drawn here. A cycle is counted from the first day of bleeding and lasts about 21 to 35 days, so ovulation is not always on day 14. LH rises sharply about 36 hours before the egg is let go, and the lining grows to roughly 7 to 14 mm.','For show: the hormone numbers here are made-up units chosen so the four curves fit one picture, not real blood levels, and the shapes are smoothed. This is not a way to plan or avoid pregnancy.'],
    sources:[['OpenStax Anatomy and Physiology 2e: the ovarian cycle','https://openstax.org/books/anatomy-and-physiology-2e/pages/27-2-anatomy-and-physiology-of-the-female-reproductive-system'],['NICHD: menstruation and the menstrual cycle','https://www.nichd.nih.gov/health/topics/menstruation'],['NCBI Bookshelf: physiology of the menstrual cycle','https://www.ncbi.nlm.nih.gov/books/NBK500020/']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
