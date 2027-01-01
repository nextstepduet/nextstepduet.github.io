(()=>{
/* 400 ms at one synapse. Transmitter is released in packets, then cleared. The next cell fires when enough receptors are busy. */
const W=400,K=30;
function run(p){
  const d=p.drug==='none'?0:p.dose/10,ca=p.drug==='calcium'?1-d:1,rec=p.drug==='receptor'?1-d:1,
    clear=.06*(p.drug==='reuptake'?1-d*.9:1)*(p.drug==='breakdown'?1-d*.9:1);
  const gap=p.hz?1000/p.hz:1e9,hits=[];if(p.hz)for(let k=0;k<40;k++){const t=12+k*gap;if(t>W)break;hits.push(t)}
  let C=0;const cl=[],act=[],out=[];
  for(let t=0;t<=W;t+=2){for(const q of hits)if(Math.abs(t-q)<1)C+=13*ca;C=Math.max(0,C-clear*C*2);
    const A=rec*C/(C+K)*100;cl.push([t,C]);act.push([t,A]);out.push([t,A>35?1:0])}
  const peak=Math.max(...act.map(q=>q[1])),busy=act.filter(q=>q[1]>35).length/act.length;
  return{cl,act,out,hits,peak,busy,ca,rec,fires:peak>35,hz:p.hz,
    nextHz:Math.round(busy*p.hz*(peak>35?1:0)||0),drug:p.drug,d}}
const now=(r,u)=>{const i=Math.min(r.cl.length-1,Math.round(u*(r.cl.length-1)));return{t:u*W,C:r.cl[i][1],A:r.act[i][1],on:r.act[i][1]>35}};
function pair(c,r,p,u,t){
  const s=now(r,u),y=170;
  const cell=(x,lab,on)=>{c.el(x,y,54,46,{f:on?'df':'card',s:'d',w:4});c.text(lab,x,y+74,{size:15,b:1});for(let i=0;i<4;i++)c.line([[x-48,y],[x-96,y-54+i*36]],{s:'d',w:4})};
  cell(110,'sending cell',true);c.line([[164,y-12],[380,y-12]],{s:'d',w:3});c.line([[164,y+12],[380,y+12]],{s:'d',w:3});
  c.el(400,y,24,34,{f:'df',s:'d',w:4});cell(474,'next cell',s.on);
  for(const q of r.hits){const k=(s.t-q+10)/26;if(k>0&&k<1){c.o(170+k*215,y,16,{f:'af',s:'a',w:3});c.text('+',170+k*215,y,{halo:0,b:1})}}
  c.box(424,y-30,18,60,{f:'cf',s:'c',w:2,r:4});c.text('the gap',433,y-52,{size:13,c:'c',b:1});
  if(s.on){for(let i=0;i<3;i++){const k=((t*1.6+i/3)%1);c.o(520+k*70,y,13,{f:'af',s:'a',w:3})}c.text('it fires on',470,y+100,{c:'a',b:1,size:16})}
  else c.text(r.hz?'not enough to fire the next cell':'nothing arriving',470,y+100,{size:16,c:'soft'});
  c.text(`${r.hz} impulses a second arrive`,110,y+106,{size:15});
  c.text('The message stops here unless enough chemical crosses the gap.',300,318,{size:14,c:'soft'});
}
function cleft(c,r,p,u,t){
  const s=now(r,u),yT=108,yB=226,n=Math.round(s.C/7);
  c.box(0,0,600,yT,{f:'df',al:.5,r:0});c.box(0,yB,600,340-yB,{f:'df',al:.5,r:0});
  c.text('sending cell',12,20,{align:'left',b:1});c.text('next cell',12,322,{align:'left',b:1});
  for(let i=0;i<6;i++){const q=(t*.5+i/6)%1,ready=q>.7;c.o(60+i*95,yT-30-((1-q)*48),19,{f:'cf',s:'c',w:3});
    for(let j=0;j<4;j++)c.o(60+i*95+Math.cos(j*1.6)*8,yT-30-((1-q)*48)+Math.sin(j*1.6)*8,4,{f:'a'})}
  c.text('packets of chemical, waiting',300,yT-74,{size:14,c:'c',b:1});
  if(p.drug==='calcium'&&r.d>.4)c.text('Ca²⁺ is blocked, so few packets are let go',300,yT+22,{b:1,size:16,c:'b'});
  for(let i=0;i<n;i++){const[a,b]=c.wob(i,t,6);c.o(20+c.rnd(i*2)*560+a,yT+14+c.rnd(i*2+1)*(yB-yT-28)+b,7,{f:'a'})}
  for(let i=0;i<6;i++){const x=60+i*95,busy=i/6<s.A/100,blocked=p.drug==='receptor'&&i/6<r.d;
    c.line([[x-15,yB+30],[x-15,yB+6],[x,yB-2],[x+15,yB+6],[x+15,yB+30]],{s:blocked?'soft':'b',w:6});
    if(blocked){c.line([[x-12,yB-20],[x+12,yB+4]],{s:'b',w:4});c.o(x,yB-14,9,{f:'bf',s:'b',w:2.5})}
    else if(busy)c.o(x,yB-6,8,{f:'a'})}
  c.text(p.drug==='receptor'&&r.d>.2?'a drug sits in the receptors':'receptors on the next cell',300,yB+54,{size:15,b:1,c:'b'});
  if(p.drug==='reuptake'||p.drug==='breakdown')c.text(p.drug==='reuptake'?'the pump that takes it back is blocked':'the enzyme that breaks it down is blocked',300,yT+22,{size:15,b:1,c:'c'});
  else if(p.drug!=='receptor')for(let i=0;i<3;i++){const q=(t*.8+i/3)%1;c.arrow(150+i*160,yT+40+(1-q)*60,150+i*160,yT+16,{s:'d',w:3,al:.8});}
  if(p.drug==='none'||p.drug==='receptor')c.text('cleared away all the time',300,yT+46,{size:13,c:'d'});
}
function receptor(c,r,p,u,t){
  const s=now(r,u),y=222,blocked=p.drug==='receptor'&&r.d>.3;
  c.box(0,y-18,600,36,{f:'af',al:.45,r:0});for(let x=10;x<600;x+=20){c.o(x,y-12,7,{f:'af',s:'a',w:1.5});c.o(x,y+12,7,{f:'af',s:'a',w:1.5})}
  const open=s.on&&!blocked;
  for(const d of[-1,1])c.path('M-12 -46 Q10 0 -12 46 Q-26 50 -26 0 Q-26 -50 -12 -46Z',{x:300+d*(open?34:20),y,rot:d<0?0:Math.PI,f:'bf',s:'b',w:3.5});
  c.text('receptor: a gate that chemical opens',300,y+76,{b:1,size:16});
  const tr=(x,yy,k=1,col='a')=>{c.o(x,yy,13*k,{f:col});c.o(x-9*k,yy+7*k,7*k,{f:col+'f',s:col,w:2})};
  if(blocked){tr(300,y-30,1.1,'b');c.text('the drug fits the gate but does not open it',300,88,{b:1,size:17,c:'b'});tr(190,120,1,'a');tr(420,130,1,'a');c.text('the real chemical cannot get in',300,150,{size:14,c:'soft'})}
  else{const k=(t*.8)%1;tr(300,y-110+(open?k*78:0),1.1);c.text(open?'the gate is open: the next cell starts its own impulse':'waiting for chemical',300,96,{b:1,size:17})}
  if(open)for(let i=0;i<4;i++){const k=(t+i/4)%1;c.o(300+(c.rnd(i)-.5)*30,y-30+k*80,8,{f:'e'});c.text('Na⁺',300+(c.rnd(i)-.5)*30,y-30+k*80,{size:10,halo:0,c:'bg'})}
  c.text('Neurons never touch. The message crosses as a chemical.',300,324,{size:14,c:'soft'});
}
const S={id:'synapse',icon:'🔌',title:'The synapse and drugs',line:'Send impulses across a gap, then add a drug and see where it works.',concept:['synapse','neuron-signal'],
  ask:'Send impulses in. What gets the next cell to fire?',point:'The message crosses as a chemical. A drug can stop it being let go, block the receptors, or stop it being cleared away.',
  params:[{id:'hz',label:'Impulses arriving',min:0,max:100,step:10,start:40,unit:'a second'},
    {id:'drug',label:'Drug',options:[{v:'none',label:'None'},{v:'receptor',label:'Blocks receptors'},{v:'reuptake',label:'Blocks the take-back pump'},{v:'breakdown',label:'Blocks the breaker'},{v:'calcium',label:'Blocks Ca²⁺ coming in'}],start:'none'},
    {id:'dose',label:'How much drug',min:0,max:10,step:1,start:5,fmt:v=>v?'level '+v:'none'}],
  time:{max:W,unit:'ms',label:'Time',play:7,loop:true},run,
  views:[{id:'pair',icon:'🧍',label:'Two cells',draw:pair},{id:'cleft',icon:'🔴',label:'The gap',draw:cleft},{id:'receptor',icon:'🔬',label:'Receptor',draw:receptor},
    {id:'real',icon:'🧪',label:'Real 3D',mol:'acetylcholine',fmt:'sdf',alt:'Acetylcholine, a real transmitter molecule. Drag to turn it.',style(g,r,p,col){g.setStyle({},{stick:{radius:.16},sphere:{scale:.3}})},zoom:{}}],
  graph(c,r,p,u){c.chart({x:{min:0,max:W,label:'Milliseconds',ticks:[0,100,200,300,400]},y:{min:0,max:100,ticks:[0,35,50,100],label:'% of receptors busy'},
    bands:[{from:35,to:100,color:'df',label:'enough to fire'}],lines:[{pts:r.act,color:'a',name:'Receptors busy'}],cursor:u*W})},
  graphAlt:'How busy the receptors are over 400 milliseconds',
  chips(r,p,u){const s=now(r,u);return[['Receptors busy',Math.round(s.A)+'%'],['Next cell',s.on?'firing':'quiet'],['Packets let go',r.hits.length+'']]},
  say(r,p,u){const s=now(r,u);
    if(!p.hz)return'Nothing is arriving, so no packets are let go.';
    if(p.drug==='calcium'&&r.d>.4)return'Calcium cannot get in, so the packets stay put. No calcium, no release.';
    if(p.drug==='receptor'&&r.d>.3)return'The chemical is there, but the receptors are taken. The next cell stays quiet.';
    if(p.drug==='reuptake'&&r.d>.3)return'The take-back pump is blocked, so the chemical stays in the gap much longer and keeps working.';
    if(p.drug==='breakdown'&&r.d>.3)return'The breaking enzyme is blocked, so the chemical builds up in the gap.';
    return s.on?'Enough receptors are busy, so the next cell starts its own impulse.':'Some chemical is in the gap, but not enough receptors are busy yet.'},
  guess:{q:'A drug stops the chemical being taken back out of the gap. What happens to the next cell?',choices:['It goes quiet','It is pushed harder and longer','Nothing changes'],answer:1,from:{drug:'none',hz:30},to:{drug:'reuptake',dose:9},view:'cleft',why:'The chemical is normally cleared within milliseconds. Block the clearing and it stays in the gap, so it keeps opening receptors. Several real medicines work this way.'},
  goals:[{goal:'Make the synapse go completely silent while impulses keep arriving at 60 a second.',use:['drug','dose','hz'],set:{hz:60},view:'cleft',concept:'synapse',check:(r,p)=>p.hz<50?'turned-input-down':r.fires?'still-firing':true,
      hints:{'turned-input-down':['Keep the impulses coming at 50 or more. Stop the message at the gap instead.','Put the arriving impulses back up and work on the drug.'],'still-firing':['The next cell still fires. Try a drug, or more of it.','Two drugs here can silence it: one empties the gap, one takes the receptors. Raise the amount.']},win:'Blocking the receptors, or the calcium that lets the packets go, both stop the message at the gap.'},
    {goal:'With only 20 impulses a second arriving, still get the next cell to fire.',use:['drug','dose'],set:{hz:20},view:'pair',concept:'synapse',check:(r,p)=>r.fires?true:p.drug==='none'?'no-drug':'wrong-drug',
      hints:{'no-drug':['Twenty impulses are not enough on their own. Could a drug make the chemical last longer?','Look for a drug that stops the chemical being cleared away.'],'wrong-drug':['This drug works against you. Which two drugs leave more chemical in the gap?','Blocking the take-back pump or the breaking enzyme both let it build up.']},win:'Stopping the clean-up makes a weak signal strong. Some antidepressants and some nerve agents both work here, at very different doses.'},
    {goal:'Show that calcium is needed: stop the packets being let go at all.',use:['drug','dose'],set:{hz:80},view:'cleft',concept:'neuron-signal',check:(r,p)=>p.drug==='calcium'&&r.ca<.3?true:p.drug==='calcium'?'too-little-drug':'wrong-drug',
      hints:{'wrong-drug':['The packets are still being let go. Which drug works inside the sending cell?','Only one drug here acts before the gap.'],'too-little-drug':['Right drug, but some calcium still gets in. Raise the amount.','Push it high enough that almost no packets are let go.']},win:'The impulse opens calcium gates, and calcium makes the packets fuse and empty. No calcium, no message.'}],
  real:{text:['Real: transmitter is released in packets when calcium enters; acetylcholine is broken down in the gap, and transmitters like serotonin are pumped back in. Both take only milliseconds. The 3D molecule is real acetylcholine.','For show: the percentages, the threshold of 35%, and the speed. Real drugs are far more specific than the five switches here, and doses matter enormously.'],
    sources:[['OpenStax Biology 2e: synapses','https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate'],['NCBI Bookshelf, Neuroscience: neurotransmitter release','https://www.ncbi.nlm.nih.gov/books/NBK10867/'],['NIDA: how drugs affect neurotransmission','https://nida.nih.gov/publications/drugs-brains-behavior-science-addiction/drugs-brain']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
