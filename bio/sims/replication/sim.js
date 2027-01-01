(()=>{
/* A piece of DNA 3000 bases long. The fork opens at 50 bases a second; the leading strand grows with it, the lagging strand in pieces. */
const L=3000,V=50,T=70;
function run(p){
  const open=t=>p.off==='helicase'?0:Math.min(L,V*t),lead=t=>p.off==='primase'?0:open(t),
    pieces=t=>p.off==='primase'?0:Math.floor(open(t)/p.frag),lag=t=>pieces(t)*p.frag;
  const gl=[],gg=[];for(let t=0;t<=T;t+=.5){gl.push([t,lead(t)]);gg.push([t,lag(t)])}
  const n=Math.ceil(L/p.frag),doneAt=p.off==='helicase'?null:L/V;
  return{open,lead,lag,pieces,gl,gg,n,doneAt,joins:p.off==='ligase'?0:n-1,gaps:p.off==='ligase'?n-1:0,off:p.off,frag:p.frag}}
const now=(r,u)=>({t:u*T,open:r.open(u*T),lead:r.lead(u*T),lag:r.lag(u*T),pieces:r.pieces(u*T)});
const helix=(c,x1,x2,y,o,amp=9,n=2.1)=>{const a=[],b=[];for(let x=x1;x<=x2;x+=6){a.push([x,y+Math.sin(x/n/6)*amp]);b.push([x,y-Math.sin(x/n/6)*amp])}c.line(a,o);c.line(b,o)};
function chrom(c,r,p,u,t){
  const s=now(r,u),f=s.open/L;
  c.text('One chromosome: many forks open at once',300,22,{b:1});
  for(let row=0;row<3;row++){const y=86+row*78;c.line([[30,y],[570,y]],{s:'ink',w:7});
    for(let i=0;i<4;i++){const cx=100+i*120,w=f*52;if(w>1){c.line([[cx-w,y],[cx,y-13],[cx+w,y]],{s:'a',w:5});c.line([[cx-w,y],[cx,y+13],[cx+w,y]],{s:'a',w:5});c.o(cx-w,y,5,{f:'e'});c.o(cx+w,y,5,{f:'e'})}else c.o(cx,y,5,{f:'e'})}
    c.text(row?'':'start points',300,y-28,{size:13,c:'soft',halo:'bg'})}
  c.box(40,290,520,34,{f:'softf',s:'line',r:17});c.box(40,290,520*f,34,{f:'df',s:'d',w:2,r:17});
  c.text(s.open?Math.round(f*100)+'% copied':'nothing is being copied',300,307,{b:1,halo:0});
  c.text('old strand',108,264,{size:14,c:'soft'});c.text('new strand',300,264,{size:14,c:'a'});
}
function fork(c,r,p,u,t){
  const s=now(r,u),x0=40,x1=560,f=s.open/L,fx=x0+(x1-x0)*f,y=170;
  helix(c,fx,x1,y,{s:'ink',w:5});c.text('not opened yet',(fx+x1)/2,y+100,{size:14,c:'soft'});
  const spread=(x)=>36*Math.min(1,(fx-x)/60);
  const up=[],dn=[];for(let x=x0;x<=fx;x+=5){up.push([x,y-spread(x)]);dn.push([x,y+spread(x)])}
  if(fx>x0+2){c.line(up,{s:'ink',w:5});c.line(dn,{s:'ink',w:5})}
  if(p.off==='helicase'){c.text('The fork will not open.',300,66,{size:20,b:1});c.o(fx,y,20,{s:'soft',w:4,dash:[5,5]})}
  else{c.o(fx,y,19,{f:'ef',s:'e',w:3});c.text('helicase',fx,y-128,{size:14,c:'e',b:1});c.line([[fx,y-118],[fx,y-22]],{s:'e',w:1.5,dash:[4,4]})}
  const leadTo=x0+(x1-x0)*(s.lead/L);
  if(s.lead>0){c.line([[x0,y-40],[leadTo,y-40]],{s:'a',w:7});c.arrow(leadTo-26,y-40,leadTo+4,y-40,{s:'a',w:5});c.o(leadTo+10,y-40,14,{f:'af',s:'a',w:3})}
  c.text('leading strand: one long piece',x0+6,y-74,{align:'left',b:1,c:'a'});
  c.text('lagging strand: short pieces'+(p.off==='ligase'?', not joined':', then joined'),x0+6,y+66,{align:'left',b:1,c:'b'});
  const w=(x1-x0)*p.frag/L;
  for(let i=0;i<s.pieces;i++){const a=x0+i*w,joined=p.off!=='ligase';c.line([[a+2,y+40],[a+w-(joined?0:7),y+40]],{s:'b',w:7});c.arrow(a+w*.5,y+40,a+4,y+40,{s:'b',w:4,al:.0001});if(!joined)c.text('gap',a+w-3,y+56,{size:12,c:'soft'})}
  if(p.off==='primase')c.text('No starter piece, so nothing can grow.',300,290,{size:19,b:1});
  else if(s.pieces<r.n&&s.open>0)c.o(x0+s.pieces*w+w*.5,y+40,13,{f:'bf',s:'b',w:3,dash:[4,4]});
  c.text('fork moves this way →',Math.min(fx+90,520),y+124,{size:14,c:'soft'});
}
const PAIR={A:'T',T:'A',G:'C',C:'G'},SEQ='ATGCCTAGCTAGGCTATCGA';
function bases(c,r,p,u,t){
  const s=now(r,u),y=170,n=10,w=52,x0=46,k=(s.open/L*7)%1;
  for(let i=0;i<n;i++){const x=x0+i*w,b=SEQ[i],open=i<n-3+Math.floor(k*3);
    c.box(x-16,y-74,32,26,{f:'inkf',s:'ink',w:2.5,r:6});c.text(b,x,y-61,{halo:0,b:1});
    if(!open){c.line([[x,y-48],[x,y-30]],{s:'soft',w:2,dash:[3,3]});c.line([[x-5,y-48],[x-5,y-30]],{s:'soft',w:2,dash:[3,3]})}
    const yy=open?y+34:y-22;c.box(x-16,yy,32,26,{f:'af',s:'a',w:2.5,r:6});c.text(PAIR[b],x,yy+13,{halo:0,b:1});
    if(open&&i<n-1){const z=(t*.6+i*.17)%1;c.box(x-16+w*(1-z)*1.6,y+34-110*(1-z),32,26,{f:'af',s:'a',w:2.5,r:6,al:.5+.5*z})}}
  c.text('old strand: the pattern',300,y-96,{b:1});c.text('new bases: A with T, G with C',300,y+86,{b:1,c:'a'});
  c.text('Each new piece of DNA keeps one old strand. That is why it is called half-old, half-new.',300,y+128,{size:14,c:'soft'});
}
const S={id:'replication',icon:'🧬',title:'The replication fork',line:'Open the fork, follow both new strands, and switch helpers off to see what breaks.',concept:['dna-replication','dna-structure'],
  ask:'Watch the fork open. What is different about the two new strands?',point:'One new strand grows the whole way. The other is made in short pieces that are joined later. Each new molecule keeps one old strand.',
  params:[{id:'off',label:'Helper switched off',options:[{v:'none',label:'None'},{v:'helicase',label:'Helicase'},{v:'primase',label:'Primase'},{v:'ligase',label:'Ligase'}],start:'none'},
    {id:'frag',label:'Length of each short piece',min:200,max:1000,step:100,start:500,unit:'bases'}],
  time:{max:T,unit:'s',label:'Time',play:8,rest:0,button:'Open the fork'},run,
  views:[{id:'chrom',icon:'🧵',label:'Whole',draw:chrom},{id:'fork',icon:'🍴',label:'Fork',draw:fork},{id:'bases',icon:'🔬',label:'Bases',draw:bases},
    {id:'real',icon:'🧬',label:'Real 3D',mol:'1BNA',alt:'A real piece of double-stranded DNA, PDB entry 1BNA. Drag to turn it and see the two strands wind around each other.',style(g,r,p,col){g.setStyle({},{cartoon:{color:col('e')},stick:{radius:.12,colorscheme:'default'}})}}],
  graph(c,r,p,u){c.chart({x:{min:0,max:T,label:'Seconds',ticks:[0,20,40,60]},y:{min:0,max:L,ticks:[0,1000,2000,3000],label:'New bases made'},lines:[{pts:r.gl,color:'a',name:'Leading'},{pts:r.gg,color:'b',dash:[6,4],name:'Lagging'}],cursor:u*T})},
  graphAlt:'New bases made on each strand over time',
  chips(r,p,u){const s=now(r,u);return[['Copied',Math.round(s.open/L*100)+'%'],['Short pieces so far',s.pieces+' of '+r.n],['Gaps left',p.off==='ligase'?String(Math.max(0,s.pieces-1)):'0']]},
  say(r,p,u){const s=now(r,u);
    if(p.off==='helicase')return'With no helicase the two strands stay zipped together, so nothing can be copied.';
    if(p.off==='primase')return'Nothing can start. Every new strand needs a short starter piece laid down first.';
    if(p.off==='ligase')return'The short pieces are made but never joined, so the new strand has gaps in it.';
    if(s.open>=L)return'Done. Two molecules, and each one keeps a whole old strand.';
    return s.open>0?'The fork is opening. The leading strand follows it; the lagging strand keeps starting again behind it.':'Press play to open the fork.'},
  guess:{q:'The fork opens and both new strands are built. How are they built?',choices:['Both as one long piece','One long piece, one in short pieces','Both in short pieces'],answer:1,from:{},to:{},at:0,view:'fork',why:'The two old strands point in opposite directions, but the building enzyme can only work one way. So one strand follows the fork, and the other is made backwards in short pieces.'},
  goals:[{goal:'Make the lagging strand come out in exactly 6 short pieces.',use:['frag'],set:{},view:'fork',concept:'dna-replication',check:(r,p)=>r.n===6?true:r.n>6?'too-many':'too-few',
      hints:{'too-many':['More pieces than 6. Are your pieces long enough?','3000 bases shared out. What length gives 6 of them?'],'too-few':['Fewer than 6. Try shorter pieces.','Divide 3000 by the length you chose. Aim for 6.']},win:'3000 bases in pieces of 500 gives 6 pieces. Real pieces are about 100 to 200 bases in us.'},
    {goal:'Make the new lagging strand come out with gaps that are never closed.',use:['off'],set:{},view:'fork',concept:'dna-replication',check:(r,p)=>p.off==='ligase'?true:p.off==='none'?'all-working':'nothing-made',
      hints:{'all-working':['Everything works, so the pieces get joined. Which helper does the joining?','Think of glue. Switch off the one that sticks pieces together.'],'nothing-made':['Now nothing is made at all. You want pieces, but unjoined.','Put that one back and look for the helper that joins, not the one that opens or starts.']},win:'Ligase is the glue. Without it the strand stays in pieces.'},
    {goal:'Stop the copying completely: keep the two old strands zipped shut.',use:['off'],set:{},view:'chrom',concept:'dna-structure',check:(r,p)=>p.off==='helicase'?true:p.off==='primase'?'fork-still-opens':'wrong-helper',
      hints:{'fork-still-opens':['The fork still opens here, it just cannot start a strand. Look at the bubbles.','You want the two strands to stay together. Which helper unzips them?'],'wrong-helper':['Copying is still happening. Watch the bubble picture while you try each helper.','Only one helper pulls the two strands apart.']},win:'Helicase unzips the double helix. With it off, the fork never opens.'}],
  real:{text:['Real values: human DNA copying runs at roughly 50 bases a second at each fork, and the short pieces on the lagging strand are about 100 to 200 bases. Bacteria go about twenty times faster. The 3D picture is a real structure, PDB entry 1BNA.','For show: 3000 bases, the number of bubbles and the speed of the picture. The helpers here are only the four best known; real copying uses more than a dozen.'],
    sources:[['OpenStax Biology 2e: DNA replication','https://openstax.org/books/biology-2e/pages/14-4-dna-replication-in-eukaryotes'],['NCBI Bookshelf, Molecular Biology of the Cell: DNA replication mechanisms','https://www.ncbi.nlm.nih.gov/books/NBK26850/'],['RCSB PDB 1BNA','https://www.rcsb.org/structure/1BNA']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
