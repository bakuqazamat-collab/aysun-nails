// Müştəri üçün nümunələr: şəkli seç, bir düymə ilə Pinterest-də oxşar modellər açılır.
const pinUrl = q => 'https://www.pinterest.com/search/pins/?q=' + encodeURIComponent(q);
// [ad, nümunə fotosu, Pinterest axtarışı]
const STYLES = [
  ['Kvadrat frenç', 'bk-french', 'square french tip nails elegant'],
  ['Nude', 'nudeclassic', 'square nude nails elegant'],
  ['Süd rəngi', 'milky', 'milky white square nails'],
  ['Baby Boomer', 'babyboomer', 'baby boomer square nails'],
  ['Qırmızı', 'redclassic', 'classic red square nails'],
  ['Albalı', 'cherry', 'cherry burgundy square nails'],
  ['Rəngli frenç', 'bk-redfr', 'red french tip square nails'],
  ['Şokolad', 'bk-brownfr', 'chocolate brown french square nails'],
  ['İncə parıltı', 'bk-glitter', 'subtle glitter ombre square nails'],
  ['Qızılı vurğu', 'bk-goldfoil', 'milky white gold foil square nails'],
  ['Pişik gözü', 'bk-burgcat', 'burgundy cat eye square nails'],
  ['Sədəf / xrom', 'pearlchrome', 'pearl chrome square nails'],
  ['Çəhrayı', 'bk-pink', 'soft pink square nails'],
  ['Ombre', 'bk-blue', 'soft ombre square nails'],
  ['Gəlin dırnaqları', 'bridalstones', 'bridal nails square elegant'],
  ['Mat', 'winematte', 'matte square nails elegant']
];
V.samples = () => `<div><h1>💗 <span class="shine">Nümunələr</span></h1><p class="mut">Müştəri stil seçsin → Pinterest-də yüzlərlə oxşar model açılır.</p></div>
  <button class="btn" data-act="pintry" style="margin:0 0 12px">📸 Müştərinin skrinşotunu əlində sına</button>
  <input id="pinq" placeholder="Başqa bir şey axtar: məs. toy dırnaqları" enterkeyhint="search">
  <a class="btn" id="pingo" target="_blank" rel="noopener" href="${pinUrl('bakı dırnaq dizaynı kvadrat')}">📌 Pinterest-də axtar</a>
  <div class="grid" style="margin-top:14px">${STYLES.filter(s=>PHOTO_IDS.has(s[1])).map(([n,id,q])=>`<a class="card tap" style="text-decoration:none;color:var(--txt)" target="_blank" rel="noopener" href="${pinUrl(q)}"><img class="dimg" src="ideyalar/${id}.jpg" alt="${esc(n)}" loading="lazy"><b style="display:block;margin-top:6px">${esc(n)}</b><small class="mut">📌 oxşarlarına bax</small></a>`).join('')}</div>
  <p class="mut" style="margin-top:12px">Müştəri bəyəndiyi şəkli skrinşot edib sənə göstərə bilər.</p>`;
// axtarış sözü yazıldıqca keçid hazırlanır (iPhone yalnız birbaşa toxunuşla açır)
document.addEventListener('input', e => { if(e.target.id === 'pinq') $('#pingo').href = pinUrl((e.target.value.trim() || 'bakı dırnaq dizaynı kvadrat') + ' nails'); });
PARENT.samples = 'catalog';
