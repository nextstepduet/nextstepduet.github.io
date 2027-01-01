(()=>{
/* One nephron. Filtering makes 125 mL a minute; nearly all of it is taken back. ADH decides how much water comes back at the end. */
const GFR=125,TM=1.25;
function run(p){
  const adh=Math.max(.08,Math.min(1,1.25-p.water*.3))*(p.drug==='adh'?.1:1),
    load=GFR*p.sugar/1000,back=Math.min(load,TM),lost=Math.max(0,load-back),
    flow=Math.min(16,.7*Math.max(.08,adh)**-.9*(p.drug==='water'?2:1)+lost*1.6),
    osm=Math.max(60,Math.min(1250,900/flow)),day=flow*1.44;
  return{adh,load,back,lost,flow,osm,day,sugarOut:lost>0.02,drug:p.drug,water:p.water,
    curve:[[0,300],[1,300],[2,300],[3,1100],[4,130],[5,110],[6,osm]],left:[[0,100],[1,100],[2,33],[3,18],[4,16],[5,13],[6,Math.max(.4,flow/125*100)]]}}
function bodyV(c,r,p,u,t){
  c.text('Two kidneys clean the whole blood supply about every 5 minutes',300,20,{size:15,c:'soft'});
  for(const d of[-1,1]){c.path('M0 -60 Q44 -58 46 0 Q46 58 0 60 Q22 30 22 0 Q22 -30 0 -60Z',{x:300+d*86,y:140,k:1,rot:d<0?0:0,f:'af',s:'a',w:4});}
  c.text('kidney',214,212,{b:1,halo:'bg'});c.text('kidney',386,212,{b:1,halo:'bg'});
  c.arrow(300,60,300,100,{s:'a',w:6});c.text('blood in',300,44,{size:14});
  c.line([[214,196],[250,286]],{s:'c',w:5});c.line([[386,196],[350,286]],{s:'c',w:5});
  c.box(252,276,96,42,{f:'cf',s:'c',w:3,r:16});c.text('bladder',300,297,{halo:0,b:1});
  const n=Math.round(c.clamp(r.flow/15,1,9));for(let i=0;i<n;i++){const k=(t*.8+i/n)%1;c.o(250+(c.rnd(i)-.5)*10,220+k*60,6,{f:'c',al:.8});c.o(350+(c.rnd(i+5)-.5)*10,220+k*60,6,{f:'c',al:.8})}
  c.box(42,236,130,40,{f:r.osm>700?'cf':'softf',s:r.osm>700?'c':'soft',w:2,r:14});c.text(r.osm>700?'dark urine':r.osm>300?'pale urine':'almost clear',107,256,{halo:0,b:1,size:15});
  c.text(`${r.day.toFixed(1)} L of urine a day`,300,336,{b:1,size:18});
  c.para(p.water?`you drank ${p.water} L today`:'you have drunk nothing today',486,250,{size:15,wide:200});
}
function neph(c,r,p,u,t){
  const y0=60;
  c.o(96,y0+20,34,{f:'af',s:'a',w:4});c.text('filter',96,y0+20,{halo:0,b:1,size:14});
  c.line([[130,y0+20],[210,y0+20]],{s:'c',w:9});
  c.line([[210,y0+20],[230,y0+120]],{s:'c',w:9});c.line([[230,y0+120],[262,y0+200]],{s:'c',w:9});
  c.line([[262,y0+200],[300,y0+200]],{s:'c',w:9});c.line([[300,y0+200],[334,y0+120]],{s:'c',w:9});
  c.line([[334,y0+120],[360,y0+30]],{s:'c',w:9});c.line([[360,y0+30],[440,y0+30]],{s:'c',w:9});
  c.line([[440,y0+30],[452,y0+230]],{s:'e',w:12});
  c.text('first tube',170,y0,{size:14});c.text('the loop',282,y0+226,{size:14});c.text('last tube',400,y0+8,{size:14});c.text('collecting tube',512,y0+96,{size:14,c:'e'});
  const ar=(x,y,d,col,lab)=>{c.arrow(x,y,x+d*30,y,{s:col,w:5});if(lab)c.text(lab,x+d*58,y,{size:13,c:col,b:1})};
  ar(200,y0+40,1,'d','water and sugar back');ar(290,y0+170,-1,'d','salt back');
  if(r.adh>.5)ar(452,y0+150,1,'d','water back');else c.text('water stays in',508,y0+170,{size:13,c:'e',b:1});
  if(r.sugarOut){c.o(452,y0+210,9,{f:'c'});c.para('sugar is left in the urine',470,y0+252,{size:15,b:1,c:'c',wide:220})}
  const n=8;for(let i=0;i<n;i++){const k=(t*.25+i/n)%1,x=96+k*380,y=y0+20+(k<.3?0:k<.5?(k-.3)*700:k<.7?140-(k-.5)*700:0);c.o(96+Math.min(1,k*1.4)*356,y0+20+Math.sin(k*9)*((k>.2&&k<.75)?120:4),6,{f:'c',al:.85})}
  c.text(`ADH ${r.adh>.7?'high':r.adh>.3?'middling':'low'} · ${r.flow.toFixed(1)} mL of urine a minute`,300,334,{b:1,size:16});
  c.para('Filtering is not choosing: everything small goes through, then the useful parts are taken back.',300,22,{size:14,c:'soft'});
}
function wall(c,r,p,u,t){
  const y=170,pores=Math.round(r.adh*6);
  c.box(0,y-26,600,52,{f:'af',al:.4,r:0});for(let x=10;x<600;x+=20){c.o(x,y-20,7,{f:'af',s:'a',w:1.5});c.o(x,y+20,7,{f:'af',s:'a',w:1.5})}
  c.text('inside the collecting tube (urine side)',12,20,{align:'left',b:1});c.text('blood side',12,300,{align:'left',b:1});
  for(let i=0;i<6;i++){const x=70+i*92,on=i<pores;
    if(on){c.box(x-16,y-30,12,60,{f:'ef',s:'e',w:3,r:5});c.box(x+4,y-30,12,60,{f:'ef',s:'e',w:3,r:5});
      for(let j=0;j<3;j++){const k=(t*.7+j/3+i*.1)%1;c.o(x,y-34+k*72,7,{f:'e'})}}
    else{c.o(x,y-70-Math.sin(t+i)*6,16,{f:'ef',s:'e',w:2.5,dash:[4,4]});i%2===0&&c.text('shut away',x+46,y-96,{size:12,c:'soft'})}}
  c.text(pores?`${pores} of 6 water doors are in the wall`:'no water doors: water stays in the urine',300,y+76,{b:1,size:17});
  c.para(r.adh>.6?'ADH is high, so the doors are put in and water goes back to the blood.':r.adh>.3?'Some ADH, so some doors.':'ADH is low, so the doors are taken away and you pass a lot of pale urine.',300,y+118,{size:15});
  c.text('ADH comes from the brain when the blood is too concentrated.',300,326,{size:14,c:'soft'});
}
const S={id:'nephron',icon:'🫘',title:'The kidney and water',line:'Drink, take a water pill, raise your blood sugar. Watch the urine change.',concept:['kidney','water-balance'],
  ask:'Change what goes in. What comes out?',point:'Everything small is filtered out, then the useful parts are taken back. ADH decides how much water comes back at the very end.',
  params:[{id:'water',label:'Water drunk today',min:0,max:4,step:.5,start:2,unit:'L'},{id:'sugar',label:'Blood sugar',min:4,max:22,step:1,start:5,unit:'mmol/L'},
    {id:'drug',label:'Medicine',options:[{v:'none',label:'None'},{v:'water',label:'A water pill'},{v:'adh',label:'No ADH at all'}],start:'none'}],run,
  views:[{id:'body',icon:'🧍',label:'Whole',draw:bodyV},{id:'nephron',icon:'🫘',label:'One nephron',draw:neph},{id:'wall',icon:'🔬',label:'Tube wall',draw:wall}],
  graph(c,r){c.chart({x:{min:0,max:6,label:'Along the nephron',ticks:[0,2,3,4,6],fmt:v=>['blood','','first','loop','up','last','urine'][Math.round(v)]||''},
    y:{min:0,max:1250,ticks:[0,300,600,900,1200],label:'How concentrated (mOsm/kg)'},bands:[{from:275,to:300,color:'df',label:'blood'}],
    lines:[{pts:r.curve,color:'a',name:'Liquid in the tube'}],marks:[{x:6,y:r.osm,color:'a',label:'urine',dx:-10,align:'right'}]})},
  graphAlt:'How concentrated the liquid is at each point along the nephron',
  chips(r,p){return[['Urine a day',r.day.toFixed(1)+' L'],['How concentrated',Math.round(r.osm)+' mOsm/kg'],['Sugar in urine',r.sugarOut?'yes':'none']]},
  say(r,p){
    if(p.drug==='adh')return'With no ADH the last tube cannot hold water back at all. People with this condition pass many litres a day and are always thirsty.';
    if(r.sugarOut)return'The tube can only take back so much sugar a minute. Above about 10 mmol/L in the blood, the rest spills into the urine. That is the old way diabetes was found.';
    if(p.drug==='water')return'The water pill stops some salt being taken back. Water follows salt, so more of both leave in the urine.';
    if(r.adh>.8)return'You have drunk little, so ADH is high: the water doors go into the last tube and most water goes back to the blood.';
    if(r.adh<.25)return'You have drunk a lot, so ADH is low: the doors come out and the extra water leaves as pale urine.';
    return'A middling amount of ADH. The kidney is holding the blood steady.'},
  guess:{q:'You drink two large glasses of water. What does the kidney do?',choices:['Makes the same urine as before','Sends out the extra water','Stores the water for later'],answer:1,from:{water:1},to:{water:4},view:'body',why:'The kidney does not store water. If the blood becomes too watery, ADH falls, the water doors come out of the last tube, and the extra water leaves as pale urine.'},
  goals:[{goal:'Make very dilute urine: under 200 mOsm/kg, without medicine.',use:['water','drug'],set:{},view:'wall',concept:'water-balance',check:(r,p)=>p.drug!=='none'?'used-medicine':r.osm<200?true:'too-strong',
      hints:{'used-medicine':['Medicines do this too, but the goal is to do it yourself.','Set the medicine back to none and use the other slider.'],'too-strong':['Still quite concentrated. What makes ADH fall?','Drink more and watch the water doors come out of the wall.']},win:'Plenty of water means low ADH, no water doors, and pale urine.'},
    {goal:'Get sugar to show up in the urine.',use:['sugar'],set:{},view:'nephron',concept:'kidney',check:(r,p)=>r.sugarOut?true:p.sugar>8?'nearly':'too-low',
      hints:{'too-low':['None in the urine yet. The tube takes all of it back at normal levels.','Raise the blood sugar well past normal and watch the last tube.'],'nearly':['Very close. The carriers are nearly full.','One or two steps more. Above about 10 mmol/L the carriers cannot keep up.']},win:'The carriers have a top speed. Past about 10 mmol/L the extra sugar spills into the urine.'},
    {goal:'Pass more than 8 L of urine a day without drinking more than 2 L.',use:['drug','water'],set:{},view:'body',concept:'water-balance',check:(r,p)=>p.water>2?'drank-more':r.day>8?true:'not-enough',
      hints:{'drank-more':['Keep what you drink at 2 L or less. Something else must stop the water coming back.','Put the water back to 2 L and look at the medicines.'],'not-enough':['Still a normal amount of urine. Which medicine stops the last tube holding water?','Try each medicine and watch the water doors in the tube wall.']},win:'With no ADH the doors never go in. People with this lose litres a day, however little they drink.'}],
  real:{text:['Real values: about 125 mL is filtered every minute, roughly 180 L a day, and about 99% is taken back, leaving 1 to 2 L of urine. Sugar starts to appear in urine at a blood level around 10 mmol/L. Urine runs from about 50 to 1200 mOsm/kg; blood stays near 290.','For show: this is one nephron standing for about a million of them, and the way ADH, the water pill and sugar are added together here is simplified.'],
    sources:[['OpenStax Anatomy and Physiology 2e: physiology of urine formation','https://openstax.org/books/anatomy-and-physiology-2e/pages/25-6-tubular-reabsorption'],['NIDDK: your kidneys and how they work','https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work'],['NIDDK: diabetes insipidus','https://www.niddk.nih.gov/health-information/kidney-disease/diabetes-insipidus']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
