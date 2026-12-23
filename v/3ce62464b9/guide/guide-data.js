// The guide's figures: the years its timelines show and where each globe looks. Every dated row names its source in
// app/data/bundle.json ("feature/state", several when a row spans more than one state), and tests/guide.test.mjs checks
// the years against it. Years are fractional (1922.99 = 30 December 1922), as the app's own timelines are.
// "a&b": the years both states share (Sudan between independence and the split). A row without `src` is a picture of its own (e.g. the Russian Empire), not a clue the app asks about.

export const FIRST = 1886, LAST = 2027;

/** The method, step 1: Germany's four periods, one card each (guide/index.html "pc1"), with the globe each card draws.
 *  The war era (1920–1949) is drawn in 1930, with the gap to East Prussia; its card's words name the war years and the
 *  post-war shape. Label sizes s are for a 264 px globe. */
export const GERMANY_CAM = { rot: [14.5, 52], zoom: 4.1 };
export const GERMANY = [
  { name: 'German Empire', segs: [[FIRST, 1920.03]], y: 1910, hl: [255], src: 'germany-borders/empire',
    labels: [{ t: 'GERMAN EMPIRE', at: [11.4, 51.4], s: 10 }, { t: 'RUSSIA', at: [24.5, 53.8], s: 9.5 }] },
  { name: 'The war era', segs: [[1920.03, 1949.77]], y: 1930, hl: [255], src: 'germany-borders/weimar germany-borders/greater germany-borders/occupied',
    labels: [{ t: 'GERMANY', at: [9.8, 51], s: 11 }, { t: 'POLAND', at: [20.6, 52.3], s: 9.5 }, { t: 'E. PRUSSIA', at: [21.2, 54.6], s: 8.5 }],
    // the card plays its three pictures in turn, one per sentence (guide.js "the war era's film"); when: the year on its tag.
    // ghost: the Germany before the war, dashed, so what was lost shows
    film: [
      { when: 1920, y: 1930, hl: [255], src: 'germany-borders/weimar', labels: [{ t: 'GERMANY', at: [9.4, 50.8], s: 9.5 }, { t: 'POLAND', at: [21.3, 51.7], s: 9 }, { t: 'E. PRUSSIA', at: [24.6, 56.1], s: 8.5 }] },
      { when: 1938, y: 1938, merge: [255, 305], src: 'germany-borders/greater', labels: [{ t: 'GERMANY', at: [9.4, 50.8], s: 9.5 }, { t: 'AUSTRIA', at: [14.2, 47.4], s: 9.5 }, { t: 'POLAND', at: [21.3, 51.7], s: 9 }] },
      { when: 1945, y: 1947, merge: [260, 265], ghost: [[255, 305], 1938], src: 'germany-borders/occupied', labels: [{ t: 'GERMANY', at: [9.4, 50.8], s: 9.5 }, { t: 'POLAND', at: [20.2, 52], s: 9 }, { t: 'U.S.S.R.', at: [28, 54], s: 10 }] },
    ] },
  { name: 'Two Germanies', segs: [[1949.77, 1990.75]], y: 1970, hl: [260, 265], src: 'germany-borders/divided',
    labels: [{ t: 'WEST', at: [8.2, 50.2] }, { t: 'EAST', at: [12.9, 52.5] }] },
  { name: 'Reunified Germany', segs: [[1990.75, LAST]], y: 2000, hl: [260], src: 'germany-borders/reunified',
    labels: [{ t: 'GERMANY', at: [9.8, 51], s: 11 }, { t: 'POLAND', at: [20.6, 52.3], s: 9.5 }] },
];

/** you / if: step 2's intro, "On your globe, Germany …" once the reader has chosen, "If your globe …" before. */
/** The method, step 2: one question per period (the question card follows the reader's Germany). kick: the card's
 *  kicker, ask: the question, where: where to turn the globe, why: what changed there and what to look for (shown
 *  together as one paragraph), opts: the two answer buttons in the
 *  order shown (a: the answer they mean, label, sub: an optional small line under it). a[k].when: the line under its globe.
 *  segs: the years each answer means. labels[].sat: where a name sits on the small globes (phones), if not at `at`. */
export const ERAS = [
  { name: 'German Empire', short: 'Empire', you: 'is still the German Empire', if: 'still shows the German Empire', segs: [[FIRST, 1920.03]], src: 'germany-borders/empire',
    q: 'Are Sweden and Norway one country?', cam: { rot: [14, 62.5], zoom: 3.6 },
    kick: 'German Empire (1886 – 1920)', ask: 'Are Sweden and Norway one country?',
    where: 'Move your eyes slightly north of Germany.',
    why: 'Until 1905 Sweden and Norway shared one king, Oscar II, and many globes painted the entire peninsula in one colour, sometimes with a faint line between the two states. After 1905 Norway has its own colour and a full border.',
    opts: [{ a: 0, label: 'One country', sub: 'possibly a faint border' }, { a: 1, label: 'Separate countries', sub: 'a full border' }],
    a: [{ name: 'One country', segs: [[FIRST, 1905.82]], src: 'sweden-norway-union/union', when: 'Before 1905', y: 1895, hl: [380], labels: [{ t: 'SWEDEN\nAND NORWAY', at: [15, 62.6] }] },
        { name: 'Two countries', segs: [[1905.82, LAST]], src: 'sweden-norway-union/separate', when: 'After 1905', y: 1910, hl: [380, 385], labels: [{ t: 'NORWAY', at: [9.5, 64.6] }, { t: 'SWEDEN', at: [16.2, 60.6] }] }] },
  { name: 'The war era', short: 'War era', you: 'looks the way it did in the war era', if: 'shows the Germany of the war era', segs: [[1920.03, 1949.77]], src: 'germany-borders/weimar germany-borders/greater germany-borders/occupied',
    q: 'Does it say Persia or Iran?', cam: { rot: [54, 32], zoom: 2.9 },
    kick: 'The war era (1920 – 1949)', ask: 'Is the country called Iran or Persia?',
    where: 'Turn your globe to the Middle East, past Turkey, to the country between Iraq and Afghanistan.',
    why: 'In 1935 Persia asked the world to call it Iran, and globe makers followed in the years after.',
    opts: [{ a: 1, label: 'Iran' }, { a: 0, label: 'Persia' }],
    a: [{ name: 'Persia', segs: [[FIRST, 1935.22]], src: 'iran-name/persia', when: 'Before 1935', y: 1925, hl: [630], labels: [{ t: 'PERSIA', at: [54, 32.5] }] },
        { name: 'Iran', segs: [[1935.22, LAST]], src: 'iran-name/iran', when: 'After 1935', y: 1960, hl: [630], labels: [{ t: 'IRAN', at: [54, 32.5] }] }] },
  { name: 'Two Germanies', short: 'Divided', you: 'is split into West and East', if: 'shows two Germanies', segs: [[1949.77, 1990.75]], src: 'germany-borders/divided',
    q: 'Is Pakistan in two parts, on both sides of India?', cam: { rot: [80, 24], zoom: 2.2 },
    kick: 'Two Germanies (1949 – 1990)', ask: 'Does it say East Pakistan or Bangladesh?',
    where: 'Turn your globe to South Asia and look on both sides of India.',
    why: 'Until 1971 Pakistan had a second, eastern part, around the Ganges river. In 1971, the eastern part became a country of its own: Bangladesh.',
    opts: [{ a: 0, label: 'East Pakistan' }, { a: 1, label: 'Bangladesh' }],
    a: [{ name: 'Two parts', segs: [[1947.62, 1971.96]], src: 'pakistan-bangladesh/two-wings', when: 'Before 1971', y: 1965, hl: [770], labels: [{ t: 'EAST\nPAKISTAN', at: [89, 18.5], sat: [89.6, 15.6] }] },
        { name: 'Bangladesh', segs: [[1971.96, LAST]], src: 'pakistan-bangladesh/bangladesh', when: 'After 1971', y: 1980, hl: [770, 771], labels: [{ t: 'BANGLA-\nDESH', at: [89, 18.5], sat: [89.6, 15.6] }] }] },
  { name: 'Reunified Germany', short: 'Reunified', you: 'is one country again', if: 'shows a reunified Germany', segs: [[1990.75, LAST]], src: 'germany-borders/reunified',
    q: 'One Sudan or two?', cam: { rot: [30, 10], zoom: 2.7 },
    kick: 'Reunified Germany (since 1990)', ask: 'Are Sudan and South Sudan separate countries?',
    where: 'Turn your globe south of Germany, to the country between Egypt and Ethiopia.',
    why: 'In 2011 the south, the land around the White Nile, broke away as South Sudan: the world\u2019s newest country.',
    opts: [{ a: 0, label: 'One country' }, { a: 1, label: 'Separate countries' }],
    a: [{ name: 'One Sudan', segs: [[1956, 2011.52]], src: 'anglo-egyptian-sudan/independent&south-sudan/one', when: 'Before 2011', y: 2005, hl: [625], labels: [{ t: 'SUDAN', at: [30, 13] }] },
        { name: 'Two Sudans', segs: [[2011.52, LAST]], src: 'south-sudan/two', when: 'After 2011', y: 2015, hl: [625, 626], labels: [{ t: 'SUDAN', at: [30, 16] }, { t: 'SOUTH\nSUDAN', at: [30.5, 7.3], sat: [30.5, 1.6] }] }] },
];

/** The method, step 3: five changes for each of the eight periods step 2 leaves (ERAS[i], before and after its question:
 *  FIVES[2i] and FIVES[2i + 1]), oldest first. None of them reverses inside its period, so a globe that shows one shows
 *  every older one too. at: when it changed; src: the state that begins there; s: the place, under its small globe on
 *  the line; ask: the question; look: where to turn the globe and what changed; o / n: the globe before and after (label,
 *  the year y it is drawn in, the CShapes states hl in brass, or several drawn as one: merge). dot: a city. */
const five = (at, src, s, rot, zoom, ask, look, o, n) => ({ at, src, s, cam: { rot, zoom }, ask, look, a: [o, n].map(([label, y, hl, labels, merge]) => ({ label, y, hl, labels, merge })) });
const at1 = (t, at) => [{ t, at }], town = (t, at) => [{ t, at, dot: true }];
const AOF = [432, 433, 434, 435, 436, 437, 438, 439]; // French West Africa's colonies, later countries of their own
export const FIVES = [
  [ // 1886 – 1905
    five(1889.87, 'brazil-name/united-states', 'Brazil', [-54, -12], 2.4, 'Is Brazil an empire or a republic?', 'Read the big label across Brazil. In 1889 the emperor was sent into exile, and the country became the United States of Brazil.',
      ['Empire', 1888, [140], at1('EMPIRE OF\nBRAZIL', [-53, -10])], ['Republic', 1895, [140], at1('UNITED STATES\nOF BRAZIL', [-53, -10])]),
    five(1895.29, 'taiwan/japanese', 'Taiwan', [123, 27], 3.4, 'Which country does Taiwan belong to?', 'Look for the island off the coast of China, often printed as Formosa. After a lost war in 1895, China had to hand it over to Japan.',
      ['China', 1890, [710], at1('CHINA', [113, 30])], ['Japan', 1898, [740, 713], [{ t: 'JAPAN', at: [134, 31.4] }, { t: 'FORMOSA', at: [124.6, 21] }]]),
    five(1898.94, 'spanish-antilles/us-occupied spanish-antilles/independent', 'Cuba', [-76, 21], 4, 'Is Cuba still Spanish?', 'Find the long island just south of Florida. Spain lost Cuba in its war with the United States in 1898.',
      ['Spanish', 1890, [40], at1('CUBA (SP.)', [-79, 24.6])], ['No longer Spanish', 1906, [40], at1('CUBA', [-79, 24.6])]),
    five(1901, 'australia-federation/commonwealth', 'Australia', [134, -27], 2.6, 'Is Australia one country?', 'It used to be six separate British colonies, often each in its own colour. In 1901 they joined to form the Commonwealth of Australia.',
      ['Six colonies', 1898, [901, 902, 903, 904, 905, 906], [{ t: 'WESTERN\nAUSTRALIA', at: [122, -26] }, { t: 'QUEENSLAND', at: [144.3, -22] }]], ['One country', 1905, [900], at1('AUSTRALIA', [134, -25])]),
    five(1903.84, 'panama-independence/independent', 'Panama', [-77.5, 6.5], 4.4, 'Is Panama its own country?', 'Look at the narrow strip of land that connects North and South America. Panama broke away from Colombia in 1903.',
      ['Part of Colombia', 1900, [100], at1('COLOMBIA', [-73.3, 4.5])], ['Its own country', 1908, [95], [{ t: 'PANAMA', at: [-80.4, 10.6] }, { t: 'COLOMBIA', at: [-73.3, 4.5] }]]) ],
  [ // 1905 – 1920
    five(1908.87, 'congo-name/belgian-congo', 'Congo', [22, -3], 2.5, 'What is the Congo called?', 'Look right in the middle of Africa. The Congo was the private property of the Belgian king, until Belgium took it over in 1908.',
      ['Congo Free State', 1907, [490], at1('CONGO\nFREE STATE', [23, -2.5])], ['Belgian Congo', 1912, [490], at1('BELGIAN\nCONGO', [23, -2.5])]),
    five(1910.41, 'south-africa-union/union', 'South Africa', [25, -28.5], 4, 'Is South Africa one country?', 'Turn to the southern tip of Africa. In 1910 four British colonies joined to form the Union of South Africa.',
      ['Four colonies', 1906, [561, 562, 563, 564], [{ t: 'CAPE COLONY', at: [21.4, -32] }, { t: 'TRANSVAAL', at: [29, -25] }]], ['One country', 1912, [560], at1('UNION OF\nSOUTH AFRICA', [24, -30.3])]),
    five(1912.91, 'albania/independent', 'Albania', [20, 41.4], 6, 'Is Albania on the map?', 'Look across the water from the heel of Italy. Albania declared its independence from the Ottoman Empire in 1912.',
      ['Not yet', 1910, [640], at1('TURKEY', [21.6, 41.4])], ['Albania', 1914, [339], at1('ALBANIA', [20, 39.2])]),
    five(1914.67, 'st-petersburg-name/petrograd', 'Petrograd', [30.3, 59], 4.5, 'What is the capital of Russia called?', 'Find the city at the eastern end of the Baltic Sea. When the war with Germany broke out in 1914, its old name sounded too German.',
      ['St Petersburg', 1910, [], town('ST PETERSBURG', [30.31, 59.94])], ['Petrograd', 1916, [], town('PETROGRAD', [30.31, 59.94])]),
    five(1918.87, 'poland-borders/interwar', 'Poland', [20, 52], 4.6, 'Is Poland on the map?', 'Look between Germany and Russia. Poland had been off the map for more than a century, until it returned in 1918.',
      ['Not yet', 1913, [365], [{ t: 'RUSSIA', at: [30, 57.4] }, { t: 'WARSAW', at: [21, 52.23], dot: true }]], ['Poland', 1922, [290], at1('POLAND', [22, 51.9])]) ],
  [ // 1920 – 1935
    five(1922.99, 'ussr-name/ussr', 'Russia', [80, 56], 1.3, 'Is it Russia or the U.S.S.R.?', 'Read the big letters across the north of Asia. At the very end of 1922, Russia became part of the new Soviet Union.',
      ['Russia', 1921, [365], at1('RUSSIA', [90, 62])], ['U.S.S.R.', 1926, [365], at1('U.S.S.R.', [90, 62])]),
    five(1925, 'oslo-name/oslo', 'Oslo', [12, 60.5], 4.5, 'What is the capital of Norway called?', 'For three centuries the city was named after a Danish king: Christiania, or Kristiania. In 1925 it took back its old name, Oslo.',
      ['Christiania', 1922, [385], town('CHRISTIANIA', [10.75, 59.91])], ['Oslo', 1928, [385], town('OSLO', [10.75, 59.91])]),
    five(1928.47, 'beijing-name/peiping', 'Peking', [116, 37], 3.4, 'Is it Peking or Peiping?', 'Find the big city in the north of China. When Nanking became the capital in 1928, Peking (“northern capital”) was renamed Peiping (“northern peace”).',
      ['Peking', 1925, [], town('PEKING', [116.4, 39.9])], ['Peiping', 1931, [], town('PEIPING', [116.4, 39.9])]),
    five(1930.24, 'istanbul-name/istanbul', 'Istanbul', [30, 40], 4.5, 'Is it Constantinople or Istanbul?', 'Find the city where Europe meets Asia. In 1930 Turkey asked the world to call it Istanbul, though some maps took years to follow.',
      ['Constantinople', 1928, [640], town('CONSTANTINOPLE', [28.98, 41.01])], ['Istanbul', 1932, [640], town('ISTANBUL', [28.98, 41.01])]),
    five(1932.73, 'saudi-arabia-name/saudi-arabia', 'Arabia', [45, 24], 3.2, 'Does it say Saudi Arabia?', 'Look at the big peninsula south of Iraq. The kingdoms of Hejaz and Nejd were renamed Saudi Arabia in 1932.',
      ['Hejaz and Nejd', 1930, [], at1('HEJAZ\nAND NEJD', [44.6, 24])], ['Saudi Arabia', 1934, [670], at1('SAUDI\nARABIA', [44.6, 24])]) ],
  [ // 1935 – 1949
    five(1937.25, 'burma/separate-colony burma/independent', 'Burma', [90, 22], 2.8, 'Is Burma part of India?', 'Look on the far side of the Bay of Bengal. Britain ruled Burma as a province of India, until it became a colony of its own in 1937.',
      ['Part of India', 1936, [750], at1('INDIA', [81, 23])], ['On its own', 1940, [775], [{ t: 'INDIA', at: [81, 23] }, { t: 'BURMA', at: [96.5, 22.4] }]]),
    five(1940.6, 'baltic-states/soviet', 'Baltic states', [24.5, 57], 7.5, 'Are the Baltic states countries?', 'Estonia, Latvia and Lithuania lie side by side on the Baltic Sea. The Soviet Union took over all three in 1940.',
      ['Three countries', 1937, [366, 367, 368], [{ t: 'ESTONIA', at: [25.6, 58.7] }, { t: 'LATVIA', at: [25.4, 56.9] }, { t: 'LITHUANIA', at: [23.9, 55.3] }]], ['Soviet', 1942, [365], at1('U.S.S.R.', [30, 57])]),
    five(1945.59, 'poland-borders/postwar', 'Poland', [19.5, 52], 5, 'Which shape does Poland have?', 'In 1945 the whole country moved to the west. It lost land to the Soviet Union, and gained German land up to the Oder river.',
      ['Further east', 1936, [290], at1('POLAND', [22, 51.9])], ['Further west', 1947, [290], at1('POLAND', [19, 52])]),
    five(1947.62, 'pakistan-bangladesh/two-wings', 'Pakistan', [80, 25], 2.1, 'Is Pakistan on the map?', 'Look on either side of India. When British rule ended in 1947, the country was split into India and Pakistan.',
      ['Only India', 1945, [750], at1('INDIA', [78, 22])], ['India and Pakistan', 1948, [770], [{ t: 'PAKISTAN', at: [68.6, 29.5] }, { t: 'INDIA', at: [79, 21.5] }]]),
    five(1948.37, 'israel-borders/israel-1949', 'Israel', [35, 31.4], 6.5, 'Does it say Palestine or Israel?', 'Look at the eastern end of the Mediterranean. The British mandate of Palestine ended in 1948, and the state of Israel was founded.',
      ['Palestine', 1946, [], at1('PALESTINE', [32, 32.7])], ['Israel', 1949, [666], at1('ISRAEL', [32.6, 32.7])]) ],
  [ // 1949 – 1971
    five(1954.55, 'vietnam/two', 'Vietnam', [106, 15.5], 3.4, 'Are there two Vietnams?', 'Look at the long coast south of China. When French rule ended in 1954, Vietnam was split into a North and a South.',
      ['French Indochina', 1952, [815, 811, 812], at1('INDOCHINA', [105.5, 14.5])], ['Two Vietnams', 1960, [816, 817], [{ t: 'NORTH', at: [104.8, 21.4] }, { t: 'SOUTH', at: [108, 12.4] }]]),
    five(1957.18, 'ghana-name/ghana', 'Ghana', [-1.2, 8], 4.2, 'Is it the Gold Coast or Ghana?', 'Find the part of West Africa where the coast faces south. The British colony of the Gold Coast became independent as Ghana in 1957.',
      ['Gold Coast', 1955, [452], at1('GOLD\nCOAST', [-1.2, 8])], ['Ghana', 1959, [452], at1('GHANA', [-1.2, 8])]),
    five(1960.58, 'french-black-africa/independent', 'West Africa', [-3, 14], 2.6, 'Is there a French West Africa?', 'Look at the large area south of the Sahara. In 1960 it broke up into countries such as Senegal, Mali and Niger.',
      ['One French block', 1955, [], at1('FRENCH\nWEST AFRICA', [-3, 17]), AOF], ['Separate countries', 1965, AOF, [{ t: 'MALI', at: [-2.4, 17.8] }, { t: 'NIGER', at: [9.5, 17.6] }]]),
    five(1964.83, 'tanzania-name/tanzania', 'Tanzania', [35, -6.3], 3.6, 'Is it Tanganyika or Tanzania?', 'Look at the east coast of Africa, just below Kenya. Tanganyika and the island of Zanzibar joined in 1964, and so did their names.',
      ['Tanganyika', 1962, [510], at1('TANGANYIKA', [34.8, -6.3])], ['Tanzania', 1968, [510], at1('TANZANIA', [34.8, -6.3])]),
    five(1966.75, 'botswana-name/botswana', 'Botswana', [24, -22], 3.6, 'Is it Bechuanaland or Botswana?', 'Look just north of South Africa. The British protectorate of Bechuanaland became independent as Botswana in 1966.',
      ['Bechuanaland', 1963, [571], at1('BECHUANA-\nLAND', [24, -22.3])], ['Botswana', 1970, [571], at1('BOTSWANA', [24, -22.3])]) ],
  [ // 1971 – 1990
    five(1972.39, 'ceylon-sri-lanka/sri-lanka', 'Sri Lanka', [80, 10], 4.4, 'Is it Ceylon or Sri Lanka?', 'Find the island just below the tip of India. It dropped its colonial name, Ceylon, in 1972.',
      ['Ceylon', 1970, [780], at1('CEYLON', [80.7, 5])], ['Sri Lanka', 1980, [780], at1('SRI LANKA', [80.7, 5])]),
    five(1976.5, 'vietnam/one', 'Vietnam', [106, 15.5], 3.4, 'Is Vietnam one country?', 'Look at the long coast south of China. North and South Vietnam officially became one country in 1976, a year after the war ended.',
      ['Two Vietnams', 1970, [816, 817], [{ t: 'NORTH', at: [104.8, 21.4] }, { t: 'SOUTH', at: [108, 12.4] }]], ['One Vietnam', 1980, [816], at1('VIETNAM', [107.4, 16.4])]),
    five(1980.3, 'zimbabwe-name/zimbabwe', 'Zimbabwe', [29.8, -19], 4, 'Is it Rhodesia or Zimbabwe?', 'Look in the south of Africa, between Botswana and Mozambique. Rhodesia became Zimbabwe in 1980.',
      ['Rhodesia', 1975, [552], at1('RHODESIA', [29.8, -19])], ['Zimbabwe', 1985, [552], at1('ZIMBABWE', [29.8, -19])]),
    five(1984.59, 'burkina-faso-name/burkina', 'Burkina Faso', [-1.6, 12], 4, 'Is it Upper Volta or Burkina Faso?', 'Look in West Africa, just north of Ghana. Upper Volta changed its name in 1984 to Burkina Faso, “the land of honest people”.',
      ['Upper Volta', 1980, [439], at1('UPPER\nVOLTA', [-1.6, 12.3])], ['Burkina Faso', 1988, [439], at1('BURKINA\nFASO', [-1.6, 12.3])]),
    five(1989.46, 'myanmar-name/myanmar', 'Myanmar', [96, 20], 3.2, 'Is it Burma or Myanmar?', 'Look between India and Thailand. The army government changed the name in 1989, though many maps kept printing Burma.',
      ['Burma', 1985, [775], at1('BURMA', [96, 21])], ['Myanmar', 1995, [775], at1('MYANMAR', [96, 21])]) ],
  [ // 1990 – 2011
    five(1991.98, 'soviet-union/fifteen', 'Soviet Union', [72, 52], 1.3, 'Is the Soviet Union still there?', 'At the end of 1991 the biggest country in the world fell apart. Look for new names, such as Ukraine and Kazakhstan.',
      ['Soviet Union', 1985, [365], at1('U.S.S.R.', [90, 62])], ['Fifteen countries', 1995, [365], [{ t: 'RUSSIA', at: [95, 63] }, { t: 'KAZAKHSTAN', at: [67, 47.6] }]]),
    five(1993, 'czechoslovakia-borders/split', 'Czechoslovakia', [17.3, 49.3], 6, 'Is there a Czechoslovakia?', 'Look just south of Poland. On the first day of 1993, the country split into the Czech Republic and Slovakia.',
      ['Czechoslovakia', 1985, [315], at1('CZECHOSLOVAKIA', [17.6, 51.9])], ['Two countries', 2000, [316, 317], [{ t: 'CZECH REP.', at: [14.6, 51.9] }, { t: 'SLOVAKIA', at: [20.6, 46.9] }]]),
    five(1997.38, 'congo-name/drc', 'Congo', [22, -3], 2.5, 'Is it Zaire or the Congo?', 'Look at the big country in the middle of Africa. Zaire became the Democratic Republic of the Congo in 1997.',
      ['Zaire', 1994, [490], at1('ZAIRE', [23, -2.5])], ['DR Congo', 2000, [490], at1('DR CONGO', [23, -2.5])]),
    five(2002.38, 'east-timor/independent', 'East Timor', [125, -9.2], 9, 'Is East Timor its own country?', 'Find the island of Timor, north of Australia. Its eastern half became independent in 2002, as East Timor or Timor-Leste.',
      ['Part of Indonesia', 1999, [850], at1('INDONESIA', [124.6, -6.4])], ['Its own country', 2005, [860], at1('EAST TIMOR', [126.6, -10.3])]),
    five(2006.42, 'montenegro/independent', 'Montenegro', [19.6, 43], 6.5, 'Is Montenegro its own country?', 'Look across the water from Italy, just above Albania. Montenegro ended its union with Serbia in 2006.',
      ['Joined with Serbia', 2004, [345], at1('SERBIA AND\nMONTENEGRO', [20.6, 47.4])], ['Its own country', 2010, [341], [{ t: 'MONTENEGRO', at: [18.9, 41.4] }, { t: 'SERBIA', at: [21.2, 44.4] }]]) ],
  [ // 2011 – today
    five(2013.81, 'cabo-verde-name/cabo-verde', 'Cabo Verde', [-21, 15.5], 5, 'Is it Cape Verde or Cabo Verde?', 'Find the small islands off the west coast of Africa. In 2013 the country asked the world to use its Portuguese name.',
      ['Cape Verde', 2012, [], at1('CAPE VERDE', [-23.9, 18])], ['Cabo Verde', 2015, [], at1('CABO VERDE', [-23.9, 18])]),
    five(2016.34, 'czechia-name/czechia', 'Czechia', [15.5, 49.8], 6, 'Is it the Czech Republic or Czechia?', 'Look just east of Germany. The Czech Republic made Czechia its official short name in 2016.',
      ['Czech Republic', 2015, [316], at1('CZECH REPUBLIC', [15.3, 52])], ['Czechia', 2018, [316], at1('CZECHIA', [15.3, 52])]),
    five(2018.3, 'eswatini-name/eswatini', 'Eswatini', [30.5, -27], 6, 'Is it Swaziland or Eswatini?', 'Find the tiny country between South Africa and Mozambique. Its king changed the name in 2018, after fifty years of independence.',
      ['Swaziland', 2016, [572], at1('SWAZILAND', [31.5, -25])], ['Eswatini', 2020, [572], at1('ESWATINI', [31.5, -25])]),
    five(2022.42, 'turkiye-name/turkiye', 'Türkiye', [35, 39], 3.4, 'Is it Turkey or Türkiye?', 'In 2022 Turkey asked the world to spell its name the Turkish way. Many maps still print Turkey, so take this one lightly.',
      ['Turkey', 2020, [640], at1('TURKEY', [35, 39])], ['Türkiye', 2023, [640], at1('TÜRKİYE', [35, 39])]),
    five(2025.07, 'gulf-of-america/america', 'The Gulf', [-90, 25], 2.8, 'What is the sea south of the U.S. called?', 'In 2025 the American government renamed the Gulf of Mexico. You will mostly find the new name on American globes.',
      ['Gulf of Mexico', 2023, [], at1('GULF OF\nMEXICO', [-90, 25.3])], ['Gulf of America', 2025, [], at1('GULF OF\nAMERICA', [-90, 25.3])]) ],
];

/** Step 3's result in words, per change of FIVES: what a globe from before it still shows, and one from after it already
 *  does. `TWOS` is the same for step 2's questions, `GERMANYS` for step 1's: [from its first year, until its last]. */
export const SAYS = [
  [['Brazil is still an empire', 'Brazil is already a republic'], ['Taiwan still belongs to China', 'Taiwan already belongs to Japan'], ['Cuba is still Spanish', 'Cuba is no longer Spanish'], ['Australia is still six separate colonies', 'Australia is already one country'], ['Panama is still part of Colombia', 'Panama is already its own country']],
  [['The Congo is still called the Congo Free State', 'The Congo is already Belgian'], ['South Africa is still four separate colonies', 'South Africa is already one country'], ['Albania is still part of Turkey', 'Albania is already on the map'], ['The capital of Russia is still called St Petersburg', 'The capital of Russia is already called Petrograd'], ['Poland is still missing from the map', 'Poland is already back on the map']],
  [['Russia is not yet called the U.S.S.R.', 'Russia is already called the U.S.S.R.'], ['The capital of Norway is still called Christiania', 'The capital of Norway is already called Oslo'], ['Peking is not yet called Peiping', 'Peking is already called Peiping'], ['Istanbul is still called Constantinople', 'Constantinople is already called Istanbul'], ['Saudi Arabia is still called Hejaz and Nejd', 'Saudi Arabia already has its name']],
  [['Burma is still part of India', 'Burma is already separate from India'], ['The Baltic states are still three countries', 'The Baltic states are already Soviet'], ['Poland still lies further east', 'Poland has already moved west'], ['India and Pakistan are still one country', 'Pakistan is already on the map'], ['Israel is still called Palestine', 'Israel is already on the map']],
  [['Vietnam is still part of French Indochina', 'Vietnam is already split in two'], ['Ghana is still called the Gold Coast', 'The Gold Coast is already called Ghana'], ['French West Africa is still one block', 'French West Africa has already split up'], ['Tanzania is still called Tanganyika', 'Tanganyika is already called Tanzania'], ['Botswana is still called Bechuanaland', 'Bechuanaland is already called Botswana']],
  [['Sri Lanka is still called Ceylon', 'Ceylon is already called Sri Lanka'], ['Vietnam is still split in two', 'Vietnam is already one country'], ['Zimbabwe is still called Rhodesia', 'Rhodesia is already called Zimbabwe'], ['Burkina Faso is still called Upper Volta', 'Upper Volta is already called Burkina Faso'], ['Myanmar is still called Burma', 'Burma is already called Myanmar']],
  [['The Soviet Union is still on the map', 'The Soviet Union has already fallen apart'], ['Czechoslovakia is still one country', 'Czechoslovakia has already split in two'], ['The Congo is still called Zaire', 'Zaire is already called DR Congo'], ['East Timor is still part of Indonesia', 'East Timor is already its own country'], ['Montenegro is still joined with Serbia', 'Montenegro is already its own country']],
  [['Cabo Verde is still called Cape Verde', 'Cape Verde is already called Cabo Verde'], ['Czechia is still called the Czech Republic', 'The Czech Republic is already called Czechia'], ['Eswatini is still called Swaziland', 'Swaziland is already called Eswatini'], ['Türkiye is still called Turkey', 'Turkey is already called Türkiye'], ['The Gulf of Mexico still has its old name', 'The Gulf of Mexico is already called the Gulf of America']],
];
export const TWOS = [['Sweden and Norway are still one country', 'Sweden and Norway are already separate countries'], ['Iran is still called Persia', 'Persia is already called Iran'], ['Bangladesh is still called East Pakistan', 'East Pakistan is already called Bangladesh'], ['Sudan is still one country', 'Sudan is already split in two']];
export const GERMANYS = [[null, 'Germany is still an empire'], ['The German Empire is already gone', 'Germany is not yet split into West and East'], ['Germany is already split into West and East', 'Germany is still split into West and East'], ['Germany is already one country again', null]];
