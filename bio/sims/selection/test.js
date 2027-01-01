/* Checks the selection model against what the theory in its header says.  node selection/test.js */
const S=require('./sim.js'),f=Object.fromEntries(S.params.map(p=>[p.id,p.start]));
let bad=0,n=0;const ok=(name,c,got)=>{n++;if(!c){bad++;console.log('FAIL  '+name+(got!==undefined?'   got '+JSON.stringify(got):''))}};
const many=(p,fn,k=40)=>{let a=0;for(let s=1;s<=k;s++)a+=fn(S.run({...f,...p,seed:s}));return a/k};
ok('same settings and same seed give the same run',JSON.stringify(S.run({...f,seed:3}).mean)===JSON.stringify(S.run({...f,seed:3}).mean));
ok('another seed gives another run',S.run({...f,seed:4}).end!==S.run({...f,seed:3}).end);
ok('starts near shade 50, 15 wide',Math.abs(many({},r=>r.mean[0])-50)<1&&Math.abs(many({},r=>r.sd[0])-15)<1);
// breeder's equation: shift in the young = h2 x shift among the survivors (first generation, before variances change)
for(const h2 of[0,25,50,100]){let R=0,D=0;for(let s=1;s<=300;s++){const r=S.run({...f,ground:'dark',h2,mut:0,seed:s});R+=r.mean[1]-r.mean[0];D+=r.smean[0]-r.mean[0]}
  ok(`breeder's equation: response / selection is about ${h2/100}`,Math.abs(R/D-h2/100)<.06,+(R/D).toFixed(3))}
ok('one way: dark rock moves the newborns close to 80',Math.abs(many({ground:'dark'},r=>r.end)-80)<4,many({ground:'dark'},r=>r.end));
ok('one way: pale sand moves them close to 20',Math.abs(many({ground:'pale'},r=>r.end)-20)<4);
ok('no hunting: the average only wanders',Math.abs(many({ground:'dark',hunt:0},r=>r.end)-50)<2);
ok('nothing inherited, no mutation: birds shift the survivors',many({ground:'dark',hunt:80,h2:0,mut:0},r=>r.smean[30]-r.mean[30])>5);
ok('nothing inherited, no mutation: the newborns do not move',Math.abs(many({ground:'dark',hunt:80,h2:0,mut:0},r=>r.late)-50)<1);
ok('nothing inherited at first, but many mutations: the newborns move after all',many({ground:'dark',hunt:80,h2:0,mut:20},r=>r.late)>70);
ok('squeezed: on soil the survivors are a narrower group, the average stays',many({hunt:100},r=>r.ssd[30])<11&&Math.abs(many({hunt:100},r=>r.end)-50)<2);
ok('split: on patches with hard hunting few survivors are mid-shade',many({ground:'mix',hunt:100},r=>r.mid)<.15&&many({ground:'mix',hunt:100},r=>Math.min(r.lo,r.hi))>.3);
ok('split: the survivors are a wider group than the newborns',many({ground:'mix',hunt:100},r=>r.ssd[30]-r.sd[30])>5);
ok('shades stay inside 0 to 100',S.run({...f,ground:'dark',hunt:100,mut:50}).gens.every(g=>g.z.every(z=>z>=0&&z<=100)));
ok('never fewer than two parents',S.run({...f,ground:'pale',hunt:100,h2:0}).left.every(v=>v>=2));
console.log(`${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
