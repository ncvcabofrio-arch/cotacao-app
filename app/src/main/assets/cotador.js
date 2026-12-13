(function(){
if(window.__cotadorOn)return;window.__cotadorOn=1;
var APP=window.App;
var CATS=["alimentos-congelados/acai-e-fruta-congelada","alimentos-congelados/bacalhau-cong","alimentos-congelados/batatas-food","alimentos-congelados/batatas-varejo","alimentos-congelados/bovino-cong","alimentos-congelados/bovino-miudos-cong","alimentos-congelados/cordeiro","alimentos-congelados/frango-e-miudos-em-bandeja","alimentos-congelados/frangos-cong","alimentos-congelados/frangos-miudos-cong","alimentos-congelados/gelo-saborizado","alimentos-congelados/industrializado-cong","alimentos-congelados/kit-festa","alimentos-congelados/linha-festa-cong","alimentos-congelados/pao-de-hamburguer","alimentos-congelados/pao-de-queijo","alimentos-congelados/pescados","alimentos-congelados/polpas-de-frutas","alimentos-congelados/sobremesas","alimentos-congelados/suinos-cong","alimentos-congelados/veganos-congelado","alimentos-congelados/vegetais","alimentos-refrigerados/bacalhau-resf","alimentos-refrigerados/bebidas-resf","alimentos-refrigerados/bovino-resf","alimentos-refrigerados/industrializado-resf","alimentos-refrigerados/laticinios","alimentos-refrigerados/laticinios-queijos","alimentos-refrigerados/margarinas","alimentos-refrigerados/massas","alimentos-refrigerados/pao-alho","alimentos-refrigerados/suinos-resf-e-salgados","alimentos-secos/aperitivos","alimentos-secos/azeites","alimentos-secos/bebidas-temp-ambiente","alimentos-secos/conservas","alimentos-secos/culinaria-oriental","alimentos-secos/gorduras","alimentos-secos/laticinios-secos","alimentos-secos/mercearia","alimentos-secos/molhostempero","alimentos-secos/produtos-adicionais-maria-acai","alimentos-secos/veganos-seco","descartaveis/culinaria-oriental","descartaveis/descartaveis","alimentos-congelados","alimentos-refrigerados","alimentos-secos","descartaveis"];
var KEY='cotador_catalogo_v1',PKEY='cotador_promos_v1';
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
var CAT=null;try{CAT=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
var PROMOS=[];try{PROMOS=JSON.parse(localStorage.getItem(PKEY)||'[]')}catch(e){}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(s){var m=String(s||'').match(/R\$\s*([\d.]+,\d{2})/);return m?m[1]:''}
function sp(s){return String(s||'').replace(/\s+/g,' ').trim()}
function hoje(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function fmt(v){var n=parseFloat(String(v).replace(/\./g,'').replace(',','.'));return isNaN(n)?'':n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
var logado=/\/sair/.test(document.documentElement.innerHTML)&&!document.querySelector('input[name="senha"]');

/* ---------- leitura do site ---------- */
function parseCards(doc){var out=[];doc.querySelectorAll('.product-card').forEach(function(c){var n=c.querySelector('.product-card__name');if(!n)return;var name=sp(n.textContent);var t=sp(c.textContent);var cm=t.match(/C[óo]digo:\s*(\d+)/);
 var opts=[].map.call(c.querySelectorAll('select option'),function(o){return sp(o.textContent)});
 var tiers=[];var re=/(De (\d+) a \d+|A partir de (\d+)):\s*R\$\s*([\d.]+,\d{2})(\s*Unidade:\s*R\$\s*([\d.]+,\d{2}))?/g,m;while(m=re.exec(t)){var tx=(m[2]||m[3])+'cx '+(m[6]||m[4]);if(tiers.indexOf(tx)<0)tiers.push(tx)}
 out.push({cod:cm?cm[1]:name,desc:name,opts:opts,tiers:tiers,promo:/PROMO/i.test(t),esg:/esgotad|indispon/i.test(t)});});return out;}
async function getPage(path){for(var k=0;k<4;k++){try{var r=await fetch('/'+path,{credentials:'include'});var h=await r.text();if(h.length>5000){if(/name="senha"/.test(h)&&!/\/sair/.test(h))throw new Error('login');var d=new DOMParser().parseFromString(h,'text/html');if(/\/sair/.test(h)||d.querySelector('.product-card'))return d;}}catch(e){if(e.message==='login')throw e;}await sleep(15000*(k+1));}return null;}
var atualizando=false;
async function atualizar(){if(atualizando)return;atualizando=true;try{APP&&APP.awake(true)}catch(e){}
 var map={},n=0,total=CATS.length,falhas=0;$('upd').style.display='';$('up').disabled=true;
 try{for(var i=0;i<CATS.length;i++){for(var p=1;p<=40;p++){prog(i,total,n);var d=await getPage(CATS[i]+(p>1?'?page='+p:''));if(!d){falhas++;break;}var cards=parseCards(d),novos=0;cards.forEach(function(x){if(!map[x.cod]){map[x.cod]=x;n++;novos++}});await sleep(2200);if(!novos)break;}}
  if(n>50){CAT={em:new Date().toISOString(),itens:Object.keys(map).map(function(k){return map[k]}),falhas:falhas};try{localStorage.setItem(KEY,JSON.stringify(CAT))}catch(e){}prep();}
  $('updt').textContent=n>50?'Preços atualizados: '+n+' produtos.':'Não consegui atualizar agora. Tente mais tarde.';
 }catch(e){$('updt').textContent=e.message==='login'?'Você saiu da conta do site. Toque em "Site" e entre de novo.':'Erro ao atualizar: '+e.message}
 $('pbar').style.width='100%';setTimeout(function(){$('upd').style.display='none'},4000);atualizando=false;$('up').disabled=false;try{APP&&APP.awake(false)}catch(e){}info();}
function prog(i,t,n){$('pbar').style.width=(100*i/t)+'%';$('updt').textContent='Atualizando preços… '+Math.round(100*i/t)+'% ('+n+' produtos). Pode usar o app enquanto isso.'}

/* ---------- busca ---------- */
var STOP={};'de da do das dos para com sem em e a o as os um uma tipo pct pc cx fd bd un kg g gr grs lt l ml und unid peca pacote caixa fardo balde lata bag sache c s po pre frita prefrita palito'.split(' ').forEach(function(w){STOP[w]=1});
var SYN={fgo:'frango',muzzarela:'mucarela',muzz:'mucarela',mussarela:'mucarela',mozarela:'mucarela',muzarela:'mucarela',req:'requeijao',q:'queijo',tom:'tomate',bov:'bovino',desf:'desfiado',fat:'fatiado',fatias:'fatiado',fatiada:'fatiado',cong:'congelado',resf:'resfriado',env:'envelopado',talharini:'talharim',talharine:'talharim',spaghetti:'espaguete',nuggets:'nugget',suina:'suino',bovina:'bovino',batatas:'batata',files:'file',ling:'linguica',catupyry:'catupiry',calab:'calabresa',lomb:'lombo',azeitonas:'azeitona',parmezao:'parmesao'};
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/leite\s+(em\s+)?po\b/g,' xleitepo ').replace(/s\/\s*coxa/g,' sobrecoxa ').replace(/c\/\s*/g,' com ').replace(/s\/\s*/g,' sem ').replace(/[^a-z0-9]+/g,' ')}
function toks(s){return norm(s).split(' ').filter(function(w){return w&&!/^\d/.test(w)&&!STOP[w]}).map(function(w){return SYN[w]||w})}
function tm(a,b){if(a===b)return true;var s=a.length<b.length?a:b,l=a.length<b.length?b:a;return s.length>=5&&l.indexOf(s)===0}
function prep(){VOC=null;if(CAT)CAT.itens.forEach(function(p){p.tok=toks(p.desc)})}
prep();
function promoDe(p){var h=hoje();for(var i=PROMOS.length-1;i>=0;i--){var x=PROMOS[i];if(x.cod===p.cod&&(!x.ate||x.ate>=h))return x}return null}
function savePromos(){try{localStorage.setItem(PKEY,JSON.stringify(PROMOS))}catch(e){}}
function preco0(p){var o=p.opts[0]||'';var emb=(o.match(/^([A-Z]+\/[\d,]+)/)||[])[1]||'';var all=o.match(/R\$\s*[\d.]+,\d{2}/g)||[];var tot=money(all[0]),un=money(all[1]||'');return{emb:emb,tot:tot,un:un||tot}}
function num(v){if(v==null)return null;var n=parseFloat(String(v).replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'));return isNaN(n)?null:n}
function br(n){return n==null?'':n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
var TLAB={CX:'cx',FD:'fd',BD:'balde',UN:'un',PC:'pç',PT:'pct',LT:'lt',SC:'sc',KG:'kg'};
function toKg(sz,u){u=(u||'').toUpperCase();if(/^KG/.test(u))return[sz,'kg'];if(/^G/.test(u))return[sz/1000,'kg'];if(/^ML/.test(u))return[sz/1000,'L'];if(/^L/.test(u))return[sz,'L'];return null}
function base(p){var o=p.opts[0]||'';var em=o.match(/^([A-Z]+)\/([\d,]+)/);var T=em?em[1]:'',Q=em?num(em[2]):1,Qs=em?em[2]:'1';var all=o.match(/R\$\s*[\d.]+,\d{2}/g)||[];var tot=num(all[0]),un=all[1]?num(all[1]):null;if(un!=null&&Math.abs(un-tot)<0.005)un=null;return{T:T,Q:Q,Qs:Qs,tot:tot,un:un}}
function calc(p){var b=base(p),d=p.desc.toUpperCase();var pr=promoDe(p),pv=pr?num(pr.preco):null;var b0=b.un!=null?b.un:b.tot;if(pv!=null&&b0&&(pv<0.4*b0||pv>2.5*b0)){pv=null;pr=null}
 var m1=d.match(/(\d+)\s*X\s*(\d+(?:[.,]\d+)?)\s*(KG|GRS?|G|LTS?|L|ML)?(?![A-Z])/);var n1=m1?+m1[1]:0,s1=m1?num(m1[2]):0,w1=m1&&m1[3]?toKg(s1,m1[3]):null;
 var m2=null,re=/(\d+(?:,\d+)?)\s*(KG|GRS?|G|LTS?|L|ML)\b/g,mm;while(mm=re.exec(d)){if(!/X\s*$/.test(d.slice(0,mm.index)))m2=mm}var w2=m2?toKg(num(m2[1]),m2[2]):null;
 var lab=TLAB[b.T]||(b.T||'').toLowerCase(),ex=[],main,uni='';
 if(b.un!=null){var v=pv!=null?pv:b.un;var kg=/,/.test(b.Qs)||b.T==='PC'||b.T==='PT'||(m1&&Math.abs(b.Q-n1*(w1?w1[0]:s1))<0.01&&(!w1||w1[1]==='kg'))||(!m1&&b.Q>=5)||(!m1&&/KG\b/.test(d));
  if(kg){main=v;uni='kg';ex.push(lab+' '+b.Qs+'kg '+br(v*b.Q))}
  else{main=v;uni='un';if(w1){ex.push(br(v/w1[0])+'/'+w1[1])}ex.push(lab+' c/'+b.Qs+' '+br(v*b.Q))}}
 else{var v2=pv!=null?pv:b.tot;
  if(m1&&n1>1&&!(/^(UN|PC|PT|LT|BD|SC)$/.test(b.T)&&b.Q===1)){var pu=v2/n1;if(w1){main=v2/(n1*w1[0]);uni=w1[1];if(Math.abs(pu-main)>=0.005)ex.push('un '+br(pu))}else{main=pu;uni='un'}ex.push(lab+' c/'+n1+' '+br(v2))}
  else if(m1&&w1){main=v2/w1[0];uni=w1[1];ex.push((lab||'un')+' '+br(v2))}
  else if(w2&&w2[0]>0){main=v2/w2[0];uni=w2[1];ex.push((lab||'un')+' '+br(v2))}
  else{main=v2;uni=''}}
 return{main:main,uni:uni,ex:ex,pr:pr,b0:b0}}
function preco0(p){var c=calc(p);return{un:br(c.main)}}
function preco(p){var c=calc(p);return{un:br(c.main),pr:c.pr}}
function unum(p){var c=calc(p);return c.main==null?1e9:c.main}
function faixas(p){var c=calc(p);return c.pr?(c.pr.faixas?[c.pr.faixas]:[]):p.tiers}
var VOC=null;function vocab(){if(VOC)return VOC;VOC={};if(CAT)CAT.itens.forEach(function(p){p.tok.forEach(function(t){VOC[t]=1})});return VOC}
var PSKIP={file:1,filezinho:1,queijo:1},QSKIP={macarrao:1,massa:1},ALWAYS={seco:1,ralado:1,condensado:1,xleitepo:1},DIFF=['condensado','culinario','aveia'];
var CLEAN=/(sanitaria|lixo|toalha|detergente|esponja|desinfetante|multiuso|bombril|sabao|alcool|papel)/;
function pheads(p){var t=p.tok;return PSKIP[t[0]]&&t[1]?[t[0],t[1]]:[t[0]]}
function search(q){if(CLEAN.test(norm(q)))return[];var qt=toks(q).filter(function(v,i,a){return a.indexOf(v)===i});if(!qt.length||!CAT)return[];var qh=QSKIP[qt[0]]&&qt[1]?[qt[0],qt[1]]:[qt[0]];var V=vocab();var res=[];
CAT.itens.forEach(function(p){if(!p.tok||!p.tok.length)return;var ph=pheads(p);if(!qh.some(function(a){return ph.some(function(b){return tm(a,b)})}))return;if(DIFF.some(function(d){return p.tok.indexOf(d)>=0&&qt.indexOf(d)<0}))return;
var miss=qt.filter(function(t){return !p.tok.some(function(x){return tm(t,x)})});var full=!miss.length;
if(!full&&miss.some(function(t){return ALWAYS[t]||(V[t]&&!QSKIP[t])}))return;
res.push({p:p,sc:(full?1:0.5)-(p.esg?0.3:0),full:full,n:qt.length,pr:(p.promo||promoDe(p))?1:0,u:unum(p)})});
res.sort(function(a,b){return b.sc-a.sc||b.pr-a.pr||a.u-b.u});var f=res.filter(function(r){return r.full});return f.length?f.slice(0,8):res.slice(0,3)}
function nice(d){return String(d).toLowerCase().replace(/(^|[\s(\/])([a-zà-ú])/g,function(m,a,b){return a+b.toUpperCase()}).replace(/\b(Kg|Gr|Ml|Lt|Cx|Fd|Bd|Pc|Pct|Un|De|Da|Do|Com|Sem|E)\b/g,function(s){return s.toLowerCase()}).replace(/^./,function(c){return c.toUpperCase()})}
function linha(p){var c=calc(p);var s=nice(p.desc)+' *'+br(c.main)+'*'+(c.uni?' '+c.uni:'');if(c.ex.length)s+=' ('+c.ex.join(' · ')+')';var f=faixas(p);if(f.length)s+=' ('+f.join(' · ')+')';return s}

/* ---------- tela ---------- */
var host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:2147483647';var root=host.attachShadow({mode:'open'});document.body.appendChild(host);
var fab=document.createElement('button');fab.textContent='Cotar';fab.style.cssText='position:fixed;right:16px;bottom:20px;z-index:2147483646;background:#ffe600;color:#111;border:0;border-radius:28px;padding:16px 24px;font:700 17px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);display:none';document.body.appendChild(fab);
root.innerHTML='<style>*{box-sizing:border-box;min-width:0;font-family:system-ui,-apple-system,sans-serif;-webkit-tap-highlight-color:transparent}.bg{position:absolute;inset:0;background:#f4f4f1;color:#111;overflow:auto;-webkit-overflow-scrolling:touch;padding-bottom:96px}.top{position:sticky;top:0;background:#111;color:#fff;display:flex;gap:6px;align-items:center;padding:10px 12px;z-index:3}.top b{font-size:19px;flex:1}button{font:inherit;font-size:16px;min-height:48px;padding:0 16px;border-radius:10px;border:1px solid #ccc;background:#fff;color:#111}.top button{background:#2a2a2a;color:#fff;border:0;min-height:40px;font-size:14px;padding:0 12px}.big{width:100%;min-height:60px;font-size:18px;font-weight:700;background:#111;color:#fff;border:0}.acc{background:#ffe600;border:0;font-weight:700;color:#111}.w{padding:14px;display:flex;flex-direction:column;gap:12px;max-width:760px;margin:0 auto}textarea,input{width:100%;font:inherit;font-size:16px;border:1px solid #ccc;border-radius:10px;padding:12px;background:#fff;color:#111}.h{font-size:14px;color:#666}.card{background:#fff;border-radius:14px;padding:12px}.q{font-weight:700;font-size:16px}.op{display:flex;gap:10px;width:100%;text-align:left;align-items:flex-start;margin-top:8px;padding:10px;height:auto;border-radius:10px}.op[aria-pressed=true]{background:#fffbd1;border-color:#111}.ck{flex:none;width:22px;height:22px;border:2px solid #bbb;border-radius:6px;margin-top:1px}.op[aria-pressed=true] .ck{background:#111;border-color:#111}.pr{margin-left:auto;font-weight:700;white-space:nowrap;font-size:16px}.sub{display:block;font-size:12px;color:#666;margin-top:2px}.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bot{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #ddd;padding:10px 12px;display:flex;gap:8px;z-index:3}.bot button{flex:1;min-height:56px;font-size:17px}.wa{background:#25d366;color:#fff;border:0;font-weight:700}#upd{background:#fff8bf;padding:10px 14px;font-size:14px}.bar{height:6px;background:#e7e2a6;border-radius:3px;overflow:hidden;margin-top:6px}.bar i{display:block;height:100%;background:#111;width:0}.none{color:#999;font-size:14px;margin-top:6px}details summary{cursor:pointer;color:#666;font-size:14px}.pv td,.pv th{padding:6px 4px;border-bottom:1px solid #eee;font-size:14px;text-align:left;vertical-align:top}.pv input{padding:6px;font-size:15px;width:84px}</style>'+
'<div class="bg" id="bg"><div class="top"><b>Cotação</b><button id="tp">Preços e promoções</button><button id="ts">Site</button></div><div id="upd" style="display:none"><span id="updt"></span><div class="bar"><i id="pbar"></i></div></div>'+
'<div class="w" id="vc"><div class="h" id="st"></div><button class="big" id="paste">Colar mensagem do cliente</button><div class="h" style="text-align:center">ou no WhatsApp: segure a mensagem → Compartilhar → Cotação</div><details id="dm"><summary>Ver / editar a mensagem</summary><textarea id="msg" rows="7" placeholder="Mensagem do cliente"></textarea><button id="go" style="margin-top:8px;width:100%">Procurar de novo</button></details><div class="h" id="gh"></div><div id="its" style="display:flex;flex-direction:column;gap:10px"></div><details id="dout"><summary>Ver a cotação pronta</summary><textarea id="out" rows="14"></textarea></details></div>'+
'<div class="w" id="vt" style="display:none"><div class="card"><b>Preços do site</b><div id="ci" class="h" style="margin:6px 0"></div><button id="up" style="width:100%">Atualizar preços agora</button><div class="h" style="margin-top:6px">O app atualiza sozinho uma vez por dia quando você abre.</div></div>'+
'<div class="card"><b>Promoção da semana (print)</b><div class="h" style="margin:6px 0">Escolha o print da tabela de promoção. O app lê os códigos e preços para você conferir. Também dá para compartilhar o print direto do WhatsApp com o app.</div><button class="big" id="pick">Ler print de promoção</button><div id="ocr"></div></div>'+
'<div class="card"><b>Adicionar promoção na mão</b><div class="row" style="margin-top:8px"><input id="pc" inputmode="numeric" placeholder="Código" style="flex:1 1 100px"><input id="pp" inputmode="decimal" placeholder="Preço" style="flex:1 1 100px"></div><div class="h" id="pn" style="margin-top:4px"></div><input id="pf" placeholder="Faixas, se tiver (ex: 3cx 14,39 · 5cx 14,19)" style="margin-top:8px"><div class="row" style="margin-top:8px"><label class="h">Vale até <input id="pa" type="date" style="width:auto"></label><button id="padd" class="acc">Adicionar</button></div></div>'+
'<div class="card"><b>Promoções ativas</b><div id="pl"></div></div></div>'+
'<div class="bot" id="bot"><button id="cp">Copiar</button><button class="wa" id="wa">Enviar no WhatsApp</button></div></div>';
function $(s){return root.getElementById(s)}
var NID=0;
function rotulo(el){if(el.id==='out')return'Editar cotação';if(el.id==='msg')return'Mensagem do cliente';if(el.dataset&&el.dataset.s!=null)return'Procurar outro produto';if(el.id==='pc')return'Código do produto';if(el.id==='pp'||(el.dataset&&el.dataset.op!=null))return'Preço';if(el.id==='pf')return'Faixas (ex: 3cx 14,39 · 5cx 14,19)';return el.placeholder||'Digite'}
function editarNativo(e){if(!APP||!APP.prompt)return;var el=e.target;if(!el||!el.tagName)return;var tg=el.tagName.toLowerCase();var ty=(el.getAttribute('type')||'text').toLowerCase();if(!(tg==='textarea'||(tg==='input'&&/^(text|search|number|tel)$/.test(ty))))return;e.preventDefault();e.stopPropagation();try{el.blur()}catch(x){}if(!el.dataset.nid)el.dataset.nid='n'+(++NID);var num=el.getAttribute('inputmode')==='decimal'||el.getAttribute('inputmode')==='numeric';APP.prompt(rotulo(el),el.value||'',el.dataset.nid,tg==='textarea',num)}
root.addEventListener('click',editarNativo,true);
window.__nativeSet=function(nid,txt){var el=root.querySelector('[data-nid="'+nid+'"]');if(!el)return;el.value=txt;el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));if(el.id==='msg'&&typeof parse==='function')parse()};
var view='c';
function show(v){view=v;$('vc').style.display=v==='c'?'':'none';$('vt').style.display=v==='t'?'':'none';$('bot').style.display=v==='c'?'':'none';$('bg').scrollTop=0;if(v==='t')plist()}
function abrir(){host.style.display='';fab.style.display='none'}
function fechar(){host.style.display='none';fab.style.display=logado?'':'none'}
fab.onclick=abrir;
$('ts').onclick=fechar;$('tp').onclick=function(){show(view==='t'?'c':'t');$('tp').textContent=view==='t'?'Voltar à cotação':'Preços e promoções'};
function info(){var t=CAT?CAT.itens.length+' produtos · preços de '+new Date(CAT.em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Ainda sem preços.';$('st').textContent=t;$('ci').textContent=t}
info();
$('up').onclick=atualizar;
window.__cotadorBack=function(){if(host.style.display==='none'){if(!logado)return false;abrir();return true}if(view==='t'){show('c');$('tp').textContent='Preços e promoções';return true}return false};

/* ---------- cotação ---------- */
var L=[];
function isHeader(l){var t=l.replace(/[^A-Za-zÀ-ú\s]/g,'').trim();return !t||(t===t.toUpperCase()&&/[A-Z]/.test(t)&&!/^[•\-*·–]/.test(l.trim()))}
function parse(){if(!CAT){$('gh').textContent='Aguarde: carregando os preços do site pela primeira vez…';return}
 L=$('msg').value.replace(/\r/g,'').split('\n').map(function(l){var tr=l.trim();if(!tr)return{raw:l};var b=/^[•\-*·–]/.test(tr),w=tr.split(/\s+/).length;var ok=b||(!isHeader(tr)&&w<=6&&!/[:!?.]$/.test(tr)&&!/^(ol[aá]|bom dia|boa tarde|boa noite|segue|obrigad|agrade)/i.test(tr));if(!ok||isHeader(tr))return{raw:l};var item=tr.replace(/^[•\-*·–]\s*/,'');var o=search(item);var sel={};if(o[0]&&o[0].full&&(o[0].n>=2||o.length===1)&&o[0].sc>=0.99)sel[0]=1;return{raw:l,item:item,b:(tr.match(/^[•\-*·–]/)||['•'])[0],o:o,sel:sel,it:1}});render();build()}
function render(){var h='';L.forEach(function(x,i){if(!x.it)return;h+='<div class="card" data-i="'+i+'"><div class="q">'+esc(x.item)+'</div>'+(x.o.length?x.o.map(function(o,j){var c=calc(o.p);return'<button class="op" data-j="'+j+'" aria-pressed="'+(!!x.sel[j])+'"><span class="ck"></span><span>'+esc(nice(o.p.desc))+'<span class="sub">'+esc([c.pr?'PROMOÇÃO'+(c.pr.ate?' até '+c.pr.ate.split('-').reverse().slice(0,2).join('/'):''):(o.p.promo?'promoção no site':''),c.ex.join(' · '),faixas(o.p).join(' · '),o.p.esg?'ESGOTADO':''].filter(Boolean).join(' · '))+'</span></span><span class="pr">'+esc(br(c.main))+(c.uni?'<small> '+esc(c.uni)+'</small>':'')+'</span></button>'}).join(''):'<div class="none">Não tem no catálogo. Vai sem preço.</div>')+'<input data-s="'+i+'" placeholder="Procurar outro produto…" style="margin-top:8px;padding:10px"></div>'});$('its').innerHTML=h||'<div class="h">Nenhum item reconhecido na mensagem.</div>';var n=L.filter(function(x){return x.it}).length,s=L.filter(function(x){return x.it&&Object.keys(x.sel).length}).length;$('gh').textContent=n?n+' itens na lista · '+s+' já marcados · toque para marcar ou desmarcar opções':''}
root.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.op');if(!b)return;var x=L[+b.closest('.card').dataset.i],j=+b.dataset.j;if(x.sel[j])delete x.sel[j];else x.sel[j]=1;b.setAttribute('aria-pressed',!!x.sel[j]);build();var s=L.filter(function(x){return x.it&&Object.keys(x.sel).length}).length,n=L.filter(function(x){return x.it}).length;$('gh').textContent=n+' itens na lista · '+s+' marcados'});
var tmo;$('its').addEventListener('input',function(e){var i=e.target.dataset.s;if(i==null)return;clearTimeout(tmo);var v=e.target.value;tmo=setTimeout(function(){var x=L[+i];var keep=Object.keys(x.sel).map(function(j){return x.o[j]});var f=search(v).filter(function(o){return !keep.some(function(k){return k.p===o.p})});x.o=keep.concat(f);x.sel={};keep.forEach(function(_,k){x.sel[k]=1});render();var ni=root.querySelector('[data-s="'+i+'"]');ni.value=v;ni.focus();build()},400)});
function build(){var out=[];L.forEach(function(x){if(!x.it){out.push(x.raw);return}var ch=Object.keys(x.sel).map(Number).sort(function(a,b){return a-b}).map(function(j){return x.o[j].p});if(!ch.length){out.push(x.raw);return}if(out.length&&out[out.length-1].trim()!=='')out.push('');out.push(x.b+' '+linha(ch[0]));ch.slice(1).forEach(function(p){out.push('');out.push(linha(p))});out.push('')});$('out').value=out.join('\n').replace(/\n{3,}/g,'\n\n').trim()}
function carregar(t){if(!t)return;$('msg').value=t;show('c');abrir();parse();$('bg').scrollTop=0}
$('paste').onclick=function(){var t='';try{t=APP?APP.paste():''}catch(e){}if(t){carregar(t)}else{$('dm').open=true;$('msg').focus();$('gh').textContent='Cole a mensagem no quadro acima e toque em "Procurar de novo".'}};
$('go').onclick=parse;
function texto(){if(!L.length)return'';return $('out').value}
$('cp').onclick=function(){var t=texto();if(!t){$('gh').textContent='Cole uma mensagem primeiro.';return}if(APP)APP.copy(t);else navigator.clipboard&&navigator.clipboard.writeText(t)};
$('wa').onclick=function(){var t=texto();if(!t){$('gh').textContent='Cole uma mensagem primeiro.';return}if(APP)APP.share(t);else location.href='https://wa.me/?text='+encodeURIComponent(t)};
window.__cotadorShared=function(){try{var t=APP&&APP.shared();if(t)carregar(t)}catch(e){}};

/* ---------- promoções ---------- */
function findCod(c){return CAT&&CAT.itens.filter(function(p){return p.cod===String(c).trim()})[0]}
function plist(){var h=hoje();PROMOS=PROMOS.filter(function(x){return !x.ate||x.ate>=h});savePromos();$('pl').innerHTML=PROMOS.length?PROMOS.map(function(x,i){var p=findCod(x.cod);return'<div style="display:flex;gap:8px;align-items:center;border-top:1px solid #eee;padding:8px 0"><div style="flex:1"><b>'+esc(x.preco)+'</b> · '+esc(p?nice(p.desc):'cód. '+x.cod)+'<span class="sub">cód. '+esc(x.cod)+(x.faixas?' · '+esc(x.faixas):'')+(x.ate?' · até '+esc(x.ate.split('-').reverse().join('/')):'')+'</span></div><button data-pd="'+i+'" style="min-height:40px">Apagar</button></div>'}).join(''):'<div class="h" style="margin-top:6px">Nenhuma promoção ativa.</div>'}
$('pc').addEventListener('input',function(){var p=findCod($('pc').value);$('pn').textContent=p?nice(p.desc)+' · hoje '+preco0(p).un:($('pc').value?'Código não encontrado.':'')});
$('padd').onclick=function(){var c=$('pc').value.trim(),v=fmt($('pp').value);if(!c||!v){$('pn').textContent='Preencha o código e o preço.';return}PROMOS.push({cod:c,preco:v,faixas:$('pf').value.trim(),ate:$('pa').value||''});savePromos();$('pc').value='';$('pp').value='';$('pf').value='';$('pn').textContent='Promoção adicionada.';plist()};
$('pl').addEventListener('click',function(e){var i=e.target.dataset&&e.target.dataset.pd;if(i==null)return;PROMOS.splice(+i,1);savePromos();plist()});
$('pick').onclick=function(){if(APP)APP.pickImage()};
var OCR=[];
window.__cotadorOCRstart=function(){abrir();show('t');$('tp').textContent='Voltar à cotação';$('ocr').innerHTML='<div class="h" style="margin-top:8px">Lendo o print…</div>'};
window.__cotadorOCR=function(json){abrir();show('t');$('tp').textContent='Voltar à cotação';var lines;try{lines=typeof json==='string'?JSON.parse(json):json}catch(e){lines=null}
 if(!lines||!lines.length){$('ocr').innerHTML='<div class="h" style="margin-top:8px;color:#b42318">Não consegui ler esse print. Tente um print mais nítido ou adicione na mão.</div>';return}
 var hs=lines.map(function(l){return l.h}).sort(function(a,b){return a-b});var mh=hs[Math.floor(hs.length/2)]||20;
 lines.sort(function(a,b){return a.y-b.y});var rows=[];lines.forEach(function(l){var r=rows[rows.length-1];if(r&&Math.abs(l.y-r.y)<mh*0.6){r.l.push(l)}else rows.push({y:l.y,l:[l]})});
 var all=lines.map(function(l){return l.t}).join(' ');var ate='';var dm=all.match(/(\d{1,2})\/(\d{1,2})(?!.*\d{1,2}\/\d{1,2})/);if(dm&&/at[eé]|entrega|validade/i.test(all)){var d=new Date();var y=d.getFullYear();var mm=+dm[2],dd=+dm[1];if(mm<d.getMonth()+1-6)y++;ate=y+'-'+('0'+mm).slice(-2)+'-'+('0'+dd).slice(-2)}
 if(!ate){var d2=new Date();d2.setDate(d2.getDate()+7);ate=hoje(d2)}
 OCR=[];rows.forEach(function(r){var t=r.l.sort(function(a,b){return a.x-b.x}).map(function(l){return l.t}).join(' ');var cm=t.match(/^\s*(\d{3,6}(?:\s*\/\s*\d{3,6})?)\b/);if(!cm)return;var codes=cm[1].split('/').map(function(s){return s.trim()});var rest=t.slice(cm[0].length);
  var fx=[],m,re=/(?<![\w,.])(\d{1,2})\s*cx[s]?\s*(\d{1,3}(?:\.\d{3})*,\d{1,2})/gi;while(m=re.exec(rest))fx.push((+m[1])+'cx '+m[2]);var semfx=rest.replace(/(?<![\w,.])(\d{1,2})\s*cx[s]?\s*(\d{1,3}(?:\.\d{3})*,\d{1,2})/gi,' ');
  semfx=semfx.replace(/\bcom\b/gi,' ').replace(/\s+$/,'');var nums=semfx.match(/(?:^|[^\w,.])(\d{1,3}(?:\.\d{3})*,\d{1,2})(?![\w,])/g)||[];var two=nums.filter(function(x){return /,\d{2}$/.test(x)});var last;if(two.length)last=two[two.length-1];else if(nums.length)last=nums[nums.length-1];else{var mi=semfx.match(/(?:^|\s)(\d{1,4})\s*$/);if(!mi)return;last=mi[1]}var pr=fmt(String(last).replace(/^[^\d]+/,''));
  codes.forEach(function(c){var p=findCod(c);var b0=p?calc(p).b0:null,pn=num(pr);var susp=!!(p&&b0&&pn&&(pn<0.5*b0||pn>1.6*b0));OCR.push({cod:c,preco:pr,faixas:fx.join(' · '),desc:p?nice(p.desc):sp(semfx.replace(/R\$.*$/,'')).slice(0,60),ok:!!p,on:!!p&&!susp,susp:susp,atual:p?br(b0):''})})});
 if(!OCR.length){$('ocr').innerHTML='<div class="h" style="margin-top:8px;color:#b42318">Não achei códigos e preços nesse print.</div>';return}
 $('ocr').innerHTML='<div class="h" style="margin:8px 0">Li '+OCR.length+' produtos. Confira os preços com o print (dá para corrigir) e desmarque o que não quiser.</div><table class="pv" style="width:100%;border-collapse:collapse"><tr><th></th><th>Produto</th><th>Preço</th></tr>'+OCR.map(function(o,i){return'<tr><td><input type="checkbox" data-oc="'+i+'" '+(o.on?'checked':'')+' style="width:22px;height:22px"></td><td>'+esc(o.desc)+'<span class="sub">cód. '+esc(o.cod)+(o.ok?' · hoje '+esc(o.atual):' · não está no catálogo')+(o.susp?'<b style="color:#b42318"> · confira: preço muito diferente</b>':'')+(o.faixas?' · '+esc(o.faixas):'')+'</span></td><td><input data-op="'+i+'" value="'+esc(o.preco)+'" inputmode="decimal"></td></tr>'}).join('')+'</table><label class="h" style="display:block;margin:10px 0">Vale até <input id="oate" type="date" value="'+ate+'" style="width:auto"></label><button class="big acc" id="osave" style="color:#111">Salvar promoções</button>'};
$('ocr').addEventListener('change',function(e){var i=e.target.dataset.oc;if(i!=null)OCR[+i].on=e.target.checked;var j=e.target.dataset.op;if(j!=null)OCR[+j].preco=fmt(e.target.value)||OCR[+j].preco});
$('ocr').addEventListener('click',function(e){if(e.target.id!=='osave')return;var ate=$('oate').value;var n=0;OCR.forEach(function(o){if(o.on&&o.preco){PROMOS.push({cod:o.cod,preco:o.preco,faixas:o.faixas,ate:ate});n++}});savePromos();$('ocr').innerHTML='<div class="h" style="margin-top:8px"><b>'+n+' promoções salvas.</b> Já valem nas cotações.</div>';plist()});

/* ---------- início ---------- */
if(!logado){host.style.display='none';var bn=document.createElement('div');bn.textContent='Cotação: entre com seu e-mail e senha do Frigocenter. Depois disso o app abre sozinho.';bn.style.cssText='position:fixed;left:0;right:0;top:0;z-index:2147483646;background:#ffe600;color:#111;font:600 15px system-ui,sans-serif;padding:12px 14px;text-align:center';document.body.appendChild(bn);
 var lk=[].filter.call(document.querySelectorAll('a'),function(a){return /\/entrar/.test(a.getAttribute('href')||'')})[0];if(!/\/entrar/.test(location.pathname)&&lk&&!document.querySelector('input[name="senha"]'))location.href=lk.href;
 return}
abrir();show('c');
window.__cotadorShared();
try{if(APP){var pend=APP.ocrResult();if(pend&&pend!=='[]')window.__cotadorOCR(pend)}}catch(e){}
if(!CAT||(Date.now()-new Date(CAT.em).getTime())>20*3600*1000)setTimeout(atualizar,800);
})();
