/* node dating/test.js : the numbers behind the dating sim */
const S=require('./sim.js'),f={layer:'soil',iso:'c14',site:'a',seed:1};let bad=0,n=0;
const ok=(m,c,g)=>{n++;if(!c){bad++;console.log('FAIL '+m,g??'')}},run=q=>S.run({...f,...q});
ok('one half-life leaves half',Math.abs(2**(-5730/5730)-.5)<1e-12);
ok('12,000 year charcoal holds about 23.4% of its carbon-14',Math.abs(run().f-.2342)<.001,run().f);
ok('same count number, same reading',run({seed:7}).k===run({seed:7}).k&&run({seed:7}).k!==run({seed:8}).k);
ok('carbon-14 gives no date on any rock layer',['up','mud','low','sand'].every(l=>['a','b'].every(site=>run({layer:l,site}).status==='gone')));
ok('slow clocks give no date on young charcoal',['k40','u235'].every(iso=>run({iso}).status==='young'));
ok('carbon-14 window ends at 10 half-lives, about 57,000 years',Math.abs(run().hi-57100)<200,run().hi);
ok('mud and sand read the grains, not the layer',['mud','sand'].every(l=>{const r=run({layer:l,iso:'k40'});return r.grains&&r.est>1.2e9}));
let far=0,m=0;for(let seed=1;seed<=20;seed++)for(const iso of['k40','u235'])for(const site of['a','b']){const e=l=>run({site,iso,seed,layer:l}),u=e('up'),l=e('low'),[o,y]=site==='a'?[l,u]:[u,l];
  if(!(o.est-2*o.err>y.est+2*y.err))far++;m=Math.max(m,Math.abs(o.est-74e6)/o.err,Math.abs(y.est-68e6)/y.err)}
ok('every count tells the 74 and 68 million year ash beds apart, in both cliffs',far===0,far);ok('readings stay within 4 sigma of the true age',m<4,m);
ok('cliff 2 is cliff 1 turned over under the soil',run({site:'b',layer:'up',iso:'k40'}).est>run({site:'b',layer:'low',iso:'k40'}).est);
const g=(k,q)=>{const p={...f,...S.goals[k].set,...q};return S.goals[k].check(S.run(p),p,1)};
ok('goal 1',g(0,{})==='carbon-too-fast'&&g(0,{iso:'k40'})==='dated-the-grains'&&g(0,{layer:'low',iso:'k40'})==='other-layer'&&g(0,{layer:'up',iso:'u235'})===true&&g(0,{layer:'up'})==='carbon-too-fast');
ok('goal 2',g(1,{})==='younger-side'&&g(1,{layer:'sand'})==='dated-the-grains'&&g(1,{layer:'low',iso:'c14'})==='carbon-too-fast'&&g(1,{layer:'soil'})==='younger-side'&&g(1,{layer:'low'})===true);
ok('goal 3',g(2,{})==='trusted-position'&&g(2,{layer:'sand'})==='dated-the-grains'&&g(2,{layer:'soil'})==='trusted-position'&&g(2,{layer:'up',iso:'c14'})==='carbon-too-fast'&&g(2,{layer:'up'})===true);
console.log(`${n-bad} of ${n} checks passed`);process.exit(bad?1:0);
