/* The stage: a small WebGL2 picture engine for the "see" layer. No libraries, no network.
   Draws spheres (atoms, beads), meshes (skin, cells) and see-through shells, then adds soft shadow in the corners, ink outlines and fog.
   Everything is a function of the time T, so any moment can be shown, dragged to, or printed. */
(()=>{
const V=window.VIS=window.VIS||{};
/* ---------- numbers ---------- */
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*t*(t*(6*t-15)+10),sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(a,b,t)=>typeof a==='number'?lerp(a,b,t):a.map((x,i)=>lerp(x,b[i],t));
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const M={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  trs(p,r,s){const[a,b,c]=r.map(v=>v*Math.PI/180),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c); // Rz*Ry*Rx
    return new Float32Array([cc*cb*s,sc*cb*s,-sb*s,0,(cc*sb*sa-sc*ca)*s,(sc*sb*sa+cc*ca)*s,cb*sa*s,0,(cc*sb*ca+sc*sa)*s,(sc*sb*ca-cc*sa)*s,cb*ca*s,0,p[0],p[1],p[2],1])},
  pt(m,p){return[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i])}
};
Object.assign(V,{clamp,lerp,ease,sm,rnd,mix,hex,M});

/* ---------- molecules ---------- */
const mols={},b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
V.mol=(n,d)=>{mols[n]=d;d.P=b64(d.pos,Int16Array);d.C=b64(d.cls,Uint8Array);d.pos=d.cls=0};V.mols=mols;
V.bases=b=>{V.base=b};
const RAD=[1.7,1.55,1.5,1.85,1.85],EL=[[1,1,1,0],[.35,.6,1,.2],[1,.4,.45,.16],[1,.75,.2,.55],[1,.9,.3,.5]];
/* group colours of data/*.js: atom class = group*8 + element */
const G={0:'#9d86e0',1:'#5aa0ea',2:'#f7a531',3:'#f0608f',4:'#ff6a3d',5:'#8f7be0',6:'#a48ae6',7:'#7a9be8',8:'#6fb0e6',9:'#f0628e',10:'#f9b04a',
  11:'#b7a3ea',12:'#9a86e2',13:'#8a9aee',14:'#a78ee8',15:'#f28a72',16:'#eaa05f',17:'#e8718f',18:'#f0a08c',19:'#ffd23f'};
V.G=G;
const shade=(h,e)=>{const c=hex(h),t=EL[e];return[0,1,2].map(i=>lerp(c[i],t[i],t[3]))};

/* ---------- shapes ---------- */
V.ico=n=>{const t=(1+5**.5)/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(x=>x/l)}),f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  while(n--){const m={},h=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(m[k]==null){const p=v[a].map((x,i)=>x+v[b][i]),l=Math.hypot(...p);m[k]=v.push(p.map(x=>x/l))-1}return m[k]};f=f.flatMap(([a,b,c])=>{const x=h(a,b),y=h(b,c),z=h(c,a);return[[a,x,z],[b,y,x],[c,z,y],[x,y,z]]})}return{v,f}};
/* join many {pos,idx,col}; normals come from the faces */
V.mesh=list=>{const P=[],I=[],C=[];for(const m of list){const o=P.length/3;for(const p of m.v)P.push(...p);for(const f of m.f)I.push(f[0]+o,f[1]+o,f[2]+o);for(let i=0;i<m.v.length;i++)C.push(...(m.c?m.c[i]:m.col))}
  const N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],u=[0,1,2].map(k=>P[b+k]-P[a+k]),w=[0,1,2].map(k=>P[c+k]-P[a+k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)N[q+k]+=n[k]}
  return{pos:new Float32Array(P),nor:N,col:new Uint8Array(C.map(x=>x*255)),idx:new Uint32Array(I)}};
/* surface of a distance function in a box (surface nets) */
V.sdf=(f,lo,hi,h)=>{const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[X,Y,Z]=n,S=new Float32Array(X*Y*Z),at=(i,j,k)=>i+X*(j+Y*k),v=[],F=[],id=new Int32Array(X*Y*Z).fill(-1);
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)S[at(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let c=0,s=[0,0,0],m=0;for(let q=0;q<8;q++)if(S[at(i+(q&1),j+(q>>1&1),k+(q>>2))]<0)m|=1<<q;if(!m||m===255)continue;
    for(let a=0;a<8;a++)for(const b of[a|1,a|2,a|4])if(b!==a&&(m>>a&1)!==(m>>b&1)){const A=S[at(i+(a&1),j+(a>>1&1),k+(a>>2))],B=S[at(i+(b&1),j+(b>>1&1),k+(b>>2))],t=A/(A-B);s[0]+=lerp(a&1,b&1,t);s[1]+=lerp(a>>1&1,b>>1&1,t);s[2]+=lerp(a>>2,b>>2,t);c++}
    id[at(i,j,k)]=v.push([lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h])-1}
  const D=[1,X,X*Y];for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=at(i,j,k),a=S[o]<0;for(let d=0;d<3;d++){if(a===(S[o+D[d]]<0))continue;const u=D[(d+1)%3],w=D[(d+2)%3],q=[id[o],id[o-u],id[o-u-w],id[o-w]];if(q.some(x=>x<0))continue;a?F.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]):F.push([q[0],q[2],q[1]],[q[0],q[3],q[2]])}}
  return{v,f:F}};
/* beads: a list builder for instanced spheres */
V.beads=()=>{const P=[],R=[],C=[],o={add(p,r,c,id=0){P.push(p[0],p[1],p[2]);R.push(r);const h=typeof c==='string'?hex(c):c;C.push(h[0]*255,h[1]*255,h[2]*255,id);return o},
  tube(pts,r,c,id=0,step=.55){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/(r*step)));for(let k=0;k<n;k++)o.add(mix(a,b,k/n),r,c,id)}return o},
  done:()=>({pos:new Float32Array(P),rad:new Float32Array(R),col:new Uint8Array(C),n:R.length})};return o};

/* ---------- shaders ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform mat4 uV,uP,uM;uniform float uS,uTime;uniform vec2 uRes;uniform vec3 uKey,uShade,uRim,uBg1,uBg2;uniform vec4 uTint;uniform vec2 uFog;uniform vec4 uCut;uniform float uFade,uGlass,uGlow,uSoft,uBack;
vec3 bg(vec2 f){vec2 q=(f/uRes-vec2(.5,.56))*vec2(min(uRes.x/uRes.y,1.6),1.);return mix(uBg1,uBg2,smoothstep(.05,.95,length(q)*1.25));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`,LIT=`
layout(location=0)out vec4 o;
vec4 lit(vec3 c,vec3 n,vec3 p,float id){
  if(uFade<1.&&ign(gl_FragCoord.xy)>uFade)discard;
  if(uCut.w>0.&&uBack>1e5){float d=length(p.xy/-p.z*uCut.z-uCut.xy);if(d<uCut.w*(1.-uSoft*ign(gl_FragCoord.xy)))discard;}
  c=mix(c,uTint.rgb,uTint.a);
  float k=dot(n,normalize(vec3(-.42,.62,.66)))*.5+.5;k=k*k*.75+k*.25;
  vec3 r=c*mix(uShade,uKey,k);
  float f=1.-clamp(n.z,0.,1.);r+=uRim*pow(f,3.)*.55*(.4+.6*max(n.y,0.));
  r+=.10*pow(max(dot(n,normalize(vec3(-.3,.5,.9))),0.),24.);
  r=mix(r,c*1.25+.12,uGlow);
  float z=-p.z;
  if(uGlass>0.)return vec4(mix(r,bg(gl_FragCoord.xy),smoothstep(uFog.x,uFog.y,z)),clamp(uGlass*(.16+1.1*pow(f,1.6)),0.,1.));
  return vec4(mix(r,bg(gl_FragCoord.xy),smoothstep(uFog.x,uFog.y,z)),id);}
`;
const SPH=[HEAD+`
layout(location=0)in vec2 q;layout(location=1)in vec3 a;layout(location=2)in vec3 b;layout(location=3)in float r;layout(location=4)in vec4 c;
uniform float uT,uJit,uR;flat out vec3 vC;flat out float vR,vI;out vec2 vQ;out vec3 vPc;
void main(){vec3 p=mix(a,b,uT);if(uJit>0.){vec3 h=p*.043;p+=uJit*vec3(sin(uTime*2.3+h.y*6.+h.z*3.),sin(uTime*2.7+h.z*6.+h.x*3.),sin(uTime*2.1+h.x*6.+h.y*3.));}
 vec4 v=uV*uM*vec4(p,1.);vR=r*uS*uR;if(uCut.w>0.&&uBack<1e5&&-v.z<uCut.z+uBack){float h=length(v.xy/-v.z*uCut.z-uCut.xy);vR*=smoothstep(uCut.w-1.5,uCut.w+1.5,h);}vPc=v.xyz;vQ=q;vC=c.rgb;vI=c.a;v.xy+=q*vR*1.02;v.z+=vR*.0;gl_Position=uP*v;}`,
HEAD+LIT+`flat in vec3 vC;flat in float vR,vI;in vec2 vQ;in vec3 vPc;
void main(){vec2 q=vQ*1.02;float d=dot(q,q);if(d>1.)discard;vec3 n=vec3(q,sqrt(1.-d));vec3 p=vPc+n*vR;if(-p.z<.02)discard;vec2 zw=vec2(uP[2][2]*p.z+uP[3][2],-p.z);gl_FragDepth=zw.x/zw.y*.5+.5;o=lit(vC,n,p,vI);}`],
MSH=[HEAD+`
layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec4 c;out vec3 vN,vP,vC,vO;out float vI;uniform float uWob;
void main(){vec3 p=a;if(uWob>0.)p+=normalize(n)*uWob*(sin(a.x*1.3+uTime*1.1)+sin(a.y*1.7+uTime*1.4)+sin(a.z*1.5+uTime*.9));vec4 v=uV*uM*vec4(p,1.);vP=v.xyz;vN=mat3(uV)*mat3(uM)*n;vC=c.rgb;vI=c.a;vO=a;gl_Position=uP*v;}`,
HEAD+LIT+`in vec3 vN,vP,vC,vO;in float vI;uniform vec4 uRidge;
float ridge(vec2 p){p-=uRidge.xy;float w=.35*sin(p.x*2.1+1.)*sin(p.y*1.7)+.2*sin(p.y*3.1+p.x);float r=length(vec2(p.x,p.y*.72+.28*p.x*p.x*.12))+w*.35;return sin(r*uRidge.z);}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC;
 if(uRidge.w>0.){float e=.02,h=ridge(vO.xy);vec2 g=vec2(ridge(vO.xy+vec2(e,0.))-h,ridge(vO.xy+vec2(0.,e))-h)/e;float k=uRidge.w*smoothstep(1.5,.4,length(vO.xy-uRidge.xy));n=normalize(n-k*.012*mat3(uV)*vec3(g,0.));c*=1.-.10*k*(1.-h);}
 o=lit(c,n,vP,vI);}`],
QUAD=`#version 300 es
in vec2 q;out vec2 u;void main(){u=q*.5+.5;gl_Position=vec4(q,0.,1.);}`,
POST=HEAD+`in vec2 u;out vec4 o;uniform sampler2D tC,tD,tG,tH;uniform vec2 uNF;uniform float uAO,uInk,uAoR,uVig;uniform vec3 uInkC;
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
void main(){vec2 px=1./uRes;vec4 c=texture(tC,u);float d=texture(tD,u).r,z=lin(d);vec3 r=d>=1.?bg(gl_FragCoord.xy):c.rgb;float fog=smoothstep(uFog.x,uFog.y,z);
 if(uAO>0.&&d<1.){float s=0.,R=uAoR/z*uP[1][1]*.5,a=ign(gl_FragCoord.xy)*6.2832;for(int i=0;i<11;i++){float t=(float(i)+.5)/11.,A=a+float(i)*2.4;vec2 f=vec2(cos(A)*uRes.y/uRes.x,sin(A))*R*t;float w=z-lin(texture(tD,u+f).r);s+=smoothstep(.02*uAoR,.55*uAoR,w)*(1.-smoothstep(1.6*uAoR,4.*uAoR,w));}
  r=mix(r,r*uInkC*1.35,clamp(s/11.*1.55*uAO,0.,.8)*(1.-fog));}
 if(uInk>0.){float m=0.,j=0.;for(int i=0;i<4;i++){vec2 f=(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*px*1.2;float e=lin(texture(tD,u+f).r);m=max(m,e-z);j=max(j,abs(texture(tC,u+f).a-c.a)*step(e,z*1.2));}
  float k=d>=1.?0.:smoothstep(.35*uAoR,1.3*uAoR,m)*.55+step(.01,j)*.35;r=mix(r,r*uInkC,clamp(k,0.,.7)*uInk*(1.-fog));}
 vec4 g=texture(tG,u);float h=texture(tH,u).r;if(h<1.&&h<=d)r=mix(r,g.rgb,g.a);
 r*=1.-uVig*dot(u-.5,u-.5);r+=(ign(gl_FragCoord.xy)-.5)/255.;o=vec4(r,1.);}`,
OUT=`#version 300 es
precision mediump float;in vec2 u;out vec4 o;uniform sampler2D tC;uniform vec2 uPx;
void main(){vec3 c=texture(tC,u).rgb,a=texture(tC,u+uPx*vec2(.5,.5)).rgb,b=texture(tC,u-uPx*vec2(.5,.5)).rgb,e=texture(tC,u+uPx*vec2(.5,-.5)).rgb,f=texture(tC,u+uPx*vec2(-.5,.5)).rgb;o=vec4(c*.4+(a+b+e+f)*.15,1.);}`;

/* ---------- the stage ---------- */
const LOOK={light:{bg1:'#fbfffd',bg2:'#c5e2d7',key:[1.17,1.15,1.11],shade:[.60,.58,.76],rim:[.55,.75,.85],ink:'#5a4a86',vig:.12},
  dark:{bg1:'#23403a',bg2:'#0d1715',key:[1.05,1.03,1.0],shade:[.20,.22,.38],rim:[.45,.8,.8],ink:'#1a1740',vig:.35}};
class Stage{
  constructor(cv){
    const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!V.keep});if(!gl)throw Error('no webgl2');
    this.cv=cv;this.actors={};this.level=0;this.look=LOOK.light;this.stat={ms:0,n:0};
    const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h))}
      if(v===QUAD)gl.bindAttribLocation(p,0,'q');gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}
      return{p,set:o=>{for(const k in o){const l=u[k];if(!l)continue;const x=o[k];switch(l[1]){case gl.FLOAT:gl.uniform1f(l[0],x);break;case gl.FLOAT_VEC2:gl.uniform2fv(l[0],x);break;case gl.FLOAT_VEC3:gl.uniform3fv(l[0],x);break;case gl.FLOAT_VEC4:gl.uniform4fv(l[0],x);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l[0],false,x);break;default:gl.uniform1i(l[0],x)}}}}};
    this.sph=pr(...SPH);this.msh=pr(...MSH);this.post=pr(QUAD,POST);this.out=pr(QUAD,OUT);
    this.q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    this.qa=gl.createVertexArray();gl.bindVertexArray(this.qa);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  }
  buf(d,t,mode){const gl=this.gl,b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,mode||gl.STATIC_DRAW);return b}
  /* spec: {mol,skip,colors} | {beads} | {mesh} | {live:n} */
  add(name,s){const gl=this.gl,A=this.actors[name]={name,s};
    if(s.mesh){const m=s.mesh;A.vao=gl.createVertexArray();gl.bindVertexArray(A.vao);const at=(i,d,n,t,z)=>{this.buf(d,gl.ARRAY_BUFFER);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,0,0)};
      at(0,m.pos,3,gl.FLOAT,false);at(1,m.nor,3,gl.FLOAT,false);const c=new Uint8Array(m.pos.length/3*4);for(let i=0;i<c.length/4;i++){c.set(m.col.subarray(i*3,i*3+3),i*4);c[i*4+3]=s.id||0}at(2,c,4,gl.UNSIGNED_BYTE,true);this.buf(m.idx,gl.ELEMENT_ARRAY_BUFFER);A.n=m.idx.length;gl.bindVertexArray(null);return A}
    let sh,rad,col,n;
    if(s.mol){const d=mols[s.mol],k=s.skip||1;n=Math.floor(d.n/k);sh=[];for(let q=0;q<d.shapes;q++){const f=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)f[i*3+c]=d.P[(q*d.n+i*k)*3+c]/50;sh.push(f)}
      rad=new Float32Array(n);col=new Uint8Array(n*4);const pal={...G,...s.colors};for(let i=0;i<n;i++){const c=d.C[i*k],e=c&7,g=c>>3;rad[i]=RAD[g>14&&g<17?4:e]*(k>1?k**.4:1)*(g===15||g===16?1.5:1);const h=shade(pal[g]||'#cccccc',g===15||g===16?0:e);col.set([h[0]*255,h[1]*255,h[2]*255,(g*37+20)%255],i*4)}}
    else if(s.live){n=s.live;sh=[A.P=new Float32Array(n*3)];A.R=rad=new Float32Array(n);A.C=col=new Uint8Array(n*4);A.live=true}
    else{const b=s.beads;n=b.n;sh=[b.pos];rad=b.rad;col=b.col}
    A.n=A.max=n;const dy=A.live?gl.DYNAMIC_DRAW:gl.STATIC_DRAW;A.B=sh.map(f=>this.buf(f,gl.ARRAY_BUFFER,dy));A.rb=this.buf(rad,gl.ARRAY_BUFFER,dy);A.cb=this.buf(col,gl.ARRAY_BUFFER,dy);
    A.vao=gl.createVertexArray();gl.bindVertexArray(A.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.q);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    for(let i=1;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}gl.bindBuffer(gl.ARRAY_BUFFER,A.rb);gl.vertexAttribPointer(3,1,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,A.cb);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,0,0);gl.bindVertexArray(null);return A}
  push(A,colors){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,A.B[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,A.P,0,A.n*3);gl.bindBuffer(gl.ARRAY_BUFFER,A.rb);gl.bufferSubData(gl.ARRAY_BUFFER,0,A.R,0,A.n);if(colors!==false){gl.bindBuffer(gl.ARRAY_BUFFER,A.cb);gl.bufferSubData(gl.ARRAY_BUFFER,0,A.C,0,A.n*4)}}
  size(){const gl=this.gl,cv=this.cv,d=Math.min(devicePixelRatio||1,3),k=[1.5,1.25,1,.75,.55][this.level],w=Math.max(2,Math.round(cv.clientWidth*d)),h=Math.max(2,Math.round(cv.clientHeight*d));let s=Math.max(.3,Math.min(k*(d>1.4?.72:1),2400/Math.max(w,h)));
    const rw=Math.round(w*s),rh=Math.round(h*s);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(this.w===rw&&this.h===rh)return;this.w=rw;this.h=rh;
    const tex=(i,f,t)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,rw,rh,0,f,t,null);const n=f===gl.DEPTH_COMPONENT?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x};
    for(const f of this.fb||[]){gl.deleteFramebuffer(f.f);gl.deleteTexture(f.c);f.d&&gl.deleteTexture(f.d)}
    this.fb=[1,1,0].map(z=>{const f=gl.createFramebuffer(),c=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE),d=z&&tex(gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);d&&gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);return{f,c,d}})}
  /* cam {t,d,yaw,pitch,fov}; st: name -> {p,r,s,shape,fade,glass,...} ; m gives a full matrix instead of p,r,s ; many: list of matrices */
  draw(cam,st,time,env={}){const gl=this.gl;this.size();const L=this.look,asp=this.cv.clientWidth/this.cv.clientHeight,fov=(cam.fov||28)*Math.PI/180,f=1/Math.tan(fov/2)*Math.min(1,asp<1?lerp(asp,1,env.wide??.35):1),d=cam.d,near=d*.03,far=d*(env.far||12);
    const P=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]),y=cam.yaw*Math.PI/180,x=cam.pitch*Math.PI/180,cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x),R=[cy,sx*sy,-cx*sy,0,0,cx,sx,0,sy,-sx*cy,cx*cy,0,0,0,0,1];
    const T=new Float32Array(R);for(let i=0;i<3;i++)T[12+i]=-(R[i]*cam.t[0]+R[4+i]*cam.t[1]+R[8+i]*cam.t[2]);T[14]-=d;T[13]+=(cam.up||0)*d;this.V=T;this.P=P;
    const fog=[d*(env.fog?.[0]??1.25),d*(env.fog?.[1]??3.2)],un=this.un={uV:T,uP:P,uTime:time,uRes:[this.w,this.h],uKey:L.key,uShade:L.shade,uRim:L.rim,uBg1:env.bg1||hex(L.bg1),uBg2:env.bg2||hex(L.bg2),uFog:fog};
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.viewport(0,0,this.w,this.h);let any=false,tris=0;
    for(let pass=0;pass<2;pass++){gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb[pass].f);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for(const k in st){const o=st[k],A=this.actors[k];if(!A||!((o.fade??1)>.004)||!A.n)continue;const g=(o.glass||0)>.01;if(g!==!!pass)continue;any=any||g;const pg=A.s.mesh?this.msh:this.sph;if(this.cur!==pg||1){gl.useProgram(pg.p);pg.set(un);this.cur=pg}
        const sh=A.B?clamp(o.shape||0,0,A.B.length-1):0,i=Math.min(Math.floor(sh),A.B?Math.max(0,A.B.length-2):0);gl.bindVertexArray(A.vao);
        if(A.B&&(A.i!==i)){A.i=i;gl.bindBuffer(gl.ARRAY_BUFFER,A.B[i]);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,A.B[Math.min(i+1,A.B.length-1)]);gl.vertexAttribPointer(2,3,gl.FLOAT,false,0,0)}
        pg.set({uT:sh-i,uJit:o.jit||0,uR:(o.rad||1)*(A.s.mesh||A.s.solid||g?1:ease(clamp(o.fade??1))),uFade:A.s.mesh||g?o.fade??1:1,uGlass:g?o.glass:0,uGlow:o.glow||0,uTint:o.tint||[0,0,0,0],uCut:o.hole?[o.hx||0,o.hy||0,d,o.hole]:[0,0,0,0],uSoft:o.soft??.12,uBack:o.back??1e6,uRidge:o.ridge||[0,0,0,0],uWob:o.wob||0});
        for(const m of o.many||[o.m||M.trs(o.p||[0,0,0],o.r||[0,0,0],o.s??1)]){pg.set({uM:m,uS:Math.hypot(m[0],m[1],m[2])});if(A.s.mesh)gl.drawElements(gl.TRIANGLES,A.n,gl.UNSIGNED_INT,0);else gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,A.n);tris+=A.n}}}
    gl.bindVertexArray(this.qa);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb[2].f);const tx=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
    gl.useProgram(this.post.p);tx(0,this.fb[0].c);tx(1,this.fb[0].d);tx(2,this.fb[1].c);tx(3,this.fb[1].d);this.post.set({...un,tC:0,tD:1,tG:2,tH:3,uNF:[near,far],uAO:this.level>3?0:(env.ao??1),uInk:env.ink??1,uAoR:d*(env.aoR??.045),uInkC:hex(L.ink),uVig:L.vig});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);gl.useProgram(this.out.p);tx(0,this.fb[2].c);this.out.set({tC:0,uPx:[1/this.w,1/this.h]});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);tx(1,null);tx(2,null);tx(3,null);tx(0,null);this.stat.n=tris}
  /* world point -> css pixels, and back at the depth of a world point */
  px(p){const v=M.pt(this.V,p),f=this.P;return[(f[0]*v[0]/-v[2]*.5+.5)*this.cv.clientWidth,(.5-f[5]*v[1]/-v[2]*.5)*this.cv.clientHeight,-v[2]]}
  unpx(x,y,p){const v=M.pt(this.V,p),z=-v[2],q=[(x/this.cv.clientWidth*2-1)*z/this.P[0],(1-y/this.cv.clientHeight*2)*z/this.P[5],v[2]],T=this.V,w=q.map((a,i)=>a-T[12+i]);return[0,1,2].map(i=>T[i*4]*w[0]+T[i*4+1]*w[1]+T[i*4+2]*w[2])}
}
V.Stage=Stage;V.LOOK=LOOK;
})();
