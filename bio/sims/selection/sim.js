(()=>{
/* Natural selection on one trait, beetle shade, 0 (pale) to 100 (dark). 200 beetles are born each generation, 30 generations.
   The model is the standard one for a trait built by many small genes (the "infinitesimal model": Fisher 1918; Bulmer 1980;
   Barton, Etheridge & Veber 2017, Theor Popul Biol 118:50):
     shade z = g + e        g inherited part, e not inherited, e ~ N(0, Ve); z is kept inside 0..100
     at the start           Var(g) = h2 x VP, Ve = (1 - h2) x VP, VP = 15^2 (h2 = heritability, the slider)
     not caught             with chance 1 - s x (1 - exp(-(z - best)^2 / (2 W^2)))    s = how hard birds hunt, W = 10
                            (Gaussian match to the ground, the usual form: Lande 1976, Evolution 30:314)
     patches                each newborn lands on a pale or a dark patch by chance, is hunted against that patch, and each kind of patch sends
                            half of the parents (room on a patch is limited: "soft selection", Levene 1953, Am Nat 87:331). Without this the
                            group simply slides onto one of the two patches.
     young                  two survivors picked at random; g' = (g1 + g2)/2 + N(0, Vg/2) + N(0, Vm)
     Vg (variance carried by the genes) next = Vg x (1 - 1/(2 x survivors)) + Vm   (drift loss and mutation gain: Lynch & Hill 1986, Evolution 40:915)
     Vm = mut x 0.001 x VP  a thousandth of the starting variance a generation; measured Vm / Ve runs from about 1e-4 to 5e-2 (Lynch 1988, Genet Res 51:137)
   Out of this falls the breeder's equation, shift in the young = h2 x shift among the survivors (Lush 1937), so with h2 = 0 the young do not move.
   Made up: the beetles, VP, W, 200 beetles, random pairing. Typical h2 of body traits is about 0.46 (Mousseau & Roff 1987, Heredity 59:181); start is 50%.
   Chance: seven separate streams from one seed (mulberry32). Same settings + same seed = same run. Tap the picture (or Enter on it) for the next seed; ?seed=7 fixes it. */
const N=200,G=30,VP=225,W=10,SHOW=70,OPT={soil:[50],dark:[80],pale:[20],mix:[20,80]};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=r=>()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r());
const SEED=typeof location==='object'?Math.abs(parseInt(new URLSearchParams(location.search).get('seed')))||1:1;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function run(p){
  const seed=p.seed||SEED,s=p.hunt/100,h=p.h2/100,Ve=(1-h)*VP,Vm=p.mut*1e-3*VP,opt=OPT[p.ground];
  const st=k=>rng(seed*7919+k*104729),g0=gauss(st(1)),env=gauss(st(2)),seg=gauss(st(3)),mu=gauss(st(4)),luck=st(5),pick=st(6),land=st(7),two=opt.length>1;
  const on=(z,o)=>1-s*(1-Math.exp(-((z-o)**2)/(2*W*W))),safe=z=>avg(opt.map(o=>on(z,o)));
  let Vg=h*VP,g=Array.from({length:N},()=>50+Math.sqrt(Vg)*g0()),mid=null;const gens=[],mean=[],sd=[],left=[],smean=[],ssd=[],share=[];
  for(let k=0;k<=G;k++){
    const z=g.map(v=>clamp(v+Math.sqrt(Ve)*env(),0,100)),patch=z.map(()=>two&&land()<.5?1:0),ok=z.map((v,i)=>luck()<on(v,opt[patch[i]]));let live=[];ok.forEach((o,i)=>o&&live.push(i));
    if(live.length<2){live=z.map((v,i)=>i).sort((a,b)=>safe(z[b])-safe(z[a])).slice(0,2);ok.fill(false);live.forEach(i=>ok[i]=true)}
    const m=avg(z);mean.push(m);sd.push(Math.sqrt(avg(z.map(v=>(v-m)**2))));left.push(live.length);{const q=live.map(i=>z[i]),a=avg(q);smean.push(a);ssd.push(Math.sqrt(avg(q.map(v=>(v-a)**2))))}gens.push({z,ok,mid,patch});share.push(Vg/(Vg+Ve)); // the inherited share among these newborns
   
    const ng=[],nm=[],sg=Math.sqrt(Vg/2),sm=Math.sqrt(Vm);
    const from=[0,1].map(c=>live.filter(i=>patch[i]===c)),one=()=>{const l=two?from[pick()<.5?0:1]:live,m=l.length?l:live;return m[pick()*m.length|0]};
    for(let i=0;i<N;i++){const a=one();let b=a;while(b===a)b=one();ng.push((g[a]+g[b])/2+sg*seg()+sm*mu());nm.push((z[a]+z[b])/2)}
    Vg=Vg*(1-1/(2*live.length))+Vm;g=ng;mid=nm}
  // the survivors of the last three generations, in three bands: pale, middle, dark
  let lo=0,mi=0,hi=0,n=0;for(const q of gens.slice(-3))q.z.forEach((z,i)=>{if(q.ok[i]){n++;z<40?lo++:z>60?hi++:mi++}});
  return{gens,share,mean,sd,left,smean,ssd,safe,opt,seed,start:mean[0],end:mean[G],late:avg(mean.slice(-5)),wide:avg(sd.slice(-5)),lo:lo/n,mid:mi/n,hi:hi/n}}
const at=(r,u)=>{const k=Math.min(G,Math.floor(u*G+1e-6));return{k,...r.gens[k],mean:r.mean[k],sd:r.sd[k],left:r.left[k],smean:r.smean[k],ssd:r.ssd[k]}};
const slope=q=>{if(!q.mid)return 0;const mx=avg(q.mid),my=avg(q.z);let a=0,b=0;q.mid.forEach((m,i)=>{a+=(m-mx)*(q.z[i]-my);b+=(m-mx)**2});return b>1?a/b:0};

/* the shade itself is the trait, so it is also shown by place on a ruler, never by colour alone */
const tone=z=>{const k=clamp(z,0,100)/100,a=[240,223,184],b=[46,33,24];return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`};
const rim=z=>z>52?'#f6ead0':'#33251a';
const under=(p,x)=>p.ground==='mix'?((x/150|0)%2?80:20):OPT[p.ground][0];
/* the picture is also a button: Enter or Space on it asks for the same settings with new luck */
function keys(c){const v=c.cv;if(v.dataset.k||!v.closest('.card')?.querySelector('[data-act=reset],[data-act=check]'))return;v.dataset.k=1;v.tabIndex=0;v.setAttribute('role','button');v.setAttribute('aria-description','Press Enter to run the same settings again with new luck.');
  v.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();v.click()}})}
const again=(x,y,p)=>({seed:(p.seed||SEED)%99+1});

function bug(c,x,y,rot,z,ok,gr){
  c.at(x,y,1,rot,()=>{const e=rim(z);
    if(!ok){const m=rim(gr);c.line([[-4,-4],[4,4]],{s:m,w:2,al:.6});c.line([[-4,4],[4,-4]],{s:m,w:2,al:.6});return}
    c.el(1.5,2.5,11,8,{f:'#000',al:.22});for(const d of[-5,0,5])c.line([[d,-10],[d,10]],{s:'#1c130d',w:1.4,al:.55});
    c.o(10.5,0,4,{f:tone(z+8)});c.el(0,0,11,8,{f:tone(z)});c.el(0,0,11,8,{s:e,w:1,al:.4});c.line([[-10,0],[8,0]],{s:e,w:1,al:.45});c.el(-3,-3,3.5,1.8,{f:'#fff',al:.16})})}
function field(c,r,p,u,t){
  keys(c);const s=at(r,u);
  if(p.ground==='mix')for(let i=0;i<4;i++)c.box(i*150,0,150,284,{f:tone(i%2?80:20),r:0});else c.box(0,0,600,284,{f:tone(r.opt[0]),r:0});
  for(let i=0;i<60;i++){const x=c.rnd(i+700)*600,y=c.rnd(i+800)*270;c.el(x,y,5+c.rnd(i)*9,3+c.rnd(i+9)*4,{f:tone(under(p,x)+(c.rnd(i+5)-.5)*12),al:.85},c.rnd(i+3)*3)}
  for(let i=0;i<SHOW;i++){const z=s.z[i],a=c.rnd(i*2+s.k*211),b=c.rnd(i*2+1+s.k*211);let x=24+a*552;
    if(p.ground==='mix')x=((s.patch[i]?1:0)+2*(c.rnd(i+s.k*31)<.5?0:1))*150+16+a*118;
    const[q,w]=s.ok[i]?c.wob(i,t,2.5):[0,0];bug(c,x+q,50+b*216+w,c.rnd(i+s.k*17)*6.283+(s.ok[i]?Math.sin(t*.7+i)*.25:0),z,s.ok[i],under(p,x))}
  if(p.hunt>0)c.text('🐦',((t*42+330)%720)-60,70+Math.sin(t*1.3)*26,{size:20+p.hunt/7,halo:0});
  c.text('generation '+s.k,10,17,{align:'left',b:1});c.text(`${s.left} of ${N} not caught`,590,17,{align:'right',b:1});
  // ruler: where the average newborn sits, and which shade hides best
  c.box(0,284,600,56,{f:'card',r:0});const X=z=>110+z*3.8;for(let i=0;i<38;i++)c.box(110+i*10,304,10.5,13,{f:tone(i/37*100),r:0});c.box(110,304,380,13,{s:'soft',w:1.5,r:3});
  c.text('pale',100,310,{align:'right',halo:0});c.text('dark',500,310,{align:'left',halo:0});
  c.line([[X(s.mean)-7,292],[X(s.mean)+7,292],[X(s.mean),303]],{f:'a',s:'a',w:1,close:true});c.text('average',X(s.mean)+(s.mean>60?-12:12),293,{align:s.mean>60?'right':'left',size:13,c:'a',b:1,halo:0});
  for(const o of r.opt){c.line([[X(o)-7,330],[X(o)+7,330],[X(o),319]],{f:'e',s:'e',w:1,close:true})}
  const o=r.opt[0];c.text('hides best',X(o)+(o>60?-12:12),329,{align:o>60?'right':'left',size:13,c:'e',b:1,halo:0});
}
function spread(c,r,p,u){
  keys(c);const s=at(r,u),X=z=>60+z*4.8,B=262,nb=Array(20).fill(0),sv=Array(20).fill(0);
  s.z.forEach((z,i)=>{const b=Math.min(19,z/5|0);nb[b]++;s.ok[i]&&sv[b]++});
  const top=Math.max(56,...nb),H=v=>v/top*168,pts=[],esc=[];
  for(let z=0;z<=100;z+=2){pts.push([X(z),B-H(N*5*Math.exp(-((z-50)**2)/(2*VP))/Math.sqrt(6.2832*VP))]);esc.push([X(z),B-168*r.safe(z)])}
  c.line(pts,{s:'soft',w:2,dash:[3,5]});c.text('start',X(50),B-H(N*5/Math.sqrt(6.2832*VP))-12,{size:13,c:'soft'});
  for(let b=0;b<20;b++){if(nb[b])c.box(X(b*5)+1.5,B-H(nb[b]),21,H(nb[b]),{f:'card',s:'ink',w:1.5,r:3,al:.9});if(sv[b])c.box(X(b*5)+1.5,B-H(sv[b]),21,H(sv[b]),{f:tone(b*5+2.5),s:'ink',w:1.5,r:3})}
  c.line(esc,{s:'e',w:3});c.line([[60,B],[540,B]],{s:'soft',w:1.5});
  for(const v of[0,50,100])c.text(String(v),X(v),B+14,{size:13,c:'soft',halo:0});
  for(const o of r.opt)c.line([[X(o)-7,B+36],[X(o)+7,B+36],[X(o),B+25]],{f:'e',s:'e',w:1,close:true});
  c.text('pale',60,322,{align:'left'});c.text('dark',540,322,{align:'right'});c.text('▲ hides best',300,322,{c:'e',b:1,size:14});
  c.text('generation '+s.k,10,15,{align:'left',b:1});c.text('filled: not caught',590,15,{align:'right',size:14});
  c.text('outline: all newborns',10,40,{align:'left',size:14});c.text('line: chance to escape',590,40,{align:'right',size:14,c:'e',b:1});
}
function family(c,r,p,u){
  keys(c);const k=Math.max(1,at(r,u).k),s=r.gens[k],b=slope(s),h=r.share[k-1],X=m=>86+m*4.6,Y=z=>284-z*2.2,mx=avg(s.mid),my=avg(s.z);
  c.line([[86,64],[86,284],[546,284]],{s:'soft',w:1.5});c.line([[X(0),Y(0)],[X(100),Y(100)]],{s:'soft',w:2,dash:[3,5]});
  for(let i=0;i<120;i++)c.o(X(s.mid[i]),Y(s.z[i]),4.6,{f:tone(s.z[i]),s:'ink',w:1});
  const y=m=>clamp(my+b*(m-mx),0,100);c.line([[X(4),Y(y(4))],[X(96),Y(y(96))]],{s:'a',w:4});
  c.text(h>=.3?'Young take after their parents':h>=.05?'Young take after their parents a little':'Young do not take after their parents',300,15,{b:1,size:16});
  c.text(`likeness ${Math.max(0,b).toFixed(2)}${h<.05?', by luck':''}  (0 none, 1 full)`,300,40,{size:14,c:'a',b:1});
  c.text('young',8,174,{align:'left'});c.text('dark',78,72,{align:'right',size:13,c:'soft'});c.text('pale',78,276,{align:'right',size:13,c:'soft'});
  c.text('pale',86,300,{align:'left',size:13,c:'soft'});c.text('dark',546,300,{align:'right',size:13,c:'soft'});c.text('their two parents, averaged',316,322,{});
  c.text('generation '+k,590,262,{align:'right',size:13,c:'soft'});
}
const S={id:'selection',icon:'🪲',title:'Natural selection: who leaves young?',line:'Change the ground under a crowd of beetles. Watch their shades shift over 30 generations.',concept:['natural-selection','selection-patterns','resistance'],
  ask:'Change the ground. Which beetles leave young?',point:'Selection needs three things: differences, differences that are inherited, and some that leave more young. Take one away and selection cannot move the group. No beetle ever changes itself.',
  params:[{id:'ground',label:'The ground',options:[{v:'soil',label:'Brown soil'},{v:'dark',label:'Dark rock'},{v:'pale',label:'Pale sand'},{v:'mix',label:'Pale and dark patches'}],start:'soil'},
    {id:'hunt',label:'How hard birds hunt',min:0,max:100,step:5,start:60,unit:'%'},
    {id:'h2',label:'Share of shade that is inherited',min:0,max:100,step:5,start:50,unit:'%'},
    {id:'mut',label:'New mutations',min:0,max:50,step:1,start:1,fmt:v=>v+'× typical'}],
  time:{max:G,label:'Generation',play:9,fmt:v=>'generation '+Math.floor(v+1e-6),button:'Watch 30 generations'},run,
  views:[{id:'field',icon:'🪲',label:'Field',draw:field,tap:again},{id:'spread',icon:'📊',label:'Shades',draw:spread,tap:again},{id:'family',icon:'👪',label:'Families',draw:family,tap:again}],
  graph(c,r,p,u){const L=a=>a.map((v,k)=>[k,v]);c.chart({x:{min:0,max:G,label:'Generation',ticks:[0,10,20,30]},y:{min:0,max:100,ticks:[0,50,100],label:'darker →'},
    lines:[...r.opt.map((o,i)=>({pts:[[0,o],[G,o]],color:'e',dash:[7,5],w:2,name:i?'':'Hides best'})),{pts:L(r.smean.map((m,k)=>m+r.ssd[k])),color:'soft',dash:[2,5],w:2,name:'Most survivors'},{pts:L(r.smean.map((m,k)=>m-r.ssd[k])),color:'soft',dash:[2,5],w:2},{pts:L(r.mean),color:'a',name:'Newborns'}],cursor:u*G})},
  graphAlt:'Shade of the newborns and of the survivors over 30 generations. Higher is darker.',
  chips(r,p,u){const s=at(r,u);return[['Newborn average',s.mean.toFixed(0)],['After the birds',s.smean.toFixed(0)],['Not caught',s.left+' of '+N],['Luck','run '+r.seed,typeof document==='object'&&!document.querySelector('[data-act=reset],[data-act=check]')?'':'(tap the picture for another)']]},
  say(r,p,u){const s=at(r,u),d=s.mean-r.start;
    if(p.hunt===0)return'No bird hunts, so every shade has the same chance. Nothing pushes the group; it only wanders by luck.';
    if(s.k===0)return'Generation 0. The newborns come in many shades. Some are caught before they can breed.';
    if(p.ground==='mix'&&Math.abs(d)>=10)return`Luck tipped the group toward the ${d>0?'dark':'pale'} patches. With harder hunting, both ends are held.`;
    if(p.ground!=='mix'&&Math.abs(d)>=5&&d*(r.opt[0]-50)<=0)return`The average newborn is ${Math.abs(d).toFixed(0)} steps ${d>0?'darker':'paler'} than at the start. This ground does not push that way. It is luck.`;
    if(p.ground!=='mix'&&Math.abs(d)>=5)return`The average newborn is ${Math.abs(d).toFixed(0)} steps ${d>0?'darker':'paler'} than at the start. No beetle changed its shade. The ones that stood out left fewer young.`;
    if(p.h2===0&&r.opt.length<2&&r.opt[0]!==50)return'Birds shift the survivors every generation. But none of the difference is inherited here, so the young start from the same mix each time.';
    if(p.ground==='mix')return s.ssd-s.sd>3?'Mid-shade beetles stand out on both kinds of patch. The survivors are pale or dark, with a gap between.':'Mid-shade beetles stand out on both kinds of patch, but many still get by. The survivors are hardly split.';
    if(p.ground==='soil')return s.sd-s.ssd>2?'On brown soil both ends stand out. The average stays put, and the survivors are a narrower group than the newborns.':'On brown soil the middle shades hide best. The average stays where it is.';
    return'The group has barely moved so far. Step through the generations and watch the average.'},
  guess:{q:'The ground turns to dark rock. Birds catch the beetles they can see. After 30 generations, how do the newborns look?',choices:['About the same mix as before','Darker: each beetle darkened to hide better','Darker: dark parents left more young'],answer:2,from:{ground:'soil'},to:{ground:'dark'},view:'field',
    why:'The newborns are darker, but no beetle changed shade in its life. Pale ones were caught more often. Dark ones lived to breed, and shade runs in families.'},
  goals:[{goal:'Get the average newborn darker than 70 by generation 30.',use:['ground','hunt'],set:{},view:'field',concept:'natural-selection',
      check:(r,p)=>p.hunt===0?'no-hunting':p.ground==='dark'?(r.end>70?true:'too-slow'):p.ground==='pale'?'wrong-way':'no-push',
      hints:{'wrong-way':['This ground favours the other end. Which shade is hard to see here?','Birds take what stands out. On what ground does a pale beetle stand out?'],
        'no-hunting':['Nobody is caught, so dark and pale leave the same number of young. What would make shade matter?','A good place to hide only helps if someone is looking.'],
        'too-slow':['Dark beetles do better here, but only by a little. Few are caught each generation. What would speed that up?','The harder the birds hunt, the bigger the gap between who breeds and who does not.'],
        'no-push':['This ground does not favour dark over pale. If the average moved, that was luck. Which ground would favour dark?','Here dark beetles do no better than pale ones overall. Where would dark be the safest shade?']},
      win:'No beetle made itself darker. Each generation the paler ones were caught more, and the darker ones left more young like themselves.'},
    {goal:'Split the survivors into two groups: pale ones and dark ones, with few in between.',use:['ground','hunt'],set:{},view:'spread',concept:'selection-patterns',
      check:(r,p)=>r.mid<.25&&r.lo>.2&&r.hi>.2?true:p.ground==='soil'?'squeezed':p.ground!=='mix'?'one-way':Math.min(r.lo,r.hi)<.15&&Math.max(r.lo,r.hi)>.5?'tipped':'too-weak',
      hints:{'squeezed':['Here the middle shade hides best, so both ends are caught. That squeezes the group. You want the opposite.','What kind of ground would hide a pale beetle and a dark beetle, but not a mid-brown one?'],
        'one-way':['The whole group slid to one side. Only one end is safe on this ground.','You need two safe shades at once. Is there ground with two colours?'],
        'tipped':['Two kinds of patch, yet most survivors ended up one shade. With gentle hunting, luck tips the whole group onto one kind.','What would make a beetle on the wrong patch pay more? Then both ends are held.'],
        'too-weak':['Two places to hide, but plenty of mid-shade beetles still get by. What would make standing out cost more?','Look at the curved line. Make its dip in the middle deeper.']},
      win:'Both ends were favoured, so the survivors split. They still breed together, so each new generation fills the middle again. A lasting split needs pale to breed mostly with pale.'},
    {goal:'Birds hunt hard on dark rock. Make the newborns stay near shade 50 anyway, for all 30 generations.',use:['h2','mut'],set:{ground:'dark',hunt:80,mut:20},view:'family',concept:'natural-selection',
      check:(r,p)=>Math.abs(r.late-50)<2.5?true:p.h2>20?'still-inherited':p.h2>0?'a-little':'new-differences',
      hints:{'still-inherited':['Dark parents have dark young, so the survivors pass their shade on. What if young did not take after their parents?','Look at the Families picture. What would make that line flat?'],
        'a-little':['Slower, but still darker. Even a small inherited share adds up over 30 generations.','Take the inherited share all the way down.'],
        'new-differences':['None of the starting difference is inherited now, yet the average still creeps. Where could new inherited differences come from?','A mutation is a new difference that is passed on. Selection can work on those too.']},
      win:'Birds still ate the pale ones every generation. But with almost no inherited difference, the survivors had almost nothing to pass on. Selection alone does not change the young.'}],
  real:{text:['Real: the three patterns (one way, squeezed to the middle, split to both ends), and the rule that the young shift by the inherited share times the shift among the survivors. That rule is used every day in plant and animal breeding. For body traits the inherited share is often near 40 to 50%. "1× typical" mutation adds a thousandth of the starting variation each generation; measured rates run from well below that to well above. The same steps explain resistance: a drug kills all but the few bacteria that were already resistant, and only those leave offspring.',
      'For show: the beetles, the birds, the shade scale, how close a shade must be to hide, exactly 200 newborns each generation, and parents that pair at random. Shade is treated as the sum of many small genes; real colour often hangs on a few. Chance decides who is caught, so each "run" differs a little; the same run number always gives the same result.'],
    sources:[['OpenStax Biology 2e: adaptive evolution (the patterns of selection)','https://openstax.org/books/biology-2e/pages/19-3-adaptive-evolution'],['OpenStax Biology 2e: understanding evolution','https://openstax.org/books/biology-2e/pages/18-1-understanding-evolution'],['Barton, Etheridge and Veber 2017: the infinitesimal model','https://doi.org/10.1016/j.tpb.2017.06.001'],['Mousseau and Roff 1987: how much of a trait is inherited, in wild animals','https://doi.org/10.1038/hdy.1987.113'],['Lynch 1988: the rate of polygenic mutation','https://doi.org/10.1017/S0016672300024150']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
