// İlk dizaynlar: kvadrat, sadə. Uşaqsayağı rəsmlər çıxarılıb.
(() => {
  const FIRST = ["nudeclassic", "micro", "redclassic", "babyboomer", "milky", "cherry", "pinkpowder", "goldfr", "mocha", "glazed", "blackgloss", "whitepure", "pearlchrome", "negative", "goldheart"], HIDE = new Set(["strawberry", "lemon", "watermelon", "blueberry", "cherries", "butterfly", "eyeevil", "cow", "snake", "leopard", "croc", "hearts", "redheartfr", "mini3dbow", "bow", "dots", "checker", "swirl", "sweater", "sunmoon", "moonstars", "snowflake", "star", "whiteflower", "sakura", "redflower", "lavflower", "colorblock"]);
  DESIGNS.forEach(d => { if(FIRST.includes(d.id)){ d.shape = 'square'; if(!d.tag.includes('klassik')) d.tag.push('klassik'); } });
  const rest = DESIGNS.filter(d => !HIDE.has(d.id) && !FIRST.includes(d.id));
  DESIGNS.splice(0, DESIGNS.length, ...FIRST.map(id => DESIGNS.find(d => d.id === id)), ...rest);
})();
