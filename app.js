/* Meu Controle — folhas, botões e inicialização */
let sheetK='',qtipo='g',qforma='Pix',calMon=CUR,calSel=TODAY,rmon=CUR,wiz=0,pinV='',pinLock=false;
const V={i:vI,e:vE,f:vF,d:vD,m:vM};
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3000)}
const val=id=>{const e=$(id);return e?e.value:''};
function render(keep){const sc=$('scr').scrollTop;$('app').style.setProperty('--ac',COR[tab]);document.querySelector('meta[name=theme-color]').content=COR[tab];
 $('scr').innerHTML=V[tab]();$('nav').innerHTML=TABS.map(([k,n,s])=>`<button data-t="${k}" class="${k==tab?'on':''}"><svg viewBox="0 0 24 24">${s}</svg>${n}</button>`).join('');
 $('tt').textContent=TABS.find(t=>t[0]==tab)[1];badge();if(keep)$('scr').scrollTop=sc}
function badge(){const n=avisos().length;$('bc').textContent=n;$('bc').hidden=!n}
function commit(msg,keep=true){aplicarJuros();save();render(keep);if(sheetK)reSheet();if(msg)toast(msg)}
function openSheet(t,c,html,k){$('sht').textContent=t;$('shh').style.background=c;$('shb').innerHTML=html;$('sheet').hidden=false;$('shb').scrollTop=0;sheetK=k||t;$('shx').hidden=pinLock}
function closeSheet(){if(pinLock)return;$('sheet').hidden=true;sheetK='';render(true)}
function reSheet(){const m={av:sAv,add:sAdd,cal:sCal,cfg:sCfg,wiz:sWiz,pin:sPin,rel:sRel};if(m[sheetK]){const st=$('shb').scrollTop;$('shb').innerHTML=m[sheetK]();$('shb').scrollTop=st}}
const addLanc=o=>{o.id=o.id||uid();S.lanc.push(o);return o};
const delAuto=tag=>{S.lanc=S.lanc.filter(l=>l.auto!==tag)};

/* ---------- avisos ---------- */
function sAv(){const a=avisos();return (a.length?a.map(x=>`<div class="alert ${x.c||''}">${esc(x.t)}<div class="acts">${(x.act||[]).map(([k,l])=>`<button class="b sm" data-a="${k}">${l}</button>`).join('')}${x.go?`<button class="b sm s" data-a="go:${x.go}">Abrir</button>`:''}${x.cal?`<a class="b sm s" href="${gcal(x.cal[0],x.cal[1],x.cal[2])}" target="_blank" rel="noopener">Lembrar no celular</a>`:''}<button class="b sm s" data-dis="${x.id}">Ok</button>${x.del?`<button class="b sm s" data-delav="${x.del}">Apagar</button>`:''}</div></div>`).join(''):'<div class="card lbl">Nenhum aviso agora. Tudo em dia ✅</div>')
 +`<div class="card"><h3>Criar aviso</h3><label>O que lembrar<input id="at" placeholder="Ex.: Pagar a Farmácia"></label><div class="g2"><label>Data<input id="ad" type="date" value="${TODAY}"></label><label>Repetir<select id="ar"><option>Uma vez</option><option>Toda semana</option><option>Todo mês</option></select></label></div><button class="b" data-a="novoAv">Criar aviso</button><div class="lbl" style="margin-top:6px">O app não toca com ele fechado. "Lembrar no celular" cria o lembrete no Google Agenda, que toca mesmo com o app fechado.</div></div>
 ${S.av.meus.length?`<div class="card"><h3>Meus avisos</h3>${S.av.meus.map(m=>`<div class="row"><span>${esc(m.t)}<br><span class="lbl">${dmy(proxMeu(m)||m.d)} · ${m.rep}</span></span><button class="x" data-delav="${m.id}" aria-label="Apagar">✕</button></div>`).join('')}</div>`:''}`}

/* ---------- lançar rápido ---------- */
function sAdd(){return `${seg([['g','Gasto'],['r','Ganho extra']],qtipo,'qt')}
 <div class="card"><label>Valor<input id="qv" inputmode="decimal" placeholder="0,00" style="font-size:26px;font-weight:700"></label><div class="g2"><label>${qtipo=='g'?'Categoria':'O que foi'}<select id="qc">${catOpts(qtipo=='g')}</select></label><label>${qtipo=='g'?'Pagou com':'Entrou em'}<select id="qf">${(qtipo=='g'?['Pix','Dinheiro','Débito',...S.cards.map(c=>'Cartão: '+c.n)]:['Pix','Dinheiro']).map(f=>`<option ${f==qforma?'selected':''}>${esc(f)}</option>`).join('')}</select></label></div>
 <div id="qparc" ${qforma.startsWith('Cartão')?'':'hidden'}><label>Parcelas<select id="qn">${Array.from({length:24},(_,i)=>`<option value="${i+1}">${i?i+1+'x':'À vista'}</option>`).join('')}</select></label></div>
 <div class="g2"><label>Data<input id="qd2" type="date" value="${TODAY}"></label><label>Descrição (opcional)<input id="qd"></label></div><button class="b" data-a="qsave">Salvar</button></div><div class="lbl">Dinheiro sai da carteira sozinho. Cartão vai para a fatura certa.</div>`}

/* ---------- calendário ---------- */
function calItems(k){const p=pd(k),ym=k.slice(0,7),o=[];
 if(p.d==10||p.d==25){const pi=payInfo(k);if(k>=S.inicio||k>TODAY)o.push(['in','Cai '+pi.lb,recv(pi.ym,pi.q)]);const pp=parcPer(k),dv=parcDevido(pp.ym,pp.q);if(dv)o.push(['out','Parceira ('+pp.lb+')',dv])}
 S.fixos.filter(f=>Math.min(f.dia,daysIn(p.y,p.m))==p.d).forEach(f=>o.push(['out',f.n+(S.fixPagos[f.id+'|'+ym]?' ✓':''),fixV(f,ym)]));
 S.cards.filter(c=>Math.min(c.venc,daysIn(p.y,p.m))==p.d).forEach(c=>{const t=fatura(c.id,ym).tot;if(t)o.push(['out','Fatura '+c.n+(S.fatPagas[c.id+'|'+ym]?' ✓':''),t])});
 S.divs.filter(d=>d.tipo=='acordo').forEach(d=>{for(let i=0;i<d.tot;i++){const pk=addM(d.inicio,i);if(pk==ym&&Math.min(d.dia,daysIn(p.y,p.m))==p.d)o.push(['out','Acordo '+d.n+' '+(i+1)+'/'+d.tot+(i<d.pagos.length?' ✓':''),d.p])}});
 S.lanc.filter(l=>l.d==k&&!l.auto).forEach(l=>o.push([l.t=='r'?'in':'out',l.ds,l.v]));return o}
function sCal(){const p=pd(calMon),f=new Date(p.y,p.m,1).getDay(),n=daysIn(p.y,p.m);let g='';['D','S','T','Q','Q','S','S'].forEach(x=>g+=`<div class="lbl">${x}</div>`);for(let i=0;i<f;i++)g+='<div></div>';
 for(let d=1;d<=n;d++){const k=ymd(p.y,p.m,d),it=calItems(k),ti=sum(it.filter(x=>x[0]=='in'),x=>x[2]),to=sum(it.filter(x=>x[0]=='out'),x=>x[2]);g+=`<button data-cd="${k}" class="${k==TODAY?'t':''} ${k==calSel?'sel':''}"><b>${d}</b>${ti?`<span class="in">+${N(ti)}</span>`:''}${to?`<span class="out">-${N(to)}</span>`:''}</button>`}
 const it=calItems(calSel);return `<div class="day" style="margin-top:8px"><button class="b s" data-cm="-1" aria-label="Mês anterior">‹</button><b style="flex:1;text-align:center;text-transform:capitalize">${mesN(calMon)} ${p.y}</b><button class="b s" data-cm="1" aria-label="Próximo mês">›</button></div><div class="card"><div class="cal">${g}</div></div><div class="card"><h3>${dmy(calSel)}</h3>${it.length?it.map(x=>rw(esc(x[1]),(x[0]=='in'?'+':'-')+R(x[2]),x[0]=='in'?'pos':'neg')).join(''):'<div class="lbl">Nada neste dia.</div>'}</div>`}

/* ---------- relatório do mês ---------- */
function ajustes(ym){const A=agg(inM(ym)),aj=[],pc=porCategoria(ym),ne=Object.entries(pc).filter(x=>!catEss(x[0])).sort((a,b)=>b[1]-a[1]),prev=porCategoria(addM(ym,-1));
 if(ym==CUR)paydays(2).forEach(k=>{const P=plano(k);if(P.sobra<0)aj.push(`O pagamento de ${dm(k)} vai faltar ${R(-P.sobra)}. Segure os gastos não essenciais até lá, separe mais no dia 25 ou use a reserva.`)});
 if(ne[0])aj.push(`${ne[0][0]} foi o maior gasto que dava para cortar: ${R(ne[0][1])}${prev[ne[0][0]]?` (mês passado: ${R(prev[ne[0][0]])})`:''}. Cortando metade, sobram ${R(ne[0][1]/2)} para a reserva.`);
 const sob=sobraM(ym);if(sob<0)aj.push(`O mês fechou no vermelho em ${R(-sob)}. Veja os gastos não essenciais e o que dá para adiar.`);else if(sob>0&&guardadoM(ym)<sob/2)aj.push(`Sobraram ${R(sob)} e você guardou ${R(guardadoM(ym))}. Tente guardar pelo menos metade da sobra (${R(sob/2)}).`);
 const p=platsOn()[0],marg=(p?valP(p,ym+'-15'):2)-parcV(ym+'-15'),emp=marg>0?transpV(ym+'-15')/marg:0,ruins=Object.values(A.wks).filter(w=>w<emp).length;if(ruins)aj.push(`O repasse ficou abaixo de ${N(emp)} pacotes em ${ruins} semana(s), e o transporte não se pagou. Junte mais pacotes por viagem ou converse sobre o valor.`);
 if(A.dias&&A.l<S.cfg.meta&&ym<CUR)aj.push(`O lucro das entregas ficou em ${R(A.l)}, ${R(S.cfg.meta-A.l)} abaixo da meta.`);
 const st=sepTot(),sp=sepOf(ym).p;if(st&&sp<st&&(ym<CUR||TD>=25))aj.push(`No dia 25 você separou ${R(sp)} de ${R(st)} da pensão e do futebol. Tente separar ${R(Math.min(st,sp+100))} no próximo.`);
 const fo=foco();if(fo)aj.push(`Foco das dívidas: ${fo.n}, falta ${R(falta(fo))}. Todo dinheiro extra para dívida vai nela.`);
 const atr=S.divs.filter(d=>{const k=proxParc(d);return k&&k<TODAY});if(atr.length)aj.push(`Acordo atrasado: ${atr.map(d=>d.n).join(', ')}. Atrasar acordo pode sujar o nome de novo.`);
 const sm=Object.keys(S.semMae).filter(k=>k.startsWith(ym)).length;if(ym==CUR&&sm<TD/2)aj.push(`Você marcou ${sm} dia(s) sem o cartão da sua mãe neste mês. Marque na aba Metas os dias em que não usou.`);
 ['moto','carro'].forEach(t=>{const f=oleoFalta(t);if(f!=null&&f<200)aj.push(`Troca de óleo do ${S.veic[t].n.toLowerCase()}: ${f<0?'passou do ponto':'faltam '+N(f)+' km'}.`)});
 if(bkDias()>=7)aj.push(`Faça o backup: ${bkDias()>900?'você ainda não fez nenhum':'faz '+bkDias()+' dias'}.`);
 if(!aj.length)aj.push('Tudo redondo neste mês. Continue assim e guarde o que sobrar.');return aj}
function sRel(){const ym=rmon,A=agg(inM(ym)),pc=Object.entries(porCategoria(ym)).sort((a,b)=>b[1]-a[1]).slice(0,6);
 return `<div class="day" style="margin-top:8px"><button class="b s" data-rm="-1" aria-label="Mês anterior">‹</button><b style="flex:1;text-align:center;text-transform:capitalize">${mesN(ym)} ${ym.slice(0,4)}</b><button class="b s" data-rm="1" aria-label="Próximo mês">›</button></div>
 <div class="card hi"><h3>O que ajustar para fechar redondo</h3>${ajustes(ym).map((t,i)=>`<div class="step"><div class="n">${i+1}</div><div>${esc(t)}</div></div>`).join('')}</div>
 <div class="card"><h3>Entregas</h3>${rw('Dias trabalhados',A.dias)}${rw('Pacotes',N(A.pac))}${rw('Ganho bruto',R(A.g))}${rw('Lucro real',R(A.l),cl(A.l))}${rw('Repassados à parceira',N(A.rep))}</div>
 <div class="card"><h3>Dinheiro</h3>${rw('Caiu na conta + extras',R(entrouM(ym)),'pos')}${rw('Saiu (gastos, fixas, trabalho)','-'+R(saiuM(ym)))}${rw('<b>Sobra</b>',R(sobraM(ym)),cl(sobraM(ym)))}${rw('Guardado na reserva',R(guardadoM(ym)))}${pc.map(([c,v])=>rw(esc(c),R(v))).join('')}</div>
 <div class="card"><h3>Dívidas e metas</h3>${rw('Falta pagar',R(sum(devo(),falta)),'neg')}${rw('Reserva',R(reserva()))}${rw('Degrau da escada',(escada().c+1)+' de 5: '+escada().E[escada().c].t)}</div>
 <button class="b" data-a="print">🖨 Imprimir / salvar PDF</button><button class="b s" data-a="shrRel">Compartilhar texto</button>`}
function prHtml(ym){const A=[agg(inM(ym)),agg(inQ(ym,1)),agg(inQ(ym,2))],d=(a,b)=>b?a/b:0,T=(l,f)=>`<tr><td>${l}</td>${A.map(a=>`<td>${f(a)}</td>`).join('')}</tr>`,W=(l,v)=>`<tr><td>${l}</td><td>${v}</td></tr>`,a0=A[0];
 let h=`<h1>Meu Controle · Relatório de ${mesN(ym)}/${ym.slice(0,4)}</h1><div>Gerado em ${dmy(TODAY)}</div><h2>O que ajustar para fechar redondo</h2><ol>${ajustes(ym).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
 h+=`<h2>Entregas</h2><table><tr><th></th><th>Mês</th><th>1ª quinz.</th><th>2ª quinz.</th></tr>${T('Dias trabalhados',a=>a.dias)}${T('Pacotes pagos',a=>N(a.pac))}${T('Repassados à parceira',a=>N(a.rep))}${T('Ganho bruto',a=>R(a.g))}${T('Parceira + transporte',a=>R(a.parc+a.transp))}${T('Combustível e carro',a=>R(a.cm+a.cc+a.carro))}${T('Taxa e outros',a=>R(a.tx+a.ou))}${T('Desgaste estimado',a=>R(a.desg))}${T('<b>Lucro real</b>',a=>'<b>'+R(a.l)+'</b>')}${T('Lucro por pacote',a=>R(d(a.l,a.pac)))}${T('Lucro por dia',a=>R(d(a.l,a.dias)))}</table>`;
 h+='<table><tr><th>Plataforma</th><th>Pacotes</th><th>Ganho</th><th>Por pacote</th></tr>'+S.cfg.plats.filter(p=>a0.P[p.k].pp).map(p=>{const x=a0.P[p.k];return `<tr><td>${esc(p.n)}</td><td>${N(x.pp)}</td><td>${R(x.g)}</td><td>${R(d(x.g,x.pp))}</td></tr>`}).join('')+'</table>';
 h+=`<table>${W('Lucro moto / carro',R(a0.lmoto)+' / '+R(a0.lcarro))}${W('Km moto / carro / busca',N(a0.kmm)+' / '+N(a0.kmc)+' / '+N(a0.kmb))}${W('Taxa de busca paga',R(a0.tx))}</table>`;
 h+=`<h2>Dinheiro do mês</h2><table>${W('Caiu na conta (entregas)',R(recebidoMes(ym)))}${W('Ganhos extras',R(extrasM(ym)))}${W('Custos do trabalho',R(trabalhoM(ym)))}${W('Gastos lançados',R(gastosM(ym)))}${W('Contas fixas',R(fixosM(ym)))}${W('<b>Sobra</b>','<b>'+R(sobraM(ym))+'</b>')}${W('Guardado na reserva',R(guardadoM(ym)))}</table>`;
 h+='<table><tr><th>Categoria</th><th>Valor</th></tr>'+Object.entries(porCategoria(ym)).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<tr><td>${esc(c)}${catEss(c)?'':' (não essencial)'}</td><td>${R(v)}</td></tr>`).join('')+'</table>';
 const dv=devo();if(dv.length)h+=`<h2>Dívidas</h2><table><tr><th>Dívida</th><th>Total</th><th>Pago</th><th>Falta</th></tr>${dv.map(x=>`<tr><td>${esc(x.n)}${x.neg?' (negativada)':''}</td><td>${R(totD(x))}</td><td>${R(pago(x))}</td><td>${R(falta(x))}</td></tr>`).join('')}</table>`;
 const {E,c}=escada();h+=`<h2>Metas</h2><table>${E.map((e,i)=>W((i+1)+'. '+e.t+(i==c?' (atual)':''),N(clamp(e.p))+'%')).join('')}${W('Reserva',R(reserva()))}</table>`;
 const ds=Object.keys(S.days).filter(inM(ym)).sort().map(k=>[k,calc(k)]).filter(x=>x[1].pac>0||x[1].gasto>0);
 h+='<h2>Dia a dia</h2><table><tr><th>Dia</th><th>Pacotes</th><th>Repass.</th><th>Ganho</th><th>Gastos</th><th>Lucro real</th></tr>'+ds.map(([k,x])=>`<tr><td>${dm(k)}</td><td>${N(x.pac)}</td><td>${N(x.rep)}</td><td>${R(x.g)}</td><td>${R(x.gasto)}</td><td>${R(x.l)}</td></tr>`).join('')+'</table>';
 return h}
function shareTxt(t){if(navigator.share)navigator.share({text:t}).catch(()=>{});else navigator.clipboard.writeText(t).then(()=>toast('Texto copiado'),()=>toast('Não consegui copiar'))}

/* ---------- configurações ---------- */
function sCfg(){const I=(k,l,v,ex='')=>`<label>${l}<input data-c="${k}" inputmode="decimal" value="${v}" ${ex}></label>`;
 return `<div class="card"><h3>Plataformas e valor por pacote</h3>${S.cfg.plats.map((p,i)=>{const h=hv(p.hist,TODAY);return `<div class="g3" style="margin-bottom:6px"><label>${esc(p.n)} seg–sáb<input data-pv="${i}.v" inputmode="decimal" value="${h.v}"></label><label>Domingo<input data-pv="${i}.vd" inputmode="decimal" value="${h.vd}"></label><label style="text-align:center">Ativa<input type="checkbox" data-pv="${i}.on" ${p.on?'checked':''} style="margin:10px auto 0"></label></div>`}).join('')}<div class="g2" style="align-items:end"><label>Nova plataforma<input id="npn" placeholder="Nome"></label><button class="b s" data-a="novaPl">Adicionar</button></div><div class="lbl">Mudou o valor? Troque aqui: vale de hoje em diante.</div></div>
 <div class="card"><h3>Parceira e transporte</h3><div class="g2">${I('parc','Pago a ela por pacote',parcV(TODAY))}${I('transp','Transporte por semana',transpV(TODAY))}</div></div>
 <div class="card"><h3>Moto e carro</h3><div class="g2">${I('dm','Desgaste moto R$/km',S.cfg.dm)}${I('dc','Desgaste carro R$/km',S.cfg.dc)}${I('carroPct','Carro: % trabalho padrão',S.cfg.carroPct)}${I('solo','Custo/km se buscasse sozinho',S.cfg.solo)}</div><div class="lbl">Nomes, km e troca de óleo ficam em Entregas → Moto e carro.</div></div>
 <div class="card"><h3>Metas</h3><div class="g2">${I('meta','Meta de lucro por mês',S.cfg.meta)}${I('extraPct','% do extra para a reserva',S.cfg.extraPct)}${I('resMeta1','Reserva 1ª etapa (0 = automático)',S.cfg.resMeta1)}${I('resMeta2','Reserva completa (0 = automático)',S.cfg.resMeta2)}</div></div>
 <div class="card"><h3>Carteira</h3>${I('cart0','Saldo inicial da carteira',S.cfg.cart0)}<div class="lbl">Desde ${dmy(S.cfg.cart0D)}.</div></div>
 <details class="card" style="display:block"><summary style="margin:0">Categorias: o que é essencial</summary>${CATS.map(g=>`<div class="lbl" style="margin-top:8px"><b>${g[0]}</b></div>`+g[1].filter(c=>!AUTO_CATS.includes(c[0])).map(c=>`<label class="chk"><input type="checkbox" data-ess="${esc(c[0])}" ${catEss(c[0])?'checked':''}> ${c[0]}</label>`).join('')).join('')}</details>
 <div class="card"><h3>Senha ao abrir</h3><label>Senha de 4 números<input id="pinn" inputmode="numeric" maxlength="4" placeholder="${S.cfg.pin?'••••':'Ex.: 1234'}"></label><div class="g2"><button class="b" data-a="pinSet">${S.cfg.pin?'Trocar senha':'Ligar senha'}</button>${S.cfg.pinOn?'<button class="b s" data-a="pinOff">Desligar senha</button>':''}</div><div class="lbl">Proteção simples contra curiosos. Se esquecer a senha, só restaurando um backup.</div></div>
 <div class="card"><h3>Backup</h3><div class="lbl">Último backup: ${bkDate()?dmy(bkDate()):'nunca'}. Mande o arquivo para o seu WhatsApp, Drive ou e-mail.</div><button class="b" data-a="bk">Salvar / enviar backup</button><button class="b s" data-a="bkTxt">Copiar como texto</button>
 <label style="margin-top:10px">Restaurar de arquivo (aceita backup dos apps antigos)<input id="rf" type="file" accept=".json,application/json"></label><label style="margin-top:8px">Ou cole o texto do backup<textarea id="rt" rows="3"></textarea></label><button class="b s" data-a="restTxt">Restaurar do texto</button></div>
 <div class="card"><button class="b s" data-a="wiz">Abrir o assistente de novo</button><button class="b d" data-a="apagar">Apagar todos os dados</button></div>`}

/* ---------- assistente ---------- */
const WIZ=['Bem-vindo','Plataformas','Parceira','Contas fixas','Cartões','Dívidas','Moto e carro','Carteira','Pronto!'];
function sWiz(){let b='';
 if(wiz==0)b=`<p>Vou te fazer umas perguntas rápidas para o app já começar com as suas informações. Pode pular qualquer uma e preencher depois.</p>${MIG&&(MIG.dias||MIG.gastos)?`<div class="alert g">Encontrei os dados dos seus apps antigos e já trouxe tudo: <b>${MIG.dias} dias de entregas</b> e <b>${MIG.gastos} gastos</b>.</div>`:''}`;
 if(wiz==1)b=`<p>Quanto você recebe por pacote em cada plataforma?</p>${S.cfg.plats.map((p,i)=>{const h=hv(p.hist,TODAY);return `<div class="g3" style="margin-bottom:6px"><label>${esc(p.n)} seg–sáb<input data-pv="${i}.v" inputmode="decimal" value="${h.v}"></label><label>Domingo<input data-pv="${i}.vd" inputmode="decimal" value="${h.vd}"></label><label style="text-align:center">Ativa<input type="checkbox" data-pv="${i}.on" ${p.on?'checked':''} style="margin:10px auto 0"></label></div>`}).join('')}`;
 if(wiz==2)b=`<p>Quanto você paga para a parceira da cidade vizinha e quanto custa o transporte?</p><div class="g2"><label>Por pacote<input data-c="parc" inputmode="decimal" value="${parcV(TODAY)}"></label><label>Transporte por semana<input data-c="transp" inputmode="decimal" value="${transpV(TODAY)}"></label></div>`;
 if(wiz==3)b=`<p>Contas que se repetem todo mês. Pensão e futebol já estão aqui.</p>${S.fixos.map(f=>rw(esc(f.n),R(fixV(f,CUR))+' · dia '+f.dia)).join('')}<div class="g3" style="margin-top:8px"><label>Nome<input id="nfn" placeholder="Ex.: MEI"></label><label>Valor<input id="nfv" inputmode="decimal"></label><label>Dia<input id="nfd" type="number" min="1" max="31"></label></div><label>Categoria<select id="nfc">${catOpts(1,'Contas da casa')}</select></label><button class="b s" data-a="novoFixo">Adicionar conta</button>`;
 if(wiz==4)b=`<p>Cadastre cada cartão (o seu, o da sua mãe…).</p>${S.cards.map(c=>rw(esc(c.n),'fecha '+c.fecha+' · vence '+c.venc)).join('')}<label>Nome<input id="ncn" placeholder="Ex.: Meu cartão"></label><div class="g2"><label>Fechamento<input id="ncf" type="number" value="3"></label><label>Vencimento<input id="ncv" type="number" value="10"></label></div><label>Limite (opcional)<input id="ncl" inputmode="decimal"></label><button class="b s" data-a="novoCartao">Adicionar cartão</button>`;
 if(wiz==5)b=`<p>As dívidas você cadastra na aba <b>Dívidas</b>: as do cartão, as da rua e as do nome sujo. O app monta a fila para limpar o nome, começando pela menor.</p>${S.divs.length?`<div class="lbl">${S.divs.length} dívida(s) cadastrada(s).</div>`:''}<button class="b s" data-a="novaDiv">Cadastrar uma dívida agora</button>`;
 if(wiz==6)b=`<p>Km do painel e de quantos em quantos km você troca o óleo. Se não souber agora, deixe em branco.</p>${['moto','carro'].map(t=>`<div class="lbl" style="margin-top:6px"><b>${esc(S.veic[t].n)}</b></div><div class="g2"><label>Km do painel<input data-vc="${t}.km" inputmode="numeric" value="${(t=='moto'?kmMoto():kmCarro())??''}"></label><label>Óleo a cada (km)<input data-vc="${t}.oleo" inputmode="numeric" value="${S.veic[t].oleo}"></label></div>`).join('')}`;
 if(wiz==7)b=`<p>Quanto você tem de dinheiro vivo na carteira agora?</p><label>Saldo da carteira<input data-c="cart0" inputmode="decimal" value="${S.cfg.cart0||''}" placeholder="0,00"></label>`;
 if(wiz==8)b=`<p>Tudo fica salvo no seu celular. <b>Faça o backup toda semana</b> e mande para o seu WhatsApp ou Drive: se o celular quebrar, é com ele que você recupera tudo.</p><button class="b s" data-a="bk">Fazer o primeiro backup</button>`;
 return `<div class="card" style="margin-top:16px"><div class="lbl">Passo ${wiz+1} de ${WIZ.length}</div>${meter((wiz+1)/WIZ.length*100)}<h3 style="font-size:22px;margin-top:10px">${WIZ[wiz]}</h3>${b}<div class="g2" style="margin-top:6px">${wiz?'<button class="b s" data-a="wizB">Voltar</button>':'<span></span>'}<button class="b" data-a="wizN">${wiz<WIZ.length-1?'Próximo':'Começar'}</button></div>${wiz<WIZ.length-1?'<button class="b s" data-a="wizX">Pular e preencher depois</button>':''}</div>`}

/* ---------- senha ---------- */
function sPin(){return `<div style="text-align:center;margin-top:30px"><b style="font:700 22px Outfit,sans-serif">Digite sua senha</b><div class="dots">${[0,1,2,3].map(i=>`<i class="${i<pinV.length?'f':''}"></i>`).join('')}</div><div class="pin">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(x=>x===''?'<span></span>':`<button data-pin="${x}">${x}</button>`).join('')}</div></div>`}

/* ---------- backup ---------- */
function markBk(){try{localStorage.setItem(KB,TODAY)}catch(e){}commit('Backup feito ✅')}
async function doBk(){const nm='backup-meu-controle-'+TODAY+'.json',bl=new Blob([JSON.stringify(S)],{type:'application/json'});
 try{const f=new File([bl],nm,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:nm});return markBk()}}catch(e){if(e.name=='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=nm;document.body.appendChild(a);a.click();a.remove();markBk();toast('Backup salvo em Downloads')}
const semAc=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
function juntarCompras(o){const cs=o.compras||[],dv=o.dividas||[],rc=o.recebimentos||[],av=o.avisos||[],tot=sum(cs,c=>c.parc?c.parc:c.v),pt=[];
 if(cs.length)pt.push(`${cs.length} compras (fatura de R$ ${N(tot,2)})`);if(dv.length)pt.push(`${dv.length} dívidas (R$ ${N(sum(dv,d=>d.orig),2)})`);
 if(rc.length)pt.push(`${rc.length} valores a receber`);if(av.length)pt.push(`${av.length} avisos`);
 if(!pt.length){alert('O arquivo está vazio.');return}
 if(!confirm(`Juntar ${pt.join(', ')} do "${o.titulo||'arquivo'}" ao que já está no app? Nada será apagado.`))return;
 const msg=[];
 if(rc.length){let nr=0,jc=0;rc.forEach(x=>{const pi=payInfo(x.dia);if(recConf(pi.ym,pi.q)){jc++;return}S.recebs[recKey(pi.ym,pi.q)]={v:r2(x.v),d:TODAY,est:1};nr++});
  msg.push(`${nr} valores a receber${jc?' ('+jc+' já confirmados)':''}`)}
 if(av.length){let na=0;av.forEach(x=>{if(S.av.meus.some(m=>semAc(m.t)==semAc(x.t)&&m.d==x.d))return;S.av.meus.push({id:uid(),t:x.t,d:x.d,rep:x.rep||'Uma vez'});na++});msg.push(`${na} avisos`)}
 if(dv.length){let nd=0,rd=0;dv.forEach(x=>{const tp=x.tipo||'avulsa';
   if(S.divs.some(d=>(x.imp&&d.imp==x.imp)||semAc(d.n)==semAc(x.n)||(x.seExiste&&d.tipo==tp&&semAc(d.n).includes(semAc(x.seExiste))))){rd++;return}
   S.divs.push({id:uid(),imp:x.imp,pagos:[],steps:[0,0,0,0],criado:TODAY,jurs:{},jurDesde:CUR,tipo:tp,n:x.n,orig:r2(x.orig),jur:x.jur||0,neg:x.neg&&(tp=='avulsa'||tp=='acordo')?1:0,obs:x.obs||''});nd++});
  msg.push(`${nd} dívidas juntadas${rd?' ('+rd+' já estavam no app)':''}`)}
 if(!cs.length){if(dv.length){tab='d';dsub='neg'}else tab='i';commit(msg.join(' · '),false);return}
 const ids={};(o.cards||[]).forEach(c=>{let ex=S.cards.find(x=>x.n.trim().toLowerCase()==c.n.trim().toLowerCase());if(!ex){ex={id:uid(),n:c.n,fecha:c.fecha,venc:c.venc,lim:c.lim||0};S.cards.push(ex)}ids[c.ref]=ex.id});
 let novas=0,rep=0;(o.compras||[]).forEach(c=>{if(c.imp&&S.compras.some(x=>x.imp==c.imp)){rep++;return}const n=c.n||1;S.compras.push({id:uid(),imp:c.imp,card:ids[c.card]||c.card,d:c.d,ds:c.ds,v:r2(c.parc?c.parc*n:c.v),n,of:c.of||0,cat:c.cat||'Outros'});novas++});
 msg.unshift(`${novas} compras juntadas${rep?' ('+rep+' já estavam no app)':''}`);commit(msg.join(' · '),false)}
function importar(t){let o;try{o=JSON.parse(t)}catch(e){alert('Backup inválido.');return}
 if(o&&o.tipo==='meu-controle-juntar'){juntarCompras(o);return}
 if(o&&o.v&&o.cfg&&o.days){if(!confirm('Isso troca TODOS os dados atuais pelos do backup. Continuar?'))return;S=Object.assign(novo(),o);MIG=null;commit('Dados restaurados',false);return}
 if(o&&o.days&&o.cfg){if(!confirm('Backup do app antigo de entregas. Juntar os dias dele aos dados atuais?'))return;const t2=novo();migrar(t2,o,null);Object.assign(S.days,t2.days);commit('Dias de entregas importados',false);return}
 if(o&&Array.isArray(o.items)){if(!confirm('Backup do app antigo de gastos. Juntar os lançamentos aos dados atuais?'))return;const t2=novo();migrar(t2,null,o);S.lanc=S.lanc.concat(t2.lanc);commit('Gastos importados',false);return}
 alert('Não reconheci esse backup.')}

/* ---------- ações ---------- */
function pagarDiv(id){const d=S.divs.find(x=>x.id==id);let v=num(val('pv'+id));if(!v){toast('Digite o valor');return}v=Math.min(v,falta(d));if(v<=0)return;const eraFoco=foco()==d,pid=uid();d.pagos.push({id:pid,d:TODAY,v});
 const tag='div:'+d.id+':'+pid;if(d.tipo=='medeve')addLanc({d:TODAY,ds:'Recebi de '+d.n,c:'Outros',f:'Pix',v,t:'r',auto:tag});else addLanc({d:TODAY,ds:(d.tipo=='acordo'?'Parcela ':'Pagamento ')+d.n,c:'Parcela de dívida',f:'Pix',v,t:'g',auto:tag});
 if(falta(d)==0&&eraFoco){const nx=foco();commit(d.n+' quitada! 🎉'+(nx?' Agora o foco é '+nx.n+'. O que ia para ela pode ir para a próxima.':' Nome limpo!'))}else commit(falta(d)==0?(d.tipo=='medeve'?'Recebido tudo!':'Quitada! 🎉'):(d.tipo=='medeve'?'Recebimento anotado':'Pagamento lançado em Finanças'))}
function salvaDiv(id){const t=val('nt'),n=val('nn').trim(),orig=num(val('nv'));if(!n){toast('Digite o nome');return}
 const d=id?S.divs.find(x=>x.id==id):{id:uid(),pagos:[],steps:[0,0,0,0],criado:TODAY,jurs:{}};
 Object.assign(d,{tipo:t,n,orig,jur:num(val('nj')),neg:$('nneg').checked&&(t=='avulsa'||t=='acordo')?1:0,obs:val('nob').trim()});if(!d.jurDesde)d.jurDesde=CUR;
 if(t=='acordo'){d.p=num(val('np'));d.tot=parseInt(val('nq'))||0;d.dia=parseInt(val('ndia'))||TD;d.inicio=val('nini')||CUR;if(!d.p||!d.tot){toast('Digite a parcela e o nº de parcelas');return}d.val=r2(d.p*d.tot);if(!d.orig)d.orig=d.val}
 else if(!orig){toast('Digite o valor');return}
 if(!id){S.divs.push(d);const pg=num(val('npg'));if(pg>0)d.pagos.push({id:uid(),d:TODAY,v:Math.min(pg,totD(d)),antigo:1})}
 sheetK='';$('sheet').hidden=true;tab='d';dsub=t=='avulsa'||t=='acordo'?'neg':t;commit(id?'Dívida salva':'Dívida adicionada',false)}
function salvarRapido(){const v=num(val('qv'));if(!v){toast('Digite o valor');return}const f=val('qf'),c=val('qc'),ds=val('qd').trim()||c,d=val('qd2')||TODAY;
 if(f.startsWith('Cartão: ')){const cd=S.cards.find(x=>'Cartão: '+x.n==f),n=+val('qn'),cp={id:uid(),card:cd.id,d,ds,v,n,cat:c};S.compras.push(cp);const p1=parcelas(cp)[0];sheetK='';$('sheet').hidden=true;commit(`${n>1?n+'x de '+R(p1.v)+' a partir da':'Entra na'} fatura de ${pad(cd.venc)}/${p1.ym.slice(5)}`);return}
 addLanc({d,ds,c,f,v,t:qtipo});if(qtipo=='r'){const g=r2(v*S.cfg.extraPct/100);save();openSheet('Ganho extra',COR.m,`<div class="card" style="margin-top:16px"><h3>Ganho extra salvo!</h3><p>Como é um dinheiro que você não contava, que tal guardar ${S.cfg.extraPct}% na reserva?</p><button class="b" data-a="guardar" data-v="${g}" data-close="1">Guardar ${R(g)} na reserva</button><button class="b s" data-a="fechar">Agora não</button></div>`,'extra');return}
 sheetK='';$('sheet').hidden=true;commit(f=='Dinheiro'?'Salvo e descontado da carteira':'Salvo')}

document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;let A=d.a;
 if(d.pin!==undefined){if(d.pin=='⌫')pinV=pinV.slice(0,-1);else if(pinV.length<4)pinV+=d.pin;if(pinV.length==4){if(pinV==S.cfg.pin){pinV='';pinLock=false;$('sheet').hidden=true;sheetK='';init2();return}pinV='';toast('Senha errada')}reSheet();return}
 if(d.t){tab=d.t;if(tab=='e'){cur=TODAY;esub='dia'}render();$('scr').scrollTop=0;return}
 if(d.go){tab=d.go;render();$('scr').scrollTop=0;return}
 if(b.id=='shx'){closeSheet();return}
 if(b.id=='bell'){openSheet('Avisos',COR.av,sAv(),'av');return}
 if(b.id=='gear'){openSheet('Configurações',COR.cfg,sCfg(),'cfg');return}
 if(b.id=='fab'){qforma='Pix';qtipo='g';openSheet('Lançar rápido',COR[tab],sAdd(),'add');setTimeout(()=>{const q=$('qv');if(q)q.focus()},50);return}
 if(b.id=='help'){openSheet('Como funciona: '+TABS.find(t=>t[0]==tab)[1],COR[tab],`<div class="card" style="margin-top:12px"><p style="margin:0">${HELP[tab]}</p></div>`,'help');return}
 if(d.es){esub=d.es;render();return} if(d.fs){fsub=d.fs;render();return} if(d.ds){dsub=d.ds;render();return}
 if(d.pl){planI=+d.pl;render(true);return} if(d.ep!==undefined){eper=+d.ep;render(true);return}
 if(d.em){emon=addM(emon,+d.em);render(true);return} if(d.fm){fmon=addM(fmon,+d.fm);render(true);return}
 if(d.dd){cur=addD(cur,+d.dd);render(true);return} if(d.gd){cur=d.gd;render();$('scr').scrollTop=0;return}
 if(d.cm){calMon=addM(calMon,+d.cm);reSheet();return} if(d.cd){calSel=d.cd;reSheet();return}
 if(d.rm){rmon=addM(rmon,+d.rm);reSheet();return}
 if(d.qt){qtipo=d.qt;qforma='Pix';reSheet();return}
 if(d.dis){S.av.dism[d.dis]=1;commit();return}
 if(d.delav){S.av.meus=S.av.meus.filter(m=>m.id!=d.delav);commit();return}
 if(d.dell){S.lanc=S.lanc.filter(l=>l.id!=d.dell);commit('Lançamento excluído');return}
 if(d.delab){S.abast=S.abast.filter(a=>a.id!=d.delab);commit('Abastecimento excluído');return}
 if(d.delmt){S.manut=S.manut.filter(a=>a.id!=d.delmt);delAuto('man:'+d.delmt);commit('Manutenção excluída');return}
 if(d.delpp){S.parcPag=S.parcPag.filter(a=>a.id!=d.delpp);delAuto('parc:'+d.delpp);commit('Pagamento excluído');return}
 if(d.delcp){const cp=S.compras.find(c=>c.id==d.delcp);if(cp&&confirm(`Excluir a compra "${cp.ds}"${cp.n>1?' e todas as '+cp.n+' parcelas':''}?`)){S.compras=S.compras.filter(c=>c.id!=d.delcp);commit('Compra excluída')}return}
 if(d.delfx){if(confirm('Excluir esta conta fixa?')){S.fixos=S.fixos.filter(f=>f.id!=d.delfx);commit('Conta excluída')}return}
 if(d.fxu){delete S.fixPagos[d.fxu];commit();return}
 if(d.pf){const [cid,ym]=d.pf.split('|'),c=S.cards.find(x=>x.id==cid),v=num(val('fp'+cid));if(!v){toast('Digite o valor');return}S.fatPagas[d.pf]={d:TODAY,v};addLanc({d:TODAY,ds:'Fatura '+c.n,c:'Fatura do cartão',f:'Pix',v,t:'g',auto:'fat:'+d.pf});commit('Fatura paga e lançada em Finanças');return}
 if(d.edc){const c=S.cards.find(x=>x.id==d.edc);openSheet('Editar cartão',COR.f,`<div class="card" style="margin-top:12px"><label>Nome<input id="ecn" value="${esc(c.n)}"></label><div class="g2"><label>Fechamento<input id="ecf" type="number" value="${c.fecha}"></label><label>Vencimento<input id="ecv" type="number" value="${c.venc}"></label></div><label>Limite<input id="ecl" inputmode="decimal" value="${c.lim||''}"></label><button class="b" data-a="salvaCartao" data-id="${c.id}">Salvar</button><button class="b d" data-a="delCartao" data-id="${c.id}">Excluir cartão</button></div>`,'edc');return}
 if(d.pay){pagarDiv(d.pay);return}
 if(d.delpg){const [id,pid]=d.delpg.split('|'),dv=S.divs.find(x=>x.id==id);if(confirm('Excluir este pagamento?')){dv.pagos=dv.pagos.filter(p=>p.id!=pid);delAuto('div:'+id+':'+pid);commit('Pagamento excluído')}return}
 if(d.edd){openSheet('Editar dívida',COR.d,formDiv(S.divs.find(x=>x.id==d.edd)),'div');return}
 if(d.deld){if(confirm('Excluir esta dívida e o histórico dela? Os pagamentos lançados em Finanças continuam lá.')){S.divs=S.divs.filter(x=>x.id!=d.deld);sheetK='';$('sheet').hidden=true;commit('Dívida excluída')}return}
 if(d.mg){const m=S.metas.find(x=>x.id==d.mg);m.g=r2(Math.min(m.v,m.g+ +d.v));commit('Guardado para '+m.n);return}
 if(d.delm){if(confirm('Excluir esta meta?')){S.metas=S.metas.filter(x=>x.id!=d.delm);commit()}return}
 if(d.delr){S.resMov=S.resMov.filter(x=>x.id!=d.delr);commit();return}
 if(d.delw){S.cartMov=S.cartMov.filter(x=>x.id!=d.delw);commit();return}
 if(!A)return;
 if(A.startsWith('go:')){const [,t,s]=A.split(':');tab=t;if(s){if(t=='e')esub=s;if(t=='f')fsub=s}sheetK='';$('sheet').hidden=true;render();$('scr').scrollTop=0;return}
 if(A.startsWith('fxp:')){S.fixPagos[A.slice(4)]={d:TODAY};commit('Marcada como paga');return}
 if(A.startsWith('oleo:')){const t=A.slice(5),km=t=='moto'?kmMoto():kmCarro();if(km==null){toast('Informe o km do painel primeiro');return}S.veic[t].ultOleo=km;commit('Contagem do óleo zerada em '+N(km)+' km');return}
 if(A.startsWith('conf:')){const k=A.slice(5),pi=payInfo(k),c=S.recebs[recKey(pi.ym,pi.q)];openSheet('Confirmar recebimento',COR.f,`<div class="card" style="margin-top:12px"><h3>${pi.lb}</h3>${rw('Estimado pelas entregas',R(recEst(pi.ym,pi.q)))}<label>Quanto caiu de verdade?<input id="rcv" inputmode="decimal" value="${c?c.v:r2(recEst(pi.ym,pi.q))}"></label><button class="b" data-a="rcSave" data-k="${k}">Confirmar</button>${c?`<button class="b s" data-a="rcDel" data-k="${k}">Voltar para o estimado</button>`:''}<div class="lbl">Se veio diferente (desconto, devolução, erro), o app guarda a diferença.</div></div>`,'rc');return}
 if(A=='rcSave'||A=='rcDel'){const pi=payInfo(d.k),key=recKey(pi.ym,pi.q);if(A=='rcDel')delete S.recebs[key];else{const v=num(val('rcv')),df=r2(v-(recInf(pi.ym,pi.q)?S.recebs[key].v:recEst(pi.ym,pi.q)));S.recebs[key]={v,d:TODAY};toast(Math.abs(df)<.01?'Confirmado: bateu certinho':'Confirmado. Diferença de '+R(df)+' em relação ao estimado')}sheetK='';$('sheet').hidden=true;commit();return}
 if(A.startsWith('meuOk:')){const m=S.av.meus.find(x=>x.id==A.slice(6));m.feito=proxMeu(m);commit();return}
 switch(A){
 case 'fechar':closeSheet();break;
 case 'migOk':MIG=null;render(true);break;
 case 'bk':doBk();break;
 case 'bkTxt':navigator.clipboard.writeText(JSON.stringify(S)).then(()=>{markBk();toast('Backup copiado. Cole numa conversa sua no WhatsApp.')},()=>toast('Não consegui copiar'));break;
 case 'restTxt':importar(val('rt'));break;
 case 'apagar':if(prompt('Isso apaga TUDO deste app e começa do zero (os apps antigos não são mexidos). Para confirmar, digite APAGAR')==='APAGAR'){S=novo();MIG=null;save();try{localStorage.removeItem(KB)}catch(e){}location.reload()}break;
 case 'cal':calMon=CUR;calSel=TODAY;openSheet('Calendário',COR.i,sCal(),'cal');break;
 case 'rel':rmon=tab=='e'?emon:CUR;openSheet('Relatório do mês',COR.i,sRel(),'rel');break;
 case 'print':$('pr').innerHTML=prHtml(rmon);setTimeout(()=>window.print(),80);break;
 case 'shrRel':{const ym=rmon,A2=agg(inM(ym));shareTxt(`Meu Controle · ${mesN(ym)}/${ym.slice(0,4)}\nPacotes: ${N(A2.pac)} | Lucro real: ${R(A2.l)}\nCaiu na conta + extras: ${R(entrouM(ym))}\nSaiu: ${R(saiuM(ym))}\nSobra: ${R(sobraM(ym))}\nDívidas, falta: ${R(sum(devo(),falta))}\nReserva: ${R(reserva())}\n\nO que ajustar:\n`+ajustes(ym).map((t,i)=>(i+1)+'. '+t).join('\n'));break}
 case 'shrE':{const a=agg(inM(emon));shareTxt(`Resumo ${mesN(emon)}/${emon.slice(0,4)}\nDias: ${a.dias} | Pacotes: ${N(a.pac)} (repassados ${N(a.rep)})\nGanho bruto: ${R(a.g)}\nParceira + transporte: ${R(a.parc+a.transp)}\nCombustível e carro: ${R(a.cm+a.cc+a.carro)}\nDesgaste: ${R(a.desg)}\nLUCRO REAL: ${R(a.l)}\n`+S.cfg.plats.filter(p=>a.P[p.k].pp).map(p=>`${p.n}: ${N(a.P[p.k].pp)} pac · ${R(a.P[p.k].g)}`).join('\n'));break}
 case 'guardar':{const v=+d.v;if(!v)return;S.resMov.push({id:uid(),d:TODAY,v,ds:'Guardado'});if(d.close){sheetK='';$('sheet').hidden=true}commit('Guardado na reserva');break}
 case 'guardarIn':case 'guardar2':{const v=num(val(A=='guardarIn'?'rv':'rv2'));if(!v){toast('Digite o valor');return}S.resMov.push({id:uid(),d:TODAY,v,ds:'Guardado'});commit('Guardado na reserva');break}
 case 'tirar':{const v=num(val('rv2'));if(!v){toast('Digite o valor');return}if(v>reserva()){toast('A reserva tem só '+R(reserva()));return}S.resMov.push({id:uid(),d:TODAY,v:-v,ds:val('rm').trim()||'Retirada'});commit('Tirado da reserva');break}
 case 'semMae':S.semMae[TODAY]=1;commit('Mais um dia sem o cartão dela 💪');break;
 case 'lancOnt':tab='e';esub='dia';cur=addD(TODAY,-1);sheetK='';$('sheet').hidden=true;render();break;
 case 'folga':{const k=addD(TODAY,-1);S.days[k]=Object.assign(S.days[k]||{},{folga:1});commit('Marcado como folga');break}
 case 'abast':{const v=num(val('abv')),km=parseInt(val('abk'))||0,dt=val('abd')||TODAY;if(!v){toast('Digite o valor');return}const last=S.abast.filter(a=>a.km&&a.d<=dt).sort((a,b)=>b.d.localeCompare(a.d))[0];if(km&&last&&km<=last.km){toast('O km precisa ser maior que '+N(last.km));return}const a={id:uid(),d:dt,v,l:num(val('abl')),km};S.abast.push(a);const x=divCarro(a);commit(Math.round(x.t*100)+'% trabalho ('+R(v*x.t)+') · '+Math.round(x.p*100)+'% pessoal ('+R(v*x.p)+')'+(x.ok?'':' · estimado'));break}
 case 'manut':{const v=num(val('mva')),it=val('mit'),ve=val('mve'),dt=val('mda')||TODAY;if(!v){toast('Digite o valor');return}const km=ve=='moto'?kmMoto():kmCarro(),m={id:uid(),d:dt,vei:ve,it,v,ob:val('mob').trim(),km};S.manut.push(m);addLanc({d:dt,ds:it+' ('+S.veic[ve].n+')',c:'Manutenção',f:'Pix',v,t:'g',auto:'man:'+m.id});if(it=='Troca de óleo'&&km!=null)S.veic[ve].ultOleo=km;commit('Manutenção salva');break}
 case 'pagParc':{const v=num(val('ppv'));if(!v){toast('Digite o valor');return}const p={id:uid(),d:TODAY,v,ref:d.ref};S.parcPag.push(p);addLanc({d:TODAY,ds:'Parceira',c:'Parceira',f:'Pix',v,t:'g',auto:'parc:'+p.id});commit('Pagamento da parceira lançado');break}
 case 'compra':{const v=num(val('cv')),n=+val('cn'),cid=val('cc');if(!v){toast('Digite o valor');return}const cp={id:uid(),card:cid,d:val('cdt')||TODAY,ds:val('cds').trim()||val('ccat'),v,n,cat:val('ccat')};S.compras.push(cp);const p1=parcelas(cp)[0],c=S.cards.find(x=>x.id==cid);commit(n>1?`${n}x de ${R(p1.v)} a partir da fatura de ${pad(c.venc)}/${p1.ym.slice(5)}`:`Entra na fatura de ${pad(c.venc)}/${p1.ym.slice(5)}`);break}
 case 'novoCartao':{const n=val('ncn').trim();if(!n){toast('Digite o nome do cartão');return}S.cards.push({id:uid(),n,fecha:parseInt(val('ncf'))||3,venc:parseInt(val('ncv'))||10,lim:num(val('ncl'))});commit('Cartão adicionado');break}
 case 'salvaCartao':{const c=S.cards.find(x=>x.id==d.id);Object.assign(c,{n:val('ecn').trim()||c.n,fecha:parseInt(val('ecf'))||c.fecha,venc:parseInt(val('ecv'))||c.venc,lim:num(val('ecl'))});sheetK='';$('sheet').hidden=true;commit('Cartão salvo');break}
 case 'delCartao':if(confirm('Excluir o cartão e todas as compras dele?')){S.compras=S.compras.filter(x=>x.card!=d.id);S.cards=S.cards.filter(x=>x.id!=d.id);sheetK='';$('sheet').hidden=true;commit('Cartão excluído')}break;
 case 'novoFixo':{const n=val('nfn').trim(),v=num(val('nfv'));if(!n||!v){toast('Digite o nome e o valor');return}S.fixos.push({id:uid(),n,dia:parseInt(val('nfd'))||10,cat:val('nfc'),sep:0,hist:[{desde:'2000-01-01',v}]});commit('Conta adicionada');break}
 case 'wIn':{const v=num(val('wv'));if(!v){toast('Digite o valor');return}S.cartMov.push({id:uid(),d:TODAY,ds:val('wo'),v});commit(val('wo')=='Saque'?'Saque: entrou na carteira':'Entrou na carteira');break}
 case 'wChk':{const r=num(val('wr')),df=r2(carteira()-r);$('wres').innerHTML=Math.abs(df)<.01?'<div class="alert g">Bateu certinho ✅</div>':`<div class="alert">${df>0?'Faltam':'Sobram'} ${R(Math.abs(df))} em relação ao app.<button class="b" data-a="wFix" data-v="${df}">${df>0?'Lançar '+R(df)+' como gasto esquecido':'Acertar a carteira'}</button></div>`;break}
 case 'wFix':{const v=+d.v;if(v>0)addLanc({d:TODAY,ds:'Gasto esquecido',c:'Outros',f:'Dinheiro',v,t:'g'});else S.cartMov.push({id:uid(),d:TODAY,ds:'Acerto',v:-v});commit('Carteira acertada');break}
 case 'novaDiv':openSheet('Nova dívida',COR.d,formDiv(),'div');break;
 case 'salvaDiv':salvaDiv(d.id);break;
 case 'novaMeta':{const n=val('mn').trim(),v=num(val('mvv'));if(!n||!v){toast('Digite o nome e o valor');return}S.metas.push({id:uid(),n,v,g:0,prazo:val('mp')||addM(CUR,3)});commit('Meta criada');break}
 case 'aporte':{const v=num(val('iav'));if(!v){toast('Digite o valor');return}S.invest.aportes.push({id:uid(),d:TODAY,v,onde:val('iao').trim()||'Investimento'});commit('Aporte registrado');break}
 case 'saldoInv':S.invest.saldo=num(val('isd'));S.invest.saldoD=TODAY;commit('Saldo atualizado');break;
 case 'novoAv':{const t=val('at').trim();if(!t){toast('Escreva o aviso');return}S.av.meus.push({id:uid(),t,d:val('ad')||TODAY,rep:val('ar')});commit('Aviso criado');break}
 case 'qsave':salvarRapido();break;
 case 'novaPl':{const n=val('npn').trim();if(!n){toast('Digite o nome');return}S.cfg.plats.push({k:'p'+uid().slice(-5),n,on:1,hist:[{desde:'2000-01-01',v:2,vd:2}]});commit('Plataforma adicionada');break}
 case 'pinSet':{const p=val('pinn');if(!/^\d{4}$/.test(p)){toast('A senha precisa ter 4 números');return}S.cfg.pin=p;S.cfg.pinOn=true;commit('Senha ligada');break}
 case 'pinOff':S.cfg.pinOn=false;commit('Senha desligada');break;
 case 'wiz':wiz=0;openSheet('Assistente',COR.i,sWiz(),'wiz');break;
 case 'wizN':if(wiz<WIZ.length-1){wiz++;reSheet()}else{S.wizDone=true;save();closeSheet()}break;
 case 'wizB':if(wiz>0){wiz--;reSheet()}break;
 case 'wizX':S.wizDone=true;save();closeSheet();toast('O assistente fica nas configurações (engrenagem)');break;
 }});
document.addEventListener('input',ev=>{const t=ev.target,d=t.dataset;
 if(d.k&&t.type!='checkbox'){const e=S.days[cur]=S.days[cur]||{};if(t.value==='')delete e[d.k];else e[d.k]=t.value;save();const c=calc(cur);$('sum').innerHTML=sumE(c);const m=$('mdc');if(m)m.innerHTML=mdHtml(c);return}
 if(d.c){const v=num(t.value);if(d.c=='parc')setHv(S.cfg.parcH,{v});else if(d.c=='transp')setHv(S.cfg.transpH,{v});else if(d.c=='cart0'){S.cfg.cart0=v;S.cfg.cart0D=S.cfg.cart0D||TODAY}else S.cfg[d.c]=v;save();return}
 if(d.pv&&t.type!='checkbox'){const [i,f]=d.pv.split('.'),p=S.cfg.plats[i],h=hv(p.hist,TODAY),o={v:h.v,vd:h.vd};o[f]=num(t.value);setHv(p.hist,o);save();return}
 if(d.fx&&t.type!='checkbox'&&t.tagName!='SELECT'){const [id,f]=d.fx.split('.'),x=S.fixos.find(z=>z.id==id);if(f=='v')setHv(x.hist,{v:num(t.value)});else if(f=='dia')x.dia=Math.max(1,Math.min(31,parseInt(t.value)||1));else x[f]=t.value;save();return}
 if(d.vc){const [v,f]=d.vc.split('.'),o=S.veic[v];if(f=='km'){o.km=t.value?parseInt(t.value):'';o.kmD=TODAY}else if(f=='oleo')o.oleo=parseInt(t.value)||0;else if(f=='ultOleo')o.ultOleo=t.value?parseInt(t.value):'';else o[f]=t.value;save();return}
 if(t.id=='sp'||t.id=='sf'){const ym=d.k25,s=S.sep[ym]=S.sep[ym]||{p:0,f:0};s[t.id=='sp'?'p':'f']=num(t.value);save();const P=plano(ym+'-25'),el=$('plsob');if(el)el.innerHTML=`<span><b>${P.sobra<0?'Falta':'Sobra'}</b></span><b class="${cl(P.sobra)}" style="font-size:18px">${R(P.sobra)}</b>`;return}});
document.addEventListener('change',ev=>{const t=ev.target,d=t.dataset;
 if(t.id=='qf'){qforma=t.value;const q=$('qparc');if(q)q.hidden=!qforma.startsWith('Cartão');return}
 if(t.id=='dt'&&t.value){cur=t.value;render();return} if(t.id=='emoi'&&t.value){emon=t.value;render(true);return} if(t.id=='fmi'&&t.value){fmon=t.value;render(true);return}
 if(t.id=='rf'&&t.files[0]){const r=new FileReader();r.onload=()=>importar(r.result);r.readAsText(t.files[0]);return}
 if(d.k&&t.type=='checkbox'){const e=S.days[cur]=S.days[cur]||{};if(t.checked)e.folga=1;else delete e.folga;commit();return}
 if(d.pv&&t.type=='checkbox'){S.cfg.plats[d.pv.split('.')[0]].on=t.checked?1:0;save();return}
 if(d.fx&&(t.type=='checkbox'||t.tagName=='SELECT')){const [id,f]=d.fx.split('.'),x=S.fixos.find(z=>z.id==id);x[f]=t.type=='checkbox'?(t.checked?1:0):t.value;commit();return}
 if(d.fx||d.vc){render(true);return}
 if(d.ess){S.cfg.cats[d.ess]=t.checked?1:0;save();return}
 if(d.st){const [id,i]=d.st.split('.'),x=S.divs.find(z=>z.id==id);x.steps=x.steps||[0,0,0,0];x.steps[+i]=t.checked?1:0;save();return}});
const HELP={i:'O Início junta tudo. O <b>Plano da quinzena</b> mostra o que entra em cada pagamento (dia 10 e dia 25) e as contas que precisam ser pagas até o próximo. No pagamento do dia 25 você separa parte da pensão e da fatura, para o dia 10 não ficar pesado. O que sobrar, guarde na reserva.',e:'<b>Dia:</b> lance pacotes (os seus e os repassados à parceira), km e combustível. A meta do dia mostra quanto falta para bater a meta do mês.<br><b>Resumo:</b> mês e quinzenas, plataformas, moto x carro, taxa de busca e PDF.<br><b>Moto e carro:</b> km, troca de óleo, abastecimento dividido entre trabalho e pessoal, e manutenção.<br><b>Parceira:</b> quanto pagar a ela, quando, e se o repasse está compensando.',f:'Aqui fica o dinheiro que <b>caiu na conta</b>, não o trabalhado: as plataformas pagam uns 40 dias depois. Confirme o valor quando cair. Compras no cartão vão para a fatura certa, até as parceladas. A carteira controla o dinheiro vivo.',d:'Cadastre cada dívida uma vez. Sem acordo: lance o que pagar, quando puder. Com acordo: as parcelas entram sozinhas no plano e nos avisos. A fila para limpar o nome começa pela menor. Família e amigos ficam separados, junto com quem te deve.',m:'A escada mostra o próximo objetivo do seu dinheiro, um degrau de cada vez: pensão garantida, reserva, nome limpo, reserva completa e, por último, investimentos. Suas metas mostram quanto guardar por quinzena.'};

function init2(){render();if(!S.wizDone)openSheet('Assistente',COR.i,sWiz(),'wiz')}
function init(){load();aplicarJuros();save();if(S.cfg.pinOn&&S.cfg.pin){pinLock=true;openSheet('Meu Controle',COR.cfg,sPin(),'pin');render();return}init2()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){const t=TODAY;setToday();if(t!==TODAY){if(cur==t)cur=TODAY;render(true)}}});
init();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
