// “Əlimdə sına”: müştərinin əlinin şəklini çək, bəyəndiyi dizaynı onun öz dırnaqlarında göstər.
const toDataUrl = blob => new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=()=>no(r.error); r.readAsDataURL(blob); });
// şəkli kiçildib JPEG edir (kadr kəsilmir)
async function fitJpeg(blob, max=1600){
  const img = await createImageBitmap(blob, {imageOrientation:'from-image'});
  const k = Math.min(1, max/Math.max(img.width,img.height)), c=document.createElement('canvas');
  c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return new Promise(ok=>c.toBlob(ok,'image/jpeg',.88));
}
// nəticə əlin şəklinin formatında olsun
const SIZES = ['9:16','2:3','3:4','4:5','1:1','5:4','4:3','3:2','16:9'];
async function sizeOf(blob){
  const img = await createImageBitmap(blob), r = img.width/img.height;
  const val = s => { const [a,b]=s.split(':'); return a/b; };
  return SIZES.reduce((best,s) => Math.abs(Math.log(val(s)/r)) < Math.abs(Math.log(val(best)/r)) ? s : best);
}
// ref: {design:id} (kataloqdakı hazır foto) və ya {refBlob} (öz işinin şəkli)
function openTryOn(ref, title, preview){
  if(!serverUrl()) return toast('Bu bölmə hələ qoşulur 💕');
  const s = sheet(`<h2>🤳 Əlimdə sına</h2><div class="row" style="margin-bottom:12px"><img src="${preview}" alt="" style="width:90px;height:104px;object-fit:cover;border-radius:16px"><div class="grow"><b>${esc(title)}</b><br><span class="mut">Bu dizayn müştərinin dırnaqlarında göstəriləcək.</span></div></div>
  ${appCode()?'':'<p class="mut">Əvvəlcə “Postlar → Yarat” bölməsində kodu bir dəfə yaz.</p><button class="btn" data-go="create">Kodu yaz</button>'}
  <ol class="steps"><li>Əl düz, barmaqlar bir az aralı olsun</li><li>Yaxşı işıq, bütün 5 dırnaq görünsün</li><li>Arxa fon sadə olsun</li></ol>
  <p class="mut">Şəkil hazırlanmaq üçün generasiya xidmətinə göndərilir. Əvvəlcə müştəridən icazə istə.</p>
  <label class="btn" style="color:#fff;font-size:16px">📷 Əlin şəklini çək<input type="file" accept="image/*" capture="environment" data-hand hidden></label>
  <label class="btn ghost" style="color:var(--txt);font-size:16px">🖼️ Qalereyadan seç<input type="file" accept="image/*" data-hand hidden></label>
  <div id="tryout"></div>`);
  let hand = null, busy = false;
  const out = $('#tryout', s);
  $$('[data-hand]', s).forEach(inp => inp.onchange = async () => {
    const f = inp.files[0]; inp.value=''; if(!f) return;
    try{ hand = await fitJpeg(f); }catch{ return toast('Bu şəkil açılmadı'); }
    out.innerHTML = `<img src="${URL.createObjectURL(hand)}" alt="Əlin şəkli" style="width:100%;border-radius:22px;margin-top:14px"><button class="btn" id="trygo">✨ Dırnaqları göstər (~$0.04)</button>`;
    $('#trygo', s).onclick = run;
    out.scrollIntoView({behavior:'smooth'});
  });
  async function run(){
    if(busy) return; if(!appCode()) return toast('Əvvəlcə kodu yaz');
    busy = true;
    const btn = $('#trygo', s); btn.disabled = true; btn.textContent = '⏳ Hazırlanır… 30–60 saniyə, pəncərəni bağlama';
    try{
      const body = {hand: await toDataUrl(hand), size: await sizeOf(hand)};
      if(ref.design) body.design = ref.design; else body.ref = await toDataUrl(await fitJpeg(ref.refBlob, 1400));
      let job = await api('/tryon', body);
      for(let i=0; i<60 && job.state==='wait'; i++){ await new Promise(r=>setTimeout(r,4000)); job = await api('/job/'+job.id).catch(()=>job); }
      if(job.state!=='done') throw new Error(job.state==='fail' ? 'kie' : 'net');
      const res = await watermark(await api('/file/'+job.id, null, true));
      await aiStore('readwrite', st=>st.put({id:job.id, blob:res}));
      const after = URL.createObjectURL(res), before = URL.createObjectURL(hand);
      out.innerHTML = `<img id="tryimg" src="${after}" alt="Nəticə" style="width:100%;border-radius:22px;margin-top:14px"><button class="btn ghost" id="trycmp">👆 Basılı saxla: əvvəlki əl</button><button class="btn" id="trysh">📤 Müştəriyə göndər / yadda saxla</button><p class="mut" style="margin-top:8px">Bu, təxmini görünüşdür (AI). Real nəticə bir az fərqlənə bilər.</p>`;
      const img = $('#tryimg', s), cmp = $('#trycmp', s);
      cmp.onpointerdown = () => { img.src = before; };
      cmp.onpointerup = cmp.onpointerleave = cmp.onpointercancel = () => { img.src = after; };
      cmp.oncontextmenu = e => e.preventDefault(); cmp.style.cssText += ';-webkit-user-select:none;user-select:none;-webkit-touch-callout:none';
      $('#trysh', s).onclick = () => share(res, 'aysun-sinaq.jpg');
      burst(innerWidth/2, innerHeight/2, 70); out.scrollIntoView({behavior:'smooth'});
    }catch(e){ btn.disabled = false; btn.textContent = '✨ Yenidən cəhd et (~$0.04)'; toast(errText(e)); }
    finally{ busy = false; }
  }
}
document.addEventListener('click', e => {
  const m = e.target.closest('[data-try]');
  if(!m) return;
  const d = findDesign(m.dataset.try);
  $('#show').classList.remove('on');
  if(d) openTryOn({design:d.id}, d.n, 'ideyalar/'+d.id+'.jpg');
});
