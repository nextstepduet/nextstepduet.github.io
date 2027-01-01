/* The numbers behind drift/sim.js against population-genetics theory.  node drift/test.js */
const S=require('./sim.js'),base={size:1,seed:1,p0:50,force:'none'},run=p=>S.run({...base,...p});
let bad=0,n=0;const ok=(name,c,got)=>{n++;if(!c){bad++;console.log('FAIL  '+name+'   got '+JSON.stringify(got))}};
const near=(name,got,want,tol)=>ok(name+' ≈ '+want,Math.abs(got-want)<=tol,got);
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
/* many runs: seeds beyond the slider give more ponds */
const many=(p,k=400)=>{const o=[];for(let s=1;s<=k;s++)o.push(...run({...p,seed:s}).pA);return o};
{const a=run(),b=run();ok('same run number, same lines',JSON.stringify(a.pA)===JSON.stringify(b.pA));ok('another run number, other lines',JSON.stringify(run({seed:2}).pA)!==JSON.stringify(a.pA))}
{const r=run({size:6,p0:60});ok('no limit, no forces: A stays at 60% for 100 generations',r.end.every(v=>Math.abs(v-.6)<1e-9),r.end);near('no limit: aa = q² = 16%',r.aa,.16,1e-9);near('no limit: Aa = 2pq = 48%',r.geno[0][100][1],.48,1e-9)}
near('selection, one step: p′ = p/(1−sq²) = 0.5/(1−0.3×0.25)',run({size:6,force:'sel'}).pA[0][1],.5/(1-.3*.25),1e-9);
{let q=.5;for(let t=0;t<100;t++)q=q*(1-.3*q)/(1-.3*q*q);near('selection s=0.3 for 100 generations follows q′ = q(1−sq)/(1−sq²)',1-run({size:6,force:'sel'}).end[0],q,1e-9)}
for(const[size,N]of[[1,20],[3,100]]){const a=many({size}),H=t=>mean(a.map(x=>2*x[t]*(1-x[t])));
  near(`N=${N}: mean 2pq after 30 generations = H0 (1−1/2N)^30`,H(30)/H(0),(1-1/(2*N))**30,.035)}
{const a=many({size:0,p0:30});near('N=10, start 30%: A wins in about 30% of ponds',mean(a.map(x=>x[100]===1?1:0)),.3,.035);near('N=10: the share of ponds that still have both alleles after 100 generations is about (1−1/2N)^100',mean(a.map(x=>x[100]>0&&x[100]<1?1:0)),.95**100,.012)}
{const a=many({size:5},60);near('N=1000: spread (sd) of A after 100 generations = sqrt(pq(1−(1−1/2N)^100))',Math.sqrt(mean(a.map(x=>(x[100]-.5)**2))),Math.sqrt(.25*(1-(1-1/2000)**100)),.02)}
{const sp=p=>mean(Array.from({length:40},(_,s)=>{const e=run({...p,seed:s+1}).pA.map(x=>x[30]);return Math.max(...e)-Math.min(...e)}));ok('migrants keep the ponds closer together',sp({force:'mig'})<.8*sp({}),[sp({force:'mig'}),sp({})])}
{const r=run({size:6,force:'crash'});ok('no limit + crash: flat, one jump at generation 40, flat again',r.pA.every(x=>x[39]===.5&&x[100]===x[40])&&r.pA.some(x=>x[40]!==.5)&&r.n[40]===4&&r.n[41]===Infinity)}
{const r=run({size:0,p0:50});ok('whole animals at the start, allele count exact',r.geno[0][0].every(f=>Number.isInteger(Math.round(f*10*1e6)/1e6))&&r.pA[0][0]===.5,r.geno[0][0])}
for(let p0=5;p0<=95;p0++)for(const size of[0,1,2,3,4,5]){const g=run({size,p0}).geno[0][0];if(g.some(f=>f<0)||Math.abs(g[0]+g[1]+g[2]-1)>1e-9){ok('start genotypes valid at '+p0+'/'+size,false,g);break}}
console.log(`${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
