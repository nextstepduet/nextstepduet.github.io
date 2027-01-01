(()=>{
/* One heartbeat. Pressures in mmHg, volumes in mL. Systole lasts about 300 ms, so a fast heart loses filling time. */
const SYSat=r=>Math.max(185,300-(r-70)*.75);
function run(p){
  const T=60000/p.rate,SYS=SYSat(p.rate),fill=Math.max(60,T-SYS),k=p.squeeze/100,
    EDV=Math.min(132,46+80*Math.min(1,fill/330)),stiff=p.valve==='stiff',leaky=p.valve==='leaky',
    aoD=stiff?92:80,open=stiff?aoD+45:aoD,
    SVtot=Math.max(0,Math.min(EDV-30,(EDV-44)*k*(stiff?.86:1))),SV=leaky?SVtot*.62:SVtot,
    ESV=EDV-SVtot,co=SV*p.rate/1000,peak=open+Math.max(6,SVtot*.42*k);
  const pv=t=>{const x=t;if(x<SYS){const q=x/SYS;return 6+ (peak-6)*Math.sin(Math.PI*Math.min(1,q*1.06))**1.4}
    const q=(x-SYS)/(T-SYS);return Math.max(4,22*Math.exp(-q*9))+(q>.8?4*(q-.8)*5:0)};
  const pa=t=>{const x=t;if(x<SYS){const q=x/SYS;return q<.25?aoD+(peak-aoD)*(q/.25):Math.max(aoD+6,peak-(peak-aoD-6)*((q-.25)/.75))}
    const q=(x-SYS)/(T-SYS);return (aoD+6)*Math.exp(-q*.13)};
  const pat=t=>{const x=t,q=(x-SYS)/(T-SYS);
    if(x<SYS)return leaky?7+21*Math.sin(Math.PI*x/SYS):7+3*Math.sin(Math.PI*x/SYS);
    return 4+6*Math.max(0,1-q*2.2)+(q>.82?10*Math.sin(Math.PI*(q-.82)/.18):0)};
  const vol=t=>{const x=t;if(x<60)return EDV;if(x<SYS)return ESV+(EDV-ESV)*Math.max(0,1-(x-60)/(SYS-60));
    return ESV+(EDV-ESV)*Math.min(1,((x-SYS)/(T-SYS))**.6)};
  const L=f=>{const o=[];for(let t=0;t<=1;t+=.004)o.push([t,f(t*T)]);return o};
  const Lv=L(pv),La=L(pa),Lat=L(pat);
  let aoOpen=1;for(const[t,v]of Lv)if(v>=pa(t*T)-.5){aoOpen=t;break}
  return{T,SYS,EDV,ESV,SV,SVtot,co,peak,aoD,pv,pa,pat,vol,Lv,La,Lat,aoOpen,leaky,stiff,back:leaky?SVtot-SV:0,ef:SVtot/EDV*100}}
const ph=(r,u)=>{const t=u*r.T,P=r.pv(t),A=r.pa(t),At=r.pat(t);
  return{t,P,A,At,V:r.vol(t),ao:P>=A-.5,mv:P<At,sys:u*r.T<r.SYS}};
function heart(c,r,p,u,t){
  const s=ph(r,u),sq=1-(r.EDV-s.V)/Math.max(1,r.EDV)*.45,k=s.sys?sq:1;
  c.text(r.leaky&&s.sys?'some blood is pushed backwards':s.sys?'both sides squeeze together':'both sides fill',300,20,{b:1,size:17});
  const cham=(x,y,w,h,lab,f,ls)=>{c.el(x,y,w,h,{f:f+'f',s:f,w:4});c.text(lab,x,y,{halo:0,b:1,size:ls||14})};
  cham(186,118,50,36,'top','e');cham(414,118,50,36,'top','a');
  cham(180,246,58*k,60*k,'right','e');cham(420,250,70*k,74*k,'LEFT','a',16);
  const valve=(x,y,open,col)=>{const d=open?24:6;c.line([[x-26,y],[x-d/2,y+(open?15:0)]],{s:col,w:6});c.line([[x+26,y],[x+d/2,y+(open?15:0)]],{s:col,w:6})};
  valve(180,176,s.mv,'e');valve(420,180,s.mv,'a');valve(420,318,s.ao,'a');
  c.text('way in: '+(s.mv?'open':'shut'),300,176,{size:14,b:1});
  c.text('way out: '+(s.ao?'open':'shut'),300,330,{size:14,b:1,c:'a'});
  if(r.leaky&&s.sys)for(let i=0;i<4;i++){const q=(t*1.2+i/4)%1;c.o(420,318-q*150,9,{f:'a',al:.8})}
  if(s.ao)for(let i=0;i<4;i++){const q=(t*1.6+i/4)%1;c.o(420+Math.sin(q*4)*8,318+q*22,9,{f:'a'})}
  c.text('from the body',96,76,{size:14,c:'soft'});c.text('from the lungs',510,76,{size:14,c:'soft'});
  c.arrow(96,92,150,110,{s:'e',w:4});c.arrow(510,92,456,110,{s:'a',w:4});
  c.text(`${Math.round(s.V)} mL inside the left side`,300,46,{size:15,halo:'bg'});
}
function body(c,r,p,u,t){
  const s=ph(r,u);
  c.text('Two circuits, one pump',300,20,{b:1});
  c.el(300,180,52,62,{f:'af',s:'a',w:4});c.text('heart',300,180,{halo:0,b:1});
  const loop=(cx,lab,col,dir)=>{const pts=[];for(let i=0;i<=40;i++){const a=Math.PI*2*i/40;pts.push([300+dir*(60+70*Math.abs(Math.sin(a/2)))*Math.sin(a)*.0+cx*0,0])}
  };
  const ring=(x1,x2,lab,col)=>{c.line([[x1,120],[x2,120],[x2,250],[x1,250]],{s:col,w:7,close:false});c.text(lab,(x1+x2)/2,100,{b:1,c:col})};
  ring(250,90,'lungs','e');ring(350,520,'body','a');
  for(let i=0;i<6;i++){const k=((t*.35+i/6)%1),pos=p=>p<.25?[250-(250-90)*p*4,120]:p<.5?[90,120+130*(p-.25)*4]:p<.75?[90+(250-90)*(p-.5)*4,250]:[250,250];
    const q=pos(k);c.o(q[0],q[1],8,{f:k<.5?'e':'a'});
    const pos2=p=>p<.25?[350+(520-350)*p*4,120]:p<.5?[520,120+130*(p-.25)*4]:p<.75?[520-(520-350)*(p-.5)*4,250]:[350,250];
    const q2=pos2((k+.5)%1);c.o(q2[0],q2[1],8,{f:(k+.5)%1<.5?'a':'e'})}
  c.text('picks up oxygen',170,278,{size:14,c:'e'});c.text('gives oxygen away',435,278,{size:14,c:'a'});
  c.box(140,296,320,38,{f:'df',s:'d',w:2,r:19});
  c.text(`${r.co.toFixed(1)} L of blood a minute`,300,315,{b:1,size:17,halo:0});
  c.text(`${p.rate} beats a minute × ${Math.round(r.SV)} mL a beat`,300,60,{size:15,c:'soft'});
}
function valveView(c,r,p,u,t){
  const s=ph(r,u),y=176,open=s.ao;
  c.text('The valve out of the left side',300,20,{b:1});
  c.text(`pressure above it: ${Math.round(s.A)} mmHg`,300,46,{size:14,c:'soft'});
  for(let i=0;i<3;i++){const a=i*2.094,d=open?72:30;c.at(300,y,1,a,()=>c.path('M0 0 Q 40 -20 '+d+' -58 Q 20 -40 0 -26 Z',{f:'af',s:'a',w:3.5}))}
  c.o(300,y,open?20:5,{f:'card',s:'a',w:3});c.o(300,y,94,{s:'a',w:5});
  if(open)for(let i=0;i<5;i++){const q=(t*1.4+i/5)%1;c.o(300+(c.rnd(i)-.5)*58,y+110-q*200,10,{f:'a'})}
  else if(r.leaky&&!s.sys)for(let i=0;i<3;i++){const q=(t*.9+i/3)%1;c.o(300+(c.rnd(i)-.5)*32,y-84+q*170,8,{f:'a',al:.7})}
  if(r.stiff)c.o(300,y,94,{s:'c',w:9,dash:[9,7]});
  c.text(`pressure below it: ${Math.round(s.P)} mmHg`,300,300,{size:14,c:'soft'});
  c.text(r.stiff?'stiff: a narrow opening, so the ventricle must push much harder':r.leaky?'leaky: when it should be shut, blood leaks back':open?'open: blood leaves the heart':'shut: blood cannot fall back in',300,326,{size:16,b:1});
}
const S={id:'heart',icon:'❤️',title:'One heartbeat',line:'Change the rate and the squeeze. Watch the valves, the pressures and how much blood goes out.',concept:['heart','blood-vessels'],
  ask:'Change the heart. When do the valves open?',point:'A valve opens only when the pressure behind it is higher than in front. Output is how much each beat sends out, times the number of beats.',
  params:[{id:'rate',label:'Heart rate',min:40,max:180,step:5,start:70,unit:'beats a minute'},{id:'squeeze',label:'How hard it squeezes',min:50,max:150,step:5,start:100,fmt:v=>v+' %'},
    {id:'valve',label:'The valve out of the heart',options:[{v:'ok',label:'Healthy'},{v:'leaky',label:'Leaky'},{v:'stiff',label:'Stiff'}],start:'ok'}],
  time:{max:1,label:'Through one beat',play:4,loop:true,fmt:v=>Math.round(v*100)+'%'},run,
  views:[{id:'body',icon:'🧍',label:'Whole',draw:body},{id:'heart',icon:'❤️',label:'Heart',draw:heart},{id:'valve',icon:'🔬',label:'Valve',draw:valveView}],
  graph(c,r,p,u){c.chart({x:{min:0,max:1,label:'Through one beat',ticks:[0,.25,.5,.75,1],fmt:v=>Math.round(v*100)+'%'},y:{min:0,max:Math.max(140,r.peak+12),ticks:[0,40,80,120],label:'Pressure (mmHg)'},
    lines:[{pts:r.Lat,color:'e',dash:[2,4],w:2.5,name:'Top chamber'},{pts:r.La,color:'c',dash:[7,4],w:2.5,name:'Artery'},{pts:r.Lv,color:'a',name:'Left ventricle'}],cursor:u,
    marks:[{x:r.aoOpen,y:r.pa(r.aoOpen*r.T),color:'a',label:'valve opens',dy:-14,dx:-6,align:'center'}]})},
  graphAlt:'Pressures in the heart and the main artery through one beat',
  chips(r,p,u){const s=ph(r,u);return[['Out each beat',Math.round(r.SV)+' mL'],['Output',r.co.toFixed(1)+' L/min'],['Filled to',Math.round(r.EDV)+' mL']]},
  say(r,p,u){const s=ph(r,u);
    if(r.stiff)return'The opening is narrow, so the ventricle has to reach a much higher pressure before any blood leaves.';
    if(r.leaky)return`About ${Math.round(r.back)} mL of each beat goes backwards instead of out, so less reaches the body.`;
    if(p.rate>150)return'Very fast. There is hardly any time to fill, so each beat sends out less.';
    if(s.ao)return'Pressure in the ventricle is above the artery, so the valve is open and blood is leaving.';
    if(s.mv)return'Pressure in the ventricle is low, so blood falls in from the chamber above. This is filling.';
    return'Both valves are shut. The ventricle is squeezing but nothing moves yet.'},
  guess:{q:'A heart beats twice as fast. Does it send out twice as much blood each minute?',choices:['Yes, exactly twice','More, but not twice','Less than before'],answer:1,from:{rate:70},to:{rate:140},view:'body',at:.5,why:'Filling happens between beats. Beat faster and there is less time to fill, so each beat sends out less. Output still rises, but not in proportion.'},
  goals:[{goal:'Get the output above 8 L a minute, with the rate no higher than 120.',use:['rate','squeeze'],set:{},view:'body',concept:'heart',check:(r,p)=>p.rate>120?'too-fast':r.co>8?true:'too-little',
      hints:{'too-fast':['Over 120 beats. Bring the rate down and find another way.','There are two ways to send out more: more beats, or more in each beat.'],'too-little':['Not enough yet. What else could you change?','Make each beat squeeze out more, then nudge the rate up to 120.']},win:'Output is how much each beat sends out, times the rate. In exercise the body uses both.'},
    {goal:'Stop the beat at the moment the valve out of the heart opens.',use:['time'],set:{rate:60},view:'valve',concept:'heart',check:(r,p,u)=>Math.abs(u-r.aoOpen)<.035?true:u<r.aoOpen?'too-early':'too-late',
      hints:{'too-early':['Not yet. The valve stays shut until the pressure inside passes the pressure in the artery.','Watch the two lines on the graph and stop where they meet.'],'too-late':['The valve is already open here. Go back a little.','Find the first moment the ventricle line reaches the artery line.']},win:'A valve has no motor. It opens only when the pressure behind it is higher.'},
    {goal:'This valve leaks. Get the output back above 5.5 L a minute without going over 100 beats.',use:['squeeze','rate'],set:{valve:'leaky',rate:70,squeeze:100},view:'heart',concept:'blood-vessels',check:(r,p)=>p.rate>100?'too-fast':r.co>5.5?true:'too-little',
      hints:{'too-little':['Some of each beat goes backwards. How can the heart make up for it?','Squeeze harder, and let the rate come up a little, but stay at 100 or less.'],'too-fast':['Over 100 beats. Use the squeeze instead.','Bring the rate back and push the squeeze higher.']},win:'A leaky valve makes the heart work harder for the same output. Over years that wears it out.'}],
  real:{text:['Real values: at rest about 70 beats a minute, roughly 70 mL out each beat, so about 5 L a minute. Artery pressure swings between about 80 and 120 mmHg; pressure in the left ventricle reaches about the same top number. Filling takes most of the time between beats.','For show: the shapes of the pressure curves are drawn to look right, not calculated from a full heart model, and the leaky and stiff valves are simple versions of real conditions.'],
    sources:[['OpenStax Anatomy and Physiology 2e: cardiac cycle','https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle'],['NHLBI: how the heart works','https://www.nhlbi.nih.gov/health/heart/anatomy'],['NHLBI: heart valve diseases','https://www.nhlbi.nih.gov/health/heart-valve-diseases']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
