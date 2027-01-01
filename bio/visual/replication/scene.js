/* DNA replication. The two proteins are real shapes from phage T7, a virus whose copying machine is well mapped; the plan is the same in us.
   Every letter is placed on its own: before the fork it sits in the old helix, after it in one of two new ones. */
(()=>{
const {hex,sm,lerp,clamp,M}=VIS,TW=36/1.05*Math.PI/180,RISE=3.38,GAP=15,OK=30,PAIR={A:'T',T:'A',G:'C',C:'G'};
const LET={A:'#ef6a92',T:'#f08a3c',G:'#4d9de8',C:'#3fb488'},OLD='#8f7be0',NEW='#ffcf3f',RNA='#ff5f57';
const base=n=>{const x=Math.sin(n*127.1+3.3)*43758.5453;return'ATGC'[Math.floor((x-Math.floor(x))*4)]};
const EL={C:1.7,N:1.55,O:1.5,P:1.9},T={};
const qAxis=(x,y,z)=>{/* turns z onto the given direction */const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const w=1+z,q=w<1e-5?[1,0,0,0]:[-y,x,0,w],m=Math.hypot(...q);return q.map(a=>a/m)};
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qm=(q,p,s=1)=>{const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,...p,1].map((a,i)=>i<12&&i%4<3?a*s:a))};
/* the three axes: old helix, upper copy (runs smoothly), lower copy (made in pieces) */
const AX=[{o:[0,0,0],d:[1,0,0]},{o:[-66,68,0],d:[.97,-.24,0]},{o:[-66,-88,0],d:[.97,.24,0]}];
let fin=0,phi=0;const place=(ax,u,tw)=>{const a=AX[ax],z=(ax?u+GAP:u)*RISE,k=ax?fin:0,y=ax===1?23:-23,o=k?[lerp(a.o[0],-GAP*RISE,k),lerp(a.o[1],y,k),0]:a.o,d=k?[lerp(a.d[0],1,k),lerp(a.d[1],0,k),0]:a.d;return{p:[o[0]+d[0]*z,o[1]+d[1]*z,o[2]+d[2]*z],q:qmul(qAxis(...d),[0,0,Math.sin(tw/2),Math.cos(tw/2)])}};
const pose=(u,arm)=>{const tw=TW*(u+GAP),w=sm(1.5,-GAP+2,u);if(u>1.5&&!fin)return place(0,u,tw);const B=place(arm,u,tw);if(w>=1||fin)return B;const A=place(0,u,tw),s=A.q.reduce((t,x,i)=>t+x*B.q[i],0)<0?-1:1,q=A.q.map((x,i)=>lerp(x,B.q[i]*s,w)),l=Math.hypot(...q);return{p:A.p.map((x,i)=>lerp(x,B.p[i],w)),q:q.map(x=>x/l)}};
const FLIP=[1,0,0,0];
const seg=n=>Math.floor(n/OK);                                       // which piece of the lower copy a letter belongs to
const S={
  /* write one letter into the live list */
  put(A,b,po,strand,bone,glow=0,sc=1){const t=T[b],m=qm(strand?qmul(po.q,FLIP):po.q,po.p,sc),n=t.n,c=t[bone];if(A.n+n>A.max)return;let i=A.n;for(let k=0;k<n;k++,i++){const x=t.x[k*3],y=t.x[k*3+1],z=t.x[k*3+2];A.P[i*3]=m[0]*x+m[4]*y+m[8]*z+m[12];A.P[i*3+1]=m[1]*x+m[5]*y+m[9]*z+m[13];A.P[i*3+2]=m[2]*x+m[6]*y+m[10]*z+m[14];A.R[i]=t.r[k]*sc;for(let q=0;q<3;q++)A.C[i*4+q]=lerp(c[k*3+q],255,glow);A.C[i*4+3]=t.b[k]?{old:20,neu:70,rna:110}[bone]:140+'ATGC'.indexOf(b)*25}A.n=i}};
VIS.start({id:'replication',title:'Copying DNA',icon:'🧬',open:'Copy three billion letters',concept:['dna-replication','dna-structure','nucleic-acids'],
  alt:'DNA is opened by a ring-shaped protein. Two copying proteins build a new strand on each old one, one smoothly and one in pieces.',
  cam:{t:[205,0,0],d:215,yaw:-24,pitch:8,up:.05,phi:-60,fin:0},env:{fog:[1.15,2.3],aoR:.028,wide:.28},
  set:{ring:{fade:0},pol:{fade:0},pol2:{fade:0}},
  build(st){for(const b of'ATGC'){const d=VIS.base[b],n=d.el.length,t=T[b]={n,x:d.pos,b:[...d.back].map(Number),r:[...d.el].map(e=>EL[e])};for(const[k,h]of[['old',OLD],['neu',NEW],['rna',RNA]])t[k]=new Uint8Array([...d.el].flatMap((e,i)=>{const c=t.b[i]?hex(e==='P'&&k==='old'?'#b9a8f5':h):hex(LET[b]),l=t.b[i]?(e==='O'?.18:0):(e==='N'?.2:e==='O'?.12:0);return c.map(x=>lerp(x,1,l)*255)}))}
    st.add('dna',{live:16000});const soft={11:'#f3a0b8',12:'#8fb8f0',13:'#7aa8ea',14:'#a3c6f4'};st.add('pol',{mol:'pol',colors:soft});st.add('pol2',{mol:'pol',colors:soft});st.add('ring',{mol:'helicase',colors:{15:'#f2917c',16:'#f6b48f'}})},
  beats:[
    {name:'One helix',d:7,move:7,say:'One cell becomes two. So all of this gets copied.',cam:{t:[185,0,0],d:165,yaw:14,pitch:6,phi:-52}},
    {name:'The ring',d:10,move:9,say:'A ring pulls the two strands apart.',cam:{t:[-24,-14,0],d:300,yaw:-72,pitch:46,phi:-8},set:{ring:{fade:1}},tags:[{text:'helicase',at:[-20,-14,88],from:.7}]},
    {name:'You copy',d:4,move:3.4,say:'You are the copying machine. What fits?',cam:{t:[-64,69,0],d:104,yaw:-22,pitch:8,phi:0},set:{pol:{fade:1}},hold:true,pick:{options:['A','T','G','C'],color:LET,on:(x,v)=>tryBase(x,v)}},
    {name:'Real speed',d:15,move:3,say:'That was you. Now the real machine.',cam:{t:[-66,14,0],d:450,yaw:18,pitch:30,phi:0},dial:{key:'rate',label:'Letters each second',min:.5,max:30,value:3,left:'🐢',right:'⚡',show:n=>(n<3?n.toFixed(1):Math.round(n))+' / s'}},
    {name:'In pieces',d:14,move:4,say:'The other strand runs backwards. It is copied in pieces.',cam:{t:[-150,-92,0],d:330,yaw:14,pitch:-4},set:{pol2:{fade:1}}},
    {name:'Two copies',d:11,move:6,say:'Two helices. Each keeps one old strand.',cam:{t:[-170,0,0],d:235,yaw:0,pitch:0,fin:1},set:{ring:{fade:0},pol:{fade:0},pol2:{fade:0}}}
  ],
  prep(v){v.fed=0;v.adv=0;v.fly=null},
  frame(v){
    const st=v.st,i=v.i,A=v.stage.actors.dna,rate=v.dial.rate??3;fin=v.cam.fin;
    if(i<2)v.adv=0;                                                   // letters added since "You copy" began
    if(i<2)v.fed=0;
    if(i===2){v.adv+=(v.fed-v.adv)*Math.min(1,v.dt*5+(v.calm?1:0))}
    if(i===3){let r=rate;if(v.dial.rate===3&&v.x>.35&&!v.calm)r=lerp(3,30,sm(.35,.6,v.x));v.show(r);v.adv+=r*v.dt*(v.calm?0:1)}
    if(i===4)v.adv+=5*v.dt*(v.calm?0:1);if(i>=4)v.adv=Math.max(v.adv,34);
    phi=v.cam.phi+v.adv+(i>=5?0:0);const top=Math.floor(phi)-GAP;       // last letter that can be in the upper copy
    A.n=0;const lo=Math.floor(phi)-(i===5?96:i<2?20:118),hi=Math.floor(phi)+(i===5?-GAP+20:i<2?120:52),jig=v.calm?0:.5,tm=v.time,user=i===2;
    const neuTop=user?-GAP+v.fed-1:phi-GAP+.4;                          // newest letter of the upper copy
    const wob=(p,n,s)=>{if(jig){p.p=[p.p[0],p.p[1]+Math.sin(tm*1.3+n*.21+s)*jig,p.p[2]+Math.cos(tm*1.1+n*.17+s)*jig]}return p};
    let g2=null;const beginAt=i>=2?0:1e9;
    for(let n=lo;n<=hi;n++){const u=n-phi,b=base(n),c=PAIR[b],split=u<1.5||fin;
      const p0=wob(pose(u,2),n,0),p1=wob(split?pose(u,1):pose(u,2),n,0);
      const live=user&&n===-GAP+v.fed,gl=live?.18+.16*Math.sin(tm*4):0;
      S.put(A,b,p0,0,'old');S.put(A,c,p1,1,'old',gl);
      if(v.i>=2||phi>-8){ if(n<=neuTop&&u<-GAP+1.6)S.put(A,b,p1,0,'neu')}
      /* lower copy: each piece starts near the fork and grows away from it, twice as fast as the fork moves */
      const j=seg(n),top_=(j+1)*OK-1,since=phi-GAP-2-top_,grown=since*1.3;if((since>0&&top_-n<grown)||fin){const r=top_-n<3&&!fin;S.put(A,c,p0,1,r?'rna':'neu');if(grown<OK+2&&top_-n>=grown-1)g2=n}}
    if(user){const n=-GAP+v.fed,want=base(n),po=pose(n-phi,1);
      if(v.fly){const f=v.fly;f.t+=v.dt/(f.ok?.55:.8);const k=f.ok?VIS.ease(clamp(f.t)):Math.sin(clamp(f.t)*Math.PI)*.86,o=[34,30,52].map(x=>x*(1-k));S.put(A,f.b,{p:po.p.map((x,q)=>x+o[q]),q:qmul(po.q,[0,0,Math.sin((1-k)*1.2),Math.cos((1-k)*1.2)])},0,'neu',f.ok?0:.15);if(f.t>=1||v.calm){if(f.ok)v.fed++;v.fly=null}}
      const at=M.pt(qm(qmul(po.q,FLIP),po.p),[0,6,0]);if(!v.fly&&v.x>.7&&v.fed<4)v.tag(PAIR[want]+' + ?',at,'left big')}
    v.stage.push(A);st.dna={};
    const P=pose(-GAP,1);st.pol={...st.pol,m:qm(P.q,P.p),jit:.3};if(user){st.pol.hole=lerp(0,30,v.k);st.pol.back=9;}
    if(i===3){st.pol.hole=30*(1-v.k);st.pol.back=9}
    if(i===4&&g2!=null){const p=pose(g2-phi,2);v.p2=qm(qmul(p.q,FLIP),p.p)}if(v.p2)st.pol2={...st.pol2,m:v.p2,jit:.3};else st.pol2.fade=0;
    const h=pose(-4.2,2),r=pose(-2.5,2),d=[0,1,2].map(q=>r.p[q]-h.p[q]);let spin=(phi*TW*.4)%(2*Math.PI);if(i<3)st.pol2.fade=0;
    st.ring={...st.ring,m:qm(qmul(qAxis(...d),[0,0,Math.sin(spin/2),Math.cos(spin/2)]),h.p),jit:.3};
    if(i===3&&v.x>.7)v.tag('about 30 letters a second',P.p.map((x,q)=>x+[0,48,0][q]),'up');
    if(i===4&&v.x>.4)v.tag('one piece',pose(seg(top)*OK-OK/2-phi,2).p.map((x,q)=>x+[0,13,0][q]),'up');
    if(i===5&&v.x>.6){const low=(sd,lo,hi)=>{let r=null;for(let n=Math.floor(phi)+lo;n<phi+hi;n++){const o=place(1,n-phi,TW*(n-phi+GAP)),p=M.pt(qm(sd?qmul(o.q,FLIP):o.q,o.p),[-2,8.6,0]);if(!r||p[1]<r[1])r=p}return r};v.tag('old',low(1,-62,-52));v.tag('new',low(0,-50,-40))}
  },
  win:{beat:3,dial:{rate:30}},
  guess:{question:'A cell copies its DNA. What is each new helix made of?',choices:['Two new strands','One old and one new','A mix, cut and joined'],answer:'One old and one new',hint:'Look at the colours again. Which strand did the machine build on?',why:'Each old strand is the pattern for a new one. That is how the letters stay the same.'},
  ask:'I just watched DNA replication: helicase opens the helix, DNA polymerase adds matching bases, one strand is copied smoothly and the other in Okazaki pieces. Ask me two short questions, one at a time, to check why the two strands are copied differently. Give hints, not answers.'});
function tryBase(x,v){if(v.fly||v.fed>=4)return;const n=-GAP+v.fed,ok=x===base(n);v.fly={b:x,ok,t:0};if(ok&&v.fed>=3)return'done'}
})();
