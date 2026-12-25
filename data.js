/* Conti & Moretti — produktový katalog a obsah (window.STORE_DATA) */
(function () {
  var IMAGES = {
    hero: './src/assets/images/hero_italian_lounge_1798224726609.jpg',
    bellagio: './src/assets/images/chair_bellagio_cognac_1798224726225.jpg',
    como: './src/assets/images/chair_como_boucle_1798224728107.jpg',
    brera: './src/assets/images/chair_brera_velvet_1798224727146.jpg',
    verona: './src/assets/images/chair_verona_charcoal_1798224728565.jpg',
    tivoli: './src/assets/images/chair_tivoli_olive_1798224728615.jpg'
  };

  var CATEGORIES = ['Vše', 'Kožená', 'Čalouněná', 'Otočná', 'Čtecí'];

  var PRODUCTS = [
    {
      slug: 'palazzo-01',
      sku: 'CM-PAL-01',
      name: 'Palazzo 01',
      designer: 'Lorenzo Conti',
      origin: 'Brera, Milán',
      year: 2026,
      category: 'Kožená',
      categories: ['Kožená', 'Čtecí'],
      basePrice: 148000,
      inStock: true,
      leadTime: 'Skladem — expedice do 5 pracovních dnů',
      stockShort: 'Skladem',
      image: IMAGES.hero,
      cardPos: '32% 68%',
      zoomOrigin: '31% 72%',
      alt: 'Křeslo Palazzo 01 v koňakové anilinové kůži v prosluněném milánském interiéru',
      shortDesc: 'Vlajkový model v sedlářské kůži a masivním ořechu Canaletto.',
      fullDesc: 'Palazzo 01 vzniklo pro prostorné obývací pokoje a knihovny, kde křeslo tvoří tichý architektonický středobod. Široké tvarované područky z masivního ořechu Canaletto jemně kontrastují s ručně voskovanou plnolící kůží z toskánské koželužny.',
      story: [
        'Každý kus se dokončuje v malé dílně severně od Milána během osmačtyřiceti hodin ruční práce. Kůže není lakována silnou pigmentovou vrstvou — zachovává přirozenou kresbu pórů a během let získává teplou medovou patinu.',
        'Sedák tvoří vícevrstvé jádro z certifikovaného husího peří a studené pěny s vysokou hustotou, které drží architektonický tvar i při každodenním sezení.'
      ],
      dimensions: { w: 860, d: 900, h: 790, sh: 410, weight: 28 },
      specs: {
        'Rozměry (Š × H × V)': '86 × 90 × 79 cm',
        'Výška sedu': '41 cm',
        'Hmotnost': '28 kg',
        'Konstrukce': 'Masivní ořech Canaletto, ručně čepované spoje',
        'Výplň': 'Studená pěna HR45 + komory s husím peřím',
        'Původ výroby': 'Lombardie, Itálie',
        'Záruka': '10 let na konstrukci'
      },
      swatches: [
        { id: 'cognac', name: 'Koňak Aniline', hex: '#8F4D2A', delta: 0 },
        { id: 'espresso', name: 'Espresso Pieno Fiore', hex: '#342620', delta: 0 },
        { id: 'olive', name: 'Olivová kůže', hex: '#525943', delta: 4500 },
        { id: 'nero', name: 'Černá kůže Nero', hex: '#1B1A19', delta: 0 }
      ],
      finishes: [
        { id: 'walnut', name: 'Ořech Canaletto', delta: 0 },
        { id: 'smoked-oak', name: 'Černěný dub', delta: 3500 }
      ]
    },
    {
      slug: 'bellagio',
      sku: 'CM-BEL-02',
      name: 'Bellagio',
      designer: 'Matteo Moretti',
      origin: 'Brianza, Itálie',
      year: 2025,
      category: 'Kožená',
      categories: ['Kožená', 'Čtecí'],
      basePrice: 118000,
      inStock: true,
      leadTime: 'Skladem — expedice do 5 pracovních dnů',
      stockShort: 'Skladem',
      image: IMAGES.bellagio,
      cardPos: 'center 52%',
      zoomOrigin: '48% 48%',
      alt: 'Křeslo Bellagio v teplé koňakové anilinové kůži se zakřivenými područkami z ořechu',
      shortDesc: 'Sochařsky ohýbané područky a měkká vysoká opěrka zad.',
      fullDesc: 'Bellagio propojuje lehkost poválečného italského modernismu s dnešním pojetím ergonomie. Plynule ohýbaná dřevěná kostra nese velkorysý sedák a vysokou opěrku s horizontálním ručním štepováním.',
      story: [
        'Tvar područek se frézuje a ručně dobrušuje z jediného hranolu vyzrálého ořechového dřeva, aby dlaň při odpočinku plynule kopírovala teplý povrch bez ostrých hran.',
        'Jemné naklonění sedáku o sedm stupňů přirozeně odlehčuje bederní páteř při dlouhém večerním čtení nebo poslechu hudby.'
      ],
      dimensions: { w: 780, d: 840, h: 860, sh: 420, weight: 21 },
      specs: {
        'Rozměry (Š × H × V)': '78 × 84 × 86 cm',
        'Výška sedu': '42 cm',
        'Hmotnost': '21 kg',
        'Konstrukce': 'Masivní ohýbaný ořech, olejovaný povrch',
        'Výplň': 'Anatomická tvarovaná pěna + peří',
        'Původ výroby': 'Brianza, Itálie',
        'Záruka': '10 let na konstrukci'
      },
      swatches: [
        { id: 'cognac', name: 'Koňak Aniline', hex: '#9A5B36', delta: 0 },
        { id: 'tabacco', name: 'Tabákový nubuk', hex: '#684430', delta: 6000 },
        { id: 'nero', name: 'Nero Pieno Fiore', hex: '#211E1D', delta: 0 },
        { id: 'avorio', name: 'Kůže Avorio', hex: '#DED6C8', delta: 5000 }
      ],
      finishes: [
        { id: 'walnut', name: 'Ořech Canaletto', delta: 0 },
        { id: 'natural-ash', name: 'Přírodní jasan', delta: -2000 },
        { id: 'smoked-oak', name: 'Kouřový dub', delta: 2500 }
      ]
    },
    {
      slug: 'como',
      sku: 'CM-COM-03',
      name: 'Como',
      designer: 'Chiara Ferretti',
      origin: 'Como, Itálie',
      year: 2026,
      category: 'Čalouněná',
      categories: ['Čalouněná'],
      basePrice: 94000,
      inStock: true,
      leadTime: 'Skladem — expedice do 7 pracovních dnů',
      stockShort: 'Skladem',
      image: IMAGES.como,
      cardPos: 'center 56%',
      zoomOrigin: '46% 52%',
      alt: 'Oblé křeslo Como ve smetanové vlněné látce buklé na černěných dubových nohách',
      shortDesc: 'Měkká objímající skořepina z italské panenské vlny buklé.',
      fullDesc: 'Inspirací pro křeslo Como byly oblé tvary oblázků na břehu jezera a hřejivá textura nebarvené vlny. Kompaktní půdorys umožňuje snadné začlenění do ložnice, šatny i minimalistického salonu.',
      story: [
        'Těžká smyčková látka buklé o gramáži 680 g/m² se tká přímo v oblasti Como ze směsi italské panenské vlny a lnu, což zajišťuje přirozenou prodyšnost a vysokou odolnost proti oděru (75 000 Martindale).',
        'Kónické nohy z masivního černěného dubu dodávají objemnému tvaru vizuální lehkost a stabilní postoj na kameni i parketách.'
      ],
      dimensions: { w: 800, d: 810, h: 740, sh: 430, weight: 23 },
      specs: {
        'Rozměry (Š × H × V)': '80 × 81 × 74 cm',
        'Výška sedu': '43 cm',
        'Hmotnost': '23 kg',
        'Potah': 'Panenská vlna buklé (680 g/m², 75 000 Martindale)',
        'Konstrukce': 'Bukový rám, nohy z černěného dubu',
        'Původ výroby': 'Como & Brianza, Itálie',
        'Záruka': '10 let na konstrukci'
      },
      swatches: [
        { id: 'avorio', name: 'Buklé Avorio', hex: '#EBE5D9', delta: 0 },
        { id: 'travertino', name: 'Buklé Travertino', hex: '#CFC5B4', delta: 0 },
        { id: 'antracite', name: 'Buklé Antracite', hex: '#3D3B38', delta: 3000 },
        { id: 'bordeaux', name: 'Mohér Bordeaux', hex: '#5A2124', delta: 12000 }
      ],
      finishes: [
        { id: 'black-oak', name: 'Černěný dub', delta: 0 },
        { id: 'walnut', name: 'Ořech Canaletto', delta: 4000 }
      ]
    },
    {
      slug: 'brera',
      sku: 'CM-BRE-04',
      name: 'Brera',
      designer: 'Lorenzo Conti',
      origin: 'Brera, Milán',
      year: 2026,
      category: 'Otočná',
      categories: ['Otočná', 'Čalouněná'],
      basePrice: 132000,
      inStock: false,
      leadTime: 'Výroba na zakázku — 5 až 6 týdnů',
      stockShort: 'Na objednávku',
      image: IMAGES.brera,
      cardPos: 'center 52%',
      zoomOrigin: '48% 58%',
      alt: 'Otočné klubové křeslo Brera v hlubokém vínovém mohéru na broušené mosazné podnoži',
      shortDesc: 'Otočné klubové křeslo v mohérovém sametu a broušené mosazi.',
      fullDesc: 'Brera vnáší do interiéru intimní atmosféru soukromého milánského klubu. Plynulý 360° otočný mechanismus s automatickým návratem je ukryt v masivní talířové podnoži z ručně broušené antické mosazi.',
      story: [
        'Mohérový samet vyniká jemným hedvábným leskem, který během dne mění odstín od hluboké vínové po sametově tmavou hnědou podle úhlu denního světla.',
        'Zakřivená skořepina obepíná ramena i lokty a vytváří soukromý kout pro konverzaci i klidné rozjímání.'
      ],
      dimensions: { w: 790, d: 800, h: 770, sh: 425, weight: 31 },
      specs: {
        'Rozměry (Š × H × V)': '79 × 80 × 77 cm',
        'Výška sedu': '42,5 cm',
        'Hmotnost': '31 kg',
        'Mechanismus': '360° otočný s tichým návratem',
        'Podnož': 'Ručně broušená mosaz s ochranným voskem',
        'Potah': '100% mohérový samet, 820 g/m²',
        'Záruka': '10 let na konstrukci'
      },
      swatches: [
        { id: 'oxblood', name: 'Mohér Oxblood', hex: '#541E22', delta: 0 },
        { id: 'petrol', name: 'Mohér Blu Notte', hex: '#22313F', delta: 0 },
        { id: 'moss', name: 'Mohér Verde Bosco', hex: '#374736', delta: 2000 },
        { id: 'taupe', name: 'Mohér Grigio Caldo', hex: '#7A7168', delta: 0 }
      ],
      finishes: [
        { id: 'brushed-brass', name: 'Broušená mosaz', delta: 0 },
        { id: 'burnished-bronze', name: 'Tmavý bronz', delta: 4000 }
      ]
    },
    {
      slug: 'verona',
      sku: 'CM-VER-05',
      name: 'Verona',
      designer: 'Matteo Moretti',
      origin: 'Verona, Itálie',
      year: 2025,
      category: 'Čtecí',
      categories: ['Kožená', 'Čtecí'],
      basePrice: 126000,
      inStock: true,
      leadTime: 'Skladem — expedice do 5 pracovních dnů',
      stockShort: 'Skladem',
      image: IMAGES.verona,
      cardPos: 'center 54%',
      zoomOrigin: '46% 58%',
      alt: 'Nízké křeslo Verona v tmavé espresso kůži na štíhlé bronzové ocelové konstrukci',
      shortDesc: 'Architektonická nízká silueta s kontrastním koženým lemováním.',
      fullDesc: 'Verona staví na napětí mezi pevnou konzolovou podnoží z patinované bronzové oceli a měkce zavěšenou koženou skořepinou. Výsledek je strohý, vyvážený a mimořádně pohodlný.',
      story: [
        'Ocelový rám se svařuje ručně a následně podstupuje vícestupňové kartáčování s tmavou bronzovou patinou. Každý spoj je pečlivě zabroušen do hladké nepřerušované linie.',
        'Měkké kožené polštáře s precizním paspulováním lákají k neuspěchanému odpočinku po dlouhém dni.'
      ],
      dimensions: { w: 760, d: 860, h: 730, sh: 390, weight: 25 },
      specs: {
        'Rozměry (Š × H × V)': '76 × 86 × 73 cm',
        'Výška sedu': '39 cm',
        'Hmotnost': '25 kg',
        'Konstrukce': 'Konzolová bronzovaná ocel, ruční patina',
        'Potah': 'Plnolící kůže z Toskánska, paspulované švy',
        'Původ výroby': 'Benátsko, Itálie',
        'Záruka': '10 let na konstrukci'
      },
      swatches: [
        { id: 'espresso', name: 'Espresso Charcoal', hex: '#302A27', delta: 0 },
        { id: 'cognac', name: 'Koňak Aniline', hex: '#8F4D2A', delta: 0 },
        { id: 'grigio', name: 'Kůže Grigio Fumo', hex: '#5D5A56', delta: 2500 },
        { id: 'avorio', name: 'Kůže Sabbia', hex: '#D8CEBD', delta: 4000 }
      ],
      finishes: [
        { id: 'bronze-steel', name: 'Bronzovaná ocel', delta: 0 },
        { id: 'matte-black', name: 'Matná černá ocel', delta: -3000 }
      ]
    },
    {
      slug: 'tivoli',
      sku: 'CM-TIV-06',
      name: 'Tivoli',
      designer: 'Chiara Ferretti',
      origin: 'Tivoli & Brianza',
      year: 2025,
      category: 'Kožená',
      categories: ['Kožená', 'Čtecí'],
      basePrice: 112000,
      inStock: false,
      leadTime: 'Výroba na zakázku — 4 až 5 týdnů',
      stockShort: 'Na objednávku',
      image: IMAGES.tivoli,
      cardPos: 'center 52%',
      zoomOrigin: '54% 46%',
      alt: 'Křeslo Tivoli v matné olivové kůži s vertikálním prošíváním a světlým ořechovým rámem',
      shortDesc: 'Vertikální kanálkové prošívání v matné olivové kůži.',
      fullDesc: 'Tivoli spojuje výrazný grafický rytmus vertikálního prošívání s teplým, světle mořeným ořechem. Štíhlá proporce z něj činí ideální křeslo do moderních pracoven, galerií i světlých obývacích pokojů.',
      story: [
        'Každý vertikální kanál se vyplňuje samostatně, aby opěrka přirozeně kopírovala tvar páteře a zachovala si své přesné linie i po letech používání.',
        'Rostlinně činěná kůže v odstínu olivového mechu působí jemně a přirozeně vedle travertinu, lněných závěsů i dubových podlah.'
      ],
      dimensions: { w: 710, d: 780, h: 900, sh: 435, weight: 19 },
      specs: {
        'Rozměry (Š × H × V)': '71 × 78 × 90 cm',
        'Výška sedu': '43,5 cm',
        'Hmotnost': '19 kg',
        'Konstrukce': 'Světlý přírodní ořech, ruční oleje',
        'Potah': 'Rostlinně činěná matná kůže, vertikální prošívání',
        'Původ výroby': 'Lombardie, Itálie',
        'Záruka': '10 let na konstrukci'
      },
      swatches: [
        { id: 'olive', name: 'Olivová matná kůže', hex: '#555A44', delta: 0 },
        { id: 'cognac', name: 'Koňak Aniline', hex: '#94532E', delta: 0 },
        { id: 'espresso', name: 'Espresso Moro', hex: '#342620', delta: 0 },
        { id: 'boucle', name: 'Buklé Crema', hex: '#EAE3D6', delta: -6000 }
      ],
      finishes: [
        { id: 'light-walnut', name: 'Světlý ořech', delta: 0 },
        { id: 'dark-walnut', name: 'Tmavý ořech Canaletto', delta: 3000 }
      ]
    }
  ];

  var CRAFT = [
    {
      n: 'I',
      title: 'Kůže z Toskánska',
      image: IMAGES.bellagio,
      pos: 'center 42%',
      desc: 'Používáme výhradně rostlinně činěnou plnolící kůži ze Santa Croce sull’Arno. Bez umělých nátěrů, aby každý kus dýchal a časem získal ušlechtilou patinu.'
    },
    {
      n: 'II',
      title: 'Dřevo z Lombardie',
      image: IMAGES.tivoli,
      pos: 'center 70%',
      desc: 'Rámy a područky vznikají ze vzduchem sušeného ořechu Canaletto a evropského dubu. Spoje jsou čepovány ručně bez viditelného kování.'
    },
    {
      n: 'III',
      title: 'Textilie z Coma',
      image: IMAGES.como,
      pos: 'center 52%',
      desc: 'Těžké smyčkové buklé a husté mohérové samety tkají rodinné manufaktury u jezera Como s odolností prověřenou pro privátní i hotelové interiéry.'
    },
    {
      n: 'IV',
      title: 'Kovová patina',
      image: IMAGES.verona,
      pos: 'center 80%',
      desc: 'Broušená mosaz a bronzovaná ocel se povrchově upravují ručně a chrání přírodním voskem, díky čemuž jemně odrážejí měnící se světlo v místnosti.'
    }
  ];

  var MATERIALS = [
    {
      name: 'Plnolící kůže Aniline',
      origin: 'Toskánsko',
      swatch: 'linear-gradient(135deg, #9A5B36 0%, #6F3A20 100%)',
      desc: 'Nejpřirozenější třída kůže s jemnou kresbou. Hřeje na dotek, je prodyšná a po letech získává charakteristickou hloubku barvy.'
    },
    {
      name: 'Panenská vlna Buklé',
      origin: 'Como',
      swatch: 'linear-gradient(135deg, #EFEBE3 0%, #DCD3C5 100%)',
      desc: 'Bohatá trojrozměrná smyčková struktura z čisté vlny a lnu. Skvěle tlumí zvuk a dodává moderní architektuře haptický klid.'
    },
    {
      name: 'Mohérový samet',
      origin: 'Milán',
      swatch: 'linear-gradient(135deg, #642628 0%, #3E1517 100%)',
      desc: 'Mimořádně odolný vlas z mohérové vlny s hlubokým lomem světla. Přirozeně odolává slehnutí a působí sametově v každém světle.'
    }
  ];

  var PRINCIPLES = [
    { n: '01', title: 'Tiché proporce před efektem', desc: 'Křeslo má vypadat správně z každého úhlu — i uprostřed volného prostoru, bez nutnosti opírat se o stěnu.' },
    { n: '02', title: 'Poctivé materiály, které stárnou', desc: 'Nenahrazujeme masivní dřevo dýhou ani kůži syntetikou. Předměty, které dobře stárnou, se nevyhazují.' },
    { n: '03', title: 'Dílna blízko rukou', desc: 'Všechny konstrukce, čalounění i povrchové úpravy vznikají v okruhu sta kilometrů kolem Milána a Coma.' },
    { n: '04', title: 'Osobní doprava bílými rukavicemi', desc: 'Naši technici křeslo vynesou na přesné místo v interiéru, odstraní veškeré obaly a ošetří kůži prvním voskem.' }
  ];

  var JOURNAL = [
    {
      slug: 'jak-starnou-toskanske-kuze',
      n: '01',
      topic: 'Materiál',
      date: 'Říjen 2026',
      readMin: 4,
      image: IMAGES.bellagio,
      title: 'Jak poznáte rostlinně činěnou kůži a proč časem zraje do krásy',
      dek: 'Rozdíl mezi barveným povrchem a skutečnou plnolící kůží poznáte hned po prvním dotyku — i po deseti letech používání.',
      pullQuote: 'Skutečně kvalitní kůže nemá vypadat navždy jako v den nákupu; má vyprávět příběh domu, ve kterém žije.',
      body: [
        'V průmyslové výrobě se většina kůží nejprve obrousí a následně zakryje silnou vrstvou polyuretanového pigmentu. Takový potah sice působí zpočátku bezchybně, je však chladný, neprodyšný a po několika letech se začíná nenávratně lámat.',
        'Rostlinné činění v toskánském údolí Santa Croce sull’Arno využívá po staletí třísloviny z kůry dubu, kaštanu a mimózy. Proces trvá šest až osm týdnů, díky čemuž vlákna zůstanou pevná, vláčná a mimořádně odolná.',
        'U našich modelů Palazzo 01 a Bellagio doporučujeme pouze jednou ročně lehkou vrstvu bezbarvého včelího balzámu a přirozené denní světlo, které zvýrazní teplou karamelovou hloubku materiálu.'
      ]
    },
    {
      slug: 'kam-umistit-kreslo-v-interieru',
      n: '02',
      topic: 'Architektura',
      date: 'Září 2026',
      readMin: 5,
      image: IMAGES.hero,
      title: 'Křeslo jako architektonická kotva světlého pokoje',
      dek: 'Proč jedno pečlivě zvolené křeslo u okna změní akustiku i atmosféru místnosti víc než nová sedací souprava.',
      pullQuote: 'Prostor dýchá kolem volně stojících předmětů. Ponechte křeslu alespoň půl metru světla a stínu.',
      body: [
        'Častou chybou v obytných prostorách je přisouvání veškerého nábytku těsně ke stěnám. Vzniká tím prázdný střed bez intimity, kde se lidé přirozeně necítí usazeni.',
        'Vyzkoušejte natočit křeslo lehce do úhlu poblíž zdroje přirozeného světla a doplnit jej nízkým odkládacím stolkem. Vznikne samostatná ostrovní zóna, která slouží ranní kávě i večernímu čtení bez zapnutí televize.',
        'V pražském showroomu v Pařížské ulici vám rádi pomůžeme s vyzkoušením konkrétních vzorků kůží a látek přímo proti vašemu podlahovému dřevu nebo kameni.'
      ]
    },
    {
      slug: 'pribeh-orechu-canaletto',
      n: '03',
      topic: 'Řemeslo',
      date: 'Srpen 2026',
      readMin: 3,
      image: IMAGES.tivoli,
      title: 'Proč italští truhláři milují ořech Canaletto',
      dek: 'Tmavě čokoládová kresba, mimořádná stabilita a hladký hmat bez lesklého laku.',
      pullQuote: 'Dobrý truhlář neschovává spoj — vytvaruje ho tak, aby ruka chtěla sledovat jeho linii.',
      body: [
        'Ořech Canaletto (Juglans nigra) je pro svou vyrovnanou strukturu a sytou škálu teplých tónů dlouhodobě považován za nejušlechtilejší dřevo současného italského nábytkářství.',
        'Místo tvrdého laku ošetřujeme každou kostru třemi vrstvami přírodního matného oleje. Ten proniká hluboko do pórů, chrání dřevo před vysycháním a dovoluje snadnou lokální obnovu po mnoha letech.',
        'Právě kontrast matného dřeva a jemného odlesku mosazi nebo voskované kůže vytváří klidný vizuální jazyk všech křesel Conti & Moretti.'
      ]
    },
    {
      slug: 'moher-nebo-bukle',
      n: '04',
      topic: 'Materiál',
      date: 'Červenec 2026',
      readMin: 4,
      image: IMAGES.brera,
      title: 'Mohérový samet versus buklé: jak zvolit správný potah',
      dek: 'Praktický průvodce údržbou, odolností i světelnými vlastnostmi našich dvou nejžádanějších textilií.',
      pullQuote: 'Světlé buklé pohlcuje světlo a zklidňuje. Hluboký mohér jej láme a dodává prostoru tiché drama.',
      body: [
        'Pokud zařizujete světlý interiér s výraznými travertinovými či dubovými plochami, sáhněte po modelu Como ve smetanovém buklé. Smyčková vlna přirozeně rozptyluje světlo a prostor opticky otevírá.',
        'Naopak v knihovně, pracovně nebo obývacím pokoji s večerním osvětlením vynikne otočné křeslo Brera v mohérovém sametu. Hustý přírodní vlas z angorské vlny se neláme a snadno odpuzuje prach.',
        'Vzorky obou látek spolu s kůžemi vám zdarma zašleme v naší lněné krabičce až domů.'
      ]
    }
  ];

  var FAQ = [
    {
      q: 'Jak probíhá doručení křesel?',
      a: 'Všechna křesla po České republice a Slovensku doručujeme službou bílých rukavic. Dva zkušení technici křeslo vynesou na určené místo, zkontrolují povrch, odvezou obaly a předají certifikát původu. Při objednávce nad 150 000 Kč je tato služba zcela zdarma.'
    },
    {
      q: 'Mohu si vyzkoušet křesla osobně nebo získat vzorník kůží?',
      a: 'Ano. Celá kolekce je vystavena v našem pražském showroomu na adrese Pařížská 14, Praha 1. Na požádání také bezplatně zasíláme dárkovou kazetu s fyzickými vzorky kůží, buklé a mohéru až k vám domů.'
    },
    {
      q: 'Jaká je dodací lhůta u kusů na objednávku?',
      a: 'Modely označené „Skladem“ expedujeme do 5 až 7 pracovních dnů. Zakázková výroba v našich italských dílnách v Lombardii trvá obvykle 4 až 6 týdnů podle vybraného potahu a úpravy podnože.'
    },
    {
      q: 'Jakou záruku na křesla poskytujete?',
      a: 'Na veškeré masivní dřevěné i ocelové konstrukce poskytujeme prodlouženou záruku 10 let. K dispozici je také náš servisní program pro obnovu vosku, čištění textilií a případné přečalounění.'
    },
    {
      q: 'Nabízíte slevový program pro architekty a studia?',
      a: 'Ano, spolupracujeme s bytovými architekty a designéry v celé střední Evropě. Kontaktujte náš pražský showroom pro registraci a přístup k 3D modelům a individuálním projektovým podmínkám.'
    }
  ];

  var SHOWROOMS = [
    {
      city: 'Praha',
      tz: 'Europe/Prague',
      addr: ['Pařížská 14', '110 00 Praha 1 — Josefov'],
      hours: 'Po–Pá 10:00–19:00 · So 11:00–17:00',
      phone: '+420 224 810 420',
      email: 'praha@contimoretti.cz'
    },
    {
      city: 'Milán',
      tz: 'Europe/Rome',
      addr: ['Via Solferino 18', '20121 Milano MI — Brera'],
      hours: 'Út–So 10:30–19:30',
      phone: '+39 02 657 8410',
      email: 'milano@contimoretti.cz'
    }
  ];

  window.STORE_DATA = {
    IMAGES: IMAGES,
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    CRAFT: CRAFT,
    MATERIALS: MATERIALS,
    PRINCIPLES: PRINCIPLES,
    JOURNAL: JOURNAL,
    FAQ: FAQ,
    SHOWROOMS: SHOWROOMS,
    FREE_SHIPPING_THRESHOLD: 150000,
    SHIPPING_FEE: 3500,
    PROMO_CODES: {
      MILANO10: { percent: 10, label: 'Klubové zvýhodnění −10 %' }
    }
  };
})();
