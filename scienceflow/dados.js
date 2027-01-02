import {SUPABASE_URL,SUPABASE_KEY} from './config.js?v=8f0a4abb';
// Link de e-mail (confirmacao ou nova senha) volta com dados depois do #: guardar antes que a biblioteca limpe.
const volta=new URLSearchParams(location.hash.slice(1));
export const retorno={tipo:volta.get('type'),erro:volta.get('error_code')||volta.get('error')};
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{flowType:'implicit',detectSessionInUrl:true,persistSession:true}});
const base=location.origin+location.pathname;
export const st={user:null,profile:null,sub:null,cartao:null,pend:false,devolveu:false,pref:null,articles:[],favs:new Set()};
const ok=({data,error})=>{if(error)throw error;return data};
const COL='id,slug,title_pt,title_original,summary,authors,journal,doi,pmid,publication_online,volume,study_type,population,category,license,jif_value,jif_year,reading_time,status,edition_date,version';
const linha=r=>({uid:r.id,id:r.slug,title:r.title_pt,originalTitle:r.title_original,summary:r.summary,authors:r.authors,journal:r.journal,doi:r.doi,pmid:r.pmid,publicationDate:r.publication_online||'',volume:r.volume,studyType:r.study_type,population:r.population,category:r.category,license:r.license,impact:r.jif_value==null?'':String(r.jif_value),impactYear:r.jif_year||'',time:r.reading_time,status:r.status,date:r.edition_date||'',version:r.version});
export const editor=()=>['editor','admin'].includes(st.profile?.role);
export const dono=()=>st.profile?.role==='admin';
const vale=s=>['active','past_due','cancelled'].includes(s?.status)&&new Date(s.paid_through)>new Date();
export const acesso=()=>editor()||vale(st.sub);
// Com acesso sobrando, o cartao so e cobrado 1 dia antes do fim. O servidor decide; aqui e so para explicar.
export const inicioCartao=()=>st.sub?.status==='cancelled'&&st.sub.plan!=='vitalicio'&&new Date(st.sub.paid_through)-Date.now()>1728e5?new Date(new Date(st.sub.paid_through)-864e5):null;
// Mesma conta do servidor, em dias de Brasilia. Quem decide de verdade e o servidor.
const dia=d=>Math.floor((+new Date(d)-108e5)/864e5);
export const gratis=p=>['cortesia','vitalicio'].includes(p);
export const desiste=()=>!gratis(st.sub?.plan)&&vale(st.sub)&&!!st.sub.started_at&&!st.devolveu&&dia(Date.now())-dia(st.sub.started_at)<=7;
const limpa=()=>Object.assign(st,{user:null,profile:null,sub:null,pref:null,articles:[],favs:new Set()});
export async function carregar(){
 const {data:{session}}=await sb.auth.getSession();if(!session){limpa();return}
 const id=session.user.id;st.user=session.user;
 const [p,s,n,a,f]=await Promise.all([
  sb.from('profiles').select('id,name,role').eq('id',id).maybeSingle(),
  sb.from('subscriptions').select('plan,kind,amount_cents,status,started_at,paid_through,card_ready,first_charge_at').eq('profile_id',id).neq('status','expired').order('created_at',{ascending:false}).limit(20),
  sb.from('newsletter_preferences').select('enabled').eq('profile_id',id).maybeSingle(),
  sb.from('articles').select(COL).order('edition_date',{ascending:false,nullsFirst:false}).limit(500),
  sb.from('favorites').select('article_id')]).then(x=>x.map(ok));
 const antes=new Map(st.articles.map(x=>[x.id+x.version,x.cheio]));
 Object.assign(st,{profile:p,sub:s.find(x=>vale(x)&&x.plan==='vitalicio')||s.find(x=>['active','past_due'].includes(x.status)&&vale(x))||s.filter(x=>vale(x)&&!gratis(x.plan)).sort((a,b)=>new Date(b.paid_through)-new Date(a.paid_through))[0]||s.find(vale)||s.find(x=>!gratis(x.plan))||null,cartao:s.find(x=>x.status==='pending'&&x.card_ready)||null,pend:s.some(x=>x.status==='pending'&&x.kind!=='pix'&&!x.card_ready),pendPix:s.find(x=>x.status==='pending'&&x.kind==='pix')?.plan||'',devolveu:s.some(x=>x.status==='refunded'),pref:n,favs:new Set(f.map(x=>x.article_id)),articles:a.map(linha).map(x=>({...x,cheio:antes.get(x.id+x.version)}))});
}
export async function abrir(a){if(!a||a.cheio)return a;
 const d=ok(await sb.from('article_contents').select('content').eq('article_id',a.uid).maybeSingle());if(!d)return null;
 a.cheio={...d.content,...Object.fromEntries(Object.entries(a).filter(([k,v])=>k!=='cheio'&&v!==''&&v!=null))};return a}
export const entrar=async(email,password)=>ok(await sb.auth.signInWithPassword({email,password}));
// E-mail que ja tem conta confirmada: o Supabase responde sem identidades e nao envia link novo.
export const criar=async(name,email,password)=>{const d=ok(await sb.auth.signUp({email,password,options:{data:{name},emailRedirectTo:base}}));return !(d.user&&Array.isArray(d.user.identities)&&!d.user.identities.length)};
export const esqueci=async email=>ok(await sb.auth.resetPasswordForEmail(email,{redirectTo:base}));
export const novaSenha=async password=>ok(await sb.auth.updateUser({password}));
export const sair=async()=>{await sb.auth.signOut({scope:'local'});limpa()};
export async function favorito(a){const tem=st.favs.has(a.uid),t=sb.from('favorites');
 ok(tem?await t.delete().eq('article_id',a.uid):await t.insert({article_id:a.uid}));tem?st.favs.delete(a.uid):st.favs.add(a.uid);return !tem}
export async function preferencia(enabled){ok(await sb.from('newsletter_preferences').update({enabled}).eq('profile_id',st.user.id));st.pref={enabled}}
export const pix=corpo=>assinatura(corpo,'mp-pix');
export async function assinatura(corpo,f='assinatura'){const {data,error}=await sb.functions.invoke(f,{body:corpo});
 if(error){let c='falha';try{c=(await error.context.json()).erro||c}catch{}const e=new Error('pag_'+c);throw e}return data}
export const chavePublica=async()=>{const {data,error}=await sb.functions.invoke('mp-chave',{body:{}});return error?'':data?.chave||''};
export async function pararEmails(token){const r=await fetch(SUPABASE_URL+'/functions/v1/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sair:token})});if(!r.ok)throw new Error(r.status===400?'link_sair':'Failed to fetch')}
export const darAcesso=async(email,tipo)=>ok(await sb.rpc('admin_dar_acesso',{p_email:email,p_tipo:tipo}));
export const retirarAcesso=async id=>ok(await sb.rpc('admin_retirar_acesso',{p_id:String(id)}));
// Editor -------------------------------------------------------------
export async function importar(j){
 if(!j||!j.id||!j.title||!Array.isArray(j.resumo)||!Array.isArray(j.critica)||!Array.isArray(j.pratica)||!j.map)throw new Error('O arquivo não tem as quatro partes da edição.');
 const meta={slug:j.id,title_pt:j.title,title_original:j.originalTitle,summary:j.summary,authors:j.authors,journal:j.journal,doi:(j.doi||'').toLowerCase()||null,pmid:j.pmid||null,original_url:j.doi?'https://doi.org/'+j.doi.toLowerCase():null,publication_online:j.publicationDate||null,volume:j.volume,study_type:j.studyType,population:j.population,category:j.category,license:j.license,reading_time:j.time,edition_date:j.date||null};
 const {status,version,...content}=j,ja=ok(await sb.from('articles').select('id').eq('slug',j.id).maybeSingle());
 let id=ja?.id;
 if(id)ok(await sb.from('articles').update(meta).eq('id',id));else id=ok(await sb.from('articles').insert({...meta,status:'em_revisao'}).select('id').single()).id;
 const tem=ok(await sb.from('article_contents').select('article_id').eq('article_id',id).maybeSingle());
 ok(tem?await sb.from('article_contents').update({content}).eq('article_id',id):await sb.from('article_contents').insert({article_id:id,content}));
 const interno={editorial_score:j.score?.total??null,score_reason:j.score?.why??null,integrity_status:j.integrity??null},i=ok(await sb.from('article_internal').select('article_id').eq('article_id',id).maybeSingle());
 ok(i?await sb.from('article_internal').update({...interno,fulltext_verified:false,access_terms_reviewed:false}).eq('article_id',id):await sb.from('article_internal').insert({article_id:id,...interno}));
 await carregar()}
export async function publicar(a){
 ok(await sb.from('article_internal').update({fulltext_verified:true,access_terms_reviewed:true,checked_at:new Date().toISOString()}).eq('article_id',a.uid));
 ok(await sb.from('articles').update({status:'aprovado'}).eq('id',a.uid));
 ok(await sb.from('articles').update({status:'publicado'}).eq('id',a.uid));await carregar()}
export async function retirar(a){ok(await sb.from('articles').update({status:'em_revisao'}).eq('id',a.uid));await carregar()}
