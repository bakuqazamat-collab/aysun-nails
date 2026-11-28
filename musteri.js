// Müştərinin gördüyü səhifə. Ustanın məlumatı linkin “#” hissəsindən oxunur (serverə getmir).
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function readData(){
  try{
    const b = atob(location.hash.slice(1).replace(/-/g,'+').replace(/_/g,'/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c=>c.charCodeAt(0))));
    return d && typeof d === 'object' ? d : {};
  }catch{ return {}; }
}
let chosen = null;
function show(){
  const d = readData();
  const name = String(d.n || 'Aysun Nails PRO').slice(0,60);
  let phone = String(d.w || '').replace(/\D/g,''); if(phone.startsWith('0')) phone = '994' + phone.slice(1);
  const insta = String(d.i || '').replace(/[^a-zA-Z0-9._]/g,'').slice(0,30);
  const prices = (Array.isArray(d.p) ? d.p : []).filter(Array.isArray).slice(0,12);
  const want = Array.isArray(d.d) ? d.d : [];
  let list = want.map(id=>DESIGNS.find(x=>x.id===id)).filter(x=>x && PHOTO_IDS.has(x.id));
  const own = list.length > 0;
  if(!own) list = DESIGNS.filter(x=>x.tag.includes('bakı') && PHOTO_IDS.has(x.id));
  const book = () => {
    const t = `Salam! Yazılmaq istəyirəm 💅${chosen ? `\nBəyəndiyim dizayn: ${chosen.n}\n${new URL('ideyalar/'+chosen.id+'.jpg', location.href).href}` : ''}`;
    document.getElementById('go').href = `https://wa.me/${phone}?text=${encodeURIComponent(t)}`;
    document.getElementById('go').textContent = chosen ? '💬 Bu dizaynla yazıl' : '💬 WhatsApp-da yazıl';
  };
  chosen = null;
  document.getElementById('page').innerHTML = `<img class="logo" src="icon-180.png" alt=""><h1><span class="shine">${esc(name)}</span></h1>
    ${insta ? `<p class="center"><a class="mut" target="_blank" rel="noopener" href="https://www.instagram.com/${insta}/">📷 @${insta}</a></p>` : ''}
    ${prices.length ? `<h2>🏷️ Qiymətlər</h2><div class="card">${prices.map(r=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0"><span>${esc(r[0])}</span><b>${esc(r[1])} ₼</b></div>`).join('')}</div>` : ''}
    <h2>💅 ${own ? 'Seçilmiş dizaynlar' : 'Populyar dizaynlar'}</h2><p class="mut">Bəyəndiyinə toxun, sonra aşağıdakı düymə ilə yaz. Şəkillər ilham üçündür (AI).</p>
    <div class="grid">${list.map(x=>`<div class="card tap pick" data-id="${x.id}"><img class="dimg" src="ideyalar/${x.id}.jpg" alt="${esc(x.n)}" loading="lazy"><b style="display:block;margin-top:6px">${esc(x.n)}</b></div>`).join('')}</div>`;
  document.getElementById('book').hidden = phone.length < 9;
  document.querySelectorAll('.pick').forEach(el => el.onclick = () => {
    const was = el.classList.contains('on');
    document.querySelectorAll('.pick').forEach(x=>x.classList.remove('on'));
    if(was) chosen = null; else { el.classList.add('on'); chosen = list.find(x=>x.id===el.dataset.id); }
    book();
  });
  book();
}
addEventListener('hashchange', show);
show();
