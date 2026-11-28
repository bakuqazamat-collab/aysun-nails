// Yeni funksiyalar: Pinterest skrinşotu sınağı, “Əvvəl → Sonra” videosu, boş saatlar storisi,
// müştəri pasportu, müştəri üçün səhifə + QR. (cloud.js-dəki drawBrand istifadə olunur.)

const plusTiles = () => `<div class="tiles">${[['pintry','📌','Skrinşotu sına','Pinterest modeli onun əlində'],['ba','🎞️','Əvvəl → Sonra','2 şəkildən video'],['slots','🕒','Boş saatlar','story şəkli'],['vcard','🔗','Müştəri səhifəsi','QR və link']].map(([a,i,t,s])=>`<div class="card tile tap" data-act="${a}"><i>${i}</i><b>${t}</b><small>${s}</small></div>`).join('')}</div>`;
const plusHome = () => { const due = dueClients(); return `${due.length?`<div class="card hero tap" data-go="clients"><div class="row"><i class="ico">💌</i><div class="grow"><b>${due.length} müştərinin vaxtı çatıb</b><br><span class="mut">${esc(due.slice(0,3).map(c=>c.name).join(', '))}</span></div><span>›</span></div></div>`:''}${plusTiles()}`; };

const loadImg = blob => createImageBitmap(blob, {imageOrientation:'from-image'});
const jpgOf = c => new Promise(ok=>c.toBlob(ok,'image/jpeg',.92));
function cover(g, img, x, y, w, h, zoom=1){
  const k = Math.max(w/img.width, h/img.height)*zoom;
  g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.drawImage(img, x+(w-img.width*k)/2, y+(h-img.height*k)/2, img.width*k, img.height*k); g.restore();
}
function pill(g, text, cx, cy, size, bg, color){
  g.save(); g.font=`700 ${size}px -apple-system, sans-serif`; g.textAlign='center'; g.textBaseline='middle';
  const w = g.measureText(text).width + size*1.6, h = size*1.9;
  g.fillStyle=bg; g.beginPath(); g.roundRect(cx-w/2, cy-h/2, w, h, h/2); g.fill(); g.fillStyle=color; g.fillText(text, cx, cy+size*.05); g.restore();
}

// ---------- 1) Pinterest skrinşotu → müştərinin əli ----------
function pinTry(){
  const s = sheet(`<h2>📌 Skrinşotu əlimdə sına</h2><ol class="steps"><li>Müştəri bəyəndiyi şəklin skrinşotunu göndərir</li><li>Mümkünsə kəs: yalnız dırnaqlar qalsın (nəticə daha dəqiq olur)</li><li>Burada seç, sonra onun əlini çək</li></ol><label class="btn" style="color:#fff;font-size:16px">🖼️ Skrinşotu seç<input type="file" accept="image/*" id="pinfile" hidden></label>`);
  $('#pinfile',s).onchange = async e => {
    const f = e.target.files[0]; if(!f) return;
    let small; try{ small = await fitJpeg(f, 1400); }catch{ return toast('Bu şəkil açılmadı'); }
    openTryOn({refBlob:small}, 'Müştərinin bəyəndiyi model', URL.createObjectURL(small));
  };
}

// ---------- 3) “Əvvəl → Sonra” videosu (telefonda hazırlanır, pulsuz) ----------
const BA_SEC = 7;
function baFrame(g, a, b, t){
  const W=720, H=1280;
  const scene = (img, zoom) => {
    // arxa fon: eyni şəklin tünd və yumşaq nüsxəsi
    const tiny = img.tiny || (img.tiny = (()=>{ const c=document.createElement('canvas'); c.width=18; c.height=32; cover(c.getContext('2d'), img, 0,0,18,32); return c; })());
    g.imageSmoothingEnabled = true; g.drawImage(tiny, 0,0,W,H); g.fillStyle='rgba(18,6,18,.55)'; g.fillRect(0,0,W,H);
    const h = Math.min(1000, W*img.height/img.width), y = 110 + (1000-h)/2;
    cover(g, img, 0, y, W, h, zoom);
  };
  const p = Math.min(1, Math.max(0, (t-2.6)/.9)), e = p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2;
  if(p<1) scene(a, 1+.05*Math.min(t,3.5)/3.5);
  if(p>0){
    g.save(); g.beginPath(); g.rect(0,0,W*e,H); g.clip(); scene(b, 1+.07*Math.max(0,t-2.6)/(BA_SEC-2.6)); g.restore();
    if(p<1){ g.fillStyle='#f0d08e'; g.fillRect(W*e-3,0,6,H); }
  }
  pill(g, e<.5?'ƏVVƏL':'SONRA ✨', W/2, 72, 38, e<.5?'rgba(0,0,0,.6)':'#f0d08e', e<.5?'#fff':'#2c132d');
  drawBrand(g, W, H);
}
async function makeBA(first, second, canvas){
  const type = ['video/mp4;codecs=avc1','video/mp4'].find(t=>window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if(!type) throw new Error('norec');
  const a = await loadImg(first), b = await loadImg(second);
  canvas.width=720; canvas.height=1280; const g = canvas.getContext('2d'); baFrame(g,a,b,0);
  const rec = new MediaRecorder(canvas.captureStream(30), {mimeType:type, videoBitsPerSecond:8e6}), chunks=[];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const stopped = new Promise(ok=>{ rec.onstop=ok; });
  rec.start(); const start = performance.now();
  await new Promise(ok=>{ const i=setInterval(()=>{ const t=(performance.now()-start)/1000; baFrame(g,a,b,Math.min(t,BA_SEC)); if(t>=BA_SEC){ clearInterval(i); ok(); } }, 1000/30); });
  rec.stop(); await stopped;
  const out = new Blob(chunks, {type:'video/mp4'});
  if(out.size < 50000) throw new Error('video');
  return out;
}
function baSheet(){
  const s = sheet(`<h2>🎞️ Əvvəl → Sonra</h2><p class="mut">Öz işinin 2 real şəkli. Əli eyni vəziyyətdə, eyni yerdə çək. Video pulsuzdur.</p>
  <div class="two">${[['b0','1. Əvvəl'],['b1','2. Sonra']].map(([id,l])=>`<label class="card tap" style="text-align:center;margin:0;color:var(--txt)"><span id="${id}p" style="font-size:34px">📷</span><br><b>${l}</b><input type="file" accept="image/*" id="${id}" hidden></label>`).join('')}</div>
  <button class="btn" id="bago">🎬 Video hazırla (7 saniyə)</button><div id="baout"></div>`);
  const files = [];
  ['b0','b1'].forEach((id,i)=>{ $('#'+id,s).onchange = async e => { const f=e.target.files[0]; if(!f) return; try{ files[i] = await fitJpeg(f, 1600); }catch{ return toast('Bu şəkil açılmadı'); } $(`#${id}p`,s).innerHTML = `<img src="${URL.createObjectURL(files[i])}" alt="" style="width:100%;height:110px;object-fit:cover;border-radius:12px">`; }; });
  let busy = false;
  $('#bago',s).onclick = async () => {
    if(busy) return; if(!files[0]||!files[1]) return toast('Əvvəlcə 2 şəkli seç');
    busy = true; const out = $('#baout',s);
    out.innerHTML = '<p class="mut" style="margin-top:12px">⏳ Hazırlanır… pəncərəni bağlama, başqa proqrama keçmə.</p><canvas style="width:100%;border-radius:22px"></canvas>';
    try{
      const video = await makeBA(files[0], files[1], $('canvas',out)), url = URL.createObjectURL(video);
      out.innerHTML = `<video src="${url}" controls autoplay muted loop playsinline style="width:100%;border-radius:22px;margin-top:14px"></video><button class="btn" id="bash">📤 Paylaş / yadda saxla</button><button class="btn ghost" id="bacap">📋 Mətni kopyala</button><p class="mut" style="margin-top:8px">Musiqini Instagram-da əlavə et.</p>`;
      $('#bash',out).onclick = () => share(video, 'aysun-evvel-sonra.mp4');
      $('#bacap',out).onclick = () => copy(`Əvvəl → Sonra ✨ Hansı daha çox xoşuna gəldi? 💅\n\n${ofDay(HASHTAGS)}`);
      burst(innerWidth/2, innerHeight/2, 70);
    }catch(e){ out.innerHTML = `<p class="mut">${e.message==='norec'?'Bu telefonda video yazmaq mümkün olmadı.':'Video alınmadı, bir də yoxla.'}</p>`; }
    finally{ busy = false; }
  };
}

// ---------- 4) “Boş saatlar” storisi ----------
const HOURS = ['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'];
const dayPlus = n => { const d=new Date(); d.setDate(d.getDate()+n); return new Date(d - d.getTimezoneOffset()*6e4).toISOString().slice(0,10); };
const busyHours = date => new Set(store.get('appts',[]).filter(a=>a.date===date && a.time).map(a=>a.time.slice(0,2)+':00'));
async function slotsImage(date, hours){
  const c = document.createElement('canvas'); c.width=1080; c.height=1920; const g=c.getContext('2d');
  const bg = await loadImg(await (await fetch('brend/base.jpg')).blob());
  cover(g,bg,0,0,1080,1920);
  const shade = g.createLinearGradient(0,0,0,1920); shade.addColorStop(0,'rgba(20,5,22,.88)'); shade.addColorStop(.6,'rgba(30,8,32,.74)'); shade.addColorStop(1,'rgba(20,5,22,.9)'); g.fillStyle=shade; g.fillRect(0,0,1080,1920);
  g.textAlign='center'; g.fillStyle='#fff'; g.font='700 92px Georgia'; g.fillText('Boş saatlar',540,330,940);
  const label = date===dayPlus(0)?'Bu gün':date===dayPlus(1)?'Sabah':'';
  g.fillStyle='#f0d08e'; g.font='italic 52px Georgia'; g.fillText(`${label?label+' · ':''}${fmtDate(date)}`,540,420,940);
  const cols = hours.length>4 ? 2 : 1, rows = Math.ceil(hours.length/cols), step = Math.min(150, 760/rows);
  hours.forEach((h,i)=>{ const last = cols===2 && hours.length%2 && i===hours.length-1; pill(g, h, cols===1||last?540:(i%2?750:330), 570+Math.floor(i/cols)*step+((760-rows*step)/2), 62, 'rgba(255,255,255,.93)', '#3a1030'); });
  g.textAlign='center'; g.textBaseline='alphabetic'; g.fillStyle='#fff'; g.font='600 46px -apple-system, sans-serif'; g.fillText('Yazılmaq üçün DM yaz 💌',540,1420,940);
  const p = profile(); g.font='40px -apple-system, sans-serif'; g.fillStyle='rgba(255,255,255,.85)';
  const contact = [p.insta && '@'+p.insta.replace('@',''), p.phone].filter(Boolean).join('  ·  '); if(contact) g.fillText(contact,540,1490,940);
  drawBrand(g,1080,1920);
  return jpgOf(c);
}
function slotsSheet(){
  let date = dayPlus(0), on;
  const s = sheet(`<h2>🕒 Boş saatlar storisi</h2><div class="two">${[[0,'Bu gün'],[1,'Sabah']].map(([n,l])=>`<button class="chip ${n?'':'on'}" data-sday="${n}">${l}</button>`).join('')}</div><label>Başqa gün</label><input type="date" id="sdate" value="${date}" min="${date}"><p class="mut" style="margin-top:12px">Yazılışı olan saatlar özü söndürülür. Toxunub dəyiş:</p><div id="shours" style="display:flex;flex-wrap:wrap;gap:8px"></div><button class="btn" id="sgo">🖼️ Story hazırla</button><div id="sout"></div>`);
  const paint = () => { $('#shours',s).innerHTML = HOURS.map(h=>`<button class="chip ${on.has(h)?'on':''}" data-hour="${h}">${h}</button>`).join(''); $$('[data-hour]',s).forEach(b=>b.onclick=()=>{ const h=b.dataset.hour; on.has(h)?on.delete(h):on.add(h); b.classList.toggle('on'); $('#sout',s).innerHTML=''; }); };
  const pickDay = d => { date = d; const b = busyHours(d), now = d===dayPlus(0) ? new Date().getHours() : -1; on = new Set(HOURS.filter(h=>!b.has(h) && parseInt(h)>now)); $('#sdate',s).value=d; $$('[data-sday]',s).forEach(x=>x.classList.toggle('on', dayPlus(+x.dataset.sday)===d)); $('#sout',s).innerHTML=''; paint(); };
  $$('[data-sday]',s).forEach(b=>b.onclick=()=>pickDay(dayPlus(+b.dataset.sday)));
  $('#sdate',s).onchange = e => e.target.value && pickDay(e.target.value);
  $('#sgo',s).onclick = async () => {
    const hours = HOURS.filter(h=>on.has(h)); if(!hours.length) return toast('Ən azı bir saat seç');
    let img; try{ img = await slotsImage(date, hours); }catch{ return toast('Şəkil alınmadı, internet var?'); }
    $('#sout',s).innerHTML = `<img src="${URL.createObjectURL(img)}" alt="Boş saatlar" style="width:100%;border-radius:22px;margin-top:14px"><button class="btn" id="sshare">📤 Paylaş / yadda saxla</button>`;
    $('#sshare',s).onclick = () => share(img, 'aysun-bos-saatlar.jpg'); $('#sout',s).scrollIntoView({behavior:'smooth'});
  };
  pickDay(date);
}

// ---------- 5) müştəri pasportu və 3 həftədən sonra xatırlatma ----------
const REMIND_DAYS = 21;
const daysSince = d => Math.round((new Date(today()) - new Date(d)) / 864e5);
const sameName = (a,b) => String(a||'').trim().toLocaleLowerCase('az') === String(b||'').trim().toLocaleLowerCase('az');
function lastVisit(c){
  const t = today();
  return [c.last, ...store.get('appts',[]).filter(a=>a.done && a.date<=t && sameName(a.name,c.name)).map(a=>a.date)].filter(Boolean).sort().pop();
}
function dueClients(){
  const ap = store.get('appts',[]), t = today();
  return store.get('clients',[]).filter(c=>{
    const last = lastVisit(c); if(!last || daysSince(last) < REMIND_DAYS) return false;
    if(c.reminded && daysSince(c.reminded) < 7) return false;
    return !ap.some(a=>!a.done && a.date>=t && sameName(a.name,c.name));
  });
}
const remindText = c => `Salam, ${c.name}! 💕 Dırnaqlarının yenilənmə vaxtı çatıb. Sənə hansı gün rahatdır? — ${profile().name||'Aysun'}`;
const dueBlock = () => { const due = dueClients(); return due.length ? `<h2>💌 Vaxtı çatıb</h2>${due.map(c=>`<div class="card"><b>${esc(c.name)}</b><br><span class="mut">son gəliş: ${daysSince(lastVisit(c))} gün əvvəl</span><div class="two" style="margin-top:10px">${c.phone?`<a class="btn ghost" target="_blank" rel="noopener" href="${wa(c.phone, remindText(c))}">💬 Xatırlat</a>`:`<button class="btn ghost" data-remcopy="${c.id}">📋 Mətni kopyala</button>`}<button class="btn ghost" data-reminded="${c.id}">✓ Yazdım</button></div></div>`).join('')}<h2>Hamısı</h2>` : ''; };

const visitDb = new Promise((ok,no)=>{ const r=indexedDB.open('aysun-visits',1); r.onupgradeneeded=()=>r.result.createObjectStore('visits',{keyPath:'id'}); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
async function visits(mode, fn){ const d=await visitDb; return new Promise((ok,no)=>{ const t=d.transaction('visits',mode), q=fn(t.objectStore('visits')); t.oncomplete=()=>ok(q&&q.result); t.onerror=()=>no(t.error); }); }
const visitsOf = async id => (await visits('readonly', s=>s.getAll())||[]).filter(v=>v.client===id).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
async function setLast(id){
  const list = store.get('clients',[]), c = list.find(x=>x.id===id); if(!c) return;
  c.last = (await visitsOf(id))[0]?.date || ''; store.set('clients', list);
}
async function dropVisits(id){ for(const v of await visitsOf(id)) await visits('readwrite', s=>s.delete(v.id)); }
async function passport(id){
  const c = store.get('clients',[]).find(x=>x.id===id); if(!c) return;
  const list = await visitsOf(id), last = lastVisit(c);
  const s = sheet(`<h2>📒 ${esc(c.name)}</h2><p class="mut">${[c.like&&'💗 '+c.like, c.allergy&&'⚠️ '+c.allergy].filter(Boolean).map(esc).join(' · ')}${last?`<br>Son gəliş: ${fmtDate(last)} (${daysSince(last)} gün əvvəl)`:''}</p>
  <div class="card"><b>➕ Bugünkü işi əlavə et</b><label>Tarix</label><input type="date" id="vdate" value="${today()}" max="${today()}"><label>Rəng / dizayn / qeyd</label><input id="vnote" placeholder="məs. albalı, kvadrat"><label class="btn ghost" style="color:var(--txt);font-size:16px"><span id="vlabel">📷 İşin şəkli (istəyə görə)</span><input type="file" accept="image/*" id="vfile" hidden></label><button class="btn" id="vsave">Yadda saxla</button></div>
  ${list.map(v=>`<div class="card">${v.blob?`<img src="${URL.createObjectURL(v.blob)}" alt="" style="width:100%;border-radius:16px;margin-bottom:8px">`:''}<div class="row"><div class="grow"><b>${fmtDate(v.date)}</b><br><span class="mut">${esc(v.note)}</span></div>${v.blob?`<button class="chip" data-vtry="${v.id}">🤳 Sına</button>`:''}<button class="chip" data-vdel="${v.id}" aria-label="Sil">🗑</button></div></div>`).join('')||'<p class="mut">Hələ qeyd yoxdur. 3 həftə sonra tətbiq özü xatırladacaq.</p>'}`);
  let photo = null, saving = false;
  $('#vfile',s).onchange = async e => { const f=e.target.files[0]; if(!f) return; try{ photo = await shrink(f); $('#vlabel',s).textContent='✓ Şəkil seçildi'; }catch{ toast('Bu şəkil açılmadı'); } };
  $('#vsave',s).onclick = async () => {
    const note = $('#vnote',s).value.trim(); if(!photo && !note) return toast('Şəkil və ya qeyd əlavə et');
    if(saving) return; saving = true;
    try{ await visits('readwrite', st=>st.put({id:Date.now(), client:id, date:$('#vdate',s).value||today(), note, blob:photo})); navigator.storage?.persist?.(); await setLast(id); toast('Pasporta əlavə olundu 💕'); render(true); passport(id); }
    catch{ saving = false; toast('Yaddaşa yazmaq alınmadı'); }
  };
  $$('[data-vdel]',s).forEach(b=>b.onclick=async()=>{ if(!confirm('Bu qeyd silinsin?')) return; await visits('readwrite', st=>st.delete(+b.dataset.vdel)); await setLast(id); render(true); passport(id); });
  $$('[data-vtry]',s).forEach(b=>b.onclick=()=>{ const v=list.find(x=>x.id===+b.dataset.vtry); openTryOn({refBlob:v.blob}, v.note||'Əvvəlki dizayn', URL.createObjectURL(v.blob)); });
}

// ---------- 6) müştəri üçün səhifə və QR ----------
// Məlumat linkin “#” hissəsindədir: serverə göndərilmir, yalnız linki açan görür.
const pageBase = () => new URL('musteri.html', location.origin + location.pathname).href;
function clientLink(opt){
  const p = profile(), data = {n: p.salon||p.name||'Aysun Nails PRO', w: opt.phone, i: (p.insta||'').replace('@','')};
  const prices = store.get('prices', DEFAULT_PRICES).split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(r=>r[0]&&r[1]).slice(0,12).map(r=>[r[0].slice(0,40), r[1].slice(0,12)]);
  if(prices.length) data.p = prices;
  const fav = favs().filter(id=>PHOTO_IDS.has(id)).slice(0,16); if(fav.length) data.d = fav;
  const bin = String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)));
  return pageBase() + '#' + btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function qrCard(link){
  const q = document.createElement('canvas'); QR.draw(q, link, 760);
  const c = document.createElement('canvas'); c.width=1080; c.height=1500; const g=c.getContext('2d');
  const bg = g.createLinearGradient(0,0,1080,1500); bg.addColorStop(0,'#2c132d'); bg.addColorStop(1,'#160b16'); g.fillStyle=bg; g.fillRect(0,0,1080,1500);
  g.textAlign='center'; g.fillStyle='#f0d08e'; g.font='700 66px Georgia'; g.fillText('AYSUN NAILS PRO',540,170,960);
  g.fillStyle='#fff'; g.font='44px -apple-system, sans-serif'; g.fillText('Kameranı yönəlt: dizaynlar və yazılış',540,270,960);
  g.fillStyle='#fff'; g.beginPath(); g.roundRect(90,350,900,900,50); g.fill();
  g.imageSmoothingEnabled=false; g.drawImage(q,110,370,860,860);
  g.fillStyle='#f0d08e'; g.font='italic 46px Georgia'; g.fillText('Bəyən, seç, yazıl 💅',540,1370,960);
  return jpgOf(c);
}
async function vcardSheet(){
  const p = profile();
  const s = sheet(`<h2>🔗 Müştəri səhifəsi</h2><p class="mut">Müştəri bu linki və ya QR kodu açır: dizaynları görür və sənə WhatsApp-da yazılır.</p><label>WhatsApp nömrən</label><input id="vphone" type="tel" inputmode="tel" value="${esc(p.phone||'')}" placeholder="050 123 45 67"><p class="mut">Səhifədə görünəcək: salonun adı, bu nömrə, Instagram, qiymət siyahın (doldurulmuş sətirlər) və ❤️ sevimli dizaynların (yoxdursa, Bakıda populyar olanlar). Linki alan hər kəs bunları görür.</p><button class="btn" id="vmake">✨ QR və link hazırla</button><div id="vout"></div>`);
  $('#vmake',s).onclick = async () => {
    const phone = $('#vphone',s).value.trim(); if(phone.replace(/\D/g,'').length < 9) return toast('WhatsApp nömrəsini tam yaz');
    store.set('profile', {...profile(), phone});
    let link, card; try{ link = clientLink({phone}); card = await qrCard(link); }catch{ return toast('QR alınmadı. Qiymət siyahısını qısalt.'); }
    $('#vout',s).innerHTML = `<img src="${URL.createObjectURL(card)}" alt="QR kod" style="width:100%;border-radius:22px;margin-top:14px"><button class="btn" id="vshare">📤 QR şəklini yadda saxla</button><button class="btn ghost" id="vcopy">📋 Linki kopyala</button><a class="btn ghost" target="_blank" rel="noopener" href="${esc(link)}">👀 Səhifəyə bax</a><p class="mut" style="margin-top:8px">Qiymət və ya sevimlilər dəyişəndə QR-ı yenidən hazırla.</p>`;
    $('#vshare',s).onclick = () => share(card,'aysun-qr.jpg'); $('#vcopy',s).onclick = () => copy(link); $('#vout',s).scrollIntoView({behavior:'smooth'});
  };
}

Object.assign(ACT, { pintry: pinTry, ba: baSheet, slots: slotsSheet, vcard: vcardSheet });
document.addEventListener('click', e => {
  let m;
  if(m=e.target.closest('[data-reminded]')){ const list=store.get('clients',[]), c=list.find(x=>x.id===+m.dataset.reminded); if(c){ c.reminded=today(); store.set('clients',list); render(true); } }
  if(m=e.target.closest('[data-remcopy]')){ const c=store.get('clients',[]).find(x=>x.id===+m.dataset.remcopy); if(c) copy(remindText(c)); }
});
