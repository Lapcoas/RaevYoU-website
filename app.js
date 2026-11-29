/* RaevYoU — темы/обои, отзывы, чат (Supabase: проект "RaevYou review") */
(()=>{'use strict';
const SB_URL='https://vlkwavhzujcrnrwoejyc.supabase.co',SB_KEY='sb_publishable_3xigkNqFMl6GdOTIQ6TXdg_9vuKclzz';
/* Адрес прокси для Telegram-стикеров (см. README). Пусто = добавление паков по ссылке выключено. */
const STICKER_API='';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS={g(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const root=document.documentElement;
const toast=m=>{const t=$('#ts');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2000)};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---------- ТЕМЫ И ОБОИ ---------- */
const WP=['','--w1','--w2','--w3'],wpUrl=i=>getComputedStyle(root).getPropertyValue(WP[i]).trim();
const wpEl=$('#wp'),META=document.querySelector('meta[name=theme-color]');
const BG={black:'#000000',navy:'#0b0b0c',yellow:'#0a0904',grey:'#0c0d0f'};
let wpCache={};
function paintWp(i){
  if(!wpEl)return;
  if(!+i){wpEl.classList.remove('on');return}
  const go=()=>{wpEl.style.backgroundImage=wpUrl(i);wpEl.classList.add('on')};
  if(wpEl.classList.contains('on')){wpEl.classList.remove('on');setTimeout(go,260)}else go();
  
}
function sync(){
  const m=root.dataset.mode,t=root.dataset.theme,w=root.dataset.wp;
  $('#t-mode')&&($('#t-mode').checked=m==='light');
  $$('#t-sw button').forEach(b=>b.classList.toggle('on',!+w&&b.dataset.t===t));
  $$('#t-wp button').forEach(b=>b.classList.toggle('on',b.dataset.w===w));
  if(META)META.content=m==='light'?'#f4f4f5':BG[t]||'#000000';
}
function setMode(m){root.dataset.mode=m;LS.s('mode',m);if(m==='light')wpEl&&wpEl.classList.remove('on');else paintWp(root.dataset.wp);sync()}
function setTheme(t){root.dataset.theme=t;root.dataset.wp='0';LS.s('theme',t);LS.s('wp','0');paintWp(0);sync()}
function setWp(i){i=String(i);if(root.dataset.mode==='light'){toast('Обои работают только на тёмной теме');return}root.dataset.wp=i;LS.s('wp',i);paintWp(i);sync()}
$('#t-mode')?.addEventListener('change',e=>setMode(e.target.checked?'light':'dark'));
$$('#t-sw button').forEach(b=>b.onclick=()=>setTheme(b.dataset.t));
$$('#t-wp button').forEach(b=>b.onclick=()=>setWp(b.dataset.w));
$('#t-next')?.addEventListener('click',()=>setWp((+root.dataset.wp+1)%4||1));
if(root.dataset.mode==='dark')paintWp(root.dataset.wp);sync();

/* ---------- SUPABASE ---------- */
let sb=null,user=null,boot=null;
function client(){if(sb)return sb;if(!window.supabase)throw new Error('Supabase SDK недоступен');return sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}})}
async function ensureUser(){
  if(user)return user;if(boot)return boot;
  boot=(async()=>{const c=client(),{data:{session}}=await c.auth.getSession();if(session?.user)return user=session.user;
    const {data,error}=await c.auth.signInAnonymously();if(error)throw error;return user=data.user})();
  try{return await boot}finally{boot=null}
}
const fmtD=v=>{try{return new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric'}).format(new Date(v))}catch(e){return''}};
const fmtT=v=>new Date(v).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});

/* ---------- ОТЗЫВЫ ---------- */
const BADGE={verified:'проверенный',vip:'VIP',wholesale:'опт',first:'первый',newbie:'новичок',friend:'друг',regular:'постоянный'};
async function loadReviews(){
  const list=$('#rv-list');if(!list)return;
  try{
    const {data,error}=await client().rpc('get_reviews_v2',{p_limit:200});if(error)throw error;
    list.replaceChildren();const sum=$('#rv-sum');
    if(!data||!data.length){list.append(el('div','empty','Пока нет отзывов.'));sum.hidden=true;return}
    const avg=data.reduce((s,r)=>s+(+r.rating||0),0)/data.length,rd=Math.round(avg);
    sum.hidden=false;sum.replaceChildren(el('b','',avg.toFixed(1)),el('span','rv-stars','★'.repeat(rd)+'☆'.repeat(5-rd)),el('em','',data.length+' отзывов'));
    const frag=document.createDocumentFragment();
    data.forEach(r=>{
      const c=el('article','rev'+(r.pinned?' pin':'')),nick=r.is_anon?'Аноним':(r.nick||'Аноним');
      const t=el('div','rev-t'),n=el('div','rev-n',nick);
      if(r.badge&&BADGE[r.badge])n.append(el('small','',BADGE[r.badge]));
      t.append(el('div','rev-a',nick[0].toUpperCase()),n,el('time','rev-d',fmtD(r.created_at)));
      const rt=Math.max(0,Math.min(5,+r.rating||0));
      c.append(t,el('div','rv-stars','★'.repeat(rt)+'☆'.repeat(5-rt)));
      if(r.product)c.append(el('div','rev-p',r.product));
      if(r.body)c.append(el('div','rev-b',r.body));
      if(r.seller_reply){const q=el('div','rev-r');q.append(el('b','','Раевский: '),document.createTextNode(r.seller_reply));c.append(q)}
      frag.append(c);
    });list.append(frag);
  }catch(e){list.replaceChildren(el('div','empty','Не удалось загрузить отзывы. Потяни ещё раз.'))}
}
$('#rv-refresh')?.addEventListener('click',loadReviews);
$$('#nav button[data-go=reviews]').forEach(b=>b.addEventListener('click',loadReviews));
loadReviews();

/* ---------- ЧАТ ---------- */
const C={conv:null,me:null,msgs:new Map(),reply:null,ch:null,ctxId:null,last:0,lastId:null,ping:null};
const box=$('#ch-msgs'),lock=$('#ch-lock'),form=$('#ch-form'),inp=$('#ch-in'),ctx=$('#ctx');
const EMO=['😀','😂','🥹','😍','😎','🤝','🔥','💎','💙','🖤','👍','👀','🙏','😭','🤡','🥶','🫡','✅','❌','💸','🚀','🌙','⭐','👑'];
let packs=[];try{packs=JSON.parse(LS.g('stk_packs','[]'))}catch(e){}
let curPack='emoji';

function unlock(on){lock.hidden=on;form.hidden=!on}
function empty(t){box.replaceChildren(el('div','empty',t))}
function nearBottom(){return box.scrollHeight-box.scrollTop-box.clientHeight<140}
function bottom(f){box.scrollTo({top:box.scrollHeight,behavior:f?'auto':'smooth'})}

function bubble(m){
  const mine=m.sender==='visitor',d=el('div','m'+(mine?' me':'')+(m.sticker?' stk':'')+(m.liked?' liked':''));
  d.dataset.id=m.id;
  if(m.reply_to&&C.msgs.get(m.reply_to)){const o=C.msgs.get(m.reply_to);d.append(el('span','q',(o.sender==='visitor'?'Вы':'RaevYoU')+': '+prev(o)))}
  if(m.sticker){
    if(/^https?:/.test(m.sticker)){const i=new Image();i.src=m.sticker;i.alt='';i.loading='lazy';d.append(i)}else d.append(document.createTextNode(m.sticker))
  }else d.append(document.createTextNode(m.body||''));
  d.append(el('time','',fmtT(m.created_at)));
  if(m.liked)d.append(el('span','hrt','❤️'));
  return d;
}
const prev=m=>m.sticker?'Стикер':(m.body||'').slice(0,60);
function put(m,f){
  const old=box.querySelector('[data-id="'+m.id+'"]');C.msgs.set(m.id,m);
  const b=bubble(m);
  if(old){old.replaceWith(b);return}
  const e=box.querySelector('.empty');if(e)e.remove();
  const stick=nearBottom()||m.sender==='visitor';box.append(b);if(stick)bottom(f);
}
async function loadMsgs(){
  const {data,error}=await client().from('messages').select('id,sender,body,created_at,reply_to,liked,sticker').eq('conversation_id',C.conv).order('created_at').limit(300);
  if(error)throw error;box.replaceChildren();C.msgs.clear();
  if(!data.length)empty('Напиши первое сообщение — отвечу здесь же.');
  data.forEach(m=>C.msgs.set(m.id,m));data.forEach(m=>put(m,true));bottom(true);
}
function listen(){
  const c=client();if(C.ch)c.removeChannel(C.ch);
  C.ch=c.channel('v-'+C.conv)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'conversation_id=eq.'+C.conv},p=>{if(!C.msgs.has(p.new.id))put(p.new)})
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages',filter:'conversation_id=eq.'+C.conv},p=>{if(C.msgs.has(p.new.id))put({...C.msgs.get(p.new.id),...p.new})})
   .on('postgres_changes',{event:'DELETE',schema:'public',table:'messages'},p=>{const id=p.old&&p.old.id;if(id&&C.msgs.has(id)){C.msgs.delete(id);box.querySelector('[data-id="'+id+'"]')?.remove();if(!box.children.length)empty('Сообщений нет.')}})
   .subscribe(s=>{$('#ch-state').textContent=s==='SUBSCRIBED'?'в сети':s==='SUBSCRIBING'?'подключение…':'нет связи'});
}
function pinger(){clearInterval(C.ping);if(!C.conv)return;const p=()=>{if(!document.hidden&&C.conv&&document.body.classList.contains('cht'))client().rpc('visitor_ping')};p();C.ping=setInterval(p,30000)}
async function connect(){
  if(C.started)return;C.started=1;
  try{
    const u=await ensureUser(),c=client();
    const {data}=await c.from('conversations').select('id,nick,username').eq('visitor_id',u.id).maybeSingle();
    if(data&&data.nick){C.conv=data.id;C.me=data;unlock(true);await loadMsgs();listen();pinger()}
    else{unlock(false);empty('Здесь пока пусто. Нажми «Написать анонимное сообщение» ниже.');$('#ch-state').textContent='в сети'}
  }catch(e){C.started=0;empty('Не удалось подключить чат. Проверь, что в Supabase включены Anonymous Sign-Ins.');$('#ch-state').textContent='нет связи'}
}
$$('#nav button[data-go=chat]').forEach(b=>b.addEventListener('click',()=>{connect();setTimeout(()=>{if(C.conv)pinger()},50)}));
addEventListener('hashchange',()=>{if(location.hash==='#chat')connect()});if(location.hash==='#chat')connect();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C.conv)client().rpc('visitor_ping')});

/* регистрация */
const reg=$('#reg');
function openReg(){connect();reg.classList.add('on');setTimeout(()=>$('#reg-nick').focus(),300)}
function closeReg(){reg.classList.remove('on')}
lock.onclick=openReg;
reg.addEventListener('click',e=>{if(e.target===reg)closeReg()});
$('#reg-form').addEventListener('submit',async e=>{
  e.preventDefault();const nick=$('#reg-nick').value.trim(),un=$('#reg-user').value.trim().toLowerCase().replace(/^@/,''),err=$('#reg-err'),btn=e.submitter||$('#reg-go');
  err.textContent='';
  if(nick.length<2)return err.textContent='Ник — минимум 2 символа';
  if(!/^[a-z0-9_]{3,20}$/.test(un))return err.textContent='Юзернейм: 3–20 символов, a–z, цифры и _';
  btn.disabled=true;
  try{
    await ensureUser();
    const {data,error}=await client().rpc('register_visitor',{p_nick:nick,p_username:un});
    if(error)throw error;
    if(!data.ok){err.textContent={taken:'Этот юзернейм уже занят — выбери другой',username:'Некорректный юзернейм',nick:'Некорректный ник',auth:'Нет сессии, обнови страницу'}[data.error]||'Ошибка';return}
    C.conv=data.id;C.me=data;closeReg();unlock(true);await loadMsgs();listen();pinger();toast('Добро пожаловать, '+data.nick);inp.focus();
  }catch(x){err.textContent='Не удалось зарегистрироваться. Попробуй ещё раз.'}finally{btn.disabled=false}
});

/* отправка */
async function send(body,sticker){
  if(!C.conv)return;const row={conversation_id:C.conv,sender:'visitor',body:body||null,sticker:sticker||null,reply_to:C.reply};
  const {data,error}=await client().from('messages').insert(row).select('id,sender,body,created_at,reply_to,liked,sticker').single();
  if(error){toast(/rate/.test(error.message)?'Слишком часто, подожди секунду':'Не отправилось');return false}
  put(data);clearReply();return true;
}
form.addEventListener('submit',async e=>{e.preventDefault();const v=inp.value.trim();if(!v)return;inp.value='';fit();if(!(await send(v)))inp.value=v});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(hover:hover)').matches){e.preventDefault();form.requestSubmit()}});
const fit=()=>{inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,120)+'px'};inp.addEventListener('input',fit);

/* ответ */
function setReply(id){const m=C.msgs.get(id);if(!m)return;C.reply=id;$('#ch-rn').textContent=m.sender==='visitor'?'Вы':'RaevYoU';$('#ch-rt').textContent=prev(m);$('#ch-reply').hidden=false;inp.focus()}
function clearReply(){C.reply=null;$('#ch-reply').hidden=true}
$('#ch-rx').onclick=clearReply;

/* сердечко / меню по тапу */
async function like(id){
  const m=C.msgs.get(id);if(!m)return;put({...m,liked:!m.liked});
  const {error}=await client().rpc('toggle_like',{p_id:id});if(error){put(m);toast('Не получилось')}
}
function closeCtx(){ctx.hidden=true;C.ctxId=null}
function openCtx(id,node){
  const m=C.msgs.get(id);if(!m)return;C.ctxId=id;
  ctx.replaceChildren();const h=el('button','ctx-h',m.liked?'💔':'❤️');h.onclick=()=>{like(id);closeCtx()};
  const mn=el('div','ctx-m');const r=el('button','','↩ Ответить');r.onclick=()=>{setReply(id);closeCtx()};mn.append(r);
  if(m.sender==='visitor'){const d=el('button','','🗑 Удалить');d.onclick=()=>{closeCtx();del(id)};mn.append(d)}
  ctx.append(h,mn);ctx.hidden=false;
  const b=node.getBoundingClientRect(),w=200,hh=ctx.offsetHeight;
  let x=m.sender==='visitor'?b.right-w:b.left;x=Math.max(8,Math.min(innerWidth-w-8,x));
  let y=b.bottom+6;if(y+hh>innerHeight-8)y=Math.max(8,b.top-hh-6);
  ctx.style.left=x+'px';ctx.style.top=y+'px';ctx.style.justifyItems=m.sender==='visitor'?'end':'start';
}
async function del(id){
  const n=box.querySelector('[data-id="'+id+'"]');n&&(n.style.opacity='.3');
  const {error}=await client().rpc('delete_message',{p_id:id});
  if(error){n&&(n.style.opacity='');toast('Нельзя удалить');return}
  C.msgs.delete(id);n&&n.remove();if(!box.children.length)empty('Сообщений нет.');
}
box.addEventListener('click',e=>{
  const n=e.target.closest('.m');if(!n)return;const id=+n.dataset.id,now=Date.now();
  if(C.lastId===id&&now-C.last<320){clearTimeout(C.tm);C.last=0;like(id);closeCtx();return}
  C.last=now;C.lastId=id;clearTimeout(C.tm);C.tm=setTimeout(()=>openCtx(id,n),300);
});
document.addEventListener('pointerdown',e=>{if(!ctx.hidden&&!e.target.closest('#ctx')&&!e.target.closest('.m'))closeCtx()});
box.addEventListener('scroll',()=>{if(!ctx.hidden)closeCtx()},{passive:true});

/* стикеры */
const stk=$('#stk'),sg=$('#stk-grid'),st=$('#stk-tabs');
function savePacks(){LS.s('stk_packs',JSON.stringify(packs))}
function drawStk(){
  st.replaceChildren();
  const tabs=[{id:'emoji',t:'☺'},...packs.map(p=>({id:p.name,t:p.title.slice(0,2)})),{id:'add',t:'＋'}];
  tabs.forEach(t=>{const b=el('button',t.id===curPack?'on':'',t.t);b.onclick=()=>{curPack=t.id;drawStk()};st.append(b)});
  sg.replaceChildren();
  if(curPack==='emoji')EMO.forEach(x=>{const b=el('button','',x);b.onclick=()=>{send(null,x);stk.hidden=true};sg.append(b)});
  else if(curPack==='add'){
    const w=el('div','stk-add'),i=document.createElement('input');i.placeholder='https://t.me/addstickers/…';i.setAttribute('aria-label','Ссылка на стикерпак');
    const b=el('button','wb','Добавить стикерпак'),p=el('p','','Скопируй ссылку на набор в Telegram и вставь сюда.');
    b.onclick=()=>addPack(i.value,b);w.append(i,b,p);sg.append(w);
  }else{const p=packs.find(x=>x.name===curPack);if(p){p.items.forEach(u=>{const b=el('button','');const im=new Image();im.src=u;im.loading='lazy';im.alt='';b.append(im);b.onclick=()=>{send('🖼 Стикер',u);stk.hidden=true};sg.append(b)});
    const rm=el('button','','🗑');rm.title='Удалить набор';rm.onclick=()=>{packs=packs.filter(x=>x!==p);curPack='emoji';savePacks();drawStk()};sg.append(rm)}}
}
async function addPack(link,btn){
  const m=/addstickers\/([A-Za-z0-9_]+)/.exec(link);if(!m)return toast('Нужна ссылка вида t.me/addstickers/…');
  if(!STICKER_API)return toast('Стикеры из Telegram пока не подключены (нужен прокси)');
  if(packs.some(p=>p.name===m[1])){curPack=m[1];return drawStk()}
  btn.disabled=true;
  try{const r=await fetch(STICKER_API+'?name='+encodeURIComponent(m[1])),j=await r.json();
    if(!j.items||!j.items.length)throw 0;
    packs.push({name:m[1],title:j.title||m[1],items:j.items.filter(u=>/^https:/.test(u)).slice(0,120)});savePacks();curPack=m[1];drawStk();toast('Стикерпак добавлен')}
  catch(e){toast('Не удалось загрузить набор')}finally{btn.disabled=false}
}
$('#ch-stb').onclick=()=>{stk.hidden=!stk.hidden;if(!stk.hidden)drawStk()};
box.addEventListener('pointerdown',()=>{stk.hidden=true});
})();
