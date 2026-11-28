// Bütün məzmun burada: dizaynlar, Reels ideyaları, məsləhətlər. Yeni şey əlavə etmək üçün siyahıya sətir yazmaq bəsdir.
const SHAPES = {almond:'Badam', oval:'Oval', square:'Kvadrat', squoval:'Yumşaq kvadrat', coffin:'Balerina', stiletto:'Stiletto', round:'Qısa girdə'};
const FINISHES = {glossy:'Parlaq', matte:'Mat', chrome:'Xrom', cat:'Pişik gözü', french:'Frenç', ombre:'Ombre', aura:'Aura', glazed:'Sədəf (glazed)', jelly:'Jele', glitter:'Parıltı'};
const DECORS = {none:'Dekorsuz', pearls:'İncilər', stones:'Daşlar', flowers:'Çiçəklər', hearts:'Ürəklər', stars:'Ulduzlar', dots:'Nöqtələr', lines:'Xətlər', gold:'Qızıl folqa', bow:'Bantik', marble:'Mərmər', leopard:'Leopard'};
const COLORS = [
  ['Süd ağı','#f3ece6'],['Nude','#dcb09a'],['Pudra çəhrayı','#efb7c0'],['Barbi çəhrayı','#ec4f93'],['Klassik qırmızı','#c0102c'],
  ['Albalı','#6e0f23'],['Şokolad','#4a2a20'],['Karamel','#a8673e'],['Yağ sarısı','#f3dc8c'],['Şaftalı','#f6a67f'],
  ['Pistaşio','#b5cf9a'],['Zeytun','#6d7442'],['Səma mavisi','#a9cbea'],['Kobalt','#2348b8'],['Lavanda','#bfa8e0'],
  ['Bənövşəyi','#5a2a72'],['Qara','#121014'],['Gümüşü','#c3c6cf'],['Qızılı','#c9a45c'],['Mərcan','#f0605a']
];

// c = əsas rəng, c2 = ikinci rəng, q = xaricdə axtarış sözü (ingiliscə)
const DESIGNS = [
 {id:'glazed',n:'Glazed Donut',from:'ABŞ',tag:['trend','zərif','toy'],shape:'almond',fin:'glazed',c:'#f1ddd6',dec:'none',min:75,q:'glazed donut nails',d:'Süd rəngli əsas üzərində sədəf parıltısı. Hər geyimə yaraşır.',how:['Süd-çəhrayı şəffaf əsas çəkin','Parlaq topu qurudun (yapışqan qatsız)','Ağ sədəf tozunu yumşaq sürtün','Yenidən top ilə möhürləyin']},
 {id:'cherry',n:'Albalı qırmızısı',from:'Fransa',tag:['trend','klassik','qısa'],shape:'squoval',fin:'glossy',c:'#6e0f23',dec:'none',min:60,q:'cherry red nails',d:'Dərin albalı rəngi, güzgü kimi parıltı. Qısa dırnaqda çox bahalı görünür.',how:['Kutikula xəttini təmiz işləyin','İki nazik qat çəkin','Ucları möhürləyin','Qalın parlaq top']},
 {id:'cateye',n:'Velur pişik gözü',from:'Koreya',tag:['trend','gecə'],shape:'almond',fin:'cat',c:'#4b1d4f',dec:'none',min:80,q:'velvet cat eye nails korean',d:'Maqnit gel ilə məxmər effekti. Videoda əl tərpənəndə parıltı gəzir.',how:['Tünd əsas qat','Maqnit gel çəkin','Maqniti iki tərəfdən 5–7 san. tutun (velur effekti)','Dərhal lampada qurudun']},
 {id:'chrome',n:'Gümüşü xrom',from:'ABŞ',tag:['trend','gecə','cəsarətli'],shape:'coffin',fin:'chrome',c:'#c3c6cf',dec:'none',min:80,q:'silver chrome nails',d:'Güzgü effekti. Reels üçün ən cəlbedici dizaynlardan biri.',how:['Hamar səth hazırlayın','Yapışqansız topu qurudun','Xrom tozunu silikon aplikatorla sürtün','Tozu təmizləyib kənarları möhürləyin']},
 {id:'micro',n:'Mikro frenç',from:'Fransa',tag:['zərif','qısa','ofis','klassik'],shape:'oval',fin:'french',c:'#e8bfb0',c2:'#ffffff',dec:'none',min:70,q:'micro french nails',d:'Çox nazik ağ xətt. Təmiz, zərif, hər gün üçün.',how:['Nude baza','Nazik fırça ilə 0,5–1 mm xətt','Küncdən mərkəzə çəkin','Parlaq top']},
 {id:'colorfr',n:'Rəngli frenç',from:'İtaliya',tag:['trend','yay'],shape:'almond',fin:'french',c:'#edc6b8',c2:'#ec4f93',dec:'none',min:75,q:'colorful french tip nails',d:'Klassik frençin cəsarətli variantı. Hər barmaqda fərqli rəng də olar.',how:['Nude baza','Rəngli uc: nazik fırça ilə','Xətti spirtli fırça ilə düzəldin','Top']},
 {id:'aura',n:'Aura dırnaq',from:'Koreya',tag:['trend','cəsarətli','yay'],shape:'almond',fin:'aura',c:'#f4d9de',c2:'#ec4f93',dec:'none',min:90,q:'aura nails',d:'Mərkəzdə yumşaq rəng haləsi.',how:['Açıq baza','Mərkəzə süngər və ya aeroqrafla rəng','Kənarlara doğru yumşaldın','Parlaq və ya mat top']},
 {id:'babyboomer',n:'Baby Boomer ombre',from:'Avropa',tag:['zərif','toy','klassik'],shape:'coffin',fin:'ombre',c:'#e7b6a8',c2:'#ffffff',dec:'none',min:90,q:'baby boomer nails',d:'Çəhrayıdan ağa yumşaq keçid. Gəlinlərin sevimlisi.',how:['Nude baza','Ucdan ağ rəng, süngərlə yuxarı döyün','2 nazik qat','Parlaq top']},
 {id:'milky',n:'Süd rəngli minimalizm',from:'Yaponiya',tag:['zərif','ofis','qısa'],shape:'round',fin:'jelly',c:'#f3ece6',dec:'none',min:60,q:'milky white nails clean girl',d:'“Clean girl” üslubu: təmiz, sağlam görünən dırnaqlar.',how:['Düzəldici baza ilə səthi hamarlayın','1–2 qat süd rəngi','Parlaq top','Sonda kutikula yağı']},
 {id:'pearl',n:'İncili gəlin dizaynı',from:'Koreya',tag:['toy','zərif'],shape:'almond',fin:'glazed',c:'#f6e7e2',dec:'pearls',min:100,q:'bridal pearl nails',d:'Sədəf fon və kiçik incilər.',how:['Sədəf effekti hazırlayın','İncilər üçün qalın gel (yapışdırıcı gel)','Pinsetlə yerləşdirin, qurudun','İncilərin üstünə top çəkməyin']},
 {id:'stones',n:'Kristal vurğu',from:'ABŞ',tag:['toy','gecə'],shape:'stiletto',fin:'glossy',c:'#e9c3b6',dec:'stones',min:105,q:'swarovski crystal nails',d:'Bir-iki barmaqda daş kompozisiyası.',how:['Baza və rəng','Daş gelini nöqtə şəklində qoyun','Böyük daşdan kiçiyə düzün','Daşların ətrafını möhürləyin']},
 {id:'flower3d',n:'3D çiçəklər',from:'Yaponiya',tag:['trend','yay','cəsarətli'],shape:'almond',fin:'jelly',c:'#f5c9d3',dec:'flowers',min:120,q:'3d flower nails japanese',d:'Həcmli ləçəklər. Yaxın çəkilişdə möhtəşəm görünür.',how:['3D gel ilə ləçəyi formalaşdırın','Hər ləçəyi ayrıca fləş ilə qurudun','Ortasına kiçik inci','Fonu sadə saxlayın']},
 {id:'butter',n:'Yağ sarısı',from:'Danimarka',tag:['trend','yay','qısa'],shape:'squoval',fin:'glossy',c:'#f3dc8c',dec:'none',min:60,q:'butter yellow nails',d:'Yumşaq pastel sarı. Skandinaviya üslubu.',how:['Ağımtıl baza (rəng bərabər dursun)','2–3 nazik qat','Hər qatı yaxşı qurudun','Parlaq top']},
 {id:'mocha',n:'Mocha şokolad',from:'Böyük Britaniya',tag:['trend','payız','ofis'],shape:'oval',fin:'glossy',c:'#4a2a20',dec:'none',min:60,q:'mocha chocolate nails',d:'İsti qəhvəyi tonlar. Payız-qış üçün.',how:['Nazik qatlar','Uclar möhürlənsin','Parlaq top']},
 {id:'mattegold',n:'Mat qara və qızıl',from:'BƏƏ',tag:['gecə','cəsarətli','qış'],shape:'coffin',fin:'matte',c:'#121014',dec:'gold',min:95,q:'matte black gold foil nails',d:'Mat fonda qızıl folqa. Kontrast çox gözəldir.',how:['Qara baza','Folqanı yapışqan qata nazik toxundurun','Mat top','İstəsəniz folqanın üstünə parlaq top']},
 {id:'marble',n:'Mərmər',from:'İtaliya',tag:['zərif','ofis','qış'],shape:'oval',fin:'glossy',c:'#eee8e4',dec:'marble',min:95,q:'marble nails elegant',d:'Ağ daş teksturası, nazik damarlar.',how:['Süd rəngli yaş qat','Nazik fırça ilə boz damarlar','Spirtlə yüngülcə yayın','Bir az qızılı xətt, top']},
 {id:'leopard',n:'Leopard vurğu',from:'ABŞ',tag:['trend','cəsarətli','payız'],shape:'almond',fin:'glossy',c:'#c98f62',dec:'leopard',min:95,q:'leopard print nails trend',d:'Bir neçə barmaqda leopard naxışı.',how:['Karamel baza','Nizamsız tünd qəhvəyi ləkələr','Ətrafına qara yarımdairələr','Top']},
 {id:'bow',n:'Bantik (coquette)',from:'ABŞ',tag:['trend','zərif','yay'],shape:'almond',fin:'jelly',c:'#f2c4cd',dec:'bow',min:85,q:'coquette bow nails',d:'Romantik bantiklər. Gənc müştərilər çox sevir.',how:['Şəffaf çəhrayı baza','Liner ilə iki ilgək və iki lent','Mərkəzə kiçik inci','Top']},
 {id:'hearts',n:'Mini ürəklər',from:'Koreya',tag:['zərif','qısa','bayram'],shape:'round',fin:'glossy',c:'#e8c0b3',dec:'hearts',min:75,q:'tiny heart nails',d:'Nude fonda kiçik qırmızı ürəklər.',how:['Nude baza','İki nöqtə qoyun','Fırça ilə aşağı birləşdirin','Top']},
 {id:'star',n:'Ulduzlu gecə',from:'Koreya',tag:['gecə','bayram','qış'],shape:'almond',fin:'cat',c:'#16245c',dec:'stars',min:100,q:'starry night nails cat eye',d:'Tünd mavi pişik gözü və kiçik ulduzlar.',how:['Pişik gözü effekti','Ağ/gümüşü liner ilə 4 uclu ulduz','Bir neçə kiçik nöqtə','Top']},
 {id:'dots',n:'Polka nöqtələr',from:'Fransa',tag:['trend','yay','qısa'],shape:'squoval',fin:'glossy',c:'#f3ece6',dec:'dots',min:70,q:'polka dot nails',d:'Retro nöqtələr. Tez hazır olur.',how:['Süd rəngli baza','Dots aləti ilə bərabər nöqtələr','Top']},
 {id:'lines',n:'Qızılı xətlər',from:'İspaniya',tag:['ofis','zərif'],shape:'coffin',fin:'matte',c:'#dcb09a',dec:'lines',min:75,q:'minimalist line art nails',d:'Minimalist dalğalı xətlər.',how:['Nude baza','Uzun liner fırçası ilə bir hərəkətdə xətt','Mat və ya parlaq top']},
 {id:'jellyred',n:'Jele qırmızı',from:'Çin',tag:['trend','yay'],shape:'oval',fin:'jelly',c:'#d8263f',dec:'none',min:60,q:'jelly nails red',d:'Konfet kimi yarışəffaf rəng.',how:['Şəffaf baza + bir damcı rəngli gel','2 qat','Çox parlaq top']},
 {id:'glitterx',n:'Bayram parıltısı',from:'ABŞ',tag:['bayram','gecə','qış'],shape:'stiletto',fin:'glitter',c:'#b8924a',dec:'none',min:85,q:'new year glitter nails',d:'Yeni il və ad günləri üçün.',how:['Yaxın tonda baza','Sıx parıltılı geli ucdan yuxarı','İki qat top ilə hamarlayın']}
];

const TAGS = ['hamısı','sevimlilər','trend','zərif','toy','qısa','ofis','gecə','yay','payız','qış','bayram','cəsarətli','klassik'];

// Reels ideyaları
const REELS = [
 {id:'ba',n:'Əvvəl → Sonra',len:'7–10 san',lvl:'Asan',hook:'Bu əllərə 90 dəqiqə sonra nə oldu? 😱',shots:['Əvvəlki dırnaq: yaxın plan, 1,5 san','Müştəri əlini kameraya yaxınlaşdırır, ekran örtülür (keçid)','Əl geri çəkilir: hazır nəticə','Əli yavaş döndərin, işıq parıltıda gəzsin, 3 san','Son kadr: “Yazılmaq üçün DM”'],text:'ƏVVƏL / SONRA ✨',cap:'Fərqi görürsünüz? 💅 Siz də belə istəyirsinizsə, yazın!'},
 {id:'asmr',n:'ASMR proses',len:'12–20 san',lvl:'Asan',hook:'Səsi açın 🎧',shots:['Fırçanın dırnağa toxunuşu (makro)','Rəng şüşəsinin qapağının açılması','Rəngin hamar çəkilməsi, yaxın plan','Kutikula yağının damcısı','Hazır əl, yumşaq parça üzərində'],text:'səsi açın 🎧',cap:'Ən rahatladıcı hissə hansıdır? 1, 2, yoxsa 3? 🤍'},
 {id:'pick',n:'Birini seç',len:'8–12 san',lvl:'Asan',hook:'Hansını seçərdin: 1, 2, 3? 👇',shots:['Dizayn 1, üstündə böyük “1”','Dizayn 2, üstündə “2”','Dizayn 3, üstündə “3”','Üçü bir kadrda: “Şərhdə yaz”'],text:'1, 2, 3? 👇',cap:'Şərhdə rəqəm yazın! Ən çox səs alanı növbəti videoda edəcəm 💕'},
 {id:'zodiac',n:'Bürcünə görə dırnaq',len:'15 san',lvl:'Orta',hook:'Sənin bürcün hansı dırnağı seçir? ♈️',shots:['Başlıq kadrı','4 bürc üçün 4 dizayn, hərəsi 2,5 san','“Qalan bürclər Part 2-də”'],text:'Bürcünə görə dırnağın ♌️',cap:'Bürcünüzü yazın, növbəti hissədə sizinkini göstərim ✨'},
 {id:'color',n:'Rəngin sehri (maqnit / xrom)',len:'6–9 san',lvl:'Asan',hook:'Gözünüzü çəkməyin 👀',shots:['Sadə tünd dırnaq','Maqnit və ya xrom tozu yaxınlaşır, effekt anında görünür (yavaş çəkiliş)','İşıq altında əli döndərin'],text:'gözləyin… 🤯',cap:'Bu effektə baxmaqdan doymaq olur? 🪄'},
 {id:'mistake',n:'Dırnağı korlayan 3 səhv',len:'15–20 san',lvl:'Orta',hook:'Dırnağına bunu edirsənsə, dayan ✋',shots:['Səhv 1: gel-lakı özün qoparmaq (düzgünü: ustada çıxartmaq)','Səhv 2: dırnaqla qapaq, qutu açmaq','Səhv 3: kutikula yağını unutmaq','“Saxla ki, itməsin”'],text:'3 SƏHV ✋',cap:'Hansını edirsiniz? Düzünü deyin 😅 Bu videonu saxlayın!'},
 {id:'pov',n:'POV: növbəti dizaynını tapdın',len:'6–8 san',lvl:'Asan',hook:'POV: axtardığın dizaynı tapdın 🤍',shots:['Əl yavaş-yavaş kadra girir','Barmaqlar yumşaq hərəkət edir','Fincan, parça və ya güllə birlikdə son kadr'],text:'POV: növbəti dizaynın 🤍',cap:'Saxla və ustana göstər (yəni mənə 😉)'},
 {id:'reaction',n:'Müştərinin reaksiyası',len:'8–12 san',lvl:'Orta',hook:'Onun üzünə baxın 🥹',shots:['Müştəri hələ nəticəni görmür (əli örtülü)','Örtüyü götürün','Reaksiya + əllərin yaxın planı','Yalnız müştəri icazə verərsə paylaşın!'],text:'reaksiyaya baxın 🥹',cap:'Mənim ən sevdiyim an 🥰'},
 {id:'day',n:'Ustanın bir günü',len:'20–30 san',lvl:'Orta',hook:'Dırnaq ustasının günü necə keçir? ☕️',shots:['Səhər qəhvəsi və iş masası','Alətlərin sterilizasiyası (etibar yaradır!)','2–3 işin sürətli kadrları','Axşam səliqəli masa'],text:'bir günüm 💅',cap:'İşimi sevirəm 🤍 Siz nə işlə məşğulsunuz?'},
 {id:'start',n:'Yeni başlayan ustanın yolu',len:'10–15 san',lvl:'Asan',hook:'İlk işim vs bugünkü işim 📈',shots:['İlk məşq işiniz','“…bir neçə ay sonra”','Bugünkü ən yaxşı işiniz'],text:'İlk işim → İndi',cap:'Hər şey məşqlə gəlir 💪 Bu yolda mənimlə olun!'},
 {id:'clean',n:'Sterillik göstərişi',len:'10–15 san',lvl:'Asan',hook:'Ustana gedəndə buna fikir ver 🧼',shots:['İstifadə olunmuş alətlər dezinfeksiya məhluluna','Yuyub qurutmaq','Kraft paket və sterilizator','Paketin müştərinin qarşısında açılması'],text:'təmizlik = hörmət 🧼',cap:'Sağlamlığınız birinci yerdədir 🤍'},
 {id:'season',n:'Ayın 5 trend dizaynı',len:'12–15 san',lvl:'Asan',hook:'Bu ay hamı bunları istəyəcək 🔥',shots:['5 dizayn, hərəsi 2 san, eyni fon və eyni işıq','Son kadr: “Hansını edək?”'],text:'AYIN TOP 5-i 🔥',cap:'Sevimlinizi yazın və yazılın 💌'}
];

const HOOKS = ['Dayan! Növbəti dizaynın budur ✋','Heç kim sənə bunu deməyib…','Bunu ustana göstər 📌','Qısa dırnaq sevənlər, bura 👇','Gəlin xanımlar, bu sizin üçündür 👰','Ucuz görünən vs bahalı görünən dırnaq','Ən çox istənən rəng hansıdır?','Bir dizayn, üç forma. Hansı yaxşıdır?','Sonuna qədər bax, sürpriz var 🎁','Dırnaq forman xarakterini deyir 😏'];

const HASHTAGS = ['#dirnaq #dırnaqdizaynı #manikur #gellak #bakı #bakımanikür #dırnaqustası #nails #nailart #nailinspo','#dirnaqdizayni #manikurbaki #bakubeauty #azerbaijan #nailsofinstagram #naildesign #gelnails #nailideas','#manikür #shellac #bakıgözəllik #nails2026 #frenchnails #chromenails #cateyenails #cleangirl'];

const IPHONE = [
 ['🔍','Makro','Dırnağa çox yaxınlaşın: 0.5x linza avtomatik makroya keçir (çiçək işarəsi 🌷 görünür). Detallar kristal kimi çıxır.'],
 ['📸','5x ilə portret əl','Arxaya çəkilib 5x və ya 2x ilə çəkin: barmaqlar əyilmir, fon yumşalır, kölgəniz kadra düşmür.'],
 ['🎞️','4K 120 yavaş çəkiliş','Kamera → Video → sağ yuxarıdan 4K və 120. Xrom və pişik gözü parıltısı yavaş çəkilişdə möhtəşəmdir.'],
 ['🔘','Kamera Düyməsi (Camera Control)','Yan düyməni basıb kameranı açın. Yüngül basıb sürüşdürməklə zumu hamar idarə edin.'],
 ['🎨','Foto Üslubları','Kamera → üslub düyməsi. Dəri tonu üçün isti və ya neytral seçin. Dırnağın rəngi realdakı kimi qalmalıdır!'],
 ['💡','İşıq','Gündüz pəncərə qarşısında, yan tərəfdən işıq. Axşam: halqa lampa deyil, yumşaq lampa yan tərəfdə daha gözəl parıltı verir. Fləşi söndürün.'],
 ['🔒','Fokus kilidi','Ekranda dırnağın üstünə uzun basın: “AE/AF LOCK” yazılır. Sonra günəş işarəsini bir az aşağı çəkin.'],
 ['🧴','Çəkilişdən əvvəl','Linzanı silin, kutikula yağı sürtüb artığını alın, tozu təmizləyin. Bu 20 saniyə şəkli 2 dəfə gözəlləşdirir.'],
 ['🖼️','Fon','Bej parça, ağ mərmər, sətin, fincan və ya quru güllər. 2–3 daimi fon seçin, səhifəniz vahid görünsün.']
];

const POSES = [
 ['🤏','Zərif tutuş','Barmaqları yüngülcə bükün, sanki incə bir şey tutursunuz.'],
 ['☕️','Fincan','Fincanın qulpundan tutun, 4 dırnaq görünsün.'],
 ['🌸','Gül','Gülün saplağını iki barmaqla tutun.'],
 ['🤝','Üst-üstə əllər','Bir əl digərinin üstündə, barmaqlar pilləkən kimi.'],
 ['🧣','Parça içində','Barmaqları sətin parçanın qırışına yerləşdirin.'],
 ['💄','Aksesuar','Ətir şüşəsi və ya üzüklə: dırnaq yenə əsas obyekt qalsın.']
];

const TIPS = [
 ['⚡️','Sürət','İşdən əvvəl masanı eyni ardıcıllıqla düzün. Hər aləti həmişə eyni yerdə saxlamaq vaxta ciddi qənaət edir.'],
 ['⚡️','Sürət','Rəng seçimini prosedurun əvvəlində edin: müştəriyə kataloqdan 2 dəqiqə verin.'],
 ['⚡️','Sürət','Hər mərhələnin vaxtını “Taymer” ilə bir həftə ölçün. Ən çox vaxt aparan mərhələni ayrıca məşq edin.'],
 ['✨','Gözəllik','Parıltı xətti düz olsun deyə dırnağı yan tərəfdən və ucdan da yoxlayın.'],
 ['✨','Gözəllik','Qalın bir qatdansa iki nazik qat: daha davamlı və hamar olur.'],
 ['✨','Gözəllik','Hər rəngin ucunu (torec) möhürləyin, rəng tez qopmaz.'],
 ['✨','Gözəllik','İşin sonunda kutikula yağı: nəticə dərhal daha bahalı görünür.'],
 ['🛡️','Təhlükəsizlik','Qurumamış gel dəriyə dəyməməlidir. Dəriyə düşsə, lampadan əvvəl təmizləyin: təkrar təmas allergiya yarada bilər.'],
 ['🛡️','Təhlükəsizlik','Hər müştəridən sonra metal alətləri: təmizləmə, dezinfeksiya, sterilizasiya. Törpü və bafı fərdi saxlayın.'],
 ['🛡️','Təhlükəsizlik','Toz üçün maska və aspirator istifadə edin, otağı havalandırın.'],
 ['🛡️','Təhlükəsizlik','Göbələk, iltihab və ya yara varsa, prosedur etməyin: nəzakətlə həkimə yönləndirin.'],
 ['💬','Müştəri','İlk dəfə gələndən allergiya barədə soruşun və “Müştərilər” bölməsində qeyd edin.'],
 ['💬','Müştəri','Prosedurdan sonra baxım məsləhəti göndərin. Bu kiçik diqqət müştərini geri qaytarır.'],
 ['💬','Müştəri','2–3 həftə sonra nəzakətli xatırlatma yazın.'],
 ['📈','Səhifə','Hər işi bitirən kimi eyni yerdə, eyni işıqda çəkin. Ayın sonunda hazır kataloqunuz olacaq.'],
 ['📈','Səhifə','Müştərinin əlini və ya üzünü paylaşmazdan əvvəl icazə istəyin.'],
 ['📈','Səhifə','Başqasının şəklini özünüzün kimi paylaşmayın. Referansdan ilham alın, öz işinizi çəkin.']
];

const MESSAGES = [
 ['Yazılışı təsdiq','Salam, {ad}! 🤍 {tarix} saat {saat} üçün yazılışınız təsdiqləndi. Görüşənədək! {usta}'],
 ['Xatırlatma','Salam, {ad}! 💅 Xatırladıram: {tarix}, saat {saat}-da sizi gözləyirəm. Dəyişiklik olsa, yazın. {usta}'],
 ['Baxım məsləhəti','{ad}, gəldiyiniz üçün təşəkkürlər! 🌸 Qulluq: hər gün kutikula yağı, təmizlik edəndə əlcək, gel-lakı özünüz qoparmayın. {usta}'],
 ['Yenidən dəvət','Salam, {ad}! ✨ Dırnaqları yeniləmək vaxtı yaxınlaşır. Sizə hansı gün rahatdır? {usta}']
];

const CHECKLIST = ['Alətlər sterildir','Masa təmizlənib və düzülüb','Lampa işləyir','Müştəridən allergiya soruşulub','Rəng / dizayn seçilib','Telefonun linzası silinib','“Əvvəl” şəkli çəkilib'];
