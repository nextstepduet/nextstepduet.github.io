(()=>{
/* Meiosis in a cell with 2 pairs of chromosomes (2n = 4). The rules are the standard ones, nothing is fitted:
   - Meiosis I parts the partner (homologous) chromosomes; meiosis II parts the joined copies (sister chromatids).
   - One crossover joins 2 of the 4 strands crosswise, so only genes on opposite sides of the crossing point are split.
     That is why the share of recombinant gametes is half the chance that a crossover falls between two genes (never above 50%).
   - Each pair lines up on its own: 2^n line-ups (2^23 = 8,388,608 in people).
   - A pair that fails to part in meiosis I makes 4 gametes with the wrong number (n+1, n+1, n-1, n-1);
     joined copies that fail to part in meiosis II make 2 normal, one n+1 and one n-1.
   Sources: OpenStax Biology 2e 11.1 (meiosis), 13.1 (linkage and recombination), 13.2 (nondisjunction).
   Made up: the genes A, B (long pair) and D (short pair), their places, and one crossover per long pair.
   Places on the long chromosome run 0 (centromere) to 9.6: A at 0.5, B at 6.5. */
const A_AT=.5,B_AT=6.5,SPAN=9.6,HP=Math.PI/2;
function divide(x,flip,slip){
  const between=x>A_AT&&x<B_AT,both=x>0&&x<=A_AT,cut=x>0?x:null,mk=(pair,par,sis,al,cut)=>({pair,par,sis,al,cut});
  // a crossing before A (only in the 100 cells) moves A and B together
  // strands 1 and 4 of the long pair never change; strands 2 and 3 are the two that cross
  const ch=[mk(0,'m',1,'AB'),mk(0,'m',2,between?'Ab':both?'ab':'AB',cut),mk(0,'p',1,between?'aB':both?'AB':'ab',cut),mk(0,'p',2,'ab'),mk(1,'m',1,'D'),mk(1,'m',2,'D'),mk(1,'p',1,'d'),mk(1,'p',2,'d')];
  for(const c of ch){const m=c.par==='m';
    c.cell=c.pair===0?(m?0:1):slip==='first'?0:(m!==flip?0:1);            // first division: which cell
    c.half=c.pair===1&&slip==='second'&&c.cell===0?0:(c.sis===(c.pair?2:1)?0:1)}     // second division: top or bottom
  const gam=[0,1,2,3].map(i=>{const mine=ch.filter(c=>c.cell===i>>1&&c.half===(i&1)),long=mine.find(c=>c.pair===0).al,short=mine.filter(c=>c.pair===1).map(c=>c.al).sort().join('');
    return{cell:i>>1,half:i&1,long,short,n:mine.length,label:long+' '+(short||'–')}});
  return{ch,gam,between}}
/* Chance: mulberry32, seeded by the run number, so the same run number always gives the same 100 cells.
   In each cell the line-up is a coin flip and the one crossover falls anywhere along the long chromosome with equal chance
   (for show: real crossovers are not spread evenly). A to B covers 6 of 9.6, so about 62% of cells cross there and about 31% of gametes are Ab or aB. */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const KINDS=['AB D','ab d','AB d','ab D','Ab D','Ab d','aB D','aB d'];
function crowd(seed,n=100){const R=rng(seed*7919+13),cells=[],tally=Object.fromEntries(KINDS.map(k=>[k,0]));let rec=0,flips=0;
  for(let i=0;i<n;i++){const flip=R()<.5,x=R()*SPAN,d=divide(x,flip,'none');cells.push({flip,x,between:d.between});rec+=d.between;flips+=flip;for(const g of d.gam)tally[g.label]++}
  return{cells,tally,rec,flips,n,mix:1-(tally['AB D']+tally['ab d'])/(4*n)}}
function run(p){const d=divide(p.cross,p.line==='flip',p.slip),labels=d.gam.map(g=>g.label);
  return{...d,labels,kinds:new Set(labels).size,many:crowd(p.seed)}}

/* ---------- the seven steps ---------- */
const CUTS=[.10,.30,.40,.55,.68,.85],stepOf=u=>CUTS.filter(x=>u>=x).length;
const STEPS=['copied','partners pair up','pairs line up','first division','copies line up','second division','four gametes'];
const sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)};
const cap=g=>g.short?g.long+' '+g.short:g.long+', no short';
/* where one strand's centromere is at the five poses: loose, paired, after division 1, turned, after division 2 */
function poses(ch,p){
  const s=ch.sis===1?6:-6,long=ch.pair===0,m=ch.par==='m',first=p.slip==='first',cx=ch.cell?450:150,cy=ch.half?246:96;
  const left=long?m:m!==(p.line==='flip'),stuck=!long&&p.slip==='second'&&ch.cell===0;
  const o=(x,y,th,j=1)=>[x-Math.sin(th)*s*j,y+Math.cos(th)*s*j,th];
  const x4=long?cx-8-(first&&!ch.cell?22:0):first?(left?cx-6:cx+56):cx+22;
  return[long?(m?o(215,62,1.38):o(385,52,1.78)):(m?o(250,212,1.8):o(372,198,1.36)),
    o(left?284:316,long?58:196,HP),
    o(long||!first?cx:left?132:168,long?58:196,HP),
    o(x4,170,long?Math.PI:0),o(x4,cy-8,long?Math.PI:0,stuck?1:0)]}
const TL=[[.04,0],[.16,1],[.40,1],[.55,2],[.66,3],[.70,3],[.85,4]];
function pose(K,u){if(u<=TL[0][0])return K[0];for(let i=1;i<TL.length;i++)if(u<TL[i][0]){const a=K[TL[i-1][1]],b=K[TL[i][1]],k=sm((u-TL[i-1][0])/(TL[i][0]-TL[i-1][0]));return a.map((v,j)=>v+(b[j]-v)*k)}return K[4]}
/* mother's = solid, father's = hollow, so colour is not the only clue */
function strand(c,pts,m,w){if(m)c.line(pts,{s:'a',w});else{c.line(pts,{s:'e',w});c.line(pts,{s:'ef',w:w*.46})}}
function rod(c,x,y,th,len,ch,traded){const dx=Math.cos(th)*len,dy=Math.sin(th)*len,f=ch.cut&&traded?ch.cut/SPAN:1,m=ch.par==='m',seg=(a,b,q)=>strand(c,[[x+dx*a,y+dy*a],[x+dx*b,y+dy*b]],q,10.5);
  if(f<1)seg(f,1,!m);seg(0,f,m)}

function cell(c,r,p,u,t){
  const st=stepOf(u),E=[];
  if(u<.40)E.push([300,170,250,140]);
  else if(u<.68){const k=sm((u-.40)/.15);for(const d of[-1,1])E.push([300+d*150*k,170,250-115*k,140])}
  else{const k=sm((u-.70)/.15);for(const x of[150,450])for(const d of[-1,1])E.push([x,170+74*d*k,135-10*k,140-74*k])}
  for(const e of E)c.el(...e,{s:'soft',w:6});for(const e of E)c.el(...e,{f:'card'});
  if(st===2)c.line([[300,44],[300,296]],{s:'line',w:2.5,dash:[5,7]});
  const P=r.ch.map((ch,i)=>{const q=pose(poses(ch,p),u),w=c.wob(i>>1,t,1.3);return[q[0]+w[0],q[1]+w[1],q[2]]});
  if(u>=.30&&u<.55)r.ch.forEach((ch,i)=>c.line([[P[i][0],P[i][1]],[ch.cell?522:78,170]],{s:'soft',w:1.2,al:.7}));
  if(u>=.64&&u<.85)r.ch.forEach((ch,i)=>c.line([[P[i][0],P[i][1]],[ch.cell?450:150,ch.half?300:40]],{s:'soft',w:1.2,al:.7}));
  r.ch.forEach((ch,i)=>rod(c,P[i][0],P[i][1],P[i][2],ch.pair?42:88,ch,u>=.23));
  for(let i=0;i<8;i+=2){const a=P[i],b=P[i+1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<16)c.o((a[0]+b[0])/2,(a[1]+b[1])/2,6.5,{f:'ink'});else{c.o(a[0],a[1],4.5,{f:'ink'});c.o(b[0],b[1],4.5,{f:'ink'})}}
  if(p.cross&&u>=.16&&u<.30){const y=58+88*p.cross/SPAN;c.o(300,y,16,{s:'ink',w:2,dash:[3,4]});c.line([[291,y-6],[309,y+6]],{s:'ink',w:2.5});c.line([[309,y-6],[291,y+6]],{s:'ink',w:2.5})}
  c.text(`${st+1} of 7 · ${STEPS[st]}`,300,15,{size:15,b:1});
  if(u>=.85){const al=sm((u-.85)/.06);for(const g of r.gam)c.text(cap(g),g.cell?450:150,(g.half?246:96)+30,{size:16,b:1,al,c:g.n===2?'ink':'c',halo:'card'})}
  c.text('solid: from the mother · hollow: from the father',300,329,{size:13,c:'soft'});
}
/* the long pair close up: four strands, centromere on the left */
const X0=74,PX=48,YS=[66,104,196,234],XA=X0+PX*A_AT,XB=X0+PX*B_AT,X1=X0+PX*SPAN;
function crossing(c,r,p,u,t){
  const did=p.cross>0,on=did&&u>=.16,k=on?sm((u-.30)/.15):0,xc=X0+PX*p.cross,y2=c.lerp(YS[2],YS[1],k),y3=c.lerp(YS[1],YS[2],k);
  c.text('solid: from the mother · hollow: from the father',300,22,{size:13,c:'soft'});
  strand(c,[[X0,YS[0]],[X1,YS[0]]],true,13);strand(c,[[X0,YS[3]],[X1,YS[3]]],false,13);
  if(on){// the material stays where it is; only the joins change, then the strands pull straight
    strand(c,[[xc,(YS[1]+y2)/2],[xc+14,y2],[X1,y2]],false,13);strand(c,[[xc,(YS[2]+y3)/2],[xc+14,y3],[X1,y3]],true,13);
    strand(c,[[X0,YS[1]],[xc-14,YS[1]],[xc,(YS[1]+y2)/2]],true,13);strand(c,[[X0,YS[2]],[xc-14,YS[2]],[xc,(YS[2]+y3)/2]],false,13);
    if(k<1)c.o(xc,150,30,{s:'ink',w:2,dash:[4,5],al:1-k})}
  else{strand(c,[[X0,YS[1]],[X1,YS[1]]],true,13);strand(c,[[X0,YS[2]],[X1,YS[2]]],false,13)}
  for(const i of[0,2])c.box(X0-9,YS[i]-10,18,YS[i+1]-YS[i]+20,{f:'ink',r:9});
  const sw=on&&r.between,gene=(s,x,y)=>{c.o(x,y,13.5,{f:'card',s:'ink',w:1.5});c.text(s,x,y+.5,{size:16,b:1,halo:0})};
  gene('A',XA,YS[0]);gene('B',XB,YS[0]);gene('A',XA,YS[1]);gene('B',XB,sw?y3:YS[1]);gene('a',XA,YS[2]);gene('b',XB,sw?y2:YS[2]);gene('a',XA,YS[3]);gene('b',XB,YS[3]);
  if(sw&&k>=1)for(const y of[YS[1],YS[2]])c.text('new',X1+30,y,{size:13,b:1,c:'b'});
  c.para(!did?'No crossing: all four strands stay as they were. Tap a strand to cross there.':!on?'Four strands: each chromosome is two joined copies.':k<1?'The two middle strands break at the same place and join crosswise.':r.between?'Two strands now read A b and a B. The outer two did not change.':'The ends traded were past B. Every strand still reads A B or a b.',300,296,{size:15});
}
function cells(c,r,p,u,t){
  const M=r.many;
  M.cells.forEach((q,i)=>{const[a,b]=c.wob(i,t,1.2),x=15+30*(i%20)+a,y=36+40*Math.floor(i/20)+b,o={f:q.between?'bf':'card',s:q.between?'b':'soft',w:2};
    if(q.flip)c.box(x-11.5,y-11.5,23,23,{...o,r:5});else c.o(x,y,12.5,o);
    if(q.between){c.line([[x-5,y-5],[x+5,y+5]],{s:'b',w:2.5});c.line([[x+5,y-5],[x-5,y+5]],{s:'b',w:2.5})}});
  c.text('100 cells. Chance sets each one.',300,234,{b:1,size:16});
  c.text(`✕ strands crossed between A and B: ${M.rec}`,300,265,{size:15,c:'b'});
  c.text(`○ short pair one way: ${M.n-M.flips}   □ the other way: ${M.flips}`,300,296,{size:15});
  c.text('run '+p.seed,300,325,{size:13,c:'soft'});
}
const S={id:'meiosis',icon:'🃏',title:'Meiosis: one cell, four gametes',line:'Cross two strands, turn a pair round, and see which gametes one cell makes.',concept:['meiosis','variation'],
  ask:'Move the crossing point. Which gametes come out?',point:'Meiosis halves the chromosome number and shuffles twice: strands trade pieces, and each pair lines up by chance. A pair that fails to part leaves gametes with one too many or one too few.',
  params:[{id:'cross',label:'Crossing point',min:0,max:9,step:1,start:0,fmt:v=>!v?'no crossing':v<B_AT?'between A and B':'past B'},
    {id:'line',label:'Short pair lines up with',options:[{v:'same',label:'D on the A B side'},{v:'flip',label:'d on the A B side'}],start:'same'},
    {id:'slip',label:'A pair fails to part',options:[{v:'none',label:'Never'},{v:'first',label:'First division'},{v:'second',label:'Second division'}],start:'none'},
    {id:'seed',label:'Run number for the 100 cells (same number, same luck)',min:1,max:20,step:1,start:1}],
  time:{max:1,label:'Step',play:9,rest:1,fmt:v=>`${stepOf(v)+1} of 7, ${STEPS[stepOf(v)]}`,button:'Watch it divide'},graphTime:false,run,
  views:[{id:'cell',icon:'🔬',label:'Cell',draw:cell},
    {id:'cross',icon:'✂️',label:'Crossing',draw:crossing,tap(x,y,p){if(y<40||y>262)return null;const v=SIM.clamp(Math.round((x-X0)/PX),0,9);return v===p.cross?null:{cross:v}}},
    {id:'many',icon:'🎲',label:'100 cells',draw:cells}],
  graph(c,r,p,u){const W=c.W,H=c.H,T=r.many.tally,max=Math.max(...KINDS.map(k=>T[k]),1),L=6,bw=(W-12)/8,B=H-47,top=58,done=u>=.85;
    c.text('100 other cells, left to chance',L,12,{align:'left',size:13,b:1,halo:0});c.text('□ as inherited   ■ new mix   ◆ your cell',L,31,{align:'left',size:12.5,halo:0,c:'soft'});
    c.line([[L,B],[W-L,B]],{s:'soft',w:1.5});
    KINDS.forEach((k,i)=>{const n=T[k],h=(B-top)*n/max,x=L+i*bw+3,mid=x+(bw-6)/2,old=i<2,mine=done&&r.labels.includes(k),[a,b]=k.split(' ');
      c.box(x,B-h,bw-6,h,{f:old?'card':'bf',s:old?'soft':'b',w:2,r:4});c.text(String(n),mid,B-h-9,{size:12.5,halo:0});
      c.text(a,mid,B+11,{size:12.5,b:mine,halo:0});c.text(b,mid,B+25,{size:12.5,b:mine,halo:0});if(mine)c.text('◆',mid,B+39,{size:12.5,halo:0,c:'hue'})})},
  graphAlt:'How many gametes of each of the 8 kinds 100 cells made, with the kinds your cell made marked',
  chips(r,p,u){const mix=['New mixes from 100 cells',Math.round(r.many.mix*100)+'%'];return u<.85?[['Step',STEPS[stepOf(u)]],mix]:[['Kinds by A, B and D',String(r.kinds)],['Gametes',r.gam.map(cap).join(' · ')],mix]},
  say(r,p,u){const s=stepOf(u),flip=p.line==='flip';
    if(s===0)return'Each of the 4 chromosomes has copied itself, and the two copies stay joined. Solid came from the mother, hollow from the father.';
    if(s===1)return!p.cross?'Partners find each other and pair up. No strands trade pieces this time.':r.between?'Partners pair up. Two strands of the long pair break between A and B and trade ends.':'Partners pair up. Two strands trade ends past B, so A and B are not split.';
    if(s===2)return`The pairs line up. Each pair faces either way by chance. Here the mother's long chromosome is on the same side as the ${flip?'father':'mother'}'s short one.`;
    if(s===3)return p.slip==='first'?'The long partners part. The short pair does not: both short chromosomes go left.':'Partners part, one to each side. Each new cell has half the number, still as joined copies.';
    if(s===4)return'Two cells. In each one, the joined copies line up for the second division.';
    if(s===5)return p.slip==='second'?'The joined copies part. But in the left cell, both copies of the short chromosome go the same way.':'The joined copies part, much as in mitosis.';
    if(p.slip==='first')return'All four gametes have the wrong number. Two carry both short chromosomes, D and d. Two carry none.';
    if(p.slip==='second')return`Two gametes are normal. One has two copies of ${flip?'d':'D'}, and one has no short chromosome.`;
    return r.kinds===4?'Four gametes, four kinds. Crossing over made the joined copies differ, so no two match.':p.cross?'Two strands traded tips past B, so no marked gene moved. By A, B and D there are still only two kinds.':'Four gametes, but only two kinds. Each cell from the first division gives a matching pair.'},
  guess:{q:'One cell goes through meiosis with no crossing over. How many different kinds of gamete does it make?',choices:['1 kind: all four the same','2 kinds: two matching pairs','4 kinds: all different'],answer:1,from:{},to:{},at:0,view:'cell',
    why:'The first division sends whole partners apart, so the two cells differ. The second only parts exact copies, so each cell gives a matching pair. Crossing over is what makes the copies differ, and then one cell can give four kinds.'},
  goals:[{goal:'Make a gamete that carries A together with b.',use:['cross','line'],set:{},view:'cross',concept:'meiosis',
      check:(r,p)=>r.gam.some(g=>g.long==='Ab')?true:p.cross>0?'swap-past-genes':p.line==='flip'?'shuffled-whole':'no-swap',
      hints:{'no-swap':['A and B sit on the same chromosome, so they travel together. What could break that chromosome and rejoin it?','Move the crossing point onto the long pair. Watch the two middle strands trade ends.'],
        'shuffled-whole':['You turned the short pair round. That changes which D goes with A, but A and B still ride on one chromosome.','Lining up moves whole chromosomes. To split A from B, the strands themselves must trade pieces.'],
        'swap-past-genes':['The strands did trade ends, but the break was past B. A and B were on the same side of it, so they stayed together.','Put the crossing point between the two genes: after A and before B.']},
      win:'The break fell between A and B, so two strands traded their B ends. One now reads A b and the other a B. The two outer strands did not change.'},
    {goal:'Make a gamete with A, B and d.',use:['line','cross'],set:{},view:'cell',concept:'variation',
      check:(r,p)=>r.gam.some(g=>g.long==='AB'&&g.short==='d')?true:p.cross>0?'crossed':'no-change',
      hints:{'no-change':['Right now A B always ends up with D. D is on a different chromosome. What decides which way each pair faces?','Look at the first division. Each pair lines up on its own. Turn the short pair round.'],
        'crossed':['Crossing over trades pieces between the two long partners. D and d are on the short pair, so it cannot move them.','Genes on different chromosomes are mixed by how the pairs line up, not by crossing. Try the line-up.']},
      win:'Each pair lines up on its own, so the short pair can face either way. With 23 pairs, as in people, that alone can give over 8 million kinds of gamete.'},
    {goal:'One gamete ends up with two short chromosomes that are exact copies. Stop at the step where that goes wrong.',use:['time'],set:{slip:'second'},at:1,view:'cell',concept:'meiosis',
      check:(r,p,u)=>({5:true,6:'too-late',3:'first-division'})[stepOf(u)]??'too-early',
      hints:{'too-late':['This is after it happened: the odd gamete is already made. Step back until you see two copies go the same way.','Slide the step back slowly. Watch the short chromosome in the left cell.'],
        'first-division':['Look closely: one short chromosome went to each side, as it should. The partners parted fine.','The two that end up together are exact copies. Copies stay joined until a later step.'],
        'too-early':['Nothing has gone the wrong way yet. The mistake is in a pulling-apart step.','Exact copies are still joined here. Find where copies are pulled apart, and one pair is not.']},
      win:'In the second division the joined copies should part. Here both went the same way, so one gamete got two and one got none. A slip in the first division looks different: all four gametes are off, and the extra pair is D with d.'}],
  real:{text:['Real: the first division parts the partner chromosomes and the second parts the joined copies. A crossover joins two of the four strands crosswise, so it only splits genes on opposite sides of the break. Each pair lines up on its own, which gives 2 to the power 23, about 8.4 million, possible kinds of gamete in people before any crossing over. A slip in the first division leaves all four gametes with the wrong number; a slip in the second leaves two of the four. In people all four cells can become sperm, but only one becomes an egg; the others are tiny polar bodies.','For show: a cell with only 2 pairs, the genes A, B and D and where they sit, exactly one crossover at a place you choose, and the timing. In the 100 cells no pair ever fails to part, and the crossover falls anywhere along the chromosome with equal chance, which splits A from B in about 3 gametes in 10; real chromosomes have hot and cold stretches and often more than one crossover.'],
    sources:[['OpenStax Biology 2e: the process of meiosis','https://openstax.org/books/biology-2e/pages/11-1-the-process-of-meiosis'],['OpenStax Biology 2e: linkage and recombination','https://openstax.org/books/biology-2e/pages/13-1-chromosomal-theory-and-genetic-linkage'],['OpenStax Biology 2e: when chromosomes fail to part','https://openstax.org/books/biology-2e/pages/13-2-chromosomal-basis-of-inherited-disorders'],['OpenStax Biology 2e: how sperm and eggs are made','https://openstax.org/books/biology-2e/pages/43-3-human-reproductive-anatomy-and-gametogenesis']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
