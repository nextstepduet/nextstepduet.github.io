(()=>{
/* Two gene switches of E. coli, at steady state: the lac operon (genes to use lactose) and the trp operon (genes to make tryptophan).
   Model: the standard "occupancy" picture of a promoter (Bintu et al. 2005, Transcriptional regulation by the numbers: models).
     reading rate = promoter strength / (1 + w),   w = REP x (fraction of repressors able to grip the operator)
     the operator is blocked w/(1+w) of the time, free 1/(1+w) of the time.
   REP_LAC = 1300: repression of lac with all three operators (Oehler et al. 1990, BioNumbers 102089).
   CAP     = 50:   the helper protein CAP with cAMP lifts the weak lac promoter about 50-fold (Tagami and Aiba 1995, BioNumbers 102073);
                   with glucose there is little cAMP, so the promoter works at 1/50.
   REP_TRP = 70:   repression of trp by its repressor alone (Yanofsky; attenuation, about 10-fold more, is left out).
   Each repressor is a pair with two pockets, so the signal acts with a power of 2:
     lac repressor grips when EMPTY:   grip = 1/(1+(L/KL)^2)      (lactose, as allolactose, is the inducer)
     trp repressor grips when FILLED:  grip = T^2/(KT^2+T^2)      (tryptophan is the corepressor)
   Made up: the 0 to 100 food scale, and KL, KT (the level that flips half of the repressors).
   Nothing here is random, so the same settings always give the same picture. */
const REP_LAC=1300,REP_TRP=70,CAP=50,KL=.8,KT=80;
function calc(p){
  const b=p.broken,rep=b==='norep'||b==='op'?0:1,prom=b==='prom'?0:1,hear=b==='deaf'?0:1;
  const one=(grip,strength,land)=>{const w=strength*grip*rep;return{grip,occ:w/(1+w),land,out:prom*land/(1+w)}};
  return{lac:one(1/(1+hear*(p.lac/KL)**2),REP_LAC,p.glu==='yes'?1/CAP:1),trp:one(hear*p.trp**2/(KT**2+p.trp**2),REP_TRP,1)}}
function run(p){
  const r=calc(p),base={lac:0,trp:0,glu:'no',broken:'none'};r.curve={lac:[],trp:[]};r.normal={lac:[],trp:[]};
  for(let x=0;x<=100;x+=1){r.curve.lac.push([x,100*calc({...p,lac:x}).lac.out]);r.curve.trp.push([x,100*calc({...p,trp:x}).trp.out]);
    r.normal.lac.push([x,100*calc({...base,lac:x}).lac.out]);r.normal.trp.push([x,100*calc({...base,trp:x}).trp.out])}
  r.changed={lac:p.glu==='yes'||p.broken!=='none',trp:p.broken!=='none'};return r}
const pct=v=>{const x=v*100;return(x<=0?'0':x<.05?'<0.1':x<9.5?x.toFixed(1):x>=99.5&&x<100?'>99':Math.round(x))+'%'},word=v=>v>=.5?'on':v>=.05?'low':'off';
const often=o=>o>.995?'almost all of the time':pct(o)+' of the time';
let cur='cell'; // the view on screen: the words and the graph follow it

/* ---------- shapes: each kind of molecule has its own outline, so colour is never the only clue ---------- */
const poly=(c,x,y,r,n,o,rot=0)=>{const pts=[];for(let i=0;i<n;i++){const a=rot+i/n*6.2832;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}c.line(pts,{w:2,...o,close:true})};
const lactose=(c,x,y)=>{poly(c,x-6.5,y,7.5,6,{f:'af',s:'a'});poly(c,x+6.5,y,7.5,6,{f:'af',s:'a'})};
const tryp=(c,x,y)=>poly(c,x,y,9,3,{f:'af',s:'a'},-1.571);
const glucose=(c,x,y)=>poly(c,x,y,8,6,{f:'softf',s:'soft',w:2.5});
const GRIP='M-26 -16 Q0 -36 26 -16 L26 10 L15 10 L15 22 L5 22 L5 10 L-5 10 L-5 22 L-15 22 L-15 10 L-26 10Z',
  LOOSE='M-26 -16 Q0 -36 26 -16 L26 10 L24 10 L33 20 L23 24 L12 10 L-12 10 L-23 24 L-33 20 L-24 10 L-26 10Z';
function repressor(c,x,y,grip,sig,deaf){c.path(grip?GRIP:LOOSE,{x,y,f:'bf',s:'b',w:3});if(sig)sig(c,x,y-6);
  if(deaf){c.line([[x-7,y-13],[x+7,y+1]],{s:'ink',w:3});c.line([[x+7,y-13],[x-7,y+1]],{s:'ink',w:3})}}
function row(c,x,y,label,mol,n,t,gap,seed){x+=c.text(label,x,y,{align:'left',size:15,b:1})+gap*.75;
  if(!n)return x+c.text('none',x-gap*.75+8,y,{align:'left',size:15,c:'soft'});
  for(let i=0;i<n;i++){const[a,b]=c.wob(i+seed,t,2.5);mol(c,x+i*gap+a,y+b)}return x+n*gap}

function operon(kind){return(c,r,p,u,t)=>{
  cur=kind;const o=r[kind],b=p.broken,isLac=kind==='lac',Y=214,sm=c.small,mol=isLac?lactose:tryp;
  const end=row(c,14,20,isLac?'lactose':'tryptophan',mol,Math.ceil((isLac?p.lac:p.trp)/12.5),t,isLac?29:24,0);
  if(isLac&&p.glu==='yes')row(c,Math.max(end+14,sm?330:300),20,'glucose',glucose,3,t,22,40);
  // the DNA, left to right: helper site, promoter, operator, genes
  c.box(14,Y-13,572,26,{f:'inkf',s:'soft',w:2,r:13});
  if(isLac)c.box(34,Y-13,50,26,{f:'softf',s:'soft',w:2.5,r:4});
  c.box(88,Y-13,120,26,{f:'ef',s:'e',w:2.5,r:4});c.box(214,Y-13,86,26,{f:'cf',s:'c',w:2.5,r:4});c.box(304,Y-13,268,26,{f:'df',s:'d',w:2.5,r:4});
  const cuts=isLac?[.62,.86]:[.2,.4,.6,.8];for(const k of cuts)c.line([[304+268*k,Y-12],[304+268*k,Y+12]],{s:'d',w:2});
  if(!sm){const names=isLac?['lacZ','lacY','lacA']:['trpE','trpD','trpC','trpB','trpA'],e=[0,...cuts,1];names.forEach((n,i)=>c.text(n,304+268*(e[i]+e[i+1])/2,Y,{size:12,halo:0,c:'d'}))}
  const crack=m=>{const z=[[m-6,Y-19],[m+5,Y-7],[m-5,Y+5],[m+6,Y+19]];c.line(z,{s:'bg',w:8});c.line(z,{s:'ink',w:2.5})};
  if(b==='prom')crack(148);if(b==='op')crack(257);
  if(isLac)c.text('helper',48,Y+32,{size:14,c:'soft'});
  c.text(b==='prom'?'✕ promoter':'promoter',148,Y+32,{size:14,c:'e',b:1});c.text(b==='op'?'✕ operator':'operator',257,Y+32,{size:14,c:'c',b:1});
  c.text(sm?(isLac?'lactose genes':'trp genes'):isLac?'genes to use lactose':'genes to make tryptophan',438,Y+32,{size:14,c:'d',b:1});
  // helper protein (CAP): sits down only when glucose is gone
  if(isLac){const up=p.glu==='yes',[a,q]=up?c.wob(70,t,5):[0,0];c.fade(up?.55:1,()=>{c.o(59+a,Y-(up?78:28)+q,15,{f:'softf',s:'soft',w:3});c.o(59+a,Y-(up?78:28)+q,4,{f:'soft'})})}
  // polymerase waiting at the promoter, or unable to land
  const lands=b!=='prom'&&o.land===1,[wa,wb]=lands?[0,Math.sin(t*5)*1.2]:c.wob(71,t,6),py=Y-(lands?33:74)+wb;
  c.fade(lands?1:.7,()=>c.el(148+wa,py,34,20,{f:'ef',s:'e',w:3}));c.text('polymerase',133+wa,py-33,{size:14,c:'e',b:1});
  // repressors: one takes turns on the operator (blocked "occ" of the time), two more drift about
  if(b!=='norep'){
    const deaf=b==='deaf',sit=b!=='op'&&(t*.25)%1<o.occ,free=(x,y,i,g)=>{const[a,q]=c.wob(i,t,5);repressor(c,x+a,y+q,g,isLac?(g?null:lactose):(g?tryp:null),deaf)};
    if(sit)repressor(c,257,Y-35,true,isLac?null:tryp,deaf);else free(257,Y-104,80,b==='op'?o.grip>.5:false);
    c.text('repressor',257,Y-(sit?72:141),{size:14,c:'b',b:1});
    [[404,Y-118],[520,Y-108]].forEach(([x,y],i)=>free(x,y,81+i,isLac?1-o.grip<=(i+1)/3:o.grip>(i+1)/3));
  }else c.text('no repressor is made',400,Y-150,{size:15,c:'b',b:1});
  // polymerases reading the genes, each trailing its mRNA; how often one sets off follows the rate
  const n=Math.ceil(o.out*3);let named=sm;
  for(let i=0;i<n;i++){const q=t*60+i*250/n;if(c.rnd(Math.floor(q/250)*7+i+3)>=o.out*3/n)continue;const x=310+q%250,m=Math.min(8,2+Math.floor((x-310)/22)),pts=[];
    for(let k=0;k<=m;k++)pts.push([x-8-k*7,Y-50-k*6+Math.sin(k*1.4+t*4)*3]);c.line(pts,{s:'d',w:3.5,curve:true});c.el(x,Y-33,30,18,{f:'ef',s:'e',w:3});
    if(!named){named=true;c.text('mRNA',pts[m][0]-4,pts[m][1]-14,{size:13,c:'d',b:1})}}
  c.text(b==='prom'?'Polymerase cannot land.':o.out>=.5?'Polymerase reads the genes.':o.occ>=.95?'The repressor blocks the way.':o.occ>=.5?'The repressor is in the way most of the time.':'Open, but polymerase rarely lands.',300,310,{size:17,b:1});
}}
function cell(c,r,p,u,t){
  cur='cell';const end=row(c,14,20,'lactose',lactose,Math.ceil(p.lac/14.3),t,27,0);
  if(p.glu==='yes')row(c,Math.max(end+12,c.small?300:330),20,'glucose',glucose,c.small?2:3,t,22,40);
  row(c,14,322,'tryptophan',tryp,Math.ceil(p.trp/14.3),t,24,20);
  c.box(30,44,540,256,{f:'card',s:'d',w:5,r:120});c.line([[300,78],[300,268]],{s:'line',w:2,dash:[5,6]});
  if(p.broken!=='none')c.text('broken: '+{norep:'no repressor',deaf:'repressor',op:'operator',prom:'promoter'}[p.broken],300,62,{size:14,b:1,halo:'card'});
  [['lac',188,'lactose genes','cuts lactose'],['trp',412,'tryptophan genes','makes tryptophan']].forEach(([k,x,title,job],j)=>{
    const o=r[k].out,on=o>=.5;c.text(title,x,96,{size:16,b:1,halo:0});
    c.box(x-44,114,88,40,{r:20,f:on?'df':'inkf',s:on?'d':'soft',w:3});c.o(x-24+48*c.clamp(o),134,15,{f:'card',s:on?'d':'soft',w:3});
    c.text(word(o).toUpperCase()+' '+pct(o),x,174,{size:17,b:1,halo:0});
    const n=Math.round(o*10);if(!n){c.text(o?'hardly any enzymes':'no enzymes',x,222,{size:14,c:'soft',halo:0});return}
    for(let i=0;i<n;i++){const[a,q]=c.wob(i+j*30,t,2),ex=x-56+(i%5)*28+a,ey=204+Math.floor(i/5)*26+q;
      if(j)c.box(ex-8,ey-8,16,16,{f:'bf',s:'b',w:2,r:4});else{c.x.beginPath();c.x.arc(ex,ey,9.5,.55,5.73);c.x.lineTo(ex,ey);c.x.closePath();c.ink({f:'cf',s:'c',w:2})}}
    c.text(job,x,262,{size:13,c:'soft',halo:0})});
}
const why={
  lac(r,p){const o=r.lac,b=p.broken,P=pct(o.out);
    if(b==='prom')return'The promoter is broken, so polymerase has nowhere to land. The lactose genes stay off, whatever the food.';
    if(b==='norep'||b==='op'){const a=b==='op'?'The repressor cannot grip this broken operator':'No repressor is made';return p.glu==='yes'?`${a}, so the way is always open. Only glucose holds the genes back now: ${P}.`:`${a}, so nothing ever blocks the way. The genes run at ${P}, lactose or no lactose.`}
    if(b==='deaf')return'This repressor cannot hold lactose, so it never lets go of the operator. The genes stay off, even in a sea of lactose.';
    if(o.occ>=.5)return p.lac===0?'No lactose to use. The repressor sits on the operator and blocks polymerase, so no effort is wasted.':`A little lactose pulls most repressors off, but one still blocks the operator ${often(o.occ)}.${p.glu==='yes'?' Glucose keeps the helper away too.':''}`;
    if(p.glu==='yes')return`Lactose pulled the repressor off. But with glucose around, the helper stays away and polymerase rarely lands: ${P}.`;
    return`Lactose sticks to the repressor, and it lets go. With no glucose, the helper brings polymerase in: ${P} of full speed.`},
  trp(r,p){const o=r.trp,b=p.broken,P=pct(o.out);if(S.touched==='lac'&&cur==='trp')return`Lactose does nothing to this switch. Only tryptophan moves it. These genes run at ${P}.`;
    if(b==='prom')return'The promoter is broken, so polymerase has nowhere to land. The tryptophan genes stay off, even when the cell needs them.';
    if(b==='norep'||b==='op')return`${b==='op'?'The repressor cannot grip this broken operator':'No repressor is made'}, so nothing can block the way. The genes run at ${P}, however much tryptophan there is.`;
    if(b==='deaf')return'This repressor cannot hold tryptophan, so it never grips the operator. The genes stay on, even with tryptophan everywhere.';
    if(o.occ>=.5)return`Tryptophan sticks to the repressor, and only then can it grip the operator. The cell ${o.out<.05?'all but stops':'cuts back on'} making what it already has: ${P}.`;
    if(p.trp===0)return'No tryptophan around. Alone, this repressor cannot grip, so polymerase reads the genes and the cell makes its own.';
    return`A little tryptophan: the repressor grips the operator only ${often(o.occ)}, so the genes still run at ${P}.`}};
const which=()=>cur==='trp'||(cur==='cell'&&S.touched==='trp')?'trp':'lac';

const S={id:'switch',icon:'🎚️',title:'Gene switches: on only when needed',line:'Feed a bacterium lactose, glucose or tryptophan. Break a part and see if its genes still switch.',concept:['gene-regulation'],
  ask:'Change the food. Which genes switch on?',point:'A repressor on the operator blocks polymerase. Lactose takes its repressor off, so those genes switch on when there is food to use. Tryptophan puts its repressor on, so those genes switch off when the cell has enough.',
  params:[{id:'lac',label:'Lactose',min:0,max:100,step:5,start:0,fmt:v=>'level '+v},
    {id:'glu',label:'Glucose',options:[{v:'no',label:'None'},{v:'yes',label:'Plenty'}],start:'no'},
    {id:'trp',label:'Tryptophan',min:0,max:100,step:5,start:0,fmt:v=>'level '+v},
    {id:'broken',label:'Broken part',options:[{v:'none',label:'Nothing'},{v:'norep',label:'No repressor'},{v:'deaf',label:'Repressor cannot sense'},{v:'op',label:'Operator'},{v:'prom',label:'Promoter'}],start:'none'}],
  run,
  views:[{id:'cell',icon:'🦠',label:'Cell',draw:cell},{id:'lac',icon:'🥛',label:'lac switch',draw:operon('lac')},{id:'trp',icon:'🧱',label:'trp switch',draw:operon('trp')}],
  graph(c,r,p){const k=which(),x=p[k],y=100*r[k].out;
    c.chart({x:{min:0,max:100,label:k==='lac'?'Lactose level':'Tryptophan level',ticks:[0,25,50,75,100]},y:{min:0,max:100,ticks:[0,25,50,75,100],label:'% on'},
      lines:[...(r.changed[k]?[{pts:r.normal[k],color:'soft',dash:[3,5],w:2,name:k==='lac'?'Healthy, no glucose':'Healthy cell'}]:[]),{pts:r.curve[k],color:'d',name:k==='lac'?'Lactose genes':'Tryptophan genes'}],
      marks:[{x,y,color:'d',label:pct(r[k].out),align:x>70?'right':'left',dx:x>70?-12:12,dy:y>80?16:-12}]})},
  graphAlt:'How fast the genes are read at each food level',
  chips(r){const k=which();return[['Lactose genes',pct(r.lac.out),word(r.lac.out)],['Tryptophan genes',pct(r.trp.out),word(r.trp.out)],[k==='lac'?'Lactose operator blocked':'Tryptophan operator blocked',pct(r[k].occ),'of the time']]},
  say(r,p){return why[which()](r,p)},
  guess:{q:'A bacterium gets glucose and lactose together. How hard will it read its lactose genes?',choices:['Full speed: there is lactose to use','Barely: it uses the glucose first','Not at all: the repressor stays on'],answer:1,from:{lac:0,glu:'yes'},to:{lac:80},view:'lac',
    why:'Lactose pulled the repressor off, so the way is open. But this promoter is weak. Polymerase lands well only with a helper protein, and the helper sits down only when glucose runs out. So the genes tick over at about 2%.'},
  goals:[{goal:'Get the lactose genes above 80% of full speed.',use:['lac','glu'],set:{glu:'yes'},view:'lac',check:(r,p)=>r.lac.out>.8?true:r.lac.occ>=.5?'repressor-on':p.glu==='yes'?'glucose-left':'too-little',
      hints:{'repressor-on':['The repressor still sits on the operator. What makes it let go?','The repressor lets go when lactose sticks to it. Is there enough lactose?'],
        'glucose-left':['The way is open, but polymerase keeps slipping off the promoter. Look at the helper.','The helper sits down only when glucose is gone. What can you change?'],
        'too-little':['Nearly. The repressor still hops back on now and then. What keeps it away for longer?','More lactose leaves fewer repressors that can grip.']},
      win:'It takes two things together. Lactose takes the repressor off, and no glucose lets the helper bring polymerase in.'},
    {goal:'Switch the lactose genes on (above 80%) and the tryptophan genes off (below 5%).',use:['lac','trp'],set:{},view:'cell',check:r=>{const L=r.lac.out>.8,T=r.trp.out<.05;if(L&&T)return true;const a=r.lac.occ<.5,b=r.trp.out<.5;return a&&b?'too-little':a?'trp-still-on':b?'lac-still-off':'same-rule'},
      hints:{'same-rule':['One switch opens when its molecule arrives. The other one closes. Which is which?','Lactose is food to break down. Tryptophan is something the cell builds. When is each set of genes worth reading?'],
        'trp-still-on':['The lactose genes run. The tryptophan genes run too. Does their repressor work the same way?','The tryptophan repressor is the opposite kind. Alone it cannot grip. What must stick to it first?'],
        'lac-still-off':['The tryptophan genes are turned down. So are the lactose genes. What takes their repressor away?','The lactose repressor grips when it is empty. Give it something to hold.'],
        'too-little':['Nearly. Both switches lean the right way. Which of the two numbers is not there yet?','More lactose pulls more repressors off. More tryptophan puts more repressors on. Which do you need?']},
      win:'Same parts, opposite logic. Food to break down switches its genes on. A product the cell already has switches its genes off.'},
    {goal:'There is no lactose. Break one part so the lactose genes run at full speed anyway.',use:['broken'],set:{},view:'lac',check:(r,p)=>r.lac.out>.8?true:p.broken==='prom'?'broke-promoter':p.broken==='deaf'?'stuck-repressor':'no-change',
      hints:{'no-change':['Nothing is broken, so the repressor does its job and blocks the way. Which parts do the blocking?','The genes run when nothing sits on the operator. Two different breaks can do that.'],
        'broke-promoter':['Now polymerase has nowhere to land, so the genes can never run. You want the opposite.','The promoter is the start line, not the brake. Which parts make up the brake?'],
        'stuck-repressor':['This repressor cannot feel lactose, so it never lets go. That is stuck off, not stuck on.','You need a brake that fails, not one that jams. What if it were missing, or had nothing to hold on to?']},
      win:'With no repressor, or an operator it cannot grip, nothing blocks the way. The cell makes enzymes it cannot use: wasted energy.'}],
  real:{text:['Real, measured in the gut bacterium E. coli: with its three operators, the lac repressor cuts reading about 1300-fold. The helper protein (CAP, with cAMP) lifts the weak lac promoter about 50-fold, and glucose takes the cAMP away. The trp repressor cuts reading about 70-fold. Each repressor is built in pairs, and it hops on and off the operator, so "blocked 90% of the time" is how it really works.',
      'Left out: the trp genes have a second brake, attenuation, worth about 10-fold more. Glucose also keeps lactose from getting into the cell. The molecule that really flips the lac repressor is allolactose, which the cell makes from lactose. And the two repressors come from separate genes (lacI and trpR), so one real mutation would break one switch, not both as here.',
      'For show: the 0 to 100 food levels, and how much food it takes to flip half of the repressors, and how steeply they flip.'],
    sources:[['OpenStax Biology 2e: prokaryotic gene regulation','https://openstax.org/books/biology-2e/pages/16-2-prokaryotic-gene-regulation'],
      ['BioNumbers 102089: lac repression with three operators, 1300-fold (Oehler 1990)','https://bionumbers.hms.harvard.edu/bionumber.aspx?id=102089'],
      ['BioNumbers 102073: CAP lifts the lac promoter 50-fold (Tagami and Aiba 1995)','https://bionumbers.hms.harvard.edu/bionumber.aspx?id=102073'],
      ['Wikipedia: trp operon (repression about 70-fold, attenuation about 10-fold)','https://en.wikipedia.org/wiki/Trp_operon'],
      ['Bintu and others 2005: transcriptional regulation by the numbers','https://doi.org/10.1016/j.gde.2005.02.007']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
