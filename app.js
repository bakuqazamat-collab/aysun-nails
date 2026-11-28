const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

// ---------- yaddaş (hər şey telefonda qalır) ----------
const store = {
  get(k, d){ try{ const v = localStorage.getItem('ds_'+k); return v ? JSON.parse(v) : d; }catch{ return d; } },
  set(k, v){ try{ localStorage.setItem('ds_'+k, JSON.stringify(v)); }catch{ toast('Yaddaşa yazmaq alınmadı'); } }
};
let db;
const idb = new Promise((ok, no) => { const r = indexedDB.open('dirnaq', 1); r.onupgradeneeded = () => r.result.createObjectStore('works', {keyPath:'id'}); r.onsuccess = () => ok(db = r.result); r.onerror = () => no(r.error); });
async function works(mode, fn){ await idb; return new Promise((ok, no) => { const t = db.transaction('works', mode), q = fn(t.objectStore('works')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); }
const allWorks = async () => (await works('readonly', s => s.getAll()) || []).sort((a,b) => b.id - a.id);

// ---------- dırnaq rəssamı (SVG) ----------
function mix(hex, to, t){ const a=parseInt(hex.slice(1),16), b=parseInt(to.slice(1),16); return '#'+[16,8,0].map(s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t).toString(16).padStart(2,'0')).join(''); }
const PATHS = {
  almond:'M8 118 L8 66 C8 34 24 2 32 2 C40 2 56 34 56 66 L56 118 Q32 138 8 118Z',
  oval:'M8 118 L8 46 C8 18 18 6 32 6 C46 6 56 18 56 46 L56 118 Q32 138 8 118Z',
  square:'M8 118 L8 14 Q8 9 13 9 L51 9 Q56 9 56 14 L56 118 Q32 138 8 118Z',
  squoval:'M8 118 L8 26 Q8 8 26 8 L38 8 Q56 8 56 26 L56 118 Q32 138 8 118Z',
  coffin:'M8 118 L9 74 L18 9 Q19 5 23 5 L41 5 Q45 5 46 9 L55 74 L56 118 Q32 138 8 118Z',
  stiletto:'M8 118 L8 74 C10 48 28 8 32 1 C36 8 54 48 56 74 L56 118 Q32 138 8 118Z',
  round:'M8 118 L8 56 C8 38 18 30 32 30 C46 30 56 38 56 56 L56 118 Q32 138 8 118Z'
};
let uid = 0;
function star(x,y,r,f){ return `<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z" fill="${f}"/>`; }
function heart(x,y,s,f){ return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4C-9-3-5-10 0-5C5-10 9-3 0 4Z" fill="${f}"/>`; }
function decor(kind, i, c){
  const light = parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5),16)*.11 > 150;
  const ink = light ? '#7a1f3d' : '#fff';
  const acc = i===1 || i===3;
  const pearl = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8f2"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.35}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c9a99a" stroke-width=".7"/>`;
  const gem = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff3ff" stroke="#fff"/>${star(x,y,r*1.5,'#fff')}`;
  switch(kind){
    case 'pearls': return acc ? [[32,108,5],[22,103,3.5],[42,103,3.5],[15,96,2.5],[49,96,2.5]].map(a=>pearl(...a)).join('') : pearl(32,110,3);
    case 'stones': return acc ? [[32,96,6],[24,108,4],[40,108,4],[32,80,3],[38,68,2]].map(a=>gem(...a)).join('') : '';
    case 'flowers': return acc||i===2 ? (()=>{ const y=i===2?100:62; return [0,72,144,216,288].map(a=>`<ellipse cx="32" cy="${y-10}" rx="7" ry="10" fill="#fff" fill-opacity=".92" stroke="#f3a9c0" transform="rotate(${a} 32 ${y})"/>`).join('')+pearl(32,y,4); })() : '';
    case 'hearts': return heart(32, acc?55:45+i*6, acc?1.5:1, '#c0102c') + (acc ? heart(22,85,.8,'#c0102c') : '');
    case 'stars': return star(24,45+i*7,9,'#fff')+star(43,80-i*5,5,'#fff')+`<circle cx="40" cy="38" r="1.5" fill="#fff"/><circle cx="22" cy="92" r="1.5" fill="#fff"/>`;
    case 'dots': return [[20,36],[42,30],[31,56],[17,76],[46,66],[30,94],[45,104],[20,112]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="${light?'#121014':'#fff'}"/>`).join('');
    case 'lines': return `<path d="M6 ${50+i*8}C24 ${30+i*8} 40 ${90-i*4} 62 ${60+i*3}" fill="none" stroke="#d9b25f" stroke-width="2.4"/><path d="M6 ${64+i*8}C24 ${48+i*8} 40 ${100-i*4} 62 ${74+i*3}" fill="none" stroke="#d9b25f" stroke-width="1"/>`;
    case 'gold': return [[18,40,8],[38,52,5],[26,66,4],[44,30,3],[40,96,7],[20,104,4]].map(([x,y,r],k)=>`<polygon points="${x-r},${y} ${x-r*.2},${y-r*.8} ${x+r},${y-r*.1} ${x+r*.3},${y+r*.9}" fill="${k%2?'#f6e0a0':'#c9a45c'}" transform="rotate(${i*37+k*20} ${x} ${y})"/>`).join('');
    case 'marble': return `<g fill="none" stroke="#7d7480" stroke-opacity=".55"><path d="M4 ${30+i*11}Q30 ${40+i*9} 26 70T62 ${112-i*6}" stroke-width="1.6"/><path d="M26 70Q44 62 60 ${40+i*6}"/><path d="M14 ${96-i*5}Q22 90 28 100T40 128" stroke-width=".8"/></g><path d="M4 ${34+i*11}Q30 ${44+i*9} 27 72" fill="none" stroke="#c9a45c" stroke-width=".9"/>`;
    case 'leopard': return acc||i===2 ? [[20,34],[42,48],[24,66],[45,84],[20,94],[36,110],[40,24]].map(([x,y],k)=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="4" fill="#7a4320" transform="rotate(${k*40} ${x} ${y})"/><path d="M${x-7} ${y}a7 6 0 0 1 8-6M${x+7} ${y+1}a7 6 0 0 1-8 6" fill="none" stroke="#1d0f0a" stroke-width="3" stroke-linecap="round" transform="rotate(${k*40} ${x} ${y})"/>`).join('') : '';
    case 'bow': return acc||i===2 ? `<g fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"><path d="M32 66C16 50 12 74 32 68C52 74 48 50 32 66Z"/><path d="M31 69C28 78 24 82 20 88M33 69C36 78 40 82 44 88"/></g>${pearl(32,67,3.5)}` : '';
    default: return '';
  }
}
function nailBody(d, i){
  const id = 'n'+(++uid), p = PATHS[d.shape], c = d.c, c2 = d.c2 || '#ffffff';
  const lg = (name, stops, a='x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}${name}" ${a}>${stops.map(([o,col,op=1])=>`<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</linearGradient>`;
  let defs = `<clipPath id="${id}"><path d="${p}"/></clipPath>` + lg('s',[[0,'#000',.28],[.22,'#000',0],[.75,'#000',0],[1,'#000',.35]],'x1="0" y1="0" x2="1" y2="0"');
  let fill = c, over = '';
  if(d.fin==='ombre'){ defs += lg('o',[[0,c2],[.25,c2],[.75,c]]); fill = `url(#${id}o)`; }
  if(d.fin==='chrome'){ defs += lg('h',[[0,mix(c,'#ffffff',.8)],[.28,mix(c,'#000000',.35)],[.45,'#ffffff'],[.62,c],[.8,mix(c,'#000000',.45)],[1,mix(c,'#ffffff',.6)]],'x1="0" y1="0" x2="1" y2=".8"'); fill = `url(#${id}h)`; }
  if(d.fin==='cat'){ defs += lg('k',[[0,'#fff',0],[.4,mix(c,'#ffffff',.45),.5],[.5,'#ffffff',.95],[.6,mix(c,'#ffffff',.45),.5],[1,'#fff',0]],'x1="0" y1="0" x2="1" y2="1"'); over = `<rect width="64" height="140" fill="url(#${id}k)"/>` + Array.from({length:22},(_,k)=>`<circle cx="${10+(k*29)%46}" cy="${12+(k*47)%108}" r=".9" fill="#fff" opacity=".7"/>`).join(''); }
  if(d.fin==='french') over = `<path d="M0 0H64V${d.shape==='round'?58:36}Q32 ${d.shape==='round'?40:18} 0 ${d.shape==='round'?58:36}Z" fill="${c2}"/>`;
  if(d.fin==='aura'){ defs += `<radialGradient id="${id}a"><stop offset="0" stop-color="${c2}"/><stop offset=".45" stop-color="${c2}" stop-opacity=".75"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>`; over = `<ellipse cx="32" cy="70" rx="30" ry="46" fill="url(#${id}a)"/>`; }
  if(d.fin==='glazed'){ defs += lg('g',[[0,'#ffd7f1',.55],[.35,'#ffffff',.1],[.6,'#d6f0ff',.55],[1,'#fff6d8',.35]],'x1="0" y1="0" x2="1" y2="1"'); over = `<rect width="64" height="140" fill="url(#${id}g)"/>`; }
  if(d.fin==='jelly') over = `<ellipse cx="32" cy="76" rx="18" ry="46" fill="#fff" opacity=".18"/>`;
  if(d.fin==='glitter') over = Array.from({length:90},(_,k)=>{ const x=8+(k*37+i*7)%48, y=6+(k*61)%122; return k%9===0 ? star(x,y,3.5,'#fff') : `<circle cx="${x}" cy="${y}" r="${.6+(k%4)*.45}" fill="${['#fff','#ffe6a8','#ffd0e4','#8a6a2c'][k%4]}"/>`; }).join('');
  const gloss = d.fin==='matte' ? '' : `<path d="M18 112C14 82 15 52 24 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M47 98C49 84 49 72 47 62" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>`;
  return `<defs>${defs}</defs><g clip-path="url(#${id})"><rect width="64" height="140" fill="${fill}" ${d.fin==='jelly'?'opacity=".86"':''}/>${over}<rect width="64" height="140" fill="url(#${id}s)"/>${decor(d.dec,i,c)}${gloss}</g><path d="${p}" fill="none" stroke="#fff" stroke-opacity=".25"/>`;
}
function nails(d){
  const pos = [[8,40,-14,.82],[74,16,-6,.96],[145,6,0,1.02],[216,18,6,.95],[286,52,15,.86]];
  return `<svg class="nails" viewBox="0 0 360 190" role="img" aria-label="${esc(d.n||'Dizayn')}">${pos.map(([x,y,r,s],i)=>`<g transform="translate(${x} ${y}) rotate(${r} 32 130) translate(32 70) scale(${s}) translate(-32 -70)">${nailBody(d,i)}</g>`).join('')}</svg>`;
}

// həqiqi foto varsa onu göstər, yoxdursa (öz dizaynın) eskiz
const pic = d => PHOTO_IDS.has(d.id) ? `<img class="dimg" src="ideyalar/${d.id}.jpg" alt="${esc(d.n)}" loading="lazy" decoding="async">` : nails(d);

// ---------- effektlər ----------
const cv = $('#fx'), cx = cv.getContext('2d'); let parts = [], running = false;
function burst(x, y, n=14){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cv.width = innerWidth; cv.height = innerHeight;
  for(let i=0;i<n;i++) parts.push({x,y,vx:(Math.random()-.5)*7,vy:(Math.random()-.8)*7,r:3+Math.random()*6,l:1,c:['#ff7fb0','#ffd58a','#fff','#c58bff'][i%4]});
  if(!running){ running = true; requestAnimationFrame(tick); }
}
function tick(){
  cx.clearRect(0,0,cv.width,cv.height);
  parts = parts.filter(p => p.l > 0);
  for(const p of parts){ p.x+=p.vx; p.y+=p.vy; p.vy+=.18; p.l-=.022; cx.globalAlpha=Math.max(p.l,0); cx.fillStyle=p.c; cx.beginPath(); const r=p.r; cx.moveTo(p.x,p.y-r); cx.quadraticCurveTo(p.x,p.y,p.x+r,p.y); cx.quadraticCurveTo(p.x,p.y,p.x,p.y+r); cx.quadraticCurveTo(p.x,p.y,p.x-r,p.y); cx.quadraticCurveTo(p.x,p.y,p.x,p.y-r); cx.fill(); }
  if(parts.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0,0,cv.width,cv.height); }
}
addEventListener('click', e => { if(e.target.closest('button,.tap,.btn')) burst(e.clientX, e.clientY, 9); }, true);
let tt;
function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('on'),2200); }
async function copy(text){ try{ await navigator.clipboard.writeText(text); toast('Kopyalandı ✓'); }catch{ sheet(`<h2>Mətni kopyalayın</h2><textarea rows="8">${esc(text)}</textarea>`); } }

// ---------- pəncərə ----------
function sheet(html){ const s=$('#sheet'); $('.panel',s).innerHTML = `<div class="grab"></div><button class="x" data-close aria-label="Bağla">✕</button>${html}`; s.classList.add('on'); document.body.style.overflow='hidden'; $('.panel',s).scrollTop=0; return $('.panel',s); }
function closeSheet(){ $('#sheet').classList.remove('on'); document.body.style.overflow=''; }
$('#sheet').addEventListener('click', e => { if(e.target.matches('.shade,[data-close]')) closeSheet(); });

const profile = () => store.get('profile', {name:'Aysun', salon:'Aysun Nails PRO', insta:'', phone:''});
const today = () => { const d=new Date(); return new Date(d - d.getTimezoneOffset()*6e4).toISOString().slice(0,10); };
const dayNo = Math.floor((Date.now() - new Date().getTimezoneOffset()*6e4) / 864e5);
const ofDay = (arr, o=0) => arr[(dayNo+o) % arr.length];
const fmtDate = s => { const [y,m,d]=s.split('-'); return `${d}.${m}.${y}`; };
const links = q => { const e = encodeURIComponent(q); return `<div class="two"><a class="btn ghost" target="_blank" rel="noopener" href="https://www.pinterest.com/search/pins/?q=${e}">📌 Pinterest</a><a class="btn ghost" target="_blank" rel="noopener" href="https://www.tiktok.com/search?q=${e}">🎵 TikTok</a></div><div class="two" style="margin-top:10px"><a class="btn ghost" target="_blank" rel="noopener" href="https://www.instagram.com/explore/search/keyword/?q=${e}">📷 Instagram</a><a class="btn ghost" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${e}+shorts">▶️ YouTube</a></div>`; };

// ---------- dizaynlar ----------
const favs = () => store.get('favs', []);
const myDesigns = () => store.get('mine', []);
const findDesign = id => DESIGNS.find(d=>d.id===id) || myDesigns().find(d=>d.id===id);
function toggleFav(id){ const f=favs(), i=f.indexOf(id); i<0 ? f.push(id) : f.splice(i,1); store.set('favs',f); return i<0; }
const dCard = d => `<div class="card tap dcard" data-design="${d.id}">${pic(d)}<b>${esc(d.n)}</b><small>${d.from ? '🌍 '+esc(d.from)+' · ' : ''}${SHAPES[d.shape]}</small><button class="fav ${favs().includes(d.id)?'on':''}" data-fav="${d.id}" aria-label="Sevimlilərə">♥</button></div>`;
function openDesign(id){
  const d = findDesign(id); if(!d) return;
  const price = store.get('dprice', {})[id] || '';
  const p = sheet(`<h1 class="shine">${esc(d.n)}</h1><p>${d.from?`<span class="badge">🌍 ${esc(d.from)}</span>`:''}<span class="badge">${SHAPES[d.shape]}</span><span class="badge">${FINISHES[d.fin]}</span></p><div class="card hero" style="margin-top:12px;padding:8px">${pic(d)}</div>${PHOTO_IDS.has(d.id)?`<p class="mut" style="margin:-4px 0 6px">İlham üçün foto (AI)</p><button class="btn" data-try="${d.id}" style="margin:0 0 10px">🤳 Əlimdə sına</button>`:''}<a class="btn" target="_blank" rel="noopener" href="https://www.pinterest.com/search/pins/?q=${encodeURIComponent(d.q || FINISHES[d.fin]+' nails '+d.shape)}" style="margin:0 0 12px">📌 Pinterest-də oxşarları</a><p>${esc(d.d||'Sizin yaratdığınız dizayn.')}</p>
  ${d.how?`<h2>Qısa addımlar</h2><ol class="steps">${d.how.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="mut">Təxmini vaxt: ${d.min} dəq. Material təlimatındakı qurutma vaxtına əməl edin.</p>`:''}
  <label>Bu dizayn üçün sizin qiymət (₼)</label><input type="number" inputmode="decimal" id="dp" value="${esc(price)}" placeholder="məs. 25">
  <h2>Xaricdən canlı referanslar</h2><p class="mut">Açılır: bu stildə ən yeni şəkil və videolar.</p>${links(d.q || FINISHES[d.fin]+' nails '+d.shape)}
  <button class="btn" id="dfav">${favs().includes(id)?'♥ Sevimlilərdədir':'♡ Sevimlilərə əlavə et'}</button>
  <button class="btn ghost" id="dedit">🎨 Konstruktorda dəyiş</button>
  ${d.how?'':'<button class="btn ghost" id="ddel">🗑 Sil</button>'}`);
  $('#dp',p).oninput = e => { const m=store.get('dprice',{}); m[id]=e.target.value; store.set('dprice',m); };
  $('#dfav',p).onclick = e => { e.target.textContent = toggleFav(id) ? '♥ Sevimlilərdədir' : '♡ Sevimlilərə əlavə et'; render(true); };
  $('#dedit',p).onclick = () => { lab = {shape:d.shape,fin:d.fin,c:d.c,c2:d.c2||'#ffffff',dec:d.dec}; closeSheet(); go('lab'); };
  if($('#ddel',p)) $('#ddel',p).onclick = () => { if(!confirm('Bu dizayn silinsin?')) return; store.set('mine', myDesigns().filter(x=>x.id!==id)); closeSheet(); render(); };
}

// ---------- ekranlar ----------
let tab = 'home', filter = 'hamısı', lab = {shape:'square',fin:'glazed',c:'#efb7c0',c2:'#ffffff',dec:'none'};
const V = {};

V.home = () => {
  const p = profile(), h = new Date().getHours();
  const hi = h<12?'Sabahın xeyir':h<18?'Günortan xeyir':'Axşamın xeyir';
  const d = ofDay(DESIGNS), r = ofDay(REELS,3), t = ofDay(TIPS,1);
  const ap = store.get('appts', []).filter(a=>a.date===today()).sort((a,b)=>a.time.localeCompare(b.time));
  const done = store.get('check_'+today(), []);
  const post = ofDay(POSTS);
  return `<div class="head"><button class="gear" data-act="settings" aria-label="Ayarlar">⚙️</button><p class="mut">${hi} 🌸</p><h1><span class="shine">${esc(p.name||'Gözəl usta')}</span></h1></div>
  ${installHint()}
  ${post?`<div class="card hero tap" data-go="content"><div class="row"><img src="${post.img}" alt="" style="width:76px;height:108px;object-fit:cover;border-radius:16px"><div class="grow"><span class="badge">🚀 Bu gün paylaş</span><br><b>${esc(post.title)}</b><br><span class="mut">hazır post və mətn</span></div><span>›</span></div></div>`:''}
  <div class="card hero tap" data-design="${d.id}"><span class="badge">✨ Günün dizaynı</span><div style="margin:8px 0">${pic(d)}</div><b>${esc(d.n)}</b>${d.from?` <span class="mut">· ${esc(d.from)}</span>`:''}</div>
  <div class="card tap" data-reel="${r.id}"><div class="row"><i class="ico">🎬</i><div class="grow"><span class="mut">Bu gün bunu çək</span><br><b>${esc(r.n)}</b></div><span>›</span></div></div>
  <div class="card"><div class="row"><i class="ico">${t[0]}</i><div class="grow"><span class="mut">Günün məsləhəti · ${t[1]}</span><br>${esc(t[2])}</div></div></div>
  <button class="btn" data-go="trends" style="margin:0 0 4px">🔥 Trend videolar</button><button class="btn ghost" data-go="samples" style="margin:6px 0 12px">💗 Müştəri üçün nümunələr</button>
  <div class="tiles"><div class="card tile tap" data-go="lab"><i>🎨</i><b>Konstruktor</b><small>öz dizaynını yarat</small></div><div class="card tile tap" data-act="magic"><i>🎲</i><b>Sürpriz ideya</b><small>nə edim? sualına cavab</small></div><div class="card tile tap" data-go="appts"><i>🗓️</i><b>Yazılışlar</b><small>${ap.length?'bu gün: '+ap.length:'bu gün boşdur'}</small></div><div class="card tile tap" data-go="timer"><i>⏱️</i><b>Taymer</b><small>daha sürətli işlə</small></div></div>
  ${ap.length?`<h2>Bu günün müştəriləri</h2>${ap.map(a=>`<div class="card tap" data-go="appts"><b>${esc(a.time)}</b> · ${esc(a.name)} <span class="mut">${esc(a.service)}</span></div>`).join('')}`:''}
  ${typeof plusHome==='function'?plusHome():''}
  <h2>İşə hazırlıq</h2><div class="card">${CHECKLIST.map((c,i)=>`<div class="check tap ${done.includes(i)?'on':''}" data-check="${i}"><i>${done.includes(i)?'✓':''}</i><span>${c}</span></div>`).join('')}<div class="bar"><b style="width:${done.length/CHECKLIST.length*100}%"></b></div></div>
  <button class="btn ghost" data-act="settings">⚙️ Ayarlar: rəng və adım</button>`;
};

V.ideas = () => {
  const mine = myDesigns(), all = [...mine, ...DESIGNS];
  const list = filter==='hamısı' ? all : filter==='sevimlilər' ? all.filter(d=>favs().includes(d.id)) : DESIGNS.filter(d=>d.tag.includes(filter));
  return `<div><h1>Dünyadan <span class="shine">ideyalar</span></h1><p class="mut">Dizayna toxun: addımlar və xaricdən canlı referanslar.</p></div>
  <div class="two"><button class="btn" data-act="magic">🎲 Sürpriz</button><button class="btn ghost" data-go="lab">🎨 Konstruktor</button></div>
  <div class="chips" style="margin-top:12px">${TAGS.map(t=>`<button class="chip ${t===filter?'on':''}" data-filter="${t}">${t==='bakı'?'🔥 Bakıda populyar':t}</button>`).join('')}</div>
  <p class="mut" style="margin-bottom:8px">${list.length} dizayn</p><div class="grid">${list.map(dCard).join('') || '<p class="mut">Hələ boşdur. Bəyəndiyin dizaynda ♥ bas.</p>'}</div>
  <h2>🔥 Xaricdə indi axtar</h2><div class="card"><label style="margin-top:0">Mövzu seç</label><select id="qsel">${[['nail trends this month','Ayın trendləri'],['korean nail art','Koreya üslubu'],['japanese nail art','Yapon üslubu'],['russian manicure design','Rus manikürü işləri'],['bridal nails','Gəlin dırnaqları'],['short nails design','Qısa dırnaq'],['nail photography ideas hand poses','Əl pozaları (foto)'],['nail reels transition','Reels keçidləri']].map(([q,n])=>`<option value="${q}">${n}</option>`).join('')}</select><div id="qlinks">${links('nail trends this month')}</div></div>`;
};

V.lab = () => {
  const sw = (key) => `<div class="swatches">${COLORS.map(([n,c])=>`<button class="sw ${lab[key]===c?'on':''}" style="background:${c}" data-lab="${key}" data-v="${c}" aria-label="${n}"></button>`).join('')}</div>`;
  const ch = (key, obj) => `<div class="wrap">${Object.entries(obj).map(([k,n])=>`<button class="chip ${lab[key]===k?'on':''}" data-lab="${key}" data-v="${k}">${n}</button>`).join('')}</div>`;
  return `<div><h1>Dizayn <span class="shine">konstruktoru</span></h1><p class="mut">Müştəriyə göstər: “belə olsun?”</p></div>
  <div class="card hero" id="labview" style="position:sticky;top:calc(env(safe-area-inset-top) + 6px);z-index:5;background:var(--sticky);animation:none">${nails(lab)}</div>
  <h2>Forma</h2>${ch('shape',SHAPES)}<h2>Effekt</h2>${ch('fin',FINISHES)}<h2>Rəng</h2>${sw('c')}<h2>İkinci rəng <span class="mut">(frenç, ombre, aura)</span></h2>${sw('c2')}<h2>Dekor</h2>${ch('dec',DECORS)}
  <button class="btn" data-act="realab">📸 Bunun real şəklini yarat</button><button class="btn ghost" data-act="savelab">💾 Dizaynı yadda saxla</button><button class="btn ghost" data-act="magiclab">🎲 Təsadüfi qarışdır</button>`;
};

V.catalog = () => `<div><h1>Mənim <span class="shine">kataloqum</span></h1><p class="mut">Öz işlərinin şəkli. Müştəriyə göstər və ya göndər.</p></div>
  <label class="btn" style="color:#fff;font-size:16px">📷 İş şəkli əlavə et<input type="file" id="addph" accept="image/*" multiple hidden></label>
  <button class="btn" data-go="samples">💗 Müştəri üçün nümunələr (Pinterest)</button>
  <div class="two" style="margin-top:10px"><button class="btn ghost" data-act="show">👀 Müştəri rejimi</button><button class="btn ghost" data-go="prices">💰 Qiymət siyahısı</button></div>
  <h2>İşlərim</h2><div class="photos" id="phgrid"></div><p class="mut" id="phempty" hidden>Hələ şəkil yoxdur. İlk işini əlavə et 💕<br>Şəkillər yalnız bu telefonda saxlanılır.</p>`;

V.reels = () => `<div><h1><span class="shine">Reels</span> studiyası</h1><p class="mut">İdeyanı seç, kadr-kadr çək, mətni kopyala.</p></div>
  <div class="tiles"><div class="card tile tap" data-go="iphone"><i>📱</i><b>iPhone 16 Pro Max</b><small>gözəl çəkiliş sirləri</small></div><div class="card tile tap" data-act="hook"><i>🪝</i><b>İlk cümlə</b><small>insanı saxlayan başlıq</small></div></div>
  <h2>Bu həftənin planı</h2><div class="card">${['B.e','Ç.a','Ç','C.a','C','Ş','B'].map((g,i)=>{ const now=(new Date().getDay()+6)%7; const r=REELS[(Math.floor((dayNo+3)/7)*7+i)%REELS.length]; return `<div class="check tap" data-reel="${r.id}"><span class="badge" style="width:52px;text-align:center">${g}</span><span style="flex:1">${i===now?'<b>'+r.n+' · bu gün</b>':r.n}</span>›</div>`; }).join('')}</div>
  <h2>Bütün ideyalar</h2>${REELS.map(r=>`<div class="card tap" data-reel="${r.id}"><b>${esc(r.n)}</b><p class="mut">“${esc(r.hook)}”</p><span class="badge">⏱ ${r.len}</span><span class="badge">${r.lvl}</span>${store.get('shot',[]).includes(r.id)?'<span class="badge">✓ çəkilib</span>':''}</div>`).join('')}`;
function openReel(id){
  const r = REELS.find(x=>x.id===id), p = profile();
  const caption = `${r.hook}\n\n${r.cap}${p.insta?'\n\n📩 @'+p.insta.replace('@',''):''}\n\n${ofDay(HASHTAGS)}`;
  const s = sheet(`<h1 class="shine">${esc(r.n)}</h1><p><span class="badge">⏱ ${r.len}</span><span class="badge">${r.lvl}</span></p>
  <h2>İlk 2 saniyə</h2><div class="card">${esc(r.hook)}</div><h2>Kadrlar (çəkdikcə işarələ)</h2><div class="card">${r.shots.map(x=>`<div class="check tap" data-tick><i></i><span>${esc(x)}</span></div>`).join('')}</div>
  <h2>Ekrandakı yazı</h2><div class="card">${esc(r.text)}</div><h2>Paylaşım mətni</h2><div class="card" style="white-space:pre-wrap;font-size:14px">${esc(caption)}</div>
  <button class="btn" id="rcopy">📋 Mətni kopyala</button><button class="btn ghost" id="rdone">✅ Çəkdim!</button>
  <h2>Nümunə videolar</h2>${links('nail reels '+({ba:'before after transition',asmr:'asmr',pick:'choose your nails',zodiac:'zodiac signs',color:'magnetic cat eye',mistake:'mistakes tips',pov:'pov aesthetic',reaction:'client reaction',day:'day in the life nail tech',start:'beginner nail tech progress',clean:'tool sterilization',season:'top 5 trends'}[r.id]))}<p class="mut" style="margin-top:10px">Nümunələrdən ilham al, amma öz videonu çək: başqasının videosunu paylaşmaq olmaz.</p>`);
  $('#rcopy',s).onclick = () => copy(caption);
  $('#rdone',s).onclick = () => { const a=store.get('shot',[]); if(!a.includes(id)) a.push(id); store.set('shot',a); burst(innerWidth/2, innerHeight/2, 90); toast('Əla iş! 🎉'); closeSheet(); render(true); };
}

V.iphone = () => `<div><h1>📱 <span class="shine">iPhone 16 Pro Max</span></h1><p class="mut">Dırnaq çəkilişi üçün.</p></div>${IPHONE.map(([i,t,d])=>`<div class="card"><div class="row"><i class="ico">${i}</i><div class="grow"><b>${t}</b><br><span class="mut">${d}</span></div></div></div>`).join('')}<h2>Əl pozaları</h2><div class="grid">${POSES.map(([i,t,d])=>`<div class="card" style="padding:14px"><i class="ico">${i}</i><br><b>${t}</b><br><span class="mut">${d}</span></div>`).join('')}</div>`;

V.tools = () => `<div><h1><span class="shine">Alətlər</span></h1></div>${plusTiles()}<div class="tiles">${[['reels','🎬','Reels','nə çəkim?'],['help','❓','Necə istifadə edim','qısa izah'],['appts','🗓️','Yazılışlar','müştəri və vaxt'],['clients','👩','Müştərilər','forma, rəng, allergiya'],['money','💰','Gəlir','bu ay nə qazandım'],['calc','🧮','Qiymət hesabla','ziyana işləmə'],['timer','⏱️','Taymer','mərhələ vaxtı'],['prices','🏷️','Qiymət siyahısı','story üçün şəkil'],['msgs','💬','Hazır mesajlar','bir toxunuşla'],['tips','💡','Məsləhətlər','sürət və təhlükəsizlik']].map(([g,i,t,s])=>`<div class="card tile tap" data-go="${g}"><i>${i}</i><b>${t}</b><small>${s}</small></div>`).join('')}</div><button class="btn ghost" data-act="settings">⚙️ Ayarlar və ehtiyat nüsxə</button>`;

V.tips = () => `<div><h1>💡 <span class="shine">Məsləhətlər</span></h1></div>${TIPS.map(([i,k,t])=>`<div class="card"><div class="row"><i class="ico">${i}</i><div class="grow"><span class="mut">${k}</span><br>${t}</div></div></div>`).join('')}`;

const wa = (phone, text) => { let n = String(phone||'').replace(/\D/g,''); if(n.startsWith('0')) n = '994'+n.slice(1); return `https://wa.me/${n}?text=${encodeURIComponent(text)}`; };
const fill = (tpl, a={}) => tpl.replace('{ad}',a.name||'əziz müştəri').replace('{tarix}',a.date?fmtDate(a.date):'…').replace('{saat}',a.time||'…').replace('{usta}',profile().name||'').trim();

V.appts = () => {
  const list = store.get('appts', []).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const up = list.filter(a=>a.date>=today()), old = list.filter(a=>a.date<today()).reverse();
  const card = a => `<div class="card"><div class="row"><div class="grow"><b>${fmtDate(a.date)} · ${esc(a.time)}</b><br>${esc(a.name)} <span class="mut">${esc(a.service)} ${a.price?'· '+esc(a.price)+' ₼':''}</span></div><button class="chip ${a.done?'on':''}" data-paid="${a.id}">${a.done?'✓ Oldu':'Bitdi?'}</button></div><div class="two" style="margin-top:10px">${a.phone?`<a class="btn ghost" target="_blank" rel="noopener" href="${wa(a.phone, fill(MESSAGES[1][1],a))}">💬 Xatırlat</a>`:'<span></span>'}<button class="btn ghost" data-editap="${a.id}">✏️ Dəyiş</button></div></div>`;
  return `<div><h1>🗓️ <span class="shine">Yazılışlar</span></h1></div><button class="btn" data-act="newap">➕ Yeni yazılış</button><h2>Qarşıdakı</h2>${up.map(card).join('')||'<p class="mut">Hələ yazılış yoxdur.</p>'}${old.length?'<h2>Keçmiş</h2>'+old.slice(0,15).map(card).join(''):''}`;
};
function apForm(id){
  const list = store.get('appts', []), a = list.find(x=>x.id===id) || {id:Date.now(), name:'', phone:'', date:today(), time:'12:00', service:'', price:''};
  const s = sheet(`<h2>${id?'Yazılışı dəyiş':'Yeni yazılış'}</h2><form>${[['name','Müştərinin adı','text'],['phone','Telefon (WhatsApp)','tel'],['date','Tarix','date'],['time','Saat','time'],['service','Xidmət','text'],['price','Qiymət (₼)','number']].map(([k,l,t])=>`<label>${l}</label><input name="${k}" type="${t}" value="${esc(a[k])}" ${['name','date','time'].includes(k)?'required':''}>`).join('')}<button class="btn">Yadda saxla</button>${id?'<button type="button" class="btn ghost" id="apdel">🗑 Sil</button>':''}</form>`);
  $('form',s).onsubmit = e => { e.preventDefault(); const n = {...a, ...Object.fromEntries(new FormData(e.target))}; const clash = list.find(x=>x.id!==n.id && x.date===n.date && x.time===n.time); if(clash && !confirm(`Bu vaxtda ${clash.name} yazılıb. Yenə də saxlanılsın?`)) return; store.set('appts', [...list.filter(x=>x.id!==n.id), n]); closeSheet(); toast('Yadda saxlanıldı ✓'); render(true); };
  if($('#apdel',s)) $('#apdel',s).onclick = () => { if(!confirm('Silinsin?')) return; store.set('appts', list.filter(x=>x.id!==id)); closeSheet(); render(true); };
}

V.clients = () => `<div><h1>👩 <span class="shine">Müştərilər</span></h1><p class="mut">Sevdiyi forma, rəng, allergiya.</p></div><button class="btn" data-act="newcl">➕ Yeni müştəri</button><div style="margin-top:14px">${typeof dueBlock==='function'?dueBlock():''}${store.get('clients',[]).sort((a,b)=>a.name.localeCompare(b.name,'az')).map(c=>`<div class="card tap" data-client="${c.id}"><b>${esc(c.name)}</b> ${c.allergy?'<span class="badge">⚠️ allergiya</span>':''}<br><span class="mut">${esc([c.like,c.note].filter(Boolean).join(' · '))}</span></div>`).join('')||'<p class="mut">Siyahı boşdur.</p>'}</div>`;
function clForm(id){
  const list = store.get('clients', []), c = list.find(x=>x.id===id) || {id:Date.now(), name:'', phone:'', like:'', allergy:'', note:''};
  const s = sheet(`<h2>Müştəri kartı</h2><form>${[['name','Ad'],['phone','Telefon'],['like','Sevdiyi forma / rəng'],['allergy','Allergiya / həssaslıq'],['note','Qeyd']].map(([k,l])=>`<label>${l}</label><input name="${k}" value="${esc(c[k])}" ${k==='name'?'required':''} ${k==='phone'?'type="tel"':''}>`).join('')}<button class="btn">Yadda saxla</button>${id?'<button type="button" class="btn ghost" id="clpass">📒 Pasport: işlərin tarixçəsi</button>':''}${id&&c.phone?`<a class="btn ghost" target="_blank" rel="noopener" href="${wa(c.phone, fill(MESSAGES[3][1],c))}">💬 Dəvət yaz</a>`:''}${id?'<button type="button" class="btn ghost" id="cldel">🗑 Sil</button>':''}</form>`);
  $('form',s).onsubmit = e => { e.preventDefault(); store.set('clients', [...list.filter(x=>x.id!==c.id), {...c, ...Object.fromEntries(new FormData(e.target))}]); closeSheet(); toast('Yadda saxlanıldı ✓'); render(true); };
  if($('#clpass',s)) $('#clpass',s).onclick = () => passport(c.id);
  if($('#cldel',s)) $('#cldel',s).onclick = () => { if(!confirm('Silinsin?')) return; dropVisits(id); store.set('clients', list.filter(x=>x.id!==id)); closeSheet(); render(true); };
}

V.money = () => {
  const m = today().slice(0,7), done = store.get('appts',[]).filter(a=>a.done), mon = done.filter(a=>a.date.startsWith(m));
  const sum = a => a.reduce((s,x)=>s+(+x.price||0),0), goal = store.get('goal', 500), pct = Math.min(100, goal ? sum(mon)/goal*100 : 0);
  return `<div><h1>💰 <span class="shine">Gəlir</span></h1><p class="mut">“Bitdi” işarələnən yazılışlardan hesablanır.</p></div><div class="card hero"><span class="mut">Bu ay</span><div class="big">${sum(mon)} ₼</div><div class="bar"><b style="width:${pct}%"></b></div><p class="mut">Hədəfin ${Math.round(pct)}%-i</p></div><div class="tiles"><div class="card tile"><small>Bu gün</small><b>${sum(done.filter(a=>a.date===today()))} ₼</b></div><div class="card tile"><small>Bu ay müştəri</small><b>${mon.length}</b></div></div><label>Aylıq hədəf (₼)</label><input id="goal" type="number" inputmode="numeric" value="${esc(goal)}">`;
};

V.calc = () => {
  const c = store.get('calc', {mat:5, min:90, rate:10, other:2});
  return `<div><h1>🧮 <span class="shine">Qiymət hesabla</span></h1></div><div class="card">${[['mat','Bir müştəriyə material xərci (₼)'],['other','İşıq, icarə, steril paket payı (₼)'],['min','İş vaxtı (dəqiqə)'],['rate','Bir saatda qazanmaq istədiyin (₼)']].map(([k,l])=>`<label>${l}</label><input type="number" inputmode="decimal" data-calc="${k}" value="${esc(c[k])}">`).join('')}</div><div class="card hero"><span class="mut">Minimum qiymət</span><div class="big" id="cres">${calcVal(c)} ₼</div><p class="mut">Bundan aşağı işləsən, istədiyin saatlıq qazanc alınmır. Şəhərindəki bazar qiymətini də nəzərə al.</p></div>`;
};
const calcVal = c => Math.ceil((+c.mat||0) + (+c.other||0) + (+c.min||0)/60*(+c.rate||0));

const STAGES = ['Köhnə örtüyün çıxarılması','Kutikula','Forma','Baza və düzəltmə','Rəng','Dizayn','Top və yağ'];
let tm = {stage:0, start:null, log:[]}, tint;
const mmss = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
V.timer = () => {
  const hist = store.get('times', []), el = tm.start ? Math.floor((Date.now()-tm.start)/1000) : 0;
  return `<div><h1>⏱️ <span class="shine">Taymer</span></h1><p class="mut">Hər mərhələ bitəndə düyməyə bas. Harada vaxt itdiyini görəcəksən.</p></div><div class="card hero"><p style="text-align:center">${tm.start?`${tm.stage+1}/${STAGES.length} · <b>${STAGES[tm.stage]}</b>`:'Hazırsan?'}</p><div class="big" id="clock">${mmss(el)}</div><button class="btn" data-act="tnext">${tm.start?(tm.stage===STAGES.length-1?'🏁 Bitir':'Növbəti mərhələ ›'):'▶️ Başla'}</button>${tm.start?'<button class="btn ghost" data-act="tstop">Ləğv et</button>':''}</div>${hist.slice(-5).reverse().map(h=>{ const total=h.log.reduce((a,b)=>a+b,0), max=Math.max(...h.log); return `<div class="card"><b>${fmtDate(h.date)} · cəmi ${mmss(total)}</b>${h.log.map((v,i)=>`<div style="display:flex;justify-content:space-between" class="mut"><span>${STAGES[i]}</span><span style="${v===max?'color:var(--gold);font-weight:700':''}">${mmss(v)}</span></div>`).join('')}</div>`; }).join('')}`;
};

const DEFAULT_PRICES = 'Manikür | \nGel-lak ilə manikür | \nDırnaq uzatma | \nKorreksiya | \nDizayn (1 dırnaq) | \nPedikür | ';
V.prices = () => `<div><h1>🏷️ <span class="shine">Qiymət siyahısı</span></h1><p class="mut">Hər sətir: xidmət | qiymət. Sonra story üçün gözəl şəkil hazırla.</p></div><textarea id="plist" rows="9">${esc(store.get('prices', DEFAULT_PRICES))}</textarea><button class="btn" data-act="pimg">🖼️ Story şəkli hazırla</button><div id="pout"></div>`;
let priceBlob;
function priceImage(){
  const p = profile(), rows = $('#plist').value.split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(r=>r[0]).slice(0,14);
  const c = document.createElement('canvas'); c.width=1080; c.height=1920; const g=c.getContext('2d');
  const bg = g.createLinearGradient(0,0,1080,1920); bg.addColorStop(0,'#fbe3e8'); bg.addColorStop(.55,'#f6cfd9'); bg.addColorStop(1,'#e9c9e8'); g.fillStyle=bg; g.fillRect(0,0,1080,1920);
  g.fillStyle='rgba(255,255,255,.72)'; g.beginPath(); g.roundRect(70,210,940,1500,60); g.fill();
  g.textAlign='center'; g.fillStyle='#4a1633'; g.font='700 76px Georgia'; g.fillText(p.salon||p.name||'Nail Studio',540,360,860);
  g.font='italic 44px Georgia'; g.fillStyle='#a3466c'; g.fillText('Qiymət siyahısı',540,440);
  const step = Math.min(100, 1000/Math.max(rows.length,1));
  rows.forEach(([n,v],i)=>{ const y=580+i*step; g.textAlign='left'; g.fillStyle='#4a1633'; g.font='42px -apple-system, sans-serif'; g.fillText(n,150,y,600); g.textAlign='right'; g.font='700 44px -apple-system, sans-serif'; g.fillText(v?v+' ₼':'—',930,y,180); g.fillStyle='rgba(74,22,51,.15)'; g.fillRect(150,y+28,780,2); });
  g.textAlign='center'; g.fillStyle='#4a1633'; g.font='40px -apple-system, sans-serif';
  if(p.insta) g.fillText('📷 @'+p.insta.replace('@',''),540,1615,860); if(p.phone) g.fillText('📞 '+p.phone,540,1675,860);
  c.toBlob(b => { priceBlob=b; $('#pout').innerHTML=`<img src="${URL.createObjectURL(b)}" style="width:100%;border-radius:22px;margin-top:14px" alt="Qiymət siyahısı"><button class="btn" id="pshare">📤 Paylaş / yadda saxla</button>`; $('#pshare').onclick=()=>share(priceBlob,'qiymet.png'); $('#pout').scrollIntoView({behavior:'smooth'}); }, 'image/png');
}
async function share(blob, name){
  const f = new File([blob], name, {type:blob.type});
  if(navigator.canShare && navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); }catch{} return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click();
}

V.msgs = () => `<div><h1>💬 <span class="shine">Hazır mesajlar</span></h1><p class="mut">Kopyala və göndər.</p></div>${MESSAGES.map(([t,m],i)=>`<div class="card tap" data-msg="${i}"><b>${t}</b><p class="mut">${esc(fill(m))}</p></div>`).join('')}`;

// ---------- hazır kontent və sifariş ----------
const costSum = () => COSTS.reduce((a,c)=>a+c.usd,0).toFixed(2);
V.content = () => `<div><h1>🚀 <span class="shine">Hazır postlar</span></h1><p class="mut">Üzərində “Aysun Nails PRO” yazılıb. Paylaş və mətni kopyala.</p></div>
  <button class="btn" data-go="trends">🔥 Trend videolar</button><button class="btn ghost" data-go="create">✨ Öz şəkil və videonu yarat</button>
  <div class="photos" style="margin-top:14px">${POSTS.map(p=>`<div class="ph tap" data-post="${p.id}" style="aspect-ratio:9/16"><img src="${p.img}" alt="${esc(p.title)}" loading="lazy"><div>${p.video?'▶️ ':''}${esc(p.title)}</div></div>`).join('')}</div>
  <h2>Yeni səhifə necə böyüyür</h2><div class="card"><ol class="steps">${['Instagram-da Reels, TikTok-da video paylaş: səni hələ tanımayanlara ən çox video göstərilir.','Hər gün 1 video, 2–3 həftə fasiləsiz. Sonra hansına çox baxıldığını yoxla və ona oxşarını sifariş et.','İlk saniyədə sual və ya seçim olsun: “1, 2, 3?”','Paylaşanda Instagram-ın öz kitabxanasından trend səs əlavə et.','Hər şərhə cavab ver.','Bakı heşteqləri və məkan əlavə et: müştəri yaxından gəlməlidir.'].map(x=>`<li>${x}</li>`).join('')}</ol></div>
  <div class="card"><b>⚠️ Vacib</b><p class="mut">Bu şəkillər süni intellektlə (AI) yaradılır. Onları “mənim işim” kimi göstərmə: müştəri eyni nəticəni gözləyib məyus ola bilər. “İlham / AI” yazısını saxla və paylaşanda AI etiketini yandır. Öz işlərin olduqca onları da tez-tez paylaş.</p></div>
  <div class="card tap" data-act="costs"><div class="row"><i class="ico">🧾</i><div class="grow"><b>Generasiya xərci</b><br><span class="mut">cəmi $${costSum()}</span></div><span>›</span></div></div>`;
function openPost(id){
  const p = POSTS.find(x=>x.id===id); if(!p) return;
  const s = sheet(`<h2>${esc(p.title)}</h2>${p.video?`<video src="${p.video}" poster="${p.img}" controls autoplay muted loop playsinline style="width:100%;border-radius:22px"></video>`:`<img src="${p.img}" alt="" style="width:100%;border-radius:22px">`}
  ${p.video?'<button class="btn" data-sh="v" disabled>⏳ Video hazırlanır…</button>':''}<button class="btn ghost" data-sh="i" disabled>⏳ Şəkil hazırlanır…</button>
  <h2>Mətn</h2><div class="card" style="white-space:pre-wrap;font-size:14px">${esc(p.caption)}</div><button class="btn ghost" id="pcap">📋 Mətni kopyala</button>`);
  $('#pcap',s).onclick = () => copy(p.caption);
  // fayl əvvəlcədən yüklənir: iPhone paylaşma pəncərəsini yalnız toxunuşdan dərhal sonra açır
  for(const [k,url,name,label] of [['v',p.video,`aysun-${id}.mp4`,'📤 Videonu paylaş / yadda saxla'],['i',p.img,`aysun-${id}.jpg`,'🖼️ Şəkli paylaş / yadda saxla']]){
    if(!url) continue;
    const b = $(`[data-sh="${k}"]`,s);
    fetch(url).then(r=>{ if(!r.ok) throw 0; return r.blob(); }).then(blob=>{ b.disabled=false; b.textContent=label; b.onclick=()=>share(blob,name); }).catch(()=>{ b.textContent='İnternet yoxdur'; });
  }
}
function costs(){
  sheet(`<h2>🧾 Generasiya xərci</h2><div class="card hero big">$${costSum()}</div><div class="card">${COSTS.slice().reverse().map(c=>`<div class="check" style="justify-content:space-between"><span>${fmtDate(c.date)} · ${c.id==='icon'?'tətbiqin ikonu':c.id==='base'?'firma fonu':c.id==='ideas'?'ideya fotoları':c.id.endsWith('-video')?'hərəkətli video':esc(POSTS.find(p=>p.id===c.id)?.title||'sınaq şəkli')}</span><b>$${c.usd.toFixed(2)}</b></div>`).join('')}</div><p class="mut">1 şəkil təxminən $0.02. Şəkildən hazırlanan video pulsuzdur.</p>`);
}

// ---------- istəklər ----------
const WISH = [
  ['➕','Əlavə et','məs. proqrama pedikür dizaynları əlavə et'],
  ['✏️','Dəyiş','məs. yazılar daha böyük olsun'],
  ['🗑','Sil','məs. “Gəlir” bölməsi mənə lazım deyil'],
  ['🐞','İşləmir','məs. şəkil əlavə edəndə heç nə olmur'],
];
let wishKind = 0;
V.wish = () => {
  const sent = store.get('wishes', []);
  return `<div><h1>💌 <span class="shine">İstəyim</span></h1><p class="mut">Proqramda nəyisə dəyişmək istəyirsən? Sadəcə öz sözlərinlə yaz.</p></div>
  <div class="card"><p><b>1.</b> Nə istəyirsən?</p><div class="wrap" style="margin:10px 0">${WISH.map(([i,n],k)=>`<button class="chip ${k===wishKind?'on':''}" data-wk="${k}">${i} ${n}</button>`).join('')}</div>
  <p><b>2.</b> Yaz:</p><textarea id="wtext" rows="5" style="margin-top:8px" placeholder="${WISH[wishKind][2]}">${esc(store.get('wdraft',''))}</textarea>
  <p style="margin-top:12px"><b>3.</b> Göndər:</p><button class="btn" data-act="wsend">💌 Göndər</button></div>
  <button class="btn ghost" data-go="create">📸 Yeni şəkil və ya video istəyirsən? Bura bas</button>
  <p class="mut">Hazır olanda aşağıda “Yeniliklər”də görəcəksən. Heç nəyi yeniləmək lazım deyil: proqramı bağlayıb açmaq bəsdir.</p>
  <h2>✨ Yeniliklər</h2><div class="card">${NEWS.slice(0,10).map(([d,t])=>`<div class="check"><i>✓</i><div style="flex:1">${esc(t)}<br><small class="mut">${fmtDate(d)}</small></div></div>`).join('')}</div>
  ${sent.length?`<h2>Göndərdiklərim</h2>${sent.slice(0,8).map(w=>`<div class="card"><span class="badge">${WISH[w.k]?.[0]||''} ${WISH[w.k]?.[1]||''}</span><small class="mut">${fmtDate(w.date)}</small><p>${esc(w.text)}</p></div>`).join('')}`:''}`;
};
async function wishSend(){
  const t = $('#wtext').value.trim(); if(!t) return toast('Əvvəlcə istəyini yaz ✍️');
  const k = wishKind;
  if(!serverUrl()) return toast('Göndərmə hələ qoşulur 💕');
  if(!appCode()){ toast('Əvvəlcə kodu yaz'); return go('create'); }
  try{ await api('/wish', {kind:WISH[k][1], text:t}); }catch(e){ return toast(errText(e)); }
  store.set('wishes', [{k, text:t, date:today()}, ...store.get('wishes',[])].slice(0,30)); store.set('wdraft',''); render(true); burst(innerWidth/2, innerHeight/2, 80); toast('Göndərildi! 💌');
}

V.help = () => `<div><h1>❓ <span class="shine">Necə istifadə edim</span></h1></div>${[
  ['🚀','Postlar','Hazır video və şəkillər. Birinə toxun → “Paylaş” → Instagram. Sonra “Mətni kopyala” və Instagram-da yapışdır.'],
  ['💅','İdeyalar','Dizaynlar və necə etmək. ♥ bassan, “sevimlilər”də qalır.'],
  ['📖','Kataloq','Öz işlərinin şəklini əlavə et. “Müştəri rejimi” ilə müştəriyə göstər.'],
  ['🤳','Əlimdə sına','Dizayna toxun → “Əlimdə sına” → müştərinin əlini çək. Dırnaqlar onun əlində görünəcək.'],
  ['📌','Skrinşotu sına','Müştərinin Pinterest şəklini seç, sonra onun əlini çək.'],
  ['🎞️','Əvvəl → Sonra','2 real şəkil seç: 7 saniyəlik loqolu video hazır olur. Pulsuz.'],
  ['🕒','Boş saatlar','Günü seç, story şəkli hazır olur.'],
  ['📒','Pasport','Müştərilər → ada toxun → Pasport. 3 həftə sonra tətbiq xatırladır.'],
  ['🔗','Müştəri səhifəsi','QR kodu göstər: müştəri dizayn seçib WhatsApp-da yazılır.'],
  ['✨','Yarat','“Postlar”da: istəyini yaz → şəkil → bəyəndinsə video.'],
  ['💌','İstəyim','Proqramda nəyi dəyişmək istəyirsən, yaz və “Göndər” bas.'],
  ['🧰','Daha çox','Reels ideyaları, yazılışlar, müştərilər, gəlir, taymer, qiymət siyahısı.']
].map(([i,t,d])=>`<div class="card"><div class="row"><i class="ico">${i}</i><div class="grow"><b>${t}</b><br><span class="mut">${d}</span></div></div></div>`).join('')}<button class="btn" data-go="home">Aydındır 👍</button>`;

const installHint = () => (matchMedia('(display-mode: standalone)').matches || navigator.standalone) ? '' :
  `<div class="card" style="border-color:var(--gold)"><b>📲 Telefona proqram kimi qur</b><ol class="steps"><li>Bu səhifə <b>Safari</b>-də açıq olsun</li><li>“Paylaş” düyməsini bas (yuxarı oxlu kvadrat)</li><li><b>“Ana ekrana əlavə et”</b> seç, sonra “Əlavə et”</li></ol></div>`;

// ---------- kataloq şəkilləri ----------
let urls = [];
async function paintPhotos(){
  const list = await allWorks(), g = $('#phgrid'); if(!g) return;
  urls.forEach(URL.revokeObjectURL); urls = [];
  g.innerHTML = list.map(w=>{ const u=URL.createObjectURL(w.blob); urls.push(u); return `<div class="ph tap" data-work="${w.id}"><img src="${u}" alt="${esc(w.title||'İş')}"><div>${esc(w.title||'')}${w.price?' · '+esc(w.price)+' ₼':''}</div></div>`; }).join('');
  $('#phempty').hidden = !!list.length;
}
async function shrink(file){
  const img = await createImageBitmap(file, {imageOrientation:'from-image'});
  const k = Math.min(1, 1800/Math.max(img.width,img.height)), c = document.createElement('canvas');
  c.width = img.width*k; c.height = img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return new Promise(ok => c.toBlob(ok,'image/jpeg',.88));
}
async function addPhotos(files){
  let n = 0;
  for(const f of files){ try{ const blob = await shrink(f); await works('readwrite', s => s.put({id:Date.now()+n, blob, title:'', price:''})); n++; }catch{ toast('Bu şəkil açılmadı'); } }
  if(n){ navigator.storage?.persist?.(); toast(n+' şəkil əlavə olundu 💕'); burst(innerWidth/2, innerHeight/3, 60); }
  paintPhotos();
}
async function watermark(blob){
  const p = profile(), img = await createImageBitmap(blob), c = document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d'); g.drawImage(img,0,0);
  const text = p.insta ? '@'+p.insta.replace('@','') : (p.salon||p.name);
  if(text){ const fs=Math.round(c.width*.045); g.font=`600 ${fs}px -apple-system, sans-serif`; g.textAlign='right'; g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=fs*.4; g.fillStyle='rgba(255,255,255,.92)'; g.fillText(text, c.width-fs, c.height-fs); }
  return new Promise(ok => c.toBlob(ok,'image/jpeg',.92));
}
async function openWork(id){
  const w = (await allWorks()).find(x=>x.id===id); if(!w) return;
  const ready = await watermark(w.blob);
  const s = sheet(`<h2>İşim</h2><img src="${URL.createObjectURL(w.blob)}" style="width:100%;border-radius:20px" alt=""><label>Ad</label><input id="wt" value="${esc(w.title)}" placeholder="məs. İncili frenç"><label>Qiymət (₼)</label><input id="wp" type="number" inputmode="decimal" value="${esc(w.price)}"><button class="btn" id="wtry">🤳 Əlimdə sına</button><button class="btn ghost" id="wsh">📤 Adımla paylaş</button><button class="btn ghost" id="wdel">🗑 Sil</button>`);
  const save = async () => { w.title=$('#wt',s).value; w.price=$('#wp',s).value; await works('readwrite', st=>st.put(w)); paintPhotos(); };
  $('#wt',s).onchange = save; $('#wp',s).onchange = save;
  $('#wsh',s).onclick = () => share(ready,'islerim.jpg');
  $('#wtry',s).onclick = () => openTryOn({refBlob:w.blob}, w.title||'Mənim işim', URL.createObjectURL(w.blob));
  $('#wdel',s).onclick = async () => { if(!confirm('Bu şəkil silinsin?')) return; await works('readwrite', st=>st.delete(id)); closeSheet(); paintPhotos(); };
}
async function clientMode(){
  const ph = await allWorks(), p = profile(), prices = store.get('dprice',{});
  let slides = ph.map(w=>`<div class="slide"><img src="${URL.createObjectURL(w.blob)}" alt=""><h2>${esc(w.title)}</h2>${w.price?`<p class="shine" style="font-size:26px;font-weight:700">${esc(w.price)} ₼</p>`:''}</div>`);
  const fav = favs().map(findDesign).filter(Boolean);
  slides = slides.concat((fav.length||ph.length ? fav : DESIGNS.filter(d=>d.tag.includes('bakı'))).map(d=>`<div class="slide"><p class="mut">${PHOTO_IDS.has(d.id)?'İlham üçün foto (AI)':'İlham üçün eskiz'}</p><div style="width:100%;max-width:min(420px,52vh)">${pic(d)}</div><h1>${esc(d.n)}</h1><p class="mut">${SHAPES[d.shape]} · ${FINISHES[d.fin]}</p>${PHOTO_IDS.has(d.id)?`<button class="btn" data-try="${d.id}" style="max-width:320px">🤳 Əlimdə sına</button>`:''}${prices[d.id]?`<p class="shine" style="font-size:26px;font-weight:700">${esc(prices[d.id])} ₼</p>`:''}</div>`));
  const el = $('#show');
  el.innerHTML = `<header><b class="shine" style="font-size:20px">${esc(p.salon||p.name||'Kataloq')}</b><button class="x" id="shx" aria-label="Bağla">✕</button></header><div class="slides">${slides.join('')}</div><p class="mut" style="text-align:center;padding:8px 0 calc(env(safe-area-inset-bottom) + 14px)">‹ sürüşdürün ›</p>`;
  el.classList.add('on'); $('#shx').onclick = () => el.classList.remove('on');
}

// ---------- ayarlar ----------
function settings(){
  const p = profile();
  const s = sheet(`<h2>⚙️ Ayarlar</h2><h2>🎨 Proqramın rəngi</h2><div class="themes">${Object.entries(THEMES).map(([k,t])=>`<button type="button" class="theme ${k===themeKey?'on':''}" data-theme-key="${k}"><i style="background:linear-gradient(135deg,${t.bg} 45%,transparent 45%),${t.grad}"></i>${t.n}</button>`).join('')}</div><h2>👤 Məlumatlarım</h2><form>${[['name','Adın'],['salon','Salonun / brendin adı'],['insta','Instagram istifadəçi adı'],['phone','Telefon']].map(([k,l])=>`<label>${l}</label><input name="${k}" value="${esc(p[k]||'')}">`).join('')}<button class="btn">Yadda saxla</button></form><h2>Ehtiyat nüsxə</h2><p class="mut">Yazılışlar, müştərilər və ayarlar. Şəkillər bu fayla daxil deyil (onlar Foto qalereyanda da qalsın).</p><button class="btn ghost" id="bk">⬇️ Nüsxəni yadda saxla</button><label class="btn ghost" style="color:var(--txt);font-size:16px">⬆️ Nüsxəni bərpa et<input type="file" id="rs" accept=".json,application/json" hidden></label><h2>Telefona quraşdırmaq</h2><ol class="steps"><li>Bu səhifəni Safari-də aç</li><li>Aşağıdakı “Paylaş” düyməsini bas</li><li>“Ana ekrana əlavə et” seç</li></ol>`);
  $$('[data-theme-key]',s).forEach(b=>b.onclick=()=>{ themeKey=b.dataset.themeKey; setTheme(themeKey); store.set('theme',themeKey); $$('[data-theme-key]',s).forEach(x=>x.classList.toggle('on',x===b)); });
  $('form',s).onsubmit = e => { e.preventDefault(); store.set('profile', Object.fromEntries(new FormData(e.target))); closeSheet(); toast('Yadda saxlanıldı ✓'); render(true); };
  $('#bk',s).onclick = () => { const o={}; Object.keys(localStorage).filter(k=>k.startsWith('ds_')).forEach(k=>o[k]=localStorage.getItem(k)); share(new Blob([JSON.stringify(o)],{type:'application/json'}),'aysun-nusxe.json'); };
  $('#rs',s).onchange = async e => { try{ const o=JSON.parse(await e.target.files[0].text()); const keys=Object.keys(o).filter(k=>k.startsWith('ds_')); if(!keys.length) throw 0; if(!confirm('Hazırkı məlumat nüsxə ilə əvəz olunsun?')) return; keys.forEach(k=>localStorage.setItem(k,o[k])); closeSheet(); render(); toast('Bərpa olundu ✓'); }catch{ toast('Fayl uyğun deyil'); } };
}

// ---------- naviqasiya ----------
const PARENT = {create:'content',content:'content',wish:'wish',home:'home',ideas:'ideas',lab:'ideas',catalog:'catalog',prices:'catalog',reels:'tools',iphone:'tools',tools:'tools',appts:'tools',clients:'tools',money:'tools',calc:'tools',timer:'tools',msgs:'tools',tips:'tools',help:'tools'};
function render(keep){
  const app = $('#app'), y = scrollY;
  app.innerHTML = `<div class="view" ${keep?'style="animation:none"':''}>${V[tab]()}</div>`;
  if(keep) $$('.view>*',app).forEach(e=>e.style.animation='none');
  $$('nav button').forEach(b=>b.classList.toggle('on', b.dataset.go===PARENT[tab]));
  scrollTo(0, keep ? y : 0);
  if(tab==='catalog') paintPhotos();
  if(tab==='create') refresh();
  clearInterval(tint);
  if(tab==='timer' && tm.start) tint = setInterval(()=>{ const c=$('#clock'); if(c) c.textContent = mmss(Math.floor((Date.now()-tm.start)/1000)); }, 500);
}
function go(t){ if(!V[t]) return; tab = t; if(location.hash !== '#'+t) history.pushState(null,'','#'+t); render(); }
addEventListener('popstate', () => { tab = V[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; closeSheet(); render(); });

const pick = a => a[Math.floor(Math.random()*a.length)];
const randomLook = () => ({shape:pick(Object.keys(SHAPES)), fin:pick(Object.keys(FINISHES)), c:pick(COLORS)[1], c2:pick(COLORS)[1], dec:pick(['none','none',...Object.keys(DECORS)])});
const ACT = {
  magic(){ const d = pick(DESIGNS); openDesign(d.id); $('#sheet .panel .hero').classList.add('roll'); burst(innerWidth/2, innerHeight/2, 60); },
  realab(){ const nm = h => (COLORS.find(c=>c[1]===h)||[''])[0];
    store.set('cdraft', `Forma: ${SHAPES[lab.shape]}. Effekt: ${FINISHES[lab.fin]}. Rəng: ${nm(lab.c)}.${['french','ombre','aura'].includes(lab.fin)?' İkinci rəng: '+nm(lab.c2)+'.':''} Dekor: ${DECORS[lab.dec]}.`); go('create'); },
  magiclab(){ lab = randomLook(); render(true); $('#labview').classList.add('roll'); },
  savelab(){ const m=myDesigns(), colorName=(COLORS.find(c=>c[1]===lab.c)||['Dizayn'])[0]; m.unshift({...lab, id:'my'+Date.now(), n:`${colorName} · ${FINISHES[lab.fin]}`, tag:[]}); store.set('mine',m); toast('“İdeyalar”da yadda saxlandı 💾'); burst(innerWidth/2, innerHeight/3, 70); },
  settings, show: clientMode,
  hook(){ const s = sheet(`<h2>🪝 Videonun ilk cümləsi</h2><div class="card hero big roll" style="font-size:24px;letter-spacing:0" id="hk">${pick(HOOKS)}</div><button class="btn" id="hn">🎲 Başqası</button><button class="btn ghost" id="hc">📋 Kopyala</button><h2>Heşteqlər</h2>${HASHTAGS.map((h,i)=>`<div class="card tap mut" data-tags="${i}">${h}</div>`).join('')}`); $('#hn',s).onclick = () => { const e=$('#hk',s); e.textContent=pick(HOOKS.filter(h=>h!==e.textContent)); e.classList.remove('roll'); void e.offsetWidth; e.classList.add('roll'); }; $('#hc',s).onclick = () => copy($('#hk',s).textContent); },
  wsend: wishSend,
  costs,
  newap(){ apForm(); }, newcl(){ clForm(); },
  tnext(){ if(!tm.start){ tm={stage:0,start:Date.now(),log:[]}; } else { tm.log.push(Math.round((Date.now()-tm.start)/1000)); if(tm.stage===STAGES.length-1){ const h=store.get('times',[]); h.push({date:today(),log:tm.log}); store.set('times',h.slice(-20)); tm={stage:0,start:null,log:[]}; burst(innerWidth/2, innerHeight/3, 90); toast('Bitdi! Afərin 🎉'); } else { tm.stage++; tm.start=Date.now(); } } render(true); },
  tstop(){ tm={stage:0,start:null,log:[]}; render(true); },
  pimg: priceImage
};

document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let m;
  if(m=q('[data-fav]')){ e.stopPropagation(); m.classList.toggle('on', toggleFav(m.dataset.fav)); if(filter==='sevimlilər') render(true); return; }
  if(m=q('[data-tick]')){ m.classList.toggle('on'); $('i',m).textContent = m.classList.contains('on')?'✓':''; return; }
  if(m=q('[data-check]')){ const k='check_'+today(), a=store.get(k,[]), i=+m.dataset.check, p=a.indexOf(i); p<0?a.push(i):a.splice(p,1); store.set(k,a); render(true); if(a.length===CHECKLIST.length){ burst(innerWidth/2, innerHeight/2, 100); toast('Hər şey hazırdır! 🌟'); } return; }
  if(m=q('[data-go]')){ closeSheet(); return go(m.dataset.go); }
  if(m=q('[data-act]')) return ACT[m.dataset.act]?.();
  if(m=q('[data-wk]')){ wishKind=+m.dataset.wk; return render(true); }
  if(m=q('[data-post]')) return openPost(m.dataset.post);
  if(m=q('[data-design]')) return openDesign(m.dataset.design);
  if(m=q('[data-reel]')) return openReel(m.dataset.reel);
  if(m=q('[data-filter]')){ filter=m.dataset.filter; const x=$('.chips').scrollLeft; render(true); $('.chips').scrollLeft=x; return; }
  if(m=q('[data-lab]')){ lab[m.dataset.lab]=m.dataset.v; return render(true); }
  if(m=q('[data-work]')) return openWork(+m.dataset.work);
  if(m=q('[data-paid]')){ const a=store.get('appts',[]), x=a.find(v=>v.id===+m.dataset.paid); x.done=!x.done; store.set('appts',a); render(true); if(x.done) burst(innerWidth/2, innerHeight/2, 50); return; }
  if(m=q('[data-editap]')) return apForm(+m.dataset.editap);
  if(m=q('[data-client]')) return clForm(+m.dataset.client);
  if(m=q('[data-msg]')) return copy(fill(MESSAGES[+m.dataset.msg][1]));
  if(m=q('[data-tags]')) return copy(HASHTAGS[+m.dataset.tags]);
});
document.addEventListener('change', e => {
  if(e.target.id==='addph'){ addPhotos([...e.target.files]); e.target.value=''; }
  if(e.target.id==='qsel') $('#qlinks').innerHTML = links(e.target.value);
  if(e.target.id==='goal'){ store.set('goal', +e.target.value||0); render(true); }
});
document.addEventListener('input', e => {
  if(e.target.dataset.calc){ const c=store.get('calc',{mat:5,min:90,rate:10,other:2}); c[e.target.dataset.calc]=e.target.value; store.set('calc',c); $('#cres').textContent = calcVal(c)+' ₼'; }
  if(e.target.id==='wtext') store.set('wdraft', e.target.value);
  if(e.target.id==='plist') store.set('prices', e.target.value);
});

// ---------- avtomatik yenilənmə: yeni versiya çıxanda tətbiq özü yenilənir ----------
let version;
async function checkUpdate(){
  try{
    const v = (await (await fetch('version.json?t='+Date.now(), {cache:'no-store'})).json()).v;
    if(version && v !== version && !$('#sheet').classList.contains('on') && !tm.start){ toast('Yeni versiya ✨'); setTimeout(()=>location.reload(), 900); return; }
    version ||= v;
  }catch{}
}
document.addEventListener('visibilitychange', () => { if(!document.hidden) checkUpdate(); });
checkUpdate(); setInterval(checkUpdate, 5*60e3);
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

