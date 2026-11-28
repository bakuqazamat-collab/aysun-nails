// Rəng mövzuları
const DARK = {txt:'#fff4f7', card:'rgba(255,255,255,.07)', line:'rgba(255,235,240,.15)', field:'rgba(255,255,255,.08)', onbtn:'#fff'};
const LIGHT = {txt:'#3a1a2c', card:'rgba(255,255,255,.72)', line:'rgba(90,30,60,.14)', field:'#ffffff', onbtn:'#fff'};
const THEMES = {
  plum:  {n:'Bənövşəyi', ...DARK, bg:'#160b16', bg2:'#2c132d', mut:'#c9aebd', gold:'#f2cf8d', pink:'#ff6fa5', glow:'#ff5f9e', grad:'linear-gradient(120deg,#ff5f9e,#c45cff 55%,#ffb36b)', a:['rgba(255,80,150,.35)','rgba(150,80,255,.3)','rgba(255,160,90,.2)']},
  black: {n:'Qara-qızılı', ...DARK, bg:'#0c0a08', bg2:'#221c12', mut:'#bfb29a', gold:'#f2cf8d', pink:'#d9ae5f', glow:'#c9a45c', grad:'linear-gradient(120deg,#a87c2e,#e9c77b 55%,#b98d3c)', a:['rgba(201,164,92,.28)','rgba(120,90,40,.25)','rgba(255,214,140,.14)']},
  green: {n:'Zümrüd', ...DARK, bg:'#06140f', bg2:'#103026', mut:'#a9c9bb', gold:'#ecd493', pink:'#35c493', glow:'#1fb987', grad:'linear-gradient(120deg,#0f9b6e,#39c9a0 55%,#c9a45c)', a:['rgba(40,200,150,.28)','rgba(20,110,130,.3)','rgba(201,164,92,.18)']},
  blue:  {n:'Gecə mavisi', ...DARK, bg:'#080d1d', bg2:'#16224a', mut:'#aeb9d9', gold:'#f2cf8d', pink:'#6d8dff', glow:'#4a6cff', grad:'linear-gradient(120deg,#3b62ff,#8a63f6 55%,#41c7e8)', a:['rgba(70,110,255,.32)','rgba(140,90,240,.26)','rgba(60,200,235,.18)']},
  rose:  {n:'Açıq çəhrayı', ...LIGHT, bg:'#fdeef2', bg2:'#fff6f8', mut:'#8c5f74', gold:'#9a6a1f', pink:'#e8508a', glow:'#e8508a', grad:'linear-gradient(120deg,#e8508a,#c9599f 55%,#f08a6a)', a:['rgba(255,140,180,.4)','rgba(200,150,255,.3)','rgba(255,190,140,.35)']},
  cream: {n:'Krem', ...LIGHT, txt:'#3b2a20', bg:'#f7f0e8', bg2:'#fffaf4', mut:'#7f6a5c', gold:'#8a621c', pink:'#b06a50', glow:'#b57a5a', grad:'linear-gradient(120deg,#a9654c,#c98f6c 55%,#b28a4a)', a:['rgba(220,176,154,.45)','rgba(201,164,92,.25)','rgba(239,183,192,.35)']}
};
function setTheme(key){
  const t = THEMES[key] || THEMES.plum, r = document.documentElement.style;
  for(const k of ['bg','bg2','txt','mut','card','line','field','gold','pink','glow','grad','onbtn']) r.setProperty('--'+k, t[k]);
  t.a.forEach((c,i)=>r.setProperty('--a'+(i+1), c));
  r.setProperty('--panel', `linear-gradient(${t.bg2},${t.bg})`);
  r.setProperty('--nav', t.bg2+'d9'); r.setProperty('--sticky', t.bg2+'ee');
  document.querySelector('meta[name=theme-color]').content = t.bg;
}
let themeKey = 'plum';
try{ themeKey = JSON.parse(localStorage.getItem('ds_theme')) || 'plum'; }catch{}
setTheme(themeKey);
