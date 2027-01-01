(()=>{
/* 28 days. Germs double; B cells that happen to fit multiply and pour out antibody. Memory cells make the second time much faster. */
const D=28;
function run(p){
  const memory=p.before==='none'?0:p.before==='vaccine'&&p.germ==='B'?0:1,
    weak=p.strength/100,lag=memory?.8:5,rise=memory?2.3:1,Amax=memory?92:58;
  let G=p.dose,A=memory?6:0,M=memory?10:0;const g=[],a=[],m=[],dt=.25;
  for(let d=0;d<=D/dt;d++){const t=d*dt;
    G=Math.max(0,G+G*(.8-.085*A*weak)*dt);if(G<.05)G=0;G=Math.min(110,G);
    if(t>lag)A+=(A+.45)*(1-A/Amax)*rise*(G>0?1:.35)*weak*.62*dt;
    A=Math.max(0,A-A*.035*dt);M=Math.min(45,M+(A>1?A*.016*weak*dt:0));
    if(d%2===0){g.push([t,G]);a.push([t,A]);m.push([t,M])}}
  const peakG=Math.max(...g.map(q=>q[1])),peakA=Math.max(...a.map(q=>q[1])),
    clear=g.find(q=>q[0]>1&&q[1]<.5),ill=peakG>25;
  return{g,a,m,memory,peakG,peakA,ill,clear:clear?clear[0]:null,weak,germ:p.germ,before:p.before,
    worst:g.reduce((x,q)=>q[1]>x[1]?q:x)[0]}}
const now=(r,u)=>{const i=Math.min(r.g.length-1,Math.round(u*(r.g.length-1)));return{d:u*D,G:r.g[i][1],A:r.a[i][1],M:r.m[i][1]}};
function bodyV(c,r,p,u,t){
  const s=now(r,u),sick=s.G>25;
  c.o(300,96,46,{f:sick?'cf':'df',s:sick?'c':'d',w:4});c.text(sick?'🤒':'🙂',300,96,{size:34,halo:0});
  c.path('M-46 0 Q0 -22 46 0 L36 110 Q0 126 -36 110 Z',{x:300,y:150,f:'df',s:'d',w:4});
  c.text(sick?'ill: the germ is winning':s.G>0?'the germ is still there, but losing':'well: the germ has gone',300,296,{b:1,size:18});
  for(let i=0;i<Math.round(Math.min(40,s.G/2.5));i++){const[a,b]=c.wob(i,t,7);c.line([[280+c.rnd(i)*40+a-8,150+c.rnd(i+9)*100+b],[280+c.rnd(i)*40+a+8,150+c.rnd(i+9)*100+b]],{s:'c',w:5})}
  for(let i=0;i<Math.round(Math.min(26,s.A*2));i++){const[a,b]=c.wob(i+40,t,7),x=270+c.rnd(i+30)*60+a,y=150+c.rnd(i+31)*100+b;c.line([[x,y],[x,y-9]],{s:'a',w:3});c.line([[x,y-9],[x-7,y-16]],{s:'a',w:3});c.line([[x,y-9],[x+7,y-16]],{s:'a',w:3})}
  for(const[x,lab]of[[150,'lymph node'],[450,'lymph node']]){c.el(x,180,24,30,{f:'bf',s:'b',w:3});c.text(lab,x,224,{size:13,c:'b'})}
  c.text(`day ${Math.round(s.d)}`,300,24,{b:1,size:18});
  c.text(`germs ${Math.round(s.G)} · antibody ${s.A.toFixed(1)} · memory cells ${Math.round(s.M)}`,300,324,{size:14,c:'soft'});
  if(r.memory)c.text('you have met this one before',300,52,{size:14,c:'d',b:1});
}
function node(c,r,p,u,t){
  const s=now(r,u),fit=(i)=>i===4;
  c.text('In a lymph node: thousands of B cells, each a different shape',300,20,{size:15,b:1});
  for(let i=0;i<9;i++){const x=80+(i%5)*110,y=100+Math.floor(i/5)*106,me=fit(i),grow=me?1+Math.min(1.1,s.A*.12):1;
    c.o(x,y,26*grow,{f:me?'bf':'card',s:me?'b':'soft',w:me?4:2.5});
    for(let j=0;j<3;j++){const a=-1.1+j*1.1;c.at(x+Math.cos(a)*26*grow,y+Math.sin(a)*26*grow,grow,a,()=>{c.line([[0,0],[12,0]],{s:me?'b':'soft',w:3});c.line([[12,0],[17,me?-5:5]],{s:me?'b':'soft',w:3})})}
    if(me&&s.A>1)for(let j=0;j<6;j++){const q=(t*.5+j/6)%1,ax=x+Math.cos(j)*46*q*2,ay=y+Math.sin(j)*46*q*2;c.line([[ax,ay],[ax,ay-8]],{s:'a',w:3});c.line([[ax,ay-8],[ax-6,ay-14]],{s:'a',w:3});c.line([[ax,ay-8],[ax+6,ay-14]],{s:'a',w:3})}}
  c.text('this one happens to fit the germ',300,290,{b:1,c:'b',size:16});
  c.text(s.A>2?'it has multiplied into thousands of copies, all making the same antibody':'it is waiting for a germ of the right shape',300,318,{size:14,c:'soft'});
  for(let i=0;i<Math.min(10,Math.round(s.G/4));i++){const[a,b]=c.wob(i,t,6);c.line([[40+c.rnd(i)*520+a-7,250+b],[40+c.rnd(i)*520+a+7,250+b]],{s:'c',w:5})}
}
function fitView(c,r,p,u,t){
  const s=now(r,u),ok=r.germ==='A'||p.before!=='vaccine';
  c.text('Why a vaccine only works against the one germ',300,20,{b:1,size:16});
  const germ=(x,y,k,lab,notch)=>{c.box(x-46*k,y-26*k,92*k,52*k,{f:'cf',s:'c',w:3,r:10});
    for(let i=0;i<3;i++)c.box(x-30*k+i*30*k,y-34*k,16*k,(notch?14:22)*k,{f:'cf',s:'c',w:3,r:4});
    c.text(lab,x,y+(notch?0:0),{halo:0,b:1,size:15})};
  const anti=(x,y,k,notch,col)=>{c.line([[x,y+40*k],[x,y+6*k]],{s:col,w:7*k});
    c.line([[x,y+6*k],[x-26*k,y-20*k]],{s:col,w:7*k});c.line([[x,y+6*k],[x+26*k,y-20*k]],{s:col,w:7*k});
    for(const d of[-1,1])c.box(x+d*26*k-8*k,y-30*k,16*k,(notch?14:22)*k,{f:col+'f',s:col,w:3,r:4})};
  germ(170,120,1,'germ A',false);anti(170,230,1,false,'a');
  germ(430,120,1,'germ B',true);anti(430,230,1,false,'a');
  c.text('fits',170,176,{c:'d',b:1,size:16});c.text('does not fit',430,176,{c:'soft',b:1,size:16});
  c.text(r.germ==='A'?'the germ here is A':'the germ here is B',300,296,{b:1,size:16});
  c.text(ok?'':'A vaccine against A does nothing against B.',300,324,{size:15,c:'c',b:1});
}
const S={id:'immune',icon:'🛡️',title:'Meeting a germ twice',line:'Catch a germ, then meet it again. See why the second time is hardly noticed.',concept:['immune-adaptive','vaccines','immune-barriers'],
  ask:'Let a germ in. How fast does the body answer?',point:'The first answer is slow, because one B cell in thousands has to be found and multiplied. Memory cells make the second answer fast and large.',
  params:[{id:'dose',label:'How many germs get in',min:1,max:20,step:1,start:5},
    {id:'before',label:'Have you met it before?',options:[{v:'none',label:'No'},{v:'vaccine',label:'Vaccinated against A'},{v:'had',label:'Had it before'}],start:'none'},
    {id:'germ',label:'Which germ',options:[{v:'A',label:'Germ A'},{v:'B',label:'Germ B'}],start:'A'},
    {id:'strength',label:'How well the immune system works',min:20,max:100,step:20,start:100,unit:'%'}],
  time:{max:D,unit:'days',label:'Day',play:9,rest:0,button:'Let the germ in'},run,
  views:[{id:'body',icon:'🧍',label:'Whole',draw:bodyV},{id:'node',icon:'🔴',label:'Lymph node',draw:node},{id:'fit',icon:'🔬',label:'Shapes',draw:fitView}],
  graph(c,r,p,u){c.chart({x:{min:0,max:D,label:'Days',ticks:[0,7,14,21,28]},y:{min:0,max:Math.max(100,r.peakG+5),ticks:[0,25,50,75,100],label:'Germs, and antibody level'},
    bands:[{from:25,to:Math.max(100,r.peakG+5),color:'cf',label:'ill'}],lines:[{pts:r.m,color:'b',dash:[2,5],w:2.5,name:'Memory cells'},{pts:r.a,color:'a',dash:[7,4],w:2.5,name:'Antibody'},{pts:r.g,color:'c',name:'Germs'}],cursor:u*D})},
  graphAlt:'Germs, antibody and memory cells over 28 days',
  chips(r,p,u){const s=now(r,u);return[['Germs',Math.round(s.G)+''],['Antibody',s.A.toFixed(1)],['Was ill',r.ill?'yes':'no']]},
  say(r,p,u){const s=now(r,u);
    if(r.before==='vaccine'&&r.germ==='B')return'The vaccine was against germ A. Antibodies only fit the shape they were made for, so this is a first meeting all over again.';
    if(r.memory)return s.d<3?'Memory cells are already here, so antibody rises within a day or two.':'The germ is caught before it can multiply. You may not even notice this one.';
    if(s.d<5)return'Nothing much yet. The right B cell has to be found among thousands and multiplied first. This takes about a week.';
    if(s.G>25)return'The germ is winning for now. This is when you feel ill.';
    return'Antibody is rising and the germ is falling. Some of those B cells stay behind as memory cells.'},
  guess:{q:'You meet the same germ a second time, years later. What happens?',choices:['The same illness again','A much faster answer, often no illness','Nothing at all happens'],answer:1,from:{before:'none'},to:{before:'had'},view:'body',at:0,why:'Memory cells from the first time are still there, and they are already the right shape. The answer starts within a day instead of a week, so the germ never gets going.'},
  goals:[{goal:'Let the same germ in and get through it without ever being ill.',use:['before','dose'],set:{dose:10},view:'body',concept:'immune-adaptive',check:(r,p)=>!r.ill?true:p.before==='none'?'never-met':'wrong-germ',
      hints:{'never-met':['A first meeting takes about a week, so the germ has time to multiply.','What would make the answer start on day one instead?'],'wrong-germ':['Still ill. Does the thing you met before match the germ you have now?','Check which germ you let in.']},win:'Memory cells answer in a day. That is the whole idea behind a vaccine.'},
    {goal:'Show that a vaccine is picky: be vaccinated, and still become ill.',use:['before','germ'],set:{dose:10,before:'vaccine'},view:'fit',concept:'vaccines',check:(r,p)=>p.before!=='vaccine'?'not-vaccinated':r.ill?true:'wrong-germ',
      hints:{'not-vaccinated':['Keep the vaccination. The point is that it does not always help.','Set it back to vaccinated against A.'],'wrong-germ':['The vaccine is working here, because it matches. What if the germ were a different shape?','Switch the germ and look at the shapes picture.']},win:'Antibodies fit one shape. A flu vaccine for last year may not fit this year.'},
    {goal:'A first meeting with a weak immune system: find the day the germs are highest.',use:['time','strength'],set:{before:'none',dose:10,strength:40},at:0,view:'body',concept:'immune-barriers',check:(r,p,u)=>p.strength>60?'made-it-strong':Math.abs(u*D-r.worst)<1.5?true:u*D<r.worst?'too-early':'too-late',
      hints:{'made-it-strong':['Keep the immune system at 40% for this one.','Put the strength back down and look for the top of the germ line.'],'too-early':['The germs are still climbing here. Move the day on.','Follow the germ line to its highest point.'],'too-late':['Past the top. Come back a few days.','The top is where antibody has just caught up with the germs.']},win:'The germs climb until antibody catches up. A weaker system takes longer, so the illness is worse and lasts longer.'}],
  real:{text:['Real: a first answer takes about 5 to 10 days, a second answer 1 to 3 days and reaches a much higher antibody level. Memory cells can last decades. Antibodies fit one shape, which is why vaccines are made for one germ, or one year of flu.','For show: all the numbers here are made up units on a simple model, not real cell counts, and "ill" is drawn at a line we chose. Real illness depends on the germ, the dose and the person.'],
    sources:[['OpenStax Biology 2e: adaptive immune response','https://openstax.org/books/biology-2e/pages/42-2-adaptive-immune-response'],['NCBI Bookshelf, Immunobiology: immunological memory','https://www.ncbi.nlm.nih.gov/books/NBK27158/'],['CDC: how vaccines work','https://www.cdc.gov/vaccines/basics/explaining-how-vaccines-work.html']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
