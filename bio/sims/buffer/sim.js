(()=>{
/* Acid dripped into one litre of pure water and one litre of blood, side by side.
   Water: nothing catches H+. Charge balance [H+] = [Cl-] + Kw/[H+] gives h = (a + sqrt(a^2 + 4Kw))/2, Kw = 1e-14 (25 C).
   Blood: only the carbonic acid / bicarbonate pair is modelled, as an open system: the lungs hold dissolved CO2 at
     [CO2] = 0.03 mmol/L per mm Hg x PCO2, and PCO2 = 40 mm Hg x (resting breathing / breathing)  (alveolar ventilation rule).
   Henderson-Hasselbalch for blood: pH = 6.1 + log10([HCO3-] / (0.03 x PCO2)), so K1 = 10^-6.1.
   To stay right after the bicarbonate is used up, it is solved with charge balance instead of assuming HCO3- = start - acid:
     [Na+] + [H+] = [Cl-] + [HCO3-] + [OH-],  [Na+] = B (bicarbonate at the start), [Cl-] = a (acid added), [HCO3-] = K1[CO2]/[H+]
     =>  h^2 + (B - a) h - (K1[CO2] + Kw) = 0.   Kw = 10^-13.6 at 37 C. Carbonate (pK2 10.3) is ignored: under 1% below pH 8.3.
   Check: B = 24 mmol/L, PCO2 = 40 -> ratio 20 to 1 -> pH 7.40.
   Sources: OpenStax Anatomy and Physiology 2e 26.4 (20:1) and 26.5 (normal 7.35-7.45, below 7.0 can be fatal);
            Henderson-Hasselbalch with pK 6.1 and 0.03: Merck Manual clinical calculator; StatPearls NBK507807.
   Nothing here is random: the dots sit at fixed made-up places, so the picture is the same every time. */
const K1=10**-6.1,SOL=0.03e-3,KW=1e-14,KW37=10**-13.6,REST=40;
const pco2=b=>REST*100/b,pH=h=>-Math.log10(h),r2=v=>Math.round(v*100)/100;
const waterH=a=>{const x=a/1000;return(x+Math.sqrt(x*x+4*KW))/2};
const bloodH=(a,B,pc)=>{const d=(B-a)/1000,k=K1*SOL*pc+KW37,q=Math.sqrt(d*d+4*k);return d>0?2*k/(d+q):(q-d)/2};
const word=v=>v<7?'life at risk':v<7.35?'too acidic':v<=7.45?'normal':'too basic';
function run(p){
  const pc=pco2(p.breath),h=bloodH(p.acid,p.buf,pc),hw=waterH(p.acid),co2=SOL*pc*1000,hco3=K1*SOL*pc/h*1000,Lw=[],Lb=[],Lr=[];
  for(let a=0;a<=30.001;a+=.25){Lw.push([a,pH(waterH(a))]);Lb.push([a,pH(bloodH(a,p.buf,pc))]);Lr.push([a,pH(bloodH(a,p.buf,REST))])}
  const b=r2(pH(h));
  return{pc,co2,b0:r2(pH(bloodH(0,p.buf,pc))),hco3,ratio:hco3/co2,w:pH(hw),b,word:word(b),times:hw/1e-7,left:Math.max(0,p.buf-p.acid),free:Math.max(0,p.acid-p.buf),Lw,Lb,Lr}}
const big=n=>Number(n.toPrecision(2)).toLocaleString('en-US');
let zoom=false; // the Lungs view looks closely at blood; the other two compare with water

function plus(c,x,y,r=6){c.o(x,y,r,{f:'cf',s:'c',w:2});c.line([[x-r*.5,y],[x+r*.5,y]],{s:'c',w:2});c.line([[x,y-r*.5],[x,y+r*.5]],{s:'c',w:2})}
function beakers(c,r,p,u,t){
  zoom=false;const gy=v=>300-(c.clamp(v,1,8)-1)*37;
  // one tall scale in the middle, a pointer from each beaker
  c.box(296,gy(8),8,gy(1)-gy(8),{f:'softf',s:'line',w:1.5,r:4});
  for(let v=1;v<=8;v++){c.line([[291,gy(v)],[309,gy(v)]],{s:'soft',w:1.5});if(!c.small||v%2)c.text(String(v),300,gy(v),{size:12,c:'soft'})}
  c.text('pH',300,18,{size:14,b:1});
  const one=(x,name,v,fill,line,sub,n,side)=>{
    c.box(x-71,142,142,150,{f:fill,r:[0,0,12,12],al:fill==='a'?.3:1});
    c.line([[x-75,108],[x-75,284],[x-65,294],[x+65,294],[x+75,284],[x+75,108]],{s:'soft',w:4});
    c.o(x,11,8,{f:'cf',s:'c',w:2});c.box(x-6,16,12,30,{f:'cf',s:'c',w:2,r:4});c.line([[x-4,47],[x,58],[x+4,47]],{f:'c',s:'c',w:2,close:true});
    if(p.acid>0)for(let i=0;i<2;i++){const k=(t*.7+i*.5)%1;c.o(x,66+k*70,4.5,{f:'c',al:.9})}
    for(let i=0;i<n;i++){const[a,b]=c.wob(i+side*40,t,3);plus(c,x-58+c.rnd(i*2+side*7)*116+a,156+c.rnd(i*2+1+side*7)*58+b)}
    c.box(x-66,228,132,58,{f:'card',s:'soft',w:2,r:10});c.text('pH '+v.toFixed(2),x,246,{size:22,b:1,halo:0});c.text(sub,x,271,{size:13,halo:0,c:'soft'});
    c.text(name,x,318,{size:16,b:1});
    const y=gy(v),x1=300-side*62,x2=300-side*12;c.line([[x1,y],[x2,y]],{s:line,w:2,dash:[3,4]});c.line([[x2,y],[x2+side*11,y-7],[x2+side*11,y+7]],{f:line,s:line,w:1,close:true})};
  one(135,'Pure water',r.w,'ef','e',p.acid>0?(c.small?'×'+big(r.times)+(r.times<1e5?' H⁺':''):big(r.times)+'× H⁺'):'neutral',Math.min(30,Math.round((7-r.w)*6)),-1);
  one(465,'Blood',r.b,'a','a',r.word,c.clamp(Math.round((7.4-r.b)*6),0,30),1);
  const used=p.buf-r.left;if(used>0){for(let i=0;i<Math.min(9,Math.ceil(used/3));i++){const k=(t*.22+c.rnd(i+70))%1;c.o(400+c.rnd(i+80)*130,222-k*74,5,{s:'soft',w:2,al:1-k*.6})}c.text('CO₂',510,124,{size:13,c:'soft'})}
  c.text('acid',172,30,{size:13,c:'c',b:1});
}
function pair(c,r,p,u,t){
  zoom=false;const B=p.buf,left=Math.ceil(r.left),nf=Math.min(30,Math.ceil(r.free));
  c.text(`${r.left} of ${B} bicarbonate (HCO₃⁻) left`,300,26,{size:17,b:1});
  for(let i=0;i<B;i++){const x=47+(i%12)*46,y=76+Math.floor(i/12)*44;
    if(i<left){c.o(x,y,15,{f:'ef',s:'e',w:2.5});c.line([[x-6,y],[x+6,y]],{s:'e',w:3})}
    else{const k=(t*.3+c.rnd(i))%1;c.o(x,y,15,{s:'soft',w:1.5,dash:[3,4]});c.o(x+(c.rnd(i+9)-.5)*10,y+6-k*22,5,{s:'soft',w:2,al:1-k*.7})}}
  c.box(20,206,560,92,{f:'softf',s:'line',w:1.5,r:14});c.text('free H⁺',32,222,{size:13,align:'left',c:'soft',halo:0});
  if(nf)for(let i=0;i<nf;i++){const[a,b]=c.wob(i,t,4);plus(c,44+c.rnd(i*2+300)*510+a,244+c.rnd(i*2+301)*42+b,7)}
  else c.text(p.acid>0?'almost none: bicarbonate caught it':'no acid yet',300,264,{size:15,halo:0});
  if(nf)c.text(r.free+' not caught',568,222,{size:13,align:'right',b:1,c:'c',halo:0});
  c.text('H⁺ + HCO₃⁻ → CO₂ + H₂O',300,320,{size:15});
}
function lungs(c,r,p,u,t){
  zoom=true;const k=1+.05*Math.sin(t*1.6*p.breath/100),n=Math.round(p.breath/25);
  for(let i=0;i<n;i++){const z=(t*.25*p.breath/100+i/n)%1;c.o(150+(c.rnd(i+5)-.5)*70*z,62-z*46,5,{s:'c',w:2,al:1-z*.8})}
  c.text('CO₂ out',62,34,{size:13,c:'c',b:1});
  c.line([[150,66],[150,118]],{s:'soft',w:12});c.line([[112,150],[150,118],[188,150]],{s:'soft',w:8});
  c.el(100,190,44*k,76*k,{f:'af',s:'a',w:4},.12);c.el(200,190,44*k,76*k,{f:'af',s:'a',w:4},-.12);
  c.text(`breathing ${p.breath}%`,150,292,{size:16,b:1});c.text(p.breath>100?'fast and deep':p.breath<100?'slow and shallow':'at rest',150,317,{size:13,c:'soft'});
  const x=300,w=v=>Math.max(3,v/36*270),q=r.ratio;
  c.text('bicarbonate '+r.hco3.toFixed(1)+' mmol/L',x,64,{size:15,b:1,align:'left',c:'e'});c.box(x,80,w(r.hco3),24,{f:'ef',s:'e',w:2,r:6});
  c.text('CO₂ '+r.co2.toFixed(2)+' mmol/L',x,134,{size:15,b:1,align:'left',c:'c'});c.box(x,150,w(r.co2),24,{f:'cf',s:'c',w:2,r:3});
  c.text((q>=10?Math.round(q):q>=.05?q.toFixed(1):'0')+' to 1',x,212,{size:22,b:1,align:'left'});c.text('normal is 20 to 1',x,241,{size:13,align:'left',c:'soft'});
  c.text('pH '+r.b.toFixed(2),x,282,{size:22,b:1,align:'left'});c.text(r.word,x,311,{size:14,align:'left',c:'soft'});
}
const S={id:'buffer',icon:'🧪',title:'Buffers: holding the pH steady',line:'Drip acid into water and into blood. See what catches it, and where that stops.',concept:['ph-buffers','water'],
  ask:'Add acid to both. Which one holds its pH?',point:'A buffer is a pair: one part catches extra H⁺, the other can give it back. Blood holds its pH because bicarbonate catches acid and the lungs carry the CO₂ away. It only works until the bicarbonate is gone.',
  params:[{id:'acid',label:'Acid added to each litre',min:0,max:30,step:.5,start:0,unit:'mmol'},
    {id:'breath',label:'Breathing',min:50,max:200,step:5,start:100,unit:'% of resting'},
    {id:'buf',label:'Bicarbonate in the blood at the start',min:4,max:36,step:2,start:24,unit:'mmol/L'}],
  run,
  views:[{id:'beakers',icon:'🧪',label:'Side by side',draw:beakers},{id:'pair',icon:'🔬',label:'Buffer pair',draw:pair},{id:'lungs',icon:'🫁',label:'Lungs',draw:lungs}],
  graph(c,r,p){const a=p.acid,far=a>25,lab=(v,dy)=>({dx:far?-12:12,align:far?'right':'left',dy,label:v.toFixed(2)}),over=v=>far?{dx:0,align:'center',dy:-16,label:v.toFixed(2)}:lab(v,-12),X={min:0,max:30,ticks:[0,10,20,30],label:'Acid added (mmol in a litre)'};
    if(zoom)c.chart({x:X,y:{min:6.8,max:7.8,ticks:[6.8,7,7.2,7.6,7.8],fmt:v=>v.toFixed(1),label:'Blood pH'},bands:[{from:7.35,to:7.45,color:'df',label:'normal 7.35 to 7.45'}],
      lines:[...(p.breath!==100?[{pts:r.Lr,color:'soft',dash:[3,5],w:2,name:'Resting breathing'}]:[]),{pts:r.Lb,color:'a',name:'Blood now'}],cursor:a,
      marks:[{x:a,y:c.clamp(r.b,6.8,7.8),color:'a',...lab(r.b,r.b>7.6?12:-12)}]});
    else c.chart({x:X,y:{min:1,max:9.5,ticks:[1,3,5,7],label:'pH'},lines:[{pts:r.Lw,color:'e',dash:[7,4],name:'Water'},{pts:r.Lb,color:'a',name:'Blood'}],cursor:a,
      marks:[{x:a,y:r.w,color:'e',...lab(r.w,a<.5?12:-11)},{x:a,y:r.b,color:'a',...over(r.b)}]})},
  graphAlt:'pH of water and of blood as acid is added',
  chips(r,p){return[['Water pH',r.w.toFixed(2)],['Blood pH',r.b.toFixed(2),r.word],['Bicarbonate left',r.hco3.toFixed(r.hco3<1?2:1)+' mmol/L'],['CO₂ in blood',Math.round(r.pc)+' mm Hg']]},
  say(r,p){const a=p.acid,b=r.b.toFixed(2),moved=S.touched==='breath'&&p.breath!==100,body=r.word==='life at risk'?'so acidic that life is at risk':r.word+' for a body';
    if(r.free)return`${moved?'Breathing cannot fix this: the':'The'} bicarbonate is gone. Nothing catches the extra acid, so blood plunges the way pure water did: pH ${b}.`;
    if(a&&!r.left)return`The last bicarbonate has just been used. This is the edge: the blood pH has dropped off a cliff, to ${b}.`;
    if(moved)return p.breath>100?`Faster breathing carries off more CO₂. Less CO₂ means less carbonic acid, so the blood pH goes up, to ${b}.`:`Slow breathing keeps CO₂ in. CO₂ and water make carbonic acid, so the blood pH goes down, to ${b}.`;
    if(!a)return`No acid yet. Water is at pH 7.00 and blood at ${b}${r.word==='normal'?'':', '+body}. Blood holds ${p.buf} of bicarbonate, ready to catch H⁺.`;
    if(r.word==='normal')return`Water fell to pH ${r.w.toFixed(2)}: ${big(r.times)} times more H⁺. Blood only went from ${r.b0.toFixed(2)} to ${b}, because bicarbonate caught the acid.`;
    return`Bicarbonate is still catching acid: ${r.left} of ${p.buf} is left. Blood went from ${r.b0.toFixed(2)} to ${b}, ${body}.`},
  guess:{q:'The same small amount of acid goes into pure water and into blood. What happens to the pH?',choices:['Both fall by about the same amount.','Water falls a lot. Blood hardly moves.','Blood falls more than water.'],answer:1,from:{},to:{acid:2},view:'beakers',
    why:'Water fell from pH 7 to 2.7. That is 20,000 times more free H⁺. Blood went from 7.40 to 7.36: its bicarbonate caught almost every H⁺ and turned it into CO₂ and water. Something that soaks up acid like this is called a buffer.'},
  goals:[{goal:'Make the water 10,000 times more acidic than pure water.',use:['acid'],set:{},view:'beakers',concept:'ph-buffers',check:(r,p)=>p.acid===1?true:p.acid<1?'too-little':p.acid>=10?'scale-as-amount':'too-much',
      hints:{'too-little':['The label on the water shows how many times more H⁺ there is. It is not at 10,000 yet.','Each whole step down the pH scale means ten times more H⁺. How many steps make 10,000?'],
        'too-much':['A little past it. 10,000 is 10 × 10 × 10 × 10. How many whole pH steps below 7 is that?','Count four whole steps down from 7. Which pH should the water show?'],
        'scale-as-amount':['That is far more than 10,000 times. On the pH scale a huge change in H⁺ is a small change in the number.','pH 6 is ten times more acidic than pH 7, not a little more. So where is 10,000 times?']},
      win:'pH 3 is four steps below 7, and each step is ten times. A tiny amount of acid did it, because water has nothing to catch H⁺.'},
    {goal:'Keep adding acid to the blood. Find the point where the buffer is used up.',use:['acid'],set:{},view:'pair',concept:'ph-buffers',check:(r,p)=>p.acid===p.buf?true:p.acid>p.buf?'past-it':r.word==='normal'?'still-normal':'still-catching',
      hints:{'still-normal':['The pH has hardly moved, so the buffer is still doing its job. Keep going.','Watch the bicarbonate circles. What happens to the pH when the last one is gone?'],
        'still-catching':['The pH has left the normal range, but look: bicarbonate is still catching acid. The buffer is weaker, not used up.','One H⁺ uses up one bicarbonate. How much acid would use up all of it?'],
        'past-it':['You are past the edge. There is free H⁺ now that nothing caught.','Slide back to where the last bicarbonate goes and free H⁺ is just about to appear.']},
      win:'One H⁺ uses one bicarbonate, so 24 of acid empties 24 of buffer. After that, blood has no more protection than water. Every buffer has a limit.'},
    {goal:'Acid has pushed this blood down to pH 7.22. Use breathing alone to bring it back to normal.',use:['breath'],set:{acid:8},view:'lungs',concept:'ph-buffers',check:(r,p)=>r.word==='normal'?true:r.b>7.45?'too-much':p.breath<100?'slower':'too-little',
      hints:{'slower':['Slow breathing keeps CO₂ in the blood. CO₂ and water make carbonic acid. Is that what you want?','The pH went further down. Which way must CO₂ go for the pH to rise?'],
        'too-little':['Still too acidic. The ratio of bicarbonate to CO₂ sets the pH. Bicarbonate is low, so what must happen to CO₂?','Normal is about 20 to 1. Get rid of CO₂ until the ratio is back near that.'],
        'too-much':['Now too much CO₂ has left and the blood is too basic. Which way should the breathing go?','Ease the breathing back until the ratio is near 20 to 1.']},
      win:'Deep, fast breathing blows off CO₂, so the ratio returns to about 20 to 1 even with less bicarbonate. People with too much acid in their blood really do breathe like this, though it rarely gets them all the way back.'}],
  real:{text:['Real values: normal blood has about 24 mmol/L of bicarbonate and CO₂ at 40 mm Hg, which is 1.2 mmol/L dissolved. That is 20 to 1 and gives pH 7.40. Normal is 7.35 to 7.45, and staying below 7.0 can kill. The pH comes from the Henderson-Hasselbalch rule with pK 6.1, solved with charge balance so it still holds after the bicarbonate is gone. Breathing sets the CO₂: twice the breathing, half the CO₂.',
      'Left out: proteins, haemoglobin and phosphate also catch H⁺, and the kidneys slowly make new bicarbonate, so a real body can take somewhat more acid than this. A real body also speeds up its breathing by itself, and that alone usually brings the pH only part of the way back. Here the lungs keep CO₂ level however fast acid arrives. The water is pure, at 25 °C, with no CO₂ dissolved in it. The acid is a strong one that lets go of all its H⁺. In the buffer pair, one circle stands for 1 mmol/L. The H⁺ dots in the beakers follow the pH steps, not the true count, and the bubbles are for show.'],
    sources:[['OpenStax Biology 2e: water, pH and buffers','https://openstax.org/books/biology-2e/pages/2-2-water'],['OpenStax Anatomy and Physiology 2e: acid-base balance','https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance'],['OpenStax Anatomy and Physiology 2e: disorders of acid-base balance','https://openstax.org/books/anatomy-and-physiology-2e/pages/26-5-disorders-of-acid-base-balance'],['NCBI Bookshelf: physiology, acid base balance','https://www.ncbi.nlm.nih.gov/books/NBK507807/'],['Merck Manual: Henderson-Hasselbalch equation','https://www.merckmanuals.com/professional/multimedia/clinical-calculator/henderson-hasselbalch-equation']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
