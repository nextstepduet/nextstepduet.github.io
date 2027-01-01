(()=>{
/* Michaelis-Menten with a blocker, times a temperature factor: twice as fast every 10 C, until the enzyme unfolds near 48 C. */
const KM=2,KI=2,fold=T=>1/(1+Math.exp((T-48)/2)),speed=T=>2**((T-37)/10)*fold(T)/fold(37);
const rate=(s,T,inh,i)=>100*speed(T)*(inh==='non'?1/(1+i/KI):1)*s/(KM*(inh==='comp'?1+i/KI:1)+s);
let top=0;for(let T=0;T<=80;T+=.5)if(speed(T)>speed(top))top=T;
function run(p){const i=p.inh==='none'?0:p.i,K=KM*(p.inh==='comp'?1+i/KI:1),v=rate(p.s,p.T,p.inh,i);
  return{v,i,folded:fold(p.T),full:p.s/(K+p.s),blocked:p.inh==='none'?0:p.inh==='comp'?(i/KI)/(1+p.s/KM+i/KI):i/(i+KI),plain:rate(p.s,p.T,'none',0),K,top}}
const body='M-46 -8 Q-50 -46 -12 -48 L-12 -20 L12 -20 L12 -48 Q50 -46 46 -8 Q44 40 0 42 Q-44 40 -46 -8Z';
const sub=(c,x,y,k,rot=0)=>c.at(x,y,k,rot,()=>{c.box(-11,-26,22,26,{f:'cf',s:'c',w:2.5,r:3});c.line([[0,-26],[0,0]],{s:'c',w:1.5,dash:[3,4]})});
const half=(c,x,y,k,d)=>c.at(x,y,k,0,()=>c.box(d<0?-11:0,-26,11,26,{f:'df',s:'d',w:2.5,r:3}));
const comp=(c,x,y,k)=>c.at(x,y,k,0,()=>{c.box(-11,-26,22,26,{f:'bf',s:'b',w:2.5,r:3});c.line([[-7,-22],[7,-5]],{s:'b',w:2.5});c.line([[7,-22],[-7,-5]],{s:'b',w:2.5})});
const non=(c,x,y,k)=>c.at(x,y,k,0,()=>c.line([[0,-12],[14,12],[-14,12]],{f:'bf',s:'b',w:2.5,close:true}));
function enzyme(c,x,y,k,st,t,i){
  if(st==='unfolded'){c.at(x,y,k,0,()=>{const q=[];for(let j=0;j<=26;j++)q.push([-50+j*4,Math.sin(j*1.1+t*1.5+i)*17+Math.sin(j*.5+i)*12]);c.line(q,{s:'a',w:8,curve:true})});return}
  const bent=st==='non';c.at(x,y,k,0,()=>{if(bent)c.path('M-46 -8 Q-50 -40 -20 -42 L-7 -20 L7 -20 L20 -42 Q50 -40 46 -8 Q44 40 0 42 Q-44 40 -46 -8Z',{f:'af',s:'a',w:3});else c.path(body,{f:'af',s:'a',w:3})});
  if(bent)non(c,x+44*k,y+18*k,k);
}
function tube(c,r,p,u,t){
  const T=9,z=(t%T)/T,made=c.clamp(z*r.v/70),q=c.clamp(z*r.plain/70);
  for(const[x,m,l,v]of[[190,q,'no blocker',r.plain],[410,made,'your tube',r.v]]){c.box(x-52,44,104,240,{f:'card',s:'soft',w:3,r:48});c.x.save();c.x.beginPath();c.x.roundRect(x-48,90,96,190,42);c.x.clip();c.box(x-52,90,104,200,{f:'ef',r:0});c.box(x-52,90,104,200,{f:'d',al:m*.85,r:0});c.x.restore();c.text(l,x,24);c.text(Math.round(v)+'',x,308,{size:20,b:1})}
  c.text('greener = more product',300,332,{size:14,c:'soft'});c.line([[290,280],[290,280-z*190]],{s:'soft',w:3});c.o(290,280-z*190,6,{f:'soft'});c.text('time',318,280-z*190,{size:14,c:'soft'});
}
function crowd(c,r,p,u,t){
  const N=12,un=Math.round(N*(1-r.folded)),bl=Math.round((N-un)*r.blocked),busy=(N-un-bl);
  const ns=Math.round(p.s*1.4);for(let i=0;i<ns;i++){const[a,b]=c.wob(i,t,7);sub(c,20+c.rnd(i*2)*560+a,26+c.rnd(i*2+1)*300+b,.62,Math.sin(t*.7+i))}
  if(p.inh!=='none')for(let i=0;i<r.i*1.5;i++){const[a,b]=c.wob(i+90,t,7);(p.inh==='comp'?comp:non)(c,20+c.rnd(i*2+201)*560+a,26+c.rnd(i*2+200)*300+b,.62)}
  const w=speed(p.T)*.5;for(let i=0;i<N;i++){const x=80+(i%4)*147+(Math.floor(i/4)%2)*-14,y=84+Math.floor(i/4)*102,j=(i*5)%N,st=j<un?'unfolded':j<un+bl?p.inh:'ok';enzyme(c,x,y,.8,st,t,i);
    if(st==='comp')comp(c,x,y-16,.8);
    if(st==='ok'){const sp=w*Math.max(.12,r.full),z=(t*sp+c.rnd(i))%1,on=c.clamp(.25+.5*r.full);if(p.s>0){if(z<on)sub(c,x,y-16,.8);else{const e=(z-on)/(1-on);if(e<.6){half(c,x-3-e*18,y-18-e*46,.8,-1);half(c,x+3+e*18,y-18-e*46,.8,1)}}}}}
  if(un)c.text(un+' of 12 unfolded',300,12,{b:1});else if(bl)c.text(bl+' of 12 blocked',300,14,{b:1});
}
function site(c,r,p,u,t){
  const x=300,y=215,k=2.5,bad=r.folded<.5,isB=c.rnd(Math.floor(t/3.2)+5)<r.blocked,z=(t/3.2)%1,st=bad?'unfolded':isB?p.inh:'ok';enzyme(c,x,y,k,st,t,1);
  if(bad){c.text('The pocket is gone. Nothing fits.',300,40,{size:20,b:1});sub(c,140+Math.sin(t)*20,110,1.8,Math.sin(t));return}
  if(st==='comp'){comp(c,x,y-50-c.clamp(1-z*4)*90,k);sub(c,x+110+Math.sin(t*2)*12,75,k*.9,.4);c.text('The blocker sits in the pocket',300,18,{b:1})}
  else if(st==='non'){sub(c,x-10+Math.sin(t*2)*16,y-105,k*.9,.2);c.text('blocker',x+165,y+50,{c:'b',b:1});c.text('It sits elsewhere. The pocket changes shape',300,18,{b:1})}
  else if(p.s===0)c.text('No substrate, so nothing to do',300,18,{b:1});
  else if(z<.55){sub(c,x,y-50-c.clamp(1-z*4)*110,k);c.text('The substrate fits the pocket',300,18,{b:1})}
  else{const e=(z-.55)/.45;half(c,x-4-e*90,y-50-e*70,k,-1);half(c,x+4+e*90,y-50-e*70,k,1);c.text('Out go two products. The enzyme is unchanged',300,18,{b:1})}
  c.text('enzyme',x,y+45,{c:'a',halo:'af',b:1});
}
const S={id:'enzymes',icon:'🔑',title:'Enzymes: speed and blockers',line:'Change food, heat and blockers at the same time. Find what limits the speed.',concept:['enzyme-control','enzymes'],
  ask:'Change one thing. Does the enzyme work faster?',point:'More substrate can push a competitive blocker aside, but not one that sits elsewhere. Cold only slows an enzyme. Heat unfolds it.',
  params:[{id:'s',label:'Substrate (the food)',min:0,max:40,step:1,start:5,unit:'mM'},{id:'T',label:'Temperature',min:0,max:80,step:1,start:37,unit:'°C'},
    {id:'inh',label:'Blocker (inhibitor)',options:[{v:'none',label:'None'},{v:'comp',label:'Competitive'},{v:'non',label:'Non-competitive'}],start:'none'},{id:'i',label:'Amount of blocker',min:0,max:10,step:1,start:4,unit:'mM'}],run,
  views:[{id:'tube',icon:'🧪',label:'Tube',draw:tube},{id:'crowd',icon:'🔴',label:'Many enzymes',draw:crowd},{id:'site',icon:'🔬',label:'One pocket',draw:site},
    {id:'real',icon:'🧬',label:'Real 3D',mol:'1LYZ',alt:'Lysozyme, a real enzyme from egg white. The two amino acids that do the cutting are shown as balls inside the pocket. Drag to turn it.',style(g,r,p,col){g.setStyle({},{cartoon:{color:col('a')}});g.setStyle({resi:[35,52]},{cartoon:{color:col('a')},sphere:{color:col('c'),scale:.9}});if(!g._s){g._s=g.addSurface($3Dmol.SurfaceType.VDW,{opacity:.35,color:col('af')});g.addLabel('the working pocket',{fontSize:14,backgroundColor:'black',backgroundOpacity:.65,inFront:true},{resi:52,atom:'CA'})}}}],
  graph(c,r,p){const byT=S.touched==='T',pts=(f,m)=>Array.from({length:81},(_,i)=>[i/80*m,f(i/80*m)]),i=r.i,on=p.inh!=='none'&&i>0;
    const L=byT?[{pts:pts(T=>rate(p.s,T,'none',0),80),color:'soft',dash:on?[5,5]:null,name:'No blocker'}]:[{pts:pts(s=>rate(s,p.T,'none',0),40),color:'soft',dash:on?[5,5]:null,name:'No blocker'}];
    if(on)L.push({pts:byT?pts(T=>rate(p.s,T,p.inh,i),80):pts(s=>rate(s,p.T,p.inh,i),40),color:'a',name:'With blocker'});
    c.chart({x:byT?{min:0,max:80,label:'Temperature (°C)'}:{min:0,max:40,label:'Substrate (mM)'},y:{min:0,max:150,ticks:[0,50,100,150],label:'Speed'},lines:L,marks:[{x:byT?p.T:p.s,y:r.v,color:'a',label:'you',dy:-12,dx:(byT?p.T>66:p.s>33)?-12:8,align:(byT?p.T>66:p.s>33)?'right':'left'}]})},
  graphAlt:'Speed of the reaction',
  chips:(r,p)=>[['Speed',Math.round(r.v)+'','(100 = full speed at 37 °C)'],['Pockets blocked',Math.round(r.blocked*100)+'%'],['Enzymes folded',Math.round(r.folded*100)+'%']],
  say(r,p){if(r.folded<.5)return'Too hot. Most enzymes have unfolded, so the pocket is gone. Cooling does not usually bring it back.';if(p.s===0)return'No substrate. The enzymes wait.';
    if(p.inh==='comp'&&r.i)return r.blocked>.35?'The blocker takes the pocket. Substrate and blocker compete for the same seat.':'So much substrate is around that the blocker rarely gets the seat.';
    if(p.inh==='non'&&r.i)return'The blocker sits in another place and changes the pocket. More substrate cannot fix that.';
    if(p.T<20)return'Cold: everything moves slowly, so they meet less often. The enzymes are fine.';return r.full>.85?'Almost every pocket is busy. More substrate hardly helps now.':'Some pockets are empty. More substrate would help.'},
  guess:{q:'A blocker shaped like the substrate slows an enzyme down. You add a lot more substrate. What happens?',choices:['The enzyme gets fast again','It stays slow','It stops completely'],answer:0,from:{inh:'comp',i:4,s:3},to:{s:40},view:'crowd',why:'Both want the same pocket. With far more substrate around, the substrate almost always gets there first. This kind of blocker is called competitive.'},
  goals:[{goal:'A competitive blocker is in the tube. Get the speed to 80 or more, and stay at 37 °C.',use:['s','T'],set:{inh:'comp',i:4},view:'crowd',concept:'enzyme-control',check:(r,p)=>Math.abs(p.T-37)>1?'changed-temperature':r.v>=80?true:'too-little-substrate',
      hints:{'changed-temperature':['Put the temperature back to 37 °C. There is another way.','Leave the heat alone. Who is competing for the pocket?'],'too-little-substrate':['The blocker still wins many pockets. How could the substrate win more often?','It is like musical chairs. Which side needs more players?']},win:'You out-numbered the blocker. That works because both use the same pocket.'},
    {goal:'This tube is in the fridge at 5 °C. Find the temperature where the enzyme is fastest.',use:['T'],set:{T:5,s:20},view:'tube',concept:'enzymes',check:(r,p)=>Math.abs(p.T-r.top)<=2?true:p.T<r.top?'too-cold':'too-hot',
      hints:{'too-cold':['Not the top yet. Is the enzyme broken here, or just slow?','Warm it a little more and watch the dot climb.'],'too-hot':['You went past the top. What happens to the shape when it gets hot?','Come back a few degrees, until the enzymes are folded again.']},win:'Warming speeds things up, until unfolding wins. The top is just before the fall.'},
    {goal:'Set the substrate to 40. Now add a blocker that still keeps the speed under 40.',use:['s','inh','i'],set:{s:40},view:'site',concept:'enzyme-control',check:(r,p)=>p.s<39?'too-little-substrate':p.inh==='none'||p.i===0?'no-blocker':p.inh==='comp'?'wrong-blocker':r.v<40?true:'too-little-blocker',
      hints:{'too-little-substrate':['Slide the substrate all the way up first.','The goal asks for 40 substrate. Then find a blocker that still works.'],'no-blocker':['Nothing is blocking yet. Choose a blocker.','Try each blocker and look at the pocket.'],'wrong-blocker':['This one shares the pocket, and the substrate is winning. Is there a blocker that does not share?','Look for the blocker that sits somewhere else.'],'too-little-blocker':['Right idea. Does it reach enough enzymes?','Slide the amount of blocker up.']},win:'A non-competitive blocker does not share the pocket, so extra substrate cannot push it out.'}],
  real:{text:['The shape of the curves is the standard textbook rule (Michaelis-Menten). The 3D shape is a real one: lysozyme from egg white, PDB entry 1LYZ.','For show: this is a made-up enzyme. Its numbers (half speed at 2 mM, unfolding near 48 °C, twice as fast for each 10 °C) are typical, but every enzyme has its own. The blockers have the usual school names; many real ones are a mix.'],
    sources:[['OpenStax Biology 2e: enzymes','https://openstax.org/books/biology-2e/pages/6-5-enzymes'],['NCBI Bookshelf, Biochemistry: enzyme inhibition','https://www.ncbi.nlm.nih.gov/books/NBK22530/'],['RCSB PDB 1LYZ: lysozyme','https://www.rcsb.org/structure/1LYZ']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
