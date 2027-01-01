/* From a hand to DNA. Every layer has its true size, so the ruler is always right. Field of view goes from 26 cm to about 4 nm. */
(()=>{
const {hex,mix,sm,lerp,clamp,rnd,M}=VIS,VH=2*10*Math.tan(14*Math.PI/180),lg=Math.log10;
const SKIN=hex('#dba07c'),PINK=hex('#e39a86'),DEEP=hex('#a8634f');
/* ---- the hand: rounded limbs melted together, in cm ---- */
const F=[[-3.05,4.1,-9,[3.0,2.2,1.9],.93],[-.95,4.7,-2,[3.3,2.6,2.0],.96],[1.15,4.45,4,[3.0,2.4,1.95],.9],[3.05,3.5,13,[2.4,1.7,1.7],.78]];
const cap=(a,b,ra,rb)=>{const d=b.map((x,i)=>x-a[i]),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];return(x,y,z)=>{const t=clamp(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l),u=x-a[0]-d[0]*t,v=y-a[1]-d[1]*t,w=z-a[2]-d[2]*t;return Math.sqrt(u*u+v*v+w*w)-lerp(ra,rb,t)}};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const fingers=F.map(([x,y,a,L,r])=>{const s=Math.sin(a*Math.PI/180),c=Math.cos(a*Math.PI/180),p=[[x,y,0]];let l=0;L.forEach((q,i)=>{l+=q;p.push([x-(-s)*l,y+c*l,[.12,.42,.95][i]])});return{p,f:[cap(p[0],p[1],r*1.04,r),cap(p[1],p[2],r*.98,r*.9),cap(p[2],p[3],r*.92,r*.8)],fold:[cap(p[0],p[1],1,1),p]}});
const palm=[cap([-2.3,3.1,-.1],[-1.7,-3.6,-.1],1.25,1.35),cap([0,3.4,-.1],[0,-3.8,-.15],1.2,1.4),cap([2.2,2.8,-.1],[1.7,-3.6,-.1],1.15,1.35),cap([-1.9,-1.2,.35],[-1.3,-3.6,.2],1.35,1.2),cap([2,-.6,.15],[1.7,-3.4,.1],1.15,1.1),cap([0,-3.6,-.2],[0,-19,-.4],2.35,2.7)];
const thumb=[cap([-2.1,-2.4,.2],[-4.35,.3,.6],1.3,1.02),cap([-4.35,.3,.6],[-5.55,2.75,.85],1.0,.78)];
const hand=(x,y,z)=>{let p=1e9,f=1e9,t=1e9;for(const q of palm)p=smin(p,q(x,y,z),.9);for(const g of fingers){let a=1e9;for(const q of g.f)a=smin(a,q(x,y,z),.22);f=Math.min(f,a)}for(const q of thumb)t=smin(t,q(x,y,z),.35);return smin(smin(p,f,.7),t,.9)};
const ip=fingers[0].p[3],tip=[ip[0],ip[1]-.15,0],one=(x,y,z)=>{let a=1e9;for(const q of fingers[0].f)a=smin(a,q(x,y,z),.22);return a};tip[2]=ip[2]+.7;for(let i=0;i<40;i++)tip[2]-=one(...tip)*.9;
/* the lines of a fingertip, 0.5 mm apart; x,y in cm from the tip */
const ridge=(x,y)=>{const u=x+.02*Math.sin(y*9),w=y+.14,r=Math.hypot(u,w*(w>0?.78:.5)+.35*u*u)+.018*Math.sin(x*14+1)*Math.sin(y*11);return r/.05};
const HC=[-.4,1.9,0];
/* cells pressed against each other: every wall sits half way to the neighbour */
const pack=(C,R,det,col,gap=.25)=>{const o=VIS.ico(det);return C.map((c,i)=>{const nb=C.filter((q,j)=>j!==i&&Math.hypot(...q.map((x,k)=>x-c[k]))<R*2.6).map(q=>{const d=q.map((x,k)=>x-c[k]),l=Math.hypot(...d);return[d.map(x=>x/l),l/2-gap]});
  return{v:o.v.map(d=>{let r=R;for(const[n,l]of nb){const k=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];if(k>.05)r=smin(r,l/k,R*.35)}return d.map((x,k)=>c[k]+x*r)}),f:o.f,col:col(i)}})};
const hole=VIS.opening;
const LET={A:'#ef6a92',T:'#f08a3c',G:'#4d9de8',C:'#3fb488'};
VIS.start({id:'zoom',title:'Closer',icon:'✋',open:'How far down do you go?',concept:['levels','cell-size','organelles','dna-structure','genome'],
  alt:'A dive from a hand, through skin, one cell and its nucleus, down to the DNA helix. A ruler shows the true size at each moment.',
  cam:{t:[0,0,0],d:10,yaw:0,pitch:0,f:lg(.30),up:.035},env:{fog:[1.15,2.2],aoR:.04,wide:.25},
  set:{},
  layers:{flakeA:{unit:1e-6,show:[4e-3,2e-5],open:[3.4e-4,1.1e-4],soft:.012},flakeB:{unit:1e-6,show:[4e-3,2e-5],open:[2.6e-4,7.5e-5],soft:.012},
    organs:{unit:1e-6,show:[1.2e-4,1.2e-6],open:[8e-6,3e-6,3],soft:.05,jit:.02},nucleus:{unit:1e-6,show:[1.4e-3,1.3e-7],open:[2.5e-6,1.15e-6,5]},pores:{unit:1e-6,show:[3e-5,1.3e-7],open:[2.5e-6,1.15e-6,5]},
    thread:{unit:1e-6,show:[3e-6,1e-7],open:[9e-7,2.6e-7]}},
  build(S,v){
    const H=VIS.sdf(hand,[-7.4,-14,-2.9],[7.2,14.2,2.7],.17);
    const seg=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],t=clamp(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]*d[0]+d[1]*d[1]));return Math.hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t)};
    const curve=(...q)=>{const o=[];for(let i=0;i<=14;i++){const t=i/14,a=1-t;o.push([0,1].map(k=>a*a*a*q[0][k]+3*a*a*t*q[1][k]+3*a*t*t*q[2][k]+t*t*t*q[3][k]))}return o};
    const lines=[curve([-3.4,1.5],[-1.4,1.6],[-.7,-1.5],[-1.0,-4.4]),curve([-3.5,1.9],[-1,1.6],[1,.4],[2.6,-1.2]),curve([-1.7,4.0],[-.7,2.4],[1.4,2.0],[3.5,2.2]),curve([-2.3,-5.1],[-1,-5.35],[1,-5.35],[2.3,-5.1])];
    for(const g of fingers)for(const j of[1,2]){const a=g.p[j],b=g.p[j+1]||g.p[j],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),n=[d[1]/l,-d[0]/l];lines.push(curve([a[0]-n[0]*.85,a[1]-n[1]*.85],[a[0]-n[0]*.3,a[1]-n[1]*.3-.12],[a[0]+n[0]*.3,a[1]+n[1]*.3-.12],[a[0]+n[0]*.85,a[1]+n[1]*.85]))}
    H.c=H.v.map(p=>{let k=9;if(p[2]>0)for(const l of lines)for(let i=1;i<l.length;i++)k=Math.min(k,seg(p,l[i-1],l[i]));const g=Math.exp(-(k*k)/.016)*.34,pk=clamp((p[2]-.2)*.55)*.75;return mix(mix(SKIN,PINK,pk),DEEP,g)});
    H.v=H.v.map(p=>p.map((x,i)=>x-tip[i]));S.add('hand',{mesh:VIS.mesh([H])});
    /* the fingertip once more, fine enough to have real ridges and sweat pores */
    const rg=(x,y)=>{const r=ridge(x,y),h=.5+.5*Math.cos(r*6.2832);return h};
    const pore=(x,y)=>{const r=ridge(x,y),n=Math.round(r),a=Math.atan2(y+.14,x)*n*.62+n*.37,q=(a-Math.round(a))/(.62)*.05,d=(r-n)*.05;return Math.exp(-(q*q+d*d)/.00006)};
    const f2=(x,y,z)=>{const d=one(x+tip[0],y+tip[1],z+tip[2]);if(d>.05||d<-.05)return d;return d-(rg(x,y)-.8)*.010+pore(x,y)*.012};
    const P=VIS.sdf(f2,[-.62,-.62,-.5],[.62,.62,.03],.0098);P.c=P.v.map(p=>{const h=rg(p[0],p[1]);return mix(mix(DEEP,mix(SKIN,PINK,.72),.35+.65*Math.pow(h,.7)),DEEP,pore(p[0],p[1])*.8)});S.add('tip',{mesh:VIS.mesh([P])});
    /* flakes and living cells, in micrometres; the cell we enter is at 0 */
    let R=rnd(5);const disc=(c,r,tilt)=>{const v=[[0,0,1.1]],f=[],n=6,a0=R()*6;for(let i=0;i<n;i++){const a=a0+i/n*6.283,q=r*(.88+R()*.24);v.push([Math.cos(a)*q,Math.sin(a)*q,.2+R()*.7])}for(let i=0;i<n;i++){const j=(i+1)%n;f.push([0,1+i,1+j])}const b=v.length;v.push([0,0,-1.1]);for(let i=1;i<=n;i++)v.push([v[i][0],v[i][1],-1]);for(let i=0;i<n;i++){const j=(i+1)%n;f.push([b,b+1+j,b+1+i],[1+i,b+1+i,b+1+j],[1+i,b+1+j,1+j])}
      return{v:v.map(p=>[p[0]+c[0],p[1]+c[1],p[2]+c[2]+p[0]*tilt[0]+p[1]*tilt[1]]),f,col:mix(mix(hex('#f0c3a4'),hex('#e29f86'),R()),hex('#fbe6d2'),R()*.6)}};
    for(const[n,z,rad]of[['flakeA',46,900],['flakeB',30,420]]){const L=[];for(let y=-rad;y<=rad;y+=25)for(let x=-rad;x<=rad;x+=29){const a=x+((y/25)%2)*14.5+(R()-.5)*9,b=y+(R()-.5)*9;if(a*a+b*b<rad*rad)L.push(disc([a,b,z+(R()-.5)*5],20+R()*4,[(R()-.5)*.22,(R()-.5)*.22]))}S.add(n,{mesh:VIS.mesh(L)})}
    const C=[[0,0,0]];for(let z=0;z>-2;z--)for(let y=-7;y<8;y++)for(let x=-7;x<8;x++){const p=[(x+(y&1)*.5+(z&1)*.25)*14+(R()-.5)*4,(y+(z&1)*.4)*12.4+(R()-.5)*4,z*12.5+(R()-.5)*3.5];if(Math.hypot(...p)>9.5&&Math.hypot(p[0],p[1])<84)C.push(p)}
    const cells=pack(C,8.6,2,i=>mix(hex('#f2a7a0'),hex('#f6c29a'),R()));S.add('cells',{mesh:VIS.mesh(cells.slice(1))});
    const nu=VIS.beads();C.slice(1).forEach(c=>nu.add(c,2.9+R()*.4,c[2]<-7?'#cdbdf0':mix(hex('#8d74d8'),hex('#a78ce6'),R())));S.add('nuclei',{beads:nu.done()});
    const big=pack(C.slice(0,60),8.6,4,()=>hex('#9fd8d2'))[0];S.add('cell',{mesh:VIS.mesh([big])});
    /* inside the cell */
    const o=VIS.beads(),rv=(r)=>{for(;;){const p=[R()*2-1,R()*2-1,R()*2-1],l=Math.hypot(...p);if(l<1&&l>.1)return p.map(x=>x/l*r)}},wig=(p,d,n,st,cv)=>{const q=[p];for(let i=1;i<n;i++){const k=rv(cv);d=d.map((x,j)=>x+k[j]);const l=Math.hypot(...d);d=d.map(x=>x/l);q.push(q[i-1].map((x,j)=>x+d[j]*st))}return q};
    const free=(p,m=3.5)=>{const l=Math.hypot(...p);return l>m&&l<6.5};
    let m=0;while(m<64){const p=rv(3.7+R()*2.5),q=wig(p,rv(1),6,.24,.35);if(q.every(x=>free(x,3.35)&&(x[2]<0||Math.hypot(x[0],x[1])>2.1))){o.tube(q,.27,mix(hex('#f2803f'),hex('#f7a04f'),R()),60,.4);m++}}
    for(let k=0;k<5;k++)for(let j=0;j<26;j++){const a=j/26*2.1+.4,r=5.0+k*.17,z=(k-2)*.05;for(let w=-3;w<4;w++)o.add([Math.cos(a)*r*.92,-Math.sin(a)*r*.86,w*.17+z],.085,'#ec6fa6',120)}
    for(let k=0;k<150;k++){const p=rv(3.15+R()*1.3);wig(p,rv(1),24,.1,.5).forEach(q=>{const l=Math.hypot(...q);if(l>3.05&&l<5.4&&(q[2]<0||Math.hypot(q[0],q[1])>1.7))o.add(q,.055,mix(hex('#5b9fe6'),hex('#74c3ea'),R()),90)})}
    for(let k=0;k<70;k++)o.add(rv(4+R()*2.4),.09+R()*.16,'#7ed0a0',150);for(let k=0;k<900;k++)o.add(rv(3.2+R()*3.3),.035,'#7a6fc4',90);
    S.add('organs',{beads:o.done()});
    /* the nucleus and its gates, still micrometres: 6 across, pores 0.12 across */
    const e=VIS.ico(5),bump=p=>1+.012*Math.sin(p[0]*7+p[1]*3)+.012*Math.sin(p[1]*8+p[2]*5);S.add('nucleus',{mesh:VIS.mesh([{v:e.v.map(p=>p.map(x=>x*2.9*bump(p))),f:e.f,col:hex('#a48be8')}])});
    const g=VIS.beads(),ps=[];for(let i=0;i<1900;i++){const z=1-(i+.5)/950,t=i*2.39996+R()*.012,r=Math.sqrt(1-z*z),p=[r*Math.cos(t),r*Math.sin(t),z];if(z>-.1&&r>.012)ps.push(p)}
    for(const p of ps){const u=Math.abs(p[2])<.9?[-p[1],p[0],0]:[0,-p[2],p[1]],l=Math.hypot(...u),a=u.map(x=>x/l),b=[p[1]*a[2]-p[2]*a[1],p[2]*a[0]-p[0]*a[2],p[0]*a[1]-p[1]*a[0]],q=2.9*bump(p)+.006;for(let k=0;k<8;k++){const c=Math.cos(k*.785)*.048,s=Math.sin(k*.785)*.048;g.add([0,1,2].map(i=>p[i]*q+a[i]*c+b[i]*s),.026,k&1?'#f6b85a':'#f39a4e',40)}g.add(p.map(x=>x*(q-.012)),.034,'#5a45a0',41)}S.add('pores',{beads:g.done()});
    const th=VIS.beads(),hue=['#ef7f9e','#f3a35c','#7cb6ee','#8fd0a8','#b79af0','#f0c75e'].map(hex);const away=(p,r0,z0)=>{const r=Math.hypot(p[0],p[1])||1e-6,k=p[2]>z0&&r<r0?r0/r*(.75+.25*r/r0):1;return[p[0]*k,p[1]*k,p[2]]};for(let k=0;k<170;k++){const c=rv(.2+R()*2.1),w=wig(c,rv(1),170,.036,.62).map(p=>{const l=Math.hypot(...p);return away(l>2.6?p.map(x=>x*2.6/l):p,.16,-.25)});th.tube(w,.0155,hue[k%6],30+k%6*30,.85)}S.add('thread',{beads:th.done()});
    /* the thread itself, in nanometres: spools in the distance, real ones close by */
    const fb=VIS.beads();R=rnd(9);for(let k=0;k<64;k++){const w=wig(rv(120+R()*420),rv(1),74,13,.75).map(q=>away(q,110,-150)),c=hue[k%6];w.forEach((q,i)=>i%2||fb.add(q,5.4,c,60));fb.tube(w,1.1,'#ef6a92',90,2.2)}S.add('fibre',{beads:fb.done()});
    S.add('spool',{mol:'nucleosome',colors:{5:'#8fa8ee',6:'#a4b8f2',7:'#9c9aec',8:'#b3aef2',9:'#ef6a92',10:'#f9b7c6'}});S.add('spoolB',{mol:'nucleosome',skip:2,colors:{5:'#8fa8ee',6:'#a4b8f2',7:'#9c9aec',8:'#b3aef2',9:'#ef6a92',10:'#f9b7c6'}});S.add('spoolFar',{mol:'nucleosome',skip:5,colors:{5:'#8fa8ee',6:'#a4b8f2',7:'#9c9aec',8:'#b3aef2',9:'#ef6a92',10:'#f9b7c6'}});
    const D=VIS.fibre,li=VIS.beads(),far=VIS.beads(),RR={C:1.7,N:1.55,O:1.5,P:1.85},seq=[..."GATTACAGCTTAGCCATGACTTGCAATCGGATACCTGAGTCAATGCTTAAGC"],pair={A:'T',T:'A',G:'C',C:'G'};
    D.links.forEach(([m,L],n)=>{const near=n<3;if(!near){const q=[];for(let k=0;k<=L;k+=2)q.push(M.pt(m,[0,0,k*3.38]));far.tube(q,8.5,'#ef6a92',70,.6);return}
      for(let k=0;k<L;k++)for(const s of[0,1]){const b=s?pair[seq[k%52]]:seq[k%52],d=VIS.base[b],a=k*36/1.05*Math.PI/180,c=Math.cos(a),z=Math.sin(a);for(let i=0;i<d.el.length;i++){let x=d.pos[i*3],y=d.pos[i*3+1]*(s?-1:1),w=d.pos[i*3+2]*(s?-1:1);const p=M.pt(m,[x*c-y*z,x*z+y*c,w+k*3.38]),bk=d.back[i]==='1',e=d.el[i];li.add(p,RR[e],bk?(e==='P'?'#ffd257':e==='O'?'#c4b3f4':'#a48ae6'):mix(hex(LET[b]),e==='N'?[.75,.9,1]:[1,1,1],e==='C'?0:.18),bk?20+s*60:120+'ATGC'.indexOf(b)*30)}}});S.add('dna',{beads:li.done()});S.add('dnaFar',{beads:far.done()});
  },
  beats:[
    {name:'Hand',d:6,move:3,say:'Look at your hand. Now look closer.',cam:{f:lg(.27)}},
    {name:'Skin',d:9,move:6.5,say:'Your fingertip. Each little pit lets out sweat.',cam:{f:lg(.0072),pitch:14,yaw:-8}},
    {name:'Flakes',d:8,move:6,say:'The top is already dead. You shed it all day.',cam:{f:lg(1.9e-4),pitch:-24,yaw:6}},
    {name:'Living cells',d:9,move:6.5,say:'Below, alive. Each bubble is one cell.',cam:{f:lg(6.4e-5),pitch:-16,yaw:0}},
    {name:'One cell',d:11,move:6,say:'Go into one.',cam:{f:lg(1.45e-5),pitch:8,yaw:10},swap:{a:'Model',b:'Real cells',photo:'cells.jpg',alt:'Real cow cells under a microscope: blue nuclei, green and red fibres',credit:'Cow artery cells, dyed. ImageJ sample, NIH, public domain'},tags:[{text:'mitochondria',actor:'organs',at:[-4.6,2.6,1.5],from:.62,side:'left'},{text:'nucleus',actor:'nucleus',at:[1.6,1.6,2],from:.62}]},
    {name:'Nucleus',d:9,move:6,say:'The nucleus. Every ring is a guarded gate.',cam:{f:lg(2.7e-6),pitch:-26,yaw:-10}},
    {name:'Thread',d:9,move:6.5,say:'Inside: two metres of thread, folded.',cam:{f:lg(1.15e-6),pitch:0,yaw:0}},
    {name:'Spools',d:9,move:6.5,say:'It winds around spools.',cam:{f:lg(2.3e-8),pitch:14,yaw:-24}},
    {name:'DNA',d:12,move:7,say:'And this is DNA. Four letters, three billion long.',cam:{f:lg(5.0e-9),pitch:4,yaw:0}}
  ],
  frame(v){
    const f=10**v.cam.f,t=v.time,s={...v.st},lf=v.cam.f,k=u=>u/f*VH,B=(n,u,o={})=>s[n]={s:k(u),...o};delete s.hand;v.env.aoR=.04;
    const back=sm(lg(.02),lg(.2),lf),sh=k(.01);v.cam.t=[0,1,2].map(i=>(HC[i]-tip[i])*sh*back*(i<2?1:0));v.cam.yaw+=back*(-16+7*Math.sin(t*.5));v.cam.pitch+=back*4;
    const h1=hole(f,3.2e-3,7e-4,5);
    if(f>1.2e-3)B('hand',.01,{hole:f<.05?k(.0052):0,soft:0});if(f<.05&&f>3e-4)B('tip',.01,{hole:h1,soft:.012});
    if(f<1.4e-3&&f>3e-6){const w=.12;B('cells',1e-6,{glass:.62,wob:w,fade:sm(lg(5e-6),lg(1.3e-5),lf)});B('nuclei',1e-6,{hole:hole(f,1.6e-5,6e-6,5),fade:sm(lg(4e-6),lg(1.2e-5),lf)});B('cell',1e-6,{glass:.62,wob:w,hole:hole(f,1.3e-5,2.4e-6,7),soft:.02})}
    if(f<9e-7&&f>1.2e-8)B('fibre',1e-9,{fade:sm(lg(9e-7),lg(5e-7),lf),jit:1.2});
    if(f<6e-7){const q=k(1e-10),F=VIS.fibre,wm=M.trs([0,0,0],[Math.sin(t*.5)*3,Math.sin(t*.37)*3,Math.sin(t*.43)*2],q),fd=sm(lg(6e-7),lg(3.5e-7),lf),jit=.25;s.spool={};if(!v.face){const m=F.spools[0];const l=Math.hypot(m[8],m[9],m[10])*Math.sign(m[10]);v.face={c:[m[12],m[13],m[14]],yaw:Math.atan2(-m[8]/l,m[10]/l)*57.3,pitch:Math.asin(m[9]/l)*57.3}}const near=sm(lg(2.2e-7),lg(4e-8),lf)*sm(lg(7e-9),lg(1.9e-8),lf);v.cam.t=v.face.c.map(x=>x*q*near);v.cam.yaw+=near*(v.face.yaw+22-v.cam.yaw);v.cam.pitch+=near*(v.face.pitch+12-v.cam.pitch);const all=F.spools.map(m=>M.mul(wm,m)),n=f<1.2e-7?4:0;
      Object.assign(s.spool,{many:all.slice(0,n&&2),jit,fade:fd});s.spoolFar={many:all.slice(n),fade:fd};s.dna={m:wm,jit,fade:fd};s.dnaFar={m:wm,fade:fd};s.spoolB={many:all.slice(2,n||2),jit,fade:fd};{const gone=1-sm(lg(1.1e-7),lg(4.5e-8),lf);s.spoolB.fade*=gone;s.spoolFar.fade*=gone;s.dnaFar.fade*=gone;if(s.fibre)s.fibre.fade*=gone;if(f<1.3e-8){s.spool.hole=hole(f,1.3e-8,6e-9,6);s.spool.back=30}}if(!n)delete s.spoolB;if(!n)delete s.spool;
      if(f<2.5e-8)v.env.fog=[1.15,lerp(1.8,2.2,sm(lg(5e-9),lg(2.5e-8),lf))]}
    if(v.i===8&&v.x>.6){v.tag('A pairs with T',M.pt(s.dna.m,[-6,9,2]),'up');v.tag('G with C',M.pt(s.dna.m,[22,-9,2]))}
    for(const n in v.st)delete v.st[n];Object.assign(v.st,s)
  },
  win:{rewind:6.5},
  guess:{question:'Pull the DNA out of one of your cells and lay it straight. How long is it?',choices:['As wide as a hair','As long as your finger','Taller than you'],answer:'Taller than you',hint:'Think of the thread, folded and folded again.',why:'About two metres, packed into a nucleus far too small to see.'},
  ask:'I just zoomed from my hand down to DNA: skin, cells, nucleus, chromatin, DNA. Ask me two short questions, one at a time, to check that I can put these in order of size and say why DNA is wound around histones. Give hints, not answers.'});
})();
