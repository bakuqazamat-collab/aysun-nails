// Trend videolar. Baxışlar YouTube Shorts-dan 28.11.2026-da yoxlanılıb. Biz ideyanı götürürük, səhnə bizimdir.
// sec = bizim videonun uzunluğu; qiymət təxminidir.
const TRENDS = [
 {id:'piano', yt:'0-B5vZnYnkM', views:'101 mln', n:'Piano üzərində dırnaqlar 🎹', sec:10, why:'Dırnaqlar “real həyatda” hərəkət edir, adam səsə və hərəkətə sona qədər baxır.', cap:'Bu dırnaqlarla piano çalardın? 🎹'},
 {id:'brush', yt:'Zqt8REjUDJs', views:'46 mln', n:'Hamar sürtmə ✨', sec:10, why:'Rəngin hamar çəkilməsinə baxmaqdan doymaq olmur.', cap:'Bu hamarlığa baxmaqdan doymaq olur? ✨'},
 {id:'season', yt:'xG8RaSmYkpY', views:'35 mln', n:'Fəsil dəyişir 🍂', sec:8, why:'Sadə fikir: əl keçir və rəng dəyişir. Hamı gözləyir ki, nə olacaq.', cap:'Hansı daha gözəldir: əvvəlki, yoxsa yeni? 🍂'},
 {id:'glass', yt:'3oHtP2y1PJ0', views:'9.8 mln', n:'Stəkana toxunuş 🥂', sec:8, why:'Dırnağın şüşəyə toxunuşu “canlı” görünür.', cap:'Dırnaqların səsi gəlir? 🥂'},
 {id:'prop', yt:'Gac_mBiFM24', views:'9.7 mln', n:'Aksesuarla nümayiş 👛', sec:6, why:'Qısa, zərif, təkrar-təkrar baxılır.', cap:'Bu uyğunluğa neçə bal verərsən? 👛'},
 {id:'snap', yt:'wIFLEulLjis', views:'6 mln', n:'Sehrli keçid 🪄', sec:6, why:'5 saniyəlik “əvvəl → sonra”. İnsanlar təkrar baxır.', cap:'Sehr kimi! Hansını seçərdin? 🪄'}
];
const trendPrice = sec => (sec * 0.041).toFixed(2);

V.trends = () => `<div><h1>🔥 <span class="shine">Trend videolar</span></h1><p class="mut">1) Orijinala bax. 2) Bəyəndinsə “Mənim üçün düzəlt”. 3) Əvvəlcə şəkil gəlir, sonra video.</p></div>
  ${TRENDS.map(t=>`<div class="card"><div id="yt-${t.id}"><button class="trthumb tap" data-yt="${t.id}"><img src="https://i.ytimg.com/vi/${t.yt}/oar2.jpg" alt="${esc(t.n)}" loading="lazy"><span>▶</span></button></div>
   <h2 style="margin:10px 0 4px">${t.n}</h2><span class="badge">👁 ${t.views}</span><span class="badge">⏱ ${t.sec} san</span><p class="mut" style="margin-top:8px">${t.why}</p>
   <label>Dırnaq necə olsun? (boş qoysan, özüm seçirəm)</label><input id="trt-${t.id}" placeholder="məs. süd rəngli kvadrat">
   <button class="btn" data-make="${t.id}">✨ Mənim üçün düzəlt</button><p class="mut" style="text-align:center;margin-top:6px">şəkil ~$0.02 · video ~$${trendPrice(t.sec)}</p></div>`).join('')}
  <p class="mut">Orijinal videolar başqa müəlliflərindir: onları yalnız ilham üçün göstəririk, öz səhifəndə paylaşma. Videonun tutacağına heç kim zəmanət verə bilməz.</p>`;

document.addEventListener('click', async e => {
  let m;
  if(m = e.target.closest('[data-yt]')){
    const t = TRENDS.find(x=>x.id===m.dataset.yt);
    $('#yt-'+t.id).innerHTML = `<iframe class="trframe" src="https://www.youtube.com/embed/${t.yt}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${esc(t.n)}"></iframe><a class="mut" target="_blank" rel="noopener" href="https://www.youtube.com/shorts/${t.yt}">Açılmırsa, YouTube-da bax ›</a>`;
    return;
  }
  if(m = e.target.closest('[data-make]')){
    const id = m.dataset.make;
    if(!serverUrl()) return toast('Yaratma hələ qoşulur 💕');
    if(!appCode()){ toast('Əvvəlcə kodu yaz'); return go('create'); }
    m.disabled = true;
    try{ await api('/photo', {trend:id, text:$('#trt-'+id).value.trim()}); toast('Şəkil hazırlanır ✨'); go('create'); }
    catch(err){ m.disabled = false; toast(errText(err)); }
  }
});
PARENT.trends = 'content';
