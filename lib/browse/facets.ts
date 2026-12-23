/*
  Stöberseite: Filter-Vokabular und URL-Zustand. Reine Daten und Funktionen,
  ohne Server-Abhängigkeit, damit Seite und Client dieselbe Quelle nutzen.

  Die Rezepte tragen ihre Einordnung nur als freie Schlagworte, je Sprache
  anders geschrieben. Alle 16 Sprachfassungen eines Gerichts teilen sich aber
  eine translation_group, und die deutschen Schlagworte sind die gepflegte
  Fassung. Darum bildet dieses Vokabular deutsche Schlagworte auf
  sprachneutrale Schlüssel ab; lib/browse/index.ts vererbt sie über die
  Gruppe an jede Sprache. Englische Varianten stehen dabei, damit auch
  Community-Rezepte ohne Gruppe einsortiert werden.
*/

export type GroupId = "cuisine" | "region" | "course" | "dish" | "diet" | "occasion" | "method";

export interface FacetOption {
  /** Sprachneutraler Schlüssel, steht so in der URL. */
  key: string;
  /** Schlagworte im Korpus, die auf diesen Schlüssel zeigen (klein geschrieben). */
  tags: string[];
  /** Nur Regionen: Schlüssel der zugehörigen Küche. */
  parent?: string;
  /** Nur Regionen: Eigenname, in allen Sprachen gleich. Fehlt er, kommt der Name aus den Übersetzungen. */
  name?: string;
  /** Zusätzliche Suchwörter für die Filtersuche. */
  aliases?: string[];
}

export interface FacetGroup {
  id: GroupId;
  /** any: eine der Optionen genügt. all: jede gewählte Option muss zutreffen. */
  mode: "any" | "all";
  options: FacetOption[];
}

const GERMAN_STATES: [string, string, string][] = [
  ["baden-wuerttemberg", "Baden-Württemberg", "baden-württemberg"],
  ["bayern", "Bayern", "bayern"],
  ["berlin", "Berlin", "berlin"],
  ["brandenburg", "Brandenburg", "brandenburg"],
  ["bremen", "Bremen", "bremen"],
  ["hamburg", "Hamburg", "hamburg"],
  ["hessen", "Hessen", "hessen"],
  ["mecklenburg-vorpommern", "Mecklenburg-Vorpommern", "mecklenburg-vorpommern"],
  ["niedersachsen", "Niedersachsen", "niedersachsen"],
  ["nordrhein-westfalen", "Nordrhein-Westfalen", "nordrhein-westfalen"],
  ["rheinland-pfalz", "Rheinland-Pfalz", "rheinland-pfalz"],
  ["saarland", "Saarland", "saarland"],
  ["sachsen", "Sachsen", "sachsen"],
  ["sachsen-anhalt", "Sachsen-Anhalt", "sachsen-anhalt"],
  ["schleswig-holstein", "Schleswig-Holstein", "schleswig-holstein"],
  ["thueringen", "Thüringen", "thüringen"],
];

const region = (parent: string, key: string, name: string, tag = key): FacetOption => ({ key, name, parent, tags: [tag] });
// Region mit übersetztem Namen (messages: browse.options.region.<key>). Für Gegenden,
// die in jeder Sprache anders heißen (Kreta, Crete, Girit), statt eines festen Eigennamens.
const localRegion = (parent: string, key: string, tag: string): FacetOption => ({ key, parent, tags: [tag] });

export const FACET_GROUPS: FacetGroup[] = [
  {
    id: "cuisine",
    mode: "any",
    options: [
      { key: "german", tags: ["deutschland", "bayerisch", ...GERMAN_STATES.map((s) => s[2])], aliases: ["deutsch", "german", "germany"] },
      // Reihenfolge = Anzeige im Filter: die größten Küchen zuerst.
      { key: "italian", tags: ["italien", "italienisch", "italian"], aliases: ["italien", "italy", "italian", "italia"] },
      { key: "turkish", tags: ["türkei", "türkisch", "turkish"], aliases: ["türkei", "turkey", "turkish", "türkiye"] },
      { key: "french", tags: ["frankreich", "französisch", "french"], aliases: ["frankreich", "france", "french", "französisch"] },
      { key: "chinese", tags: ["china", "chinesisch", "chinese"], aliases: ["china", "chinese", "chinesisch"] },
      { key: "spanish", tags: ["spanien", "spanisch", "spanish"], aliases: ["spanien", "spain", "spanish", "españa"] },
      { key: "austrian", tags: ["österreich", "österreichisch", "austrian"], aliases: ["österreich", "austria", "austrian"] },
      { key: "polish", tags: ["polen", "polnisch", "polish"], aliases: ["polen", "poland", "polish", "polska"] },
      { key: "indian", tags: ["indien", "indisch", "indian"], aliases: ["indien", "india", "indian", "bharat"] },
      { key: "american", tags: ["usa", "amerikanisch", "american"], aliases: ["usa", "amerika", "america", "american", "us", "vereinigte staaten"] },
      { key: "british", tags: ["großbritannien", "britisch", "british"], aliases: ["großbritannien", "england", "englisch", "english", "british", "britain", "uk", "vereinigtes königreich", "schottisch", "walisisch"] },
      { key: "indonesian", tags: ["indonesien", "indonesisch", "indonesian"], aliases: ["indonesien", "indonesia", "indonesian", "indonesisch"] },
      { key: "filipino", tags: ["philippinen", "philippinisch", "filipino"], aliases: ["philippinen", "philippines", "philippine", "filipino", "philippinisch", "pinoy"] },
      { key: "thai", tags: ["thailand", "thailändisch", "thai"], aliases: ["thailand", "thai", "thailändisch", "thailaendisch", "siam"] },
      { key: "malaysian-singaporean", tags: ["malaysia-singapur", "malaysia", "malaysisch", "singapur", "singapurisch"], aliases: ["malaysia", "malaysisch", "malaysian", "singapur", "singapore", "singapurisch", "singaporean", "malaiisch", "malay", "nyonya", "hawker"] },
      { key: "brazilian", tags: ["brasilien", "brasilianisch"], aliases: ["brasilien", "brasilianisch", "brasilianische", "brazil", "brazilian", "brasil", "brasileira", "brasileiro"] },
      { key: "vietnamese", tags: ["vietnam", "vietnamesisch"], aliases: ["vietnam", "vietnamesisch", "vietnamesische", "vietnamese", "vietnamita", "vietnamien", "viet"] },
      { key: "caribbean", tags: ["karibik", "karibisch"], aliases: ["karibik", "karibisch", "karibische", "caribbean", "caribe", "caribeña", "caraïbes", "antillen", "westindies"] },
      { key: "new-zealand", tags: ["neuseeland", "neuseeländisch"], aliases: ["neuseeland", "neuseeländisch", "neuseeländische", "newzealand", "new zealand", "neozelandesa", "maori"] },
      { key: "peruvian", tags: ["peru", "peruanisch"], aliases: ["peru", "peruanisch", "peruanische", "peruvian", "peruana", "peruano", "peruvienne", "peruviana"] },
      { key: "argentinian", tags: ["argentinien", "argentinisch"], aliases: ["argentinien", "argentinisch", "argentinische", "argentinian", "argentine", "argentina", "argentino", "argentin"] },
      { key: "russian", tags: ["russland", "russisch"], aliases: ["russland", "russisch", "russische", "russian", "russia", "rusia", "russe", "russie"] },
      { key: "korean", tags: ["korea", "koreanisch"], aliases: ["korea", "koreanisch", "koreanische", "korean", "coreana", "coreano", "coréenne", "coreenne", "corée", "südkorea", "hansik"] },
      { key: "swedish", tags: ["schweden", "schwedisch"], aliases: ["schweden", "schwedisch", "schwedische", "swedish", "sweden", "sueca", "sueco", "suecia", "suédoise", "suedoise", "suède", "svedese", "svezia", "zweeds", "zweedse", "husmanskost"] },
      { key: "persian", tags: ["iran", "iranisch"], aliases: ["iran", "iranisch", "iranische", "iranian", "irani", "irán", "persisch", "persische", "persien", "persian", "persia", "persa", "persas", "persane", "persanes", "perse", "persiana", "persiane", "perzisch", "perzische"] },
      { key: "moroccan", tags: ["marokko", "marokkanisch"], aliases: ["marokko", "marokkanisch", "marokkanische", "morocco", "moroccan", "marruecos", "marroquí", "marroqui", "marroquíes", "marroquies", "maroc", "marocain", "marocaine", "marocaines", "marocco", "marocchina", "marocchine", "marrocos", "marroquina", "marroquinas", "marokkaans", "marokkaanse", "maroko", "marokańska", "marokanska", "marocká", "marocka"] },
      { key: "colombian", tags: ["kolumbien", "kolumbianisch"], aliases: ["kolumbien", "kolumbianisch", "kolumbianische", "colombia", "colombian", "colombiana", "colombianas", "colombie", "colombien", "colombienne", "colombiennes", "colombiane", "colômbia", "colombiaans", "colombiaanse", "kolumbia", "kolumbijska", "kolumbie", "kolumbijská", "kolombiya"] },
      { key: "venezuelan", tags: ["venezuela", "venezolanisch"], aliases: ["venezuela", "venezolanisch", "venezolanische", "venezuelan", "venezolana", "venezolanas", "vénézuélien", "vénézuélienne", "vénézuéliennes", "venezuelien", "venezuelienne", "venezuelana", "venezuelane", "venezuelanas", "venezolaans", "venezolaanse", "wenezuela", "wenezuelska", "venezuelská", "venezuelska"] },
      { key: "nigerian", tags: ["nigeria", "nigerianisch"], aliases: ["nigeria", "nigerianisch", "nigerianische", "nigerian", "nigeriana", "nigerianas", "nigériane", "nigérianes", "nigerian", "nigeriane", "nigéria", "nigeriaans", "nigeriaanse", "nigeryjska", "nigeryjskie", "nigerijská", "nigérie", "nijerya", "нигерия", "нигерийская", "尼日利亚", "ナイジェリア", "নাইজেরিয়া", "jollof", "suya", "egusi"] },
      { key: "finnish", tags: ["finnland", "finnisch"], aliases: ["finnland", "finnisch", "finnische", "finnish", "finland", "finlandesa", "finlandés", "finlandesas", "finlandia", "finlandaise", "finlandaises", "finlande", "finlandese", "finlandesi", "finlândia", "fins", "finse", "fińska", "fińskie", "finská", "finské", "finsko", "fin", "finlandiya", "финская", "финские", "финляндия", "芬兰", "フィンランド", "phần lan", "ফিনিশ", "ফিনল্যান্ড", "lohikeitto", "korvapuusti", "karjalanpiirakka"] },
      { key: "south-african", tags: ["südafrika", "südafrikanisch"], aliases: ["südafrika", "suedafrika", "südafrikanisch", "südafrikanische", "south africa", "south african", "sudáfrica", "sudafricana", "sudafricanas", "sudafricano", "afrique du sud", "sud-africaine", "sud-africaines", "sudafrica", "sudafricane", "áfrica do sul", "sul-africana", "sul-africanas", "zuid-afrika", "zuid-afrikaans", "zuid-afrikaanse", "południowoafrykańska", "rpa", "jihoafrická", "jihoafrické", "jižní afrika", "güney afrika", "юар", "южноафриканская", "южная африка", "南非", "南アフリカ", "afrika selatan", "nam phi", "দক্ষিণ আফ্রিকা", "braai", "bobotie", "potjie", "kapmalaiisch", "cape malay", "durban"] },
      { key: "ethiopian", tags: ["äthiopien", "äthiopisch"], aliases: ["äthiopien", "äthiopisch", "äthiopische", "aethiopien", "aethiopisch", "ethiopia", "ethiopian", "etiopía", "etiopia", "etíope", "etíopes", "etiope", "etiopi", "éthiopie", "éthiopienne", "éthiopiennes", "ethiopie", "ethiopienne", "ethiopië", "ethiopisch", "ethiopische", "etiopska", "etiopskie", "etiopie", "etiopská", "etiyopya", "эфиопия", "эфиопская", "埃塞俄比亚", "エチオピア", "ইথিওপিয়া", "injera", "berbere", "doro wat"] },
      { key: "tunisian", tags: ["tunesien", "tunesisch"], aliases: ["tunesien", "tunesisch", "tunesische", "tunisia", "tunisian", "túnez", "tunecina", "tunecino", "tunecinas", "tunisie", "tunisien", "tunisienne", "tunisiennes", "tunisina", "tunisine", "tunísia", "tunisiana", "tunisianas", "tunesië", "tunesisch", "tunezja", "tunezyjska", "tunezyjskie", "tunisko", "tuniská", "tunus", "tunus mutfağı", "тунис", "тунисская", "突尼斯", "チュニジア", "তিউনিসিয়া", "chakchouka", "brik", "harissa", "lablabi", "makroud"] },
      { key: "egyptian", tags: ["ägypten", "ägyptisch"], aliases: ["ägypten", "ägyptisch", "ägyptische", "aegypten", "aegyptisch", "aegyptische", "egypt", "egyptian", "egipto", "egipcia", "egipcio", "egipcias", "égypte", "égyptien", "égyptienne", "égyptiennes", "egypte", "egyptienne", "egitto", "egiziana", "egiziano", "egiziane", "egito", "egípcia", "egípcio", "egípcias", "egyptisch", "egyptische", "egipt", "egipska", "egipskie", "egyptská", "egyptské", "mısır mutfağı", "египет", "египетская", "埃及", "エジプト", "mesir", "ai cập", "মিশর", "মিশরীয়", "koshari", "kushari", "molokhia", "ful medames", "taameya", "basbousa"] },
      { key: "algerian", tags: ["algerien", "algerisch"], aliases: ["algerien", "algerisch", "algerische", "algeria", "algerian", "argelia", "argelina", "argelino", "argelinas", "algérie", "algérien", "algérienne", "algériennes", "algerina", "algerine", "algerino", "argélia", "argelinas", "algerije", "algerijns", "algerijnse", "algieria", "algierska", "algierskie", "alžírsko", "alžírská", "cezayir", "cezayir mutfağı", "алжир", "алжирская", "阿尔及利亚", "アルジェリア", "aljazair", "আলজেরিয়া", "kabylei", "chakhchoukha", "rechta", "bourek", "chorba frik", "garantita"] },
      { key: "levantine", tags: ["levante", "levantinisch"], aliases: ["levante", "levantinisch", "levantinische", "levant", "levantine", "levantina", "levantino", "levantinas", "levantin", "levantines", "levantijns", "levantijnse", "lewant", "lewantyńska", "lewantyńskie", "levanta", "levantská", "levantské", "levant mutfağı", "левант", "левантийская", "黎凡特", "レヴァント", "লেভান্ত", "libanon", "libanesisch", "libanesische", "lebanon", "lebanese", "líbano", "libanesa", "liban", "libanaise", "libanese", "libanees", "libańska", "libanonská", "lübnan", "ливан", "ливанская", "黎巴嫩", "レバノン", "li-băng", "লেবানন", "syrien", "syrisch", "syrische", "syria", "syrian", "siria", "syrie", "syrienne", "suriye", "сирия", "叙利亚", "シリア", "suriah", "সিরিয়া", "jordanien", "jordanisch", "jordan", "jordania", "jordanie", "ürdün", "иордания", "约旦", "ヨルダン", "yordania", "জর্ডান", "palästinensisch", "palestinian", "palestina", "palestinienne", "filistin", "палестинская", "巴勒斯坦", "パレスチナ", "ফিলিস্তিনি", "arabisch", "falafel", "tabbouleh", "fattoush", "kibbeh", "manakish", "mansaf", "zaatar"] },
      { key: "australian", tags: ["australien", "australisch"], aliases: ["australien", "australisch", "australische", "australia", "australian", "aussie", "australiana", "australiano", "australianas", "australie", "australienne", "australiennes", "australiane", "austrália", "australiaans", "australijska", "australijskie", "austrálie", "australská", "avustralya", "австралия", "австралийская", "澳大利亚", "澳洲", "オーストラリア", "úc", "অস্ট্রেলিয়া", "lamington", "damper", "barramundi"] },
      { key: "danish", tags: ["dänemark", "dänisch"], aliases: ["dänemark", "dänisch", "dänische", "daenemark", "daenisch", "daenische", "denmark", "danish", "dinamarca", "danesa", "danés", "danesas", "danemark", "danoise", "danoises", "danois", "danimarca", "danese", "danesi", "dinamarquesa", "dinamarquesas", "denemarken", "deens", "deense", "dania", "duńska", "duńskie", "dánsko", "dánská", "dánské", "danimarka", "дания", "датская", "датские", "丹麦", "デンマーク", "đan mạch", "ডেনমার্ক", "ডেনিশ", "dansk", "smørrebrød", "smorrebrod", "æbleskiver", "aebleskiver"] },
      { key: "canadian", tags: ["kanada", "kanadisch"], aliases: ["kanada", "kanadisch", "kanadische", "canada", "canadian", "canadá", "canadiense", "canadienses", "canadien", "canadienne", "canadiennes", "canadese", "canadesi", "canadense", "canadenses", "canadees", "kanadyjska", "kanadyjskie", "kanadská", "kanadské", "kanada mutfağı", "канада", "канадская", "加拿大", "カナダ", "কানাডা", "quebec", "québec", "akadisch", "poutine", "tourtière", "tourtiere", "ahornsirup", "nanaimo"] },
      { key: "israeli", tags: ["israel", "israelisch"], aliases: ["israel", "israelisch", "israelische", "israeli", "israelí", "israelíes", "israël", "israélien", "israélienne", "israéliennes", "israele", "israeliana", "israeliane", "israelense", "israelenses", "israëlisch", "israëlische", "izrael", "izraelska", "izraelskie", "izraelská", "izraelské", "i̇srail", "israil", "israil mutfağı", "израиль", "израильская", "以色列", "イスラエル", "ইসরায়েল", "ইসরায়েলি", "jüdisch", "jüdische", "jewish", "sabich", "challa", "challah", "jachnun", "malawach", "rugelach", "shakshuka", "zhug"] },
      { key: "pakistani", tags: ["pakistan", "pakistanisch"], aliases: ["pakistan", "pakistanisch", "pakistanische", "pakistani", "paquistaní", "paquistani", "pakistaní", "paquistão", "paquistanesa", "pakistanais", "pakistanaise", "pachistano", "pakistano", "pakistana", "pakistaans", "pakistaanse", "pakistańska", "pakistańskie", "pákistán", "pákistánská", "pákistánské", "pakistan mutfağı", "пакистан", "пакистанская", "巴基斯坦", "パキスタン", "পাকিস্তান", "পাকিস্তানি", "lahore", "lahori", "karatschi", "karachi", "sindhi", "peschawar", "peshawari", "hunza", "karahi", "chapli kebab", "halwa puri", "sindhi biryani"] },
      { key: "georgian", tags: ["georgien", "georgisch"], aliases: ["georgien", "georgisch", "georgische", "georgian", "georgiana", "georgianas", "georgiano", "géorgie", "géorgien", "géorgienne", "géorgiennes", "georgiane", "geórgia", "georgië", "gruzja", "gruzińska", "gruzińskie", "gruzie", "gruzínská", "gruzínské", "gürcistan", "gürcü", "gürcü mutfağı", "грузия", "грузинская", "грузинские", "格鲁吉亚", "ジョージア料理", "グルジア", "gruzia", "জর্জিয়ান", "chatschapuri", "khachapuri", "chinkali", "khinkali", "satsiwi", "satsivi", "lobio", "adschika", "adjika", "tkemali", "sulguni"] },
      { key: "hungarian", tags: ["ungarn", "ungarisch"], aliases: ["ungarn", "ungarisch", "ungarische", "hungary", "hungarian", "húngara", "húngaro", "húngaras", "hungría", "hongroise", "hongroises", "hongrie", "ungherese", "ungheresi", "ungheria", "hungria", "hongaars", "hongaarse", "hongarije", "węgierska", "węgierskie", "węgry", "maďarská", "maďarské", "maďarsko", "macar", "macaristan", "венгерская", "венгерские", "венгрия", "匈牙利", "ハンガリー", "hungaria", "হাঙ্গেরি", "হাঙ্গেরিয়ান", "pörkölt", "halászlé", "lángos"] },
      { key: "norwegian", tags: ["norwegen", "norwegisch"], aliases: ["norwegen", "norwegisch", "norwegische", "norway", "norwegian", "noruega", "noruego", "noruegas", "noruegos", "norvège", "norvege", "norvégienne", "norvegienne", "norvégiennes", "norvégien", "norvegia", "norvegese", "norvegesi", "norueguesa", "norueguesas", "norueguês", "noorwegen", "noors", "noorse", "norwegia", "norweska", "norweskie", "norsko", "norská", "norské", "norveç", "norvec", "норвегия", "норвежская", "норвежские", "挪威", "ノルウェー", "na uy", "নরওয়ে", "নরওয়েজীয়", "norge", "norsk", "fårikål", "farikal", "brunost", "krumkaker"] },
      { key: "senegalese", tags: ["senegal", "senegalesisch"], aliases: ["senegal", "senegalesisch", "senegalesische", "senegalese", "senegalesa", "senegalesas", "senegalés", "senegalês", "sénégal", "sénégalaise", "sénégalaises", "sénégalais", "senegalesi", "senegalees", "senegalska", "senegalskie", "senegalská", "senegalské", "senegal mutfağı", "сенегал", "сенегальская", "塞内加尔", "セネガル", "সেনেগাল", "সেনেগালি", "thieboudienne", "thiéboudienne", "yassa", "mafé"] },
      { key: "saudi-arabian", tags: ["saudi-arabien", "saudi-arabisch"], aliases: ["saudi-arabien", "saudi-arabisch", "saudi-arabische", "saudisch", "saudische", "saudi", "saudi arabia", "saudi arabian", "arabia saudí", "arabia saudita", "saudita", "sauditas", "arabie saoudite", "saoudien", "saoudienne", "saoudiennes", "saudite", "arábia saudita", "saoedi-arabië", "saoedi-arabisch", "saoedi-arabische", "saoedisch", "arabia saudyjska", "saudyjska", "saudyjskie", "saúdská arábie", "saúdskoarabská", "saúdská", "suudi arabistan", "suudi", "саудовская аравия", "саудовская", "саудовские", "沙特阿拉伯", "沙特", "サウジアラビア", "arab saudi", "ả rập xê út", "সৌদি আরব", "সৌদি", "hedschas", "hejaz", "nadschd", "najd", "asir", "kabsa", "luqaimat", "harees", "jareesh", "saleeg", "haneeth"] },
      { key: "ukrainian", tags: ["ukraine", "ukrainisch"], aliases: ["ukraine", "ukrainisch", "ukrainische", "ukrainian", "ucrania", "ucraniano", "ucraniana", "ucranianas", "ukrainien", "ukrainienne", "ukrainiennes", "ucraina", "ucraino", "ucraine", "ucrânia", "ucranianos", "oekraïne", "oekraïens", "oekraïense", "ukraina", "ukraińska", "ukraiński", "ukraińskie", "ukrajina", "ukrajinská", "ukrajinské", "ukrayna", "ukrayna mutfağı", "украина", "украинская", "украинские", "україна", "українська", "乌克兰", "ウクライナ", "ইউক্রেন", "ইউক্রেনীয়", "banosch", "holubzi", "krutschenyky", "kulisch", "paljanyzja", "pampuschky", "paska"] },
      { key: "greek", tags: ["griechenland", "griechisch", "greek"], aliases: ["griechenland", "greece", "greek", "hellas"] },
      { key: "japanese", tags: ["japan", "japanisch"], aliases: ["japan", "japanese"] },
      { key: "irish", tags: ["irland", "irisch"], aliases: ["irland", "ireland", "irish"] },
      { key: "kurdish", tags: ["kurdistan", "kurdisch", "kurdish", "berwar"], aliases: ["kurdistan", "kurdish"] },
      { key: "portuguese", tags: ["portugal", "portugiesisch"], aliases: ["portugal", "portuguese"] },
      { key: "mediterranean", tags: ["mediterran", "mediterranean"], aliases: ["mittelmeer", "mediterranean"] },
      { key: "asian", tags: ["asiatisch", "asian"], aliases: ["asien", "asia", "asian"] },
      { key: "mexican", tags: ["mexikanisch", "mexican"], aliases: ["mexiko", "mexico", "mexican"] },
    ],
  },
  {
    id: "region",
    mode: "any",
    options: [
      ...GERMAN_STATES.map(([key, name, tag]) => region("german", key, name, tag)),
      region("japanese", "kanto", "Kanto"),
      region("japanese", "kansai", "Kansai"),
      region("japanese", "kyushu", "Kyushu"),
      region("japanese", "chubu", "Chubu"),
      region("japanese", "hokkaido", "Hokkaido"),
      region("japanese", "tohoku", "Tohoku"),
      region("japanese", "chugoku", "Chugoku"),
      region("japanese", "shikoku", "Shikoku"),
      region("japanese", "okinawa", "Okinawa"),
      region("irish", "ulster", "Ulster"),
      region("irish", "munster", "Munster"),
      region("irish", "connacht", "Connacht"),
      region("irish", "dublin", "Dublin"),
      region("irish", "leinster", "Leinster"),
      region("portuguese", "lisboa", "Lisboa", "lissabon"),
      region("portuguese", "alentejo", "Alentejo"),
      region("portuguese", "acores", "Açores", "azoren"),
      region("portuguese", "madeira", "Madeira"),
      region("portuguese", "minho", "Minho"),
      region("portuguese", "algarve", "Algarve"),
      region("portuguese", "ribatejo-oeste", "Ribatejo e Oeste", "ribatejo und oeste"),
      region("portuguese", "tras-os-montes", "Trás-os-Montes", "trás-os-montes"),
      region("portuguese", "beiras", "Beiras"),
      region("portuguese", "porto-douro", "Porto e Douro", "porto und douro"),
      region("kurdish", "berwar", "Berwar"),
      localRegion("greek", "macedonia", "makedonien"),
      localRegion("greek", "crete", "kreta"),
      localRegion("greek", "peloponnese", "peloponnes"),
      localRegion("greek", "north-aegean", "nordägäis"),
      localRegion("greek", "cyclades", "kykladen"),
      localRegion("greek", "ionian-islands", "ionische inseln"),
      localRegion("greek", "epirus", "epirus"),
      localRegion("greek", "dodecanese", "dodekanes"),
      localRegion("greek", "thessaly", "thessalien"),
      localRegion("greek", "thrace", "thrakien"),
      localRegion("greek", "central-greece", "mittelgriechenland"),
      localRegion("greek", "attica", "attika"),
      localRegion("turkish", "marmara", "marmara"),
      localRegion("turkish", "turkish-aegean", "ägäis"),
      localRegion("turkish", "black-sea", "schwarzmeer"),
      localRegion("turkish", "central-anatolia", "zentralanatolien"),
      localRegion("turkish", "turkish-mediterranean", "mittelmeer"),
      localRegion("turkish", "southeastern-anatolia", "südostanatolien"),
      localRegion("turkish", "eastern-anatolia", "ostanatolien"),
      localRegion("spanish", "andalusia", "andalusien"),
      localRegion("spanish", "catalonia", "katalonien"),
      localRegion("spanish", "galicia", "galicien"),
      localRegion("spanish", "valencia", "valencia"),
      localRegion("spanish", "basque-country", "baskenland"),
      localRegion("spanish", "madrid", "madrid"),
      localRegion("spanish", "murcia", "murcia"),
      localRegion("spanish", "asturias", "asturien"),
      localRegion("spanish", "balearic-islands", "balearen"),
      localRegion("spanish", "castile-and-leon", "kastilien und león"),
      localRegion("spanish", "cantabria", "kantabrien"),
      localRegion("spanish", "canary-islands", "kanarische inseln"),
      localRegion("spanish", "aragon", "aragonien"),
      localRegion("spanish", "castilla-la-mancha", "kastilien-la mancha"),
      localRegion("spanish", "navarre", "navarra"),
      localRegion("spanish", "extremadura", "extremadura"),
      localRegion("spanish", "la-rioja", "la rioja"),
      localRegion("chinese", "guangdong", "guangdong"),
      localRegion("chinese", "shanghai-zhejiang", "shanghai und zhejiang"),
      localRegion("chinese", "sichuan-chongqing", "sichuan und chongqing"),
      localRegion("chinese", "northwest-china", "nordwesten"),
      localRegion("chinese", "hong-kong-macau", "hongkong und macau"),
      localRegion("chinese", "beijing", "peking"),
      localRegion("chinese", "jiangsu", "jiangsu"),
      localRegion("chinese", "dongbei", "dongbei"),
      localRegion("chinese", "shandong", "shandong"),
      localRegion("chinese", "henan-hubei", "henan und hubei"),
      localRegion("chinese", "hunan", "hunan"),
      localRegion("chinese", "yunnan-guizhou", "yunnan und guizhou"),
      localRegion("chinese", "shanxi", "shanxi"),
      localRegion("chinese", "fujian", "fujian"),
      localRegion("chinese", "guangxi-hainan", "guangxi und hainan"),
      localRegion("chinese", "anhui", "anhui"),
      localRegion("french", "paris", "paris und île-de-france"),
      localRegion("french", "provence", "provence und côte d'azur"),
      localRegion("french", "loire-valley", "loiretal"),
      localRegion("french", "brittany", "bretagne"),
      localRegion("french", "languedoc-roussillon", "languedoc-roussillon"),
      localRegion("french", "nord-picardy", "nord und picardie"),
      localRegion("french", "auvergne-limousin", "auvergne und limousin"),
      localRegion("french", "lyon-dauphine", "lyon und dauphiné"),
      localRegion("french", "poitou-charentes", "poitou-charentes"),
      localRegion("french", "southwest-france", "südwesten"),
      localRegion("french", "corsica", "korsika"),
      localRegion("french", "savoy", "savoyen"),
      localRegion("french", "burgundy", "burgund"),
      localRegion("french", "normandy", "normandie"),
      localRegion("french", "alsace", "elsass"),
      localRegion("french", "franche-comte", "franche-comté"),
      localRegion("french", "french-basque-country", "baskenland"),
      localRegion("french", "champagne", "champagne"),
      localRegion("french", "lorraine", "lothringen"),
      localRegion("italian", "campania", "kampanien"),
      localRegion("italian", "sicily", "sizilien"),
      localRegion("italian", "lazio", "latium"),
      localRegion("italian", "tuscany", "toskana"),
      localRegion("italian", "piedmont", "piemont"),
      localRegion("italian", "apulia", "apulien"),
      localRegion("italian", "veneto", "venetien"),
      localRegion("italian", "lombardy", "lombardei"),
      localRegion("italian", "sardinia", "sardinien"),
      localRegion("italian", "liguria", "ligurien"),
      localRegion("italian", "emilia-romagna", "emilia-romagna"),
      localRegion("italian", "calabria", "kalabrien"),
      localRegion("italian", "friuli-venezia-giulia", "friaul-julisch venetien"),
      localRegion("italian", "trentino-south-tyrol", "trentino-südtirol"),
      localRegion("italian", "umbria", "umbrien"),
      localRegion("italian", "marche", "marken"),
      localRegion("italian", "abruzzo", "abruzzen"),
      localRegion("italian", "basilicata", "basilikata"),
      localRegion("italian", "aosta-valley", "aostatal"),
      localRegion("italian", "molise", "molise"),
      localRegion("austrian", "vienna", "wien"),
      localRegion("austrian", "lower-austria", "niederösterreich"),
      localRegion("austrian", "styria", "steiermark"),
      localRegion("austrian", "burgenland", "burgenland"),
      localRegion("austrian", "tyrol", "tirol"),
      localRegion("austrian", "upper-austria", "oberösterreich"),
      localRegion("austrian", "salzburg", "salzburg"),
      localRegion("austrian", "carinthia", "kärnten"),
      localRegion("austrian", "vorarlberg", "vorarlberg"),
      localRegion("polish", "pomerania", "pommern und kaschubei"),
      localRegion("polish", "greater-poland", "großpolen"),
      localRegion("polish", "silesia", "schlesien"),
      localRegion("polish", "podlachia", "podlachien"),
      localRegion("polish", "lublin", "lublin"),
      localRegion("polish", "lesser-poland", "kleinpolen"),
      localRegion("polish", "kuyavia", "kujawien, thorn und lodz"),
      localRegion("polish", "podhale", "podhale und tatra"),
      localRegion("polish", "warmia-masuria", "ermland und masuren"),
      localRegion("polish", "masovia", "masowien"),
      localRegion("polish", "subcarpathia", "karpatenvorland"),
      localRegion("indian", "punjab", "punjab"),
      localRegion("indian", "tamil-nadu", "tamil nadu"),
      localRegion("indian", "delhi-uttar-pradesh", "delhi und uttar pradesh"),
      localRegion("indian", "maharashtra", "maharashtra"),
      localRegion("indian", "west-bengal", "westbengalen"),
      localRegion("indian", "kerala", "kerala"),
      localRegion("indian", "karnataka", "karnataka"),
      localRegion("indian", "andhra-telangana", "andhra pradesh und telangana"),
      localRegion("indian", "gujarat", "gujarat"),
      localRegion("indian", "rajasthan", "rajasthan"),
      localRegion("indian", "kashmir-himalaya", "kaschmir und himalaya"),
      localRegion("indian", "goa", "goa"),
      localRegion("indian", "northeast-india", "nordosten"),
      localRegion("indian", "bihar-jharkhand", "bihar und jharkhand"),
      localRegion("indian", "odisha", "odisha"),
      localRegion("american", "american-south", "südstaaten"),
      localRegion("american", "mid-atlantic", "mid-atlantic"),
      localRegion("american", "midwest", "mittlerer westen"),
      localRegion("american", "new-england", "neuengland"),
      localRegion("american", "louisiana", "louisiana"),
      localRegion("american", "texas", "texas"),
      localRegion("american", "american-southwest", "südwesten"),
      localRegion("american", "california", "kalifornien"),
      localRegion("american", "hawaii", "hawaii"),
      localRegion("american", "rocky-mountains", "rocky mountains"),
      localRegion("american", "great-plains", "great plains"),
      localRegion("american", "pacific-northwest", "pazifischer nordwesten"),
      localRegion("american", "alaska", "alaska"),
      localRegion("british", "scotland", "schottland"),
      localRegion("british", "north-west-england", "nordwestengland"),
      localRegion("british", "midlands", "midlands"),
      localRegion("british", "south-west-england", "südwestengland"),
      localRegion("british", "wales", "wales"),
      localRegion("british", "yorkshire", "yorkshire"),
      localRegion("british", "london", "london"),
      localRegion("british", "north-east-england", "nordostengland"),
      localRegion("british", "southern-england", "südengland"),
      localRegion("british", "east-anglia", "east anglia"),
      localRegion("mexican", "mexico-city-central", "ciudad de méxico und zentrum"),
      localRegion("mexican", "yucatan", "yucatán-halbinsel"),
      localRegion("mexican", "oaxaca", "oaxaca"),
      localRegion("mexican", "northern-mexico", "norden und baja california"),
      localRegion("mexican", "puebla-tlaxcala", "puebla und tlaxcala"),
      localRegion("mexican", "veracruz-gulf", "veracruz und golfküste"),
      localRegion("mexican", "jalisco-west", "jalisco und westen"),
      localRegion("mexican", "michoacan", "michoacán"),
      localRegion("mexican", "chiapas-tabasco", "chiapas und tabasco"),
      localRegion("mexican", "bajio", "bajío"),
      localRegion("mexican", "guerrero-pacific", "guerrero und pazifikküste"),
      localRegion("indonesian", "jakarta-west-java", "jakarta und westjava"),
      localRegion("indonesian", "central-java-yogyakarta", "zentraljava und yogyakarta"),
      localRegion("indonesian", "east-java-madura", "ostjava und madura"),
      localRegion("indonesian", "aceh-north-south-sumatra", "aceh und sumatra"),
      localRegion("indonesian", "west-sumatra", "westsumatra"),
      localRegion("indonesian", "sulawesi", "sulawesi"),
      localRegion("indonesian", "bali", "bali"),
      localRegion("indonesian", "kalimantan", "kalimantan"),
      localRegion("indonesian", "nusa-tenggara", "nusa tenggara"),
      localRegion("indonesian", "maluku-papua", "molukken und papua"),
      localRegion("filipino", "manila-southern-tagalog", "manila und südtagalog"),
      localRegion("filipino", "central-eastern-visayas", "zentrale und östliche visayas"),
      localRegion("filipino", "pampanga-central-luzon", "pampanga und zentralluzon"),
      localRegion("filipino", "mindanao-sulu", "mindanao und sulu"),
      localRegion("filipino", "ilocos-cordillera-cagayan", "ilocos und cordillera"),
      localRegion("filipino", "bicol", "bicol"),
      localRegion("filipino", "western-visayas", "westliche visayas"),
      localRegion("thai", "central-thailand-bangkok", "zentralthailand und bangkok"),
      localRegion("thai", "isan", "isan"),
      localRegion("thai", "northern-thailand", "nordthailand"),
      localRegion("thai", "southern-thailand", "südthailand"),
      localRegion("malaysian-singaporean", "malay", "malaiisch"),
      localRegion("malaysian-singaporean", "malaysian-chinese", "malaysia-singapur-chinesisch"),
      localRegion("malaysian-singaporean", "peranakan", "peranakan"),
      localRegion("malaysian-singaporean", "malaysian-borneo", "borneo"),
      localRegion("malaysian-singaporean", "malaysian-indian", "malaysia-singapur-indisch"),
      localRegion("malaysian-singaporean", "eurasian", "eurasisch"),
      localRegion("brazilian", "brazilian-northeast", "nordostbrasilien"),
      localRegion("brazilian", "bahia", "bahia"),
      localRegion("brazilian", "minas-gerais", "minas gerais"),
      localRegion("brazilian", "sao-paulo", "são paulo"),
      localRegion("brazilian", "rio-espirito-santo", "rio de janeiro und espírito santo"),
      localRegion("brazilian", "centro-oeste", "centro-oeste"),
      localRegion("brazilian", "southern-brazil", "südbrasilien"),
      localRegion("brazilian", "brazilian-amazon", "brasilianisches amazonien"),
      localRegion("vietnamese", "saigon-southeast", "saigon und südosten"),
      localRegion("vietnamese", "hanoi-north", "hanoi und norden"),
      localRegion("vietnamese", "hue", "huế"),
      localRegion("vietnamese", "mekong-delta", "mekong-delta"),
      localRegion("vietnamese", "vietnam-central-coast", "vietnamesische zentralküste"),
      localRegion("vietnamese", "vietnam-central-highlands", "vietnamesisches hochland"),
      localRegion("vietnamese", "vietnam-northern-mountains", "nordvietnamesisches bergland"),
      localRegion("caribbean", "jamaica", "jamaika"),
      localRegion("caribbean", "cuba", "kuba"),
      localRegion("caribbean", "trinidad-and-tobago", "trinidad und tobago"),
      localRegion("caribbean", "puerto-rico", "puerto rico"),
      localRegion("caribbean", "haiti", "haiti"),
      localRegion("caribbean", "dominican-republic", "dominikanische republik"),
      localRegion("caribbean", "barbados", "barbados"),
      localRegion("new-zealand", "auckland", "auckland"),
      localRegion("new-zealand", "nelson-marlborough", "nelson und marlborough"),
      localRegion("new-zealand", "northland", "northland"),
      localRegion("new-zealand", "southland", "southland"),
      localRegion("new-zealand", "canterbury", "neuseeländisches canterbury"),
      localRegion("new-zealand", "gisborne-hawkes-bay", "gisborne und hawke's bay"),
      localRegion("new-zealand", "otago", "otago"),
      localRegion("new-zealand", "waikato-bay-of-plenty", "waikato und bay of plenty"),
      localRegion("new-zealand", "wellington-lower-north-island", "wellington und untere nordinsel"),
      localRegion("new-zealand", "new-zealand-west-coast", "neuseeländische west coast"),
      localRegion("peruvian", "lima-central-coast", "lima und zentrale küste"),
      localRegion("peruvian", "peruvian-andes", "peruanische anden"),
      localRegion("peruvian", "peruvian-north-coast", "peruanische nordküste"),
      localRegion("peruvian", "arequipa-south", "arequipa und süden"),
      localRegion("peruvian", "peruvian-amazon", "peruanisches amazonien"),
      localRegion("argentinian", "buenos-aires", "buenos aires und río de la plata"),
      localRegion("argentinian", "argentine-northwest", "noroeste"),
      localRegion("argentinian", "pampa", "pampa"),
      localRegion("argentinian", "cordoba", "córdoba"),
      localRegion("argentinian", "cuyo", "cuyo"),
      localRegion("argentinian", "argentine-northeast", "noreste und litoral"),
      localRegion("argentinian", "patagonia", "patagonia"),
      localRegion("russian", "moscow-central", "moskau und zentralrussland"),
      localRegion("russian", "russian-northwest", "nordwesten mit sankt petersburg"),
      localRegion("russian", "russian-north", "russischer norden"),
      localRegion("russian", "volga", "wolga-region mit tatarstan und baschkortostan"),
      localRegion("russian", "ural", "ural"),
      localRegion("russian", "siberia", "sibirien"),
      localRegion("russian", "russian-far-east", "ferner osten"),
      localRegion("russian", "southern-russia", "südrussland und don-gebiet"),
      localRegion("russian", "north-caucasus", "nordkaukasus"),
      localRegion("korean", "seoul", "seoul"),
      localRegion("korean", "gyeonggi", "gyeonggi"),
      localRegion("korean", "gangwon", "gangwon"),
      localRegion("korean", "chungcheong", "chungcheong"),
      localRegion("korean", "jeolla", "jeolla"),
      localRegion("korean", "gyeongsang", "gyeongsang"),
      localRegion("korean", "jeju", "jeju"),
      localRegion("korean", "hwanghae", "hwanghae"),
      localRegion("korean", "pyeongan", "pyeongan"),
      localRegion("korean", "hamgyeong", "hamgyeong"),
      localRegion("swedish", "skane", "skåne"),
      localRegion("swedish", "smaland-oland", "småland und öland"),
      localRegion("swedish", "swedish-west-coast", "westküste und göteborg"),
      localRegion("swedish", "stockholm-malardalen", "stockholm und mälardalen"),
      localRegion("swedish", "gotland", "gotland"),
      localRegion("swedish", "varmland-dalarna", "värmland und dalarna"),
      localRegion("swedish", "norrland", "norrland"),
      localRegion("persian", "tehran-central-iran", "teheran und zentraliran"),
      localRegion("persian", "gilan-mazandaran", "gilan und masandaran"),
      localRegion("persian", "tabriz-northwest-iran", "täbris und der nordwesten"),
      localRegion("persian", "isfahan", "isfahan"),
      localRegion("persian", "yazd-kerman", "yazd und kerman"),
      localRegion("persian", "shiraz-fars", "schiras und fars"),
      localRegion("persian", "khuzestan-south-coast", "chuzestan und südküste"),
      localRegion("persian", "mashhad-khorasan", "maschhad und chorasan"),
      localRegion("moroccan", "fes-meknes", "fès und meknès"),
      localRegion("moroccan", "marrakech-haouz", "marrakesch und haouz"),
      localRegion("moroccan", "moroccan-atlantic-coast", "marokkanische atlantikküste"),
      localRegion("moroccan", "tangier-tetouan-rif", "tanger, tétouan und rif"),
      localRegion("moroccan", "souss-anti-atlas", "souss und anti-atlas"),
      localRegion("moroccan", "middle-high-atlas", "mittlerer und hoher atlas"),
      localRegion("moroccan", "moroccan-oases", "marokkanische oasen"),
      localRegion("colombian", "bogota-boyaca-santander", "bogotá, boyacá und santander"),
      localRegion("colombian", "colombian-caribbean-coast", "kolumbianische karibikküste"),
      localRegion("colombian", "valle-cauca-pacific", "valle del cauca, cauca und pazifik"),
      localRegion("colombian", "antioquia-coffee-region", "antioquia und kaffeeregion"),
      localRegion("colombian", "tolima-huila", "tolima und huila"),
      localRegion("venezuelan", "caracas-central-venezuela", "caracas und zentrum"),
      localRegion("venezuelan", "zulia-western-venezuela", "zulia und westen"),
      localRegion("venezuelan", "venezuelan-andes", "venezolanische anden"),
      localRegion("venezuelan", "oriente-margarita", "oriente und margarita"),
      localRegion("nigerian", "southwest-nigeria-lagos", "südwesten und lagos"),
      localRegion("nigerian", "northern-nigeria-middle-belt", "norden und middle belt"),
      localRegion("nigerian", "niger-delta-south-south", "süd-süd und nigerdelta"),
      localRegion("nigerian", "southeast-nigeria", "südostnigeria"),
      localRegion("finnish", "savo", "savo"),
      localRegion("finnish", "western-finland", "westfinnland"),
      localRegion("finnish", "finnish-karelia", "finnisches karelien"),
      localRegion("finnish", "finnish-lapland", "finnisches lappland"),
      localRegion("south-african", "western-cape", "westkap"),
      localRegion("south-african", "kwazulu-natal", "kwazulu-natal"),
      localRegion("south-african", "eastern-cape", "ostkap"),
      localRegion("ethiopian", "addis-ababa-central-highlands", "addis abeba und zentralhochland"),
      localRegion("ethiopian", "gurage-southern-ethiopia", "gurage und süden"),
      localRegion("tunisian", "tunis-cap-bon", "tunis und cap bon"),
      localRegion("tunisian", "sfax-kerkennah", "sfax und kerkennah"),
      localRegion("tunisian", "tunisian-sahel", "tunesischer sahel"),
      localRegion("tunisian", "djerba-southern-tunisia", "djerba und süden"),
      localRegion("egyptian", "cairo-nile-delta", "kairo und nildelta"),
      localRegion("egyptian", "alexandria-mediterranean-coast", "alexandria und mittelmeerküste"),
      localRegion("egyptian", "upper-egypt-nubia", "oberägypten und nubien"),
      localRegion("algerian", "algiers-mitidja", "algier und mitidja"),
      localRegion("algerian", "constantine-eastern-algeria", "constantine und der osten"),
      localRegion("algerian", "kabylia", "kabylei"),
      localRegion("algerian", "high-plateaus-aures", "hochebenen und aurès"),
      localRegion("algerian", "oran-tlemcen", "oran, tlemcen und der westen"),
      localRegion("levantine", "lebanon", "libanon"),
      localRegion("levantine", "syria", "syrien"),
      localRegion("levantine", "palestinian-cuisine", "palästinensische küche"),
      localRegion("levantine", "jordan", "jordanien"),
      localRegion("australian", "queensland", "queensland"),
      localRegion("australian", "new-south-wales-sydney", "new south wales und sydney"),
      localRegion("canadian", "quebec", "québec"),
      localRegion("canadian", "atlantic-canada-acadia", "atlantikprovinzen und akadien"),
      localRegion("canadian", "newfoundland-labrador", "neufundland und labrador"),
      localRegion("canadian", "canadian-prairies", "prärieprovinzen"),
      localRegion("canadian", "ontario", "ontario"),
      localRegion("pakistani", "pakistani-punjab", "pakistanischer punjab"),
      localRegion("pakistani", "sindh-karachi", "sindh und karatschi"),
      localRegion("pakistani", "khyber-pakhtunkhwa", "khyber pakhtunkhwa"),
      localRegion("pakistani", "gilgit-hunza", "pakistanisches hochgebirge"),
      localRegion("georgian", "mingrelia", "megrelien"),
      localRegion("georgian", "tbilisi-kartli", "tbilissi und kartlien"),
      localRegion("georgian", "kakheti", "kachetien"),
      localRegion("hungarian", "budapest", "budapest"),
      localRegion("hungarian", "great-hungarian-plain", "große tiefebene"),
      localRegion("norwegian", "vestlandet-bergen", "vestlandet und bergen"),
      localRegion("senegalese", "dakar-cap-vert", "dakar und cap-vert"),
      localRegion("senegalese", "sine-saloum-petite-cote", "sine-saloum und petite côte"),
      localRegion("saudi-arabian", "najd-northern-saudi-arabia", "nadschd und norden"),
      localRegion("saudi-arabian", "hejaz", "hedschas"),
      localRegion("saudi-arabian", "asir-southwest-saudi-arabia", "asir und südwesten"),
    ],
  },
  {
    id: "course",
    mode: "any",
    options: [
      { key: "main", tags: ["hauptgericht", "main course", "main dish"] },
      { key: "side", tags: ["beilage", "side dish"] },
      { key: "starter", tags: ["vorspeise", "starter", "appetizer"] },
      { key: "soup", tags: ["suppe", "kalte-suppe", "soup"] },
      { key: "salad", tags: ["salat", "salad"] },
      { key: "breakfast", tags: ["frühstück", "fruehstueck", "breakfast"] },
      { key: "dessert", tags: ["dessert", "nachtisch"] },
      { key: "cake", tags: ["kuchen", "cake"] },
      { key: "pastry", tags: ["gebäck", "gebaeck", "pastry"] },
      { key: "snack", tags: ["snack", "snacks", "fingerfood", "street-food"] },
      { key: "drink", tags: ["getränk", "drink"] },
      { key: "basic", tags: ["grundrezept"] },
    ],
  },
  {
    id: "dish",
    mode: "any",
    options: [
      { key: "casserole", tags: ["auflauf", "ofengericht", "casserole"] },
      { key: "pasta", tags: ["pasta", "nudeln"] },
      { key: "stew", tags: ["eintopf", "schmorgericht", "stew"] },
      { key: "pan", tags: ["pfanne", "pfannengericht"] },
      { key: "bowl", tags: ["bowl"] },
      { key: "curry", tags: ["curry"] },
      { key: "dip", tags: ["dip"] },
      { key: "wrap", tags: ["wrap"] },
    ],
  },
  {
    id: "diet",
    mode: "all",
    options: [
      // Vegane Rezepte sind immer auch vegetarisch.
      { key: "vegetarian", tags: ["vegetarisch", "vegetarian", "vegan"], aliases: ["veggie", "fleischlos"] },
      { key: "vegan", tags: ["vegan"] },
      { key: "lactosefree", tags: ["laktosefrei", "lactose free", "dairy free"], aliases: ["milchfrei", "dairy free"] },
      { key: "highprotein", tags: ["proteinreich", "high protein"], aliases: ["eiweißreich", "high protein", "protein"] },
      { key: "glutenfree", tags: ["glutenfrei", "gluten free"] },
      { key: "lowcarb", tags: ["low carb", "low-carb"], aliases: ["low carb", "kohlenhydratarm"] },
    ],
  },
  {
    id: "occasion",
    mode: "all",
    options: [
      { key: "budget", tags: ["günstig", "budget"], aliases: ["billig", "preiswert", "cheap"] },
      { key: "quick", tags: ["schnell", "quick"], aliases: ["fix", "fast"] },
      { key: "festive", tags: ["festlich", "festive"], aliases: ["feier", "weihnachten", "party"] },
      { key: "easy", tags: ["einfach", "easy"], aliases: ["leicht", "anfänger", "simple"] },
      { key: "mealprep", tags: ["meal-prep", "meal prep"], aliases: ["vorkochen", "meal prep"] },
    ],
  },
  {
    id: "method",
    mode: "any",
    options: [
      { key: "airfryer", tags: ["heissluftfritteuse", "airfryer", "air fryer"], aliases: ["airfryer", "air fryer", "heißluftfritteuse", "heissluftfritteuse"] },
      { key: "grill", tags: ["grillen", "grill"], aliases: ["bbq", "barbecue"] },
      { key: "onepot", tags: ["one-pot", "one pot"], aliases: ["one pot", "ein topf"] },
    ],
  },
];

export const GROUP_IDS = FACET_GROUPS.map((g) => g.id);
export const GROUP_BY_ID = Object.fromEntries(FACET_GROUPS.map((g) => [g.id, g])) as Record<GroupId, FacetGroup>;

/**
  Regions-Schlagworte, die in mehreren Küchen vorkommen ("baskenland" in Spanien
  und in Frankreich). Sie lassen sich nur zusammen mit der Küche zuordnen.
*/
const SHARED_REGION_TAGS: Map<string, { key: string; parent: string }[]> = (() => {
  const byTag = new Map<string, { key: string; parent: string }[]>();
  for (const option of FACET_GROUPS.find((g) => g.id === "region")!.options) {
    if (!option.parent) continue;
    for (const tag of option.tags) byTag.set(tag, [...(byTag.get(tag) ?? []), { key: option.key, parent: option.parent }]);
  }
  return new Map([...byTag].filter(([, list]) => new Set(list.map((o) => o.parent)).size > 1));
})();

/** Schlagwort → Liste von "gruppe:schlüssel". Geteilte Regions-Schlagworte fehlen hier, siehe keysForTags. */
export const TAG_TO_KEYS: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const group of FACET_GROUPS) {
    for (const option of group.options) {
      const id = `${group.id}:${option.key}`;
      for (const tag of option.tags) {
        if (group.id === "region" && SHARED_REGION_TAGS.has(tag)) continue;
        map.set(tag, [...(map.get(tag) ?? []), id]);
        // Eine Region gehört immer auch zu ihrer Küche.
        if (option.parent) map.set(tag, [...(map.get(tag) ?? []), `cuisine:${option.parent}`]);
      }
    }
  }
  return map;
})();

/** Alle "gruppe:schlüssel" zu den Schlagworten eines Rezepts (klein geschrieben). */
export function keysForTags(tags: readonly string[]): Set<string> {
  const keys = new Set<string>();
  for (const tag of tags) for (const key of TAG_TO_KEYS.get(tag) ?? []) keys.add(key);
  // Geteilte Regionen erst zuordnen, wenn die Küche aus den übrigen Schlagworten feststeht.
  for (const tag of tags) {
    for (const option of SHARED_REGION_TAGS.get(tag) ?? []) {
      if (keys.has(`cuisine:${option.parent}`)) keys.add(`region:${option.key}`);
    }
  }
  return keys;
}

/** Zahlenfilter: feste Stufen, je eine wählbar. */
export const RANGE_STEPS = {
  time: [15, 30, 45, 60],
  kcal: [300, 500, 700],
  protein: [20, 30, 40],
  carbs: [20, 40, 60],
} as const;
export type RangeId = keyof typeof RANGE_STEPS;
export const RANGE_IDS = Object.keys(RANGE_STEPS) as RangeId[];

export const SORT_IDS = ["mix", "new", "fast", "kcal", "protein"] as const;
export type SortId = (typeof SORT_IDS)[number];

export const PAGE_SIZE = 24;

/** Zutatenfilter: höchstens so viele Begriffe je Richtung. */
export const INGREDIENT_MAX = 5;

export interface BrowseState {
  q: string;
  sel: Record<GroupId, string[]>;
  /** Zutaten, die im Rezept vorkommen müssen bzw. nicht vorkommen dürfen (frei eingegeben). */
  with: string[];
  without: string[];
  range: Record<RangeId, number | null>;
  sort: SortId;
  page: number;
}

export function emptyState(): BrowseState {
  return {
    q: "",
    sel: { cuisine: [], region: [], course: [], dish: [], diet: [], occasion: [], method: [] },
    with: [],
    without: [],
    range: { time: null, kcal: null, protein: null, carbs: null },
    sort: "mix",
    page: 1,
  };
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Säubert einen frei eingegebenen Zutatenbegriff; leer, wenn nichts Brauchbares bleibt. Die Schreibweise bleibt ("Lachs"). */
export function cleanIngredient(text: string): string {
  return text.replace(/[,;?&=#%<>"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 30);
}

/** Gleicher Begriff ohne Rücksicht auf Groß- und Kleinschreibung. */
export function sameIngredient(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Mindestlänge einer Eingabe: zwei Buchstaben, in Schriften ohne Wortzwischenraum (z. B. 卵) genügt ein Zeichen. */
export function longEnough(text: string): boolean {
  return text.length >= 2 || /[^\u0000-\u024f]/.test(text);
}

function ingredientList(raw: string): string[] {
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const term = cleanIngredient(part);
    if (longEnough(term) && !out.some((t) => sameIngredient(t, term))) out.push(term);
  }
  return out.slice(0, INGREDIENT_MAX);
}

/** Liest den Zustand aus den URL-Parametern; Unbekanntes fällt still weg. */
export function parseState(params: RawParams): BrowseState {
  const state = emptyState();
  state.q = first(params.q).trim().slice(0, 80);
  for (const group of FACET_GROUPS) {
    const wanted = new Set(first(params[group.id]).split(",").filter(Boolean));
    state.sel[group.id] = group.options.filter((o) => wanted.has(o.key)).map((o) => o.key);
  }
  state.with = ingredientList(first(params.with));
  state.without = ingredientList(first(params.without)).filter((term) => !state.with.some((t) => sameIngredient(t, term)));
  for (const id of RANGE_IDS) {
    const n = Number(first(params[id]));
    state.range[id] = (RANGE_STEPS[id] as readonly number[]).includes(n) ? n : null;
  }
  const sort = first(params.sort) as SortId;
  state.sort = SORT_IDS.includes(sort) ? sort : "mix";
  const page = Math.floor(Number(first(params.page)));
  state.page = page > 1 && page < 1000 ? page : 1;
  return state;
}

/** Schreibt den Zustand als Query-String, ohne Standardwerte, in fester Reihenfolge. */
export function stateToQuery(state: BrowseState): string {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  for (const id of GROUP_IDS) if (state.sel[id].length) p.set(id, state.sel[id].join(","));
  if (state.with.length) p.set("with", state.with.join(","));
  if (state.without.length) p.set("without", state.without.join(","));
  for (const id of RANGE_IDS) if (state.range[id] !== null) p.set(id, String(state.range[id]));
  if (state.sort !== "mix") p.set("sort", state.sort);
  if (state.page > 1) p.set("page", String(state.page));
  const s = p.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

export function countActive(state: BrowseState): number {
  return (
    GROUP_IDS.reduce((n, id) => n + state.sel[id].length, 0) +
    RANGE_IDS.filter((id) => state.range[id] !== null).length +
    state.with.length +
    state.without.length
  );
}

export function isFiltered(state: BrowseState): boolean {
  return Boolean(state.q) || countActive(state) > 0;
}

/** Schaltet eine Option um. Fällt eine Küche weg, fallen ihre Regionen mit. */
export function toggleOption(state: BrowseState, group: GroupId, key: string): BrowseState {
  const has = state.sel[group].includes(key);
  const sel = { ...state.sel, [group]: has ? state.sel[group].filter((k) => k !== key) : [...state.sel[group], key] };
  if (group === "cuisine" && has) {
    const regions = new Map(GROUP_BY_ID.region.options.map((o) => [o.key, o.parent]));
    sel.region = sel.region.filter((k) => regions.get(k) !== key);
  }
  return { ...state, sel, page: 1 };
}

/** Fügt einen Zutatenbegriff hinzu oder nimmt ihn heraus. Ein Begriff steht nie in beiden Listen. */
export function toggleIngredient(state: BrowseState, list: "with" | "without", raw: string): BrowseState {
  const term = cleanIngredient(raw);
  if (!longEnough(term)) return state;
  const other = list === "with" ? "without" : "with";
  const has = state[list].some((t) => sameIngredient(t, term));
  const next = has ? state[list].filter((t) => !sameIngredient(t, term)) : [...state[list], term].slice(-INGREDIENT_MAX);
  return { ...state, [list]: next, [other]: state[other].filter((t) => !sameIngredient(t, term)), page: 1 } as BrowseState;
}

export function setRange(state: BrowseState, id: RangeId, value: number | null): BrowseState {
  return { ...state, range: { ...state.range, [id]: state.range[id] === value ? null : value }, page: 1 };
}

/** Vereinheitlicht Text für Suche und Vergleich: klein, ohne Akzente, ß als ss. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

/*
  Prüft, ob ein Begriff in den Zutaten eines Rezepts steht. `names` sind die
  vereinheitlichten Zutatennamen, `words` deren einzelne Wörter.
  Lange Begriffe treffen auch im Wortinneren ("lachs" in "räucherlachs"),
  kurze nur als ganzes Wort mit Endung ("ei" trifft "ei" und "eier", aber nicht
  "reis"). Schriften ohne Wortzwischenraum werden immer im Ganzen durchsucht.
*/
export function ingredientMatches(term: string, names: readonly string[], words: ReadonlySet<string>): boolean {
  const t = normalize(term);
  if (!t) return false;
  if (t.length >= 4 || t.includes(" ") || /[^\u0000-\u024f]/.test(t)) return names.some((name) => name.includes(t));
  if (words.has(t)) return true;
  for (const word of words) if (word.startsWith(t) && word.length <= t.length + 2) return true;
  return false;
}

export interface BrowseItem {
  id: string;
  title: string;
  image: string | null;
  imagePosition: string;
  source: "Culinse" | "Community";
  minutes: number | null;
  servings: number | null;
  nameLang: string | null;
  course: string | null;
  diet: "vegan" | "vegetarian" | null;
  /** Akzentfarbe aus dem Foto (lib/dishColor.ts); setzt die Seite, nicht das Verzeichnis. */
  accent?: string | null;
}

export interface BrowseResult {
  total: number;
  page: number;
  pages: number;
  items: BrowseItem[];
  /** Trefferzahl je Option, Schlüssel "gruppe:option" bzw. "time:30". */
  counts: Record<string, number>;
}

/* ─── Themenseiten: eine feste Adresse je Filteroption (/recipes/<slug>) ────── */

const SLUGS: Record<string, string> = {
  "course:main": "main-dishes",
  "course:side": "side-dishes",
  "course:starter": "starters",
  "course:soup": "soups",
  "course:salad": "salads",
  "course:dessert": "desserts",
  "course:cake": "cakes",
  "course:pastry": "baking",
  "course:snack": "snacks",
  "course:drink": "drinks",
  "course:basic": "basics",
  "dish:casserole": "casseroles",
  "dish:stew": "stews",
  "dish:pan": "pan-dishes",
  "dish:bowl": "bowls",
  "dish:curry": "curries",
  "dish:dip": "dips",
  "dish:wrap": "wraps",
  "diet:lactosefree": "lactose-free",
  "diet:highprotein": "high-protein",
  "diet:glutenfree": "gluten-free",
  "diet:lowcarb": "low-carb",
  "occasion:mealprep": "meal-prep",
  "method:airfryer": "air-fryer",
  "method:grill": "grilling",
  "method:onepot": "one-pot",
};

export interface Landing {
  group: GroupId;
  key: string;
  slug: string;
  /** Nur Regionen: Küche und Eigenname. */
  parent?: string;
  name?: string;
}

export const LANDINGS: Landing[] = FACET_GROUPS.flatMap((group) =>
  group.options.map((o) => ({ group: group.id, key: o.key, slug: SLUGS[`${group.id}:${o.key}`] ?? o.key, parent: o.parent, name: o.name })),
);
export const LANDING_BY_SLUG = new Map(LANDINGS.map((l) => [l.slug, l]));
const LANDING_BY_ID = new Map(LANDINGS.map((l) => [`${l.group}:${l.key}`, l]));

/** Ab so vielen Rezepten gilt eine Themenseite als eigenständig (Index, Sitemap, Links). */
export const LANDING_MIN = 12;

/** Zustand einer Themenseite. Eine Region bringt ihre Küche mit, damit die Leiste beide zeigt. */
export function landingState(landing: Landing): BrowseState {
  const state = emptyState();
  state.sel[landing.group] = [landing.key];
  if (landing.parent) state.sel.cuisine = [landing.parent];
  return state;
}

/** Die Themenseite, die genau diesem Zustand entspricht, sonst null. */
export function landingOf(state: BrowseState): Landing | null {
  if (state.q || state.with.length || state.without.length || RANGE_IDS.some((id) => state.range[id] !== null)) return null;
  const picked = GROUP_IDS.flatMap((id) => state.sel[id].map((key) => LANDING_BY_ID.get(`${id}:${key}`)!));
  if (picked.length === 1) return picked[0];
  if (picked.length === 2) {
    const region = picked.find((l) => l.group === "region");
    const cuisine = picked.find((l) => l.group === "cuisine");
    if (region && cuisine && region.parent === cuisine.key) return region;
  }
  return null;
}
