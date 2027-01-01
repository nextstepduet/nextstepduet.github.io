(()=>{
/* Minutes after a meal. Glucose in mmol/L; hormones as multiples of the fasting level. A small teaching model, tuned to published normal ranges. */
const H=300;
function run(p){
  const b=p.beta/100,s=p.listen/100,f=G=>18.5*G**4/(G**4+10.2**4),N0=G=>Math.max(.45,2/(1+(G/5)**3)),given=t=>p.dose*(.25+.75*(t>0?t/60*Math.exp(1-t/60):0));
  let G=5,I=1,N=1;const gl=[],ins=[],glu=[],flows=[];
  const step=t=>{const ra=t>0?p.meal*.8*5.55/15*t/1225*Math.exp(-t/35):0,liver=.05*N/(.5+.5*I*s),brain=.028*G/(G+.6)*1.12,muscle=.005*s*I*G,urine=.0035*Math.max(0,G-10);
    G=Math.max(1,G+ra+liver-brain-muscle-urine);I+=(b*f(G)+given(t)-I)/14;N+=(N0(G)/(.7+.3*Math.min(3,I*s))-N)/14;return{ra,liver,muscle,urine}};
  for(let i=0;i<1500;i++)step(0);
  for(let t=0;t<=H;t++){const x=step(t);if(t%3===0){gl.push([t,G]);ins.push([t,I]);glu.push([t,N]);flows.push(x)}}
  const v=gl.map(x=>x[1]);const top=a=>a.reduce((m,x)=>x[1]>m[1]?x:m)[0];
  return{gl,ins,glu,flows,peak:Math.max(...v),low:Math.min(...v),end:v.at(-1),start:v[0],late:v.slice(60),tG:top(gl),tI:top(ins)};
}
const at=(r,u)=>{const i=Math.round(u*100);return{G:r.gl[i][1],I:r.ins[i][1],N:r.glu[i][1],...r.flows[i]}};
const word=G=>G<3.9?'low':G<=7.8?'in the normal range':G<=11?'raised':'high';
const drop=(c,x,y,k=1)=>{const q=[];for(let i=0;i<6;i++)q.push([x+Math.cos(i*1.047)*7*k,y+Math.sin(i*1.047)*7*k]);c.line(q,{f:'cf',s:'c',w:2,close:true})};
const ins=(c,x,y,k=1)=>c.o(x,y,6*k,{f:'a'}),gcg=(c,x,y,k=1)=>c.line([[x,y-7*k],[x+7*k,y+5*k],[x-7*k,y+5*k]],{f:'b',close:true});
function body(c,r,p,u,t){
  const s=at(r,u);
  c.box(20,150,560,46,{f:'af',s:'a',w:3,r:23});const n=Math.round(s.G*4);for(let i=0;i<n;i++)drop(c,30+((c.rnd(i)*540+t*22)%540),160+c.rnd(i+70)*27);
  for(let i=0;i<Math.min(16,s.I*3);i++)ins(c,30+((c.rnd(i+300)*540+t*22)%540),158+c.rnd(i+370)*30);for(let i=0;i<Math.min(12,s.N*3);i++)gcg(c,30+((c.rnd(i+500)*540+t*22)%540),158+c.rnd(i+570)*30);
  const part=(x,y,w,h,e,l,o)=>{c.box(x,y,w,h,{f:o,s:'line',w:2,r:18});c.x.save();c.x.font='30px system-ui';c.x.textAlign='center';c.x.textBaseline='middle';c.x.fillText(e,x+w/2,y+h/2-9);c.x.restore();c.text(l,x+w/2,y+h-13,{halo:0,size:14})};
  part(40,20,130,78,'🍞','gut','card');part(235,20,130,78,'','pancreas','card');c.path('M-42 6 Q-44 -14 -22 -13 Q0 -10 22 -14 Q46 -16 40 -4 Q24 4 2 4 Q-14 6 -22 14 Q-38 18 -42 6Z',{x:300,y:48,f:'cf',s:'c',w:2.5});part(430,20,130,78,'🧠','brain','card');part(100,244,130,78,'','liver stores','card');c.path('M-40 6 Q-44 -18 -14 -18 Q22 -20 42 -10 Q40 2 16 6 Q2 18 -20 18 Q-38 18 -40 6Z',{x:165,y:272,f:'af',s:'a',w:2.5});part(370,244,130,78,'💪','muscle','card');
  const ar=(x,y1,y2,v,s)=>{if(v>.004)c.arrow(x,y1,x,y2,{s,w:c.clamp(v*60,2.5,13)})};
  ar(105,102,150,s.ra,'c');c.arrow(495,150,495,102,{s:'c',w:2.5});
  ar(140,240,200,s.liver,'c');ar(435,200,240,s.muscle,'c');
  if(s.I>.05){ins(c,285,112);ins(c,285,126);c.text('insulin '+s.I.toFixed(1)+'×',278,122,{align:'right',c:'a',size:14,b:1})}gcg(c,315,112);gcg(c,315,128);c.text('glucagon '+s.N.toFixed(1)+'×',326,122,{align:'left',c:'b',size:14,b:1});
}
function islet(c,r,p,u,t){
  const s=at(r,u),live=Math.round(13*p.beta/100);c.box(20,250,560,70,{f:'af',s:'a',w:3,r:30});c.text('blood',70,300,{c:'a',halo:'af'});for(let i=0;i<s.G*4;i++)drop(c,110+((c.rnd(i)*450+t*20)%450),262+c.rnd(i+70)*46);
  let b=0;for(let i=0;i<20;i++){const row=Math.floor(i/7),x=70+(i%7)*76+(row%2)*30,y=62+row*62,alpha=i%7===(row*2+1)%7||i===18||i===12;if(x>575)continue;
    if(alpha){c.o(x,y,29,{f:'bf',s:'b',w:3});c.text('α',x,y,{size:20,b:1,halo:0});const n=s.N*1.4;for(let j=0;j<n;j++){const z=(t*.35+c.rnd(i*9+j))%1;gcg(c,x+Math.sin(j*3+i)*20,y+20+z*(230-y),.8)}}
    else{const ok=b++<live;c.o(x,y,29,{f:ok?'af':'softf',s:ok?'a':'soft',w:3,dash:ok?null:[4,5]});c.text(ok?'β':'lost',x,y,{size:ok?20:14,b:1,halo:0,c:ok?'ink':'soft'});if(ok)for(let j=0;j<Math.min(7,s.I*100/Math.max(20,p.beta));j++){const z=(t*.35+c.rnd(i*9+j+50))%1;ins(c,x+Math.sin(j*2+i)*20,y+20+z*(230-y),.8)}}}
  c.text('● insulin',480,18,{c:'a',b:1});c.text('▲ glucagon',350,18,{c:'b',b:1});
}
function muscle(c,r,p,u,t){
  const s=at(r,u),L=p.listen/100,act=c.clamp(s.I*L/5),gates=Math.round(6*c.clamp(act*1.5+.08)),y=150;
  c.box(0,y,600,200,{f:'cf',r:0,al:.45});c.box(0,y-9,600,18,{f:'af',s:'a',w:2.5,r:0});
  for(let i=0;i<s.G*3.2;i++){const[a,b]=c.wob(i,t,6);drop(c,16+c.rnd(i*2)*568+a,26+c.rnd(i*2+1)*76+b,1.1)}
  for(let i=0;i<Math.min(14,s.I*2);i++){const[a,b]=c.wob(i+80,t,6);ins(c,20+c.rnd(i*2+300)*560+a,26+c.rnd(i*2+301)*70+b)}
  for(let i=0;i<4;i++){const x=70+i*153,deaf=i>=Math.round(4*L),hit=!deaf&&i/4<c.clamp(s.I/3);c.line([[x-14,y-34],[x-14,y-18],[x,y-10],[x+14,y-18],[x+14,y-34]],{s:deaf?'soft':'b',w:6});c.line([[x,y-10],[x,y+24]],{s:deaf?'soft':'b',w:6,dash:deaf?[4,7]:null});if(hit){ins(c,x,y-26,1.4);for(let j=0;j<3;j++)c.o(x,y+34+((t*30+j*14)%42),3.5,{f:'b'})}else if(deaf&&s.I>.1)ins(c,x,y-26,1.4);if(deaf)c.text('no reply',x,y+44,{size:14,c:'soft'})}
  for(let i=0;i<6;i++){const on=i<gates,x=122+(i%3)*153+(i>2?46:0),yy=on?y:y+118+Math.sin(t+i)*4;if(!on)c.o(x,yy,25,{f:'card',s:'e',w:2});c.box(x-13,yy-15,9,30,{f:'ef',s:'e',w:2.5,r:4});c.box(x+4,yy-15,9,30,{f:'ef',s:'e',w:2.5,r:4});if(on)for(let j=0;j<3;j++){const z=(t*.4+j/3+i*.13)%1;c.x.save();c.x.beginPath();c.x.rect(x-60,y-50,120,185);c.x.clip();drop(c,x+Math.sin(z*7+i)*(z>.4?14*z:0),y-44+z*150,.8);c.x.restore()}}
  c.text('blood side',8,14,{align:'left',b:1});c.text('inside the muscle cell',8,326,{align:'left',b:1});c.text(gates+' of 6 sugar gates in place',440,326,{c:'e',b:1});
}
const S={id:'sugar',icon:'🍞',title:'Blood sugar: up, down, steady',line:'Eat a meal, then watch insulin and glucagon pull sugar back.',concept:['blood-sugar','homeostasis','hormones'],
  ask:'Eat something. How does the body bring sugar back?',point:'High sugar brings insulin, which opens gates in muscle. Low sugar brings glucagon, which lets the liver give sugar back. Each one undoes the change.',
  params:[{id:'meal',label:'Carbohydrate in the meal',min:0,max:120,step:5,start:60,unit:'g'},{id:'beta',label:'Insulin-making cells working',min:0,max:100,step:10,start:100,unit:'%'},{id:'listen',label:'How well cells listen to insulin',min:20,max:100,step:10,start:100,unit:'%'},{id:'dose',label:'Extra insulin given',min:0,max:10,step:1,start:0,fmt:v=>v?'level '+v:'none'}],
  time:{max:H,unit:'min',label:'Time after eating',play:9},run,
  views:[{id:'body',icon:'🧍',label:'Body',draw:body},{id:'islet',icon:'🔴',label:'Pancreas cells',draw:islet},{id:'muscle',icon:'🔬',label:'Muscle gate',draw:muscle}],
  graph(c,r,p,u){const top=Math.max(16,Math.ceil(r.peak/4)*4+2);c.chart({x:{min:0,max:H,ticks:[0,60,120,180,240,300],label:'Minutes after eating'},y:{min:0,max:top,ticks:[0,4,8,12,16,20,24,28].filter(v=>v<=top),label:'mmol/L'},bands:[{from:4,to:7.8,color:'df',label:'normal'}],lines:[{pts:r.ins,color:'a',dash:[7,5],w:2.5,name:'Insulin (×)'},{pts:r.glu,color:'b',dash:[2,5],w:2.5,name:'Glucagon (×)'},{pts:r.gl,color:'c',name:'Sugar (mmol/L)'}],cursor:u*H,marks:[{x:u*H,y:at(r,u).G,color:'c'}]})},
  graphAlt:'Blood sugar, insulin and glucagon over five hours',
  chips(r,p,u){const s=at(r,u);return[['Blood sugar',s.G.toFixed(1)+' mmol/L','('+word(s.G)+')'],['Highest',r.peak.toFixed(1)],['Lowest',r.low.toFixed(1)]]},
  say(r,p,u){const s=at(r,u),i=Math.round(u*100),d=r.gl[Math.min(100,i+3)][1]-r.gl[Math.max(0,i-3)][1];
    if(s.G<3.9)return'Too low. The brain runs on sugar, so this is an emergency in real life. Glucagon tells the liver to let sugar out.';
    if(p.beta<=10&&!p.dose)return'Hardly any insulin. Sugar stays in the blood, and the muscle gates stay inside the cell.';
    if(p.listen<=50&&s.G>7.8)return'Insulin is there, but the cells answer weakly. The pancreas has to make more.';
    if(d>.12)return'Sugar is coming in from the gut. Insulin starts to rise.';if(d<-.12)return'Insulin has opened the gates in muscle. The liver keeps its sugar. The level falls.';
    return s.G>8?'Sugar stays above the normal range.':'Steady. A little insulin and a little glucagon hold it there.'},
  guess:{q:'You eat two slices of bread. What does the sugar in healthy blood do over the next five hours?',choices:['Rises and stays high','Rises, then comes back','Does not change'],answer:1,from:{meal:0},to:{meal:30},view:'body',why:'Sugar goes up, insulin follows it, and the level comes back. A change that switches on its own undoing is called negative feedback.'},
  goals:[{goal:'No insulin-making cells (type 1 diabetes). Get sugar into the green band by hour 3, never below 3.9.',use:['dose','meal'],set:{beta:0,meal:60},view:'body',concept:'blood-sugar',check:(r,p)=>r.low<3.9?'too-low':p.meal<30?'no-meal':r.late.every(v=>v<=7.8)?true:'too-high',
      hints:{'too-high':['Sugar cannot get out of the blood. What is missing that opens the gates?','Raise the extra insulin one step at a time and watch the last two hours.'],'too-low':['Now there is too much insulin for this meal. Which way will you go?','Insulin and food must match. Change one of them by a single step.'],'no-meal':['People still need to eat. Keep the meal at 30 g or more.','Put the meal back, then match it with insulin.']},win:'Insulin and food matched. Real treatment is set by a care team; here you saw why it needs both.'},
    {goal:'These cells listen poorly (40%). Keep the highest sugar under 9, with a meal of at least 20 g.',use:['meal','listen'],set:{listen:40,meal:100},view:'muscle',concept:'hormones',check:(r,p)=>p.meal<20?'no-meal':p.listen!==40?'changed-cells':r.peak<9?true:'too-high',
      hints:{'too-high':['The gates open slowly. What if less sugar arrives at once?','Which of the two sliders is about what comes in?'],'no-meal':['A body needs food. Keep at least 20 g.','Go for a smaller meal, not an empty plate.'],'changed-cells':['Nice idea, and exercise really does help. For this goal leave the cells at 40%.','Put listening back to 40% and use the other slider.']},win:'A smaller load gives slow gates time to cope. Exercise also helps cells take in sugar.'},
    {goal:'Move the time to the moment when insulin is highest.',use:['time'],set:{meal:80},at:0,view:'islet',concept:'homeostasis',check:(r,p,u)=>Math.abs(u*H-r.tI)<=8?true:u*H<r.tI?'too-early':'too-late',
      hints:{'too-early':['Insulin is still rising here. Go on a little.','Follow the dashed insulin line. Does it peak with sugar, or after it?'],'too-late':['Insulin is already falling. Go back a little.','Look for the top of the dashed line, not the end of it.']},win:'Insulin peaks a little after sugar. The answer always follows the change.'}],
  real:{text:['Real values: fasting sugar about 4 to 6 mmol/L, and under 7.8 two hours after a test drink of sugar; under 3.9 counts as low. The model is tuned so a healthy meal curve stays in those ranges.','For show: the hormone levels (× the fasting level), the timing and the "extra insulin" steps. They are not doses. Do not use this to make choices about medicine.','Type 1 diabetes is not caused by eating sugar. The immune system destroys the insulin-making cells.'],
    sources:[['NIDDK: diabetes tests and diagnosis','https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis'],['NIDDK: low blood glucose','https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia'],['OpenStax Anatomy and Physiology 2e: the pancreas','https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
