/* Meu Controle — dados e cálculos */
const K='meuControle',KB='meuControleBk';
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const ymd=(y,m,d)=>{const x=new Date(y,m,d);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())};
const ymK=(y,m)=>{const x=new Date(y,m,1);return x.getFullYear()+'-'+pad(x.getMonth()+1)};
const pd=s=>{const a=String(s).split('-').map(Number);return{y:a[0],m:(a[1]||1)-1,d:a[2]||1}};
const addM=(ym,n)=>{const p=pd(ym);return ymK(p.y,p.m+n)};
const addD=(k,n)=>{const p=pd(k);return ymd(p.y,p.m,p.d+n)};
const daysIn=(y,m)=>new Date(y,m+1,0).getDate();
const dow=k=>new Date(k+'T12:00').getDay();
let NOW,TY,TM,TD,TODAY,CUR;
function setToday(){NOW=new Date();TY=NOW.getFullYear();TM=NOW.getMonth();TD=NOW.getDate();TODAY=ymd(TY,TM,TD);CUR=ymK(TY,TM)}setToday();
const dm=s=>s.slice(8,10)+'/'+s.slice(5,7);
const dmy=s=>s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4);
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const mesN=k=>MES[+k.slice(5,7)-1];
const mesC=k=>MS[+k.slice(5,7)-1];
const R=x=>(x<0?'-':'')+'R$ '+Math.abs(x||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const N=(x,d=0)=>(x||0).toLocaleString('pt-BR',{maximumFractionDigits:d});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>{s=String(s??'').trim().replace(/\s|R\$/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s)||0};
const r2=x=>Math.round(x*100)/100;
const cl=x=>x<0?'neg':'pos',sum=(a,f)=>a.reduce((s,x)=>s+(f?f(x):x),0),clamp=p=>Math.max(0,Math.min(100,isFinite(p)?p:0));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const n0=v=>+v||0;

/* valores com histórico: muda daqui pra frente sem mexer no passado */
const hv=(h,date)=>{let o=h[0];for(const x of h)if(x.desde<=date)o=x;return o};
function setHv(h,obj){const last=h[h.length-1];if(last&&last.desde>=TODAY)Object.assign(last,obj);else h.push(Object.assign({desde:TODAY},hv(h,TODAY),obj))}

const CATS=[['Casa e contas',[['Mercado',1],['Contas da casa',1],['Celular e internet',1],['Aluguel / ajuda em casa',1]]],['Filho',[['Pensão',1],['Futebol',1],['Escola e material',1],['Roupas e presentes',0]]],['Moto e carro',[['Manutenção',1],['Documentos e multas',1],['Seguro',1],['MEI',1],['Carro – uso pessoal',0]]],['Pessoal',[['Saúde e farmácia',1],['Comida na rua',0],['Lazer e saídas',0],['Roupas e cuidados',0],['Assinaturas e apps',0],['Compras',0]]],['Dívidas e cartão',[['Parcela de dívida',1],['Fatura do cartão',1],['Parceira',1]]],['Outros',[['Outros',0]]]];
const AUTO_CATS=['Parcela de dívida','Fatura do cartão','Parceira'];
const GANHOS=['Venda','Bico / frete por fora','Presente','Reembolso','Outros'];

function novo(){return{v:1,inicio:TODAY,wizDone:false,
 cfg:{plats:[{k:'s',n:'Shopee',on:1,hist:[{desde:'2000-01-01',v:2,vd:2}]},{k:'e',n:'Emili',on:1,hist:[{desde:'2000-01-01',v:2,vd:2}]},{k:'h',n:'Shein',on:0,hist:[{desde:'2000-01-01',v:1.4,vd:1.4}]}],
  parcH:[{desde:'2000-01-01',v:1.5}],transpH:[{desde:'2000-01-01',v:30}],dm:.1,dc:.2,solo:.8,meta:3000,extraPct:50,carroPct:70,cart0:0,cart0D:TODAY,pin:'',pinOn:false,resMeta1:0,resMeta2:0,cats:{}},
 veic:{moto:{n:'Moto',km:'',kmD:'',oleo:1000,ultOleo:''},carro:{n:'Carro',km:'',kmD:'',oleo:5000,ultOleo:''}},
 days:{},abast:[],manut:[],lanc:[],
 fixos:[{id:uid(),n:'Pensão',dia:10,cat:'Pensão',sep:1,hist:[{desde:'2000-01-01',v:500}]},{id:uid(),n:'Futebol do filho',dia:10,cat:'Futebol',sep:1,hist:[{desde:'2000-01-01',v:45}]}],
 fixPagos:{},cards:[],compras:[],fatPagas:{},divs:[],parcPag:[],cartMov:[],resMov:[],sep:{},recebs:{},metas:[],semMae:{},invest:{aportes:[],saldo:0,saldoD:''},av:{dism:{},meus:[]}}}

/* traz os dados dos dois apps antigos (mesmo endereço = mesmo armazenamento) */
let MIG=null;
const lerLS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function migrar(S,oE,oG){const info={dias:0,gastos:0};if(oE===undefined)oE=lerLS('ctrlEntregas');if(oG===undefined)oG=lerLS('gastos_v1');
 try{const o=oE;if(o&&o.days){
  Object.keys(o.days).forEach(k=>{const e=o.days[k],n={};['s','h','e'].forEach(p=>{[['pm_','_m'],['pc_','_c'],['dp_','_dp'],['dv_','_dv'],['man_','_man']].forEach(([a,b])=>{if(e[a+p]!==undefined&&e[a+p]!=='')n[p+b]=e[a+p]})});
   ['kmm','kmc','kmb','lm','lc','cm','cc','tx','ou','obs'].forEach(f=>{if(e[f]!==undefined&&e[f]!=='')n[f]=e[f]});if(Object.keys(n).length){S.days[k]=n;info.dias++}});
  const c=o.cfg||{};if(c.pv)S.cfg.plats.forEach(p=>{const v=c.pv[p.k];if(v)p.hist=[{desde:'2000-01-01',v:+v[0]||0,vd:+v[1]||0},{desde:TODAY,v:p.k=='h'?+v[0]||0:2,vd:p.k=='h'?+v[1]||0:2}]});
  ['dm','dc','solo','meta'].forEach(f=>{if(c[f]!==undefined)S.cfg[f]=+c[f]});
  (o.fixos||[]).forEach(r=>{const v=+r[1]||0;if(v>0)S.fixos.push({id:uid(),n:String(r[0]),dia:20,cat:/mei|das|inss/i.test(r[0])?'MEI':/seguro/i.test(r[0])?'Seguro':/celular|internet/i.test(r[0])?'Celular e internet':/ipva|licen/i.test(r[0])?'Documentos e multas':'Outros',sep:0,hist:[{desde:'2000-01-01',v:r[2]?r2(v/12):v}]})});}}catch(e){}
 try{const g=oG;if(g&&Array.isArray(g.items)){g.items.forEach(i=>{if(!i||!i.d||!(+i.v))return;
  if(i.t==='r')S.lanc.push({id:uid(),d:i.d,ds:i.ds||'Recebido',c:'Recebido (app antigo)',f:'Pix',v:+i.v,t:'r',old:1});
  else S.lanc.push({id:uid(),d:i.d,ds:i.ds||i.c||'Gasto',c:mapCat(i.c),f:i.f==='Cartão'?'Cartão (app antigo)':(i.f||'Pix'),v:+i.v,t:'g',old:1});info.gastos++})}}catch(e){}
 return info}
function mapCat(c){return({'Mercado':'Mercado','Comida na rua':'Comida na rua','Combustível':'Outros','Lazer e presentes':'Lazer e saídas','Assinaturas e apps':'Assinaturas e apps','Transferências':'Outros','Contas fixas':'Contas da casa','Compras':'Compras','Outros':'Outros','Parcelado':'Compras'})[c]||'Outros'}

let S;
function load(){try{const x=localStorage.getItem(K);if(x){S=Object.assign(novo(),JSON.parse(x));return}}catch(e){}
 S=novo();MIG=migrar(S);save(true)}
let saveSt='✔ no aparelho';
function save(silent){try{localStorage.setItem(K,JSON.stringify(S));saveSt='✔ no aparelho'}catch(e){saveSt='⚠ não consegui salvar'}}
const bkDate=()=>{try{return localStorage.getItem(KB)}catch(e){return null}};
const bkDias=()=>{const b=bkDate();if(!b)return 999;return Math.floor((new Date(TODAY+'T12:00')-new Date(b+'T12:00'))/864e5)};
const temDados=()=>Object.keys(S.days).length+S.lanc.length+S.divs.length+S.compras.length>0;

/* ---------- configurações com histórico ---------- */
const platsOn=()=>S.cfg.plats.filter(p=>p.on);
const valP=(p,k)=>{const h=hv(p.hist,k);return dow(k)==0?h.vd:h.v};
const parcV=k=>hv(S.cfg.parcH,k).v;
const transpV=k=>hv(S.cfg.transpH,k).v;
const fixV=(f,ym)=>hv(f.hist,ym+'-31').v;
const catEss=c=>{if(S.cfg.cats[c]!==undefined)return S.cfg.cats[c];for(const g of CATS)for(const x of g[1])if(x[0]==c)return x[1];return 0};

/* ---------- entregas ---------- */
function calc(k){const e=S.days[k]||{},o={pac:0,g:0,rep:0,dv:0,dp:0,gm:0,gc:0,pm:0,pc:0,P:{}};
 S.cfg.plats.forEach(p=>{const m=n0(e[p.k+'_m']),c=n0(e[p.k+'_c']),dp=n0(e[p.k+'_dp']),dv=n0(e[p.k+'_dv']),r=n0(e[p.k+'_r']),mn=e[p.k+'_man'];
  const v=(mn!==undefined&&mn!=='')?+mn:valP(p,k),pp=m+c+dp+r,g=pp*v;
  o.pac+=pp;o.g+=g;o.rep+=r;o.dv+=dv;o.dp+=dp;o.gm+=m*v;o.gc+=c*v;o.pm+=m;o.pc+=c;o.P[p.k]={pp,dv,dp,r,g}});
 o.kmm=n0(e.kmm);o.kmc=n0(e.kmc);o.kmb=n0(e.kmb);o.lm=n0(e.lm);o.lc=n0(e.lc);o.cm=n0(e.cm);o.cc=n0(e.cc);o.tx=n0(e.tx);o.ou=n0(e.ou);
 o.parc=o.rep*parcV(k);o.desg=o.kmm*S.cfg.dm+o.kmc*S.cfg.dc;o.gasto=o.cm+o.cc+o.tx+o.ou+o.parc;o.l=o.g-o.gasto-o.desg;o.folga=!!e.folga;return o}
const wk=k=>addD(k,-((dow(k)+6)%7));
const inM=ym=>k=>k.slice(0,7)==ym;
const inQ=(ym,q)=>k=>k.slice(0,7)==ym&&(q==1?+k.slice(8)<=15:+k.slice(8)>15);
const inR=(a,b)=>k=>k>=a&&k<=b;
function agg(f){const A={dias:0,pac:0,g:0,rep:0,parc:0,cm:0,cc:0,tx:0,ou:0,desg:0,kmm:0,kmc:0,kmb:0,lm:0,lc:0,l:0,dv:0,dp:0,gm:0,gc:0,pm:0,pc:0,kmL:0,kcL:0,wks:{},P:{}};
 S.cfg.plats.forEach(p=>A.P[p.k]={pp:0,dv:0,dp:0,r:0,g:0});
 Object.keys(S.days).filter(f).forEach(k=>{const c=calc(k);['pac','g','rep','parc','cm','cc','tx','ou','desg','kmm','kmc','kmb','lm','lc','l','dv','dp','gm','gc','pm','pc'].forEach(x=>A[x]+=c[x]);
  if(c.pac)A.dias++;if(c.lm)A.kmL+=c.kmm;if(c.lc)A.kcL+=c.kmc;if(c.rep){const w=wk(k);A.wks[w]=(A.wks[w]||0)+c.rep}
  S.cfg.plats.forEach(p=>{for(const x in c.P[p.k])A.P[p.k][x]+=c.P[p.k][x]})});
 A.transp=sum(Object.keys(A.wks),w=>transpV(w));
 A.carro=sum(S.abast.filter(a=>f(a.d)),a=>a.v*divCarro(a).t);A.carroP=sum(S.abast.filter(a=>f(a.d)),a=>a.v*divCarro(a).p);A.abT=sum(S.abast.filter(a=>f(a.d)),a=>a.v);
 A.l-=A.transp+A.carro;A.lmoto=A.gm-A.cm-A.kmm*S.cfg.dm;A.lcarro=A.gc-A.cc-A.carro-A.kmc*S.cfg.dc;return A}
function divCarro(a){const ab=S.abast.slice().sort((x,y)=>x.d.localeCompare(y.d)||x.km-y.km),i=ab.indexOf(a),prev=ab[i-1];
 if(prev&&a.km&&prev.km&&a.km>prev.km){const tot=a.km-prev.km,ent=sum(Object.keys(S.days).filter(k=>k>prev.d&&k<=a.d),k=>n0(S.days[k].kmc)),t=Math.min(1,ent/tot);return{t,p:1-t,tot,ent,ok:1}}
 const pr=prev?divCarro(prev):null,t=pr&&pr.ok?pr.t:S.cfg.carroPct/100;return{t,p:1-t,tot:0,ent:0,ok:0}}

/* ---------- recebimentos (1ª quinzena → dia 25 do mês seguinte; 2ª → dia 10 de dois meses depois) ---------- */
const recKey=(ym,q)=>ym+'-'+q;
function payInfo(k){const p=pd(k);if(p.d==25){const ym=ymK(p.y,p.m-1);return{ym,q:1,lb:'1ª quinzena de '+mesN(ym)}}const ym=ymK(p.y,p.m-2);return{ym,q:2,lb:'2ª quinzena de '+mesN(ym)}}
const payDate=(ym,q)=>{const p=pd(ym);return q==1?ymd(p.y,p.m+1,25):ymd(p.y,p.m+2,10)};
const recEst=(ym,q)=>agg(inQ(ym,q)).g;
function recv(ym,q){const c=S.recebs[recKey(ym,q)];return c?c.v:recEst(ym,q)}
const recConf=(ym,q)=>{const c=S.recebs[recKey(ym,q)];return !!c&&!c.est};
const recInf=(ym,q)=>{const c=S.recebs[recKey(ym,q)];return !!c&&!!c.est};
function paydays(n,from){const o=[];let p=pd(from||TODAY),y=p.y,m=p.m;while(o.length<n){[10,25].forEach(d=>{const k=ymd(y,m,d);if(k>=(from||TODAY)&&o.length<n)o.push(k)});m++}return o}
function paydaysIn(ym){return[10,25].map(d=>ym+'-'+pad(d))}
/* o que caiu na conta no mês: só pagamentos a partir do início do app (antes disso valem os lançamentos do app antigo) */
function recebidoMes(ym){return sum(paydaysIn(ym).filter(k=>k<=TODAY&&k>=S.inicio),k=>{const pi=payInfo(k);return recv(pi.ym,pi.q)})}

/* ---------- parceira (dia 10 paga a 2ª quinzena do mês anterior; dia 25 paga a 1ª do mês atual) ---------- */
function parcPer(k){const p=pd(k);if(p.d==25){const ym=ymK(p.y,p.m);return{ym,q:1,lb:'1 a 15/'+pad(p.m+1)}}const ym=ymK(p.y,p.m-1);return{ym,q:2,lb:'16 ao fim de '+mesC(ym)}}
const parcDevido=(ym,q)=>sum(Object.keys(S.days).filter(inQ(ym,q)),k=>calc(k).parc);
const parcRep=(ym,q)=>agg(inQ(ym,q)).rep;
const parcPago=(ym,q)=>sum(S.parcPag.filter(x=>x.ref==recKey(ym,q)),x=>x.v);
function parcAdiantado(){return sum(S.parcPag,x=>{const [y,m,q]=x.ref.split('-');return payDate(y+'-'+m,+q)>TODAY?x.v:0})}
function parcProximo(){const k=paydays(1)[0];const pp=parcPer(k);return{k,...pp,dev:parcDevido(pp.ym,pp.q),pago:parcPago(pp.ym,pp.q),rep:parcRep(pp.ym,pp.q)}}

/* ---------- cartões ---------- */
function dueYM(card,d){const x=pd(d);const add=card.venc>card.fecha?(x.d<=card.fecha?0:1):(x.d<=card.fecha?1:2);return ymK(x.y,x.m+add)}
function parcelas(cp){const card=S.cards.find(c=>c.id==cp.card);if(!card)return[];const c0=Math.round(cp.v*100),b=Math.floor(c0/cp.n),y0=dueYM(card,cp.d),o=[];
 for(let i=0;i<cp.n;i++)o.push({ym:addM(y0,i),v:(i==cp.n-1?c0-b*(cp.n-1):b)/100,i:i+1});return o}
function fatura(cid,ym){const it=[];S.compras.filter(c=>c.card==cid).forEach(c=>parcelas(c).forEach(p=>{if(p.ym==ym){const of=c.of||0,nt=c.n+of;it.push({id:c.id,ds:c.ds+(nt>1?' '+(p.i+of)+'/'+nt:''),v:p.v,d:c.d,cat:c.cat})}}));return{it,tot:r2(sum(it,x=>x.v))}}
/* fatura que ainda recebe compras hoje */
const fatAberta=card=>dueYM(card,TODAY);
/* próxima fatura a pagar (a mais antiga não paga até a aberta) */
function fatPagar(card){for(let i=-3;i<=0;i++){const ym=addM(fatAberta(card),i);if(fatura(card.id,ym).tot>0&&!S.fatPagas[card.id+'|'+ym]&&ymd(+ym.slice(0,4),+ym.slice(5)-1,card.venc)>=addD(TODAY,-40))return ym}return fatAberta(card)}
const fatFechada=(card,ym)=>{const p=pd(ym),fd=card.venc>card.fecha?ymd(p.y,p.m,card.fecha):ymd(p.y,p.m-1,card.fecha);return TODAY>fd};

/* ---------- dívidas ---------- */
const pago=d=>sum(d.pagos,p=>p.v);
const juros=d=>sum(Object.values(d.jurs||{}));
const totD=d=>d.tipo=='acordo'?d.val:d.orig+juros(d);
const falta=d=>Math.max(0,r2(totD(d)-pago(d)));
const devo=()=>S.divs.filter(d=>d.tipo!='medeve');
const negs=()=>S.divs.filter(d=>d.neg&&(d.tipo=='avulsa'||d.tipo=='acordo'));
const resolvida=d=>falta(d)==0||(d.tipo=='acordo'&&d.pagos.length>0);
function foco(){return S.divs.filter(d=>d.neg&&d.tipo=='avulsa'&&falta(d)>0).sort((a,b)=>falta(a)-falta(b))[0]}
function proxParc(d){if(d.tipo!='acordo'||d.pagos.length>=d.tot||falta(d)==0)return null;const ym=addM(d.inicio,d.pagos.length),p=pd(ym);return ymd(p.y,p.m,Math.min(d.dia,daysIn(p.y,p.m)))}
function aplicarJuros(){S.divs.forEach(d=>{if(!(d.jur>0)||d.tipo=='acordo')return;d.jurs=d.jurs||{};let m=addM(d.jurDesde||(d.criado||TODAY).slice(0,7),1);
 while(m<=CUR){if(d.jurs[m]===undefined){const base=d.orig+sum(Object.keys(d.jurs).filter(x=>x<m),x=>d.jurs[x])-sum(d.pagos.filter(p=>p.d<m+'-01'),p=>p.v);d.jurs[m]=base>0?r2(base*d.jur/100):0}m=addM(m,1)}})}

/* ---------- finanças (visão do caixa) ---------- */
const lancM=ym=>S.lanc.filter(l=>l.d.slice(0,7)==ym);
const extrasM=ym=>sum(lancM(ym).filter(l=>l.t=='r'),l=>l.v);
const gastosM=ym=>sum(lancM(ym).filter(l=>l.t=='g'),l=>l.v);
/* antes do mês em que o app começou não há recebimentos registrados: não descontar fixas nem custos do trabalho */
const antesInicio=ym=>ym<S.inicio.slice(0,7);
const fixosM=ym=>antesInicio(ym)?0:sum(S.fixos,f=>fixV(f,ym));
function trabalhoM(ym){if(antesInicio(ym))return 0;const A=agg(inM(ym));return A.cm+A.cc+A.tx+A.ou+A.transp+A.abT}
function saiuM(ym){return gastosM(ym)+fixosM(ym)+trabalhoM(ym)}
const entrouM=ym=>recebidoMes(ym)+extrasM(ym);
const sobraM=ym=>entrouM(ym)-saiuM(ym);
const guardadoM=ym=>sum(S.resMov.filter(x=>x.d.slice(0,7)==ym),x=>x.v);
const reserva=()=>r2(sum(S.resMov,x=>x.v));
function carteira(){return r2(S.cfg.cart0+sum(S.cartMov,m=>m.v)+sum(S.lanc.filter(l=>l.f=='Dinheiro'&&l.d>=S.cfg.cart0D),l=>l.t=='r'?l.v:-l.v))}
function porCategoria(ym){const o={};lancM(ym).filter(l=>l.t=='g'&&!AUTO_CATS.includes(l.c)).forEach(l=>o[l.c]=(o[l.c]||0)+l.v);
 S.cards.forEach(c=>fatura(c.id,ym).it.forEach(x=>o[x.cat||'Compras']=(o[x.cat||'Compras']||0)+x.v));
 const A=agg(inM(ym));if(A.carroP)o['Carro – uso pessoal']=(o['Carro – uso pessoal']||0)+A.carroP;return o}
const contasMes=()=>fixosM(CUR)+sum(S.divs.filter(d=>d.tipo=='acordo'&&falta(d)>0),d=>d.p);
const contasQ=()=>contasMes()/2;
const sepTot=()=>sum(S.fixos.filter(f=>f.sep),f=>fixV(f,CUR));
const sepOf=ym=>S.sep[ym]||{p:0,f:0};

/* ---------- plano da quinzena ---------- */
const inWin=(k,dia)=>+k.slice(8)==10?(dia>=10&&dia<25):(dia>=25||dia<10);
const winYM=(k,dia)=>{const p=pd(k);return +k.slice(8)==25&&dia<10?ymK(p.y,p.m+1):ymK(p.y,p.m)};
function plano(k){const pi=payInfo(k),entra=recv(pi.ym,pi.q),conf=recConf(pi.ym,pi.q),it=[],p=pd(k),is10=p.d==10,prevSep=sepOf(ymK(p.y,p.m-1));
 let sepP=is10?prevSep.p:0;
 S.fixos.slice().sort((a,b)=>(b.cat=='Pensão')-(a.cat=='Pensão')).forEach(f=>{if(!inWin(k,f.dia))return;const ym=winYM(k,f.dia),v0=fixV(f,ym),pg=S.fixPagos[f.id+'|'+ym];let v=v0,nt='';
  if(is10&&f.sep&&sepP>0){const sh=Math.min(v,sepP);sepP-=sh;v-=sh;nt=' (já separado '+R(sh)+')'}
  it.push({n:f.n+nt,v:pg?0:v,pago:!!pg,pr:f.cat=='Pensão'?0:catEss(f.cat)?2:4,tipo:'fx',id:f.id,ym})});
 S.cards.forEach(c=>{if(!inWin(k,c.venc))return;const ym=winYM(k,c.venc);let v=fatura(c.id,ym).tot,nt='';const pg=S.fatPagas[c.id+'|'+ym];
  if(is10&&c.venc==10&&prevSep.f>0&&!pg){const sh=Math.min(v,prevSep.f);v-=sh;if(sh)nt=' (já separado '+R(sh)+')'}
  if(v>0||pg)it.push({n:'Fatura '+c.n+(fatFechada(c,ym)?'':' (prevista)')+nt,v:pg?0:v,pago:!!pg,pr:3,tipo:'ft',id:c.id,ym})});
 S.divs.filter(d=>d.tipo=='acordo').forEach(d=>{for(let i=0;i<d.tot;i++){const ym=addM(d.inicio,i);if(ym!==winYM(k,d.dia)||!inWin(k,d.dia))continue;it.push({n:'Acordo '+d.n+' '+(i+1)+'/'+d.tot,v:i<d.pagos.length?0:d.p,pago:i<d.pagos.length,pr:1,tipo:'dv',id:d.id})}});
 const pp=parcPer(k),dev=parcDevido(pp.ym,pp.q),pgP=parcPago(pp.ym,pp.q);if(dev>0)it.push({n:'Parceira ('+pp.lb+', '+N(parcRep(pp.ym,pp.q))+' pac.)',v:Math.max(0,dev-pgP),pago:pgP>=dev,pr:1,tipo:'pc'});
 it.push({n:'Transporte cidade vizinha (2 semanas, estimado)',v:transpV(k)*2,pr:2,tipo:'tr'});
 it.sort((a,b)=>a.pr-b.pr);const sai=sum(it,x=>x.v),sp=is10?{p:0,f:0}:sepOf(ymK(p.y,p.m));
 return{k,pi,entra,conf,it,sai,sep:sp,sobra:r2(entra-sai-(is10?0:sp.p+sp.f))}}
function fatPrevista10(k25){const p=pd(k25),ym=ymK(p.y,p.m+1);return sum(S.cards.filter(c=>c.venc==10),c=>fatura(c.id,ym).tot)}

/* ---------- veículos ---------- */
function kmMoto(){const v=S.veic.moto;if(!v.km)return null;return +v.km+sum(Object.keys(S.days).filter(k=>k>v.kmD),k=>n0(S.days[k].kmm))}
function kmCarro(){const v=S.veic.carro,ab=S.abast.filter(a=>a.km).sort((a,b)=>b.d.localeCompare(a.d))[0];let k=v.km?+v.km:null;if(ab&&(!v.kmD||ab.d>=v.kmD))k=Math.max(k||0,ab.km);return k}
function oleoFalta(t){const v=S.veic[t],km=t=='moto'?kmMoto():kmCarro();if(km==null||v.ultOleo==='')return null;return +v.ultOleo+ +v.oleo-km}

/* ---------- metas ---------- */
function resMetas(){const cq=contasQ();return{m1:S.cfg.resMeta1||r2(cq),m2:S.cfg.resMeta2||r2(cq*6)}}
function escada(){const st=sepTot(),last25=ymK(TY,TM-(TD>=25?0:1)),sp=sepOf(last25).p,nl=negs(),rv=reserva(),M=resMetas();
 const E=[{t:'Pensão garantida no dia 25',p:st?sp/st*100:100,tx:`${R(sp)} de ${R(st)} separados no dia 25/${last25.slice(5)}`},
 {t:'Reserva, 1ª etapa',p:M.m1?rv/M.m1*100:0,tx:`${R(rv)} de ${R(M.m1)} (1 quinzena de contas). Ao completar, libera o salário fixo`},
 {t:'Nome limpo',p:nl.length?nl.filter(resolvida).length/nl.length*100:100,tx:nl.length?`${nl.filter(resolvida).length} de ${nl.length} dívidas negativadas resolvidas`:'Nenhuma dívida negativada cadastrada'},
 {t:'Reserva completa',p:M.m2?rv/M.m2*100:0,tx:`${R(rv)} de ${R(M.m2)} (3 meses de contas)`},
 {t:'Investimentos',p:S.invest.aportes.length?100:0,tx:'Comece a investir o que sobra todo mês'}];
 let c=E.findIndex(e=>e.p<100);if(c<0)c=4;return{E,c}}

/* ---------- meta do dia ---------- */
function metaDia(){const A=agg(k=>k.slice(0,7)==CUR&&k<TODAY);let rest=0;for(let d=TD;d<=daysIn(TY,TM);d++)if(new Date(TY,TM,d).getDay()!=0)rest++;
 const falta=S.cfg.meta-A.l,porDia=rest?falta/rest:0,lp=A.pac?A.l/A.pac:1;return{falta,porDia,pac:lp>0?porDia/lp:0,rest}}

/* ---------- avisos ---------- */
const dd=(dia,ym)=>{const p=pd(ym||CUR),k=ymd(p.y,p.m,Math.min(dia,daysIn(p.y,p.m)));return Math.round((new Date(k+'T12:00')-new Date(TODAY+'T12:00'))/864e5)};
const quando=n=>n==0?'hoje':n==1?'amanhã':n<0?'há '+(-n)+' dias (atrasado)':'em '+n+' dias';
function gcal(t,k,rep){const d=k.replace(/-/g,'');return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(t)+'&dates='+d+'T090000/'+d+'T093000&ctz=America/Sao_Paulo'+(rep?'&recur='+encodeURIComponent('RRULE:FREQ='+rep):'')+'&details='+encodeURIComponent('Lembrete do Meu Controle')}
function avisos(){const a=[],D=S.av.dism;
 const b=bkDias();if(temDados()&&b>=7)a.push({id:'bk'+TODAY,c:'r',t:b>900?'Você ainda não fez nenhum backup. Se o celular quebrar, perde tudo.':`Faz ${b} dias que você não faz backup. Se o celular quebrar, perde tudo.`,act:[['bk','Fazer backup']]});
 const ont=addD(TODAY,-1);if(dow(ont)!=0&&Object.keys(S.days).length&&!calc(ont).pac&&!calc(ont).folga)a.push({id:'ont'+ont,t:'Ontem não teve lançamento de entregas. Esqueceu de anotar?',act:[['lancOnt','Lançar ontem'],['folga','Não trabalhei']]});
 paydays(2,addD(TODAY,-20)).concat(paydays(2)).filter((k,i,ar)=>ar.indexOf(k)==i).forEach(k=>{const pi=payInfo(k),n=Math.round((new Date(k+'T12:00')-new Date(TODAY+'T12:00'))/864e5);
  if(k>=S.inicio&&n<=2&&n>=-20&&!recConf(pi.ym,pi.q))a.push({id:'rc'+k,t:`${n<=0?(n==0?'Hoje':'Dia '+dm(k)):'Dia '+dm(k)} ${n<=0?'caiu':'cai'} a ${pi.lb}: ${R(recv(pi.ym,pi.q))} (estimado). Confirme quanto caiu.`,act:[['conf:'+k,'Confirmar valor']],cal:[`Recebimento ${pi.lb}`,k]})});
 paydays(2).forEach(k=>{const P=plano(k),n=Math.round((new Date(k+'T12:00')-new Date(TODAY+'T12:00'))/864e5);if(P.sobra<0&&n<=10)a.push({id:'pl'+k+Math.round(P.sobra),c:'r',t:`O pagamento de ${dm(k)} vai faltar ${R(-P.sobra)}. Veja o Plano da quinzena.`,go:'i'})});
 S.fixos.forEach(f=>{const n=dd(f.dia);[CUR,addM(CUR,1)].forEach(ym=>{const nn=dd(f.dia,ym);if(nn>3||nn<-10||S.fixPagos[f.id+'|'+ym])return;a.push({id:'fx'+f.id+ym,c:nn<0?'r':'',t:`${f.n}: ${R(fixV(f,ym))} vence ${quando(nn)} (dia ${f.dia}).`,act:[['fxp:'+f.id+'|'+ym,'Paguei']],cal:[`Pagar ${f.n} - ${R(fixV(f,ym))}`,ymd(+ym.slice(0,4),+ym.slice(5)-1,Math.min(f.dia,28)),'MONTHLY']})})});
 S.cards.forEach(c=>{const ym=fatPagar(c),t=fatura(c.id,ym).tot,p=pd(ym),n=Math.round((new Date(ymd(p.y,p.m,c.venc)+'T12:00')-new Date(TODAY+'T12:00'))/864e5);if(t>0&&n<=3&&!S.fatPagas[c.id+'|'+ym])a.push({id:'ft'+c.id+ym,c:n<0?'r':'',t:`Fatura ${c.n}: ${R(t)} vence ${quando(n)} (dia ${c.venc}).`,act:[['go:f:cart','Ver fatura']],cal:[`Pagar fatura ${c.n}`,ymd(p.y,p.m,c.venc),'MONTHLY']})});
 S.divs.forEach(d=>{const k=proxParc(d);if(!k)return;const n=Math.round((new Date(k+'T12:00')-new Date(TODAY+'T12:00'))/864e5);if(n<=5)a.push({id:'dv'+d.id+k,c:n<0?'r':'',t:`Parcela do acordo ${d.n}: ${R(d.p)} vence ${quando(n)} (${dm(k)}).`,act:[['go:d','Abrir']],cal:[`Pagar acordo ${d.n} - ${R(d.p)}`,k,'MONTHLY']})});
 const pp=parcProximo(),np=Math.round((new Date(pp.k+'T12:00')-new Date(TODAY+'T12:00'))/864e5);if(pp.dev-pp.pago>0&&np<=3)a.push({id:'pc'+pp.k,t:`${np==0?'Hoje':'Dia '+dm(pp.k)}: pagar a parceira ${R(pp.dev-pp.pago)} (${pp.lb}, ${N(pp.rep)} pacotes).`,act:[['go:e:parc','Abrir']],cal:['Pagar a parceira',pp.k]});
 ['moto','carro'].forEach(t=>{const f=oleoFalta(t);if(f!=null&&f<=200)a.push({id:'ol'+t+S.veic[t].ultOleo,c:f<0?'r':'',t:`Troca de óleo do ${S.veic[t].n.toLowerCase()} ${f<0?'passou '+N(-f)+' km':'em '+N(f)+' km'}.`,act:[['oleo:'+t,'Troquei o óleo']]})});
 const md=metaDia();if(Object.keys(S.days).length&&md.falta>0&&md.rest>0)a.push({id:'mt'+TODAY,t:`Para bater a meta de ${R(S.cfg.meta)} você precisa de ${R(md.porDia)} de lucro por dia (≈ ${N(md.pac)} pacotes).`,go:'e'});
 S.av.meus.forEach(m=>{const k=proxMeu(m);if(k&&k<=TODAY)a.push({id:'mu'+m.id+k,t:m.t,act:[['meuOk:'+m.id,'Feito']],cal:[m.t,k,m.rep=='Todo mês'?'MONTHLY':m.rep=='Toda semana'?'WEEKLY':''],del:m.id})});
 return a.filter(x=>!D[x.id])}
function proxMeu(m){let k=m.d;if(m.rep=='Uma vez')return m.feito?null:k;while(m.feito&&k<=m.feito)k=m.rep=='Toda semana'?addD(k,7):(()=>{const p=pd(k);return ymd(p.y,p.m+1,Math.min(pd(m.d).d,daysIn(p.y,p.m+1)))})();return k}
