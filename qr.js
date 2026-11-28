// QR kod (bayt rejimi, düzəliş səviyyəsi L). Kənar kitabxana yoxdur.
const QR = (() => {
  const ECC = [7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30];
  const BLOCKS = [1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
  const rawBits = v => { let r = (16*v+128)*v+64; if(v>=2){ const a=Math.floor(v/7)+2; r -= (25*a-10)*a-55; if(v>=7) r -= 36; } return r; };
  const mul = (x,y) => { let z=0; for(let i=7;i>=0;i--){ z=(z<<1)^((z>>>7)*0x11D); z^=((y>>>i)&1)*x; } return z & 255; };
  function divisor(deg){
    const r = Array(deg).fill(0); r[deg-1]=1; let root=1;
    for(let i=0;i<deg;i++){ for(let j=0;j<deg;j++){ r[j]=mul(r[j],root); if(j+1<deg) r[j]^=r[j+1]; } root=mul(root,2); }
    return r;
  }
  function remainder(data, div){
    const r = div.map(()=>0);
    for(const b of data){ const f=b^r.shift(); r.push(0); div.forEach((c,i)=>r[i]^=mul(c,f)); }
    return r;
  }
  function encode(text){
    const bytes = [...new TextEncoder().encode(text)];
    let v = 1, cap = 0;
    for(;v<=40;v++){ cap = Math.floor(rawBits(v)/8) - ECC[v-1]*BLOCKS[v-1]; if(4+(v<10?8:16)+bytes.length*8 <= cap*8) break; }
    if(v>40) throw new Error('qrlong');
    const bits = [], put = (val,n) => { for(let i=n-1;i>=0;i--) bits.push((val>>>i)&1); };
    put(4,4); put(bytes.length, v<10?8:16); bytes.forEach(b=>put(b,8));
    put(0, Math.min(4, cap*8-bits.length)); put(0, (8-bits.length%8)%8);
    for(let p=0xEC; bits.length<cap*8; p^=0xEC^0x11) put(p,8);
    const data = []; for(let i=0;i<bits.length;i+=8) data.push(parseInt(bits.slice(i,i+8).join(''),2));
    // bloklara bölmək, hər birinə düzəliş baytları, sonra növbə ilə qarışdırmaq
    const nb = BLOCKS[v-1], el = ECC[v-1], raw = Math.floor(rawBits(v)/8), short = nb - raw%nb, sl = Math.floor(raw/nb), div = divisor(el), blocks = [];
    for(let i=0,k=0;i<nb;i++){ const d = data.slice(k, k += sl-el+(i<short?0:1)); const e = remainder(d, div); if(i<short) d.push(null); blocks.push(d.concat(e)); }
    const all = []; for(let i=0;i<blocks[0].length;i++) blocks.forEach(b=>{ if(b[i]!==null) all.push(b[i]); });
    // sabit naxışlar
    const n = v*4+17, m = [...Array(n)].map(()=>Array(n).fill(false)), fn = [...Array(n)].map(()=>Array(n).fill(false));
    const set = (x,y,d) => { m[y][x]=!!d; fn[y][x]=true; };
    for(let i=0;i<n;i++){ set(6,i,i%2===0); set(i,6,i%2===0); }
    for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]]) for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ const x=cx+dx,y=cy+dy; if(x>=0&&x<n&&y>=0&&y<n){ const d=Math.max(Math.abs(dx),Math.abs(dy)); set(x,y,d!==2&&d!==4); } }
    if(v>1){
      const na = Math.floor(v/7)+2, step = v===32?26:Math.ceil((v*4+4)/(na*2-2))*2, pos=[6];
      for(let p=n-7; pos.length<na; p-=step) pos.splice(1,0,p);
      pos.forEach((x,i)=>pos.forEach((y,j)=>{ if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0)) return; for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1); }));
    }
    const format = mask => {
      const d = (1<<3)|mask; let r=d; for(let i=0;i<10;i++) r=(r<<1)^((r>>>9)*0x537);
      const f = ((d<<10)|r)^0x5412, bit = i => (f>>>i)&1;
      for(let i=0;i<=5;i++) set(8,i,bit(i)); set(8,7,bit(6)); set(8,8,bit(7)); set(7,8,bit(8));
      for(let i=9;i<15;i++) set(14-i,8,bit(i));
      for(let i=0;i<8;i++) set(n-1-i,8,bit(i));
      for(let i=8;i<15;i++) set(8,n-15+i,bit(i));
      set(8,n-8,true);
    };
    format(0);
    if(v>=7){ let r=v; for(let i=0;i<12;i++) r=(r<<1)^((r>>>11)*0x1F25); const w=(v<<12)|r; for(let i=0;i<18;i++){ const a=n-11+i%3, b=Math.floor(i/3), d=(w>>>i)&1; set(a,b,d); set(b,a,d); } }
    // məlumat bitləri ilan kimi yerləşir
    let k = 0;
    for(let right=n-1;right>=1;right-=2){
      if(right===6) right=5;
      for(let vert=0;vert<n;vert++) for(let j=0;j<2;j++){
        const x=right-j, up=((right+1)&2)===0, y=up?n-1-vert:vert;
        if(!fn[y][x] && k<all.length*8){ m[y][x] = !!((all[k>>>3]>>>(7-(k&7)))&1); k++; }
      }
    }
    // maska 0 (şahmat): standart istənilən maskaya icazə verir
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(!fn[y][x] && (x+y)%2===0) m[y][x] = !m[y][x];
    return {version:v, size:n, m, fn};
  }
  function draw(canvas, text, px=900){
    const q = encode(text), s = Math.max(2, Math.floor(px/(q.size+8))), w = s*(q.size+8);
    canvas.width = canvas.height = w; const g = canvas.getContext('2d');
    g.fillStyle='#fff'; g.fillRect(0,0,w,w); g.fillStyle='#1c0a1c';
    q.m.forEach((row,y)=>row.forEach((d,x)=>{ if(d) g.fillRect((x+4)*s,(y+4)*s,s,s); }));
    return q;
  }
  return {encode, draw};
})();
if(typeof module !== 'undefined') module.exports = QR;
