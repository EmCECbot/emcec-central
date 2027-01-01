// Telas de leitura do ScienceFlow. Nenhum texto de artigo fica neste arquivo: tudo vem do banco, com login.
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=d=>d?new Date(d+'T12:00:00').toLocaleDateString('pt-BR'):'Sem data';
const doi=d=>/^10\.\d{4,9}\/\S+$/.test(d||'')?'https://doi.org/'+encodeURI(d):'';
const btn=(l,act,cls='')=>`<button class="${cls}" data-act="${E(act)}">${E(l)}</button>`;
const link=(d,l)=>doi(d)?`<a class="source-link" href="${E(doi(d))}" target="_blank" rel="noopener noreferrer">${E(l)}</a>`:'';
function mindmap(a){const m=a.map,pos=[[1,1],[1,2],[1,3],[3,1],[3,2],[3,3]],k=['','','k','k','w',''];
 return `<div class="mapa"><svg aria-hidden="true"></svg><div class="mgrid"><div class="mc"><img src="simbolo.png" alt=""><b>${E(m.center[0])}</b><span>${E(m.center[1])}</span></div>${m.branches.map((b,i)=>`<div class="mb ${k[i]}" style="grid-column:${pos[i][0]};grid-row:${pos[i][1]}"><h4>${E(b.t)}</h4><strong>${E(b.big)}</strong><ul>${b.b.map(x=>`<li>${E(x)}</li>`).join('')}</ul></div>`).join('')}</div><p class="take">${E(m.take)}<small>ScienceFlow · ${E(a.journal)} ${E(a.publicationDate.slice(0,4))} · DOI ${E(a.doi)}</small></p></div>`}
function ribbons(){for(const box of document.querySelectorAll('.mapa')){const svg=box.querySelector('svg'),R=box.getBoundingClientRect(),c=box.querySelector('.mc').getBoundingClientRect();if(!R.width)continue;
 svg.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);const cx=c.left+c.width/2-R.left,cy=c.top+c.height/2-R.top,wide=box.clientWidth>760;
 svg.innerHTML='<defs><linearGradient id="rb"><stop stop-color="#a5f0d0"/><stop offset=".5" stop-color="#4fc09c"/><stop offset="1" stop-color="#a5f0d0"/></linearGradient></defs>'+[...box.querySelectorAll('.mb')].map(e=>{const r=e.getBoundingClientRect(),left=r.left+r.width/2-R.left<cx;
  if(wide){const x=(left?r.right:r.left)-R.left+(left?-6:6),y=r.top+r.height/2-R.top,mx=(x+cx)/2;return `<path fill="url(#rb)" d="M${cx} ${cy-16}C${mx} ${cy-16} ${mx} ${y-3} ${x} ${y-3}L${x} ${y+3}C${mx} ${y+3} ${mx} ${cy+16} ${cx} ${cy+16}Z"/>`}
  const x=r.left+r.width/2-R.left,y=r.top-R.top+8;return `<path fill="url(#rb)" d="M${cx-9} ${cy}C${cx-9} ${y-30} ${x-3} ${cy+60} ${x-3} ${y}L${x+3} ${y}C${x+3} ${cy+60} ${cx+9} ${y-30} ${cx+9} ${cy}Z"/>`}).join('')}}
const fmt=v=>String(v.toFixed(2)).replace('.',',');
function forest(f){const [a,b]=f.axis.map(Math.log),X=v=>Math.max(0,Math.min(100,(Math.log(v)-a)/(b-a)*100));
 return `<figure class="forest" role="img" aria-label="${E(f.rows.map(r=>`${r[0]}: ${fmt(r[1])}, de ${fmt(r[2])} a ${fmt(r[3])}`).join('; '))}">${f.rows.map(r=>`<div class="fr ${/^Combinado/.test(r[0])?'sum':''}"><span>${E(r[0])}</span><div class="ln"><u style="left:${X(1)}%"></u><i style="left:${X(r[2])}%;width:${X(r[3])-X(r[2])}%"></i><b style="left:${X(r[1])}%"></b></div><em>${fmt(r[1])}<small>${fmt(r[2])} a ${fmt(r[3])}</small></em></div>`).join('')}<div class="fr ax"><span></span><div class="ln">${f.ticks.map(t=>`<s style="left:${X(t)}%">${t}</s>`).join('')}</div><em></em></div><figcaption>${E(f.note)}</figcaption></figure>`}
const bars=f=>`<figure class="forest"><div class="bs">${f.bars.map((b,i)=>`<div><span>${E(b[0])}</span><div class="bt"><i class="${i?'':'on'}" style="width:${b[1]/f.max*100}%"></i></div><em>${E(b[2])}</em></div>`).join('')}</div><figcaption>${E(f.note)}</figcaption></figure>`;
const finding=a=>{const f=a.finding;return `<section class="finding"><div><div class="num">${E(f.value)}</div><p>${E(f.label)}</p></div><div>${f.rows?forest(f):bars(f)}</div></section>`};
const peso=x=>x?`<span class="weight ${x}">${x==='alto'?'Peso alto':'Peso médio'}</span>`:'';
const scroll=(h,r)=>`<div class="tablewrap"><table class="dt" style="min-width:${h.length>3?560:0}px"><thead><tr>${h.map(x=>`<th>${E(x)}</th>`).join('')}</tr></thead><tbody>${r.map(l=>`<tr>${l.map(x=>`<td>${E(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const src=s=>`<p class="src">Fonte: <a href="${E(doi(s.d))}" target="_blank" rel="noopener noreferrer">${E(s.t)}</a></p>`;
const B={p:b=>`<p>${E(b[1])}</p>`,h:b=>`<h4>${E(b[1])}</h4>`,ul:b=>`<ul class="dots">${b[1].map(x=>`<li>${E(x)}</li>`).join('')}</ul>`,
 ul2:b=>`<ul class="pairs">${b[1].map(x=>`<li><b>${E(x[0])}</b><p>${E(x[1])}</p>${peso(x[2])}</li>`).join('')}</ul>`,
 t:b=>scroll(b[1],b[2]),c:b=>`<aside class="concept"><small>Entenda o conceito — ScienceFlow</small><b>${E(b[1])}</b><p>${E(b[2])}</p>${b[3]?src(b[3]):''}</aside>`,
 forest:b=>forest(b[1]),q:b=>`<p class="sacada">${E(b[2])}</p>`,src:b=>src(b[1]),
 t4:b=>`<div class="p4">${b[1].map((x,i)=>`<div class="k${i}"><h4>${E(x[0])}</h4><p>${E(x[1])}</p></div>`).join('')}</div>`,
 cert:b=>`<div class="cert">${b[1].map(([t,n,l])=>`<div><b>${E(t)}</b><span class="dots4">${[1,2,3,4].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span><span class="meta">${E(l)}</span></div>`).join('')}</div><p class="meta">${E(b[2])}</p>`};
const blocks=l=>l.map(b=>B[b[0]](b)).join('');
const secs=l=>`<div class="doc">${l.map(([t,b])=>`<section><h3>${E(t)}</h3>${blocks(b)}</section>`).join('')}</div>`;
// rascunhos ainda no formato curto
const resumoDe=a=>a.resumo||a.parts.map(([t,l])=>[t,[['ul',l]]]);
const criticaDe=a=>a.critica||[['Leitura rápida',[['q','',a.verdict]]],['Problemas e falhas',[['ul2',a.problems]]],['Imprecisões',[['ul2',a.imprecisions]]],['Pontos fortes',[['ul2',a.strengths]]],['Quanto confiar',[['cert',a.certainty,'Fonte: '+a.certaintySource+'.']]]];
const praticaDe=a=>a.pratica||[['Para discutir com a equipe',[['ul2',a.practice]]],['Limites',[['p',a.caution]]]];
const fluxo=f=>`<section class="fluxo" role="img" aria-label="${E(f.alt)}"><h3>${E(f.title)}</h3>${f.levels.map(l=>`<div class="lv n${l.length}">${l.map(n=>`<div class="nd ${n.k||''}"><h4>${E(n.t)}</h4>${n.big?`<strong>${E(n.big)}</strong>`:''}<p>${E(n.b)}</p>${n.tag?`<small>${E(n.tag)}</small>`:''}</div>`).join('')}</div>`).join('')}</section>`;
const views={resumo:a=>finding(a)+secs(resumoDe(a)),critica:a=>secs(criticaDe(a)),
 pratica:a=>(a.aplic?`<section class="aplic"><span>Aplicabilidade</span><b>${E(a.aplic.label)}</b><p>${E(a.aplic.why)}</p></section>`:'')+secs(praticaDe(a)),
 mapa:a=>mindmap(a)+(a.fluxo?fluxo(a.fluxo):''),
 ficha:a=>`<div class="card stack">${citation(a)}<div>${link(a.doi,'Abrir o artigo original')}</div><p class="meta">Dados conferidos no PubMed (PMID ${E(a.pmid)}). O ScienceFlow publica análise própria e não hospeda o texto integral.</p></div>`};
const citation=a=>`<div class="citation-grid">${[['Título original',a.originalTitle],['Autores',a.authors],['Revista',a.journal],['Volume e páginas',a.volume],['Publicação online',date(a.publicationDate)],['Tipo de estudo',a.studyType],['População',a.population],['País ou centros',a.country],['DOI',a.doi],['PMID',a.pmid],['Licença',a.license],['Base da análise',a.access],['Integridade',a.integrity],['Fator de impacto',a.impact?`${a.impact} (${a.impactYear})`:'Não verificado'],['Edição ScienceFlow',date(a.date)],['Versão da análise',a.version]].map(([k,v])=>`<div><span class="meta">${k}</span><strong>${E(v||'Não informado')}</strong></div>`).join('')}</div>`;
const tabs=[['resumo','Resumo científico'],['critica','Análise crítica'],['pratica','O que muda na minha perfusão?'],['mapa','Mapa mental'],['ficha','Ficha do artigo']];
const mail=a=>`<div class="mail"><header><img src="scienceflow-logo.png" alt="ScienceFlow"></header><div class="in"><p class="meta">Assunto: <b>${E(a.emailSubject||'ScienceFlow | '+a.title)}</b></p><h2>${E(a.title)}</h2><p class="meta">${E(a.authors)}. ${E(a.journal)}, ${E(a.publicationDate.slice(0,4))}. DOI ${E(a.doi)}</p>${secs(resumoDe(a))}${btn('Acesse o ScienceFlow para ler a análise crítica, a aplicação prática e o mapa mental','critica:'+a.id,'dark')}<p class="meta">Você recebe porque assina o ScienceFlow. Gerenciar preferências.</p></div></div>`;
export {E,date,doi,btn,link,mindmap,ribbons,views,tabs,mail};
