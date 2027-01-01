(()=>{
/* Six ponds, one gene with two alleles (A dominant, a recessive), 100 generations.
   Model: Wright-Fisher with genotypes (Fisher 1930; Wright 1931, Genetics 16:97). Generations do not overlap. Each generation:
   1. gene flow, island model: the gene pool of a pond becomes p* = (1-m) p + m pbar, pbar = mean of the six ponds (Wright 1931);
   2. random mating: zygotes are AA, Aa, aa with chance p*^2, 2p*q*, q*^2 (Hardy 1908, Science 28:49; Weinberg 1908);
   3. selection on survival: fitness 1, 1, 1-s, so the chances become p*^2, 2p*q*, q*^2 (1-s), divided by their sum
      (for "no limit" this is the textbook p' = p / (1 - s q^2));
   4. drift: the N adults are N independent draws from those three chances. "No limit" skips the draw, which is the Hardy-Weinberg ideal.
   Checks in drift/test.js: mean heterozygosity falls as H0 (1 - 1/2N)^t and an allele at p0 wins with chance p0 (Wright 1931).
   The crash: generation 40 has only 4 adults, then the size comes straight back (one generation of N = 4).
   Chance comes from mulberry32, seeded by the run number and the pond, so the same run number always gives the same picture.
   Made up: six ponds, 100 generations, 4 survivors, the sizes on the slider, m = 0.05 and s = 0.3. No mutation. */
const G=100,K=6,SZ=[10,20,50,100,300,1000,Infinity],BG=40,NB=4,RUNS=12,RUN0=6,MIG=.05,SEL=.3;
const COL=['a','e','c','d','b','ink'],DASH=[null,[7,4],null,[2,5],[7,4],[2,5]];
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function run(p){
  const N=SZ[p.size],p0=p.p0/100,m=p.force==='mig'?MIG:0,s=p.force==='sel'?SEL:0,crash=p.force==='crash',q0=1-p0;
  let f0=[p0*p0,2*p0*q0,q0*q0];
  if(N!==Infinity){// whole individuals, as close to p^2, 2pq, q^2 as the head count allows, with the allele count exact
    const A=Math.round(2*N*p0),top=Math.min(A,2*N-A);let h=Math.min(Math.round(f0[1]*N),top);if((A-h)%2)h+=h+1<=top?1:-1;
    f0=[(A-h)/2/N,h/N,(N-(A-h)/2-h)/N]}
  const pA=[],geno=[],exp=[],n=[N];
  for(let i=0;i<K;i++){pA.push([f0[0]+f0[1]/2]);geno.push([f0]);exp.push([p0])}
  const rng=pA.map((_,i)=>mulberry(p.seed*7919+i*104729+17));
  for(let t=1;t<=G;t++){
    const pbar=mean(pA.map(a=>a[t-1])),nt=crash&&t===BG?NB:N;n.push(nt);
    for(let i=0;i<K;i++){
      const ps=(1-m)*pA[i][t-1]+m*pbar,qs=1-ps,w=[ps*ps,2*ps*qs,qs*qs*(1-s)],sum=w[0]+w[1]+w[2];w[0]/=sum;w[1]/=sum;w[2]/=sum;
      let f=w;
      if(nt!==Infinity){const c=[0,0,0],r=rng[i];for(let k=0;k<nt;k++){const x=r();c[x<w[0]?0:x<w[0]+w[1]?1:2]++}f=c.map(v=>v/nt)}
      exp[i].push(w[0]+w[1]/2);geno[i].push(f);pA[i].push(f[0]+f[1]/2)}
  }
  const end=pA.map(a=>a[G]);
  return{N,pA,geno,exp,n,end,mean:mean(end),both:end.filter(v=>v>0&&v<1).length,aa:geno[0][G][2]}}
const at=(r,u)=>{const t=Math.round(u*G),ps=r.pA.map(a=>a[t]);return{t,ps,n:r.n[t],both:ps.filter(v=>v>0&&v<1).length,noA:ps.filter(v=>v===0).length,noa:ps.filter(v=>v===1).length,lo:Math.min(...ps),hi:Math.max(...ps),g:r.geno[0][t],p:ps[0]}};
const pc=v=>v>0&&v<.005?'<1%':v<1&&v>=.995?'>99%':Math.round(v*100)+'%',head=n=>n===Infinity?'no limit':String(n);
/* share k things among the three genotypes, largest remainders first */
const share=(f,k)=>{const c=f.map(v=>Math.floor(v*k+1e-9));const o=[0,1,2].sort((a,b)=>(f[b]*k-c[b])-(f[a]*k-c[a]));for(let i=0;c[0]+c[1]+c[2]<k;i++)c[o[i%3]]++;return c};
const bead=(c,x,y,A,r=5)=>A?c.o(x,y,r,{f:'a'}):c.o(x,y,r-1,{f:'card',s:'e',w:2});

function ponds(c,r,p,u,t){
  const s=at(r,u);
  bead(c,16,15,1,6);c.text('A',27,15,{align:'left',size:14,b:1});bead(c,64,15,0,6);c.text('a',75,15,{align:'left',size:14,b:1});
  c.text('generation '+s.t,588,15,{align:'right',size:14,c:'soft'});
  for(let i=0;i<K;i++){
    const x=8+(i%3)*197,y=32+Math.floor(i/3)*154,f=r.geno[i][s.t],v=s.ps[i],k=Math.min(s.n,24),cnt=share(f,k);
    c.box(x,y,190,146,{f:'card',s:COL[i],w:i?2.5:4,dash:DASH[i],r:18});
    c.text(String(i+1),x+12,y+17,{align:'left',b:1,size:15,c:COL[i],halo:0});
    c.text(v===0?'A is gone':v===1?'a is gone':'A '+pc(v),x+180,y+17,{align:'right',size:14,b:v===0||v===1,halo:0});
    const slot=Array.from({length:24},(_,j)=>j).sort((a,b)=>c.rnd(a+i*31+5)-c.rnd(b+i*31+5));
    for(let j=0;j<k;j++){const g=j<cnt[0]?0:j<cnt[0]+cnt[1]?1:2,q=slot[j],[a,b]=c.wob(i*40+j,t,2.5),X=x+25+(q%6)*28+a,Y=y+46+Math.floor(q/6)*24+b;
      bead(c,X-5,Y,g<2);bead(c,X+5,Y,g<1)}
  }
}
function square(c,r,p,u){
  const s=at(r,u),P=s.p,Q=1-P,x=26,y=60,L=196,a=L*P,e=[P*P,2*P*Q,Q*Q];
  c.text('Pond 1, generation '+s.t,300,16,{size:15,b:1});
  if(a>1)c.box(x,y,a,a,{f:'af',s:'a',w:2,r:4});if(L-a>1)c.box(x+a,y+a,L-a,L-a,{f:'ef',s:'e',w:2,r:4});
  if(a>1&&L-a>1){c.box(x+a,y,L-a,a,{f:'bf',s:'b',w:2,r:4});c.box(x,y+a,a,L-a,{f:'bf',s:'b',w:2,r:4})}
  const lab=(str,X,Y,w,h)=>w>52&&h>26&&c.text(str,X,Y,{halo:0,b:1,size:15});
  lab('AA',x+a/2,y+a/2,a,a);lab('Aa',x+a+(L-a)/2,y+a/2,L-a,a);lab('Aa',x+a/2,y+a+(L-a)/2,a,L-a);lab('aa',x+a+(L-a)/2,y+a+(L-a)/2,L-a,L-a);
  if(a>60)c.text('A '+pc(P),x+a/2,y-13,{size:13,c:'a',b:1});if(L-a>60)c.text('a '+pc(Q),x+a+(L-a)/2,y-13,{size:13,c:'e',b:1});
  c.small||c.text('sides p and q',x+L/2,y+L+16,{size:13,c:'soft'});
  [['AA','p²','a'],['Aa','2pq','b'],['aa','q²','e']].forEach(([n,rule,k],i)=>{const Y=62+i*70,X=262,W=326;
    c.text(n+' '+pc(s.g[i]),X,Y,{align:'left',b:1,size:15});c.text(rule+' '+pc(e[i]),X+W,Y,{align:'right',size:14,c:'soft'});
    c.box(X,Y+14,W,14,{f:'softf',r:5});if(s.g[i]>0)c.box(X,Y+14,Math.max(3,W*s.g[i]),14,{f:k+'f',s:k,w:2,r:5});
    c.box(X,Y+33,Math.max(3,W*e[i]),7,{s:'soft',w:1.5,dash:[4,3],r:3})});
  c.text('solid: counted   dashed: the rule',X0(c),288,{size:13,c:'soft'});
  c.text(p.force==='sel'&&s.t?'fewer aa: some died young':s.n===Infinity?'no chance here: they match':'counted from '+s.n+' individuals',X0(c),314,{size:14});
}
const X0=c=>c.small?300:425;
function luck(c,r,p,u,t){
  const s=at(r,u),g=Math.max(1,s.t),e=r.exp[0][g],v=r.pA[0][g],n=r.n[g],B=n===Infinity?40:Math.min(2*n,40),nA=Math.round(v*B),x=24,y=52,W=150,H=236;
  c.text('Pond 1, generation '+(g-1)+' to '+g,300,16,{size:15,b:1});
  c.box(x,y,W,H,{f:'ef',s:'soft',w:3,r:16});if(e>0)c.box(x,y+H*(1-e),W,H*e,{f:'af',r:e>.93?16:4});c.box(x,y,W,H,{s:'soft',w:3,r:16});
  for(let i=0;i<34;i++){const[a,b]=c.wob(i,t,3),Y=y+14+c.rnd(i+3)*(H-28);bead(c,x+14+c.rnd(i+70)*(W-28)+a,Y+b,Y>y+H*(1-e),6)}
  c.text('gene pool',x+W/2,y+H+18,{size:14});c.text('A '+pc(e),x+W/2,y+H/2,{b:1,size:16,halo:'card'});
  c.arrow(x+W+12,170,268,170,{s:'soft',w:5});c.text(n===Infinity?'all':'draw '+2*n,(x+W+268)/2+2,146,{size:14,b:1});
  for(let i=0;i<B;i++){const[a,b]=c.wob(i+90,t,1.5);bead(c,296+(i%8)*37+a,76+Math.floor(i/8)*40+b,i<nA,12)}
  c.text('next generation: A '+pc(v),440,268,{size:15,b:1});
  const d=Math.round((v-e)*100);c.text(n===Infinity?'no limit, so no luck: same as the pool':d?`luck moved A ${d>0?'up':'down'} ${Math.abs(d)} point${Math.abs(d)>1?'s':''}`:'this time the draw stayed within a point',440,300,{size:14,c:'soft'});
}
const S={id:'drift',icon:'🎲',title:'Drift: evolution by luck',line:'Six ponds start the same. Change their size and watch chance pull them apart.',concept:['drift-gene-flow','hardy-weinberg'],
  ask:'Change the size of the ponds. How far does chance carry them?',point:'In a small population, chance alone changes allele frequencies and can remove an allele for good: that is drift. Take away chance, selection, migration and mutation, and the frequencies stay put. With random mating the genotypes sit at p², 2pq and q².',
  params:[{id:'size',label:'Population size',min:0,max:6,step:1,start:1,fmt:i=>SZ[i]===Infinity?'no limit':SZ[i]+' in each pond'},
    {id:'seed',label:'Run number (same number, same luck)',min:1,max:RUNS,step:1,start:RUN0},
    {id:'p0',label:'Allele A at the start',min:5,max:95,step:1,start:50,unit:'%'},
    {id:'force',label:'What else acts',options:[{v:'none',label:'Nothing'},{v:'mig',label:'Migrants'},{v:'sel',label:'Selection on aa'},{v:'crash',label:'Bottleneck'}],start:'none'}],
  time:{max:G,label:'Generation',play:8,fmt:v=>'generation '+Math.round(v),button:'Run 100 generations'},run,
  views:[{id:'ponds',icon:'🫧',label:'Six ponds',draw:ponds,tap:(x,y,p)=>({seed:p.seed%RUNS+1})},{id:'square',icon:'🔲',label:'Genotypes',draw:square},{id:'luck',icon:'🎲',label:'The draw',draw:luck}],
  graph(c,r,p,u){const t=Math.round(u*G);
    c.chart({x:{min:0,max:G,label:'Generation',ticks:[0,25,50,75,100]},y:{min:0,max:100,ticks:[0,25,50,75,100],label:'A (%)'},
      lines:[{pts:[[0,p.p0],[G,p.p0]],color:'soft',dash:[3,5],w:1.5},...r.pA.map((a,i)=>({pts:a.slice(0,t+1).map((v,g)=>[g,v*100]),color:COL[i],dash:DASH[i]||undefined,w:i?2.5:4,name:String(i+1)}))],
      marks:r.pA.map((a,i)=>({x:t,y:a[t]*100,color:COL[i]})).reverse()});
    if(p.force==='crash'){const m=c.map;c.line([[m.px(BG),m.T],[m.px(BG),m.B]],{s:'ink',w:1.5,dash:[2,4]});c.text('crash',m.px(BG),m.T+2,{size:12.5,c:'soft'})}},
  graphAlt:'Percent of allele A in each of six ponds over 100 generations',
  chips(r,p,u){const s=at(r,u);return[['In each pond',head(s.n)],['Ponds with both alleles',s.both+' of 6'],['Allele A',s.lo===s.hi?pc(s.lo):pc(s.lo)+' to '+pc(s.hi)]]},
  say(r,p,u){const s=at(r,u),gone=6-s.both,big=r.N>=1000;
    if(s.t===0)return`Generation 0. Every pond starts with allele A at ${pc(s.p)}. Nothing has been left to chance yet.`;
    if(p.force==='crash'&&s.t===BG)return'The disaster: 4 survivors in each pond. Which alleles they carry is pure luck.';
    if(p.force==='crash'&&s.t>BG&&big)return'The ponds are big again, but the 4 survivors carried only a small, lucky sample. Each pond stays close to the mix its survivors had.';
    if(p.force==='sel')return s.noA?'Selection pushes A up, but luck can still win: A itself was lost somewhere.':gone&&r.N<=50?'Selection pushes A up, and in ponds this small luck helped to finish a off.':s.lo>.9&&p.p0<90?'3 in 10 aa die young, so A rose in every pond. The last a alleles hide inside Aa, where selection cannot see them.':'3 in 10 aa die young, so A is pushed up in every pond. Selection pushes the same way each time; drift does not.';
    if(p.force==='mig')return r.N===Infinity?'With no luck the ponds never differ, so migrants change nothing.':s.noA===6||s.noa===6?'Migrants kept the ponds alike, so they drifted as one and lost the same allele together.':'Each generation 5% of every gene pool comes from a mix of all six ponds. That gene flow keeps pulling the six lines back together.';
    if(r.N===Infinity)return p.force==='crash'&&s.t>BG?'Before and after the disaster the lines are flat. The only change came from the 4 lucky survivors.':'No chance, no selection, no migrants: nothing changes. AA, Aa and aa sit at p², 2pq and q². This is Hardy-Weinberg.';
    if(gone)return`Chance alone: ${gone} of 6 ponds ${gone>1?'have':'has'} lost an allele for good${s.noA&&s.noa?', and not the same one':''}. Neither allele was better.`;
    return big?'The lines wander only slowly. With many parents, good and bad luck nearly cancel out.':'Each generation is a random draw from the last, so the lines wander. No allele is better.'},
  guess:{q:'Six ponds of 20 animals start with alleles A and a at 50% each. A is dominant, but neither helps survival. After 100 generations?',choices:['All six are still near 50%','Each pond ends up different, and some lose an allele','Dominant A takes over in all six'],answer:1,from:{},to:{},view:'ponds',
    why:'Each generation is a small random draw from the one before, and the luck adds up. In a small pond an allele can vanish for good, and it can just as well be A. Dominant only says what shows in Aa. It does not make an allele spread.'},
  goals:[{goal:'Neither allele helps survival. Keep both alleles in all six ponds for 100 generations.',use:['size','seed'],set:{},view:'ponds',concept:'drift-gene-flow',
      check:(r,p)=>r.both===6?true:p.size<1?'went-smaller':p.size===1&&p.seed!==RUN0?'reran-only':'too-small',
      hints:{'too-small':['Some ponds still lost an allele. What makes one unlucky draw matter less?','Think of coin flips: 10 flips can give 80% heads, 1000 flips almost never do. Which slider is the number of flips?'],
        'reran-only':['A new run changed which ponds lost an allele, not whether they do. Luck is still just as strong.','Rerunning only rolls the dice again. What decides how far one roll can move a pond?'],
        'went-smaller':['Smaller ponds lost their alleles even sooner. Each draw is now a bigger gamble.','Fewer parents means each one counts for more. Go the other way.']},win:'In big ponds the luck of each draw averages out, so drift is slow. It never stops completely; it just takes far longer than 100 generations.'},
    {goal:'This pond has no chance effects. Make 16% of the animals aa.',use:['p0'],set:{size:6},view:'square',concept:'hardy-weinberg',
      check:(r,p)=>p.p0===60?true:p.p0===16?'q2-as-p':p.p0===84?'q2-as-q':p.p0===40?'set-q-not-p':'off',
      hints:{'q2-as-p':['You set A to 16%. But 16% is the share of aa animals, not of an allele. Look how big the aa box is.','The aa box is q wide and q tall, so its area is q × q = 0.16. Find q first, then A is what is left.'],
        'q2-as-q':['You took 16% as the share of allele a. It is the share of aa animals: two a alleles at once, so q × q.','What number times itself gives 0.16? That is q. Then p = 1 − q.'],
        'set-q-not-p':['40% is right for allele a: 0.4 × 0.4 = 0.16. But this slider sets A.','A and a add up to 100%. If a is 40%, what is A?'],
        'off':['Read the aa row. Its box is q wide and q tall, so aa = q × q.','Work backwards: which q gives q × q = 0.16? The slider sets A, which is 1 − q.']},win:'aa = q² = 0.16, so q = 0.4 and p = 0.6. Notice that 48% are Aa: most a alleles sit in animals that do not show them.'},
    {goal:'A is dominant and starts at 50%. Make it climb above 90% in these big ponds.',use:['force','p0'],set:{size:5},view:'ponds',concept:'hardy-weinberg',
      check:(r,p)=>p.force==='sel'&&p.p0<=50&&r.mean>=.9?true:p.force==='mig'||p.force==='crash'?'no-direction':p.p0!==50?'moved-start':'waited',
      hints:{'waited':['A is dominant, and still nothing pushes its lines up. Dominant means it shows in Aa. It does not mean it spreads.','Frequencies only move when something acts. What would make aa animals leave fewer offspring?'],
        'moved-start':['You changed where A starts. The goal is for A to climb from 50%. What can push it up generation after generation?','Put the start back to 50% and look at the other slider.'],
        'no-direction':['That shuffles alleles, but it has no favourite: A is as likely to fall as to rise. What pushes the same way every generation?','Migrants mix ponds and a disaster is luck. Which choice makes one genotype leave fewer offspring?']},win:'Selection against aa moved A up, not dominance. The rarer a gets, the more of it hides in Aa, so selection alone removes it very slowly.'}],
  real:{text:['Real: the rules. Each generation is a random draw from the gene pool of the one before (the Wright-Fisher model), genotypes come out as p², 2pq and q² under random mating (Hardy and Weinberg, 1908), selection multiplies the aa share by its survival, and migrants mix each pond with the average of all six. The pattern is real too: drift is strong in small populations and weak in large ones, and given enough time, an allele that starts at 50% is lost in half of the ponds.','For show: the ponds, the number six, 100 generations, the 4 survivors, the 5% of migrants and the 30% selection are made up. Real populations have overlapping generations and unequal families, so they often drift like a smaller population than their head count. There is no mutation here, so an allele lost from all the ponds never comes back.'],
    sources:[['OpenStax Biology 2e: population evolution (Hardy-Weinberg)','https://openstax.org/books/biology-2e/pages/19-1-population-evolution'],['OpenStax Biology 2e: population genetics (drift, bottleneck, gene flow)','https://openstax.org/books/biology-2e/pages/19-2-population-genetics'],['S. Wright (1931), Evolution in Mendelian populations, Genetics 16:97','https://doi.org/10.1093/genetics/16.2.97'],['G. H. Hardy (1908), Mendelian proportions in a mixed population, Science 28:49','https://doi.org/10.1126/science.28.706.49']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
