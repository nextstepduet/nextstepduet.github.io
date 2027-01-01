(()=>{
/* Red cell: only the watery 60% changes size (0.4 is the part that is not free water). Plant cell: wall pushes back, P = 5 MPa x stretch. */
const RT=2.437e-3; // MPa per mOsm/L at 20 C
function run(p){
  const plant=p.cell==='plant',b=plant?0:.4,n=300*(1-b),out=p.solute==='salt'?p.c:0,ureaOut=p.solute==='urea'?p.c:0;let w=1-b,q=0,burst=null;const size=[],N=500,dt=10/N,press=[];
  for(let i=0;i<=N;i++){
    const V=b+w,P=plant?Math.max(0,5*(V-1)):0,inside=(n+q)/w;
    if(i%5===0){size.push([i*dt,100*V]);press.push(P)}
    if(!plant&&V>1.65&&burst==null)burst=i*dt;
    if(burst==null){const dw=.004*((inside-out-ureaOut)-P/RT),dq=.9*(ureaOut-q/w)*w;w=Math.max(.05,w+dw*dt);q+=dq*dt}
  }
  const V=size.at(-1)[1];
  return{size,press,burst,plant,end:V,P:press.at(-1),low:Math.min(...size.map(s=>s[1])),inside:n/(V/100-b),
    psiOut:-RT*p.c};
}
const at=(r,u)=>{const i=Math.min(100,Math.round(u*100));const burst=r.burst!=null&&u*10>=r.burst;return{V:r.size[i][1]/100,P:r.press[i],burst}};
const flow=(r,u)=>{const i=Math.min(99,Math.round(u*100)),a=r.size[Math.max(0,i-4)][1],b=r.size[Math.min(100,i+4)][1];return b-a};
const ureaIn=(p,u)=>p.solute==='urea'?1-Math.exp(-.9*u*10):0;

function dots(c,n,x,y,w,h,t,sk,o,seed=0){for(let i=0;i<n;i++){const X=x+c.rnd(i*3+seed)*w,Y=y+c.rnd(i*3+1+seed)*h;if(sk&&sk(X,Y))continue;const[a,b]=c.wob(i+seed,t,4);c.o(X+a,Y+b,5.5,o)}}

function tissue(c,r,p,u,t){
  const s=at(r,u);
  if(r.plant){
    const f=c.clamp((s.V-.86)/.2),droop=1-f;// stem bends as cells lose pressure
    c.box(225,268,150,56,{f:'cf',s:'c',r:10});c.text(p.solute==='salt'?'salt level '+p.c:'urea level '+p.c,300,297,{halo:0});
    const tip=[300+droop*120+Math.sin(t)*2,62+droop*120],stem=k=>[300+(tip[0]-300)*k*k,268-(268-tip[1])*Math.sin(k*1.57*(1+droop*.35))/Math.sin(1.57*(1+droop*.35))];
    const pts=[];for(let k=0;k<=1.001;k+=.1)pts.push(stem(k));c.line(pts,{s:'d',w:9});
    for(const[k,d]of[[.4,-1],[.58,1],[.78,-1],[.95,1]]){const[x,y]=stem(k),a=d*(.25+droop*1.1)+(d<0?Math.PI:0);c.at(x,y,1,a,()=>c.el(46,0,46,17-droop*5,{f:'df',s:'d',w:3}))}
    c.text(f>.8?'standing firm':f>.35?'getting soft':'wilted',118,60,{size:20,b:1});
  }else{
    // a tube of blood: whole cells make it cloudy, burst cells make it clear red
    for(const[x,own]of[[190,0],[410,1]]){
      const b=own&&s.burst;c.box(x-55,40,110,250,{f:'card',s:'soft',w:3,r:50});c.x.save();c.x.beginPath();c.x.roundRect(x-51,80,102,206,46);c.x.clip();c.box(x-55,80,110,220,{f:'a',al:b?.28:.6,r:0});
      if(!b){const v=own?s.V:1;for(let i=0;i<70;i++){const[q,w]=c.wob(i,t,3);c.el(x-48+c.rnd(i)*96+q,92+c.rnd(i+99)*190+w,6*Math.sqrt(v),4*Math.sqrt(v),{f:'a',al:.8})}}
      else{c.text('see-through',x,176,{size:15,halo:0,c:'soft'});c.text('red',x,196,{size:15,halo:0,c:'soft'})}
      c.x.restore();c.text(own?'your tube':'level 300',x,22)}
    c.text(s.burst?'Clear red: the cells burst':'Cloudy: the cells are whole',300,316,{size:17,b:1});
  }
}
function cell(c,r,p,u,t){
  const s=at(r,u),f=flow(r,u),n=Math.round(p.c/8),R=88*Math.sqrt(s.V),x=300,y=178,urea=p.solute==='urea',ui=ureaIn(p,u);
  const o={f:urea?'bf':'cf',s:urea?'b':'c',w:2};
  if(r.plant){const W=230,H=200,L=x-W/2*(s.V>1?1+(s.V-1)*.6:1),T=y-H/2*(s.V>1?1+(s.V-1)*.6:1),w=2*(x-L),h=2*(y-T);
    dots(c,n,14,30,570,300,t,(X,Y)=>X>L-12&&X<L+w+12&&Y>T-12&&Y<T+h+12,o);
    c.box(L,T,w,h,{f:'card',s:'d',w:10,r:22});const k=Math.min(1,Math.sqrt(s.V))*(s.V<1?.94:.965);c.x.save();c.box(x-w/2*k,y-h/2*k,w*k,h*k,{f:'df',s:'d',w:2.5,r:s.V<1?46:18});
    dots(c,30,x-w/2*k+22,y-h/2*k+22,w*k-44,h*k-44,t,null,{f:'softf',s:'soft',w:2},500);if(urea)dots(c,Math.round(ui*n*.35),x-w/2*k+22,y-h/2*k+22,w*k-44,h*k-44,t,null,o,900);c.x.restore();
    c.text(s.V<.98?'wall stays, inside shrinks':s.P>.3?'inside pushes on the wall':'wall',x,316)}
  else if(s.burst){const k=c.clamp((u*10-r.burst)/1.2);dots(c,n,14,30,570,300,t,null,o);
    for(let i=0;i<9;i++){const a=i*.7;c.at(x+Math.cos(a)*(110+30*k),y+Math.sin(a)*(82+20*k),1,a+1.57,()=>c.line([[-30,0],[0,-7],[30,0]],{s:'a',w:7,curve:true}))}
    for(let i=0;i<40;i++){const a=c.rnd(i)*6.28,d=c.rnd(i+7)*(100+80*k);c.o(x+Math.cos(a)*d*1.3,y+Math.sin(a)*d*.85,4,{f:'a',al:.55})}c.text('burst',x,y,{size:26,b:1})}
  else{const rx=R*1.18,ry=R*.95,crn=s.V<.85?(0.85-s.V)*34:0,pts=[];for(let i=0;i<=72;i++){const a=i/72*6.283,q=1+crn*.012*Math.cos(a*12);pts.push([x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q])}
    dots(c,n,14,30,570,300,t,(X,Y)=>((X-x)/(rx+16))**2+((Y-y)/(ry+16))**2<1,o);c.line(pts,{f:'af',s:'a',w:5,close:true});
    c.x.save();c.x.beginPath();c.x.ellipse(x,y,rx-12,ry-12,0,0,7);c.x.clip();const g=(X,Y)=>((X-x)/(rx-14))**2+((Y-y)/(ry-14))**2>1;for(let i=0;i<30;i++){const a=c.rnd(i+3)*6.28,d=Math.sqrt(c.rnd(i+40))*.82,[q,w]=c.wob(i,t,3);c.o(x+Math.cos(a)*d*rx+q,y+Math.sin(a)*d*ry+w,5.5,{f:'softf',s:'soft',w:2})}
    if(urea)for(let i=0;i<ui*n*.4;i++){const a=c.rnd(i+300)*6.28,d=Math.sqrt(c.rnd(i+340))*.85,[q,w]=c.wob(i,t,3);c.o(x+Math.cos(a)*d*rx+q,y+Math.sin(a)*d*ry+w,5.5,o)}c.x.restore()}
  if(Math.abs(f)>.25&&!s.burst){const w=c.clamp(Math.abs(f)*1.3,4,12),q=(t*26)%14;for(const d of[-1,1]){const far=x+d*(190+q*(f>0?-1:1)),near=x+d*(118+q*(f>0?-1:1));f>0?c.arrow(far,y,near,y,{s:'e',w}):c.arrow(near,y,far,y,{s:'e',w})}c.text('water',x-235,y,{c:'e',b:1})}
  c.text(urea?'urea outside':'salt outside',12,18,{align:'left',c:urea?'b':'c'});
}
function membrane(c,r,p,u,t){
  const s=at(r,u),f=flow(r,u),y=170,urea=p.solute==='urea',ui=ureaIn(p,u);
  if(s.burst){c.text('The membrane has torn open.',300,150,{size:20,b:1});for(const[a,b]of[[0,190],[410,600]])for(let x=a+10;x<b;x+=20){c.o(x,y-24,8,{f:'af',s:'a'});c.o(x,y+24,8,{f:'af',s:'a'});c.line([[x-3,y-16],[x-3,y-2]],{s:'a',w:2});c.line([[x-3,y+2],[x-3,y+16]],{s:'a',w:2})}return}
  const pore=x=>[180,420].some(q=>Math.abs(x-q)<34);
  for(let x=10;x<600;x+=20)if(!pore(x)){c.o(x,y-24,8,{f:'af',s:'a'});c.o(x,y+24,8,{f:'af',s:'a'});for(const d of[-3,3]){c.line([[x+d,y-16],[x+d,y-2]],{s:'a',w:2});c.line([[x+d,y+2],[x+d,y+16]],{s:'a',w:2})}}
  for(const q of[180,420])for(const d of[-1,1])c.path('M-9 -36 Q9 0 -9 36 Q-20 40 -20 0 Q-20 -40 -9 -36Z',{x:q+d*20,y,k:1,rot:d<0?0:Math.PI,f:'ef',s:'e',w:2.5});
  const o={f:urea?'bf':'cf',s:urea?'b':'c',w:2.5},n=Math.round(p.c/14);
  for(let i=0;i<n;i++){const[a,b]=c.wob(i,t,5);c.o(16+c.rnd(i*2)*568+a,34+c.rnd(i*2+1)*84+b,9,o)}
  const ni=Math.round(r.inside/14*(r.plant?1:1));for(let i=0;i<Math.min(46,ni);i++){const[a,b]=c.wob(i+60,t,5);c.o(16+c.rnd(i*2+401)*568+a,222+c.rnd(i*2+400)*82+b,9,{f:'softf',s:'soft',w:2.5})}
  if(urea)for(let i=0;i<n*ui;i++){const[a,b]=c.wob(i+60,t,5);c.o(16+c.rnd(i*2+701)*568+a,222+c.rnd(i*2+700)*82+b,9,o)}
  // water: always both ways, more one way
  const sp=.5,rate=c.clamp(f/4,-1,1);for(const[j,q]of[180,420].entries())for(let i=0;i<8;i++){const down=(i/8+.06)<(.5+rate*.5),z=(t*sp+i/8+j*.06)%1,yy=down?60+z*220:280-z*220,xx=q+Math.sin(z*9+i)*3+(Math.abs(yy-y)>40?(c.rnd(i+j*9)-.5)*70*Math.min(1,(Math.abs(yy-y)-40)/60):0);c.o(xx,yy,6,{f:'e'});c.o(xx-5,yy+5,3,{f:'ef',s:'e',w:1});c.o(xx+5,yy+5,3,{f:'ef',s:'e',w:1})}
  if(Math.abs(f)>.25)f>0?c.arrow(300,95,300,255,{s:'e',w:9}):c.arrow(300,255,300,95,{s:'e',w:9});
  c.text('OUTSIDE',12,16,{align:'left',b:1});c.text('INSIDE',12,326,{align:'left',b:1});c.text('water channel',180,326);c.text(Math.abs(f)<=.25?'no overall movement':f>0?'more water goes in':'more water goes out',420,16,{c:'e',b:1});
}
const S={id:'osmosis',icon:'💧',title:'Osmosis: where does water go?',line:'Change the salt outside a cell. Watch it swell, shrink or burst.',concept:['diffusion-osmosis','water-potential','membrane'],
  ask:'Change what is outside. Where does the water go?',point:'Water moves toward the side with more dissolved stuff that cannot cross. A wall lets a plant cell push back; a red cell has no wall.',
  params:[{id:'c',label:'Dissolved stuff outside',min:0,max:600,step:10,start:300,unit:'mOsm/L'},
    {id:'cell',label:'Kind of cell',options:[{v:'animal',label:'Red blood cell'},{v:'plant',label:'Plant cell'}],start:'animal'},
    {id:'solute',label:'What is dissolved',options:[{v:'salt',label:'Salt (cannot cross)'},{v:'urea',label:'Urea (can cross)'}],start:'salt'}],
  time:{max:10,label:'Time',play:5,fmt:v=>v<.3?'start':v>9.7?'end':Math.round(v*10)+'%'},run,
  views:[{id:'tissue',icon:'🧪',label:'Whole',draw:tissue},{id:'cell',icon:'🔴',label:'Cell',draw:cell},{id:'membrane',icon:'🔬',label:'Membrane',draw:membrane}],
  graph(c,r,p,u){c.chart({x:{min:0,max:10,label:'Time (not to scale)',ticks:[0,10],fmt:v=>v?'later':'start'},y:{min:0,max:180,ticks:[0,50,100,150],label:'Cell size (%)'},bands:r.plant?[]:[{from:165,to:180,color:'af',label:'bursts'}],lines:[{pts:[[0,100],[10,100]],color:'soft',dash:[3,5],w:2},{pts:r.burst!=null?r.size.filter(s=>s[0]<=r.burst+.1):r.size,color:'a',name:r.plant?'Living part of the cell':'Red blood cell'}],cursor:u*10})},
  graphAlt:'Cell size over time',
  chips(r,p,u){const s=at(r,u);return[['Cell size',s.burst?'burst':Math.round(s.V*100)+'%'],...(r.plant?[['Push on the wall',s.P.toFixed(2)+' MPa']]:[]),['Inside at the start','300 mOsm/L']]},
  say(r,p,u){const s=at(r,u),f=flow(r,u);
    if(s.burst)return p.solute==='urea'?'Urea slipped in and water followed it. With no wall, the red cell burst.':'Too much water came in. A red cell has no wall, so it burst.';
    if(Math.abs(f)>.25)return f>0?(p.solute==='urea'?'Urea crosses into the cell, so it no longer holds water outside. Water moves in.':'There is more dissolved stuff inside, so water moves in.'):'There is more dissolved stuff outside, so water moves out.';
    if(r.plant)return s.P>.3?`Water has stopped: the wall pushes back with ${s.P.toFixed(2)} MPa. The cell is firm.`:s.V<.97?'Water left. The living part pulled away from the wall, and the plant goes limp.':'No push on the wall. The cell is only just full.';
    return s.V>1.04?'The cell is swollen, but it holds.':s.V<.96?'The cell has lost water and is wrinkled.':'Water still crosses both ways, equally. The size stays the same.'},
  guess:{q:'A red blood cell falls into pure water. What will it do?',choices:['Shrink','Stay the same','Swell until it bursts'],answer:2,from:{c:300},to:{c:0},view:'cell',why:'Water moves toward the side with more dissolved stuff. That is the inside of the cell. This is why a hospital drip is never plain water.'},
  goals:[{goal:'Make the red cell shrink to about 80% of its size.',use:['c'],set:{},view:'cell',concept:'diffusion-osmosis',check:r=>Math.abs(r.end-80)<=3?true:r.end>103?'wrong-direction':r.end>83?'too-little':'too-much',
      hints:{'wrong-direction':['Your cell got bigger. Which side has more dissolved stuff now?','Water should leave. It goes toward the side with more salt. Which way will you slide?'],'too-little':['It shrank a little, or not at all. What pulls more water out?','Compare inside, 300, with outside. Make the difference larger.'],'too-much':['It lost too much water. Is the outside a bit too strong?','Take smaller steps back and watch the size.']},win:'At about 450 outside, water left until inside and outside matched again.'},
    {goal:'This plant has wilted. Get the push on its walls above 0.5 MPa.',use:['c'],set:{cell:'plant',c:480},view:'tissue',concept:'water-potential',check:r=>r.P>.5?true:r.P>0?'too-little':'still-limp',
      hints:{'still-limp':['The living part is still smaller than its wall. Does it need more water, or less?','Water comes in when the outside has less dissolved stuff than the inside, 300.'],'too-little':['The cell is filling, but the push is small. What would bring in even more water?','Think of rain on dry soil. What does it do to the salt level?']},win:'With weak soil water, cells fill and press on their walls. That push holds up a soft stem.'},
    {goal:'Keep the outside at 300, the same as inside. Make the red cell burst anyway.',use:['c','solute'],set:{},view:'membrane',concept:'membrane',check:(r,p)=>Math.abs(p.c-300)>10?'changed-amount':r.burst!=null?true:'wrong-solute',
      hints:{'changed-amount':['Put the outside back to 300. The trick is not in the amount.','Equal numbers, different result. What else could differ about the dissolved stuff?'],'wrong-solute':['This stuff stays outside and holds water there. What if it could slip through?','Look at the two kinds of dissolved stuff. Which one cannot hold water outside for long?']},win:'Urea crosses the membrane, so it cannot hold water outside. What counts is the stuff that cannot cross.'}],
  real:{text:['Real values: blood is about 290 mOsm/L (300 here for easy numbers), and red cells start to burst in salt water of roughly half that strength. The sizes come from the standard rule that only the free water, about 60% of the cell, changes.','For show: the speed, the plant cell (its inside is set to 300, wall stiffness 5 MPa) and the number of dots.'],
    sources:[['OpenStax Biology 2e: passive transport','https://openstax.org/books/biology-2e/pages/5-2-passive-transport'],['OpenStax Biology 2e: water potential in plants','https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants'],['MedlinePlus: osmotic fragility test','https://medlineplus.gov/ency/article/003641.htm']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
