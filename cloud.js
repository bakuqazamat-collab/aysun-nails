// “Yarat”: Aysun özü şəkil və video yaradır, istəkləri isə serverdə toplanır.
const serverUrl = () => store.get('server_test', '') || SERVER;
const appCode = () => store.get('code', '');
const ERR = {
  code:'Kod səhvdir', locked:'Çox səhv cəhd oldu. 1 saat sonra yoxla.', daylimit:'Bu günün limiti bitdi. Sabah davam edərik 🌙',
  monthlimit:'Bu ayın limiti bitdi', balance:'Generasiya balansı bitib. Həyat yoldaşına de.', kie:'Generasiya xidməti cavab vermədi. Bir az sonra yoxla.',
  translate:'Yazını başa düşmədim, başqa cür yaz', upload:'Şəkil göndərilmədi, başqa şəkil yoxla', empty:'Əvvəlcə istəyini yaz ✍️', expired:'Faylın vaxtı keçib', net:'İnternet yoxdur və ya server cavab vermir'
};
async function api(path, body, raw){
  let r;
  try{ r = await fetch(serverUrl()+path, {method: body?'POST':'GET', headers:{'X-Code':appCode(), ...(body?{'Content-Type':'application/json'}:{})}, body: body?JSON.stringify(body):undefined}); }
  catch{ throw new Error('net'); }
  if(!r.ok){ const e = await r.json().catch(()=>({})); if(e.error==='code') store.set('code',''); throw new Error(e.error||'net'); }
  return raw ? r.blob() : r.json();
}
const errText = e => ERR[e.message] || 'Nəsə alınmadı, bir az sonra yoxla';

// hazır fayllar telefonda qalır
const aiDb = new Promise((ok,no)=>{ const r=indexedDB.open('aysun-ai',1); r.onupgradeneeded=()=>r.result.createObjectStore('files',{keyPath:'id'}); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
async function aiStore(mode, fn){ const d=await aiDb; return new Promise((ok,no)=>{ const t=d.transaction('files',mode), q=fn(t.objectStore('files')); t.oncomplete=()=>ok(q&&q.result); t.onerror=()=>no(t.error); }); }

// ---------- firma nişanı ----------
function drawBrand(g, w, h){
  const cx=w/2, cy=h*.815, r=w*.060;
  g.save(); g.shadowColor='rgba(20,0,20,.9)'; g.shadowBlur=w/45; g.strokeStyle=g.fillStyle='#f0d08e'; g.lineWidth=Math.max(2,w/300);
  g.textAlign='center'; g.textBaseline='middle';
  g.beginPath(); g.arc(cx,cy,r,0,7); g.stroke();
  g.font=`italic 700 ${r*1.35}px Georgia, serif`; g.fillText('A', cx-w*.004, cy);
  g.font=`700 ${w*.048}px Georgia, serif`; g.fillText('AYSUN NAILS PRO', cx, cy+r+h*.030, w*.9);
  g.restore();
}
async function brandPhoto(blob){
  const img = await createImageBitmap(blob), c = document.createElement('canvas'); c.width=1080; c.height=1920;
  const g = c.getContext('2d'), k = Math.max(1080/img.width, 1920/img.height);
  g.drawImage(img, (1080-img.width*k)/2, (1920-img.height*k)/2, img.width*k, img.height*k); drawBrand(g,1080,1920);
  return new Promise(ok=>c.toBlob(ok,'image/jpeg',.92));
}
// video: telefonun özündə kadr-kadr üzərinə nişan çəkilib yenidən yazılır
async function brandVideo(blob){
  const type = ['video/mp4;codecs=avc1','video/mp4'].find(t=>window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if(!type) throw new Error('norec');
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = URL.createObjectURL(blob);
  v.style.cssText = 'position:fixed;width:2px;height:2px;opacity:.01;left:0;bottom:0'; document.body.append(v);
  try{
    await new Promise((ok,no)=>{ v.onloadeddata=ok; v.onerror=()=>no(new Error('video')); });
    const c = document.createElement('canvas'); c.width=720; c.height=1280; const g=c.getContext('2d');
    const paint = () => { const k=Math.max(720/v.videoWidth,1280/v.videoHeight); g.drawImage(v,(720-v.videoWidth*k)/2,(1280-v.videoHeight*k)/2,v.videoWidth*k,v.videoHeight*k); drawBrand(g,720,1280); };
    paint();
    const rec = new MediaRecorder(c.captureStream(30), {mimeType:type, videoBitsPerSecond:8e6}), chunks=[];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const stopped = new Promise(ok=>{ rec.onstop=ok; });
    await v.play(); rec.start();
    await new Promise(ok=>{ const t=setInterval(()=>{ paint(); if(v.ended){ clearInterval(t); ok(); } }, 1000/30); setTimeout(()=>{ clearInterval(t); ok(); }, 25000); });
    rec.stop(); await stopped;
    const out = new Blob(chunks, {type:'video/mp4'});
    if(out.size < 50000) throw new Error('video');
    return out;
  } finally { v.pause(); v.remove(); }
}

// ---------- ekran ----------
const IDEAS = ['Kvadrat, nazik ağ frenç','Süd rəngli, sədəf parıltılı','Tünd albalı rəngi, parlaq','Nude fon, bir barmaqda nazik qızılı xətt','Pudra çəhrayısı, sadə','Mat şokolad rəngi'];
let status = null, polling = false;

V.create = () => {
  if(!serverUrl()) return `<div><h1>✨ <span class="shine">Yarat</span></h1></div><div class="card">Bu bölmə hələ qoşulur. Tezliklə hazır olacaq 💕</div>`;
  if(!appCode()) return `<div><h1>✨ <span class="shine">Yarat</span></h1><p class="mut">Bir dəfə gizli kodu yaz.</p></div><div class="card"><label style="margin-top:0">Kod</label><input id="ccode" autocapitalize="off" autocorrect="off" autocomplete="off"><button class="btn" data-act="savecode">Daxil ol</button></div>`;
  return `<div><h1>✨ <span class="shine">Yarat</span></h1><p class="mut">1) İstəyini yaz → şəkil. 2) Bəyəndinsə → video.</p></div>
  <div class="card"><textarea id="ctext" rows="4" placeholder="Necə dırnaq istəyirsən?">${esc(store.get('cdraft',''))}</textarea>
  <div class="chips" style="margin:8px -16px 0">${IDEAS.map(i=>`<button class="chip" data-cidea="${esc(i)}">${esc(i)}</button>`).join('')}</div>
  <button class="btn" data-act="mkphoto">📸 Şəkil yarat</button></div>
  <p class="mut" id="cbudget"></p><div id="cjobs"><p class="mut">Yüklənir…</p></div>`;
};

function paintBudget(){
  const b=$('#cbudget'); if(!b||!status) return;
  const {limits:l, today:t, monthUsd:m} = status;
  b.textContent = `Bu gün: şəkil ${t.photo}/${l.photoDay}, video ${t.video}/${l.videoDay} · bu ay $${m.toFixed(2)} / $${l.month}`;
}
async function paintJobs(){
  const box=$('#cjobs'); if(!box||!status) return;
  const html = [];
  for(const j of status.jobs){
    if(j.state==='fail'){ continue; }
    if(j.mode==='tryon') continue;   // sınaqlar müştərinin əlidir, paylaşım siyahısına düşmür
    const icon = j.type==='video'?'🎬':'📸';
    if(j.state==='wait'){ html.push(`<div class="card hero"><div class="row"><i class="ico">⏳</i><div class="grow"><b>${icon} Hazırlanır…</b><br><span class="mut">${j.type==='video'?'2–5 dəqiqə':'təxminən 30 saniyə'} · ${esc(j.text)}</span></div></div></div>`); continue; }
    html.push(`<div class="card tap" data-aijob="${j.id}" data-aitype="${j.type}"><div class="row"><i class="ico">${icon}</i><div class="grow"><b>${j.type==='video'?'Video hazırdır':'Şəkil hazırdır'}</b><br><span class="mut">${esc(j.text)}</span></div><span>›</span></div></div>`);
  }
  box.innerHTML = html.join('') || '<p class="mut">Hələ heç nə yaratmamısan 💕</p>';
}
async function refresh(){
  if(!serverUrl()||!appCode()) return;
  try{ status = await api('/status'); paintBudget(); paintJobs(); poll(); }
  catch(e){ if(e.message==='code'){ toast(ERR.code); render(true); } else { const b=$('#cjobs'); if(b) b.innerHTML=`<p class="mut">${errText(e)}</p>`; } }
}
async function poll(){
  if(polling) return; polling = true;
  try{
    while(tab==='create' && status?.jobs.some(j=>j.state==='wait')){
      await new Promise(r=>setTimeout(r,5000));
      for(const j of status.jobs.filter(x=>x.state==='wait')){
        const n = await api('/job/'+j.id).catch(()=>null);
        if(n && n.state!=='wait'){ Object.assign(j,n); if(n.state==='done'){ toast('Hazırdır! 🎉'); burst(innerWidth/2, innerHeight/3, 80); } else toast('Alınmadı, pul tutulmadı'); status = await api('/status'); paintBudget(); }
        paintJobs();
      }
    }
  }catch{} finally{ polling = false; }
}
async function openAi(id, type){
  const s = sheet(`<h2>${type==='video'?'🎬 Video':'📸 Şəkil'}</h2><div id="aibox"><p class="mut">${type==='video'?'Video hazırlanır, nişan əlavə olunur (10 saniyə). Pəncərəni bağlama…':'Yüklənir…'}</p></div>`);
  const box = $('#aibox', s), job = status?.jobs.find(j=>j.id===id);
  try{
    let file = (await aiStore('readonly', st=>st.get(id)))?.blob;
    if(!file){
      const raw = await api('/file/'+id, null, true);
      try{ file = type==='video' ? await brandVideo(raw) : await brandPhoto(raw); await aiStore('readwrite', st=>st.put({id, blob:file})); }
      catch(e){ if(type!=='video') throw e; box.innerHTML = '<p class="mut">Videoya nişan əlavə etmək alınmadı. Pəncərəni bağlayıb yenidən aç. (Pul təkrar tutulmur.)</p>'; return; }
    }
    const url = URL.createObjectURL(file), caption = `${TRENDS.find(t=>t.id===job?.trend)?.cap || job?.text || ''} 💅 (AI ilham şəkli)\n\n${ofDay(HASHTAGS)}`;
    box.innerHTML = `${type==='video'?`<video src="${url}" controls autoplay muted loop playsinline style="width:100%;border-radius:22px"></video>`:`<img src="${url}" alt="" style="width:100%;border-radius:22px">`}
      <button class="btn" id="aish">📤 Paylaş / yadda saxla</button>${type==='photo'?`<button class="btn" id="aivid">🎬 Bundan video yarat</button>`:''}<button class="btn ghost" id="aicap">📋 Mətni kopyala</button>`;
    $('#aish',s).onclick = () => share(file, `aysun-${id.slice(0,6)}.${type==='video'?'mp4':'jpg'}`);
    $('#aicap',s).onclick = () => copy(caption);
    if($('#aivid',s)) $('#aivid',s).onclick = async e => {
      const tr = TRENDS.find(t=>t.id===job?.trend);
      if(!confirm(`Video yaradılsın? Təxminən $${tr ? trendPrice(tr.sec) : status.price.video}`)) return;
      e.target.disabled = true;
      try{ await api('/video', {id}); closeSheet(); toast('Video hazırlanır 🎬'); refresh(); }
      catch(err){ e.target.disabled=false; toast(errText(err)); }
    };
  }catch(e){ box.innerHTML = `<p class="mut">${errText(e)}</p>`; }
}
let making = false;
Object.assign(ACT, {
  create(){ go('create'); },
  savecode(){ const c=$('#ccode').value.trim().toLowerCase(); if(!c) return; store.set('code',c); render(true); },
  async mkphoto(){
    const text = $('#ctext').value.trim(); if(text.length<3) return toast(ERR.empty);
    if(making) return; making = true; toast('Göndərildi ✨');
    try{ await api('/photo', {text}); store.set('cdraft',''); $('#ctext').value=''; await refresh(); }
    catch(e){ toast(errText(e)); if(e.message==='code') render(true); }
    finally{ making = false; }
  }
});
document.addEventListener('click', e => {
  let m;
  if(m=e.target.closest('[data-cidea]')){ $('#ctext').value = m.dataset.cidea; store.set('cdraft', m.dataset.cidea); }
  if(m=e.target.closest('[data-aijob]')) openAi(m.dataset.aijob, m.dataset.aitype);
});
document.addEventListener('input', e => { if(e.target.id==='ctext') store.set('cdraft', e.target.value); });

tab = V[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
render();
