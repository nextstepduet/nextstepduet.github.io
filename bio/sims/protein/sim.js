(()=>{
/* One short gene. Change, add or remove a base and see the protein that comes out. The code table is the real one. */
const GENE='ATGTTCGGACTGAAATGTCACGAATACTGGTAA',PAIR={A:'T',T:'A',G:'C',C:'G',U:'A'};
const TBL={TTT:'Phe',TTC:'Phe',TTA:'Leu',TTG:'Leu',CTT:'Leu',CTC:'Leu',CTA:'Leu',CTG:'Leu',ATT:'Ile',ATC:'Ile',ATA:'Ile',ATG:'Met',GTT:'Val',GTC:'Val',GTA:'Val',GTG:'Val',
TCT:'Ser',TCC:'Ser',TCA:'Ser',TCG:'Ser',CCT:'Pro',CCC:'Pro',CCA:'Pro',CCG:'Pro',ACT:'Thr',ACC:'Thr',ACA:'Thr',ACG:'Thr',GCT:'Ala',GCC:'Ala',GCA:'Ala',GCG:'Ala',
TAT:'Tyr',TAC:'Tyr',TAA:'STOP',TAG:'STOP',CAT:'His',CAC:'His',CAA:'Gln',CAG:'Gln',AAT:'Asn',AAC:'Asn',AAA:'Lys',AAG:'Lys',GAT:'Asp',GAC:'Asp',GAA:'Glu',GAG:'Glu',
TGT:'Cys',TGC:'Cys',TGA:'STOP',TGG:'Trp',CGT:'Arg',CGC:'Arg',CGA:'Arg',CGG:'Arg',AGT:'Ser',AGC:'Ser',AGA:'Arg',AGG:'Arg',GGT:'Gly',GGC:'Gly',GGA:'Gly',GGG:'Gly'};
const prot=d=>{const o=[];for(let i=0;i+2<d.length;i+=3){const a=TBL[d.slice(i,i+3)];if(!a)break;o.push(a);if(a==='STOP')break}return o};
const OLD=prot(GENE);
function run(p){
  const i=p.at-1,d=p.what==='change'?GENE.slice(0,i)+p.base+GENE.slice(i+1):p.what==='add'?GENE.slice(0,i)+p.base+GENE.slice(i):GENE.slice(0,i)+GENE.slice(i+1);
  const np=prot(d),same=p.what==='change'&&p.base===GENE[i];
  let kind='same',from=np.length;
  if(!same){
    if(p.what!=='change')kind='frameshift';
    else if(np.join()===OLD.join())kind='silent';
    else if(np.at(-1)==='STOP'&&np.length<OLD.length)kind='short';
    else kind='one-swap';
    from=np.findIndex((a,k)=>a!==OLD[k]);if(from<0)from=np.length}
  const wrong=same?0:np.reduce((n,a,k)=>n+(a!==OLD[k]&&a!=='STOP'?1:0),0);
  return{dna:d,mrna:d.replace(/T/g,'U'),prot:np,old:OLD,kind,same,from,wrong,lost:Math.max(0,OLD.length-np.length),i}}
const COL=k=>k==='same'||k==='silent'?'d':k==='one-swap'?'c':'a';
function box(c,x,y,w,h,txt,o,size){c.box(x,y,w,h,{r:5,...o});c.text(txt,x+w/2,y+h/2,{halo:0,size,b:o.b})}
function gene(c,r,p,u,t){
  const n=GENE.length,per=17,w=33,x0=18,y=110,row=i=>Math.floor(i/per),cx=i=>x0+(i%per)*w,cy=i=>y+row(i)*104;
  c.text('The gene in the DNA, both strands',300,20,{b:1});
  for(let i=0;i<n;i++){const hit=i===r.i,x=cx(i),yy=cy(i);
    box(c,x+2,yy,w-4,30,GENE[i],{f:hit&&p.what!=='remove'?'cf':'inkf',s:hit?'c':'ink',w:hit?3:1.5},16);
    box(c,x+2,yy+34,w-4,30,PAIR[GENE[i]],{f:'inkf',s:'ink',w:1.5},16)}
  const hx=cx(r.i)+w/2,hy=cy(r.i);c.arrow(hx,hy-26,hx,hy-4,{s:'c',w:4});
  c.text(p.what==='change'?'change this one to '+p.base:p.what==='add'?'add '+p.base+' here':'remove this one',hx,hy-38,{c:'c',b:1,size:15});
  c.text('one strand is read; the other is its partner',300,y+192,{size:14,c:'soft'});
  const aa=r.prot;c.text('Protein that comes out:',300,y+224,{b:1});
  for(let i=0;i<Math.min(11,Math.max(aa.length,OLD.length));i++){const a=aa[i],o=OLD[i],bad=a!==o;
    box(c,24+i*51,y+240,47,30,a||'—',{f:a?(bad?COL(r.kind)+'f':'df'):'softf',s:a?(bad?COL(r.kind):'d'):'soft',w:2.5},13)}
}
function rna(c,r,p,u,t){
  const n=GENE.length,per=17,w=33,x0=18,k=(t*.18)%1.25,at=Math.min(n,Math.floor(k*n)),row=i=>Math.floor(i/per),cx=i=>x0+(i%per)*w;
  c.text('Transcription: the gene is copied into RNA',300,18,{b:1});
  for(let i=0;i<n;i++){const open=i<at+2&&i>at-8,y=40+row(i)*128,x=cx(i);box(c,x+2,open?y:y+16,w-4,28,GENE[i],{f:i===r.i?'cf':'inkf',s:i===r.i?'c':'ink',w:i===r.i?3:1.5},15);box(c,x+2,open?y+62:y+46,w-4,28,PAIR[GENE[i]],{f:'inkf',s:'ink',w:1.5},15)}
  const px=cx(at)+w/2,py=40+row(at)*128+48;c.el(px,py,42,40,{f:'ef',s:'e',w:3});c.text('RNA maker',px,py-58,{size:13,c:'e',b:1});
  const m=r.mrna.slice(0,at);for(let i=0;i<m.length;i++)box(c,cx(i)+2,40+row(i)*128+100,w-4,26,m[i],{f:'bf',s:'b',w:2},14);
  c.text('new RNA (U takes the place of T)',300,300,{c:'b',b:1,size:15});
  c.text('Only one of the two strands is read, and only this gene.',300,326,{size:14,c:'soft'});
}
function ribo(c,r,p,u,t){
  const aa=r.prot,k=(t*.22)%1.2,at=Math.min(aa.length,Math.floor(k*(aa.length+1))),y=190,w=46;
  c.text('Translation: three bases at a time',300,18,{b:1});
  const m=r.mrna,start=Math.max(0,at-3)*3,vis=m.slice(start,start+21);
  for(let i=0;i<vis.length;i++)box(c,70+i*24,y+10,22,26,vis[i],{f:Math.floor(i/3)===3?'cf':'bf',s:Math.floor(i/3)===3?'c':'b',w:2},13);
  c.el(70+3*3*24+36,y+6,70,46,{f:'softf',s:'soft',w:3});c.text('ribosome',70+3*3*24+36,y-30,{size:14,c:'soft'});
  const cur=aa[at];if(cur){const q=(t*.22*(aa.length+1))%1;c.line([[70+9*24+36,y-70+q*40],[70+9*24+36,y-26]],{s:'c',w:3,dash:[4,4]});box(c,70+9*24+10,y-96+q*40,52,28,cur,{f:cur==='STOP'?'af':'cf',s:cur==='STOP'?'a':'c',w:3},14)}
  for(let i=0;i<Math.min(at,10);i++){const bad=aa[i]!==OLD[i];box(c,40+i*w,54,w-4,30,aa[i],{f:bad?COL(r.kind)+'f':'df',s:bad?COL(r.kind):'d',w:2.5},13)}
  c.text(aa[at]==='STOP'?'STOP: the chain is let go here':'the chain so far',300,24,{size:15,c:'soft',halo:'bg'});
}
function chain(c,r){
  if(!c.begin)return;const aa=r.prot,n=Math.max(aa.length,OLD.length),W=c.W,y0=40,bw=Math.min(54,(W-30)/n);
  c.text('Before your change',W/2,18,{b:1,size:14});
  for(let i=0;i<OLD.length;i++)box(c,14+i*bw,y0,bw-4,28,OLD[i],{f:'df',s:'d',w:2},12);
  c.text('After your change',W/2,y0+52,{b:1,size:14});
  for(let i=0;i<Math.max(1,aa.length);i++){const bad=aa[i]!==OLD[i];box(c,14+i*bw,y0+70,bw-4,28,aa[i]||'—',{f:bad?COL(r.kind)+'f':'df',s:bad?COL(r.kind):'d',w:2},12)}
  const line={same:'The protein is exactly the same.',silent:'The protein is exactly the same: the code has spares.',short:'It stops early, so the rest of the protein is missing.','one-swap':'One amino acid is different. The rest is fine.',frameshift:'Everything after the change is read in the wrong groups of three.'}[r.kind];
  const words=line.split(' ');let L='',ly=y0+124;for(const w of words){if((L+' '+w).length>44){c.text(L,W/2,ly,{size:14});ly+=20;L=w}else L=L?L+' '+w:w}c.text(L,W/2,ly,{size:14});
}
const S={id:'protein',icon:'🔤',title:'From gene to protein',line:'Change one base and watch what the protein does: nothing, one swap, or everything.',concept:['transcription','translation','mutations'],
  ask:'Change one base. What happens to the protein?',point:'Three bases make one amino acid. Some changes do nothing, some swap one amino acid, and adding or removing a base shifts everything after it.',
  params:[{id:'at',label:'Which base (1 to 33)',min:1,max:33,step:1,start:5},{id:'what',label:'What you do',options:[{v:'change',label:'Change it'},{v:'add',label:'Add one'},{v:'remove',label:'Remove it'}],start:'change'},
    {id:'base',label:'The new base',options:[{v:'A',label:'A'},{v:'C',label:'C'},{v:'G',label:'G'},{v:'T',label:'T'}],start:'C'}],run,
  views:[{id:'gene',icon:'🧬',label:'Gene',draw:gene},{id:'rna',icon:'📄',label:'RNA copy',draw:rna},{id:'ribo',icon:'🔬',label:'Ribosome',draw:ribo}],
  graph:chain,graphAlt:'The protein before and after your change',
  chips(r){return[['Change',{same:'none',silent:'silent',short:'stops early','one-swap':'one swap',frameshift:'everything shifts'}[r.kind]],['Amino acids',String(r.prot.filter(a=>a!=='STOP').length)+' of '+OLD.filter(a=>a!=='STOP').length],['Wrong ones',String(r.wrong)]]},
  say(r,p){if(r.same)return'That is the base that is already there, so nothing has changed.';
    return{silent:'Nothing happened to the protein. Several code words mean the same amino acid, so some changes are silent.',
      short:'A stop word appeared early. The chain is let go there, and the rest of the protein is never made.',
      'one-swap':'One amino acid is different. Often the protein still works, but sometimes one swap is enough to change everything.',
      frameshift:'The bases are read in threes from the start, so adding or removing one shifts every group after it.',
      same:'Nothing changed.'}[r.kind]},
  guess:{q:'You change one single base in the middle of a gene. What happens to the protein?',choices:['It is always ruined','It may change in one place, or not at all','The cell dies'],answer:1,from:{at:6,what:'change',base:'C'},to:{at:6,base:'T'},view:'gene',why:'Three bases spell one amino acid, and several spellings mean the same one. So a single change can do nothing at all. It can also swap one amino acid, or add an early stop.'},
  goals:[{goal:'Change one base so that the protein stays exactly the same.',use:['at','base','what'],set:{at:5,what:'change',base:'C'},view:'gene',concept:'mutations',check:(r,p)=>p.what!=='change'?'wrong-action':r.same?'no-change':r.kind==='silent'?true:'protein-changed',
      hints:{'wrong-action':['Adding or removing shifts everything. Use "Change it".','Set what you do back to changing one base.'],'no-change':['That is the same base as before, so you have not changed anything yet.','Pick a different letter for the same spot.'],'protein-changed':['The protein changed. Try the third base of a group of three.','Bases 1 to 3 make the first amino acid, 4 to 6 the second. The third of a group often does not matter.']},win:'The third base of a code word often does not matter. Those changes are called silent.'},
    {goal:'Make the protein stop early, so fewer than 6 amino acids are made.',use:['at','base','what'],set:{at:5,what:'change',base:'C'},view:'ribo',concept:'translation',check:(r,p)=>r.prot.filter(a=>a!=='STOP').length<6&&r.prot.at(-1)==='STOP'?true:r.kind==='frameshift'?'close-but-shifted':'still-long',
      hints:{'still-long':['No stop word yet. Which three letters mean stop?','TAA, TAG and TGA all mean stop. Can you make one of those early in the gene?'],'close-but-shifted':['You shifted the frame, which can work, but try to make a stop word on purpose.','Look at a group of three near the start and change one letter to make TAA, TAG or TGA.']},win:'A stop word in the middle cuts the protein short. That is often worse than one swap.'},
    {goal:'Shift the frame: make every amino acid from the fourth one onwards wrong.',use:['at','what','base'],set:{at:5,what:'change',base:'C'},view:'gene',concept:'mutations',check:(r,p)=>p.what==='change'?'wrong-action':r.from>=4&&r.wrong>=2?true:r.from<4?'too-early':'too-late',
      hints:{'wrong-action':['Changing one base cannot shift the frame. What else can you do to the DNA?','Try adding a base, or removing one.'],'too-early':['The first wrong amino acid comes too early. Move your spot further along.','Keep the first three groups of three whole: work past base 9.'],'too-late':['Almost nothing changed after it. Move the spot earlier so more is left to shift.','Try somewhere around base 10 to 12.']},win:'Adding or removing one base shifts every group of three after it. This is called a frameshift.'}],
  real:{text:['Real: the code table is the standard genetic code, and the gene here is made up but written the usual way, starting with ATG and ending with a stop word.','For show: the speed of the pictures, the number of RNA makers and ribosomes, and the short length. A real human gene is thousands of bases long and has pieces cut out of the RNA first.'],
    sources:[['OpenStax Biology 2e: the genetic code','https://openstax.org/books/biology-2e/pages/15-1-the-genetic-code'],['NHGRI: genetic code','https://www.genome.gov/genetics-glossary/Genetic-Code'],['NCBI: the standard genetic code table','https://www.ncbi.nlm.nih.gov/Taxonomy/Utils/wprintgc.cgi']]}};
if(typeof module==='object')module.exports=S;else SIM.start(S);
})();
