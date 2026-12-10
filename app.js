// ───────── 메타 데이터 ─────────
// basis: 'trend' = 검색량 순위
const CATS = {
  nature: { label: 'Nature & Views', basis: 'trend',   dot: '#10b981' },
  city:   { label: 'City Sights',    basis: 'trend',   dot: '#0ea5e9' }
};
// KIDS_ONLY: Explore와 지도는 아이랑 가기 좋은 곳(isKid)만 보여줘요 (그래서 Kids 버튼은 없어요)
const KIDS_ONLY = true;
// 장소 종류 → 태그 이름·목적(kid 아이 중심 / family 가족 나들이 / both)·맞는 나이(b 0–3, p 3–5, s 5–12). 이름과 설명 첫머리로 판단해요 (위에서부터 먼저 맞는 것)
const KINDS = [
  ['water', 'Spray park', /spray park$|^spray|splash|wading|water ?park|water play/i, 'kid', 'bps'],
  ['play', 'Playground', /(?<!indoor )playground|tot lot|adventure play/i, 'kid', 'bps'],
  // Fun Fun Park(Surrey)는 놀이공원이 아니라 동네 공원이라서 "fun fun park"는 빼요 (2026-12-08 검증)
  ['rides', 'Rides & amusements', /(?<!rainbow )\bplayland\b|amusement park|(?<!fun )fun ?park|miniature railway|burnaby central railway/i, 'kid', 'ps'],
  ['indoorplay', 'Indoor play', /indoor play(ground)?|play (centre|center|caf)|jungle|kidtropolis|play ?zone|fun ?land|bounce|fun centre/i, 'kid', 'bps'],
  // 서커스 학교(트라피즈·실크·텀블링)도 아이 체육관으로 봐요. 안 그러면 기본 '도시 풍경' 사진이 붙어요 (2026-12-08 검증)
  ['gym', 'Kids gym', /gymnastics|parkour|kids gym|ninja|tumble|\bg force gym|my gym|movement centre|circus/i, 'kid', 'ps'],
  ['trampoline', 'Trampoline park', /trampoline|extreme air/i, 'kid', 'ps'],
  ['active', 'Active play', /climb|boulder|parkour|gymnastics|ninja|kids gym|\bair park/i, 'kid', 'ps'],
  ['games', 'Games', /laser|escape|\bvr\b|go-kart|kart track|bowling/i, 'kid', 's'],
  ['minigolf', 'Mini golf', /mini ?golf|mini putt/i, 'kid', 'ps'],
  ['arcade', 'Arcade & mini golf', /arcade|claw|mini golf|mini putt/i, 'kid', 'ps'],
  ['golf', 'Golf', /golf (cent(re|er)|course|club)|(?<!mini)golf$/i, 'both', 'ps'],
  ['wheels', 'Bike & skate', /bike park|bike (skills|terrain)|bmx|pump ?track|skate ?park/i, 'kid', 's'],
  // "Recreation & Arts Centre"는 미술 공방이 아니라 수영장이 있는 렉센터예요 (2026-12-09)
  ['rec', 'Rec centre', /recreation (&|and) arts cent/i, 'both', 'bps'],
  ['arts', 'Arts & crafts', /pottery|art studio|arts centre|(?<!& )cultural cent|craft|paint/i, 'kid', 'ps'],
  ['shop', 'Kids shop', /\btoys?\b|baby nook|book ?(store|shop)|kinder books/i, 'family', 'bps'],
  ['library', 'Library', /librar(y|ies)/i, 'both', 'bps'],
  ['pool', 'Pool', /pool|aquatic|swim/i, 'both', 'bps'],
  ['rec', 'Rec centre', /recreation|sports complex|community cent|leisure|ymca|family place|sportsplex/i, 'both', 'bps'],
  // 센터 이름에 쇼핑몰 단어(Town Centre, Oakridge)가 들어간 곳이 쇼핑몰 사진이 되지 않게, 쇼핑몰은 센터 다음에 판단해요
  ['mall', 'Shopping', /\bikea\b|kids market|\bmall\b|park royal|metropolis|coquitlam centre|richmond centre|town centre(?! park)|tsawwassen mills|oakridge|lansdowne|shopping/i, 'family', 'bps'],
  ['museum', 'Museum', /olympic experience|farm museum/i, 'family', 'ps'],
  ['rink', 'Ice rink', /ice rink|skating|arena|\bice\b|oval|canlan/i, 'both', 'ps'],
  // 단어 경계로 ("Branch"의 ranch, "Libraries"가 농장이 되지 않게). 농장은 아이 중심 활동에도 맞아요
  // 연어 부화장·새와 야생동물 보호구역·호박밭은 농장 사진 대신 그 장소에 맞는 사진을 써요 (사용자 요청, 2026-10-03)
  ['salmon', 'Salmon hatchery', /hatchery/i, 'both', 'bps'],
  ['birds', 'Wildlife & birds', /raptor|heron|\bbirds?\b|wildlife|sanctuary|\bfen\b|slough|polder|marshes|wetlands?/i, 'both', 'bps'],
  ['pumpkin', 'Pumpkin patch', /pumpkin/i, 'both', 'bps'],
  ['berry', 'Berry farm', /berry farms?|u-pick berry/i, 'both', 'bps'],
  ['aquarium', 'Aquarium', /aquarium/i, 'family', 'bps'],
  // 이름에 Zoo가 들어가도 홀로그램 쇼는 동물 농장이 아니에요 (Hologram Zoo Vancouver). 생물다양성 보호공원(Godwin Farm)은 농장이 아니라 산책로예요
  ['hologram', 'Hologram show', /hologram/i, 'family', 'ps'],
  ['trail', 'Trail', /biodiversity preserve/i, 'family', 'ps'],
  // Garden City(Richmond)는 이름에 garden·farm이 들어가도 공원이에요 (사용자 요청, 2026-10-21)
  ['park', 'Park', /garden city/i, 'both', 'bps'],
  ['farm', 'Farm & animals', /\bfarms?\b|\bzoo\b|petting|animal/i, 'both', 'bps'],
  ['museum', 'Museum', /museum|gallery|science|planetarium|space cent|historic site|heritage village/i, 'family', 'ps'],
  ['beach', 'Beach & lake', /beach|\blake\b/i, 'family', 'bps'],
  ['garden', 'Garden', /garden|conservatory|arboretum/i, 'family', 'bps'],
  ['trail', 'Trail', /trail|hike|canyon|falls|lookout|mountain|forest|pathway/i, 'family', 'ps'],
  ['park', 'Park', /park/i, 'both', 'bps'],
];
// "Stroller OK": 확인된 정보(spot-facts)가 우선이고, 없으면 몰·놀이공원·박물관·수족관·렉센터·수영장·링크·도서관·실내 놀이터처럼 큰 건물은 유모차가 되는 곳으로 봐요 (사용자 요청, 2026-10-04). 확인된 'no'·'partial'은 그대로 둬요
const BIG_KINDS = new Set(['mall', 'rides', 'museum', 'aquarium', 'rec', 'pool', 'rink', 'library', 'indoorplay']);
const strollerRule = (s, kind) => BIG_KINDS.has(kind) && (s.env !== 'outdoor' || kind === 'rides');
function strollerInfo(s) {
  const st = ((fx(s.id) || {}).amenities || {}).stroller;
  if (st === 'yes') return 'yes';
  if (st === 'no' || st === 'partial') return null;
  return strollerRule(s, kidProfile(s).kind) ? 'big' : null;
}
// 실제 사진이 없는 장소의 대표 이미지: 장소 종류(KINDS 키) → [Pexels 사진 번호, 촬영자]. 사람 얼굴이 나오지 않는 사진만 골랐어요. Pexels 라이선스는 무료 사용이고, 카드에 "그 장소가 아닐 수 있다"고 표시해요
const STOCK_ON = true, stockPick = {}, stockUse = {};
// 설명에 이런 말이 나오면 장소 종류(KINDS)와 상관없이 그 특징의 스톡 사진을 써요: [정규식, STOCK 종류]
const STOCK_HINTS = [
  [/claw[- ]machine|\bclaw\b/i, 'arcade'],
  [/go-?kart|karting/i, 'games'],
  [/inflatable/i, 'trampoline'],
];
const STOCK = {
  trampoline: [[6571947, 'Tima Miroshnichenko'], [1739321, 'Jesus Perges']],
  aquarium: [[13561441, 'GURYAN'], [8585895, 'Leo Tavares'], [12616864, 'Daka'], [10431750, 'Lu Zhao']],
  berry: [[37827669, 'Elissa Cahill'], [39321183, 'Petra Reid'], [35193370, 'Dursen'], [32494098, 'Muvaffak Karademir']],
  gym: [[6571948, 'Tima Miroshnichenko'], [6571923, 'Tima Miroshnichenko'], [4164525, 'Ivan S'], [4164508, 'Ivan S']],
  minigolf: [[9341535, 'Volker Thimm'], [6370119, 'Anna Tarazevich'], [5792836, 'Laker'], [37129020, 'Rahul Bhagat'], [39980602, 'Boost Media-Marketing'], [9341536, 'Volker Thimm']],
  golf: [[6573252, 'Kindel Media'], [33591646, 'Chimango Hara'], [33275794, 'BAE JUN'], [5384079, 'Lucie Liz'], [32988401, 'Ryan Lansdown']],
  salmon: [[12801543, 'Timon Cornelissen'], [19768980, 'Line Knipst'], [34079754, 'Héctor Berganza'], [29348598, 'Ken Cheatham'], [34145851, 'Beth Fitzpatrick']],
  birds: [[8333150, 'Mark Stebnicki'], [33221105, 'Chris F'], [31964215, 'Mohan Nannapaneni'], [17920941, '@coldbeer'], [35920761, 'Veronika Andrews'], [13681325, 'Mehmet Turgut Kirkgoz'], [17069818, 'Mehmet Turgut Kirkgoz']],
  pumpkin: [[30378129, 'drB drB'], [17511884, 'Boys In Bristol SmokZ'], [34369749, 'Niki Clark'], [39345606, 'Natalia Sevruk'], [13953661, 'Ali Kazal'], [10084233, 'Chris F'], [11024445, 'Graham Hayward'], [5538417, 'Vlada Karpovich']],
  shop: [[8364055, 'RDNE Stock project'], [34708269, 'Caleb Oquendo'], [32213100, 'Sóc Năng Động'], [36873353, 'Nguyễn Tiến Thịnh']],
  water: [[36467177, 'Kristopher Hines'], [33688143, 'Ian Panelo'], [19161771, 'Sukoon Hotels and Resorts'], [39135419, 'WorldOfMtc'], [33326733, 'Quang Nguyen Vinh'], [36467179, 'Kristopher Hines'], [32938601, 'K'], [37880606, 'Jude Mitchell-Hedges'], [27275323, 'Jonathan Cooper'], [38202686, 'Jude Mitchell-Hedges']],
  play: [[133458, 'inspiredimages'], [17274506, 'Joaquin Carfagna'], [12586010, 'Tracy Elford'], [35206773, 'Leandro Henrique'], [28939519, 'dinaziz2462'], [13190802, 'alfomedeiros'], [15150716, 'Jyjyjyjy'], [35015567, 'Garrison Gao'], [32556904, 'Ayşegül Aytören'], [27328526, 'Shovan Datta'], [15834446, 'Enes Sözen'], [38437142, 'Haibo Ni'], [29099749, 'Henry Acevedo'], [7401101, '张子铭'], [12364207, 'Jonathan Cooper'], [10163239, 'Sami Abdullah'], [28185202, 'Franco Garcia'], [18470742, 'Ahmet Taha Akkaya'], [37444006, 'Jan Wright'], [28142269, 'Yiğit Efe Şeref'], [30413801, 'Magda Ehlers'], [5826495, 'Nicolette Villavicencio'], [32941676, 'Macourt Media'], [16803266, 'Crab Lens'], [38149979, 'Lena Netkach'], [19336565, 'Fatima Yusuf'], [8535646, 'Ksenia Chernaya'], [27010343, 'Ruxanda Photography'], [2928186, 'K'], [17904193, 'Tuğba'], [14781572, 'bilal andırın'], [35758449, 'Arlind D'], [34880818, 'Sergej'], [34664671, 'Stefan Maritz']],
  rides: [[17467601, 'alimuart'], [12794397, 'baphi'], [17665574, 'ninobur'], [31693189, 'Pexels contributor'], [18403853, 'miami302'], [18403915, 'miami302'], [15445262, 'tugba-ozsoy']],
  indoorplay: [[19734995, 'DaddySky'], [14286943, 'Asia Culture Center'], [29752372, 'kall'], [11295737, 'Vidal Balielo Jr'], [8088099, 'Artem Podrez'], [8923987, 'Mikhail Nilov'], [28499364, 'cake cat'], [5916524, 'Tima Miroshnichenko'], [5916529, 'Tima Miroshnichenko']],
  active: [[6677376, 'cottonbro'], [6676172, 'cottonbro'], [7590891, 'Pavel Danilyuk'], [6674132, 'cottonbro'], [6674135, 'cottonbro']],
  games: [[19191084, 'Boys in Bristol Smokz'], [5952949, 'Shvetsa'], [5952998, 'Shvetsa'], [36609679, 'Thangnguyen'], [7429604, 'Pavel Danilyuk'], [7429597, 'Pavel Danilyuk'], [7429395, 'Pavel Danilyuk']],
  arcade: [[5767373, 'cottonbro'], [18403883, 'miami302'], [35693239, 'daniel-gomez'], [18403861, 'miami302']],
  wheels: [[5388528, 'Pexels contributor'], [5388525, 'Pexels contributor'], [7231153, 'GraphicsDump'], [7446400, 'Kelly'], [13292221, 'alfomedeiros']],
  arts: [[38807889, 'Sokil'], [7257019, 'Anete Lusina'], [17324369, 'Alina Skazka'], [5076768, 'Ann Tarazevich'], [6925029, 'Pavel Danilyuk'], [6358831, 'Ann Tarazevich'], [9032443, 'Kevin Malik']],
  mall: [[39962496, 'Jerry Zhang'], [19287629, 'Seher Dogan'], [19332579, 'Mecit Yssf'], [13425897, 'Mxkrv'], [13100935, 'Tkirkgoz'], [37661503, 'Michael D. Beckwith']],
  library: [[37165246, 'Melike'], [5225982, 'Ibnulharezmi'], [30744505, 'Nerosable'], [37888976, 'Beyzz'], [30752162, 'Mographe'], [8045884, 'Introspectivedsgn'], [11222031, 'Bilakis'], [9572664, 'Tima Miroshnichenko'], [22809502, 'Necip Duman'], [13278839, 'Ayşe İpek'], [34601152, 'Robert So'], [16058007, 'hello aesthe'], [34708262, 'Caleb Oquendo'], [8499561, 'RDNE Stock project'], [8364640, 'RDNE Stock project'], [4887203, 'Kaboompics'], [35758750, 'Caleb Oquendo'], [38547543, 'Zaonar Saizainalin'], [39983762, 'Shay T'], [36664672, 'Ersan Yılmaz'], [6333735, 'cottonbro studio'], [11456020, 'Mehmet Turgut Kirkgoz'], [28436228, 'Louie Cepeda'], [38323235, 'Ssümçiğ'], [2946974, 'Engin Akyurt'], [15612066, 'General Kenobi'], [28337835, 'Muhtelifane']],
  pool: [[39200992, 'Pexels contributor'], [8028423, 'Shvets Production'], [8028466, 'Shvets Production'], [32569769, 'Maarten van Asten'], [19073612, 'Jan van der Wolf'], [9030294, 'KindelMedia'], [8688149, 'KindelMedia'], [6110597, 'Jonathan Borba'], [8028662, 'Shvets Production'], [40068492, 'Brent Singleton'], [8028615, 'SHVETS production'], [7174400, 'Max Vakhtbovych'], [13517399, 'The Humantra'], [38741842, 'Pușcaș Adryan'], [8028328, 'SHVETS production'], [3608965, 'Şahin Sezer Dinçer'], [37861828, 'Ouk Socheat'], [19155159, 'Jan van der Wolf'], [30035772, 'Jan van der Wolf'], [8688165, 'Kindel Media'], [8688141, 'Kindel Media'], [31166929, 'Vika Glitter'], [13760398, 'Quang Nguyen Vinh'], [9310033, 'Oswald Yaw El-Saboath'], [15737033, 'ANASRUL MUKTAFI']],
  rec: [[7186312, 'Cottonbro'], [9787275, 'Victor Parra'], [7513413, 'Bence Szemerey'], [9138716, 'Introspectivedsgn'], [9739462, 'Kindelmedia'], [9500159, 'Introspectivedsgn'], [2815155, 'Kelly'], [20414085, 'Görkem Cetinkaya'], [38919355, 'William Markl'], [7201151, 'cottonbro studio'], [7201556, 'cottonbro studio'], [2643276, 'Diana'], [5942021, 'Artem Podrez'], [5407033, 'Diana'], [16941866, 'Engin Akyurt'], [5549509, 'Karl Solano'], [38723409, 'Paolo Rossa'], [35133922, 'Dami Daramol']],
  rink: [[6539485, 'Pavel Danilyuk'], [6539486, 'Pavel Danilyuk'], [6539488, 'Pavel Danilyuk'], [6539268, 'Pavel Danilyuk'], [6539276, 'Pavel Danilyuk']],
  farm: [[39568354, 'Aysegul Aytoren'], [1113652, 'themomentier'], [37692161, 'lucasdc'], [31622292, 'Ehaan Dewa'], [15875215, 'NC Farm Bureau Mark'], [39472244, 'Olena Lola'], [14014802, 'Cristian Frohlich'], [17909253, 'Veronika Bykovich'], [5538417, 'Vlada Karpovich'], [11024445, 'Graham Hayward'], [10084233, 'Chris F'], [18211888, 'BabijaPhoto'], [34282667, 'jillyjillystudio'], [28833536, 'juan-c-palacios'], [28387809, 'NC Farm Bureau Mark'], [13251228, 'Erik Mclean'], [16244981, 'Bálint Varga'], [13251221, 'Erik Mclean'], [30095341, 'Rahime Gül'], [17124279, 'Vladimir Srajber'], [7807849, 'Max Bonda'], [34627886, 'Phil Evenden'], [29578486, 'Damir K'], [5358848, 'Jill Wellington'], [34662340, 'Phil Evenden'], [34387552, 'Damir K'], [13867111, 'Andrew Gaertner'], [28906510, 'Dresden Benke'], [18725693, 'Phil Evenden'], [36623833, 'UMUT'], [4390263, 'Xach Hill'], [29449085, 'marie françoise bastien'], [12164253, 'Pexels User'], [20692819, 'Mark Stebnicki'], [29405432, 'Michał Robak'], [13990662, 'Paige Thompson'], [35303871, 'Meraliential'], [34150294, 'Usame Dzinovic'], [35303870, 'Meraliential']],
  museum: [[33990550, 'theshuttervision'], [35870231, 'ekrulila'], [39241845, 'railgunbreaker'], [34909191, 'nguyendesigner'], [19689322, 'israyosoy'], [4595778, 'taha-balta'], [16287997, 'radubradu']],
  beach: [[28494568, 'Kelly'], [28450039, 'Ryan Latimer'], [28450037, 'Ryan Latimer'], [35014304, 'Katherine Elliott'], [39295494, 'Bruno Storchi Bergmann'], [35014321, 'Katherine Elliott'], [9172867, 'Jeffrey Eisen'], [11360758, 'David Toth'], [9681714, 'Erik Mclean'], [34409790, 'Butwhosamy'], [33558675, 'Theo Felten'], [16184068, 'Olya Dubova'], [34070575, 'Alex Shuper'], [6398339, 'James Smith'], [19035601, 'JD Designs'], [8780092, 'Pexels contributor'], [15667736, 'Ulises Peña'], [17933218, 'Ryan Beirne'], [4122440, 'Lars Mai'], [15009431, 'Steve Tingley'], [37762290, 'Kanishk Gabel'], [11061880, 'Bailey Dill'], [3934289, 'James Wheeler'], [8643437, 'Rhys Abel'], [38344032, 'Raylarında Şehrin'], [27540564, 'Kağan Karatay']],
  garden: [[29014982, 'Alex Ohan'], [6639890, 'Gu Bra'], [38390268, 'Wilough'], [33456232, 'Stepkoanna'], [33216181, 'Barna Morvai'], [13275568, 'Melis'], [27898383, 'Ieva Brinkmane'], [5984652, 'Milivigerova']],
  trail: [[38826747, 'Gaurav Aeri'], [33311332, 'Niki Clark'], [33311337, 'Niki Clark'], [9280846, 'Chudin Alexey'], [31985745, 'Niki Clark'], [31985746, 'Niki Clark'], [38426513, 'Ann H'], [94828, 'asPhotography'], [39482893, 'Bara Art'], [14500829, 'Rafal Olbromski'], [28551505, 'Sergej'], [32022275, 'Hyeok Jang'], [27016563, 'Arbiansyah Sulud'], [28365645, 'Ali Kazal'], [17547046, 'Eugene Shirokov'], [6226224, 'Claudia Sampaio'], [14902706, 'beyzahzah']],
  park: [[13514461, 'the-ahnafpiash'], [19175811, 'mibernaa'], [34929939, 'ali-2289586'], [18425557, 'leeandra-cantrell'], [18221583, 'aysenaz-bilgin'], [17177610, 'Vadutskevich'], [29335669, 'AJ4XO'], [34880803, 'Strannik SK'], [39903501, 'david-saurik'], [12029158, 'Egor Komarov'], [32670045, 'SAIF SIDDIQUE'], [20498422, 'Boys in Bristol Photography'], [16605520, 'Tibor Szabo'], [17952424, 'Alban Grellier'], [14322586, 'ph.galtri'], [12938822, 'Yelena from Pexels'], [13282273, 'Petr Ganaj'], [32973716, 'Guohua Song'], [15520925, 'Artūras Kokorevas'], [37898763, 'Wellington Franzao'], [32495440, 'Alexas Fotos'], [12623941, 'Cosmin ChiWu'], [34443113, 'Alexandre Moreira'], [30029018, 'MEHMET SÜTLAŞ'], [14634845, 'Vitali Adutskevich'], [19177248, 'Fatih Güney'], [9333824, 'Marius-Laurentiu Butan'], [35882770, 'Nicel'], [14369606, 'Enes Karahasan'], [19009761, 'Piotr Baranowski'], [31456075, 'Mariana Caruntu'], [17786368, 'Kristina Kutleša'], [27239531, 'JUNLIN ZOU'], [31108410, 'Rui Wang'], [8517919, 'Erik Mclean'], [39191801, 'Taiz Vyas']],
  sight: [[28494568, 'Kelly'], [27667695, 'Nanda Gopal Lakshman'], [163915, 'bkrustev'], [39859805, 'Necip Duman'], [15499497, 'Cecile Hournau'], [28636808, 'Mladen Janic'], [27630474, 'Fatihmutaf'], [163912, 'bkrustev']],
};

const AGE_LABEL = { b: '0–3', p: '3–5', s: '5–12' };
// 스팟의 종류·태그·목적·나이 (한 번 계산해서 s._kp에 둬요)
function kidProfile(s) {
  if (s._kp) return s._kp;
  const head = s.summary.split(' with ')[0], text = `${s.name} ${head}`;
  // 이름으로 먼저, 안 되면 설명 첫머리로 (설명의 "next to a salmon hatchery" 때문에 공원이 농장이 되지 않게)
  const k = KINDS.find(x => x[2].test(s.name)) || KINDS.find(x => x[2].test(head)) || ['sight', s.cat === 'nature' ? 'Nature' : 'Attraction', null, 'family', 'ps'];
  let ages = k[4].split(''), agesText = null;
  // 설명에 나이가 적혀 있으면 종류 기본값 대신 그걸 따라요 ("for ages 0-6", "ages 4 and up")
  const am = /\bages? (\d+)\s*[-–]\s*(\d+)/i.exec(s.summary), au = /\bages? (\d+) and up/i.exec(s.summary);
  if (am || au) {
    const lo = +(am || au)[1], hi = am ? +am[2] : 12, fit = ['b', 'p', 's'].filter(a => a === 'b' ? lo <= 2 : a === 'p' ? lo <= 5 && hi >= 3 : hi >= 5);
    if (fit.length) { ages = fit; agesText = au && !am ? `Ages ${lo}+` : `Ages ${lo}–${hi}`; }
  }
  const tags = [/^free/i.test(s.price || '') ? 'Free' : s.price ? 'Paid' : null, s.env === 'indoor' ? 'Indoor' : s.env === 'outdoor' ? 'Outdoor' : 'Indoor & outdoor', k[1]];
  // 설명에 나온 시설도 태그로 (공원의 놀이터·물놀이)
  if (/a playground/.test(s.summary) && k[0] !== 'play') tags.push('Playground');
  if (/a spray park/.test(s.summary) && k[0] !== 'water') tags.push('Spray park');
  if (/washrooms/.test(s.summary)) tags.push('Washrooms');
  { const fa = fx(s.id) && fx(s.id).amenities; if (fa) { if (fa.changing === true) tags.push('Changing table'); } }
  { const st = ((fx(s.id) || {}).amenities || {}).stroller; if (st === 'yes' || (st !== 'no' && st !== 'partial' && strollerRule(s, k[0]))) tags.push('Stroller OK'); }
  // 공원에 놀이터가 있으면 아이 중심 활동에도 맞아요
  const purpose = k[0] === 'park' ? (/a playground|a spray park/.test(s.summary) || s.play ? 'both' : 'family') : k[3];
  const mins = (() => { const m = /(\d+)(?:–(\d+))? hrs?/.exec(s.time || ''); return /half day|full day/i.test(s.time || '') ? [3, 5] : m ? [+m[1], +(m[2] || m[1])] : [1, 2]; })();
  return (s._kp = { kind: k[0], label: k[1], purpose, ages, agesText: agesText || (ages.length === 3 ? 'Ages 0–12' : `Ages ${AGE_LABEL[ages[0]].split('–')[0]}–${AGE_LABEL[ages[ages.length - 1]].split('–')[1]}`), tags: tags.filter(Boolean), hours: mins });
}
// 카테고리 드롭다운: 장소 종류(kidProfile().kind)를 묶은 그룹 (사용자 요청, 2026-10-14). 지도 핀 색은 예전 CATS(nature/city)를 그대로 써요
const CAT_GROUPS = {
  // 핀 색 (2026-11-16 디자인 정리): Tailwind 원색 대신 채도를 낮춘 밴쿠버 색. 공원=이끼, 트레일·해변=유목, 농장=올리브, 수영·스케이트=빙하 물빛, 박물관·도서관=저녁 안개 보라, 쇼핑=베리, 실내 놀이·체험=삼나무 껍질
  // 핀 색 (2026-11-19, 사용자: 색약이라 구별이 안 돼요 → 의미 있는 색으로): 장소가 뭔지 떠오르는 색. 공원 = 초록, 트레일·해변 = 모래, 농장 = 갈색, 물·얼음 = 하늘색, 박물관·도서관 = 보라,
  // 실내 놀이·놀이기구 = 주황, 미술 = 주홍, 쇼핑 = 분홍. 색약이어도 구별되게 밝기를 크게 다르게 하고(밝은 색엔 진한 아이콘 ink), 아이콘 모양이 1차 구별
  // 정원도 공원과 같이 (사용자 요청, 2026-10-21). 트레일도 놀이터·공원과 같은 종류로, 해변은 따로 (사용자 요청, 2026-11-23)
  playground: { label: 'Park, playground & trail', color: '#2E8B3E', ink: '#fff', kinds: ['play', 'water', 'park', 'garden', 'trail'] },
  // 키 'outdoors'는 예전 링크(?cat=outdoors)가 깨지지 않게 그대로 두고, 이제 해변·호수만
  outdoors:   { label: 'Beach & lake', color: '#D2B07A', ink: '#1f2328', kinds: ['beach'] },
  pool:       { label: 'Pool', color: '#56B4E9', ink: '#1f2328', kinds: ['pool'] },
  museum:     { label: 'Museum', color: '#6A4C93', ink: '#fff', kinds: ['museum', 'aquarium'] },
  mall:       { label: 'Mall & shops', color: '#CC79A7', ink: '#1f2328', kinds: ['mall', 'shop'] },
  indoor:     { label: 'Indoor play', color: '#E69F00', ink: '#1f2328', kinds: ['indoorplay', 'gym', 'trampoline', 'active', 'games', 'arcade', 'minigolf'] },
  farm:       { label: 'Farm & animals', color: '#7A4A1E', ink: '#fff', kinds: ['farm', 'pumpkin', 'berry', 'birds', 'salmon'] },
  sports:     { label: 'Skating & sports', color: '#56B4E9', ink: '#1f2328', kinds: ['rink', 'wheels', 'golf'] },
  library:    { label: 'Library & rec centre', color: '#6A4C93', ink: '#fff', kinds: ['library', 'rec'] },
  arts:       { label: 'Arts & crafts', color: '#D55E00', ink: '#fff', kinds: ['arts'] },
  fun:        { label: 'Rides & attractions', color: '#E69F00', ink: '#1f2328', kinds: ['rides', 'hologram', 'sight'] }
};
// 장소 종류 선 아이콘 (2026-11-19, 사용자: 이모지를 흰색으로 바꾸니 무슨 장소인지 안 보여요): 지도 핀·칩·카드 종류 표시에 같은 흰 선 아이콘을 써요
const TYPE_ICONS = {
  playground: '<path d="M12 22v-6"/><path d="M12 16c-4 0-6.5-2.5-6.5-5.5S8 5 12 2c4 3 6.5 5.5 6.5 8.5S16 16 12 16z"/>',
  outdoors: '<path d="M3 11a9 7 0 0 1 18 0z"/><path d="M12 11v9"/><path d="M3 21h18"/>',   // 해변: 비치 파라솔 (트레일 산 모양에서 바꿈. 물결은 수영장 아이콘과 헷갈려서)
  pool: '<circle cx="12" cy="6" r="2"/><path d="M2 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>',
  museum: '<path d="M2 9l10-6 10 6z"/><path d="M5 9v10M9.5 9v10M14.5 9v10M19 9v10"/><path d="M3 21h18"/>',
  mall: '<path d="M5 8h14l-1.2 13H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  indoor: '<rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><rect x="8" y="3" width="8" height="8" rx="1"/>',
  farm: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/><path d="M9 15l6 6M15 15l-6 6"/>',
  sports: '<path d="M6 3h4v7l6 2.2c2 .7 3 1.8 3 3.3V17H6z"/><path d="M3 21h18"/><path d="M9 17v4M16 17v4"/>',
  library: '<path d="M2 5c3-1.2 7-1.2 10 1 3-2.2 7-2.2 10-1v14c-3-1.2-7-1.2-10 1-3-2.2-7-2.2-10-1z"/><path d="M12 6v14"/>',
  arts: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.2-1-1.6-1-2.6 0-1 .9-1.5 2-1.5h2a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="10" cy="7.2" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>',
  fun: '<circle cx="12" cy="10" r="7"/><path d="M12 3v14M5 10h14M7 5l10 10M17 5L7 15"/><path d="M8 21l4-4 4 4"/>',
  events: '<path d="M12 3.6l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.6l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  market: '<path d="M3 10h18l-2 10H5z"/><path d="M8 10l4-6 4 6"/><path d="M9 14v3M12 14v3M15 14v3"/>',
  all: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  // 이번 주 칩 (예전 "Hot this week" 불꽃 → 달력, 2026-11-20: 과장된 말 대신 담백하게)
  hot: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15h3"/>',
};
const typeIcon = (key, size = 14) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex:none">${TYPE_ICONS[key] || TYPE_ICONS.fun}</svg>`;
// 긴급 연락처 (지도 밑 Safety & emergency info). 2026-11-19에 공식 출처에서 확인했어요. 바뀌면 여기만 고쳐요
const SAFETY = {
  checked: '2026-11-19',
  poison: { local: '604-682-5050', free: '1-800-567-8911' },
  policeFinder: 'https://ecomm911.ca/non-emergency-services/',
  bcch: { address: '4500 Oak St, Vancouver', maps: "BC Children's Hospital Emergency Department, Vancouver" },
  sources: {
    numbers: [['HealthLink BC', 'https://www.healthlinkbc.ca/healthlink-bc-8-1-1-services'], ['BC Drug & Poison Information Centre', 'https://www.dpic.org/contact'], ['E-Comm 911', 'https://ecomm911.ca/non-emergency-services/'], ['BC Children’s Hospital', 'https://bcchildrens.ca/clinics-services/emergency-department']],
    missing: [['RCMP BC', 'https://rcmp.ca/en/bc/contact/report-missing-persons'], ['BC Government', 'https://www2.gov.bc.ca/gov/content/safety/public-safety/missing-persons']]
  }
};// 장소 창 섹션 제목: 모든 섹션이 같은 글꼴·크기·색 (사용자, 2026-11-19)
const MODAL_H3 = 'text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100';
const KIND_GROUP = {}; Object.entries(CAT_GROUPS).forEach(([g, v]) => v.kinds.forEach(k => { KIND_GROUP[k] = g; }));
const kindGroup = s => KIND_GROUP[kidProfile(s).kind] || 'fun';
const groupColor = s => CAT_GROUPS[kindGroup(s)].color;
const groupInk = s => CAT_GROUPS[kindGroup(s)].ink || '#fff';
// 행사 = 진한 회색(거의 검정), 마켓 = 노랑 (둘 다 장소 색과 겹치지 않게)
const EV_PIN = { events: { color: '#1f2328', ink: '#fff' }, market: { color: '#F0E442', ink: '#1f2328' } };
// 행사·마켓 아이콘: 지도 핀과 같은 색 동그라미 + 흰(마켓은 진한) 선 아이콘 (2026-11-20: 이모지 아이콘을 사이트 아이콘으로)
const evDot = (market, size = 28) => { const p = EV_PIN[market ? 'market' : 'events']; return `<span class="dark:ring-1 dark:ring-white/40" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${p.color};color:${p.ink}">${typeIcon(market ? 'market' : 'events', Math.round(size * 0.55))}</span>`; };
// 카테고리 드롭다운 항목 ('all' 제외): 아이 동반 장소가 하나라도 있는 그룹만, 그리고 행사
const catOptions = () => [...Object.keys(CAT_GROUPS).filter(g => SPOTS.some(s => isKid(s) && kindGroup(s) === g)), 'events'];
// "Vancouver classic": 이미 많은 사람이 알고 좋아하는 곳. 데이터의 gem과 검색량 상위(isClassic)를 합쳤어요
// gem은 추가할 때 평점 4.6+·리뷰 300+ 였던 곳이지만, 2026-11-22부터 매달 평점을 다시 재지 않아요 (Google 무료 한도). 그래서 숫자는 화면에 쓰지 않아요
const CLASSIC = { label: 'Vancouver classic', criteria: 'A local favourite that plenty of people already know and love, or one of the most searched places in BC.' };
// 🧸 Kids 필터: 아이 동반 장소(family: true, 놀이터·수영장·몰·농장 등)와 아이랑 가기 좋은 곳(kids: true)만 남겨요
const KIDS_TAG = "Playgrounds, spray parks and pools built for kids, plus places Google marks as good for children or where Google reviews (4.0+ rating, 50+ reviews) say it's great for families.";
const isVanClassic = s => !!s.gem || isClassic(s);
// 모달의 "왜 골랐나" 정보: 히든젬 > 아이 동반. 해당 없으면 null
function pickOf(s) {
  if (s.gem) return { label: CLASSIC.label, short: 'Local favourite', heading: "Why it's a Vancouver classic", criteria: CLASSIC.criteria };
  if (isClassic(s)) return { label: CLASSIC.label, short: 'Among the most searched', heading: "Why it's a Vancouver classic", criteria: CLASSIC.criteria };
  if (s.family) return { label: 'Kid-friendly', short: 'Google 4.0+ · 50+ reviews', heading: "Why it's kid-friendly", criteria: KIDS_TAG };
  if (s.kids) return { label: 'Kid-friendly', short: 'Good for children', heading: "Why it's kid-friendly", criteria: KIDS_TAG };
  if (s.play) return { label: 'Kid-friendly', short: 'A place built for kids', heading: "Why it's kid-friendly", criteria: KIDS_TAG };
  return null;
}
// play: 놀이터·물놀이장·어린이 수영장처럼 아이를 위해 만든 시설 (리뷰가 적어도 아이랑 갈 곳이에요)
// notKid: 리뷰에 아이 관련 단어가 3번 미만이고 예외(공식 아이 정보 등)도 없는 곳 (tools/kid-words.ps1)
const isKid = s => !s.notKid && (!!s.kids || !!s.family || !!s.play);
// 먹거리 "지금 먹기 좋은 곳": 비·추운 날엔 국물 요리, 맑고 따뜻한 날엔 아이스크림·파티오 (이름·설명으로 판단)
// ── 검색창 (1단계: 규칙으로 질문 해석) ──
// 질문 속 단어 → 키워드(장소 이름·설명에서 찾을 말). [키, 보여줄 이름, 질문에서 찾을 패턴, 장소에서 찾을 패턴]
const SEARCH_KW = [
  ['playground', 'Playgrounds', /playground|slide/i, /playground|play tower|tot/i],
  ['water', 'Water play', /spray|splash|water ?park|water play|swim|pool/i, /spray|splash|water|pool|swim|beach/i],
  ['bike', 'Biking', /bike|bicycle|cycling|pump ?track|bmx/i, /bike|pump track|bmx|cycling/i],
  ['hike', 'Hikes & trails', /hike|hiking|trail/i, /hike|trail|walk|forest|mountain|canyon|lookout/i],
  ['beach', 'Beaches', /beach|ocean|seawall/i, /beach|seawall|ocean|bay\b|waterfront/i],
  ['museum', 'Museums & galleries', /museum|gallery|\bart\b/i, /museum|gallery|art\b|exhibit/i],
  ['farm', 'Farms & animals', /farm|animal|petting/i, /farm|animal|goat|pony/i],
  ['garden', 'Gardens', /garden|flower/i, /garden|botanical|flower/i],
  ['indoorplay', 'Indoor play', /trampoline|climb|indoor play|play ?(centre|center|cafe)/i, /trampoline|climb|play cent|play caf|indoor play/i],
  ['pumpkin', 'Pumpkin patches', /pumpkin|halloween/i, /pumpkin|halloween/i],
  ['views', 'Views', /\bviews?\b|sunset|lookout/i, /view|lookout|sunset|gondola|summit/i],
];
// 질문 속 조건 → 기존 필터
const SEARCH_INTENT = {
  near: /\bnear|nearby|close ?by|around (me|here)|walking/i,
  now: /\bnow\b|right now|open\b|tonight/i,
  kids: /\bkid|child|children|family|families|toddler|baby/i,
  free: /\bfree\b|no cost/i,
  indoor: /indoor|rain|rainy/i,
  explore: /activit|things to do|place to go|outing/i,
  // 날짜 계획 (주말·내일)
  weekend: /\bweekend\b/i, sat: /\bsaturday\b/i, sun: /\bsunday\b/i, tomorrow: /\btomorrow\b/i, today: /\btoday\b/i,
};
// ── 검색창 2단계: AI (worker/ai-search.js, Claude Haiku 4.5) ──
// ── 부모 리뷰 (Firebase: 구글 로그인 + Firestore) ──
// Firebase 콘솔 > 프로젝트 설정 > 웹 앱의 firebaseConfig를 넣으면 리뷰가 켜져요 (이 값은 공개돼도 괜찮아요. 보안은 firestore.rules가 지켜요)
// 비어 있으면(null) 리뷰 칸을 아예 보여주지 않아요
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDshlxNn9eFahogBeLGrxvtMwy_ck72Xuc',
  authDomain: 'spotmate-ed31a.firebaseapp.com',
  projectId: 'spotmate-ed31a',
  storageBucket: 'spotmate-ed31a.firebasestorage.app',
  messagingSenderId: '530281390361',
  appId: '1:530281390361:web:35da5ea31ff5143ec76588',
};
const FB_VER = '10.12.2';
const REVIEW_MAX = 600;
// ── 장소 제보 (2026-11-22): About 폼에서 "Suggest a place"를 고르면 지역·링크·사진까지 받아 Firestore "suggestions"에 저장해요 ──
// Firebase가 무료(Spark) 요금제라 Storage를 못 써요. 그래서 사진은 브라우저에서 줄인 JPEG(data URL)로 문서 안에 같이 넣어요 (문서 한도 1MiB)
// 제보는 사이트에 바로 나오지 않아요. 운영자(ADMIN_UID)만 About 탭 #suggestions 에서 읽고 지울 수 있어요 (firestore.rules)
const ADMIN_UID = '94qUVledUwZccG5aMzxUAf7GyM03';
const PHOTO_MAX = 650000;   // data URL 글자 수 (firestore.rules 의 700000 안쪽)
async function shrinkPhoto(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error('not-image');
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) {   // 일부 브라우저는 createImageBitmap 옵션을 몰라요 → <img>로 읽어요 (HEIC처럼 못 읽는 형식은 여기서 실패)
    const url = URL.createObjectURL(file);
    try { img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }); }
    catch (e2) { throw new Error('unreadable'); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  for (const [side, q] of [[1280, 0.82], [1280, 0.7], [1024, 0.7], [900, 0.6], [720, 0.55]]) {
    const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const out = c.toDataURL('image/jpeg', q);
    if (out.length <= PHOTO_MAX) return out;
  }
  throw new Error('too-big');
}
// Cloudflare Worker 주소. 비어 있으면 AI 없이 위 규칙으로만 해석해요. API 키는 Worker에만 있어요
const AI_SEARCH_URL = '';
// Worker가 돌려준 필터 → parseQuery와 같은 모양. 실패하거나 8초가 지나면 null (규칙 검색으로 대신해요)
async function aiParseQuery(q) {
  const now = new Date().toLocaleString('en-US', { timeZone: TZ, weekday: 'long', hour: 'numeric', minute: '2-digit' });
  let res;
  try { res = await fetch(AI_SEARCH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, now }), signal: AbortSignal.timeout(8000) }); }
  catch (e) { return null; }
  if (!res.ok) return null;
  const r = await res.json().catch(() => null);
  if (!r || !r.page) return null;
  const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const kw = [
    ...(r.keys || []).map(k => SEARCH_KW.find(x => x[0] === k)).filter(Boolean).map(k => ({ key: k[0], label: k[1], re: k[3] })),
    ...(r.words || []).filter(w => /^[a-z][a-z' -]{1,30}$/i.test(w)).map(w => ({ key: 'w:' + w.toLowerCase(), label: `“${w}”`, re: new RegExp(esc(w), 'i') })),
  ];
  return {
    kw, view: 'list', cat: 'all',
    near: !!r.near, now: !!r.now, kids: !!r.kids, free: !!r.free, indoor: !!r.indoor,
    place: ORIGINS[r.place] ? r.place : '', when: ['today', 'tomorrow', 'weekend', 'sat', 'sun'].includes(r.when) ? r.when : '', say: String(r.say || '').slice(0, 120),
  };
}
function parseQuery(q) {
  const p = { kw: SEARCH_KW.filter(k => k[2].test(q)).map(k => ({ key: k[0], label: k[1], re: k[3] })) };
  for (const [k, re] of Object.entries(SEARCH_INTENT)) p[k] = re.test(q);
  p.view = 'list'; p.cat = 'all';
  // "playground near me" → 카테고리도 Playground & park, "garden" → Garden (둘 다 있으면 All)
  { const cats = new Set(p.kw.filter(k => k.key === 'playground' || k.key === 'garden').map(k => k.key)); if (cats.size === 1) p.cat = [...cats][0]; }
  // 지역 이름: "in Coquitlam" → 위치 필터 (지역 이름은 키워드 찾기에서 빼요)
  const place = SEARCH_PLACES.find(([re]) => re.test(q));
  p.place = place ? place[1] : '';
  if (place) q = q.replace(place[0], ' ');
  // 페이지를 정할 단서가 있었는지 (없으면 지금 보던 페이지에 머물러요)
  p.viewSet = !!(p.kw.length || p.kids || p.explore || p.free || p.indoor);
  // 알아들은 게 없으면 영어 단어(3글자 이상)를 그대로 이름·설명에서 찾아요
  if (!p.kw.length && !Object.keys(SEARCH_INTENT).some(k => p[k])) {
    const words = (q.match(/[a-z][a-z'’-]{2,}/gi) || []).filter(w => !SEARCH_STOP.test(w));
    p.kw = words.map(w => ({ key: 'w:' + w.toLowerCase(), label: `“${w}”`, re: new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }));
    p.unused = [];
  } else {
    // 알아들은 말을 지우고 남은 단어 = 쓰지 않은 말 ("vegan tacos"의 vegan). 화면에 "Not used"로 알려줘요
    let rest = q;
    [...SEARCH_KW.map(k => k[2]), ...Object.values(SEARCH_INTENT)].forEach(re => { rest = rest.replace(new RegExp(re.source, 'gi'), ' '); });
    p.unused = [...new Set((rest.match(/[a-z][a-z'’-]{2,}/gi) || []).filter(w => !SEARCH_STOP.test(w)).map(w => w.toLowerCase()))];
  }
  return p;
}
// 검색에서 뜻이 없는 말 (키워드로 찾지도, "Not used"로 알리지도 않아요)
const SEARCH_STOP = /^(the|and|for|with|without|near|some|something|what|where|which|place|places|good|best|great|nice|cool|fun|want|wanna|find|show|me|recommend|this|that|these|thing|things|spot|spots|somewhere|looking|look|any|anything|can|could|would|should|will|get|try|like|around|area|day|days|time|let|lets|let's|need|please|who|how|are|you|your|our|there|here|from|out|into|all|also|just|really|very|more|most|next|kind|stuff|visit|going|has|have|not|but|its|it's|off|was|one|two|top|go|to|do|in|at|on|of|a|an|is|it|my|we|us|or|up|some|lot|lots|family's|friends?|date|with)$/i;
// 장소에서 키워드를 찾을 글: 이름·설명·할 거리·팁
const searchText = s => { const g = GUIDES[s.id] || {}; return [s.name, s.summary, ...(g.do || []), ...(s.tips || [])].join(' '); };
const hasTrend = s => Array.isArray(s.trend);
// 이번 달 검색량이 이 이상이면 누구나 아는 명소(Classic)로 보고, 배지를 달아요 (목록에선 다른 곳과 함께 보여줘요)
const CLASSIC_MIN = 40;
const isClassic = s => hasTrend(s) && s.trend[2] >= CLASSIC_MIN;
// 처음 본 지 이 기간이 안 된 스팟은 "New since your last visit"으로 표시해요
const NEW_DAYS = 14;
// ── 평소 대비 증가율 (data/trends-weekly.json) ──
// 평소 = 직전 4주(마지막 완결 4주) 주간 검색량 평균(series), 최근 = 마지막 RECENT_DAYS일의 일간 검색량 평균(daily).
// Trends는 요청마다 척도가 달라서, 주간·일간이 겹치는 주들로 비율(k)을 구해 일간 값을 주간 척도로 바꿔 비교해요.
// 장소마다 따로 조회한 값이라 장소끼리 척도는 달라도 비율은 비교할 수 있어요.
// 검색량이 너무 적으면(0인 주가 많으면) 비율이 튀어서 계산하지 않아요.
// 일간 값의 0은 "검색이 없었다"가 아니라 "양이 적어 비워 둔 날"이라, 0이 낀 주·날은 계산에서 빼요.
const RISE_MIN_WEEKS = 40;   // 12개월 중 검색량이 0이 아닌 주가 이만큼은 있어야 해요
const BASE_WEEKS = 4;        // "평소"로 보는 직전 주 수 (12개월 평균은 여름 성수기 때문에 가을·겨울엔 대부분 "평소보다 적음"이 돼요)
// 평소는 4주의 평균이 아니라 중앙값: 한 주만 튀어도(예: 27, 37, 6, 30) 배율이 크게 부풀지 않게
const RECENT_DAYS = 3;       // "최근"으로 보는 날 수 (완결된 날만)
const RISING_MIN = 1.05;     // 평소보다 5% 이상 많이 검색되면 "Rising"
const NOW_MIN = 1;           // "지금 가 볼 이유" 점수가 이 이상이면 순위를 매겨요 (매주 열리는 마켓 하나만으로는 안 돼요)
const DAY = 864e5, isoDay = t => new Date(t).toISOString().slice(0, 10), dayMs = iso => Date.parse(iso + 'T00:00:00Z');
function riseOf(sr, dy, weekThrough) {
  if (!sr || !Array.isArray(sr.v) || !dy || !Array.isArray(dy.v) || !weekThrough) return null;
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const w = sr.partial ? sr.v.slice(0, -1) : sr.v.slice();
  if (w.length < 26 || w.filter(x => x > 0).length < RISE_MIN_WEEKS) return null;
  const d = dy.partial ? dy.v.slice(0, -1) : dy.v.slice();
  const r = d.slice(-RECENT_DAYS);
  if (r.length < RECENT_DAYS || r.some(x => !(x > 0))) return null;
  const d0 = dayMs(dy.d0), wEnd = dayMs(weekThrough);
  // 일간 값이 7일 모두 0이 아닌 주들로 척도 비율 k = Σ주간값 ÷ Σ(그 주 일간 평균)
  let sw = 0, sd = 0, n = 0;
  for (let j = w.length - 1; j >= 0; j--) {
    const end = wEnd - (w.length - 1 - j) * 7 * DAY, a = Math.round((end - 6 * DAY - d0) / DAY), b = Math.round((end - d0) / DAY);
    if (a < 0) break;
    if (b >= d.length) continue;
    const wk = d.slice(a, b + 1);
    if (!(w[j] > 0) || wk.some(x => !(x > 0))) continue;
    sw += w[j]; sd += avg(wk); n++;
  }
  if (n < 1 || sd <= 0) return null;
  const b4 = w.slice(-BASE_WEEKS);
  if (b4.some(x => !(x > 0))) return null;
  const m = b4.slice().sort((x, y) => x - y), base = (m[1] + m[2]) / 2, recent = avg(r) * sw / sd;
  return base > 0 ? Math.round(recent / base * 100) / 100 : null;
}
// 평소보다 많이 검색되는 이유: trends-weekly.json의 notes[스팟 id] = { why, rising: [최근 7일 급상승 연관 검색어] }
let RISE_NOTES = {};
// TRENDS_ON: "평소보다 N배 검색" 표시와 그걸 이유로 한 순위. 아직 데이터가 적어서 꺼 둬요 (true로 바꾸면 돌아와요)
const TRENDS_ON = false;
const isRising = s => TRENDS_ON && s.rise != null && s.rise >= RISING_MIN;
// 5% 차이도 보이게, 2배 미만이면 소수점 둘째 자리까지
const fmtRise = r => `${r < 2 ? r.toFixed(2) : r.toFixed(1)}×`;
// 카드·모달용 문구: 평소와 거의 같으면(±5%) 배율 대신 "About its usual"
const riseText = (r, suffix) => Math.abs(r - 1) < 0.05 ? `About its usual ${suffix}` : `${fmtRise(r)} its usual ${suffix}`;
const TF = { today: { label: 'Today', i: 0 }, week: { label: 'This week', i: 1 }, month: { label: 'This month', i: 2 } };
const WEATHER = { sunny: { label: 'Sunny' }, cloudy: { label: 'Cloudy' }, rain: { label: 'Rain' } };
const ENV = { indoor: 'Indoor', outdoor: 'Outdoor', both: 'Indoor + outdoor' };
// 위치 기반 반경 필터 옵션 (km). 'any'는 거리 제한 없음
// 반경: 200 m는 직장인이 걸어서 가는 거리
const RADII = [0.2, 2, 5, 10, 25, 'any'];
const radiusLabel = r => r === 'any' ? 'Any' : r < 1 ? `${Math.round(r * 1000)} m` : `${r} km`;
// 거리: 1 km 미만은 m와 걸어서 몇 분 (직선거리 기준, 분당 80 m), 그 이상은 km
const fmtDist = d => d < 1 ? `${Math.max(10, Math.round(d * 100) * 10)} m · ~${Math.max(1, Math.round(d * 1000 / 80))} min walk` : `${d.toFixed(1)} km`;
// 가장 가까운 스팟이 이보다 멀면 메트로 밴쿠버 밖으로 보고 다운타운 기준으로 바꿔요
const OUT_OF_AREA_KM = 60;
const ORIGINS = {
  downtown:  { label: 'Downtown',        lat: 49.2827, lng: -123.1207 },
  northvan:  { label: 'North Vancouver', lat: 49.3200, lng: -123.0724 },
  burnaby:   { label: 'Burnaby',         lat: 49.2488, lng: -122.9805 },
  richmond:  { label: 'Richmond',        lat: 49.1666, lng: -123.1336 },
  newwest:   { label: 'New Westminster', lat: 49.2057, lng: -122.9110 },
  coquitlam: { label: 'Coquitlam',       lat: 49.2838, lng: -122.7932 },
  surrey:    { label: 'Surrey',          lat: 49.1913, lng: -122.8490 },
  delta:     { label: 'Delta',           lat: 49.0847, lng: -123.0587 },
  langley:   { label: 'Langley',         lat: 49.1044, lng: -122.6600 },
  mapleridge:{ label: 'Maple Ridge',     lat: 49.2194, lng: -122.5984 },
  abbotsford:{ label: 'Abbotsford',      lat: 49.0504, lng: -122.3045, r: 8 },
  chilliwack:{ label: 'Chilliwack',      lat: 49.1579, lng: -121.9514, r: 8 },
  // 검색 전용 (드롭다운에는 고른 경우에만 보여요). r = 검색으로 골랐을 때 반경(km)
  portcoquitlam: { label: 'Port Coquitlam', lat: 49.2625, lng: -122.7811, extra: true },
  portmoody:  { label: 'Port Moody',      lat: 49.2838, lng: -122.8317, extra: true },
  westvan:    { label: 'West Vancouver',  lat: 49.3286, lng: -123.1602, extra: true },
  whiterock:  { label: 'White Rock',      lat: 49.0253, lng: -122.8026, extra: true },
  southsurrey:{ label: 'South Surrey',    lat: 49.0470, lng: -122.7780, extra: true },
  pittmeadows:{ label: 'Pitt Meadows',    lat: 49.2210, lng: -122.6890, extra: true },
  tsawwassen: { label: 'Tsawwassen',      lat: 49.0170, lng: -123.0830, extra: true },
  steveston:  { label: 'Steveston',       lat: 49.1250, lng: -123.1830, extra: true, r: 2 },
  fortlangley:{ label: 'Fort Langley',    lat: 49.1680, lng: -122.5790, extra: true, r: 2 },
  kitsilano:  { label: 'Kitsilano',       lat: 49.2684, lng: -123.1683, extra: true, r: 2 },
  mountpleasant: { label: 'Mount Pleasant', lat: 49.2630, lng: -123.1007, extra: true, r: 2 },
  eastvan:    { label: 'East Vancouver',  lat: 49.2700, lng: -123.0695, extra: true, r: 5 },
  deepcove:   { label: 'Deep Cove',       lat: 49.3290, lng: -122.9500, extra: true, r: 2 },
  ubc:        { label: 'UBC',             lat: 49.2606, lng: -123.2460, extra: true, r: 2 }
};
// 검색어 속 지역 이름 → ORIGINS 키. 긴 이름(Port Coquitlam, North/West Vancouver, South Surrey)을 먼저 찾아요
const SEARCH_PLACES = [
  [/\bport ?coquitlam\b|\bpoco\b/i, 'portcoquitlam'], [/\bport ?moody\b/i, 'portmoody'],
  [/\bnorth ?van(couver)?\b|\bnorth shore\b|\blonsdale\b/i, 'northvan'], [/\bwest ?van(couver)?\b|\bambleside\b|\bdundarave\b/i, 'westvan'],
  [/\bsouth ?surrey\b/i, 'southsurrey'], [/\bwhite ?rock\b/i, 'whiterock'], [/\bpitt meadows\b/i, 'pittmeadows'],
  [/\btsawwassen\b/i, 'tsawwassen'], [/\bsteveston\b/i, 'steveston'], [/\bfort langley\b/i, 'fortlangley'],
  [/\bkits(ilano)?\b/i, 'kitsilano'], [/\bmount pleasant\b|\bmain st(reet)?\b/i, 'mountpleasant'], [/\beast van(couver)?\b|\bcommercial dr(ive)?\b/i, 'eastvan'],
  [/\bdeep cove\b/i, 'deepcove'], [/\bubc\b/i, 'ubc'],
  [/\bdowntown\b|\byaletown\b|\bgastown\b|\bwest end\b|\bcoal harbou?r\b/i, 'downtown'],
  [/\bcoquitlam\b/i, 'coquitlam'], [/\bburnaby\b/i, 'burnaby'], [/\brichmond\b/i, 'richmond'], [/\bnew west(minster)?\b/i, 'newwest'],
  [/\bsurrey\b/i, 'surrey'], [/\bdelta\b|\bladner\b/i, 'delta'], [/\blangley\b/i, 'langley'], [/\bmaple ridge\b/i, 'mapleridge'],
  [/\babbotsford\b|\bmatsqui\b/i, 'abbotsford'], [/\bchilliwack\b|\bsardis\b/i, 'chilliwack'],
];
// 검색으로 고른 지역의 반경: 도시는 5 km, 동네는 2 km (downtown 포함)
// 도시 안내 페이지(window.GUIDE.city)에 해당하는 ORIGINS 키 (없으면 '')
const guideCityKey = () => (window.GUIDE && window.GUIDE.city && Object.keys(ORIGINS).find(k => ORIGINS[k].label === window.GUIDE.city)) || '';
const placeRadius = k => ORIGINS[k].r || (k === 'downtown' ? 2 : 5);

// ───────── 스팟 데이터 ─────────
// data/spots.json에서 불러와요. trend: [오늘, 이번 주, 이번 달] 트렌드 지수
let SPOTS = [];
let DATA_META = { source: '', updatedAt: '', trendNote: '', coordsNote: '' };
let RISE_META = { updatedAt: '', through: '', recentFrom: '', recentThrough: '' };
// "Sep 23–25"처럼 최근 비교 기간을 짧게
const recentLabel = () => {
  const { recentFrom: a, recentThrough: b } = RISE_META;
  if (!a || !b) return 'the last few days';
  return `${shortDate(a)}–${a.slice(0, 7) === b.slice(0, 7) ? +b.slice(8, 10) : shortDate(b)}`;
};
// data/spot-guides.json: 스팟별 할 거리(do), 먹을 것(eat), 준비물(bring). 없는 스팟은 자동 준비물만 보여줘요
let GUIDES = {}, GUIDES_NOTE = '';
// ── 같은 내용이 한 화면(카드·장소 창)에 두 번 나오지 않게 ──
// 규칙: 위에 먼저 나오는 내용(Why go now의 행사·시즌, 장소 설명, 배지)이 우선이고, Tiny Trips tip의 각 줄은
// 핵심 단어(4글자 이상 영어 단어와 숫자, 흔한 말 제외)의 절반 이상이 이미 위에 나왔으면 숨겨요
const DUP_STOP = /^(with|from|that|this|they|their|there|have|your|open|daily|place|until|before|about|also|each|only|more|than|into|over|plus|just|when|what|here|some|kids|check|year|round)$/;
const keyWords = t => new Set((String(t).toLowerCase().match(/[a-z]{4,}|\d+/g) || []).filter(w => !DUP_STOP.test(w)));
const overlapsSeen = (t, seen) => { const w = [...keyWords(t)]; return w.length > 0 && w.filter(x => seen.has(x)).length / w.length >= 0.5; };
// data/spot-notes.json: Tiny Trips tip, 공식 페이지에서 확인한 아이 관련 사실 { id: { items: [...], source } } (리뷰가 아니에요)
// data/spot-facts.json: 입장료·예약·유모차/기저귀/수유·아이 먹거리 (확인한 것만. 모르면 비워 둬요)
let FACTS = {}, FACTS_META = { updatedAt: '' };
const fx = id => FACTS[id] || null;
const LINES3 = '[display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden';
// 장소 창 섹션은 모두 안내서 모양 하나 (2026-11-22, 사용자 선택: 파스텔 상자가 AI 티): 윗줄 + 제목 + 바탕 없는 내용 + 작은 출처 줄.
// 2026-10-04·11-19의 "모든 섹션 같은 모양·같은 제목"은 그대로이고, 상자 바탕색만 없앴어요
const SECTION = 'pt-5 border-t border-slate-200 dark:border-slate-700';
const infoBox = (title, itemsHtml, footerHtml = '', label = '') => `
          <section class="${SECTION}"${label ? ` aria-label="${label}"` : ''}>
            <h3 class="${MODAL_H3}">${title}</h3>
            <ul class="mt-2 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">${itemsHtml.map(x => `<li>${x}</li>`).join('')}</ul>
            ${footerHtml ? `<p class="mt-2 text-xs text-slate-500 dark:text-slate-400">${footerHtml}</p>` : ''}
          </section>`;
let NOTES = {}, NOTES_META = { updatedAt: '', note: '' };
// data/season.json: 시즌 태그(#FallColours 등)와 스팟별 "지금 가야 하는 이유". 오늘(밴쿠버 날짜)이 from~to 안인 태그만 써요
let SEASON = [], SEASON_NOTE = '';
const activeTags = () => { const d = vanDate(0); return SEASON.filter(t => t.from <= d && d <= t.to && t.spots); };
const spotTags = s => activeTags().filter(t => t.spots[s.id]);
// 태그별 색 (카드 사진 모서리 칩 = solid, 목록 위 칩 = soft). 새 태그는 회색 기본값
// 시즌 태그 칩: 시즌마다 다른 색 대신 모두 같은 차분한 칩, 고르면 청록 (2026-11-20, 색은 누를 수 있는 것과 장소 종류에만)
const TAG_CHIP = { solid: 'bg-violet-600 text-white', soft: 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700' };
// 데이터 기준일 → "today", "yesterday", "3 days ago"
// data/parking.json: 스팟 근처 400m 안 주차장 (OpenStreetMap). { id: [{ m, fee?, kind?, name?, customers? }] }
let PARKING = { spots: {}, radius: 400 };
// "What parents say" 요약 (data/parent-says.json, 한두 문장)
let SAYS = {};
// 전용 주소(/spots/<id>/)가 있는 장소 id (build-guides.ps1 이 data/spot-pages.json 으로 만들어요)
let SPOT_PAGES = new Set();
// 거리 주소 (data/addresses.json, tools/fetch-addresses.ps1 이 OpenStreetMap에서 받아요). 장소 창 Location 칸에 써요
let ADDR = {};
// 이번 달 알아둘 소식 (data/news.json): 무료·할인, 건강, 아이 용품 리콜. 공식 출처만, until이 지나면 안 보여요
let NEWS = [];
const PARK_KIND = { surface: 'Surface lot', 'multi-storey': 'Parkade', underground: 'Underground', rooftop: 'Rooftop', street_side: 'Street parking', lane: 'Street parking', layby: 'Pull-out' };
const parkingOf = s => PARKING.spots[s.id];
// 카드용 한 줄: 가장 가까운 주차장 거리와 유료 여부
// data/parking-meters.json: 밴쿠버시 길거리 미터(200m 안) 요금 요약 { id: { n, day, dayMin, dayMax, eve, limit, card } }
let METERS = { spots: {}, radius: 200 };
const money = v => `$${v % 1 ? v.toFixed(2) : v}`;
// 주차 요약: 근처 주차장 중 하나라도 무료면 무료, 유료가 있으면 유료, 모르면 "요금 정보 없음"
// 주차 요약: 밴쿠버시 미터가 있으면 그 정보와 함께 판단해요 ("요금 모름"이라고 한 뒤 미터 요금이 나오는 모순 방지)
function parkSummary(s) {
  const p = parkingOf(s) || [], m = METERS.spots[s.id] && METERS.spots[s.id].day != null;
  if (m) return p.some(x => x.fee === 'no') ? 'Free lot nearby, plus metered street parking' : 'Metered street parking nearby';
  if (!p.length) return s.cat === 'nature' ? 'No lot mapped near this point. Big parks usually have lots at their entrances.' : 'No lot mapped nearby. Street parking or transit may be easiest.';
  // 무료·유료가 섞여 있으면 둘 다 말해요 ("Free parking nearby" 밑에 "Indigo · paid"가 나오는 모순 방지)
  if (p.some(x => x.fee === 'no')) return p.some(x => x.fee === 'yes') ? 'Free and paid parking nearby' : 'Free parking nearby';
  if (p.some(x => x.fee === 'yes')) return 'Paid parking nearby';
  return 'Parking nearby, fee not listed';
}
// 카드용 한 줄 (주차장이 없으면 표시 안 함)
const parkShort = s => {
  const m = METERS.spots[s.id];
  if (m && m.day != null) return `Street meters ~${money(m.day)}/hr`;
  const p = parkingOf(s); if (!p || !p.length) return '';
  return p.some(x => x.fee === 'no') ? (p.some(x => x.fee === 'yes') ? 'Free & paid parking' : 'Free parking') : p.some(x => x.fee === 'yes') ? 'Paid parking' : 'Parking nearby';
};
const parkRate = c => c.replace(/(\d+(?:\.\d+)?)\s*CAD/g, '$$$1').replace(/\s*\/\s*/g, '/');
const parkingUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`parking near ${s.name} BC`);
const ago = iso => { if (!iso) return ''; const d = Math.round((Date.parse(vanDate(0)) - Date.parse(iso)) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
// 장소 종류에서 자동으로 뽑는 준비물 (이름·설명의 단어와 실내/야외로 판단)
function autoBring(s) {
  const n = `${s.name} ${s.summary}`.toLowerCase(), out = [];
  if (/pool|aquatic|water park|waterpark|splash|wave pool|swim/.test(n)) out.push('Swimsuit and towel', 'A change of clothes');
  if (s.env === 'indoor' && /playground|play centre|play center|play area/.test(n)) out.push('Grip socks (most indoor playgrounds ask for them)');
  if (/beach|banks|spit|tidal/.test(n)) out.push('Sunscreen and a hat', 'A beach blanket or towel');
  if (/hike|trail|falls|canyon|crunch|lookout|headwaters|forest|stair/.test(n) && s.env !== 'indoor') out.push('Sturdy shoes with good grip', 'Water and snacks');
  if (/farm/.test(n)) out.push('Shoes or boots that can get muddy');
  if (s.env !== 'indoor') out.push('A rain jacket, since the weather changes fast');
  if (s.env !== 'indoor' && isKid(s)) out.push(out.includes('Water and snacks') ? 'Wipes for the kids' : 'Snacks and wipes for the kids');
  return out;
}

// ───────── 유틸 ─────────
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => SPOTS.find(s => s.id === id);
// placeId가 있으면 Google 지도에서 정확히 그 장소를 열어요
const pid = (k, s) => s.placeId ? `&${k}=${encodeURIComponent(s.placeId)}` : '';
const mapsUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.name + ' BC') + pid('query_place_id', s);
const dirUrl = s => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(s.name + ' BC') + pid('destination_place_id', s);
// 대중교통 길찾기 (구글 지도 링크만, 2026-11-23 사용자: 장소 창 지도에서 대중교통으로 어떻게 가는지 찾을 수 있게)
const transitUrl = s => dirUrl(s) + '&travelmode=transit';
const infoUrl = s => 'https://www.google.com/search?q=' + encodeURIComponent(s.name + ' Vancouver');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
function km(a, b) {
  const R = 6371, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// "오늘"·영업 여부는 보는 사람 기기가 아니라 밴쿠버 시간 기준
const TZ = 'America/Vancouver';

// ───────── 행사 (파머스 마켓, 축제) ─────────
// data/events.json: schedule = { from, to, weekdays?(0=일), start?, end?, hoursText? }
let EVENTS = [];
let EVENTS_META = { updatedAt: '', note: '' };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// sale: 유명 브랜드 웨어하우스·팩토리 세일, popup: 팝업·박람회처럼 며칠만 열리는 행사
const EVENT_TYPES = { market: 'Farmers market', festival: 'Festival', seasonal: 'Seasonal', sale: 'Warehouse sale', popup: 'Pop-up & show' };
// 어른 위주 행사(맥주 축제, 샘플 세일, 영화제 등)에 붙이는 표시: 보여주되 부모용이라고 윙크로 알려줘요 (events.json의 forParents)
// 태그는 한 가지 차분한 스타일 (2026-11-20, AI 티 줄이기: 색깔 태그가 너무 많았어요). 색은 장소 종류 점과 리콜 경고에만
const TAG_NEUTRAL = 'border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300';
const TAG_PILL = 'font-sans inline-block align-middle whitespace-nowrap px-1.5 py-0.5 rounded-md border text-[11px] font-semibold ' + TAG_NEUTRAL;
const PARENTS_BADGE = '<span class="ml-1 ' + TAG_PILL + '">For parents</span>';
// 바탕이 테마와 상관없이 정해진 곳 (2026-11-21): 지도 팝업은 다크 모드에서도 흰 바탕이라 글자는 늘 진하게, 사진 위 태그는 늘 흰 바탕 (청록은 누를 수 있는 것에만)
const PARENTS_BADGE_POPUP = PARENTS_BADGE.replace(TAG_NEUTRAL, 'border-slate-300 text-slate-600');
const TAG_ON_PHOTO = 'bg-white text-slate-700';
// 카드 이유 박스 제목: 행사 종류·시즌 태그 이름에 맞게 (Coming up 대신)
const EVENT_LABEL = { market: "Market", festival: "Festival", seasonal: "Seasonal", sale: "Warehouse sale", popup: "Pop-up" };
const eventLabel = ev => EVENT_LABEL[ev.type] || "Event";
const tagLabel = t => String(t.label || "").replace(/([a-z])([A-Z])/g, "$1 $2") || "Season";
const RARE_EVENT = ['sale', 'popup'];
const REST_STEP = 12;
// Worth going now에 늘 보여줄 추천 수 (이유가 있는 곳이 모자라면 클래식·리뷰 추천으로 채워요)
const TOP_N = 10;
const VAN_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
// 밴쿠버 기준 오늘(+n일) 날짜 'YYYY-MM-DD'
const vanDate = (n = 0) => VAN_DATE.format(new Date(Date.now() + n * 864e5));
const dowOf = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
const shortDate = iso => `${MON[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`;
function occursOn(ev, iso) {
  const s = ev.schedule;
  return iso >= s.from && iso <= s.to && (!s.weekdays || s.weekdays.includes(dowOf(iso)));
}
// 밴쿠버 지금 시각 'HH:MM' (events.json의 end와 같은 형식)
const VAN_HM = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const vanNowHM = () => VAN_HM.format(new Date());
// 오늘부터 days일 안에 열리는 날짜들 (오늘 끝나는 시각이 이미 지났으면 오늘은 빼요)
const upcomingDates = (ev, days) => Array.from({ length: days }, (_, i) => vanDate(i))
  .filter((d, i) => occursOn(ev, d) && !(i === 0 && ev.schedule.end && vanNowHM() >= ev.schedule.end));
function dayLabel(iso) {
  if (iso === vanDate(0)) return 'Today';
  if (iso === vanDate(1)) return 'Tomorrow';
  return `${DOW[dowOf(iso)]}, ${shortDate(iso)}`;
}
// 카드의 "Why go now" 문구: 행사 이름에서 장소 이름을 빼요 (카드 제목과 겹치지 않게)
// "Pumpkin patch at Port Kells Nurseries" → "Pumpkin patch", 장소 이름과 같으면 "Open for the season"
function eventReason(ev, spot, next) {
  // "at Aldor Acres"처럼 장소 이름의 앞부분만 써도 빼요
  const at = /\s+at\s+(.+)$/i.exec(ev.name), spotLc = spot.name.toLowerCase();
  let name = at && spotLc.startsWith(at[1].toLowerCase()) ? ev.name.slice(0, at.index) : ev.name;
  if (name.toLowerCase() === spot.name.toLowerCase()) name = ev.type === 'seasonal' ? 'Open for the season' : (EVENT_TYPES[ev.type] || 'Event');
  return `${dayLabel(next)}: ${name}`;
}
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h >= 12 ? 'pm' : 'am'}`; };
const eventHours = ev => ev.schedule.hoursText || (ev.schedule.start ? `${fmtTime(ev.schedule.start)}–${fmtTime(ev.schedule.end)}` : 'Times vary');
// 2주 넘게 이어지는 행사 (Events 탭의 "Running all season")
const isLongEvent = e => e.type !== 'market' && !!e.schedule.from && !!e.schedule.to && (Date.parse(e.schedule.to) - Date.parse(e.schedule.from)) / 864e5 > 14;
// 행사 줄 맨 앞 날짜 (2026-11-22: 똑같은 별 아이콘 대신): 다음 날짜. 이미 시작한 긴 행사는 "Until" + 끝나는 날. 날짜는 사실이라 본문 글꼴
function eventDate(ev) {
  const until = isLongEvent(ev) && ev.schedule.from <= vanDate(0), iso = until ? ev.schedule.to : ev.next;
  const top = until ? 'Until' : iso === vanDate(0) ? 'Today' : iso === vanDate(1) ? 'Tomorrow' : DOW[dowOf(iso)];
  const [mon, day] = shortDate(iso).split(' ');
  return `<time datetime="${esc(iso)}" class="w-16 shrink-0 text-center leading-none text-slate-900 dark:text-slate-100"><span class="block text-xs font-semibold text-slate-600 dark:text-slate-300">${top}</span> <span class="block mt-1.5 text-2xl font-semibold tabular-nums">${day}</span> <span class="block mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">${mon}</span></time>`;
}
function eventWhen(ev) {
  const s = ev.schedule;
  if (s.weekdays && s.weekdays.length === 1) return `Every ${DOW[s.weekdays[0]]} until ${shortDate(s.to)}`;
  if (s.weekdays) return `${s.weekdays.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(', ')} until ${shortDate(s.to)}`;
  return s.from === s.to ? shortDate(s.from) : `${shortDate(s.from)} – ${shortDate(s.to)}`;
}
// ───────── 영업시간 (OpenStreetMap opening_hours 형식, opening_hours.js로 해석) ─────────
// ── 지도 (Leaflet + OpenStreetMap 지도 타일). 키 없이 무료, 지도 오른쪽 아래에 출처를 표시해요 (CARTO 타일은 이제 키가 필요해서 OSM으로) ──
const LEAFLET = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet';
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
// 메트로 밴쿠버 전체가 보이는 기본 범위
const METRO_BOUNDS = [[48.98, -123.30], [49.42, -121.85]];
let leafletReady = null;
// 예쁜 벡터 지도: OpenFreeMap(키 없이 무료) 스타일을 MapLibre로 그려요. 라이브러리가 안 불러와지면 OSM 기본 타일로 돌아가요
const MAPLIBRE = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl';
const MAPLIBRE_LEAFLET = 'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js';
const VEC_STYLE = { light: 'https://tiles.openfreemap.org/styles/bright', dark: 'https://tiles.openfreemap.org/styles/fiord' };
const VEC_ATTR = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
// 지도를 다시 그릴 때 아직 불러오는 중이던 지도가 지워지면 MapLibre가 AbortError를 내요. 무해해서 콘솔에 안 남겨요
window.addEventListener('unhandledrejection', e => { if (e.reason && e.reason.name === 'AbortError') e.preventDefault(); });
let vecReady;
function loadVector() {
  if (!vecReady) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPLIBRE + '.css'; document.head.appendChild(css);
    vecReady = loadScript(MAPLIBRE + '.js').then(() => loadScript(MAPLIBRE_LEAFLET)).then(() => !!(window.L && L.maplibreGL), () => false);
  }
  return vecReady;
}
// 다크 지도(fiord)엔 가게·공원·버스 정류장 이름(POI) 레이어가 아예 없어요 (사용자, 2026-11-20: 다크 모드에선 버스 정류장·장소 이름이 안 떠요).
// 밝은 지도(bright)의 POI 레이어를 가져와 다크 지도 글자색으로 바꿔 더해요. 두 스타일은 타일·아이콘·글꼴이 같아서 그대로 붙어요
let brightPois;
function addDarkPois(gl) {
  if (!gl) return;
  if (!brightPois) brightPois = fetch(VEC_STYLE.light).then(r => r.json()).then(st => (st.layers || []).filter(l => /^poi_/.test(l.id))).catch(() => []);
  const add = () => brightPois.then(layers => {
    try {
      const style = gl.getStyle(); if (!style) return;
      const before = (style.layers.find(l => /^place_/.test(l.id)) || {}).id;
      layers.forEach(l => {
        if (gl.getLayer(l.id)) return;
        // 버스 정류장은 밝은 지도엔 최소 줌이 없어서 줌아웃해도 다 떠요. 다크 지도에선 밝은 글자가 더 튀어서 (사용자, 2026-11-20) 많이 확대했을 때(16+)만, 좀 더 차분한 색으로
        const transit = l.id === 'poi_transit';
        gl.addLayer({ ...l, ...(transit ? { minzoom: 16 } : {}), paint: { ...l.paint, ...POI_SOFT, 'text-color': transit ? '#8fb0cf' : '#d3dbe6', 'text-halo-color': 'hsla(228,60%,21%,0.8)', 'text-halo-width': 1.2 } }, before);
      });
    } catch (e) { /* 지도가 이미 지워졌으면 그냥 넘어가요 */ }
  });
  if (gl.isStyleLoaded()) add(); else gl.once('load', add);
}
// 장소 창 작은 지도: 구글 지도처럼 밝고 단순하게 (사용자, 2026-11-23). bright 스타일의 색을 바꿔요:
// 연회색 땅, 흰 길(회색 테두리), 노란 고속도로, 연두 공원, 하늘색 물. 동네 구분 색·가게 아이콘·일방통행 화살표·도로 번호판은 숨기고, 버스·전철 정류장은 파란 글자로 보여줘요
function googleLook(gl) {
  try {
    const set = (id, k, v) => { if (gl.getLayer(id)) gl.setPaintProperty(id, k, v); };
    const hide = id => gl.setLayoutProperty(id, 'visibility', 'none');
    (gl.getStyle().layers || []).forEach(l => {
      const id = l.id;
      if (/^(landuse-|poi_r|road_oneway|highway-shield|road_shield|highway-name-path|building-top|landcover-sand|aeroway-)/.test(id)) return hide(id);
      if (/casing$/.test(id) && l.type === 'line') return set(id, 'line-color', /motorway/.test(id) ? '#f2c14e' : '#dadce0');
      if (/^(highway|tunnel|bridge)-(minor|service|link|secondary|trunk|primary)/.test(id) && l.type === 'line') return set(id, 'line-color', '#ffffff');
      if (/motorway/.test(id) && l.type === 'line') return set(id, 'line-color', '#fde293');
      if (/path$/.test(id) && l.type === 'line') return set(id, 'line-color', '#c8ccd0');
      if (/^(highway-name|label_)/.test(id) && l.type === 'symbol') return set(id, 'text-color', '#5f6368');
    });
    set('background', 'background-color', '#f1f3f4');
    ['park', 'landcover-grass', 'landcover-grass-park'].forEach(id => set(id, 'fill-color', '#cdeccb'));
    set('landcover-wood', 'fill-color', '#b9e0b4'); set('landcover-wood', 'fill-opacity', 0.6);
    set('water', 'fill-color', '#aadaff');
    set('building', 'fill-color', '#e3e5e8'); set('building', 'fill-outline-color', '#d6d9dd');
    set('road_area_pier', 'fill-color', '#f1f3f4'); set('road_pier', 'line-color', '#f1f3f4');
    // 버스·전철 정류장: 아이콘은 진하게, 이름은 구글 지도 대중교통 파랑
    if (gl.getLayer('poi_transit')) { set('poi_transit', 'icon-opacity', 1); set('poi_transit', 'text-color', '#1a73e8'); set('poi_transit', 'text-halo-color', '#ffffff'); set('poi_transit', 'text-halo-width', 1.4); }
  } catch (e) { /* 지도가 이미 지워졌으면 넘어가요 */ }
}
// 지도 자체의 가게·정류장 아이콘은 흐리게 (사용자, 2026-11-20: 내 장소 핀이 지도의 가게 핀과 구별이 안 돼요). 이름 글자는 읽히게 조금만 흐려요
const POI_SOFT = { 'icon-opacity': 0.45, 'text-opacity': 0.75 };
function softenPois(gl) {
  if (!gl) return;
  const run = () => { try { (gl.getStyle().layers || []).forEach(l => { if (/^poi_/.test(l.id) && l.type === 'symbol') Object.entries(POI_SOFT).forEach(([k, v]) => gl.setPaintProperty(l.id, k, v)); }); } catch (e) {} };
  if (gl.isStyleLoaded()) run(); else gl.once('load', run);
}
// 큰 지도의 장소·행사 핀: 장소 창 작은 지도와 같은 물방울 모양 (색 = 장소 종류, 흰 테두리, 흰 선 아이콘). 끝(15, 37)이 정확한 위치
const DROP_SIZE = [30, 38], DROP_ANCHOR = [15, 37];
// 묶음 숫자 겹침 풀기 (2026-11-22: 물방울 핀이 커져서 숫자가 가려졌어요). 묶는 거리는 그대로 (사용자, 2026-11-19: 너무 일찍 묶지 않기).
// 숫자는 핀보다 위 층. 숫자끼리는 안 겹치게, 핀 머리·기준점은 덜 가리게 화면에서만 최대 CLUSTER_NUDGE px 옮겨요 (묶음은 여러 곳의 가운데라 정확한 위치가 아니에요)
const CLUSTER_SIZE = 24, CLUSTER_GAP = 9, CLUSTER_NUDGE = 30;
const clusterWidth = n => CLUSTER_SIZE + (String(n).length - 1) * 7;   // +12, +123
function spreadClusters(map, group, origin) {
  if (!map._mapPane || !group._featureGroup) return;
  const nums = [], solid = origin ? [map.latLngToLayerPoint(origin)] : [];
  group._featureGroup.eachLayer(m => {
    if (!m.getLatLng || !m._icon) return;
    const p = map.latLngToLayerPoint(m.getLatLng());
    if (m.getChildCount) nums.push({ el: m._icon, n: m.getChildCount(), w: clusterWidth(m.getChildCount()), x: p.x, y: p.y, ox: p.x, oy: p.y });
    else solid.push({ x: p.x, y: p.y - (DROP_ANCHOR[1] - DROP_ANCHOR[0]) });   // 핀 머리 가운데
  });
  const r = CLUSTER_SIZE / 2 + CLUSTER_GAP;
  nums.forEach(a => { a.near = solid.filter(b => Math.hypot(a.ox - b.x, a.oy - b.y) < r + CLUSTER_NUDGE); });
  for (let step = 0; step < 90; step++) {
    nums.forEach(a => a.near.forEach(b => {
      let x = a.x - b.x, y = a.y - b.y, d = Math.hypot(x, y);
      if (d < .1) { x = 0; y = 1; d = 1; }
      if (d < r) { a.x += x / d * (r - d) * .45; a.y += y / d * (r - d) * .45; }
    }));
    for (let k = 0; k < 3; k++) for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
      const a = nums[i], b = nums[j];
      const sx = (a.w + b.w) / 2, sy = CLUSTER_SIZE;
      let x = (a.x - b.x) / sx, y = (a.y - b.y) / sy, d = Math.hypot(x, y);
      if (d >= 1) continue;
      if (d < .01) { x = .04; y = .02; d = .045; }
      const push = (1 - d) / d / 2;
      a.x += x * push * sx; a.y += y * push * sy; b.x -= x * push * sx; b.y -= y * push * sy;
    }
    nums.forEach(a => {
      const x = a.x - a.ox, y = a.y - a.oy, d = Math.hypot(x, y);
      if (d > CLUSTER_NUDGE) { a.x = a.ox + x / d * CLUSTER_NUDGE; a.y = a.oy + y / d * CLUSTER_NUDGE; }
    });
  }
  nums.forEach(a => { a.el.setAttribute('aria-label', `${a.n} places and events here. Zoom in`); a.el.style.marginLeft = `${a.x - a.ox - a.w / 2}px`; a.el.style.marginTop = `${a.y - a.oy - CLUSTER_SIZE / 2}px`; });
}
const dropPin = (color, ink, key) => `<div class="spot-pin cat drop" style="color:${ink}"><svg class="drop-shape" viewBox="0 0 36 46" width="30" height="38" aria-hidden="true"><path d="M18 1C8.6 1 1 8.4 1 17.6 1 29.5 18 45 18 45s17-15.5 17-27.4C35 8.4 27.4 1 18 1z" fill="${color}" stroke="#fff" stroke-width="2.5"/></svg><span class="drop-ico">${typeIcon(key, 14)}</span></div>`;
// 핀 묶기 (2026-11-19, 사용자: 줌아웃하면 복잡해요): 가까운 핀은 "+N" 동그라미 하나로. 못 불러오면 묶지 않고 그대로 그려요
const CLUSTER = 'https://cdn.jsdelivr.net/npm/leaflet.markercluster@1.5.3/dist/';
let clusterReady = null;
function loadCluster() {
  if (window.L && L.markerClusterGroup) return Promise.resolve(true);
  if (!clusterReady) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = CLUSTER + 'MarkerCluster.css'; document.head.appendChild(css);
    clusterReady = loadScript(CLUSTER + 'leaflet.markercluster.js').then(() => !!(window.L && L.markerClusterGroup), () => false);
  }
  return clusterReady;
}
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  if (!leafletReady) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = LEAFLET + '.css'; document.head.appendChild(css);
    leafletReady = loadScript(LEAFLET + '.js');
  }
  return leafletReady;
}
const OH_LIB ='https://cdn.jsdelivr.net/npm/opening_hours@3.15.0/build/opening_hours.min.js';
const OH_NOMINATIM = { lat: 49.25, lon: -123.1, address: { country_code: 'ca', state: 'British Columbia' } };
// "sunrise-sunset"(해 뜰 때부터 해 질 때까지)인 공원은 시각을 계산하지 않고 그 사실만 보여줘요.
// (opening_hours.js 브라우저 빌드는 이를 06:00-18:00으로 고정해 계산해서, 해석기에 넣지 않아요)
const isDaylight = s => s.hours === 'sunrise-sunset';
const HOURS_NOTE = { osm: 'Hours from OpenStreetMap', web: "Hours from the place's website or listings", citypark: 'Vancouver park hours, 6am–10pm', park: 'Typical park hours, sunrise to sunset', public: 'Public area' };
// 계절 영업시간은 hoursUntil(YYYY-MM-DD)까지만 믿어요. 지나면 "영업시간 모름"으로 봐요
const hoursValid = s => !s.hoursUntil || vanDate(0) <= s.hoursUntil;
let HOURS_READY = false;
function loadScript(src) { return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
// 라이브러리는 브라우저 로컬 시각으로 계산하므로, 밴쿠버 벽시계 시각을 로컬 Date로 만들어 넘겨요
const VAN_WALL = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
function vanWallClock(date = new Date()) {
  const p = {}; VAN_WALL.formatToParts(date).forEach(x => p[x.type] = x.value);
  return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
}
const fmtClock = d => `${d.getHours() % 12 || 12}${d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : ''}${d.getHours() >= 12 ? 'pm' : 'am'}`;
// 지금 영업 상태: { open, text } 또는 null(영업시간 모름)
// 영업시간 데이터가 없어도 오늘 이 장소에서 시간이 정해진 행사(호박밭 시즌 등)가 열리면 그 시간으로 판단해요
function eventToday(s) {
  const today = vanDate(0);
  return EVENTS.find(ev => ev.spotId === s.id && ev.schedule.start && ev.schedule.end && occursOn(ev, today)) || null;
}
function openInfo(s) {
  if (isDaylight(s)) return { open: true, text: 'Open sunrise to sunset' };
  if (!s._oh) {
    const ev = eventToday(s);
    if (!ev) return null;
    const now = vanNowHM(), { start, end } = ev.schedule;
    if (now < start) return { open: false, text: `Closed · opens ${fmtTime(start)}` };
    if (now < end) return { open: true, text: `Open · closes ${fmtTime(end)}` };
    // 행사 이름은 Why go now에 이미 나와서, 영업 상태 줄에는 시간만 써요 (같은 말이 두 번 나오지 않게)
    return { open: false, text: `Closed for today (it closed at ${fmtTime(end)})` };
  }
  try {
    const now = vanWallClock(), open = s._oh.getState(now);
    if (s.hoursSource === 'public') return { open: true, text: 'Open all day' };
    // "16:30+"처럼 마감 시간이 없는 경우: 라이브러리는 '알 수 없음' 상태로 돌려줘요
    if (!open && s._oh.getUnknown(now)) return { open: true, text: 'Open · closing time not listed' };
    const next = s._oh.getNextChange(now);
    // 오늘이면 시각만, 일주일 안이면 요일, 그보다 멀면 날짜(예: 계절 휴장 뒤 다시 여는 날)
    // 오늘 밤 12시는 "Tue 12am"이 아니라 "midnight"
    const when = !next ? '' : !next.getHours() && !next.getMinutes() && next - now <= 864e5 ? 'midnight' : next.toDateString() === now.toDateString() ? fmtClock(next) : next - now < 6 * 864e5 ? `${DOW[next.getDay()]} ${fmtClock(next)}` : `${MON[next.getMonth()]} ${next.getDate()}, ${fmtClock(next)}`;
    return { open, text: open ? (next ? `Open · closes ${when}` : 'Open') : (next ? `Closed · opens ${when}` : 'Closed') };
  } catch (e) { return null; }
}
// 지금 닫혀 있지만 h시간 안에 여는지 (영업시간을 모르면 false)
function opensWithin(s, h) {
  if (!s._oh || s.hoursSource === 'public') return false;
  try { const now = vanWallClock(), next = s._oh.getNextChange(now); return !s._oh.getState(now) && !!next && next - now <= h * 36e5; } catch (e) { return false; }
}
// 오늘(밴쿠버) h시 30분에 열려 있는지: true/false, 영업시간을 모르면 null
function openAt(s, h) {
  if (!s._oh) { const ev = eventToday(s); if (!ev) return null; const t = `${String(h).padStart(2, '0')}:30`; return t >= ev.schedule.start && t < ev.schedule.end; }
  if (s.hoursSource === 'public') return true;
  try { const d = vanWallClock(); d.setHours(h, 30, 0, 0); return s._oh.getState(d) || s._oh.getUnknown(d); } catch (e) { return null; }
}
// ── 날짜 계획 (When): 주말·내일 계획용. '' = 지금 기준(기본) ──
const WHEN = { today: 'Today', tomorrow: 'Tomorrow', weekend: 'This weekend', sat: 'Saturday', sun: 'Sunday' };
// 문장 속 표현: "Worth going this weekend", "Happening on Saturday"
const WHEN_PHRASE = { today: 'today', tomorrow: 'tomorrow', weekend: 'this weekend', sat: 'on Saturday', sun: 'on Sunday' };
// 고른 때의 날짜들 (밴쿠버). 토요일에 "this weekend"는 오늘·내일, 일요일엔 오늘만
function whenDates(when) {
  const d = dowOf(vanDate(0)), toSat = (6 - d) % 7, toSun = (7 - d) % 7;
  if (when === 'today') return [vanDate(0)];
  if (when === 'tomorrow') return [vanDate(1)];
  if (when === 'sat') return [vanDate(toSat)];
  if (when === 'sun') return [vanDate(toSun)];
  if (when === 'weekend') return d === 0 ? [vanDate(0)] : [vanDate(toSat), vanDate(toSat + 1)];
  return [];
}
// 드롭다운·칩용: "This weekend (Oct 3–4)", "Tomorrow (Tue, Sep 29)"
function whenLabel(when) {
  const ds = whenDates(when);
  if (!ds.length) return 'Any time';
  const range = ds.length === 1 ? `${DOW[dowOf(ds[0])]}, ${shortDate(ds[0])}` : `${shortDate(ds[0])}–${ds[1].slice(5, 7) === ds[0].slice(5, 7) ? +ds[1].slice(8, 10) : shortDate(ds[1])}`;
  return when === 'today' ? `Today (${range})` : `${WHEN[when]} (${range})`;
}
// 하루(a = 그날 0시) 영업시간 문구. 자정을 넘기는 영업은 전날 밤에 붙여서 "11am–1am"으로 보여줘요
// (자정 직후 남은 칸 "12am–1am"은 전날 영업의 연장이라 빼고, "–midnight"는 다음 날 새벽 마감 시각으로 이어요)
function fmtDayHours(s, a) {
  const day = n => { const d = new Date(a); d.setDate(d.getDate() + n); return d; };
  const b = day(1), prevEnd = s._oh.getOpenIntervals(day(-1), a).slice(-1)[0];
  let iv = s._oh.getOpenIntervals(a, b);
  if (iv.length && prevEnd && prevEnd[1].getTime() === a.getTime() && iv[0][0].getTime() === a.getTime() && iv[0][1].getTime() !== b.getTime()) iv = iv.slice(1);
  if (!iv.length) return 'Closed';
  if (iv.length === 1 && iv[0][0].getTime() === a.getTime() && iv[0][1].getTime() === b.getTime()) return 'Open 24 hours';
  return iv.map(([f, t, unk], i) => {
    if (unk) return `from ${fmtClock(f)}`;
    let end = t.getTime() === b.getTime() ? 'midnight' : fmtClock(t);
    if (i === iv.length - 1 && t.getTime() === b.getTime()) {
      const nx = s._oh.getOpenIntervals(b, day(2))[0];
      if (nx && nx[0].getTime() === b.getTime() && nx[1] - b <= 6 * 36e5 && nx[1] - b > 0) end = fmtClock(nx[1]);
    }
    return `${fmtClock(f)}–${end}`;
  }).join(', ');
}
// 그날 영업시간 한 줄: '10am–5pm' · 'Closed' · null(모름). 행사 시간(호박밭 시즌 등)이 있으면 그걸로
function dayHours(s, iso) {
  if (isDaylight(s)) return 'Sunrise to sunset';
  if (s.hoursSource === 'public') return 'Open all day';
  if (!s._oh || (s.hoursUntil && iso > s.hoursUntil)) {
    const ev = EVENTS.find(ev => ev.spotId === s.id && ev.schedule.start && ev.schedule.end && occursOn(ev, iso));
    return ev ? `${fmtTime(ev.schedule.start)}–${fmtTime(ev.schedule.end)}` : null;
  }
  try {
    const [y, m, d] = iso.split('-').map(Number);
    return fmtDayHours(s, new Date(y, m - 1, d));
  } catch (e) { return null; }
}
// 그날 못 가는 곳인지: 하루 종일 닫거나, 오늘이면 이미 문을 닫아 남은 시간에 열지 않는 곳 (영업시간을 모르면 false)
function closedOn(s, iso) {
  const h = dayHours(s, iso);
  if (h === 'Closed') return true;
  if (iso !== vanDate(0) || !h) return false;
  const oi = openInfo(s);
  if (!oi || oi.open) return false;
  return !opensWithin(s, (24 - vanWallClock().getHours()) || 1) && !(eventToday(s) && vanNowHM() < eventToday(s).schedule.start);
}
// 모달용 사람이 읽는 주간 영업시간: 앞으로 7일을 요일별로 계산해 같은 시간은 묶어요 (예: "Mon–Fri 10am–5pm · Sat–Sun 9am–6pm")
function weekHours(s) {
  if (!s._oh || s.hoursSource === 'public') return '';
  try {
    const base = vanWallClock(); base.setHours(0, 0, 0, 0);
    const byDow = {};
    for (let i = 0; i < 7; i++) {
      const a = new Date(base); a.setDate(a.getDate() + i);
      byDow[a.getDay()] = fmtDayHours(s, a);
    }
    const order = [1, 2, 3, 4, 5, 6, 0], groups = [];
    order.forEach(d => { const g = groups[groups.length - 1]; if (g && g.text === byDow[d]) g.to = d; else groups.push({ from: d, to: d, text: byDow[d] }); });
    if (groups.length === 1) return groups[0].text === 'Closed' ? 'Closed all week' : `Every day ${groups[0].text}`;
    return groups.map(g => `${DOW[g.from]}${g.to !== g.from ? '–' + DOW[g.to] : ''} ${g.text}`).join(' · ');
  } catch (e) { return ''; }
}
// ───────── 사진이 없는 스팟용 일러스트 커버 (SVG) ─────────
// 장소 종류에 맞는 풍경을 그리고, 스팟 id로 시드를 만들어 모양과 색이 조금씩 달라지게 해요.
function seeded(str) {
  let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}
function sceneOf(s) {
  const n = `${s.name} ${s.summary}`.toLowerCase();
  if (/beach|banks|spit|sunset/.test(n)) return 'beach';
  if (/lake|cove|river|creek|inlet|marine|waterfront|harbour|quay|pier|wharf|fjord|esplanade|pool|aquatic|water/.test(n)) return 'water';
  if (/mountain|hike|trail|falls|crunch|peak|lookout|canyon|gondola|summit|rock/.test(n)) return 'mountain';
  if (s.cat === 'city' || /mall|shopping|centre|gallery|museum/.test(n)) return 'city';
  if (s.env === 'indoor') return 'play';
  return 'park';
}
function sceneSvg(s) {
  const r = seeded(s.id), R = (a, b) => a + (b - a) * r(), W = 400, H = 200, kind = sceneOf(s);
  const hills = (base, amp, fill) => { let d = `M0 ${H} L0 ${base}`; for (let x = 0; x <= W; x += 50) d += ` Q${x + 25} ${base - R(0, amp)} ${x + 50} ${base + R(-amp / 3, amp / 3)}`; return `<path d="${d} L${W} ${H} Z" fill="${fill}"/>`; };
  const peaks = (base, h, fill, snow) => { let d = `M0 ${base}`, caps = ''; let x = 0; while (x < W) { const w = R(70, 130), top = base - R(h * .6, h); d += ` L${x + w / 2} ${top} L${x + w} ${base}`; if (snow) caps += `<path d="M${x + w / 2 - 12} ${top + 14} L${x + w / 2} ${top} L${x + w / 2 + 12} ${top + 14} Z" fill="#f8fafc" opacity=".9"/>`; x += w * .8; } return `<path d="${d} L${W} ${base} L${W} ${H} L0 ${H} Z" fill="${fill}"/>${caps}`; };
  const trees = (n, y0, y1, c) => Array.from({ length: n }, () => { const x = R(10, W - 10), y = R(y0, y1), t = R(10, 18); return `<path d="M${x} ${y - t * 2} L${x - t * .7} ${y} L${x + t * .7} ${y} Z" fill="${c}"/>`; }).join('');
  const sky = (a, b) => `<defs><linearGradient id="sk-${s.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk-${s.id})"/>`;
  let body = '';
  if (kind === 'park') body = sky('#9fd3ff', '#e0f2fe') + `<circle cx="${R(40, 360)}" cy="${R(30, 55)}" r="18" fill="#fde68a"/>` + hills(120, 40, '#86efac') + hills(150, 30, '#4ade80') + trees(9, 130, 190, '#15803d') + hills(185, 12, '#22c55e');
  else if (kind === 'mountain') body = sky('#7dd3fc', '#e0f2fe') + peaks(130, 90, '#94a3b8', true) + peaks(160, 60, '#64748b', false) + hills(175, 20, '#166534') + trees(14, 170, 200, '#14532d');
  else if (kind === 'water') body = sky('#93c5fd', '#dbeafe') + peaks(110, 55, '#7c8fb0', true) + `<rect y="110" width="${W}" height="90" fill="#3b82f6"/>` + Array.from({ length: 8 }, () => { const x = R(0, W), y = R(125, 190); return `<path d="M${x} ${y} q10 -6 20 0 t20 0" stroke="#bfdbfe" stroke-width="2" fill="none" opacity=".8"/>`; }).join('') + hills(200, 10, '#1d4ed8');
  else if (kind === 'beach') body = sky('#fdba74', '#fde68a') + `<circle cx="${R(80, 320)}" cy="104" r="26" fill="#fb923c"/>` + `<rect y="104" width="${W}" height="46" fill="#0ea5e9"/><rect y="104" width="${W}" height="4" fill="#fed7aa" opacity=".7"/>` + hills(165, 15, '#fcd34d') + `<rect y="175" width="${W}" height="25" fill="#fbbf24"/>`;
  else if (kind === 'city') body = sky('#6366f1', '#f0abfc') + Array.from({ length: 14 }, (_, i) => { const w = R(22, 40), x = i * 30 - 10, h = R(50, 130), win = Array.from({ length: Math.floor(h / 16) }, (_, j) => `<rect x="${x + 6}" y="${H - h + 8 + j * 16}" width="${w - 12}" height="5" fill="#fde68a" opacity="${R(.2, .9).toFixed(2)}"/>`).join(''); return `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="${i % 2 ? '#312e81' : '#4338ca'}"/>${win}`; }).join('');
  else body = `<rect width="${W}" height="${H}" fill="#ede9fe"/>` + Array.from({ length: 22 }, () => { const x = R(0, W), y = R(0, H), c = ['#f472b6', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa'][Math.floor(r() * 5)]; return r() < .5 ? `<circle cx="${x}" cy="${y}" r="${R(6, 16)}" fill="${c}" opacity=".75"/>` : `<path d="M${x} ${y} l${R(10, 20)} ${R(14, 26)} l${-R(20, 30)} 0 Z" fill="${c}" opacity=".75"/>`; }).join('');
  return { kind, svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 w-full h-full" aria-hidden="true">${body}</svg>` };
}
const eventMapsUrl = ev => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ev.venue.replace(/\s*\(.*?\)\s*/g, ' ') + ' ' + ev.area + ' BC');
// 밴쿠버 현재 날씨 (Open-Meteo, 키 없이 무료). WMO 날씨 코드를 앱의 3가지 날씨로 묶어요.
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=49.2827&longitude=-123.1207&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,precipitation_probability_max&forecast_days=8&timezone=America%2FVancouver';
function weatherKind(code) {
  if (code <= 1) return 'sunny';
  if (code <= 48) return 'cloudy';
  return 'rain'; // 이슬비, 비, 눈, 소나기, 뇌우
}
// 헤더 날씨 아이콘: 밤에 맑으면 달 (Open-Meteo is_day). 이모지 대신 사이트의 선 아이콘과 같은 SVG (2026-11-20, AI 티 줄이기)
function weatherIcon(code, day) {
  if (code <= 1) return day ? 'sun' : 'moon';
  if (code === 2) return day ? 'partly' : 'cloud';
  if (code === 3) return 'cloud';
  if (code <= 48) return 'fog';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'rain';
  if (code <= 86) return 'snow';
  return 'storm';
}
const WX_CLOUD = '<path d="M17.5 15H8a4 4 0 1 1 .9-7.9A5.5 5.5 0 0 1 19 8.6 3.3 3.3 0 0 1 17.5 15z"/>';
const WX_ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  partly: '<path d="M8 2.5V4M3.4 4.4l1 1M2 9h1.5"/><path d="M11.2 6.3A4 4 0 0 0 4.7 10.6"/><path d="M18 20H9a4 4 0 1 1 .9-7.9A5.5 5.5 0 0 1 20 13.6 3.3 3.3 0 0 1 18 20z"/>',
  cloud: '<path d="M17.5 19H8a5 5 0 1 1 1.1-9.9A6 6 0 0 1 20.5 11.2 4 4 0 0 1 17.5 19z"/>',
  fog: '<path d="M4 8h16M2 12h20M5 16h14M8 20h8"/>',
  rain: WX_CLOUD + '<path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  snow: WX_CLOUD + '<path d="M8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21.5h.01M14 21.5h.01"/>',
  storm: WX_CLOUD + '<path d="M12.5 15.5l-2 3h3l-2 3"/>'
};
const wxSvg = (key, size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:middle">${WX_ICONS[key] || WX_ICONS.cloud}</svg>`;
function weatherDesc(code) {
  if (code === 0) return 'clear';
  if (code === 1) return 'mostly clear';
  if (code === 2) return 'partly cloudy';
  if (code === 3) return 'overcast';
  if (code <= 48) return 'foggy';
  if (code <= 57) return 'drizzle';
  if (code <= 67) return 'rain';
  if (code <= 77) return 'snow';
  if (code <= 82) return 'showers';
  if (code <= 86) return 'snow showers';
  return 'thunderstorms';
}
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
// 마지막으로 고른 자녀 나이: 다음 방문에 첫 질문이 자동으로 골라져 있어요 (결과에서 "상관없음"으로 넘긴 건 저장하지 않아요)

// ───────── 앱 ─────────
class App {
  constructor() {
    const savedDark = load('spotmate-dark');
    const prefersDark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    const savedRadius = load('spotmate-radius');
    this.state = {
      // sort: 'fresh' = 새로 생긴 곳·뜨는 곳·숨은 명소 먼저, 유명 명소는 맨 아래 / 'distance'
      // tf: AI 분석 캐시 키에만 남아 있어요 (검색량 점수는 더 이상 화면에 쓰지 않아요)
      cat: 'all', tf: 'month', sort: 'fresh',
      tag: '',
      // 날씨는 직접 고르지 않고 Open-Meteo 실제 날씨를 자동으로 써요 (못 가져오면 'cloudy' 기준)
      weather: 'cloudy', live: null, forecast: {},
      // when: 날짜 계획 ('' = 지금 기준, 'today' · 'tomorrow' · 'weekend' · 'sat' · 'sun'). 날짜가 지나면 의미가 바뀌어서 기억하지 않아요
      when: '',
      view: 'map', dark: savedDark === null ? prefersDark : savedDark === '1',
      // nearKey: '' = 위치 필터 없음, 'here' = GPS 현재 위치(origin), 그 외 = ORIGINS의 지역
      nearKey: guideCityKey(), radiusExact: false, origin: null, geoMsg: '', geoBusy: false,
      // "Open now"는 늘 꺼진 채로 시작해요 (밤에 켜 두면 추천이 몇 곳만 남아서, 켠 상태를 기억하지 않아요)
      openNow: false,
      // Indoor·Kids도 기억하지 않아요 (검색·비 안내로 켜진 게 다음 방문까지 남아 목록이 몰래 좁혀지지 않게)
      indoor: !!(window.GUIDE && window.GUIDE.indoor), kidsOnly: false,
      // 검색창: q = 검색어, kw = 알아들은 키워드(장소 이름·설명·메뉴에서 찾기, 하나라도 맞으면), free = Explore에서 무료만
      // filtersOpen: 모바일에서 카테고리·정렬·위치를 펼쳤는지
      filtersOpen: false,
      // fxOn: 추천 결과 위 체크 필터 (Free only · Stroller OK · Rain OK · Under 2 hrs). 켜 둔 채 잊지 않게 기억하지 않아요
      fxOn: { free: false, stroller: false, rain: false, short: false },
      // browse: Explore를 질문 없이 전체 목록(필터)으로 보기. 열 때는 늘 Pick for me(질문)부터 시작해요
      browse: !!(window.GUIDE && window.GUIDE.ids),
      // guide: 안내 페이지(/guides/…)로 들어왔을 때 그 안내에 실린 장소만 보여줘요 (build-guides.ps1 이 window.GUIDE = { title, ids } 를 넣어요)
      guide: window.GUIDE && window.GUIDE.ids ? { title: String(window.GUIDE.title || ''), set: new Set(window.GUIDE.ids), indoor: !!window.GUIDE.indoor, cityKey: guideCityKey() } : null,
      // 부모 리뷰: user = 구글 로그인한 사람, reviewDraft = 쓰는 중인 리뷰 { id, rating, text }
      user: null, reviewsOn: false, reviewDraft: null, reviewBusy: false, reviewMsg: '',
      feedbackBusy: false, feedbackMsg: '', feedbackSent: false, savedTab: 'saved',
      q: '', kw: [], unused: [], free: false, qBusy: false, aiSay: '',
      radius: guideCityKey() ? 5 : RADII.map(String).includes(savedRadius) ? (savedRadius === 'any' ? 'any' : +savedRadius) : 10,
      modal: null, trendInfo: false,
      // 지도에 행사·마켓 핀은 기본으로 켜요 (2026-11-16 사용자 결정, 홈·가이드 모두). 지도 위 Events·Markets 칩으로 끌 수 있어요
      mapEvents: true, mapMarkets: true,
      // "Good any day" 목록에서 보여줄 개수 (Show more로 12개씩 늘어나요)
      restShown: REST_STEP,
      plan: [], copyMsg: '', copyText: '',
      loading: true, loadError: ''
    };
    this.ai = {};
    // 주소(?view=…&cat=…)에 남길 필터의 기본값. 기본값과 다른 것만 주소에 적어요
    this.urlDefaults = { view: 'map', cat: this.state.cat, tag: '', when: '', nearKey: this.state.nearKey, radius: this.state.radius, sort: 'fresh', indoor: this.state.indoor, kidsOnly: false, openNow: false };
    this.urlReady = false;
    this.sample = null;
    this.root = document.getElementById('app');
    this.fbDraft = {};   // About 탭 피드백 폼에 쓰던 글
    this.root.addEventListener('click', e => this.onClick(e));
    // 지도 탭: 오른쪽 목록 위에 마우스(또는 키보드 포커스)를 올리면 왼쪽 지도에서 그 장소를 강조
    const hl = (e, on) => { const b = e.target.closest && e.target.closest('[data-maphl]'); if (b && (!e.relatedTarget || !b.contains(e.relatedTarget))) this.highlightPin(b.dataset.maphl, on); };
    this.root.addEventListener('mouseover', e => hl(e, true));
    this.root.addEventListener('mouseout', e => hl(e, false));
    this.root.addEventListener('focusin', e => hl(e, true));
    this.root.addEventListener('focusout', e => hl(e, false));
    this.root.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('article[data-act]')) { e.preventDefault(); e.target.click(); }
    });
    this.root.addEventListener('change', e => this.onChange(e));
    // 검색창: 입력 중인 글은 다시 그려져도 남도록 따로 들고 있다가, Enter/Search에 검색
    this.root.addEventListener('input', e => {
      if (e.target.name === 'q') { this.qDraft = e.target.value; this.showSuggest(e.target); }
      if (e.target.dataset.act === 'evsearch') {
        this.evq = e.target.value;
        const r = this.eventsResults(e.target.dataset.kind), box = document.getElementById('ev-results'), cnt = document.getElementById('ev-count');
        if (box) box.innerHTML = r.html;
        if (cnt) cnt.innerHTML = r.count;
      }
      if (e.target.dataset.act === 'rvtext' && this.state.reviewDraft) this.state.reviewDraft.text = e.target.value;
      // 피드백 폼: 다른 이유로 화면이 다시 그려져도 쓰던 글이 남게
      if (e.target.form && e.target.form.dataset.act === 'feedback' && !/^(file|checkbox)$/.test(e.target.type)) this.fbDraft[e.target.name] = e.target.value;
    });
    this.root.addEventListener('keydown', e => {
      if (e.target.name !== 'q') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (this.moveSuggest(e.key === 'ArrowDown' ? 1 : -1)) e.preventDefault(); }
      else if (e.key === 'Escape') this.hideSuggest();
      else if (e.key === 'Enter' && this.sugIdx >= 0) {
        const b = document.querySelector(`#q-suggest [data-i="${this.sugIdx}"]`);
        if (b) { e.preventDefault(); const id = b.dataset.suggest; this.hideSuggest(); this.showOnMap(id); }
      }
    });
    this.root.addEventListener('mousedown', e => {
      const b = e.target.closest && e.target.closest('[data-suggest]');
      if (b) { e.preventDefault(); const id = b.dataset.suggest; this.hideSuggest(); this.showOnMap(id); }
    });
    this.root.addEventListener('focusout', e => { if (e.target.name === 'q') setTimeout(() => this.hideSuggest(), 120); });
    this.root.addEventListener('submit', e => {
      if (e.target.matches('form[data-act="feedback"]')) { e.preventDefault(); return this.sendFeedback(); }
      if (!e.target.matches('form[data-act="search"]')) return;
      e.preventDefault();
      this.runSearch(new FormData(e.target).get('q') || '');
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && this.state.modal) this.closeModal(); });
    // 이미 열린 페이지에 공유 링크(#spot=id)를 붙여 넣은 경우
    // 뒤로가기(모바일 포함): 모달이 열려 있으면 닫고, 앞으로가기로 모달 기록에 오면 다시 열어요
    window.addEventListener('popstate', e => {
      const id = e.state && e.state.modal;
      if (id && byId(id)) { if (this.state.modal !== id) { document.body.style.overflow = 'hidden'; this.set({ modal: id, trendInfo: false, shareMsg: null, reviewMsg: '', reviewDraft: null }); } }
      else if (this.state.modal) this.hideModal();
    });
    window.addEventListener('hashchange', () => {
      const m = /^#spot=([^&]+)/.exec(location.hash), s = m && SPOTS.length && byId(decodeURIComponent(m[1]));
      if (s && this.state.modal !== s.id) this.openModal(s.id);
      this.openSharedEvent();
    });
    this.render();
    this.loadData();
    this.loadWeather();
    // 리뷰(Firebase, 약 400 KB)는 첫 화면을 다 그린 뒤 한가할 때 불러와요
    (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => this.initReviews(), { timeout: 3000 });
    // "Open now"와 오늘 행사는 시간이 지나면 바뀌어서 5분마다 다시 그려요
    setInterval(() => { if (!this.state.loading) this.render(); }, 5 * 60 * 1000);
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('sample').then(s => { this.sample = s; if (s) this.render(); }).catch(() => {});
    }
  }

  async loadData() {
    this.set({ loading: true, loadError: '' });
    try {
      // 데이터 파일은 한꺼번에(동시에) 받아요. 하나씩 기다리면 파일마다 네트워크 지연이 쌓여 첫 화면이 늦어져요
      // 꺼 둔 기능(트렌드)의 파일은 아예 받지 않아요. spots.json 말고는 없어도 괜찮아요
      const get = (path, on = true) => on ? fetch(path, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
      const ohLib = window.opening_hours ? Promise.resolve() : loadScript(OH_LIB).catch(() => null);
      const [data, ed, status, td, gd, nd, md, pd, sd, pk, fd, sp, ad, nw] = await Promise.all([
        fetch('/data/spots.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),
        get('/data/events.json'), get('/data/review-status.json'), get('/data/trends-weekly.json', TRENDS_ON),
        get('/data/spot-guides.json'), get('/data/spot-notes.json'), get('/data/parking-meters.json'), get('/data/parking.json'),
        get('/data/season.json'), get('/data/parent-says.json'), get('/data/spot-facts.json'), get('/data/spot-pages.json'),
        get('/data/addresses.json'), get('/data/news.json'),
      ]);
      if (ad) ADDR = ad.addresses || {};
      if (nw) NEWS = Array.isArray(nw.items) ? nw.items : [];
      SPOTS = data.spots;
      // 행사 정보
      if (ed) { EVENTS = ed.events || []; EVENTS_META = { updatedAt: ed.updatedAt || '', note: ed.note || '' }; }
      // 월 1회 점검(tools/refresh-reviews.ps1)에서 폐업하거나 기준에서 벗어난 스팟은 숨겨요
      if (status) { const { inactive = {} } = status; SPOTS = SPOTS.filter(s => !inactive[s.id]); }
      // 평소 대비 증가율 (TRENDS_ON일 때만)
      if (td) {
        SPOTS.forEach(s => { s.rise = riseOf(td.series && td.series[s.id], td.daily && td.daily[s.id], td.through); });
        RISE_META = { updatedAt: td.updatedAt || '', through: td.through || '', recentFrom: td.recentFrom || '', recentThrough: td.recentThrough || '' };
        RISE_NOTES = td.notes || {};
      }
      // 스팟 안내(할 거리·먹을 것·준비물), Tiny Trips tip, 주차 미터·주차장
      if (gd) { GUIDES = gd.guides || {}; GUIDES_NOTE = gd.note || ''; }
      if (fd) { FACTS = fd.spots || {}; FACTS_META = { updatedAt: fd.updatedAt || '' }; }
      if (nd) { NOTES = nd.notes || {}; NOTES_META = { updatedAt: nd.updatedAt || '', note: nd.note || '' }; }
      if (md) METERS = { spots: md.spots || {}, radius: md.radius || 200 };
      if (pd) PARKING = { spots: pd.spots || {}, radius: pd.radius || 400 };
      // 시즌 태그
      if (pk) SAYS = pk.spots || {};
      if (sp && Array.isArray(sp.ids)) SPOT_PAGES = new Set(sp.ids);
      if (sd) { SEASON = Array.isArray(sd.tags) ? sd.tags : []; SEASON_NOTE = sd.note || ''; }
      // 영업시간 해석 라이브러리: 못 불러오면 "Open now" 필터 없이 동작해요
      await ohLib;
      if (window.opening_hours) {
        SPOTS.forEach(s => { if (s.hours && !isDaylight(s) && hoursValid(s)) { try { s._oh = new opening_hours(s.hours, OH_NOMINATIM); } catch (e) { s._oh = null; } } });
        HOURS_READY = true;
      } else HOURS_READY = false;
      DATA_META = { source: data.source, updatedAt: data.updatedAt, trendNote: data.trendNote || '', coordsNote: data.coordsNote || '' };
      let plan = [];
      try { plan = JSON.parse(load('spotmate-plan') || '[]').filter(id => byId(id)); } catch (e) {}
      // "Know it"(아는 곳 숨기기)은 없앴어요. 예전에 숨겨 둔 목록은 지워서 모든 곳이 다시 보이게 해요
      try { ['spotmate-known', 'spotmate-opennow', 'spotmate-price', 'spotmate-kids', 'spotmate-indoor', 'spotmate-browse'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
      this.newIds = this.trackSeen();
      this.set({ loading: false, plan, ...this.guideCat(), ...this.applyUrl() });
      this.urlReady = true;
      // 검색 링크(?q=)로 들어오면 그 검색을 바로 해요
      const sq = new URLSearchParams(location.search).get('q');
      if (sq) this.runSearch(sq.slice(0, 200));
      // 홈 지도는 한꺼번에 너무 많이 떠서 복잡해요: 위치를 알아내 주변 5 km만 보여줘요 (주소에 ?near=가 있거나 안내 페이지면 건드리지 않아요)
      if (!window.GUIDE && !window.SPOT_ID && !location.hash && !new URLSearchParams(location.search).has('near')) this.autoNear();
      // 공유받은 링크(#spot=id)로 들어오면 그 장소를 바로 열어요
      const m = /^#spot=([^&]+)/.exec(location.hash), shared = m && byId(decodeURIComponent(m[1]));
      // 장소 주소로 들어오면 모달을 닫은 뒤 지도·목록에 그 장소가 보이도록, 그 장소 둘레 5 km를 지도 기준으로 잡아 둬요
      const entrySpot = shared || (window.SPOT_ID && byId(window.SPOT_ID));
      if (entrySpot && entrySpot.lat != null && !this.state.nearKey) {
        ORIGINS.spot = { label: entrySpot.name, lat: entrySpot.lat, lng: entrySpot.lng };
        this.urlDefaults.nearKey = 'spot'; this.urlDefaults.radius = 5;
        this.set({ nearKey: 'spot', radius: 5, radiusExact: false, entryId: entrySpot.id });
      }
      if (shared) this.openModal(shared.id);
      // 장소 전용 주소(/spots/<id>/)로 들어오면 그 장소를 바로 열어요 (build-guides.ps1 이 window.SPOT_ID 를 넣어요)
      else if (window.SPOT_ID && byId(window.SPOT_ID)) this.openModal(window.SPOT_ID);
      this.openSharedEvent();
    } catch (e) {
      this.set({ loading: false, loadError: "We couldn't load the spots. Check your connection and try again." });
    }
  }
  // ── 부모 리뷰 ──
  // Firebase SDK는 설정이 있을 때만 불러와요. 리뷰는 한 번에 받아서 장소별로 묶어 둬요 (많아지면 장소를 열 때 받는 방식으로 바꿔요)
  async initReviews() {
    this.reviews = {};
    if (!FIREBASE_CONFIG) return;
    try {
      const base = `https://www.gstatic.com/firebasejs/${FB_VER}`;
      const [A0, A, F] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`), import(`${base}/firebase-firestore.js`)]);
      const fbApp = A0.initializeApp(FIREBASE_CONFIG);
      this.fb = { A, F, auth: A.getAuth(fbApp), db: F.getFirestore(fbApp) };
      A.onAuthStateChanged(this.fb.auth, u => this.set({ user: u ? { uid: u.uid, name: (u.displayName || 'Parent').split(' ')[0].slice(0, 40) } : null }));
      // 구글 페이지로 이동해서 로그인하고 돌아왔으면, 리뷰를 쓰려던 장소를 다시 열어요
      A.getRedirectResult(this.fb.auth).then(res => {
        let spot = ''; try { spot = sessionStorage.getItem('spotmate-review-spot') || ''; sessionStorage.removeItem('spotmate-review-spot'); } catch (x) {}
        // 장소 데이터가 아직 안 왔으면 올 때까지 기다려요
        const go = () => { if (this.state.loading) return setTimeout(go, 200); if (!byId(spot)) return; this.openModal(spot); setTimeout(() => { const r = document.getElementById('reviews'); if (r) r.scrollIntoView({ block: 'start' }); }, 300); };
        if (res && spot) go();
      }).catch(e => this.set({ reviewMsg: `Sign-in didn't finish (${e.code || 'unknown error'}). Try again.` }));
      const snap = await F.getDocs(F.query(F.collection(this.fb.db, 'reviews'), F.orderBy('createdAt', 'desc'), F.limit(3000)));
      snap.forEach(d => { const r = d.data(); (this.reviews[r.spotId] = this.reviews[r.spotId] || []).push({ ...r, id: d.id, date: r.createdAt && r.createdAt.toDate ? r.createdAt.toDate() : new Date() }); });
      this.set({ reviewsOn: true });
      this.refreshReviewPins();
    } catch (e) { console.warn('Reviews unavailable', e); }
  }
  // 지도 핀: 부모 리뷰(Tiny Trips)가 있는 장소는 핀 오른쪽 위에 노란 별 + 리뷰 수 (사용자 요청, 2026-11-23)
  pinIcon(s) {
    const st = this.reviewStats(s.id);
    const badge = st ? `<span class="rv-badge" title="Average ${(Math.round(st.avg * 10) / 10).toFixed(1)} from ${st.n} parent review${st.n > 1 ? 's' : ''}"><svg viewBox="0 0 24 24" width="10" height="10" aria-hidden="true"><path fill="currentColor" d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7.3L12 17.6 5.7 21.5l1.7-7.3L2 9.5l7.1-.6z"/></svg><span>${(Math.round(st.avg * 10) / 10).toFixed(1)}</span></span>` : '';   // 알약 안 숫자 = 평균 별점 (리뷰 수는 title에, 사용자 2026-11-23)   // ★ 글자는 다른 폰트로 그려져 아래로 쏠려서 SVG 별로 (사용자, 2026-11-23)   // 리뷰가 1개여도 숫자를 보여줘요 (사용자, 2026-11-23)
    return L.divIcon({ className: '', html: dropPin(s.color, s.ink, s.grp).replace(/<\/div>$/, badge + '</div>'), iconSize: DROP_SIZE, iconAnchor: DROP_ANCHOR, popupAnchor: [0, -34], tooltipAnchor: [0, -20] });
  }
  // 리뷰는 지도보다 늦게 올 수 있어서, 받은 뒤 이미 있는 핀을 다시 그려요 (리뷰 쓰기·지우기 뒤에도)
  refreshReviewPins() {
    const map = this._leaflet, cl = this._clusters;
    Object.values(this._pins || {}).forEach(p => {
      if (!p.item) return;
      p.mk.setIcon(this.pinIcon(p.item));
      // 리뷰가 생긴 핀은 묶음에서 빼서 늘 보이게 (지도가 리뷰보다 먼저 그려졌을 때)
      if (map && cl && cl !== map && this.reviewStats(p.item.id) && cl.hasLayer(p.mk)) { cl.removeLayer(p.mk); p.mk.setZIndexOffset(p.base + 500).addTo(map); }
    });
  }
  // ── About 탭의 피드백 폼: Firestore "feedback" 컬렉션에 쓰기만 (읽기는 Firebase 콘솔에서만, firestore.rules 참고) ──
  async sendFeedback() {
    // 'photo' = 이미 있는 장소의 사진 보내기 (2026-11-23). 제보와 같은 suggestions 컬렉션에 들어가요 (규칙 변경 없이). 사진 필수, 글은 선택
    const isPhoto = d.type === 'photo', isPlace = d.type === 'place' || isPhoto;
    const message = (d.message || '').trim() || (isPhoto ? 'Photo for this place' : '');
    if (d.website) return this.set({ feedbackSent: true, feedbackMsg: '' });   // 봇이 채우는 숨은 칸
    if (isPlace && !(d.place || '').trim()) return this.set({ feedbackMsg: 'Please add the place name.' });
    if (isPhoto && !d.photo) return this.set({ feedbackMsg: 'Please choose a photo first.' });
    if (!message) return this.set({ feedbackMsg: isPlace ? 'Please tell us a little about why kids like it.' : 'Please write a short message first.' });
    if (isPlace && d.photo && !d.photoOk) return this.set({ feedbackMsg: 'Please tick the photo box, or remove the photo.' });
    this.set({ feedbackBusy: true, feedbackMsg: '' });
    try {
      // Firebase는 첫 화면 뒤에 불러와요. 아직이면 잠깐 기다려요
      for (let i = 0; !this.fb && i < 40; i++) await new Promise(r => setTimeout(r, 200));
      if (!this.fb) throw new Error('Firebase not ready');
      const F = this.fb.F, cut = (v, n) => (v || '').trim().slice(0, n);
      if (isPlace) await F.addDoc(F.collection(this.fb.db, 'suggestions'), {
        name: cut(d.place, 100), area: cut(d.area, 80), link: cut(d.link, 300), why: message.slice(0, 1000), email: cut(d.email, 100),
        photo: d.photo && d.photoOk ? d.photo : '', photoOk: !!(d.photo && d.photoOk), status: 'new', createdAt: F.serverTimestamp(),
      });
      else await F.addDoc(F.collection(this.fb.db, 'feedback'), {
        type: ['wrong', 'idea'].includes(d.type) ? d.type : 'idea',
        place: cut(d.place, 100), message: message.slice(0, 1000), email: cut(d.email, 100),
        createdAt: F.serverTimestamp(),
      });
      this.fbDraft = {};
      this.set({ feedbackBusy: false, feedbackSent: true, feedbackSentPlace: isPhoto ? 'photo' : isPlace });
    } catch (e) { console.warn('Feedback failed', e); this.set({ feedbackBusy: false, feedbackMsg: "Sorry, it didn't send. Please try again in a moment." }); }
  }
  // 운영자용: 제보 목록 읽기·지우기 (firestore.rules 에서 ADMIN_UID 만 허용). 사진은 내려받아 data/photos 등에 넣을 때 써요
  async loadSuggestions() {
    if (!this.fb) return;
    const F = this.fb.F;
    this.set({ sugAdmin: { busy: true, list: [], msg: '' } });
    try {
      const snap = await F.getDocs(F.query(F.collection(this.fb.db, 'suggestions'), F.orderBy('createdAt', 'desc'), F.limit(200)));
      const list = []; snap.forEach(x => list.push({ id: x.id, ...x.data() }));
      this.set({ sugAdmin: { busy: false, list, msg: list.length ? '' : 'No suggestions yet.' } });
    } catch (e) { this.set({ sugAdmin: { busy: false, list: [], msg: `Couldn't load (${e.code || e.message}).` } }); }
  }
  async deleteSuggestion(id) {
    if (!this.fb || !confirm('Delete this suggestion? This cannot be undone.')) return;
    const F = this.fb.F, a = this.state.sugAdmin || { list: [] };
    try { await F.deleteDoc(F.doc(this.fb.db, 'suggestions', id)); this.set({ sugAdmin: { ...a, list: a.list.filter(s => s.id !== id) } }); }
    catch (e) { this.set({ sugAdmin: { ...a, msg: `Couldn't delete (${e.code || e.message}).` } }); }
  }
  suggestionsAdminView() {
    if (location.hash !== '#suggestions') return '';
    const { user } = this.state, a = this.state.sugAdmin, box = inner => `<section class="mt-6 sm:mt-10 max-w-2xl mx-auto rounded-2xl p-4 sm:p-6 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]"><h3 class="text-base sm:text-xl font-bold">Place suggestions</h3>${inner}</section>`;
    if (!this.fb) return box('<p class="mt-2 text-sm text-slate-500">Loading…</p>');
    if (!user) return box('<button data-act="rvsignin" class="mt-3 min-h-[44px] px-5 rounded-xl font-semibold bg-violet-600 text-white">Sign in with Google</button>');
    if (user.uid !== ADMIN_UID) return box('<p class="mt-2 text-sm text-slate-500">Only the site owner can see suggestions.</p>');
    const when = t => t && t.toDate ? t.toDate().toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const okPhoto = p => typeof p === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p);
    const rows = a ? a.list.map(s => `
      <li class="py-4 border-t border-slate-200 dark:border-slate-700">
        <p class="font-bold">${esc(s.name)}${s.area ? ` <span class="font-normal text-slate-500">· ${esc(s.area)}</span>` : ''} <span class="text-xs font-normal text-slate-500">${esc(when(s.createdAt))}</span></p>
        ${s.link ? `<p class="text-sm break-all">${/^https:\/\//.test(s.link) ? `<a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer" class="underline text-violet-700 dark:text-violet-300">${esc(s.link)}</a>` : esc(s.link)}</p>` : ''}
        <p class="mt-1 text-sm whitespace-pre-line">${esc(s.why)}</p>
        ${s.email ? `<p class="mt-1 text-xs text-slate-500">Reply to: ${esc(s.email)}</p>` : ''}
        ${okPhoto(s.photo) ? `<img src="${s.photo}" alt="Photo sent with ${esc(s.name)}" class="mt-2 max-h-64 rounded-lg"><a href="${s.photo}" download="suggestion-${esc(s.id)}.jpg" class="inline-block mt-1 text-sm underline">Download photo</a> <span class="text-xs text-slate-500">(sender ticked: own photo, no children’s faces, OK to use)</span>` : ''}
        <button data-act="sugdel" data-val="${esc(s.id)}" class="mt-2 block text-sm font-semibold text-rose-700 dark:text-rose-300">Delete</button>
      </li>`).join('') : '';
    return box(`
      <p class="mt-1 text-xs text-slate-500">Only you can see this. Nothing here shows on the site until you add it to the data.</p>
      <button data-act="sugload" class="mt-3 min-h-[40px] px-4 rounded-lg font-semibold bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">${a && a.busy ? 'Loading…' : a ? 'Refresh' : 'Load suggestions'}</button>
      ${a && a.msg ? `<p class="mt-2 text-sm" role="status">${esc(a.msg)}</p>` : ''}
      <ul class="mt-3">${rows}</ul>`);
  }
  aboutView() {
    const d = this.fbDraft, { feedbackBusy, feedbackMsg, feedbackSent } = this.state, isPhoto = d.type === 'photo', isNew = d.type === 'place', isPlace = isNew || isPhoto;
    const field = 'mt-1 w-full min-h-[40px] sm:min-h-[44px] px-3 py-1.5 sm:py-2 rounded-xl   bg-slate-100 text-slate-900  dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500';
    const types = [['wrong', 'Something’s wrong (hours, details, a closed place)'], ['place', 'Suggest a place'], ['photo', 'Share a photo of a place'], ['idea', 'An idea or other feedback']];
    // 사진 보내기가 드롭다운 안에만 있으면 안 보여서 (사용자 지적, 2026-11-23) 폼 위에 바로 가는 버튼 두 개
    const quick = (v, l) => `<button type="button" data-act="fbtype" data-val="${v}" aria-pressed="${d.type === v}" class="min-h-[40px] px-3 rounded-lg text-sm font-semibold ${d.type === v ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'}">${l}</button>`;
    return `
    <section class="mt-5 sm:mt-8 max-w-2xl mx-auto">
      <h2 class="text-xl sm:text-3xl font-extrabold tracking-tight">Hello, fellow parents!</h2>
      <div class="mt-3 sm:mt-4 space-y-2.5 sm:space-y-4 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200">
        <p>I’m a dad in Vancouver, and our weekends used to start with the same question: <em>where should we take the kids today?</em> I was tired of a dozen open tabs, so I started Tiny Trips: playgrounds, spray parks, farms, libraries, rainy-day hideouts and more around Metro Vancouver and the Fraser Valley, all in one spot.</p>
        <p>Most places here are rated 4.0 or higher on Google, so you’re seeing places lots of parents have already tried and loved. It’s still a work in progress, so if you spot a mistake or know a great place that’s missing, please send me a note below.</p>
        <p class="font-semibold">Have fun out there! — A Vancouver dad</p>
        <p><a href="https://www.instagram.com/tinytripsvan/" target="_blank" rel="noopener" class="font-semibold text-violet-700 dark:text-violet-300 underline underline-offset-2">Follow us on Instagram @tinytripsvan</a></p>
      </div>
    </section>
    <section id="feedback" class="mt-6 sm:mt-10 max-w-2xl mx-auto rounded-2xl p-4 sm:p-6 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]   ">
      <h3 class="text-base sm:text-xl font-bold">Send feedback</h3>
      ${feedbackSent ? `
      <p class="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-200" role="status">${this.state.feedbackSentPlace === 'photo' ? 'Thank you so much! I’ll check the photo and add it to the place.' : this.state.feedbackSentPlace ? 'Thank you so much! I’ll check the place and add it if it’s a good fit for kids.' : 'Thank you so much! Your note is on its way.'}</p>
      <button data-act="fbagain" class="mt-4 min-h-[44px] px-4 rounded-xl font-semibold   text-slate-700  dark:text-slate-200">Send another</button>` : `
      <p class="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">Wrong hours, a place that closed, a place we’re missing, a photo you took, or anything else. I read every one.</p>
      <div class="mt-3 flex flex-wrap gap-2">${quick('place', 'Suggest a place')}${quick('photo', 'Share a photo')}</div>
      <form data-act="feedback" class="mt-4 space-y-3 sm:space-y-4">
        <label class="block text-xs sm:text-sm font-semibold">What’s it about?
          <select name="type" class="${field}">${types.map(([v, l]) => `<option value="${v}" ${(d.type || 'wrong') === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
        </label>
        <label class="block text-xs sm:text-sm font-semibold">Place name ${isPlace ? '' : '<span class="font-normal text-slate-500 dark:text-slate-400">(optional)</span>'}
          <input name="place" maxlength="100" ${isPlace ? 'required' : ''} value="${esc(d.place || '')}" class="${field}" placeholder="e.g. Mundy Park">
        </label>
        ${isNew ? `
        <label class="block text-xs sm:text-sm font-semibold">Area or city <span class="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
          <input name="area" maxlength="80" value="${esc(d.area || '')}" class="${field}" placeholder="e.g. Coquitlam">
        </label>
        <label class="block text-xs sm:text-sm font-semibold">Address or map link <span class="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
          <input name="link" maxlength="300" value="${esc(d.link || '')}" class="${field}" placeholder="Paste a Google Maps link or type the address">
        </label>` : ''}
        ${isPlace ? `
        <div class="text-xs sm:text-sm">
          <span class="block font-semibold">A photo you took there ${isPhoto ? '' : '<span class="font-normal text-slate-500 dark:text-slate-400">(optional)</span>'}</span>
          ${d.photo ? `
          <div class="mt-2 flex items-start gap-3">
            <img src="${d.photo}" alt="Your photo" class="w-28 h-20 object-cover rounded-lg">
            <button type="button" data-act="fbphotox" class="min-h-[40px] px-3 rounded-lg font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800">Remove photo</button>
          </div>
          <label class="mt-2 flex items-start gap-2 font-normal">
            <input type="checkbox" name="photoOk" ${d.photoOk ? 'checked' : ''} class="mt-0.5 w-4 h-4 accent-violet-600">
            <span>I took this photo, it doesn’t show children’s faces, and Tiny Trips may show it on the site.</span>
          </label>` : `
          <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" class="mt-1 block w-full text-sm file:mr-3 file:min-h-[40px] file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-violet-50 file:text-violet-700 dark:file:bg-violet-500/15 dark:file:text-violet-300">
          <span class="block mt-1 text-slate-500 dark:text-slate-400">Places with a real photo are easier for parents to picture. Please skip photos with people in them.</span>`}
        </div>` : ''}
        <label class="block text-xs sm:text-sm font-semibold">${isNew ? 'Why do kids like it?' : isPhoto ? 'Anything to add? <span class="font-normal text-slate-500 dark:text-slate-400">(optional)</span>' : 'Your message'}
          <textarea name="message" ${isPhoto ? '' : 'required'} maxlength="1000" rows="3" class="${field}" placeholder="${isNew ? 'What is there for kids? What ages? Anything parents should know?' : isPhoto ? 'e.g. the new playground by the parking lot' : 'Tell me what you noticed or what you’d like to see'}">${esc(d.message || '')}</textarea>
        </label>
        <label class="block text-xs sm:text-sm font-semibold">Email <span class="font-normal text-slate-500 dark:text-slate-400">(optional, for a reply. Never shown on the site)</span>
          <input name="email" type="email" maxlength="100" value="${esc(d.email || '')}" class="${field}" autocomplete="email">
        </label>
        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden">
        ${feedbackMsg ? `<p class="text-sm text-rose-700 dark:text-rose-300" role="status">${esc(feedbackMsg)}</p>` : ''}
        <button type="submit" ${feedbackBusy ? 'disabled aria-busy="true"' : ''} class="min-h-[40px] sm:min-h-[48px] px-5 sm:px-6 text-sm sm:text-base rounded-xl font-bold bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-60">${feedbackBusy ? 'Sending…' : isPhoto ? 'Send photo' : isPlace ? 'Send suggestion' : 'Send feedback'}</button>
      </form>`}
    </section>
    ${this.suggestionsAdminView()}`;
  }
  reviewStats(id) {
    const list = (this.reviews && this.reviews[id]) || [];
    return list.length ? { n: list.length, avg: list.reduce((a, r) => a + r.rating, 0) / list.length } : null;
  }
  // 구글 로그인: 팝업 창 → 팝업이 막히거나 바로 닫히는 환경(앱 안 브라우저, 일부 휴대폰)에선 구글 페이지로 이동했다 돌아오는 방식
  async reviewSignIn() {
    const A = this.fb.A, provider = new A.GoogleAuthProvider();
    try { await A.signInWithPopup(this.fb.auth, provider); }
    catch (e) {
      const code = (e && e.code) || '';
      if (/popup-blocked|popup-closed-by-user|cancelled-popup-request|operation-not-supported|web-storage-unsupported/.test(code)) {
        try { sessionStorage.setItem('spotmate-review-spot', this.state.modal || ''); } catch (x) {}
        try { return await A.signInWithRedirect(this.fb.auth, provider); } catch (e2) { e = e2; }
      }
      this.set({ reviewMsg: `Sign-in didn't finish (${(e && e.code) || 'unknown error'}). Try again, or open the site in Chrome or Safari.` });
    }
  }
  async reviewPost(spotId) {
    const { user, reviewDraft: d } = this.state;
    if (!user || !d || !d.rating) return this.set({ reviewMsg: 'Pick 1 to 5 stars first.' });
    const text = (d.text || '').trim().slice(0, REVIEW_MAX), F = this.fb.F, id = `${spotId}_${user.uid}`;
    this.set({ reviewBusy: true, reviewMsg: '' });
    try {
      await F.setDoc(F.doc(this.fb.db, 'reviews', id), { spotId, uid: user.uid, name: user.name, rating: d.rating, text, createdAt: F.serverTimestamp() });
      const list = (this.reviews[spotId] || []).filter(r => r.id !== id);
      this.reviews[spotId] = [{ id, spotId, uid: user.uid, name: user.name, rating: d.rating, text, date: new Date() }, ...list];
      this.set({ reviewBusy: false, reviewDraft: null, reviewMsg: 'Thanks! Your review is up.' }); this.refreshReviewPins();
    } catch (e) { this.set({ reviewBusy: false, reviewMsg: "Couldn't save your review. Try again." }); }
  }
  async reviewDelete(spotId) {
    const { user } = this.state; if (!user) return;
    const id = `${spotId}_${user.uid}`;
    try { await this.fb.F.deleteDoc(this.fb.F.doc(this.fb.db, 'reviews', id)); this.reviews[spotId] = (this.reviews[spotId] || []).filter(r => r.id !== id); this.set({ reviewMsg: 'Review deleted.', reviewDraft: null }); this.refreshReviewPins(); }
    catch (e) { this.set({ reviewMsg: "Couldn't delete it. Try again." }); }
  }
  // 모달 안 "Parent reviews" 칸: 평균 별점, 리뷰 목록, 쓰기(로그인 필요)
  reviewSection(s) {
    if (!this.state.reviewsOn) return '';
    const list = this.reviews[s.id] || [], st = this.reviewStats(s.id), { user, reviewDraft, reviewBusy, reviewMsg } = this.state;
    const mine = user && list.find(r => r.uid === user.uid);
    const d = reviewDraft && reviewDraft.id === s.id ? reviewDraft : null;
    const stars = n => `<span class="text-amber-500" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<span class="text-slate-300 dark:text-slate-600">${'★'.repeat(5 - n)}</span></span>`;
    const form = d ? `
            <div class="mt-3 rounded-xl px-4 py-4 bg-slate-50 dark:bg-slate-800/60   ">
              <div class="flex items-center gap-1" role="radiogroup" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => `<button data-act="rvstar" data-val="${n}" role="radio" aria-checked="${d.rating === n}" aria-label="${n} star${n > 1 ? 's' : ''}" class="text-3xl leading-none ${n <= (d.rating || 0) ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}">★</button>`).join('')}</div>
              <textarea data-act="rvtext" maxlength="${REVIEW_MAX}" rows="3" placeholder="What did your kids like? Anything parents should know (washrooms, stroller access, busy times)?" class="mt-3 w-full rounded-lg   bg-slate-100 p-3 text-sm  dark:bg-slate-800">${esc(d.text || '')}</textarea>
              <div class="mt-2 flex flex-wrap items-center gap-3">
                <button data-act="rvpost" data-val="${s.id}" ${reviewBusy ? 'disabled' : ''} class="min-h-[40px] px-4 rounded-lg font-semibold bg-violet-600 text-white disabled:opacity-60">${reviewBusy ? 'Posting…' : mine ? 'Update review' : 'Post review'}</button>
                <button data-act="rvcancel" class="text-sm  text-slate-600 dark:text-slate-300">Cancel</button>
                <span class="text-xs text-slate-500 dark:text-slate-400">Shown with your first name.</span>
              </div>
            </div>` : '';
    return `
          <section id="reviews" class="scroll-mt-4 ${SECTION}">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="${MODAL_H3}">Parent reviews</h3>
              ${st ? `<p class="text-sm">${stars(Math.round(st.avg))} <span class="font-semibold">${st.avg.toFixed(1)}</span> <span class="text-slate-500 dark:text-slate-400">· ${plural(st.n, 'review')}</span></p>` : ''}
            </div>
            ${!d ? `<div class="mt-2 flex flex-wrap items-center gap-3 text-sm">
              ${user ? `<button data-act="rvwrite" data-val="${s.id}" class="min-h-[40px] px-4 rounded-lg font-semibold   bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">${mine ? 'Edit your review' : 'Write a review'}</button>
              ${mine ? `<button data-act="rvdelete" data-val="${s.id}" class=" text-slate-600 dark:text-slate-300">Delete</button>` : ''}
              <button data-act="rvsignout" class=" text-slate-500 dark:text-slate-400">Sign out (${esc(user.name)})</button>`
              : `<button data-act="rvsignin" class="min-h-[40px] px-4 rounded-lg font-semibold   bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">Sign in with Google to write a review</button>`}
            </div>` : ''}
            ${form}
            ${reviewMsg ? `<p class="mt-2 text-sm text-slate-600 dark:text-slate-300" role="status">${esc(reviewMsg)}</p>` : ''}
            ${list.length ? `<ul class="mt-4 divide-y divide-slate-100 dark:divide-slate-800">${list.slice(0, 20).map(r => `
              <li class="py-3">
                <p class="text-sm">${stars(r.rating)} <span class="font-semibold">${esc(r.name)}</span> <span class="text-xs text-slate-500 dark:text-slate-400">· ${esc(`${MON[r.date.getMonth()]} ${r.date.getDate()}, ${r.date.getFullYear()}`)}</span></p>
                ${r.text ? `<p class="mt-1 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">${esc(r.text)}</p>` : ''}
              </li>`).join('')}</ul>` : '<p class="mt-2 text-sm text-slate-500 dark:text-slate-400">No reviews yet. Be the first parent to share how it went.</p>'}
          </section>`;
  }

  async loadWeather() {
    try {
      const res = await fetch(WEATHER_URL);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const { current, daily } = await res.json();
      const live = { kind: weatherKind(current.weather_code), desc: weatherDesc(current.weather_code), icon: weatherIcon(current.weather_code, current.is_day !== 0), temp: Math.round(current.temperature_2m) };
      // 날짜별 예보 (주말 계획용): { 'YYYY-MM-DD': { kind, desc, icon, max, pop } }
      const forecast = {};
      if (daily && daily.time) daily.time.forEach((d, i) => {
        const code = daily.weather_code[i];
        forecast[d] = { kind: weatherKind(code), desc: weatherDesc(code), icon: weatherIcon(code, true), max: Math.round(daily.temperature_2m_max[i]), pop: daily.precipitation_probability_max[i] };
      });
      this.set({ live, weather: live.kind, forecast });
    } catch (e) {
      // 날씨를 못 가져와도 앱은 그대로 쓸 수 있어요. 날씨는 AI 추천 문구에만 쓰여요.
    }
  }

  set(patch) {
    // 목록이 바뀌는 필터를 건드리면 "Show more"로 늘린 개수를 처음으로 되돌려요
    if (['cat', 'view', 'tag', 'sort', 'nearKey', 'radius', 'kidsOnly', 'indoor', 'openNow', 'when'].some(k => k in patch && patch[k] !== this.state[k])) patch.restShown = REST_STEP;
    // 장소 주소로 들어와 맨 앞에 고정해 둔 장소는 사용자가 필터·검색을 바꾸면 풀어요
    if (this.state.entryId && !('entryId' in patch) && ['cat', 'tag', 'q', 'sort', 'nearKey', 'radius', 'kidsOnly', 'indoor', 'openNow', 'when'].some(k => k in patch && patch[k] !== this.state[k])) patch.entryId = '';
    Object.assign(this.state, patch); this.render(); this.syncUrl();
  }

  // ── 도시·필터·검색 상태를 주소(?…)에 반영 ──
  // 기본값과 다른 것만 적어요. 북마크하거나 공유하면 같은 화면이 열려요. 기록(history)은 쌓지 않고 덮어써서 뒤로가기는 그대로예요
  syncUrl() {
    if (!this.urlReady) return;
    const s = this.state, d = this.urlDefaults, p = new URLSearchParams();
    if (s.view !== d.view) p.set('view', s.view);
    if (['list', 'map'].includes(s.view)) {
      if (s.cat !== d.cat) p.set('cat', s.cat);
      if (s.tag !== d.tag) p.set('tag', s.tag);
      if (s.when !== d.when) p.set('when', s.when);
      if (s.nearKey !== d.nearKey && (ORIGINS[s.nearKey] || !s.nearKey)) p.set('near', s.nearKey || 'none');
      if (s.radius !== d.radius) p.set('radius', String(s.radius));
      if (s.sort !== d.sort) p.set('sort', s.sort);
      if (s.indoor !== d.indoor) p.set('indoor', s.indoor ? '1' : '0');
      if (s.kidsOnly !== d.kidsOnly) p.set('kids', s.kidsOnly ? '1' : '0');
      if (s.openNow !== d.openNow) p.set('open', s.openNow ? '1' : '0');
    }
    if (s.q) p.set('q', s.q.slice(0, 200));
    const qs = p.toString(), url = location.pathname + (qs ? '?' + qs : '') + location.hash;
    if (url === location.pathname + location.search + location.hash) return;
    try { history.replaceState(history.state, '', url); } catch (e) {}
  }
  // 주소의 ?view=…&cat=… 를 읽어 상태로 (모르는 값은 무시해요). 검색어(?q=)는 runSearch가 따로 처리해요
  applyUrl() {
    const p = new URLSearchParams(location.search), s = this.state, patch = {};
    const v = p.get('view'); if (['list', 'map', 'events', 'markets', 'plan', 'about'].includes(v)) patch.view = v;
    const cat = p.get('cat'); if (cat && (cat === 'all' || cat === 'hot' || catOptions().includes(cat))) patch.cat = cat;
    // 예전 링크의 ?cat=events: 지도 칩 줄에서 Events를 뺐으니 All + Events·Markets 핀 켜기로 (2026-11-19)
    if (patch.cat === 'events' && (patch.view || this.state.view) === 'map') Object.assign(patch, { cat: 'all', mapEvents: true, mapMarkets: true });
    const tag = p.get('tag'); if (tag && /^[\w-]{1,40}$/.test(tag)) patch.tag = tag;
    const when = p.get('when'); if (['today', 'tomorrow', 'weekend', 'sat', 'sun'].includes(when)) patch.when = when;
    const near = p.get('near'); if (near === 'none') patch.nearKey = ''; else if (near && ORIGINS[near]) patch.nearKey = near;
    const rad = p.get('radius'); if (rad === 'any') patch.radius = 'any'; else if (RADII.includes(+rad)) patch.radius = +rad;
    if (patch.radius != null) patch.radiusExact = true;
    const sort = p.get('sort'); if (['fresh', 'distance'].includes(sort)) patch.sort = sort;
    for (const [k, key] of [['indoor', 'indoor'], ['kids', 'kidsOnly'], ['open', 'openNow']]) { const b = p.get(k); if (b === '1' || b === '0') patch[key] = b === '1'; }
    // 필터가 주소에 있으면 질문(Pick for me) 없이 바로 목록으로
    if (Object.keys(patch).some(k => k !== 'view')) patch.browse = true;
    return patch;
  }

  // 첫 방문 때 있던 스팟은 기준(0)으로, 그 뒤 새로 생긴 스팟은 처음 본 날짜로 기록해요.
  // 처음 본 지 NEW_DAYS일이 안 된 스팟 id를 돌려줘요 (첫 방문이면 비어 있어요)
  trackSeen() {
    let seen = null;
    try { seen = JSON.parse(load('spotmate-seen') || 'null'); } catch (e) {}
    const first = !seen || typeof seen !== 'object', today = vanDate(0);
    if (first) seen = {};
    SPOTS.forEach(s => { if (!(s.id in seen)) seen[s.id] = first ? 0 : today; });
    store('spotmate-seen', JSON.stringify(seen));
    const cutoff = vanDate(-NEW_DAYS);
    // 한 번에 30곳 넘게 새로 생기면(데이터를 크게 늘린 경우) "새로 생긴 곳"으로 치지 않아요 (카드 수백 개에 New가 붙고 맨 앞을 차지하지 않게)
    const fresh = SPOTS.filter(s => seen[s.id] && seen[s.id] > cutoff).map(s => s.id);
    return new Set(fresh.length > 30 ? [] : fresh);
  }
  // 행사 장소(venue)는 행사가 있을 때만 잠깐 뜨는 곳이라 "New"로 치지 않아요
  isNew(s) { return !s.venue && !!(this.newIds && this.newIds.has(s.id)); }
  // "지금 가 볼 이유": 이 장소에서 곧 열리는 행사 > 시즌(단풍·연어·핼러윈 등) > 평소보다 많이 검색됨.
  // 매주 열리는 파머스 마켓은 언제든 있는 일이라 점수를 조금만 줘요. 이유가 강한 순서로 돌려줘요.
  // 이유 박스 제목: 시즌 행사(호박밭 등)는 고른 해시태그(없으면 그 곳의 첫 태그) 이름으로, 나머지는 행사 종류로
  eventTitle(ev, s) {
    const tags = spotTags(s), t = tags.find(x => x.id === this.state.tag) || (ev.type === 'seasonal' ? tags[0] : null);
    return t ? tagLabel(t) : eventLabel(ev);
  }
  nowReasons(s) {
    const out = [], e = this._spotEvents && this._spotEvents[s.id];
    if (e) {
      const days = Math.round((Date.parse(e.next) - Date.parse(vanDate(0))) / 864e5);
      out.push({ score: e.ev.type === 'market' ? 0.5 : 4 - Math.min(days, 3) * 0.3, label: this.eventTitle(e.ev, s), text: eventReason(e.ev, s, e.next) });
    }
    // 시즌: 스팟별 start(단풍 절정·첫 연어·개막일)가 지났으면 "지금" 2.5, 아직이면 예고라 0.5 (그것만으로는 순위 X, 닫힌 Playland가 순위에 오르지 않게)
    spotTags(s).forEach(t => {
      const x = t.spots[s.id], wait = x.start ? Math.round((Date.parse(x.start) - Date.parse(vanDate(0))) / 864e5) : 0;
      out.push({ score: wait <= 0 ? 2.5 : 0.5, label: tagLabel(t), text: x.why });
    });
    if (isRising(s)) out.push({ score: 1 + Math.min(s.rise - 1, 1) * 2, label: "Trending", text: (RISE_NOTES[s.id] && RISE_NOTES[s.id].why) || `Searched ${fmtRise(s.rise)} its usual amount` });
    return out.sort((a, b) => b.score - a.score);
  }
  // Tiny Trips tip 중 화면에 아직 안 나온 줄만 (where: 'card'면 카드의 설명·이유·행사 줄, 'modal'이면 장소 창의 Why go now·설명과 비교)
  tipItems(s, where) {
    const n = NOTES[s.id]; if (!n) return [];
    // 장소 창은 카드에 보이는 팁을 항상 포함해요 (카드엔 있는데 창엔 없는 일이 없게). 카드 팁을 맨 앞에, 창에서만 걸러지지 않은 줄을 뒤에 (2026-10-04)
    // 장소 창은 위의 이유·시즌 줄과 겹치는 팁을 숨겨요 (같은 말이 반복돼 보이지 않게, 2026-10-09)
    if (where === 'modal') return this.tipItems(s, 'modalOnly');
    const texts = [s.summary];
    const reasons = this.nowReasons(s);
    if (where === 'card') { const why = reasons.filter(x => x.score >= NOW_MIN)[0]; if (why) texts.push(why.text); const e = this._spotEvents && this._spotEvents[s.id]; if (e) texts.push(eventReason(e.ev, s, e.next)); }
    else {
      texts.push(...reasons.map(x => x.text));
      EVENTS.filter(ev => ev.spotId === s.id).forEach(ev => texts.push(ev.name, eventHours(ev), eventWhen(ev), ev.summary || ''));
      spotTags(s).forEach(t => texts.push(t.spots[s.id].why));
    }
    const seen = new Set(texts.flatMap(t => [...keyWords(t)]));
    return n.items.filter(x => !overlapsSeen(x, seen));
  }
  // 날짜 계획이 오늘이 아닌 날(내일·주말)을 가리키는지. 그럴 땐 "지금 영업·지금 해피아워" 대신 그날 기준으로 보여줘요
  planLater() {
    const ds = whenDates(this.state.when);
    return ds.length > 0 && !(ds.length === 1 && ds[0] === vanDate(0));
  }
  // 날짜 계획의 그날(들) 영업시간 한 줄: { text, open } 또는 null(모름). 이틀이 같으면 한 번만 ("Sat–Sun 10am–5pm")
  planHours(s) {
    const ds = whenDates(this.state.when), hs = ds.map(d => dayHours(s, d));
    if (hs.every(h => h == null)) return null;
    const day = d => d === vanDate(1) && ds.length === 1 ? 'Tomorrow' : DOW[dowOf(d)];
    const text = hs.length === 2 && hs[0] === hs[1] ? `${day(ds[0])}–${day(ds[1])} ${hs[0]}` : ds.map((d, i) => `${day(d)} ${hs[i] == null ? 'hours unknown' : hs[i]}`).join(' · ');
    return { text, open: hs.some(h => h && h !== 'Closed') };
  }
  // 10곳을 채우려고 넣은 곳의 카드 이유: 곧 있을 일(약한 이유)이 있을 때만. 클래식·리뷰 추천은 배지와 모달에서 설명해요
  pickReason(s) {
    const weak = this.nowReasons(s)[0];
    return weak ? { pick: true, label: weak.label || 'Why now', text: weak.text } : null;
  }
  // Worth going now(정렬 값 fresh) 순서: 새로 생긴 곳 → 지금 가 볼 이유가 있는 곳(점수 높은 순, 순위 번호) → 숨은 명소 → 나머지(언제 가도 같은 곳)
  freshRank(s) {
    if (this.isNew(s)) return 0;
    if (s.now >= NOW_MIN) return 1;
    return isVanClassic(s) ? 2 : 3;
  }
  // 카드·지도·모달에 보여줄 순위 번호: Worth going now 정렬에서만, 지금 가 볼 이유 순위
  // 키워드 검색 결과는 관련도 순이라 순위 번호를 달지 않아요 (두 번째 카드에 #1이 붙지 않게)
  // 순위 번호는 없앴어요 (2026-10-02, 사용자 결정). 정렬 "Worth going now"만 남아요
  rankOf(s) { return null; }
  rankLabel(s) { return `#${s.freshNo}`; }


  // ── 데이터 ──
  // 검색창 자동완성: 글자를 치기 시작하면 이름이 맞는 장소를 밑에 추천해요 (누르면 그 장소 창이 열려요)
  suggestions(q) {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    const words = t.split(/\s+/);
    const scored = [];
    for (const s of SPOTS) {
      if (!isKid(s) || (s.venue && !(this._spotEvents && this._spotEvents[s.id]))) continue;
      const name = s.name.toLowerCase(), hay = `${name} ${(s.area || '').toLowerCase()}`;
      if (!words.every(w => hay.includes(w))) continue;
      const sc = name.startsWith(t) ? 0 : name.split(/[\s\-/&]+/).some(w => w.startsWith(words[0])) && words.every(w => name.includes(w)) ? 1 : words.every(w => name.includes(w)) ? 2 : 3;
      scored.push([sc, name.length, s]);
    }
    return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map(x => x[2]);
  }
  showSuggest(input) {
    const form = input.closest('form'); if (!form) return;
    let box = form.querySelector('#q-suggest');
    const list = this.suggestions(input.value);
    if (!list.length) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'q-suggest'; box.setAttribute('role', 'listbox'); box.className = 'absolute left-0 right-0 top-full mt-1 z-40 rounded-xl bg-white dark:bg-slate-800 shadow-[0_8px_30px_rgba(15,23,42,.25)] overflow-hidden'; form.appendChild(box); }
    box.innerHTML = list.map((s, i) => `<button type="button" role="option" data-suggest="${esc(s.id)}" data-i="${i}" class="w-full text-left px-4 py-2.5 flex items-baseline justify-between gap-3 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700"><span class="min-w-0 truncate font-brand text-sm font-bold">${esc(s.name)}</span><span class="shrink-0 text-xs text-slate-500 dark:text-slate-400">${esc(s.area || '')}</span></button>`).join('');
    this.sugIdx = -1;
  }
  hideSuggest() { const b = document.getElementById('q-suggest'); if (b) b.remove(); this.sugIdx = -1; }
  moveSuggest(dir) {
    const items = [...document.querySelectorAll('#q-suggest [data-suggest]')]; if (!items.length) return false;
    let i = (this.sugIdx ?? -1) + dir;
    if (i >= items.length) i = -1; else if (i < -1) i = items.length - 1;
    this.sugIdx = i;
    items.forEach((b, k) => { b.classList.toggle('bg-slate-100', k === i); b.classList.toggle('dark:bg-slate-700', k === i); });
    return true;
  }
  list() {
    const { cat, sort, radius } = this.state;
    const evCat = cat === 'events';   // 행사 카테고리는 장소가 없지만 다른 카테고리 개수는 계산해 둬요
    const origin = this.origin();
    // "Indoor": 비 오는 날용. 실내와 실내+야외(both) 장소만 남겨요.
    let items = SPOTS.filter(s =>
      true
      && (!this.state.indoor || s.env !== 'outdoor') && (!(this.state.kidsOnly || KIDS_ONLY) || isKid(s))
      // 행사 장소(Pacific Coliseum, 컨벤션센터, 마켓이 열리는 공원 등)는 7일 안에 그곳 행사가 있을 때만
      && (!s.venue || !!(this._spotEvents && this._spotEvents[s.id]))
      // 실내 안내 페이지는 Indoor 필터가 켜진 채 열리고, 그 버튼을 끄면 안내 목록 제한도 풀려 전체 장소가 나와요
      // 도시 안내 페이지도 그 도시가 선택된 채 열리고, 지역을 바꾸거나 위치 필터를 끄면 제한이 풀려요
      && (!this.guideActive() || this.state.guide.set.has(s.id)))
      .map(s => ({ ...s, dist: origin ? km(origin, s) : null }));
    // 위치 필터가 켜져 있으면 반경 안의 스팟만 남기고, 순위도 그 안에서 다시 매겨요
    // 지역(도시)을 골랐으면 반경 밖이어도 그 도시 이름이 지역에 있는 곳은 넣어요 (Burke Mountain, Coquitlam 등 넓은 도시)
    // 안내 페이지에서 실내만 껐고 도시는 남았으면, 그 도시 안(기본 반경)의 모든 장소를 보여줘요
    const radius2 = radius;
    // 검색창에 단어를 넣어 검색하면 반경 밖이어도 결과를 보여줘요 (지역 이름으로 검색한 경우만 그 지역·반경을 지켜요)
    const keywordSearch = !!(this.state.q && this.state.kw.length) && !(this.qPlace && this.state.nearKey === this.qPlace);  
    if (this.nearActive() && radius2 !== 'any' && !keywordSearch) {
      const o = ORIGINS[this.state.nearKey], inArea = o && !this.state.radiusExact && this.state.view !== 'map' ? new RegExp(`(^|[(,] ?)${o.label}\\b`, 'i') : null;
      items = items.filter(s => s.dist <= radius2 || (inArea && inArea.test(s.area || '')));
    }
    // 검색 키워드: 이름·설명에 하나라도 맞는 곳만. "무료"는 입장료 없는 곳만
    if (this.state.kw.length) {
      // 관련도: 이름에 있으면 3, 설명에 있으면 2, 팁 같은 다른 글에만 있으면 1
      items.forEach(s => { s.kwScore = this.state.kw.reduce((sc, k) => sc + (k.re.test(s.name) ? 3 : k.re.test(s.summary) ? 2 : k.re.test(searchText(s)) ? 1 : 0), 0); });
      items = items.filter(s => s.kwScore > 0);
    }
    if (this.state.free) items = items.filter(s => /^free/i.test(s.price || ''));
    // 지도 카테고리 목록에 보여줄 개수: 카테고리만 빼고 나머지 필터(태그·Open now·날짜)를 모두 적용한 목록 기준
    const tag0 = activeTags().find(t => t.id === this.state.tag), ds0 = this.state.when && HOURS_READY ? whenDates(this.state.when) : null;
    // 이번 주 핫플 (2026-11-19, 사용자): 앞으로 7일 안에 행사·마켓이 있거나, 지금 시즌 태그(#HolidayLights 등)가 붙은 곳
    const hot = s => !!(this._spotEvents && this._spotEvents[s.id]) || spotTags(s).length > 0;
    this._catCounts = { hot: 0 }; items.forEach(s => {
      if (tag0 && !tag0.spots[s.id]) return;
      if (this.state.openNow && HOURS_READY) { const o = openInfo(s); if (!o || !o.open) return; }
      if (ds0 && ds0.every(d => closedOn(s, d))) return;
      const g = kindGroup(s); this._catCounts[g] = (this._catCounts[g] || 0) + 1;
      if (hot(s)) this._catCounts.hot++;
    });
    items = evCat ? [] : cat === 'all' ? items : cat === 'hot' ? items.filter(hot) : items.filter(s => kindGroup(s) === cat);
    // 시즌 태그 필터: 칩에 보여줄 개수는 태그를 고르기 전 목록 기준
    this._tagCounts = Object.fromEntries(activeTags().map(t => [t.id, items.filter(s => t.spots[s.id]).length]));
    const tag = activeTags().find(t => t.id === this.state.tag);
    if (tag) items = items.filter(s => tag.spots[s.id]);
    // "Know it"으로 숨긴 곳은 빼고 개수만 세어 둬요

    // "Open now": 지금 열려 있는 곳만. 닫혔거나 영업시간을 모르는 곳은 개수만 세어 둬요
    this._hidden = { closed: 0, unknown: 0 };
    if (this.state.openNow && HOURS_READY) {
      items = items.filter(s => {
        const o = openInfo(s);
        if (!o) { this._hidden.unknown++; return false; }
        if (!o.open) { this._hidden.closed++; return false; }
        return true;
      });
    }
    // 날짜 계획: 그날(들) 모두 문을 닫는 곳은 빼고 개수만 세어 둬요 (영업시간을 모르는 곳은 남겨요)
    if (this.state.when && HOURS_READY) {
      const ds = whenDates(this.state.when);
      items = items.filter(s => {
        const closed = ds.every(d => closedOn(s, d));
        if (closed) this._hidden.closed++;
        return !closed;
      });
    }
    // 순위와 "뜨는 곳" 판단은 평소 대비 증가율(rise)만 써요. 같은 그룹 안에서는 데이터 순서대로.
    if (sort === 'fresh') {
      items.forEach(s => {
        s.now = this.nowReasons(s).reduce((x, r) => x + r.score, 0);
        // "지금" 추천이라, 지금 닫혀 있고 곧(1시간) 열지 않으면 점수를 반으로 (밤에 닫힌 미술관이 1위가 되지 않게)
        if (s.now > 0 && !this.planLater()) { const oi = openInfo(s); if (oi && !oi.open && !opensWithin(s, 1)) s.now /= 2; }
      });
      // 점수가 같으면 밴쿠버 클래식 → 가까운 곳(위치를 골랐을 때) → 검색 증가 순
      items.sort((a, b) => this.freshRank(a) - this.freshRank(b) || b.now - a.now
        || isVanClassic(b) - isVanClassic(a) || (a.dist ?? 0) - (b.dist ?? 0) || (b.rise ?? 0) - (a.rise ?? 0));
    }
    if (sort === 'distance') items.sort((a, b) => a.dist - b.dist);
    // Worth going now 순위: 지금 가 볼 이유가 있는 곳에만 목록 순서대로 번호를 매겨요
    if (sort === 'fresh') {
      let n = 0; items.forEach(s => {
        s.filler = false;
        s.freshNo = this.freshRank(s) === 1 ? ++n : null;
      });
      // 이유가 있는 곳이 TOP_N곳이 안 되면 (Indoor·Kids 필터 등) 추천할 만한 곳으로 TOP_N곳까지 채워요:
      // 약한 이유(곧 시작하는 시즌·마켓)가 있는 곳 → 클래식·리뷰 추천·아이 동반 → 나머지 (목록 순서 그대로)
      // 채운 곳은 순서에 근거가 없으니 순위 번호를 달지 않고 "Also worth a try"로 보여줘요
      const top = items.filter(s => this.freshRank(s) <= 1).length;
      const rest = items.filter(s => this.freshRank(s) > 1);
      const pickScore = s => (s.now > 0 ? 2 : 0) + (pickOf(s) ? 1 : 0);
      const fill = rest.map((s, i) => [s, i]).sort((a, b) => pickScore(b[0]) - pickScore(a[0]) || a[1] - b[1])
        .slice(0, Math.max(0, TOP_N - top)).map(([s]) => s);
      fill.forEach(s => { s.filler = true; });
      // 채운 곳을 순위 목록 바로 뒤로 옮겨요
      if (fill.length) items = [...items.filter(s => this.freshRank(s) <= 1), ...fill, ...rest.filter(s => !s.filler)];
    }
    // 검색 키워드가 있으면 관련도 높은 곳이 먼저 (같은 관련도 안에서는 위 순서 그대로). 순위 정리가 끝난 뒤에 해요
    if (this.state.kw.length) items.sort((a, b) => b.kwScore - a.kwScore);
    // 장소 주소(/spots/<id>/)로 들어왔으면 그 장소를 맨 앞에: 모달을 닫은 뒤 목록 첫 카드와 지도 카드에 보여요
    const pin = this.state.entryId && items.find(s => s.id === this.state.entryId);
    if (pin) items = [pin, ...items.filter(s => s !== pin)];
    return items;
  }
  // 앞으로 days일 안에 열리는 행사 (위치 필터 적용, 가까운 날짜 → 가까운 거리 순)
  // only: 이 날짜들에 열리는 행사만 (날짜 계획)
  upcomingEvents(days, only) {
    const origin = this.origin(), near = this.nearActive(), { radius } = this.state;
    return EVENTS.map(ev => {
      const dates = only ? upcomingDates(ev, days).filter(d => only.includes(d)) : upcomingDates(ev, days);
      return dates.length ? { ...ev, dates, next: dates[0], dist: origin && ev.lat != null ? km(origin, ev) : null } : null;
    }).filter(Boolean)
      .filter(ev => !near || radius === 'any' || (ev.dist != null && ev.dist <= radius))
      .sort((a, b) => a.next.localeCompare(b.next) || (a.dist ?? 1e9) - (b.dist ?? 1e9));
  }
  // 스팟 id → 7일 안에 그 장소에서 열리는 가장 가까운 행사 (날짜 계획이 있으면 그날 열리는 행사만)
  spotEvents() {
    const map = {}, only = this.state.when ? whenDates(this.state.when) : null;
    EVENTS.forEach(ev => {
      if (!ev.spotId) return;
      const next = upcomingDates(ev, only ? 8 : 7).filter(d => !only || only.includes(d))[0];
      if (next && (!map[ev.spotId] || next < map[ev.spotId].next)) map[ev.spotId] = { ev, next };
    });
    return map;
  }
  nearActive() {
    const { nearKey, origin } = this.state;
    return nearKey === 'here' ? !!origin : !!ORIGINS[nearKey];
  }
  // 거리 계산 기준점. 위치 필터가 꺼져 있어도 거리순 정렬이면 다운타운 기준으로 계산해요
  origin() {
    const { nearKey, origin, sort } = this.state;
    if (nearKey === 'here' && origin) return origin;
    if (ORIGINS[nearKey]) return ORIGINS[nearKey];
    if (sort === 'distance') return ORIGINS.downtown;
    return null;
  }
  originLabel() {
    const o = this.origin();
    return o ? (o.label || 'your location') : '';
  }
  // ── 이벤트 ──
  onClick(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const { act, val } = el.dataset;
    switch (act) {
      case 'noop': return;
      case 'cat': {
        if (el.tagName === 'SELECT') return;
        // 지도 위 장소 종류 칩: 누르면 그 종류만, 이미 켜진 칩을 다시 누르면 꺼져서 전체(All)로 (사용자, 2026-11-19)
        const off = val !== 'all' && this.state.cat === val && el.closest('[data-keep-scroll="mapchips"]');
        return this.set({ cat: off ? 'all' : val });
      }
      case 'retry': return this.loadData();
      case 'view': {
        // 행사·파머스 마켓 탭: 장소 필터와 상관없는 별도 목록
        if (val === 'events' || val === 'markets' || val === 'about') { window.scrollTo({ top: 0 }); return this.set({ view: val, tag: '', q: '', kw: [], free: false, aiSay: '', mapPicks: null }); }
        const cat = this.state.cat;
        // 페이지를 바꾸면 검색은 풀어요
        const mapPicks = null;
        return this.set({ view: val, cat, tag: '', copyMsg: '', copyText: '', q: '', kw: [], free: false, aiSay: '', mapPicks });
      }
      case 'dark': {
        const dark = !this.state.dark; store('spotmate-dark', dark ? '1' : '0'); return this.set({ dark });
      }
      case 'open': this.opener = this.focusKey(el); return this.openModal(val);
      case 'close': return this.closeModal();
      case 'save': return this.togglePlan(val);
      // 부모 리뷰
      case 'savedtab': return this.set({ savedTab: val === 'reviews' ? 'reviews' : 'saved' });
      case 'rvsignin': return this.reviewSignIn();
      case 'fbagain': return this.set({ feedbackSent: false, feedbackMsg: '' });
      case 'fbtype': this.fbDraft.type = val; return this.set({ feedbackMsg: '' });
      case 'rvsignout': this.fb.A.signOut(this.fb.auth); return this.set({ reviewDraft: null, reviewMsg: '' });
      case 'rvwrite': { const mine = (this.reviews[val] || []).find(r => this.state.user && r.uid === this.state.user.uid); return this.set({ reviewDraft: { id: val, rating: mine ? mine.rating : 0, text: mine ? mine.text : '' }, reviewMsg: '' }); }
      case 'rvstar': return this.set({ reviewDraft: { ...this.state.reviewDraft, rating: +val } });
      case 'rvcancel': return this.set({ reviewDraft: null, reviewMsg: '' });
      case 'rvpost': return this.reviewPost(val);
      case 'rvdelete': return this.reviewDelete(val);
      // 카드의 "Review" 버튼: 장소를 열고 리뷰 칸으로
      case 'rvcard': { this.opener = this.focusKey(el); this.openModal(val); setTimeout(() => { const r = document.getElementById('reviews'); if (r) r.scrollIntoView({ block: 'start' }); }, 50); return; }
      case 'ai': return this.runAI(val);
      case 'aistop': if (this.aiCtl) this.aiCtl.abort(); return;
      case 'geo': return this.locate();
      // Open now는 지금 기준이라, 켜면 다른 날 계획(내일·주말)은 풀어요
      case 'filters': return this.set({ filtersOpen: !this.state.filtersOpen });
      case 'mapall': return this.set({ mapPicks: null });
      // 지도 위 행사·마켓 핀 켜고 끄기
      case 'evfocus': {   // 지도 목록의 행사·마켓 → 지도에서 그 핀으로 가서 팝업 열기
        const p = this._pins && this._pins['ev:' + val], map = this._leaflet;
        if (p && map) { map.setView(p.mk.getLatLng(), Math.max(map.getZoom(), 13), { animate: true }); p.mk.openPopup(); }
        return;
      }
      case 'mapevents':return this.set({ mapEvents: this.state.mapEvents === false });
      case 'mapmarkets': return this.set({ mapMarkets: this.state.mapMarkets === false });
      case 'mode': return this.set({ browse: val === 'browse', q: '', kw: [], unused: [] });
      case 'whenoff': return this.set({ when: '' });
      case 'whenset': return this.set({ when: val, openNow: false });
      case 'opennow': return this.set({ openNow: !this.state.openNow, when: !this.state.openNow && this.planLater() ? '' : this.state.when });
      // 해피아워와 런치 필터는 하나만 (둘 다 켜면 겹치는 곳이 거의 없어서)
      case 'qclear': return this.clearSearch();
      case 'guideclear': {   // 전체가 아니라 내 주변 5 km의 모든 장소 (내 위치를 이미 허용했으면 그 위치, 아니면 다운타운 기준)
        const here = this.state.nearKey === 'here' && this.state.origin;
        this.set({ guideAll: true, indoor: false, cat: 'all', tag: '', ...(here ? {} : { nearKey: 'downtown' }), radius: 5, radiusExact: false, geoMsg: '', geoBusy: false, restShown: REST_STEP });
        if (!here) this.upgradeToHere();
        return;
      }
      case 'guideback': return this.set({ guideAll: false, indoor: !!(this.state.guide && this.state.guide.indoor), ...(this.state.guide && this.state.guide.cityKey ? { nearKey: this.state.guide.cityKey, radius: 5, radiusExact: false } : {}), ...this.guideCat(), restShown: REST_STEP });
      case 'qtry': return this.runSearch(val);
      // 알아들은 조건 칩의 ×: 그 조건만 꺼요
      case 'qrm': {
        if (val.startsWith('kw:')) return this.set({ kw: this.state.kw.filter(k => k.key !== val.slice(3)) });
        const off = { when: { when: '' }, now: { openNow: false }, kids: { kidsOnly: false }, indoor: { indoor: false }, free: { free: false } }[val];
        if (val === 'near') { this.geoToken = (this.geoToken || 0) + 1; return this.set({ nearKey: '', geoMsg: '', geoBusy: false }); }
        return off ? this.set(off) : undefined;
      }
      case 'kids': return this.set({ kidsOnly: !this.state.kidsOnly });
      case 'tag': {
        const tag = this.state.tag === val ? '' : val;
        return this.set({ tag });
      }
      case 'indoor': return this.set({ indoor: !this.state.indoor });
      case 'radius': {
        const radius = val === 'any' ? 'any' : +val; store('spotmate-radius', String(radius)); this.set({ radius, radiusExact: true }); return;
      }
      case 'nearoff': this.geoToken = (this.geoToken || 0) + 1; this.set({ nearKey: '', geoMsg: '', geoBusy: false }); return;
      case 'copyplan': return this.copyPlan();
      case 'more': return this.set({ restShown: this.state.restShown + REST_STEP });
      case 'share': return this.share(val);
      case 'shareev': return this.shareEvent(val);
      case 'fxtoggle': return this.set({ fxOn: { ...this.state.fxOn, [val]: !this.state.fxOn[val] } });
      case 'fbphotox': this.fbDraft.photo = ''; this.fbDraft.photoOk = false; return this.set({ feedbackMsg: '' });
      case 'sugload': return this.loadSuggestions();
      case 'sugdel': return this.deleteSuggestion(val);
      // 장소 제보: About 탭 폼을 "Suggest a place"로 열어요 (Explore 목록 아래 링크)
      case 'suggest': { this.fbDraft = { type: 'place' }; this.hideModal(); window.scrollTo({ top: 0 }); this.set({ view: 'about', feedbackSent: false, feedbackMsg: '' }); return setTimeout(() => { const t = document.getElementById('feedback'); if (t) t.scrollIntoView({ block: 'start' }); }, 0); }
      case 'report': { const s = byId(val); this.fbDraft = { type: 'wrong', place: s ? s.name : '' }; this.hideModal(); this.set({ view: 'about', feedbackSent: false, feedbackMsg: '' }); return setTimeout(() => { const t = document.getElementById('feedback'); if (t) t.scrollIntoView({ block: 'start' }); }, 0); }
      case 'clearplan': store('spotmate-plan', '[]'); return this.set({ plan: [], copyMsg: '', copyText: '' });
    }
  }
  onChange(e) {
    const el = e.target;
    // 피드백 폼: 종류를 바꾸면 칸이 달라져서 다시 그려요. 사진은 고르자마자 줄여서 들고 있어요 (다시 그려도 남게)
    if (el.form && el.form.dataset.act === 'feedback') {
      if (el.name === 'type') { this.fbDraft.type = el.value; return this.set({ feedbackMsg: '' }); }
      if (el.name === 'photoOk') { this.fbDraft.photoOk = el.checked; return; }
      if (el.name === 'photo') {
        const f = el.files && el.files[0]; if (!f) return;
        this.set({ feedbackMsg: 'Getting your photo ready…' });
        return shrinkPhoto(f).then(url => { this.fbDraft.photo = url; this.set({ feedbackMsg: '' }); })
          .catch(err => { this.fbDraft.photo = ''; this.set({ feedbackMsg: err.message === 'too-big' ? 'That photo is too large. Please try a different one.' : 'That photo couldn’t be read. Please choose a JPG or PNG.' }); });
      }
    }
    if (el.dataset.act === 'sort') this.set({ sort: el.value });
    if (el.dataset.act === 'cat') this.set({ cat: el.value });
    // 날짜 계획: 다른 날을 고르면 Open now(지금 기준)는 꺼요
    if (el.dataset.act === 'when') this.set({ when: el.value, openNow: whenDates(el.value).some(d => d !== vanDate(0)) ? false : this.state.openNow });
    // 폰 위치 줄의 반경 드롭다운 (데스크톱은 버튼 묶음)
    if (el.dataset.act === 'radiussel') { const radius = el.value === 'any' ? 'any' : +el.value; store('spotmate-radius', String(radius)); this.set({ radius, radiusExact: true }); return; }
    if (el.dataset.act === 'near') {
      // 진행 중인 위치 요청이 나중에 도착해도 사용자가 고른 지역을 덮어쓰지 않도록 토큰을 올려요
      this.geoToken = (this.geoToken || 0) + 1;
      if (el.value === 'gps') return this.locate();
      this.set({ nearKey: el.value, geoMsg: '', geoBusy: false });
    }
  }
  // 검색창 예시 (2026-11-19, 사용자: 예시 바꿔줘): 계절에 맞는 검색어 몇 개를 3.5초마다 돌려 보여줘요 (rotateExamples). 비 오면 실내가 먼저.
  // 모두 실제로 결과가 나오는 검색어만 (11월 기준 holiday lights 4곳, christmas market 15곳, ice skating 17곳, indoor play 40곳). 폰은 짧은 것만
  exampleList() {
    const m = new Date().getMonth() + 1, phone = innerWidth < 640;
    let list = m >= 11 ? ['holiday lights', 'christmas market', 'ice skating', 'indoor play']
      : m <= 2 ? ['ice skating', 'indoor play', 'museum tomorrow', 'free this weekend']
      : m <= 5 ? ['playground in burnaby', 'farm this saturday', 'free things to do this weekend', 'museum tomorrow']
      : m <= 8 ? ['spray park near me', 'beach this weekend', 'free things to do this weekend', 'farm this saturday']
      : ['pumpkin patch this weekend', 'farm this saturday', 'indoor play', 'museum tomorrow'];
    if (this.state.weather === 'rain') list = ['indoor play', ...list.filter(x => x !== 'indoor play')];
    if (phone) list = list.map(x => x.replace(/ things to do/, '').replace(/ in burnaby$/, ' near me'));
    return list;
  }
  exampleQ(n = 0) { const l = this.exampleList(); return l[n % l.length]; }
  // 검색창이 비어 있고 쓰는 중이 아닐 때만 예시를 바꿔요 (다시 그리지 않고 placeholder만)
  rotateExamples() {
    if (this._exTimer) return;
    this._exN = 0;
    this._exTimer = setInterval(() => {
      const i = document.querySelector('input[name="q"]');
      if (!i || i === document.activeElement || i.value || this.state.qBusy) return;
      i.placeholder = `Try “${this.exampleQ(++this._exN)}”`;
    }, 3500);
  }
  // 검색 제안에서 장소를 고르면 모달 대신 지도에서 그 장소로 확대하고 카드 팝업을 띄워요
  async showOnMap(id) {
    const s = byId(id); if (!s) return;
    // 고른 장소가 지금 위치·날짜 조건 밖이면 지도에 안 보이니, 위치·날짜·Open now 조건은 풀고 찾아요
    this.geoToken = (this.geoToken || 0) + 1; this.qPlace = null;
    this.set({ nearKey: '', geoMsg: '', geoBusy: false, when: '', openNow: false, indoor: false });
    await this.runSearch(s.name);
    setTimeout(() => {
      const map = this._leaflet, p = this._pins && this._pins[id];
      if (!map || !p) return;
      map.setView([s.lat, s.lng], 15, { animate: false });
      if (matchMedia('(pointer: coarse)').matches) p.mk.fire('click'); else p.mk.openTooltip();   // 터치 화면은 핀을 누른 것처럼 작은 카드를 띄워요
    }, 50);
  }
  // 검색: 질문을 해석해서 기존 필터(페이지·지금 영업·아이·실내·가격·해피아워·런치·가까운 곳)를 켜고, 키워드로 좁혀요
  // AI 주소가 있으면 AI가 먼저 해석하고, 안 되면 규칙으로 (늦게 온 이전 검색 결과는 버려요)
  async runSearch(q) {
    q = q.trim();
    this.qDraft = undefined;
    if (!q) return this.clearSearch();
    const token = this.qToken = (this.qToken || 0) + 1;
    let p = null;
    if (AI_SEARCH_URL) {
      this.qDraft = q;   // 기다리는 동안 다시 그려도 검색창 글이 남게
      this.set({ qBusy: true });
      p = await aiParseQuery(q);
      if (token !== this.qToken) return;
      this.qDraft = undefined;
    }
    const ai = !!p;
    if (!p) p = parseQuery(q);
    // 장소 이름으로 찾는 검색이 먼저: "Rocky Point Playground"처럼 이름에 특징 단어(rocky·point)가 있고 어떤 장소 이름에 거의 그대로 들어 있으면,
    // "playground" 같은 말을 카테고리로 해석하지 않고 그 이름이 든 장소만 찾아요 (사용자 요청, 2026-10-21)
    if (!ai) {
      const nrm = t => ` ${t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
      const nq = nrm(q), qw = nq.trim().split(' ').filter(Boolean);
      const distinctive = qw.some(w => w.length >= 3 && !SEARCH_KW.some(k => k[2].test(w)) && !/^(the|and|near|with|for|park|in|at|me)$/.test(w));
      if (qw.length >= 2 && distinctive && SPOTS.some(s => { const n = nrm(s.name); return n.includes(nq) && qw.length / n.trim().split(' ').length >= 0.5; })) {
        const base = parseQuery('');
        base.kw = [{ key: 'name', label: q.trim(), re: new RegExp(qw.join('[^a-z0-9]+'), 'i') }];   // 단어는 이미 영문·숫자만이라 따로 이스케이프할 필요 없어요
        p = base;
      }
    }
    // 날짜 계획: "this weekend" · "saturday" · "tomorrow" · "today". 다른 날이면 "now/open"은 그날 영업으로 봐요
    const when = p.when !== undefined ? p.when : p.weekend || (p.sat && p.sun) ? 'weekend' : p.sat ? 'sat' : p.sun ? 'sun' : p.tomorrow ? 'tomorrow' : p.today ? 'today' : '';
    const later = whenDates(when).some(d => d !== vanDate(0));
    Object.assign(p, { view: 'list', cat: p.cat && catOptions().includes(p.cat) ? p.cat : 'all' });
    if (KIDS_ONLY) p.kids = false;
    // 지도 탭에서 검색하면 Explore로 가지 않고 지도에 머물러요 (결과는 지도·오른쪽 목록에 바로 반영)
    const stay = this.state.view === 'map';
    const patch = {
      q, kw: p.kw, unused: p.unused || [], free: p.free && p.view === 'list', view: 'map', mapPicks: stay ? null : this.state.mapPicks, cat: p.cat, tag: '', when,
      openNow: p.now && HOURS_READY && !later, kidsOnly: p.kids && p.view === 'list', indoor: p.indoor && p.view === 'list',
      modal: null,
      qBusy: false, aiSay: ai ? p.say : '',
    };
    // 지역 이름이 있으면 그 지역 기준 (도시 5 km, 동네 2 km). "near me"보다 먼저예요
    // 이전 검색이 고른 지역은, 이번 검색에 지역이 없으면 풀어요
    if (!p.place && this.qPlace && this.state.nearKey === this.qPlace) { this.qPlace = null; patch.nearKey = ''; }
    if (p.place && ORIGINS[p.place]) {
      this.geoToken = (this.geoToken || 0) + 1;
      this.qPlace = p.place;
      Object.assign(patch, { nearKey: p.place, radius: placeRadius(p.place), radiusExact: false, geoMsg: '', geoBusy: false });
    }
    this.set(patch);
    // 가까운 곳: 이미 위치를 골랐으면 그대로, 아니면 현재 위치를 물어요 (반경 2 km)
    const locating = !p.place && p.near && !this.nearActive();
    if (!p.place && p.near) { if (locating) this.locate(); if (this.state.radius === 'any' || this.state.radius > 2) this.set({ radius: 2 }); }
    // 검색어(?q=)는 set() → syncUrl()이 다른 필터와 함께 주소에 남겨요
    this.scrollToResults(locating);
  }
  // 검색 뒤 스크롤: 모바일이나 위치를 묻는 중엔 검색창을 맨 위로 (알아들은 조건 칩·위치 안내가 보이게),
  // 데스크톱은 결과 제목이 붙어 있는 필터 바 바로 아래 오게
  scrollToResults(locating) {
    const form = this.root.querySelector('form[data-act="search"]'), top = document.getElementById('list-top');
    if (!top || locating || innerWidth < 768) { if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const bar = form && form.closest('section'), barH = bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0;
    window.scrollTo({ top: top.getBoundingClientRect().top + scrollY - barH - 12, behavior: 'smooth' });
  }
  clearSearch() {
    this.qDraft = undefined;
    this.qToken = (this.qToken || 0) + 1;
    // 검색으로 고른 지역은 검색을 지우면 같이 풀어요 (직접 고른 위치는 그대로)
    if (this.qPlace && this.state.nearKey === this.qPlace) this.state.nearKey = '';
    this.qPlace = null;
    this.set({ q: '', kw: [], unused: [], free: false, qBusy: false, aiSay: '', when: '', openNow: false, kidsOnly: false, indoor: false });
  }
  // 모달을 열면 주소에 #spot=id 를 붙여요. 그 주소를 공유하면 받은 사람도 바로 이 장소가 열려요
  // 기록(history)에 한 칸을 더해서, 휴대폰 뒤로가기가 사이트를 떠나지 않고 모달만 닫게 해요
  openModal(id) {
    document.body.style.overflow = 'hidden';
    // 전용 주소가 있는 장소는 /spots/<id>/, 없으면 #spot=<id>
    const url = SPOT_PAGES.has(id) ? `/spots/${encodeURIComponent(id)}/${location.search}` : `${location.pathname}${location.search}#spot=${encodeURIComponent(id)}`;
    // 외부 링크(Google Maps·가격)에 갔다 뒤로 와서 페이지가 다시 열리면 이 기록 칸이 이미 모달 칸이에요. 또 쌓지 않고 덮어써서 X 한 번에 닫히게 해요
    try { if (this.state.modal || (history.state && history.state.modal)) history.replaceState({ modal: id }, '', url); else history.pushState({ modal: id }, '', url); } catch (e) {}
    this.set({ modal: id, trendInfo: false, shareMsg: null, reviewMsg: '', reviewDraft: null });
  }
  // 닫기 버튼·Esc: 모달이 기록에 한 칸 있으면 뒤로 가서 닫아요 (popstate에서 실제로 닫혀요)
  closeModal() {
    if (history.state && history.state.modal) { history.back(); return; }
    this.hideModal();
  }
  hideModal() {
    if (this.aiCtl) this.aiCtl.abort();
    document.body.style.overflow = '';
    try { if (location.pathname.startsWith('/spots/')) history.replaceState(null, '', '/' + location.search); else if (/^#spot=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    this.set({ modal: null, trendInfo: false, shareMsg: null, reviewMsg: '', reviewDraft: null });
  }
  // 공유: 휴대폰은 공유 시트, 안 되면 링크를 클립보드에 복사
  async share(id) {
    const s = byId(id);
    if (!s) return;
    const url = SPOT_PAGES.has(id) ? location.origin + '/spots/' + encodeURIComponent(id) + '/' : location.origin + location.pathname + '#spot=' + encodeURIComponent(id);
    const done = text => { this.set({ shareMsg: { id, text } }); clearTimeout(this.shareTimer); this.shareTimer = setTimeout(() => { if (this.state.shareMsg) this.set({ shareMsg: null }); }, 2500); };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {   // 공유 시트는 휴대폰에서만. 컴퓨터 브라우저는 공유 창이 안 뜨거나 반응이 없을 수 있어서 바로 복사해요
      try { await navigator.share({ title: `${s.name} · Tiny Trips`, text: `${s.name} (${s.area})`, url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); done('Link copied'); }
    catch (e) { window.prompt('Copy this link', url); }
  }
  // 공유받은 행사 링크(#event=id): 행사/마켓 탭으로 가서 그 행사를 잠깐 강조해요
  openSharedEvent() {
    const m = /^#event=([^&]+)/.exec(location.hash), id = m && decodeURIComponent(m[1]), ev = id && EVENTS.find(e => e.id === id);
    if (!ev) return;
    this.set({ view: ev.type === 'market' ? 'markets' : 'events', tag: '', q: '', kw: [], free: false, aiSay: '', mapPicks: null, modal: null });
    // 화면이 다시 그려져도 강조가 남도록 몇 번 나눠서 붙여요
    [150, 700, 1400].forEach((ms, i) => setTimeout(() => {
      const el = document.getElementById('ev-' + id);
      if (!el) return;
      if (i === 0) el.scrollIntoView({ block: 'center' });
      el.classList.add('ring-2', 'ring-violet-500');
      setTimeout(() => el.classList.remove('ring-2', 'ring-violet-500'), 3000 - ms);
    }, ms));
  }
  // 행사·마켓 공유: 이 사이트의 행사 링크(#event=id)와 이름·날짜를 보내요 (휴대폰은 공유 시트, 안 되면 클립보드)
  async shareEvent(id) {
    const ev = this.upcomingEvents(400).find(e => e.id === id);
    if (!ev) return;
    const url = location.origin + location.pathname + '#event=' + encodeURIComponent(id);
    const text = `${ev.name} · ${eventWhen(ev)}, ${eventHours(ev)} · ${ev.venue}`;
    const done = t => { this.set({ shareMsg: { id, text: t } }); clearTimeout(this.shareTimer); this.shareTimer = setTimeout(() => { if (this.state.shareMsg) this.set({ shareMsg: null }); }, 2500); };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {   // 공유 시트는 휴대폰에서만. 컴퓨터 브라우저는 공유 창이 안 뜨거나 반응이 없을 수 있어서 바로 복사해요
      try { await navigator.share({ title: `${ev.name} · Tiny Trips`, text, url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); done('Link copied'); }
    catch (e) { window.prompt('Copy this', `${text}\n${url}`); }
  }
  togglePlan(id) {
    const plan = this.state.plan.includes(id) ? this.state.plan.filter(x => x !== id) : [...this.state.plan, id];
    store('spotmate-plan', JSON.stringify(plan));
    this.set({ plan, copyMsg: '', copyText: '' });
  }
  // 처음 열 때 자동으로 주변 5 km: 먼저 다운타운 5 km로 깔끔하게 시작하고, 위치를 알려 주면 내 위치 5 km로 바꿔요 (물어보는 창은 브라우저가 띄워요)
  // 안내문·스크롤 없이 조용히 해요. 그 사이 사용자가 직접 위치를 골랐으면 그대로 둬요
  autoNear() {
    if (this.state.nearKey) return;
    this.urlDefaults.nearKey = 'downtown'; this.urlDefaults.radius = 5;
    this.set({ nearKey: 'downtown', radius: 5, radiusExact: false });
    this.upgradeToHere();
  }
  upgradeToHere() {
    // 위치 권한 창은 사용자가 "Near me"를 누를 때만 띄워요. 이미 허용한 사람에게만 조용히 내 위치를 써요 (처음 온 사람에게 갑자기 묻지 않게)
    if (!navigator.geolocation || !navigator.permissions || !navigator.permissions.query) return;
    navigator.permissions.query({ name: 'geolocation' }).then(st => {
      if (st.state !== 'granted') return;
      const token = this.geoToken = (this.geoToken || 0) + 1;
      navigator.geolocation.getCurrentPosition(p => {
        if (token !== this.geoToken || this.state.nearKey !== 'downtown') return;
        const here = { lat: p.coords.latitude, lng: p.coords.longitude, label: 'you' };
        if (Math.min(...SPOTS.map(s => km(here, s))) > OUT_OF_AREA_KM) return;   // 지역 밖이면 다운타운 그대로
        this.urlDefaults.nearKey = 'here';
        this.set({ nearKey: 'here', origin: here, radius: 5, radiusExact: false });
      }, () => {}, { timeout: 8000, maximumAge: 300000 });
    }).catch(() => {});
  }
  locate() {
    if (!navigator.geolocation) return this.set({ geoMsg: "This browser can't share your location. Pick an area instead." });
    const token = this.geoToken = (this.geoToken || 0) + 1;
    this.set({ geoMsg: 'Finding your location...', geoBusy: true });
    navigator.geolocation.getCurrentPosition(
      p => {
        if (token !== this.geoToken) return; // 그 사이 사용자가 다른 지역을 골랐어요
        const here = { lat: p.coords.latitude, lng: p.coords.longitude, label: 'you' };
        const nearest = Math.min(...SPOTS.map(s => km(here, s)));
        if (nearest > OUT_OF_AREA_KM) {
          return this.set({ nearKey: 'downtown', origin: null, geoBusy: false,
            geoMsg: `You look to be about ${Math.round(nearest).toLocaleString()} km from our nearest place, outside our area. Showing places near Downtown instead.` });
        }
        this.set({ nearKey: 'here', origin: here, geoMsg: '', geoBusy: false });
      },
      () => {
        if (token !== this.geoToken) return;
        this.set({ geoBusy: false, geoMsg: "We couldn't get your location. Check your browser's location permission, or pick an area instead." });
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }
  async copyPlan() {
    const spots = this.state.plan.map(byId);
    const text = 'My saved places on Tiny Trips\n\n' + spots.map((s, i) => `${i + 1}. ${s.name} (${s.area})\n   ${mapsUrl(s)}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      this.set({ copyMsg: 'List copied. Paste it into a chat to share.', copyText: '' });
    } catch (e) {
      this.set({ copyMsg: "Auto-copy is blocked here. Copy the text below instead.", copyText: text });
    }
  }
  async runAI(id) {
    if (!this.sample) return;
    const s = byId(id), { tf, weather } = this.state;
    const key = `${id}|${tf}|${weather}`;
    if (this.aiCtl) this.aiCtl.abort();
    const ctl = new AbortController(); this.aiCtl = ctl;
    this.ai[key] = { status: 'loading', text: '' }; this.render();
    const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    const prompt = `You are a Vancouver local-trends analyst. Today is ${today}.
In 2-3 sentences of plain English, explain why the place below is being searched more than usual right now.
- Use only the given signals, the season, and today's weather (${WEATHER[weather].label}) as evidence.
- Do not invent numbers, events, or dates that are not in the data. Phrase guesses as "likely" or "probably".
- End with one short tip for someone planning to go now.
- No greeting, no preamble, no markdown. Body text only.

Data: ${JSON.stringify({ name: s.name, area: s.area, category: CATS[s.cat].label, setting: ENV[s.env], searchesLast3DaysVsUsual: s.rise != null ? fmtRise(s.rise) : 'unknown', risingSearches: (RISE_NOTES[s.id] && RISE_NOTES[s.id].rising) || [], goodWeather: s.weather.map(w => WEATHER[w].label) })}`;
    try {
      const { text } = await this.sample(prompt, {
        modelTier: 'quick', signal: ctl.signal,
        onText: ({ text }) => { this.ai[key].text = text; const out = document.getElementById('ai-out'); if (out) out.textContent = text; }
      });
      this.ai[key] = { status: 'done', text };
    } catch (e) {
      if (e && e.code === 'cancelled') this.ai[key] = { status: 'idle', text: '' };
      else {
        const msg = e && e.code === 'not_granted' ? "AI analysis isn't enabled here."
          : e && e.code === 'rate_limited' ? 'Too many requests right now. Try again in a moment.'
          : "We couldn't load the AI analysis. Try again.";
        this.ai[key] = { status: 'error', text: (e && e.text) || '', msg };
      }
    }
    this.render();
  }

  // ── 렌더 ──
  render() {
    document.documentElement.classList.toggle('dark', this.state.dark);
    document.documentElement.classList.remove('snap-list');   // 지도 화면이 다시 그릴 때만 켜요 (drawMap)
    // 순위(지금 가 볼 이유)가 스팟 행사를 쓰니 목록보다 먼저 계산해요
    this._spotEvents = this.spotEvents();
    const items = this.list();
    const { view, modal } = this.state;
    const prevModal = this._lastModal;
    this._lastModal = modal;

    // 통째로 다시 그려도 포커스와 스크롤 위치가 유지되도록 기억해 둠
    const a = document.activeElement;
    const keepFocus = a && this.root.contains(a) && a.dataset.act ? this.focusKey(a) : null;
    const scrolls = {};
    this.root.querySelectorAll('[data-keep-scroll]').forEach(el => scrolls[el.dataset.keepScroll] = [el.scrollLeft, el.scrollTop]);
    if (modal !== prevModal) delete scrolls.modal;
    // 검색창에 입력 중이면 다시 그린 뒤에도 포커스와 커서 위치를 되돌려요
    const qEl = document.activeElement && document.activeElement.name === 'q' ? document.activeElement : null;
    const qSel = qEl ? [qEl.selectionStart, qEl.selectionEnd] : null;

    // 지난 지도(Leaflet)는 화면을 다시 그리기 전에 정리해요
    if (this._leaflet) { try { this._leaflet.remove(); } catch (e) {} this._leaflet = null; }
    if (this._mini) { try { this._mini.remove(); } catch (e) {} this._mini = null; }
    this._map = null;
    this.root.innerHTML = `
      <div ${modal ? 'inert' : ''}>
        ${this.header()}
        ${this.controls(items)}
        <main class="max-w-6xl mx-auto px-4 md:px-6 ${view === 'map' ? 'max-sm:pb-0 pb-4' : 'pb-16'}">
          ${this.state.loading || this.state.loadError ? this.statusView() : view === 'plan' ? this.planView() : view === 'about' ? this.aboutView() : view === 'events' || view === 'markets' ? this.eventsView(view)
            : this.state.cat === 'events' && view !== 'map' ? this.eventsView() : `
            ${this.guideBanner()}
            ${this.noteRow()}
      
            ${view === 'map' ? this.mapView(items) : this.listView(items)}
          `}
        </main>
        <footer class="${view === 'map' ? 'max-sm:hidden' : ''} max-w-6xl mx-auto px-4 md:px-6 pb-6 text-[11px] text-slate-400 dark:text-slate-500">
          <a class="" href="/guides/">Guides by city and kind</a> · Data: <a class="" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · <a class="" href="https://opendata.vancouver.ca/pages/licence/" target="_blank" rel="noopener">City of Vancouver Open Data</a> · Open-Meteo · Photos: Wikimedia Commons, Pexels
        </footer>

      </div>
      ${modal ? this.modal(byId(modal), items) : ''}
    `;

    if (this._map) this.drawMap();
    if (modal) { this.drawMini(byId(modal)); this.wireHScroll(this.root.querySelector('[data-keep-scroll="nearby"]'), 'top-[34px]', ['Previous nearby places', 'More nearby places']); }
    this.rotateExamples();
    this.root.querySelectorAll('[data-keep-scroll]').forEach(el => {
      const s = scrolls[el.dataset.keepScroll];
      if (s) { el.scrollLeft = s[0]; el.scrollTop = s[1]; }
    });
    if (qSel && !modal) { const q2 = this.root.querySelector('input[name="q"]'); if (q2) { q2.focus({ preventScroll: true }); try { q2.setSelectionRange(qSel[0], qSel[1]); } catch (e) {} } }

    const dialog = this.root.querySelector('[role="dialog"]');
    // preventScroll: 처음 여는 순간엔 Tailwind CDN이 모달 클래스 CSS를 아직 안 만들어서
    // 모달이 페이지 맨 아래에 붙어 있어요. 그대로 focus하면 배경이 맨 아래로 스크롤돼요.
    if (modal && modal !== prevModal) dialog.querySelector('button[data-act="close"]').focus({ preventScroll: true });
    else if (!modal && prevModal) { this.refocus(this.opener); this.opener = null; }
    else if (keepFocus && !this.refocus(keepFocus) && dialog) dialog.focus({ preventScroll: true });
  }

  statusView() {
    const { loadError } = this.state;
    return `
      <div class="mt-8 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-12 text-center" role="status">
        <p class="font-brand text-lg font-bold">${loadError ? 'Something went wrong' : 'Loading spots...'}</p>
        ${loadError ? `
          <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">${esc(loadError)}</p>
          <button data-act="retry" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Try again</button>` : ''}
      </div>`;
  }

  // 요소를 다시 찾을 수 있는 키: data-act/data-val 셀렉터 + 같은 셀렉터 중 몇 번째인지
  focusKey(el) {
    const sel = `[data-act="${el.dataset.act}"]` + (el.dataset.val ? `[data-val="${el.dataset.val}"]` : '');
    return { sel, idx: [...this.root.querySelectorAll(sel)].indexOf(el) };
  }
  refocus(k) {
    if (!k) return false;
    const all = this.root.querySelectorAll(k.sel);
    const el = all[k.idx] || all[0];
    if (!el) return false;
    el.focus({ preventScroll: true });
    return document.activeElement === el;
  }

  header() {
    const { dark, view, plan, live } = this.state;
    // 지금 밴쿠버 날씨: 넓은 화면은 헤더 오른쪽에 크게, 모바일은 버튼 옆에 작게
    const wx = live ? `<div class="hidden sm:flex items-center gap-2 mt-1 h-8" title="Current weather in Vancouver (Open-Meteo)">
              <span class="leading-none" aria-hidden="true">${wxSvg(live.icon, 30)}</span>
              <div class="text-right"><p class="text-xl font-extrabold leading-none">${live.temp}°C</p><p class="mt-0.5 text-xs text-white capitalize">${esc(live.desc)}</p></div>
            </div>` : '';
    const wxSmall = live ? `<span class="sm:hidden text-sm font-bold" title="Current weather in Vancouver">${wxSvg(live.icon, 15)} ${live.temp}°C</span>` : '';
    // 다크 모드 버튼은 날씨와 헷갈리지 않게 해·달 대신 반쪽 원(명암) 아이콘
    const contrast = `<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>`;
    // 첫 화면에 추천 카드가 보이도록 헤더를 낮게: 모바일은 부제 없이 로고 + 탭만
    // 인스타그램 계정으로 바로 가는 둥근 버튼 (다크 모드 버튼 옆)
    const igIcon = `<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
    const tab = (v, label) => `<button data-act="view" data-val="${v}" class="shrink-0 px-2 sm:px-4 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors ${view === v ? 'bg-white text-violet-700 shadow' : 'text-white hover:bg-white/15'}">${label}</button>`;
    return `
    <header class="hero relative text-white">
      <div class="max-w-6xl mx-auto px-4 md:px-6 pt-3 pb-3 md:pt-4 md:pb-3">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h1 class="font-brand text-2xl md:text-3xl font-extrabold tracking-tight leading-none">Tiny Trips</h1>
            <p class="mt-0.5 sm:mt-1 text-white text-xs sm:text-sm leading-snug">Big fun for little ones in Metro Vancouver</p>
          </div>
          <div class="flex flex-col items-end">
            <div class="flex items-center gap-2">
              ${wxSmall}
              <span class="hidden sm:inline-block text-sm font-semibold text-white">Vancouver</span>
              <button data-act="dark" aria-label="${dark ? 'Switch to light mode' : 'Switch to dark mode'}" title="${dark ? 'Light mode' : 'Dark mode'}" class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25   flex items-center justify-center">${contrast}</button>
            </div>
            ${wx || '<div class="hidden sm:block mt-1 h-8" aria-hidden="true"></div>'}
          </div>
        </div>
        <nav class="mt-2 sm:mt-2 inline-flex max-w-full overflow-x-auto no-scrollbar gap-0 sm:gap-1 p-1 rounded-md bg-slate-900/25 backdrop-blur">
          ${tab('map', 'Explore')}${tab('events', 'Events')}${tab('markets', 'Markets')}${tab('plan', `Saved${plan.length ? ` (${plan.length})` : ''}`)}${tab('about', 'About')}<a href="https://www.instagram.com/tinytripsvan/" target="_blank" rel="noopener" aria-label="Tiny Trips on Instagram" title="Instagram @tinytripsvan" class="shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md text-white/90 hover:bg-white/15 flex items-center">${igIcon}</a>
        </nav>
      </div>
      <a href="https://commons.wikimedia.org/wiki/File:Haltern_am_See,_Sythen,_L%C3%B6wenzahn_auf_einer_Wiese_--_2020_--_6977.jpg" target="_blank" rel="noopener" class="absolute right-3 bottom-1.5 text-[8px] leading-none text-white/95 hover:text-white underline-offset-2 ">Photo: Dietmar Rabich · CC BY-SA 4.0</a>
    </header>`;
  }

  controls(items) {
    const s = this.state;
    if (s.view === 'plan' || s.view === 'events' || s.view === 'markets' || s.view === 'about' || (s.view === 'map' && s.mapPicks)) return '';   // 추천 장소만 보는 지도엔 필터가 안 맞아서 숨겨요
    return `
    <section class="bg-white/80 dark:bg-slate-900/80">
      <div class="max-w-6xl mx-auto px-4 md:px-6 py-1.5 sm:py-2 space-y-1 sm:space-y-1.5">
        <form data-act="search" role="search" class="relative">
          <button type="submit" aria-label="Search" ${s.qBusy ? 'disabled aria-busy="true"' : ''} class="absolute left-0 inset-y-0 w-10 sm:w-12 flex items-center justify-center rounded-lg sm:rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 disabled:opacity-60"><svg class="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
          <input name="q" type="search" value="${esc(this.qDraft ?? s.q)}" autocomplete="off" enterkeyhint="search" aria-label="Search"
            placeholder="${s.qBusy ? 'Thinking…' : `Try “${this.exampleQ(this._exN || 0)}”`}"
            class="w-full min-w-0 min-h-[30px] sm:min-h-[36px] pl-8 sm:pl-10 pr-3 sm:pr-4 text-xs sm:text-sm rounded-lg sm:rounded-xl bg-slate-100 text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500">
        </form>
        ${s.q && s.aiSay ? `<p class="text-sm font-semibold text-violet-700 dark:text-violet-300">${esc(s.aiSay)}</p>` : ''}
        ${s.q ? (() => {
          // 검색에서 찾는 말만 칩으로 (× 누르면 그 조건만 꺼요). 날짜·영업·아이·실내·가격·딜은 아래 버튼이 켜진 색으로 보여줘서 칩으로 반복하지 않아요.
          // 위치는 모바일에선 필터 안에 접혀 있어서 모바일에서만 칩으로 보여줘요
          const chips = [...s.kw.map(k => [`kw:${k.key}`, k.label]), ...(s.free ? [['free', 'Free']] : [])];
          const near = this.nearActive() ? (s.radius === 'any' ? `${s.nearKey === 'spot' ? 'Around' : 'Near'} ${this.originLabel()}` : `Within ${radiusLabel(s.radius)} of ${this.originLabel()}`) : '';
          const chip = (k, label, extra = '') => `<button data-act="qrm" data-val="${esc(k)}" aria-label="Remove ${esc(label)}" class="${extra} inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-md font-semibold bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-200">${esc(label)} <span aria-hidden="true">×</span></button>`;
          return `
        <div class="flex flex-wrap items-center gap-1.5 text-sm">
          <span class="text-slate-500 dark:text-slate-400">${chips.length || near ? 'Looking for:' : `Search: “${esc(s.q)}”`}</span>
          ${chips.map(([k, label]) => chip(k, label)).join('')}
          ${near ? chip('near', near, 'sm:hidden') : ''}
          ${s.unused && s.unused.length ? `<span class="px-2.5 py-1 rounded-md text-slate-500   dark:text-slate-400 " title="These words didn't match any filter or place">Not used: ${esc(s.unused.join(', '))}</span>` : ''}
          <button data-act="qclear" class="ml-1 min-h-[32px] font-semibold  text-slate-600 dark:text-slate-300">Clear search</button>
        </div>`; })() : ''}
        ${(() => {
          // 모바일: 자주 쓰는 필터만 한 줄(옆으로 넘기기) + "Filters" 버튼. 카테고리·정렬·위치는 Filters 안에
          // 데스크톱: 전부 한 줄에 (접는 칸은 display: contents로 같은 줄에 섞여요)
          const open = s.filtersOpen;
          // 위치는 2026-11-19부터 폰에서도 늘 보여서 Filters 안에는 카테고리·정렬만 (지도 화면엔 둘 다 없어서 Filters 버튼도 없어요)
          const more = [s.cat !== 'all', s.sort !== 'fresh'].filter(Boolean).length;
          this._moreCls = open ? 'contents' : 'hidden sm:contents';
          return `
        <div class="flex flex-wrap items-center gap-2">
          ${s.cat === 'events' || s.view === 'map' ? '' : `
          <button data-act="filters" aria-expanded="${!!open}" class="sm:hidden order-first shrink-0 h-8 px-3 rounded-lg text-[13px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">${open ? 'Hide filters' : `Filters${more ? ` · ${more}` : ''}`}</button>`}
          <div class="${s.cat === 'events' ? 'contents' : this._moreCls}">
          ${s.view === 'map' ? '' : `<label class="flex shrink-0 items-center">
            <select data-act="cat" aria-label="Category" class="h-8 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-[13px] font-semibold">
              <option value="__ph" disabled hidden ${s.cat === 'all' ? 'selected' : ''}>Category</option>${[['all', 'All'], ...catOptions().map(k => [k, k === 'events' ? 'Events' : CAT_GROUPS[k].label])]
                .map(([k, label]) => `<option value="${k}" ${s.cat === k && k !== 'all' ? 'selected' : ''}>${label}</option>`).join('')}
            </select>
          </label>`}
          </div>
          ${s.cat === 'events' ? '' : `
          <label class="flex shrink-0 items-center">
            <select data-act="when" aria-label="When are you going" class="max-sm:w-[5.5rem] h-8 px-3 rounded-lg ${s.when ? 'bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'} text-[13px] font-semibold">
              <option value="__ph" disabled hidden ${!s.when ? 'selected' : ''}>When</option>${['', 'today', 'tomorrow', 'weekend', 'sat', 'sun'].map(w => `<option value="${w}" ${s.when === w && w ? 'selected' : ''}>${esc(w ? whenLabel(w) : 'Any time')}</option>`).join('')}
            </select>
          </label>`}
          ${s.cat === 'events' || !HOURS_READY ? '' : `
          <button data-act="opennow" aria-pressed="${s.openNow}" class="shrink-0 whitespace-nowrap h-8 px-3 rounded-lg text-[13px] font-semibold transition-colors ${s.openNow ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}">Open now</button>`}
          ${s.cat === 'events' ? '' : `
          <button data-act="indoor" aria-pressed="${s.indoor}" title="Indoor places, plus places with both indoor and outdoor areas" class="shrink-0 whitespace-nowrap h-8 px-3 rounded-lg text-[13px] font-semibold transition-colors ${s.indoor ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}">Indoor</button>
          ${KIDS_ONLY ? '' : `<button data-act="kids" aria-pressed="${s.kidsOnly}" title="Places that are good for kids and families" class="shrink-0 whitespace-nowrap h-8 px-3 rounded-lg text-[13px] font-semibold transition-colors ${s.kidsOnly ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}">Kids</button>`}`}
          ${s.cat === 'events' || s.view === 'map' ? '' : `
          <div class="${this._moreCls}">
          <label class="sm:ml-auto flex shrink-0 items-center">
            <select data-act="sort" aria-label="Sort" class="h-8 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-[13px] font-semibold">
              <option value="__ph" disabled hidden ${s.sort === 'fresh' ? 'selected' : ''}>Sort</option><option value="fresh">Worth going now</option>
              <option value="distance" ${s.sort === 'distance' ? 'selected' : ''}>Distance</option>
            </select>
          </label>
          </div>`}
        </div>`; })()}
        <div>${this.locationBar(items)}</div>
        ${s.geoMsg ? `<p class="text-xs text-slate-600 dark:text-slate-300" role="status">${esc(s.geoMsg)}</p>` : ''}
        <p class="text-xs text-slate-500 dark:text-slate-400">${this.countLine(items)}</p>
        ${s.cat !== 'events' && s.openNow && HOURS_READY && (this._hidden.closed + this._hidden.unknown) ? `
        <p class="text-xs text-slate-600 dark:text-slate-300">Hidden: ${this._hidden.closed} closed right now${this._hidden.unknown ? `, ${this._hidden.unknown} with unknown hours` : ''}. <button data-act="opennow" class="font-semibold  text-violet-700 dark:text-violet-300">Show all</button></p>` : ''}

      </div>
    </section>`;
  }

  // 위치 기반 필터: 기준 위치(현재 위치 또는 지역) + 반경. 개수·위치 문구는 countLine 한 줄로 합쳤어요
  // withIndoor: 추천 결과 화면에선 위치 옆에 "Indoor only" 버튼도 (비 오는 날 실내만 보기)
  locationBar(items, withIndoor) {
    const s = this.state, near = this.nearActive();
    const seg = (val, label, on) => `<button data-act="radius" data-val="${val}" aria-pressed="${on}" class="whitespace-nowrap h-7 px-2.5 rounded-md text-[13px] font-semibold transition-colors ${on ? 'bg-white text-violet-700 shadow-sm dark:bg-slate-700 dark:text-violet-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}">${label}</button>`;
    return `
        <div class="flex flex-wrap items-center gap-2 text-[13px]">
          <button data-act="geo" ${s.geoBusy ? 'disabled' : ''} class="h-8 px-3 rounded-lg font-semibold ${s.nearKey === 'here' && near ? 'bg-violet-200 text-violet-800 dark:bg-violet-500/30 dark:text-violet-200' : 'bg-violet-50 text-violet-700 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:hover:bg-violet-500/25'} disabled:opacity-60">${s.geoBusy ? 'Locating...' : s.nearKey === 'here' && near ? 'Near me ✓' : 'Near me'}</button>
          <label class="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300 flex-1 basis-0 min-w-[6.5rem] sm:flex-none sm:basis-auto">
            <select data-act="near" aria-label="Location" class="w-full min-w-0 sm:w-auto h-8 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100">
              <option value="" ${!near ? 'selected' : ''}>Anywhere</option>
              ${s.nearKey === 'here' && near ? '<option value="here" selected>My location</option>' : '<option value="gps">My location</option>'}
              ${Object.entries(ORIGINS).filter(([k, o]) => !o.extra || s.nearKey === k).map(([k, o]) => `<option value="${k}" ${s.nearKey === k ? 'selected' : ''}>${k === 'spot' ? 'Around' : 'Near'} ${o.label}</option>`).join('')}
            </select>
          </label>
          ${withIndoor ? `<button data-act="indoor" aria-pressed="${s.indoor}" title="Indoor places, plus places with both indoor and outdoor areas" class="h-8 px-3 rounded-lg font-semibold transition-colors ${s.indoor ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'}">${s.indoor ? 'Indoor only ✓' : 'Indoor only'}</button>` : ''}
          ${near ? `
          <div class="max-sm:hidden inline-flex items-center max-w-full p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800" role="group" aria-label="Radius">
            ${RADII.map(r => seg(r, radiusLabel(r), s.radius === r)).join('')}
          </div>
          <label class="sm:hidden flex shrink-0 items-center"><select data-act="radiussel" aria-label="Radius" class="h-8 px-3 rounded-lg text-[13px] font-semibold bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-100">
            ${RADII.map(r => `<option value="${r}" ${s.radius === r ? 'selected' : ''}>${r === 'any' ? 'Any' : radiusLabel(r)}</option>`).join('')}
          </select></label>
          <button data-act="nearoff" class="max-sm:hidden h-8 text-[13px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 ">Clear location</button>` : ''}
        </div>`;
  }
  // 필터 아래 한 줄: 개수 + 위치(반경) + 검색량 데이터 기준 (모바일은 검색량 설명 없이 짧게)
  countLine(items) {
    const s = this.state, near = this.nearActive();
    if (s.cat === 'events') return esc(`${plural(this.upcomingEvents(45).length, 'event')} in the next 6 weeks`);
    const what = plural(items.length, [s.kidsOnly && 'kid-friendly', s.indoor && 'indoor', 'place'].filter(Boolean).join(' ')) + (s.openNow && HOURS_READY ? ' open now' : '');
    const kwSearch = !!(s.q && s.kw.length) && !(this.qPlace && s.nearKey === this.qPlace);
    const where = near && !kwSearch ? (s.radius === 'any' ? ` · any distance` : ` · ${radiusLabel(s.radius)}`)
      : s.sort === 'distance' ? ', distances from Downtown (pick a location to change that)' : '';
    const trends = TRENDS_ON && RISE_META.recentThrough ? `<span class="hidden sm:inline"> · Searches vs usual from Google Trends (BC), ${esc(recentLabel())}${RISE_META.updatedAt ? `, updated ${esc(ago(RISE_META.updatedAt))}` : ''}</span>` : '';
    return esc(what + where) + trends;
  }

  // ── 행사 ──
  // 행사 사진 (2026-11-23 사용자 요청): 행사장 실제 사진만. 행사 데이터의 photo(위키미디어 공용 행사장 사진) → 연결된 장소의 실제 사진. 스톡 사진은 안 써요(행사장이 아니라서).
  // 행사 포스터는 주최 측 저작물이라 허락 없이 못 써요
  eventPhoto(ev) {
    const spot = ev.spotId && byId(ev.spotId);
    return ev.photo || (spot && spot.photo) || null;
  }
  eventRow(ev, compact = false) {
    const spot = ev.spotId && byId(ev.spotId), photo = this.eventPhoto(ev);
    return `
      <div id="ev-${esc(ev.id)}" class="flex flex-col rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]   ">
        ${photo ? this.cover({ name: ev.name, photo }, 'h-44 sm:h-52') : ''}
        <div class="flex gap-3 p-4">
        ${eventDate(ev)}
        <div class="flex-1 min-w-0">
          <p class="font-brand font-bold leading-snug">${esc(ev.name)}${ev.forParents ? ` ${PARENTS_BADGE}` : ''}${RARE_EVENT.includes(ev.type) ? ' <span class="ml-1 ' + TAG_PILL + '">Few days only</span>' : ''}</p>
          <p class="text-sm text-slate-600 dark:text-slate-300">${esc(eventHours(ev))} · ${esc(eventWhen(ev))}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400">${esc(EVENT_TYPES[ev.type] || 'Event')} · ${esc(ev.venue)}${ev.dist != null ? ` · ${fmtDist(ev.dist)}` : ''}</p>
          ${compact ? '' : `<p class="mt-1 text-sm text-slate-700 dark:text-slate-300">${esc(ev.summary)}</p>`}
          <p class="mt-1 flex flex-wrap gap-x-4 text-sm font-semibold">
            ${ev.lat != null ? `<a href="${eventMapsUrl(ev)}" target="_blank" rel="noopener" class="inline-flex items-center py-2 text-violet-700 dark:text-violet-300">Directions</a>` : ''}
            <a href="${esc(ev.source)}" target="_blank" rel="noopener" class="inline-flex items-center py-2 text-slate-600 dark:text-slate-300 ">Official info ↗</a>
            ${spot ? `<button data-act="open" data-val="${spot.id}" class="inline-flex items-center py-2 text-violet-700 dark:text-violet-300 text-left">See ${esc(spot.name)} →</button>` : ''}
            <button data-act="shareev" data-val="${esc(ev.id)}" class="inline-flex items-center py-2 text-slate-600 dark:text-slate-300">${this.state.shareMsg && this.state.shareMsg.id === ev.id ? esc(this.state.shareMsg.text) : 'Share'}</button>
          </p>
        </div>
        </div>
      </div>`;
  }
  // 날짜 계획 막대: 고른 날짜와 날씨 예보, 비가 오면 실내 추천 버튼, 닫힌 곳 수
  planBar() {
    const s = this.state;
    // 밤(8pm~6am)에 장소 목록을 보면 대부분 닫혀 있어서, 내일 계획으로 바로 넘어갈 수 있게 안내해요
    if (!s.when) {
      const h = vanWallClock().getHours();
      return (s.view === 'list' || s.view === 'map') && s.cat !== 'events' && (h >= 20 || h < 6) ? `
    <p class="mt-2 sm:mt-6 text-[11px] sm:text-sm text-slate-600 dark:text-slate-300">It's late, so most places are closed. <button data-act="whenset" data-val="${h < 6 ? 'today' : 'tomorrow'}" class="font-semibold text-violet-700 dark:text-violet-300">See what's worth it ${h < 6 ? 'today' : 'tomorrow'} →</button></p>` : '';
    }
    const ds = whenDates(s.when), fc = s.forecast || {};
    const rainy = ds.some(d => fc[d] && (fc[d].pop >= 60 || fc[d].kind === 'rain'));
    const day = d => d === vanDate(0) ? 'Today' : d === vanDate(1) ? 'Tomorrow' : DOW[dowOf(d)];
    return `
    <section class="mt-2 sm:mt-6 rounded-xl sm:rounded-2xl px-3 py-2 sm:p-4 bg-violet-50 dark:bg-violet-500/10" aria-label="Your plan">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-0.5 sm:gap-y-1.5">
        <p class="order-1 text-xs sm:text-base font-bold text-violet-900 dark:text-violet-100"><span class="max-sm:hidden">Planning for </span>${esc(whenLabel(s.when))}</p>
        <button data-act="whenoff" class="order-2 sm:order-3 ml-auto text-[11px] sm:text-sm font-semibold text-violet-800 dark:text-violet-200">Back to right now</button>
        <div class="order-3 sm:order-2 w-full sm:w-auto flex flex-wrap items-center gap-x-3 gap-y-0.5">
        ${ds.map(d => fc[d] ? `<span class="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100"><span class="inline-flex" aria-hidden="true">${wxSvg(fc[d].icon, innerWidth < 640 ? 14 : 18)}</span><span>${esc(day(d))} ${fc[d].max}°C<span class="font-normal text-slate-600 dark:text-slate-300 max-sm:hidden">, ${esc(fc[d].desc)}${fc[d].pop >= 30 ? `, ${fc[d].pop}% chance of rain` : ''}</span></span></span>` : '').join('')}
        </div>
      </div>
      ${rainy && (s.view === 'list' || s.view === 'map') && !s.indoor ? `<p class="mt-2 text-sm text-slate-700 dark:text-slate-200">Rain is likely. <button data-act="indoor" class="font-semibold text-violet-700 dark:text-violet-300">Show indoor places</button></p>` : ''}
    </section>`;
  }
  // 목록 맨 위: 지금 시즌 태그 칩 (누르면 그 태그의 장소만). 순위와 이유는 카드에서 보여줘요
  seasonChips(inner = false) {
    const tags = activeTags().filter(t => this._tagCounts && this._tagCounts[t.id]);
    if (!tags.length) return '';
    const chip = t => { const on = this.state.tag === t.id; return `<button data-act="tag" data-val="${esc(t.id)}" aria-pressed="${on}" title="${esc(t.about || '')}" class="text-[11px] sm:text-sm font-semibold px-2 sm:px-3 py-0.5 sm:py-2 rounded-md ${on ? TAG_CHIP.solid : TAG_CHIP.soft}">${esc(tagLabel(t))} <span class="font-normal opacity-90">${this._tagCounts[t.id]}</span></button>`; };
    const body = `<span class="shrink-0 text-[11px] sm:text-sm font-semibold text-slate-600 dark:text-slate-300">In season:</span>${tags.map(chip).join('')}`;
    if (inner) return body;
    return `
    <div class="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-x-1 sm:gap-x-2 gap-y-1 [&>*]:whitespace-nowrap">
      ${body}
    </div>`;
  }
  // 밤(8pm~6am)엔 "늦어서 대부분 닫혔어요" 안내와 "In season" 칩을 한 줄에 둬요 (넘치면 줄바꿈, 가로 스크롤은 없어요). 날짜 계획이 있으면 예전처럼 따로
  noteRow() {
    const s = this.state;
    if (s.when) return this.planBar() + this.seasonChips();
    const h = vanWallClock().getHours();
    const late = (s.view === 'list' || s.view === 'map') && s.cat !== 'events' && (h >= 20 || h < 6);
    const season = this.seasonChips(true);
    if (!late) return season ? `<div class="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-x-1 sm:gap-x-2 gap-y-1 [&>*]:whitespace-nowrap">${season}</div>` : '';
    const day = h < 6 ? 'today' : 'tomorrow';
    return `
    <p class="mt-1.5 sm:mt-2 text-[11px] sm:text-sm text-slate-600 dark:text-slate-300">It's late. <button data-act="whenset" data-val="${day}" class="font-semibold text-violet-700 dark:text-violet-300">See ${day} →</button></p>
    ${season ? `<div class="mt-1 flex flex-wrap items-center gap-x-1 sm:gap-x-2 gap-y-1 [&>*]:whitespace-nowrap">${season}</div>` : ''}`;
  }
  // Events 탭(마켓 빼고) · Markets 탭(파머스 마켓만). kind 없이 부르면 예전처럼 둘 다 (카테고리 "Events")
  eventsView(kind) {
    const tabPage = kind === 'events' || kind === 'markets';
    // 검색어는 탭을 바꾸면 비워요
    if (this._evqKind !== kind) { this.evq = ''; this._evqKind = kind; }
    const r = this.eventsResults(kind);
    const noun = kind === 'markets' ? 'market' : 'event';
    const note = (tabPage ? `
      <h2 class="mt-6 text-2xl font-extrabold tracking-tight">${kind === 'markets' ? 'Farmers markets' : 'Events'}</h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">${kind === 'markets' ? 'Weekly markets with local produce and food trucks.' : 'Festivals and seasonal events, plus a few sales for parents, in the next 6 weeks.'}</p>
      ${this.state.when ? `<p class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-3 py-2 text-sm bg-violet-50   dark:bg-violet-500/10 "><span class="font-semibold text-violet-900 dark:text-violet-100">Showing ${esc(whenLabel(this.state.when))}</span><button data-act="whenoff" class="font-semibold  text-violet-800 dark:text-violet-200">Show all dates</button></p>` : ''}
      <div class="mt-4 rounded-2xl p-3 sm:p-4 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]   ">
        <input type="search" data-act="evsearch" data-kind="${kind}" value="${esc(this.evq || '')}" autocomplete="off" enterkeyhint="search" aria-label="Search ${noun}s"
          placeholder="${kind === 'markets' ? 'Search markets: name, area, day' : 'Search events: name, area, day, free'}"
          class="w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 text-sm sm:text-base rounded-lg sm:rounded-xl   bg-slate-100 text-slate-900 placeholder:text-slate-400  dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500">
        <p id="ev-count" class="mt-2 sm:mt-3 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">${r.count}</p>
        <div class="mt-2 sm:mt-3">${this.locationBar([])}</div>
      </div>`
      // "See all"로 들어온 행사 목록에서 장소 목록으로 돌아가는 버튼 (카테고리 드롭다운을 몰라도 나갈 수 있게)
      : `<button data-act="cat" data-val="all" class="mt-6 inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold   text-slate-700   dark:text-slate-200">← Back to all places</button>`) + `
      <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Check each source before you go.</p>`;
    return `${note}<div id="ev-results">${r.html}</div>`;
  }
  // 검색창에 글을 쓸 때마다 이 부분만 다시 그려요 (입력창이 포커스를 잃지 않게)
  eventsResults(kind) {
    const tabPage = kind === 'events' || kind === 'markets';
    const noun = kind === 'markets' ? 'market' : 'event';
    const words = tabPage ? (this.evq || '').toLowerCase().split(/\s+/).filter(Boolean) : [];
    const only = this.state.when ? whenDates(this.state.when) : null;   // Explore에서 고른 날짜(내일·이번 주말)를 행사·마켓에도 똑같이 적용
    const all = this.upcomingEvents(only ? 8 : 45, only).filter(ev => kind === 'markets' ? ev.type === 'market' : kind === 'events' ? ev.type !== 'market' : true), today = vanDate(0), week = vanDate(6);
    const hay = ev => `${ev.name} ${ev.summary || ''} ${ev.venue || ''} ${ev.area || ''} ${ev.type === 'market' ? 'market farmers' : ev.type} ${ev.schedule && ev.schedule.hoursText || ''} ${/free/i.test(ev.summary || '') ? 'free' : ''}`.toLowerCase();
    const evs = words.length ? all.filter(ev => { const h = hay(ev); return words.every(w => h.includes(w)); }) : all;
    const count = `${plural(evs.length, noun)}${only ? ` on ${esc(whenLabel(this.state.when))}` : ''}${words.length ? ` for “${esc(this.evq.trim())}”` : ''}${this.nearActive() ? `, near ${esc(this.originLabel())}` : ''}`;
    const group = (title, list) => list.length ? `<h2 class="mt-8 text-lg font-bold">${title}</h2><div class="mt-3 grid gap-3 md:grid-cols-2">${list.map(ev => this.eventRow(ev)).join('')}</div>` : '';
    if (!evs.length) return { count, html: `
      <div class="mt-6 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-12 text-center">
        <p class="font-brand text-lg font-bold">${words.length ? `No ${noun}s match “${esc(this.evq.trim())}”` : `No ${noun}s ${only ? "on " + esc(whenLabel(this.state.when)) : "coming up"}${this.nearActive() ? ` within ${radiusLabel(this.state.radius)}` : ''}`}</p>
        ${this.nearActive() ? '<button data-act="radius" data-val="any" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Show any distance</button>' : ''}
      </div>` };
    // 몇 주 동안 이어지는 행사(옥수수 미로, 시즌 행사)는 하루짜리 행사와 섞이지 않게 따로 묶어요
    const ongoing = isLongEvent;
    const short = evs.filter(e => !ongoing(e));
    return { count, html: group('Today', short.filter(e => e.next === today))
      + group('Next 7 days', short.filter(e => e.next > today && e.next <= week))
      + group('Coming up', short.filter(e => e.next > week))
      + group('Running all season', evs.filter(ongoing)) };
  }

  // 대표 이미지: 데이터에 사진이 있으면 사진, 없으면 스팟별 일러스트 커버
  cover(s, h) {
    const c = CATS[s.cat];
    // 위키미디어 공용 사진: 라이선스상 사진마다 촬영자와 라이선스를 표시해요 (링크 클릭은 카드 열기와 분리)
    if (s.photo) return `<div class="w-full ${h} relative overflow-hidden bg-slate-200 dark:bg-slate-800">
        <img src="${esc(s.photo.url)}" alt="${esc(s.name)}" loading="lazy" class="w-full h-full object-cover">
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
        ${s.photo.own ? `<span class="absolute right-2 bottom-2 max-w-[45%] truncate text-[7px] leading-tight text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,.7)]">${esc(s.photo.credit)}</span>` : `<a data-act="noop" href="${esc(s.photo.source)}" target="_blank" rel="noopener" title="Photo: ${esc(s.photo.credit)} (${esc(s.photo.license)}), via Wikimedia Commons"
          class="absolute right-2 bottom-2 max-w-[45%] truncate text-[7px] leading-tight text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,.7)] hover:text-white">${esc(s.photo.credit)} · ${esc(s.photo.license)}</a>`}
      </div>`;
    // 실제 사진이 없으면 장소 종류에 맞는 무료 스톡 사진 (Pexels). 그 장소가 아닐 수 있다고 사진 구석에 꼭 밝혀요 (사용자 결정, 2026-10-02)
    if (STOCK_ON) {
      // 종류마다 사진 여러 장 중, 아직 덜 쓰인 사진을 골라 같은 종류여도 장소마다 다르게 보여요. 한 번 정한 사진은 카드와 장소 창에서 같게 (stockPick)
      // 데이터에 stockPhoto [Pexels 번호, 촬영자]가 있으면 그 사진을 (예: 호박밭이 보이는 곳에 호박 사진)
      let st = s.stockPhoto || stockPick[s.id];
      if (!st) {
        // 놀이터·물놀이장이 있다고 적힌 공원·트레일·해변은 풍경 대신 놀이터(물놀이) 사진 (사용자 요청, 2026-10-03)
        let kind = kidProfile(s).kind;
        // 이름은 센터·정원인데 설명이 공원이나 도서관이면 설명대로 (Tong Louie YMCA 등)
        const head = s.summary.split(' with ')[0];
        if (kind === 'rec' && /librar/i.test(head)) kind = 'library';
        else if (['rec', 'garden', 'pool'].includes(kind) && /^park\b/i.test(head)) kind = 'park';
        else if (kind === 'farm' && /^museum/i.test(head)) kind = 'museum';
        // 이름·설명에 그 장소만의 특징이 드러나면 그 특징에 맞는 사진 (예: Sumo Dino는 "play centre"가 아니라 claw machine). 새 특징이 생기면 STOCK_HINTS에 한 줄 추가해요
        const hint = STOCK_HINTS.find(([re]) => re.test(`${s.name} ${head}`));
        if (hint) kind = hint[1];
        // 이름이 그냥 "Park"인 곳은 이름·설명에 나온 자연환경(숲·계곡·물가)에 맞는 사진 (예: Boundary Bay Regional Park는 바닷가)
        if (kind === 'park') {
          const nm = `${s.name} ${head}`;
          if (/^(walking )?trail/i.test(head) || /ravine|\bcreek\b|headwaters|watershed|forest|greenway|natural area|conservation|reserve|provincial|mountain|nature (centre|house)/i.test(nm)) kind = 'trail';
          else if (/\bcove\b|\bpoint\b|\bbay\b|harbour|foreshore|landing|waterfront|\bbeach\b|belcarra|\bisland\b|\blake\b|\briver\b/i.test(nm)) kind = 'beach';
        }
        if (['park', 'trail', 'beach'].includes(kind)) kind = /a spray park/.test(s.summary) ? 'water' : /a playground/.test(s.summary) || s.play ? 'play' : kind;
        const list = STOCK[kind] || STOCK.sight, start = [...s.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % list.length;
        st = list[start];
        for (let k = 0; k < list.length; k++) { const c = list[(start + k) % list.length]; if ((stockUse[c[0]] || 0) < (stockUse[st[0]] || 0)) st = c; }
        stockUse[st[0]] = (stockUse[st[0]] || 0) + 1; stockPick[s.id] = st;
      }
      const big = h.includes('h-56');
      return `<div class="w-full ${h} relative overflow-hidden bg-slate-200 dark:bg-slate-800" role="img" aria-label="${esc(s.name)} (stock photo, may differ from the actual place)">
        <img src="https://images.pexels.com/photos/${st[0]}/pexels-photo-${st[0]}.jpeg?auto=compress&cs=tinysrgb&w=${big ? 960 : 640}" alt="" loading="lazy" class="w-full h-full object-cover">
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
        <span class="absolute left-2 bottom-2 max-w-[70%] truncate text-[7px] leading-tight text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,.7)]"><span class="sm:hidden">Stock photo, may differ</span><span class="hidden sm:inline">Stock photo · may differ from the actual place</span></span>
        ${big ? `<a data-act="noop" href="https://www.pexels.com/photo/${st[0]}/" target="_blank" rel="noopener" class="absolute right-2 bottom-2 max-w-[40%] truncate text-[7px] leading-tight text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,.7)] hover:text-white">Photo: ${esc(st[1])} · Pexels</a>` : ''}
      </div>`;
    }
    // 스톡 사진을 끄면 장소 종류에 맞는 일러스트 (사진처럼 보이지 않게 "Illustration" 표시)
    const sc = sceneSvg(s);
    return `<div class="w-full ${h} relative overflow-hidden" role="img" aria-label="${esc(s.name)} (illustration)">
        ${sc.svg}
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent pointer-events-none"></div>
        <span class="absolute right-6 top-1/2 -translate-y-1/2 text-white drop-shadow-lg select-none" aria-hidden="true">${typeIcon(kindGroup(s), 44)}</span>
        <span class="absolute right-2 bottom-2 text-[10px] px-1.5 py-0.5 rounded bg-black/35 text-white/85">Illustration</span>
      </div>`;
  }

  // 지도 핀에 마우스를 올리면 뜨는 작은 카드: 작은 사진, 이름, 한두 줄 설명, 부모 리뷰(있으면)
  miniCard(s) {
    const st = this.state.reviewsOn && this.reviewStats(s.id), says = SAYS[s.id];
    const meta = [isKid(s) ? kidProfile(s).agesText : '', s.price && !/^free$/i.test(s.price) ? s.price : '', s.area].filter(Boolean).map(esc).join(' · ');
    return `<div class="rounded-xl overflow-hidden bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-lg">
      ${this.cover(s, 'h-20')}
      <div class="p-2.5 text-xs">
        <p class="font-brand font-bold text-sm leading-snug">${esc(s.name)}</p>
        <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">${meta}</p>
        <p class="mt-1.5 text-slate-700 dark:text-slate-300 clamp2">${esc(s.summary)}</p>
        ${st ? `<p class="mt-1.5"><span class="text-amber-500" aria-hidden="true">★</span> <span class="font-semibold">${st.avg.toFixed(1)}</span> <span class="text-slate-500 dark:text-slate-400">· ${plural(st.n, 'parent review')}</span></p>` : ''}
        ${says ? `<p class="mt-1.5 text-slate-600 dark:text-slate-300 clamp2"><span class="font-semibold">Parents say:</span> ${esc(says)}</p>` : ''}
      </div></div>`;
  }
  // 지도에서 펼쳐 두는 추천 3곳 카드: 사진, 짧은 이름, 오늘 영업시간 (모르면 시간 줄은 없이)
  featCard(s, n) {
    let hrs = ''; try { hrs = dayHours(s, vanDate(0)) || ''; } catch (e) {}
    const short = s.name.replace(/\s*[:(].*$/, '').trim() || s.name;
    // 사진이 카드 전체를 채우고, 그 위에 이름과 영업시간이 글자로 떠요
    return `<div data-no="${n || ""}" class="relative rounded-xl overflow-hidden bg-slate-800 shadow-lg h-[78px] sm:h-[100px]">${this.cover(s, 'h-full')}${n ? `<span class="absolute left-1.5 top-1.5 z-10 w-4 h-4 rounded-full bg-white text-slate-900 text-[10px] font-extrabold leading-4 text-center shadow">${n}</span>` : ''}
      <div class="absolute inset-x-0 bottom-0 px-2 pb-1.5 pt-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white [text-shadow:0_1px_3px_rgba(0,0,0,.7)]"><p class="font-bold text-[10px] sm:text-[11px] leading-snug truncate">${esc(short)}</p>${hrs ? `<p class="text-[9px] sm:text-[10px] text-white/90 truncate">${esc(hrs)}</p>` : ''}</div></div>`;
  }
  card(s) {
    const c = CATS[s.cat], saved = this.state.plan.includes(s.id);
    const evHere = this._spotEvents && this._spotEvents[s.id];
    // 오른쪽 위 배지: New → 순위 → Classic → 아이 동반 (해당 없으면 배지 없음)
    const badge = this.isNew(s) ? 'New' : this.rankOf(s) ? this.rankLabel(s) : isVanClassic(s) ? CLASSIC.label
      : isKid(s) && !KIDS_ONLY ? 'Kid-friendly' : '';
    // 순위 배지는 크게, 1~3위는 금색으로 (New 배지일 땐 순위가 아니에요)
    const rank = badge && badge !== 'New' && this.rankOf(s);
    // 지금 가 볼 이유 중 가장 강한 것 하나 (행사·시즌·검색 증가). 순위의 근거라 제목 바로 밑에 둬요
    const tagWhy = spotTags(s).length ? { pick: true, label: tagLabel(spotTags(s).find(x => x.id === this.state.tag) || spotTags(s)[0]), text: (spotTags(s).find(x => x.id === this.state.tag) || spotTags(s)[0]).spots[s.id].why } : null;   // 해시태그가 있으면 이유 박스는 항상 (점수와 상관없이 모든 태그를 같게)
    const baseWhy = this.nowReasons(s).filter(x => x.score >= NOW_MIN)[0] || (s.filler ? this.pickReason(s) : null) || tagWhy;
    // 행사가 있으면 같은 이유 박스 안에 (따로 떠 있는 줄 없이 모든 카드가 같은 구조로)
    const evText = evHere ? eventReason(evHere.ev, s, evHere.next) : '';
    const why = baseWhy || (evText ? { pick: true, label: this.eventTitle(evHere.ev, s), text: evText } : null);
    const evExtra = evText && why && why.text !== evText ? evText : '';
    return `
    <article data-act="open" data-val="${s.id}" tabindex="0" aria-label="See details for ${esc(s.name)}" class="group relative cursor-pointer flex flex-col rounded-2xl sm:rounded-[6px] bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_8px_24px_rgba(15,23,42,.07)] hover:shadow-[0_2px_4px_rgba(15,23,42,.06),0_14px_32px_rgba(15,23,42,.12)] transition">
      ${spotTags(s).length || evHere ? `<p class="absolute top-1.5 left-1.5 sm:-top-2 sm:-left-2 z-20 flex gap-1">${spotTags(s).slice(0, 2).map(t => `<span class="text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md ${TAG_ON_PHOTO} shadow-md">${esc(tagLabel(t))}</span>`).join('')}${evHere ? `<span class="text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md ${evHere.ev.type === 'market' ? 'bg-[#F0E442] text-[#1f2328]' : 'bg-[#1f2328] text-white'} shadow-md">${evHere.ev.type === 'market' ? 'Market' : 'Event'}</span>` : ''}</p>` : ''}
      <div class="relative rounded-t-2xl sm:rounded-t-[6px] overflow-hidden">
        ${this.cover(s, 'h-28 sm:h-36')}
        <div class="absolute inset-x-0 top-0 px-2.5 sm:px-4 ${spotTags(s).length || evHere ? "pt-8" : "pt-3"} sm:pt-3.5 pb-8 sm:pb-10 bg-gradient-to-b from-black/70 via-black/30 to-transparent"><h3 class="font-brand text-[15px] sm:text-xl font-bold leading-tight tracking-[-0.01em] text-white [text-shadow:0_1px_3px_rgba(0,0,0,.5)]">${esc(s.name)}</h3>
        </div>
        ${/* 디자인 정리 (2026-11-16): Share/Save는 카드 맨 아래 큰 버튼 두 개 대신 사진 왼쪽 아래 아이콘으로 (오른쪽 아래는 사진 출처 자리) */''}
        <div class="absolute left-1.5 bottom-1.5 sm:left-2.5 sm:bottom-2.5 z-10 flex items-center gap-1.5">
          ${this.state.shareMsg && this.state.shareMsg.id === s.id ? `<span role="status" class="px-2 py-1 rounded-md bg-black/60 text-white text-[11px] font-semibold">${esc(this.state.shareMsg.text)}</span>` : ''}
          <button data-act="share" data-val="${s.id}" aria-label="Share ${esc(s.name)}" class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-sm text-white flex items-center justify-center"><svg aria-hidden="true" viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button>
          <button data-act="save" data-val="${s.id}" aria-pressed="${saved}" aria-label="${saved ? 'Saved' : 'Save'} ${esc(s.name)}" class="w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-sm flex items-center justify-center ${saved ? 'bg-white text-rose-600' : 'bg-black/45 hover:bg-black/65 text-white'}"><svg aria-hidden="true" viewBox="0 0 24 24" class="w-4 h-4" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg></button>
        </div>
      </div>
      <div class="px-2.5 sm:px-4 pt-2 sm:pt-3 pb-2.5 sm:pb-3.5 flex flex-col flex-1">
        ${(() => {
          // 카드의 주인공: 가 볼 이유 한 줄 (부모 후기의 첫 문장, 없으면 설명). 후기 전체·팁·입장료·행사 박스는 카드를 열면 나와요
          const line = (SAYS[s.id] ? String(SAYS[s.id]).split(/(?<=[.!?])\s/)[0] : s.summary) || '';
          // 본문 글꼴(IBM Plex) 보통 굵기: 굵은 글씨는 장소 이름 하나만 (2026-11-16, 사용자: 다 볼드라 읽기 힘들어요)
          return line ? `<p class="text-[13px] sm:text-[15px] leading-[1.5] text-slate-700 dark:text-slate-200 [display:-webkit-box] [-webkit-line-clamp:4] [-webkit-box-orient:vertical] overflow-hidden">${esc(line)}</p>` : '';
        })()}
        ${(() => {
          // 보조 정보 한 줄: 영업 상태 · 동네, 거리. 닫힘은 빨강 대신 회색 (밤에 카드가 온통 빨개지지 않게)
          // 두 줄로 (2026-11-16, 가독성): 첫 줄 영업 상태, 둘째 줄 동네 · 거리. 각 줄은 꺾이지 않게 한 줄로 자르고, 회색을 한 단계 진하게 (대비 약 7)
          // 걷는 시간("~1 min walk")은 폰에선 빼요: 2열 카드가 좁아서 줄 끝이 잘려요 (2026-11-16, 사용자)
          const dist = s.dist != null ? String(fmtDist(s.dist)) : '', [km, walk] = dist.split(/ · (?=~)/);
          const where = esc(s.area) + (dist ? ` · ${esc(km)}${walk ? `<span class="hidden sm:inline"> · ${esc(walk)}</span>` : ''}` : '');
          // "Closed · opens Tue 10am" → "Opens Tue 10am" (다시 여는 때가 있으면 닫혔다는 말은 빼요)
          const tidy = t => String(t).replace(/^Closed · opens\b/, 'Opens');
          let st = '';
          if (this.planLater() && HOURS_READY) { const ph = this.planHours(s); if (ph) st = `<span class="${ph.open ? 'text-emerald-700 dark:text-emerald-300 font-medium' : ''}">${esc(tidy(ph.text))}</span>`; }   // 규칙 (사용자, 2026-10-14): 영업시간을 모르면 "Hours unknown"을 보여주지 않아요
          else { const oi = openInfo(s); if (oi) st = `<span class="${oi.open ? 'text-emerald-700 dark:text-emerald-300 font-medium' : ''}">${esc(tidy(oi.text))}</span>`; }
          return `<div class="mt-auto pt-2 sm:pt-3 text-[13px] sm:text-sm leading-[1.35] text-slate-600 dark:text-slate-300">${st ? `<p class="truncate">${st}</p>` : ''}<p class="truncate">${where}</p></div>`;
        })()}
      </div>
    </article>`;
  }

  // 안내 페이지로 들어왔을 때 맨 위 안내 띠: 지금 보는 안내 이름과 전체 보기 버튼
  guideBanner() {
    const g = this.state.guide;
    if (!g) return '';
    // 모바일에서도 한 줄: 제목은 말줄임, 버튼은 줄바꿈 없이
    // 밝은 모드에서도 띠와 버튼이 눈에 띄게: 진한 배경 + 테두리, 버튼은 알약 모양
    const box = 'mt-4 flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-100 px-3 py-2 text-sm text-violet-900 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-100', btn = 'ml-auto shrink-0 whitespace-nowrap min-h-[36px] px-3.5 py-1 rounded-full font-semibold border border-violet-600 bg-white text-violet-800 shadow-sm hover:bg-violet-50 dark:border-violet-700 dark:bg-violet-900 dark:text-violet-100 dark:hover:bg-violet-800';
    // "Show all places"를 눌러 내 주변 5 km의 모든 장소를 보는 중: 되돌아가는 버튼만
    if (this.state.guideAll) return `<div class="${box}"><span class="min-w-0 truncate font-semibold">All places within 5 km</span><button data-act="guideback" title="Back to ${esc(g.title)}" class="${btn}">Go back</button></div>`;
    // 실내·도시 필터를 끄면 안내 목록 제한이 풀려 개수가 맞지 않으니 띠도 숨겨요
    // 도시 안내는 위치(그 도시 5 km)가 켜져 있는 동안 띠를 보여주고, 버튼으로 위치·카테고리 필터를 풀어요
    const cityOn = !!g.cityKey && this.state.nearKey === g.cityKey;
    if (!this.guideActive() && !cityOn) return '';
    return `<div class="${box}"><span class="min-w-0 truncate font-semibold" title="${esc(g.title)}">${esc(g.title)}</span>${cityOn ? '' : `<span class="shrink-0 text-violet-700 dark:text-violet-300">${g.set.size} places</span>`}<button data-act="guideclear" class="${btn}">Show all places</button></div>`
  }
  // 안내 페이지의 장소 제한이 지금 적용되는지: 실내·도시 필터가 켜져 있는 동안, 또는 "Show all places"를 누르기 전까지
  guideActive() {
    const g = this.state.guide;
    if (!g || this.state.guideAll) return false;
    if (g.indoor && !this.state.indoor) return false;
    if (g.cityKey) return false;   // 도시 안내는 그 도시 기준 5 km 안의 모든 장소 (이웃 도시 포함), 안내 목록으로 좁히지 않아요
    return true;
  }
  // 안내 페이지로 들어오면 카테고리 필터를 그 안내의 종류로 맞춰요 (안내 장소의 60% 이상이 한 그룹일 때, 아니면 All). 주소의 ?cat= 가 있으면 그게 우선
  guideCat() {
    const g = this.state.guide; if (!g) return {};
    const n = {}; let tot = 0;
    g.set.forEach(id => { const s = byId(id); if (s) { const k = kindGroup(s); n[k] = (n[k] || 0) + 1; tot++; } });
    const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    if (!top || n[top] < tot * 0.6) return {};
    this.urlDefaults.cat = top;
    return { cat: top };
  }
  listView(items) {
    const { radius } = this.state;
    if (!items.length && this.nearActive() && radius !== 'any') {
      // 거리 제한 없이 다시 세어서, 가장 가까운 결과까지 한 번에 넓히는 버튼을 보여줘요 (없으면 아래 "Nothing matched"로)
      this.state.radius = 'any';
      const all = this.list();
      this.state.radius = radius;
      if (all.length || !this.state.q) {
        const nearest = all.length ? Math.min(...all.map(s => s.dist)) : null;
        const target = nearest == null ? RADII[RADII.indexOf(radius) + 1] : RADII.find(r => r !== 'any' && r >= nearest) || 'any';
        const n = all.filter(s => target === 'any' || s.dist <= target).length;
        const what = this.state.q ? (this.state.kw.length ? this.state.kw.map(k => k.label).join(' or ') : `matches for “${esc(this.state.q)}”`) : 'places';
        return `
      <div id="list-top" class="mt-8 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-10 text-center">
        <p class="font-brand text-lg font-bold">No ${esc(what)} within ${radiusLabel(radius)} of ${esc(this.originLabel())}</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">${nearest != null ? `The nearest is ${fmtDist(nearest)} away.` : `Try a wider radius${this.state.cat !== 'all' ? ' or another category' : ''}.`}</p>
        <button data-act="radius" data-val="${target}" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">${target === 'any' ? `Show ${nearest != null ? plural(n, 'place') : 'any distance'}` : `Show ${nearest != null ? `${plural(n, 'place')} within` : 'within'} ${radiusLabel(target)}`}</button>
      </div>`;
      }
    }
    // 검색 결과가 없을 때: 조건을 하나 빼 보라고 안내하고 예시 검색어를 보여줘요
    if (!items.length && this.state.q) return `
      <div class="mt-8 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-10 text-center">
        <p class="font-brand text-lg font-bold">Nothing matched “${esc(this.state.q)}”</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Remove one of the chips above, or try another search.</p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          ${(['free things to do this weekend', 'spray park near me', 'playground in burnaby', 'rainy day indoor', 'farm this saturday', 'museum tomorrow']).map(x => `<button data-act="qtry" data-val="${esc(x)}" class="px-3 py-1.5 rounded-md text-sm font-semibold   text-slate-700   dark:text-slate-200">${esc(x)}</button>`).join('')}
        </div>
        <button data-act="qclear" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Clear search</button>
      </div>`;
    if (!items.length) return `
      <div class="mt-8 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-12 text-center">
        ${this.state.openNow && this._hidden && (this._hidden.closed + this._hidden.unknown) ? `
        <p class="font-brand text-lg font-bold">Nothing here is open right now</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">${this._hidden.closed} closed and ${this._hidden.unknown} with unknown hours are hidden.</p>
        <button data-act="opennow" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Show all, open or not</button>` : this.state.indoor || this.state.kidsOnly ? `
        <p class="font-brand text-lg font-bold">No ${[this.state.kidsOnly && 'kid-friendly', this.state.indoor && 'indoor'].filter(Boolean).join(' ')} places here</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Try another category, or loosen the filters.</p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          ${this.state.indoor ? '<button data-act="indoor" class="px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Include outdoor places</button>' : ''}
          ${this.state.kidsOnly ? '<button data-act="kids" class="px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Show all ages</button>' : ''}
        </div>` : `
        <p class="font-brand text-lg font-bold">No places here yet</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Try another category.</p>
        <button data-act="cat" data-val="all" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Show all places</button>`}
      </div>`;
    const grid = list => `<div class="mt-6 grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3">${list.map(s => this.card(s)).join('')}</div>`;
    // 카드 목록 제목: "Events this week"(행사)와 구별되게 크게
    const heading = (id, title, sub) => `
      <div id="${id}" class="mt-8 scroll-mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 class="text-2xl font-extrabold tracking-tight">${title}</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">${sub}</p>
      </div>`;
    // 행사·파머스 마켓은 위쪽 Events / Markets 탭으로 옮겼어요 (2026-10-01)
    const events = '';
    // 나머지(언제 가도 같은 곳)는 12개씩 "Show more"
    const more = rest => grid(rest);   // "Show more" 없이 전부 보여줘요
    // 키워드 검색: 관련도 순 결과 하나로 (지금 가 볼 이유 순위는 카드 배지·이유 박스에 그대로 남아요)
    if (this.state.q && this.state.kw.length) return heading('list-top', `Results for “${esc(this.state.q)}”`, `${plural(items.length, 'place')}, best match first.`) + more(items);
    if (this.state.sort !== 'fresh') return heading('list-top', 'Closest first', plural(items.length, 'place')) + more(items) + events;
    // 순위(번호)는 지금 가 볼 이유가 있는 곳에만. 10곳을 채운 곳은 번호 없이 "Also worth a try"로
    let ranked = items.filter(s => this.freshRank(s) <= 1), fill = items.filter(s => s.filler);
    let rest = items.filter(s => this.freshRank(s) > 1 && !s.filler);
    const pinned = this.state.entryId && items.find(s => s.id === this.state.entryId);
    if (pinned) { ranked = ranked.filter(s => s !== pinned); fill = fill.filter(s => s !== pinned); rest = rest.filter(s => s !== pinned); if (ranked.length || (!fill.length && !rest.length)) ranked = [pinned, ...ranked]; else if (fill.length) fill = [pinned, ...fill]; else rest = [pinned, ...rest]; }
    const reasons = 'an event here or something in season';
    // 날짜 계획: "Worth going this weekend"처럼 그 날 기준으로
    const w = this.state.when, period = w === 'weekend' ? 'this weekend' : w === 'today' ? 'today' : w === 'tomorrow' ? 'tomorrow' : w ? `on ${WHEN[w]}` : '';
    const newCount = ranked.filter(s => this.isNew(s)).length;
    // 안내 페이지는 제목 없이 한 목록으로: 지금 갈 이유가 있는 곳이 맨 앞, 이어서 나머지 (Worth going / Also worth a try / Good any day로 나누지 않아요)
    if (this.state.guide) return `<div id="list-top" class="scroll-mt-4"></div>${more([...ranked, ...fill, ...rest])}`;
    return `
      ${ranked.length ? `${heading('list-top', period ? `Worth going ${period}` : 'Worth going now', '')}
      ${newCount ? `<p class="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">${plural(newCount, 'new place')} since your last visit, shown first.</p>` : ''}
      ${grid(ranked)}` : ''}
      ${fill.length ? (ranked.length ? `
      <div class="mt-8">
        <h3 class="text-lg font-bold">Also worth a try</h3>
      </div>` : heading('list-top', 'Top picks', '')) + grid(fill) : ''}
      ${events}
      ${rest.length ? `${heading('list-rest', ranked.length || fill.length ? 'Good any day' : 'Places', '')}
      ${more(rest)}` : ''}`;
  }

  mapView(items) {
    const origin = this.origin();
    // Explore 추천 결과에서 왔으면 그 장소들만, 추천 순서 번호(1, 2, 3…)로
    const picks = this.state.mapPicks;
    if (picks) items = picks.map(byId).filter(Boolean).map((s, i) => ({ ...s, pickNo: i + 1, dist: origin ? km(origin, s) : null }));
    const mark = kindGroup;
    // 실제 지도는 다 그린 뒤 drawMap()이 #lmap에 그려요 (핀·기준 위치·반경 원)
    // 행사·파머스 마켓 핀: Events·Markets 탭과 같은 기준(앞으로 6주, 위치 필터). 추천 장소만 보는 지도엔 안 그려요
    const evAll = picks ? [] : this.upcomingEvents(45).map(ev => { const sp = ev.spotId && byId(ev.spotId); return ev.lat != null ? ev : sp ? { ...ev, lat: sp.lat, lng: sp.lng } : null; }).filter(Boolean).filter(ev => !this.state.kw.length || this.state.kw.some(k => k.re.test(`${ev.name} ${ev.summary || ""} ${ev.venue || ""} ${ev.area || ""} ${ev.type === "market" ? "market farmers market" : ev.type}`)));   // 검색 중이면 검색어에 맞는 행사·마켓만
    const evMarkets = evAll.filter(ev => ev.type === 'market'), evOthers = evAll.filter(ev => ev.type !== 'market');
    const evCat = this.state.cat === 'events', showEv = evCat || this.state.mapEvents !== false, showMk = evCat || this.state.mapMarkets !== false;   // 카테고리에서 Events를 고르면 행사·마켓을 지도에 바로 켜요
    const evPin = ev => ({ id: ev.id, name: ev.name, forParents: !!ev.forParents, lat: ev.lat, lng: ev.lng, market: ev.type === 'market', when: `${dayLabel(ev.next)} · ${eventHours(ev)}`, spotId: ev.spotId && byId(ev.spotId) ? ev.spotId : '', source: ev.source || '' });
    // 지도에 카드로 펼칠 3곳 = 아래 목록 카드의 맨 앞 3곳과 같아요 (목록 순서와 똑같이: 지금 갈 이유 있는 곳 > 채움 > 나머지)
    const rank = (() => {
      if (picks) return [];
      const sorted = this.state.q && this.state.kw.length || this.state.sort !== 'fresh' ? items : [...items.filter(s => this.freshRank(s) <= 1), ...items.filter(s => s.filler), ...items.filter(s => this.freshRank(s) > 1 && !s.filler)];
      const pin = this.state.entryId && sorted.find(s => s.id === this.state.entryId && s.lat != null);
      return (pin ? [pin, ...sorted.filter(s => s !== pin)] : sorted).filter(s => s.lat != null && byId(s.id)).slice(0, 3).map(s => s.id);
    })();
    this._map = { items: items.map(s => ({ id: s.id, name: s.name, lat: s.lat, lng: s.lng, color: groupColor(s), ink: groupInk(s), grp: kindGroup(s), mark: mark(s), num: typeof mark(s) === 'number' })), picks: !!picks, rank,
      events: [...(showEv ? evOthers : []), ...(showMk ? evMarkets : [])].map(evPin) };
    const evToggle = (act, on, label, n) => `<button data-act="${act}" aria-pressed="${on}" title="${on ? 'Click to hide on the map' : 'Click to show on the map'}" class="flex items-center gap-0.5 px-2 py-0.5 rounded-md border ${on ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 dark:border-slate-600 bg-white/85 dark:bg-slate-900/80 backdrop-blur-sm shadow text-slate-500 dark:text-slate-400 line-through decoration-1'}"><span aria-hidden="true">${on ? '✓' : '+'}</span>${label} <span class="font-normal">${n}</span></button>`;
    const picksBar = picks ? `
    <div class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl p-4 bg-violet-50   dark:bg-violet-500/10 ">
      <p class="font-semibold text-violet-900 dark:text-violet-100">Showing your ${items.length} picks from Explore</p>
      <button data-act="view" data-val="list" class="text-sm font-semibold  text-violet-800 dark:text-violet-200">← Back to the list</button>
      <button data-act="mapall" class="ml-auto text-sm font-semibold  text-slate-600 dark:text-slate-300">Show all places</button>
    </div>` : '';
    return `${picksBar}
    <div class="mt-2 sm:mt-3 grid grid-cols-1 gap-2 sm:gap-3 max-sm:-mx-4">
      <div class="min-w-0 max-sm:rounded-none rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    overflow-hidden">
        ${picks ? `<div class="px-3 sm:px-5 py-1 sm:py-2 flex flex-wrap gap-x-2.5 gap-y-0.5 sm:gap-3 text-[10px] sm:text-[11px] font-semibold   ">
          ${[...new Set(items.map(kindGroup))].map(g => `<span class="flex items-center gap-1 sm:gap-1.5"><span class="w-5 h-5 rounded-full flex items-center justify-center" style="background:${CAT_GROUPS[g].color};color:${CAT_GROUPS[g].ink}">${typeIcon(g, 12)}</span>${CAT_GROUPS[g].label}</span>`).join('')}
        </div>` : ''}
        <div class="relative">
          ${(() => {
            if (picks) return '';
            const cc = this._catCounts || {}, total = Object.values(cc).reduce((a, b) => a + b, 0);
            // Events는 칩 줄에서 빼요: 바로 아래 Events·Markets 토글과 겹쳐서 (2026-11-19, 사용자)
            const cats = [['all', `(${total}) All`, '', '#5c6e6d'], ['hot', `(${cc.hot || 0}) What’s on`, '', '#226277', 'What’s on'], ...catOptions().filter(k => k !== 'events').map(k => k === 'events' ? ['events', `(${evAll.length}) Events`, '', '#8e4a80', 'Events'] : [k, `(${cc[k] || 0}) ${CAT_GROUPS[k].label}`, '', CAT_GROUPS[k].color, CAT_GROUPS[k].label]).filter(c => c[0] === this.state.cat || c[1].indexOf("(0)") !== 0).sort((a, b) => a[4].localeCompare(b[4]))];
            // 2026-11-19: 지도 맨 위에 장소 종류 칩을 가로 스크롤 한 줄로 (끝에 Events·Markets 토글). 데스크톱도 폰과 같아요 (예전 왼쪽 세로 목록은 없앴어요)
            const count = k => k === 'all' ? total : k === 'events' ? evAll.length : (cc[k] || 0);
            const chip = ([k, , icon, color, name]) => `<button data-act="cat" data-val="${k}" aria-pressed="${this.state.cat === k}"${k === 'hot' ? ` title="Places with an event or market ${this.state.when ? 'on the days you picked' : 'in the next 7 days'}, or something in season"` : ''} class="shrink-0 flex items-center gap-1 sm:gap-1.5 pl-0.5 sm:pl-1 pr-2 sm:pr-3 py-0.5 sm:py-1 rounded-md shadow-md border ${this.state.cat === k ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white/95 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'}"><span class="w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full flex items-center justify-center" style="background:${k === 'events' ? EV_PIN.events.color : color};color:${k === 'events' ? EV_PIN.events.ink : ((CAT_GROUPS[k] || {}).ink || '#fff')}">${typeIcon(k, innerWidth < 640 ? 12 : 14)}</span>${esc(name || 'All')}<span class="font-normal opacity-90">${count(k)}</span></button>`;
            const tog = (a, on, l, n) => evToggle(a, on, l, n).replace('class="flex', 'class="shrink-0 py-0.5 sm:py-1.5 shadow-md flex');
            return `<div data-keep-scroll="mapchips" role="group" aria-label="Category" class="absolute inset-x-0 top-2 z-20 flex items-center gap-1.5 px-2 sm:px-3 pb-1 overflow-x-auto no-scrollbar text-xs sm:text-[13px] font-semibold">
              <!-- All 칩은 안 보여요: 아무 칩도 안 고르면 전체예요 (켜진 칩을 다시 누르면 꺼져요. 사용자, 2026-11-19) -->
              ${cats.filter(c => c[0] !== 'all' && !(c[0] === 'hot' && !cc.hot && this.state.cat !== 'hot')).map(chip).join('')}
            </div>
            <div class="absolute left-2 sm:left-3 top-10 sm:top-12 z-20 flex items-center gap-1.5 text-[11px] sm:text-[13px] font-semibold">${tog('mapevents', showEv, `<span class="w-4 h-4 rounded-full flex items-center justify-center text-white mr-0.5" style="background:${EV_PIN.events.color};color:${EV_PIN.events.ink}">${typeIcon('events', 10)}</span>Events`, evOthers.length)}${tog('mapmarkets', showMk, `<span class="w-4 h-4 rounded-full flex items-center justify-center text-white mr-0.5" style="background:${EV_PIN.market.color};color:${EV_PIN.market.ink}">${typeIcon('market', 10)}</span>Markets`, evMarkets.length)}</div>`;
          })()}
          <div id="lmap" class="w-full h-[calc(100svh-230px)] min-h-[360px] bg-slate-100 dark:bg-slate-800" role="region" aria-label="Map of places"></div>
          <div id="mapsheet" hidden class="absolute inset-x-0 bottom-3 z-20" role="region" aria-label="Places near the pin you tapped"></div>
          ${(() => {
            // 폰: 지도 오른쪽 아래 "내 위치" 버튼 (2026-11-19). 위의 Near me와 같은 일: 내 위치를 기준으로 가까운 곳을 보여줘요. 카드 줄이 뜨면 그 위로 올라가요
            const s = this.state, on = s.nearKey === 'here' && this.nearActive();
            return `<button data-act="geo" ${s.geoBusy ? 'disabled aria-busy="true"' : ''} aria-label="${on ? 'Showing places near you' : 'Show places near me'}" title="Near me" class="sm:hidden absolute right-3 bottom-5 [#mapsheet:not([hidden])~&]:bottom-[156px] z-20 w-11 h-11 rounded-full flex items-center justify-center shadow-md border transition-[bottom] ${on ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white border-slate-200 text-violet-700 dark:bg-slate-800 dark:border-slate-700 dark:text-violet-300'} disabled:opacity-60"><svg viewBox="0 0 24 24" class="w-5 h-5 ${s.geoBusy ? 'animate-spin' : ''}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>`;
          })()}
        </div>
      </div>
      ${picks ? '' : this.mapEventsList()}
      ${picks ? '' : this.newsSection()}
      ${picks ? '' : this.safetySection()}
      <div data-keep-scroll="maplist" class="hidden grid grid-cols-1 gap-1.5 sm:gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>p]:col-span-full">
        ${evCat && this._map.events.length ? `<p class="px-1 pt-0.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Events & markets · next 6 weeks</p>${this._map.events.map((ev, i) => `
          <div class="relative"><button data-act="evfocus" data-val="${i}" data-maphl="ev:${i}" class="w-full text-left rounded-xl p-2 sm:p-4 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]      flex gap-3">
            <span class="shrink-0" aria-hidden="true">${evDot(ev.market, 28)}</span>
            <span class="flex-1 min-w-0 pr-14">
              <span class="block font-brand font-bold truncate">${esc(ev.name)}${ev.forParents ? ' ' + PARENTS_BADGE : ''}</span>
              <span class="block text-xs text-slate-500 dark:text-slate-400 truncate">${ev.market ? 'Market' : 'Event'}, ${esc(ev.when)}</span>
            </span>
          </button><button data-act="shareev" data-val="${esc(ev.id)}" aria-label="Share ${esc(ev.name)}" class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">${this.state.shareMsg && this.state.shareMsg.id === ev.id ? esc(this.state.shareMsg.text) : 'Share'}</button></div>`).join('')}<p class="px-1 pt-1 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Places</p>` : ''}
      </div>
      ${items.length ? (() => {
        // "Show more" 없이 전부 보여줘요 (스크롤이 끊기지 않게)
        return `<div class="hidden grid grid-cols-2 gap-1.5 sm:gap-5 md:grid-cols-3">${items.map(s => this.card(s)).join('')}</div>`;
      })() : evCat ? '' : '<p class="max-sm:px-4 text-sm text-slate-500">No places match these filters.</p>'}
      ${picks ? '' : `<p class="mt-4 sm:mt-6 max-sm:px-4 text-sm text-slate-600 dark:text-slate-300">Know a great place for kids that’s missing? <button data-act="suggest" class="font-semibold text-violet-700 dark:text-violet-300 underline underline-offset-2">Suggest a place</button></p>`}
    </div>`;
  }
  // 지도 밑 "Good to know this month" (2026-11-19, 사용자: 뉴스 섹션 3·4번): 무료·할인(Free), 건강(Health), 아이 용품 리콜(Recall).
  // data/news.json에서 오늘이 until 이전인 것만, 리콜 → 건강 → 무료 순. 요약은 우리 말로, 출처 링크를 꼭 달아요. spotId가 있으면 그 장소 창을 여는 링크도
  newsSection() {
    // (2026-11-20, 사용자: 아이와 여행·이동에 필요한 소식 위주로) 이동 소식(페리·도로·대중교통·공항·여행 용품 리콜)이 먼저, 그다음 나들이(무료)·건강
    // (2026-12-01, 사용자: 안전·정부 정책·아이 관련 알아야 할 것도) 안전(safety) → 건강 → 학교(school) → 돈·혜택(money) 을 이동 소식 다음, 무료 나들이 앞에. 8개까지
    const today = vanDate(0), order = { ferry: 0, road: 1, transit: 2, flight: 3, gear: 4, recall: 5, safety: 6, health: 7, school: 8, money: 9, free: 10 };
    const list = NEWS.filter(n => n && n.title && (!n.until || n.until >= today)).sort((a, b) => (order[a.type] ?? 99) - (order[b.type] ?? 99) || (b.date || '').localeCompare(a.date || '')).slice(0, 8);
    if (!list.length) return '';
    const badge = { ferry: ['Ferries', TAG_NEUTRAL], road: ['Roads', TAG_NEUTRAL], transit: ['Transit', TAG_NEUTRAL], flight: ['Flights', TAG_NEUTRAL], gear: ['Travel gear recall', 'border-rose-300 text-rose-700 dark:border-rose-400/50 dark:text-rose-300'], recall: ['Recall', 'border-rose-300 text-rose-700 dark:border-rose-400/50 dark:text-rose-300'], health: ['Health', TAG_NEUTRAL], safety: ['Safety', 'border-amber-300 text-amber-800 dark:border-amber-400/50 dark:text-amber-300'], school: ['School', TAG_NEUTRAL], money: ['Benefits', TAG_NEUTRAL], free: ['Free', TAG_NEUTRAL] };
    const item = n => { const [label, cls] = badge[n.type] || ['News', 'border-slate-300 text-slate-600']; const sp = n.spotId && byId(n.spotId); return `
        <li class="py-3 border-b border-slate-200 dark:border-slate-700 sm:border-0">
          <div class="flex items-center gap-2"><span class="inline-block px-2 py-0.5 rounded-md border text-[11px] sm:text-xs font-semibold ${cls}">${label}</span>${n.date ? `<span class="text-xs text-slate-400 dark:text-slate-500">${esc(shortDate(n.date))}</span>` : ''}</div>
          <p class="mt-1.5 font-brand font-bold text-[15px] sm:text-base leading-snug">${esc(n.title)}</p>
          <p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">${esc(n.summary || '')}</p>
          <p class="mt-1.5 text-xs flex flex-wrap gap-x-3 gap-y-1">${n.source && /^https:\/\//.test(n.source.url || '') ? `<a href="${esc(n.source.url)}" target="_blank" rel="noopener" class="font-semibold text-violet-700 dark:text-violet-300">${esc(n.source.name || 'Source')} ↗</a>` : ''}${sp ? `<button data-act="open" data-val="${esc(sp.id)}" class="font-semibold text-violet-700 dark:text-violet-300">See ${esc(sp.name)} ›</button>` : ''}</p>
        </li>`; };
    return `
      <section class="max-sm:px-4 pt-2 pb-6" aria-label="Good to know this month">
        <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Good to know this month</h2>
        <ul class="mt-1 sm:grid sm:grid-cols-2 sm:gap-x-8">${list.map(item).join('')}</ul>
      </section>`;
  }
  // 지도 밑 행사 목록 아래: 긴급 연락처 + 아이를 잃어버렸을 때 (2026-11-19, 사용자). 전화번호는 모두 공식 출처에서 확인한 것만 넣어요 (확인 날짜·출처를 카드 아래에 적어요).
  // 다른 도시 경찰 비긴급 번호는 공식 목록이 없어서 E-Comm 911(공식)의 찾기 페이지로 연결해요. 번호를 바꿀 땐 SAFETY 한 곳만 고치면 돼요
  safetySection() {
    const S = SAFETY, call = (tel, label, cls) => `<a href="tel:${tel}" class="shrink-0 h-9 inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold ${cls}"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>${label}</a>`;
    const soft = 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';
    const row = (title, sub, actions) => `<li class="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><div class="min-w-0 flex-1"><p class="font-semibold text-sm text-slate-900 dark:text-slate-100">${title}</p><p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">${sub}</p></div><div class="flex flex-col items-end gap-1.5">${actions}</div></li>`;
    const src = list => list.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener" class="underline">${name}</a>`).join(' · ');
    const card = (title, body, foot) => `<div class="rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"><h3 class="${MODAL_H3}">${title}</h3>${body}<p class="mt-3 text-[11px] text-slate-400 dark:text-slate-500">${foot}</p></div>`;
    const numbers = card('Emergency numbers', `<ul class="mt-3 divide-y divide-slate-200 dark:divide-slate-700">
      ${row('911 · Emergency', 'Someone is hurt or in danger, a fire, or your child is missing', call('911', 'Call 911', 'bg-rose-600 text-white hover:bg-rose-700'))}
      ${row('8-1-1 · HealthLink BC', 'Not sure it’s an emergency? Talk to a nurse, 24/7', call('811', 'Call 8-1-1', soft))}
      ${row('Poison Control', `If your child swallowed something. 24/7 · ${S.poison.local} or ${S.poison.free}`, call(S.poison.local.replace(/\D/g, ''), 'Call', soft))}
      ${row('Police, non-emergency', 'Not urgent, like a theft you found later. Each city has its own number.', `<a href="${S.policeFinder}" target="_blank" rel="noopener" class="shrink-0 h-9 inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold ${soft}">Find your city’s ↗</a>`)}
      ${row('BC Children’s Hospital Emergency', `${S.bcch.address} · open 24/7, kids 16 and under`, `<a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(S.bcch.maps)}" target="_blank" rel="noopener" class="shrink-0 h-9 inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>Directions</a>`)}
    </ul>`, `Checked ${esc(shortDate(S.checked))}: ${src(S.sources.numbers)}`);
    const step = (n, html) => `<li class="flex gap-3"><span class="shrink-0 w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-bold flex items-center justify-center">${n}</span><p class="text-sm leading-relaxed text-slate-800 dark:text-slate-200">${html}</p></li>`;
    const tip = html => `<li class="flex gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300"><span aria-hidden="true" class="text-slate-400">•</span><span>${html}</span></li>`;
    const missing = card('If your child goes missing', `
      <ol class="mt-3 space-y-2.5">
        ${step(1, 'Look quickly around the spot you last saw them and anywhere they love to go, like the play structure or the water.')}
        ${step(2, 'Tell staff or security right away. Malls, museums and attractions can watch the exits and make announcements.')}
        ${step(3, '<span class="font-semibold">Call 911 if you can’t find them.</span> There is no waiting period to report a missing child in BC.')}
        ${step(4, 'Tell police what they’re wearing, their height and where you last saw them. Show a recent photo.')}
      </ol>
      <p class="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Before you head out</p>
      <ul class="mt-1.5 space-y-1">
        ${tip('Take a photo of your child that morning, so you have their exact clothes.')}
        ${tip('Write your phone number on their wrist or a tag, and teach them to ask a staff member or a parent with kids for help.')}
        ${tip('Pick a meeting spot when you arrive, like “if we get separated, go to the ticket desk.”')}
      </ul>`, `Sources: ${src(S.sources.missing)}`);
    return `
      <section class="max-sm:px-4 pt-2 pb-8" aria-label="Safety and emergency info">
        <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Safety &amp; emergency info</h2>
        <div class="mt-3 grid gap-3 sm:grid-cols-2 items-start">${numbers}${missing}</div>
      </section>`;
  }
  // 지도 밑 "Events, markets & festivals" (2026-11-19, 사용자 예시): 다가오는 행사 5개. 사진(행사가 열리는 장소 사진) · 종류 배지 · 이름 · 날짜.
  // 누르면 그 장소 창이 열려요 (장소 창에 행사 날짜·시간이 있어요). 위치 필터(반경)를 따라요. 전체는 Events 탭
  mapEventsList() {
    // 어른 위주 행사(forParents)는 여기선 빼요 (아이 나들이 목록이라서). Events 탭(See all)에는 그대로 있어요. 6개 = 데스크톱 2열이 딱 맞게
    const list = this.upcomingEvents(45).filter(ev => ev.spotId && byId(ev.spotId) && !ev.forParents).slice(0, 6);
    if (!list.length) return '';
    const row = ev => { const sp = byId(ev.spotId); return `
        <li><button data-act="open" data-val="${esc(ev.spotId)}" class="w-full flex items-center gap-3 sm:gap-4 py-2.5 text-left">
          <div class="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-md overflow-hidden pointer-events-none">${this.cover(ev.photo ? { ...sp, photo: ev.photo } : sp, 'h-full')}</div>
          <div class="min-w-0 flex-1">
            <p class="font-brand font-bold text-[15px] sm:text-base leading-snug clamp2">${esc(ev.name)}</p>
            <p class="mt-1 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">${esc(eventWhen(ev))}</p>
            <p class="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">${esc(EVENT_TYPES[ev.type] || 'Event')}${ev.area ? ` · ${esc(ev.area)}` : ''}</p>
          </div>
        </button></li>`; };
    return `
      <section class="max-sm:px-4 pt-3 sm:pt-5 pb-6">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Events, markets &amp; festivals</h2>
          <button data-act="view" data-val="events" class="shrink-0 text-sm font-semibold text-violet-700 dark:text-violet-300">See all ›</button>
        </div>
        <ul class="mt-2 sm:grid sm:grid-cols-2 sm:gap-x-8">${list.map(row).join('')}</ul>
      </section>`;
  }
  // 장소 창 지도 밑 "가까운 정류장": 지도 타일(OpenStreetMap 데이터)에 들어 있는 버스·전철 정류장 중 가까운 3곳과 걸어서 몇 분인지 (사용자, 2026-11-23: 대중교통으로 어떻게 가는지)
  // 지도가 다 그려진 뒤(idle) 화면에 실린 타일에서 찾아요. 없으면 아무것도 안 보여요 (By transit 버튼으로 구글 길찾기)
  // 대중교통: TransLink GTFS로 미리 만든 data/transit.json (tools/transit-build.ps1) 에서 가까운 SkyTrain 역과 버스 정류장·노선 번호 (사용자, 2026-11-23)
  // 장소 창을 처음 열 때 한 번만 받아요. TransLink 약관대로 출처 문장(legend)을 같이 보여줘요. 이 데이터가 없는 곳(애보츠포드·칠리왁 등)은 지도 타일의 정류장 이름으로 (nearStops)
  async renderTransit(s) {
    if (!this._transit) this._transit = fetch('/data/transit.json').then(r => r.ok ? r.json() : null).catch(() => null);
    const data = await this._transit, t = data && data.spots && data.spots[s.id];
    const box = document.getElementById('mtransit');
    if (!t || !box || !box.isConnected) return;
    const walk = d => `${Math.max(1, Math.round(d / 80))} min walk`;
    const chip = (label, cls) => `<span class="shrink-0 text-xs font-semibold px-1.5 py-px rounded ${cls}">${esc(label)}</span>`;
    const railKind = l => /SeaBus/i.test(l) ? 'SeaBus' : /West Coast Express/i.test(l) ? 'Train' : 'SkyTrain';
    const rows = [];
    if (t.rail) rows.push(`<li class="flex items-baseline gap-2">${chip(railKind(t.rail.l[0] || ''), 'bg-sky-600 text-white')}<span class="min-w-0"><span class="font-semibold">${esc(t.rail.n)}</span> <span class="text-slate-500 dark:text-slate-400">${esc(t.rail.l.join(', '))} · ${walk(t.rail.d)}</span></span></li>`);
    (t.bus || []).forEach(b => {
      const day = b.r.filter(r => !/^N\d/.test(r));   // 밤 버스(N9 등)는 빼요 (아이와 낮 나들이라서)
      if (!day.length) return;
      rows.push(`<li class="flex items-baseline gap-2">${chip('Bus', 'bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200')}<span class="min-w-0"><span class="font-semibold">${esc(day.join(' · '))}</span> <span class="text-slate-500 dark:text-slate-400">${esc(b.n)} · ${walk(b.d)}</span></span></li>`);
    });
    if (!rows.length) return;
    box.dataset.src = 'translink';
    box.innerHTML = `<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Getting here by transit</p><ul class="mt-1 space-y-1">${rows.join('')}</ul>
      <p class="mt-1.5 text-[10px] leading-snug text-slate-400 dark:text-slate-500">${esc(data.legend)}</p>`;
  }
  nearStops(gl, s) {
    const box = document.getElementById('mtransit');
    if (!box) return;
    const run = () => {
      if (!box.isConnected || box.dataset.src === 'translink') return;
      let feats = [];
      try { feats = gl.querySourceFeatures('openmaptiles', { sourceLayer: 'poi' }); } catch (e) { return; }
      const seen = new Map();
      feats.forEach(f => {
        const p = f.properties || {}, cls = p.class, sub = p.subclass || '';
        const rail = cls === 'rail' || cls === 'railway' || /^(station|halt|subway|tram_stop|light_rail)/.test(sub);
        const bus = cls === 'bus' || /bus_(stop|station)/.test(sub);
        const ferry = cls === 'ferry_terminal';
        if (!(rail || bus || ferry)) return;
        const name = p['name:latin'] || p.name_en || p.name; if (!name || f.geometry.type !== 'Point') return;
        const [lng, lat] = f.geometry.coordinates, d = km(s, { lat, lng }) * 1000;
        const key = name.toLowerCase();
        if (d <= 800 && (!seen.has(key) || seen.get(key).d > d)) seen.set(key, { name, d, kind: rail ? 'rail' : ferry ? 'ferry' : 'bus' });
      });
      const list = [...seen.values()].sort((a, b) => a.d - b.d).slice(0, 3);
      if (!list.length) return;
      const icon = k => k === 'rail' ? 'SkyTrain/rail' : k === 'ferry' ? 'Ferry' : 'Bus';
      box.innerHTML = `<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Nearest stops</p><ul class="mt-1 space-y-0.5">${list.map(t => `<li class="flex gap-2"><span class="shrink-0 text-xs font-semibold px-1.5 rounded bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">${icon(t.kind)}</span><span class="min-w-0 truncate">${esc(t.name)}</span><span class="shrink-0 text-slate-500 dark:text-slate-400">${Math.max(1, Math.round(t.d / 80))} min walk</span></li>`).join('')}</ul>`;
    };
    // 'idle'은 언덕 그림자 타일 때문에 안 올 때가 있어서, 타일이 들어올 시간을 두고 몇 번 다시 찾아요 (같은 결과면 그대로)
    gl.once('idle', run); [1200, 3000, 6000].forEach(t => setTimeout(run, t));
  }
  // 장소 창 Location 칸의 작은 지도: 움직이지 않는 지도에 물방울 모양 핀 하나 (색·아이콘은 큰 지도 핀과 같아요). 누르면 위에 덮인 링크로 구글 지도가 열려요
  async drawMini(s) {
    const el = document.getElementById('mmap'); if (!el || !s || s.lat == null) return;
    this.renderTransit(s);
    try { await loadLeaflet(); } catch (e) { return; }
    const vec = await loadVector();
    if (!el.isConnected || this._mini) return;
    const L = window.L;
    // 지도 출처는 지도 위에 겹치지 않게 지도 밑 작은 글씨로 따로 적어요 (modal의 Location 칸)
    const map = this._mini = L.map(el, { zoomControl: false, attributionControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false, maxZoom: 19 });
    // 위치를 먼저 정해요 (벡터 지도 레이어는 지도 위치가 정해져야 만들어져요)
    map.setView([s.lat, s.lng], 15, { animate: false });
    map.panBy([0, -14], { animate: false });   // 핀 끝이 정확한 위치라서, 핀 몸통이 가운데 오게 살짝 내려요
    // 처음 열 때는 장소 창이 아직 크기를 다 잡기 전에 지도가 만들어져서, 벡터 지도 캔버스가 기본 400×300에 멈춰 빈 지도가 됐어요 (사용자, 2026-11-23: 닫았다 다시 열어야 보여요).
    // 칸 크기가 바뀌면 지도와 캔버스 크기를 다시 맞춰요
    let gl = null;
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => { if (!el.isConnected || this._mini !== map) return ro.disconnect(); map.invalidateSize({ pan: false }); map.setView([s.lat, s.lng], 15, { animate: false }); map.panBy([0, -14], { animate: false }); if (gl) gl.resize(); });
      ro.observe(el);
    }
    if (vec) {
      // 큰 지도처럼 .vec 를 달아야 다크 모드 색 반전(옛 래스터 타일용 CSS)이 안 걸려요. 안 달면 다크 지도가 뒤집혀 연보라색이 됐어요 (사용자, 2026-11-23)
      el.classList.add('vec');
      // 장소 창 지도는 다크 모드에서도 구글 지도 같은 밝고 단순한 지도 (사용자, 2026-11-23: 너무 복잡해요, 구글맵 같은 테마로). 가게 아이콘은 숨기고 버스·전철 정류장만 보여줘요
      gl = L.maplibreGL({ style: VEC_STYLE.light, interactive: false }).addTo(map).getMaplibreMap();
      if (gl) {
        const look = () => { googleLook(gl); this.nearStops(gl, s); };
        if (gl.isStyleLoaded()) look(); else gl.once('load', look);
      }
    }
    else L.tileLayer(TILES, { maxZoom: 19 }).addTo(map);
    // 큰 지도 핀과 같게: 장소 종류 색 물방울 + 흰색 아이콘
    const html = `<div style="position:relative;width:36px;height:46px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"><svg viewBox="0 0 36 46" width="36" height="46" style="position:absolute;inset:0"><path d="M18 1C8.6 1 1 8.4 1 17.6 1 29.5 18 45 18 45s17-15.5 17-27.4C35 8.4 27.4 1 18 1z" fill="${groupColor(s)}" stroke="#fff" stroke-width="2"/></svg><span style="position:absolute;left:0;right:0;top:8px;display:flex;justify-content:center;color:${groupInk(s)}">${typeIcon(kindGroup(s), 17)}</span></div>`;
    L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html, iconSize: [36, 46], iconAnchor: [18, 45] }), interactive: false, keyboard: false }).addTo(map);
  }
  // 폰 지도 아래 카드: 사진 왼쪽, 종류·이름·지역·나이·오늘 시간 오른쪽, 저장(하트). 누르면 장소 창이 열려요
  sheetCard(s) {
    const g = CAT_GROUPS[kindGroup(s)], saved = this.state.plan.includes(s.id), o = this.origin();
    let hrs = ''; try { hrs = dayHours(s, vanDate(0)) || ''; } catch (e) {}
    // 부모 리뷰(Tiny Trips) 별점이 있으면 지역 줄 맨 앞에 ★ 평균 (리뷰 수) (사용자, 2026-12-04). 리뷰가 없는 곳은 아무것도 안 보여요
    const st = this.state.reviewsOn && this.reviewStats(s.id);
    const rate = st ? `<span class="text-slate-800 dark:text-slate-100" title="${esc(plural(st.n, 'parent review'))}"><span class="text-amber-500" aria-hidden="true">★</span> <span class="font-semibold">${st.avg.toFixed(1)}</span> <span class="text-slate-500 dark:text-slate-400">(${st.n})</span><span class="sr-only"> from ${esc(plural(st.n, 'parent review'))}</span></span>` : '';
    const where = [rate, ...[s.area, o ? fmtDist(km(o, s)).split(' · ')[0] : ''].filter(Boolean).map(esc)].filter(Boolean).join(' · ');
    const meta = [isKid(s) ? kidProfile(s).agesText : '', s.price && !/^free$/i.test(s.price) ? s.price : ''].filter(Boolean).map(esc).join(' · ');
    return `<article data-sheet="${esc(s.id)}" class="relative snap-center shrink-0 w-[calc(100vw-3rem)] max-w-[22rem] flex gap-3 p-2.5 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-[0_2px_6px_rgba(15,23,42,.12),0_8px_24px_rgba(15,23,42,.18)] outline outline-2 -outline-offset-2 outline-transparent">
      <button data-act="open" data-val="${esc(s.id)}" class="absolute inset-0 z-[1] rounded-2xl" aria-label="Open ${esc(s.name)}"></button>
      <div class="w-24 h-24 shrink-0 rounded-xl overflow-hidden">${this.cover(s, 'h-full')}</div>
      <div class="min-w-0 flex-1 pr-8 py-0.5">
        <span class="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300"><span class="w-4 h-4 shrink-0 rounded-full flex items-center justify-center" style="background:${g.color};color:${g.ink || '#fff'}">${typeIcon(kindGroup(s), 10)}</span>${esc(g.label)}</span>
        <p class="mt-1 font-brand font-bold text-[15px] leading-snug clamp2">${esc(s.name)}</p>
        <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">${where}</p>
        ${meta || hrs ? `<p class="mt-0.5 text-xs text-slate-600 dark:text-slate-300 truncate">${[meta, hrs ? 'Today ' + esc(hrs) : ''].filter(Boolean).join(' · ')}</p>` : ''}
      </div>
      <button data-act="save" data-val="${esc(s.id)}" aria-pressed="${saved}" aria-label="${saved ? 'Saved' : 'Save'} ${esc(s.name)}" class="absolute right-2 top-2 z-[2] w-8 h-8 rounded-full flex items-center justify-center ${saved ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'}"><svg aria-hidden="true" viewBox="0 0 24 24" class="w-4 h-4" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg></button>
    </article>`;
  }
  // 옆으로 넘기는 줄을 마우스로도 넘기게: 휠을 굴리면 옆으로, 양 끝에 더 있으면 ‹ › 화살표 (데스크톱만, 폰은 손가락으로 밀어요)
  // 지도 위 장소 종류 칩 줄, 장소 창의 Nearby places 줄에 써요. top: 화살표 세로 위치 (칩 줄은 위에 붙어 있어서 'top-2', 카드 줄은 사진 가운데)
  wireHScroll(row, top = 'top-2', labels = ['Show previous', 'Show more']) {
    if (!row || row._hs) return; row._hs = true;
    const wrap = row.parentElement, arrows = {};
    const make = d => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', d < 0 ? labels[0] : labels[1]);
      b.className = `max-sm:hidden absolute ${top} ${d < 0 ? 'left-0 pl-1 pr-4 bg-gradient-to-r' : 'right-0 pr-1 pl-4 bg-gradient-to-l'} z-[21] h-9 flex items-center from-white via-white/90 to-transparent dark:from-slate-900 dark:via-slate-900/90`;
      b.innerHTML = `<span class="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md border border-slate-200 dark:border-slate-700"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"/></svg></span>`;
      b.addEventListener('click', e => { e.stopPropagation(); row.scrollBy({ left: d * row.clientWidth * 0.7, behavior: 'smooth' }); });
      wrap.appendChild(b); arrows[d] = b;
    };
    make(-1); make(1);
    const update = () => { const max = row.scrollWidth - row.clientWidth; arrows[-1].style.display = row.scrollLeft <= 2 ? 'none' : ''; arrows[1].style.display = row.scrollLeft >= max - 2 ? 'none' : ''; };   // hidden 속성은 Tailwind flex에 져서 style로
    row.addEventListener('scroll', update, { passive: true });
    row.addEventListener('wheel', e => {
      if (row.scrollWidth <= row.clientWidth || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;   // 트랙패드 옆 밀기는 브라우저 기본 그대로
      const max = row.scrollWidth - row.clientWidth;
      if ((e.deltaY < 0 && row.scrollLeft <= 0) || (e.deltaY > 0 && row.scrollLeft >= max - 1)) return;   // 끝에 닿으면 휠은 다시 창(세로)을 내려요
      e.preventDefault(); row.scrollBy({ left: e.deltaY * (e.deltaMode ? 40 : 1) });
    }, { passive: false });
    update(); requestAnimationFrame(update); setTimeout(update, 400);   // Tailwind가 스타일을 늦게 만들면 폭이 바뀌어서 한 번 더
  }
  wireChips() { this.wireHScroll(document.querySelector('[data-keep-scroll="mapchips"]'), 'top-2', ['Show previous place types', 'Show more place types']); }
  // 폰 지도: 핀을 누르면 그 장소 카드 + 가까운 장소 카드들이 지도 아래에 가로로 떠요. 넘기면 가운데 카드의 핀이 커지고, 가려지거나 화면 밖이면 지도가 따라가요.
  // 다시 그려도(저장·필터·장소 창) 보던 카드가 그대로 남도록 this._sheet 에 기억해요. 지도 빈 곳을 누르면 닫혀요
  phoneSheet(map, el, items, fitPhone) {
    const box = document.getElementById('mapsheet'); if (!box) return;
    const pts = items.filter(s => s.lat != null && byId(s.id)), byIt = {}; pts.forEach(s => { byIt[s.id] = s; });
    let activeId = null;
    const mark = (id, on) => { const p = this._pins[id]; if (!p) return; const d = p.mk.getElement() && p.mk.getElement().querySelector('.spot-pin'); if (d) d.classList.toggle('hl', on); p.mk.setZIndexOffset(on ? 9000 : p.base); };
    const setActive = (id, pan) => {
      if (activeId && activeId !== id) mark(activeId, false);
      activeId = id; mark(id, true);
      if (this._sheet) this._sheet.active = id;
      box.querySelectorAll('article[data-sheet]').forEach(a => a.classList.toggle('outline-violet-500', a.dataset.sheet === id));
      const p = this._pins[id]; if (!pan || !p) return;
      // 장소가 바뀔 때마다 내 위치(검은 점)와 그 장소가 둘 다 꽉 차게 보이도록 지도를 옮기고 줌도 다시 맞춰요 (확대·축소 모두. 사용자, 2026-11-19).
      // 위 칩 줄과 아래 카드에 가리지 않는 빈 칸 안에 맞춰요. 화면 위로 밀려 올라간 지도 윗부분도 가려진 곳으로 쳐요 (카드가 보이게 페이지를 내리는 중이면 내릴 만큼 미리 빼고)
      // 처음 누를 땐 Tailwind가 카드 스타일을 아직 안 만들어서 카드 줄이 아주 높게 재져요. 그래서 높이를 160px까지만 믿어요. 카드 위로는 넉넉히 (커진 핀이 카드에 걸치지 않게)
      const mr = el.getBoundingClientRect(), pend = Math.max(0, mr.bottom - innerHeight);
      const sz = map.getSize(), top = Math.max(96, pend - mr.top + 24), bot = sz.y - Math.min(box.offsetHeight || 140, 160) - 48;
      const me = this.origin() || (this.state.origin ? { lat: this.state.origin.lat, lng: this.state.origin.lng } : null);
      const pts = [p.mk.getLatLng(), ...(me ? [window.L.latLng(me.lat, me.lng)] : [])];
      // 바로 옆이면 너무 확대되지 않게 16(거리 수준)까지만, 내 위치를 모르면 그 장소만 15로
      map.flyToBounds(window.L.latLngBounds(pts), { paddingTopLeft: [40, top + 12], paddingBottomRight: [40, sz.y - bot + 12], maxZoom: me ? 16 : 15, duration: 0.6 });
      // 묶음("+N") 안에 숨은 채로 끝나면 강조를 다시 붙여요 (줌을 바꾸면 묶음이 풀려요)
      map.once('moveend', () => { if (activeId === id) mark(id, true); });
    };
    const hide = () => { if (activeId) mark(activeId, false); activeId = null; this._sheet = null; box.hidden = true; box.innerHTML = ''; };
    const show = (id, keep) => {
      const a = byIt[id]; if (!a) return hide();
      const near = pts.filter(s => s.id !== id).map(s => [km(a, s), s]).sort((x, y) => x[0] - y[0]).slice(0, 19).map(x => x[1]);
      const want = keep && this._sheet && this._sheet.id === id ? this._sheet.active : id;
      if (activeId) mark(activeId, false); activeId = null;
      this._sheet = { id, active: want };
      box.innerHTML = `<div class="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory px-6 py-1 scroll-px-6">${[a, ...near].map(s => this.sheetCard(byId(s.id))).join('')}</div>`;
      box.hidden = false;
      // 지도가 화면보다 길면 카드(지도 맨 아래)가 화면 밖이에요: 지도 아래 끝이 화면 아래에 오도록 페이지를 살짝 내려요
      if (!keep) { const d = el.getBoundingClientRect().bottom - innerHeight; if (d > 1) window.scrollBy({ top: d, behavior: 'smooth' }); }
      const row = box.firstElementChild, cards = [...row.children], i = Math.max(0, cards.findIndex(c => c.dataset.sheet === want));
      row.scrollLeft = i ? cards[i].offsetLeft - (row.clientWidth - cards[i].offsetWidth) / 2 : 0;
      setActive(cards[i].dataset.sheet, !keep);
      // 데스크톱(마우스): 카드 줄 양옆 화살표, 카드 위에서 휠을 굴리면 한 장씩 옆으로
      const step = d => { const c = cards.find(x => x.dataset.sheet === activeId), j = Math.min(cards.length - 1, Math.max(0, cards.indexOf(c) + d)); row.scrollTo({ left: cards[j].offsetLeft - (row.clientWidth - cards[j].offsetWidth) / 2, behavior: 'smooth' }); };
      const arrow = (d, label, path) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.className = `max-sm:hidden absolute ${d < 0 ? 'left-1' : 'right-1'} top-1/2 -translate-y-1/2 z-[3] w-9 h-9 rounded-full flex items-center justify-center bg-white/95 dark:bg-slate-800/95 text-slate-700 dark:text-slate-200 shadow-md hover:bg-white dark:hover:bg-slate-700`; b.innerHTML = `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`; b.addEventListener('click', e => { e.stopPropagation(); step(d); }); box.appendChild(b); };
      arrow(-1, 'Previous place', 'M15 6l-6 6 6 6'); arrow(1, 'Next place', 'M9 6l6 6-6 6');
      let wheelAt = 0;
      row.addEventListener('wheel', e => {
        if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;   // 트랙패드 옆 밀기는 브라우저 기본 그대로
        const d = e.deltaY; e.preventDefault();
        if (performance.now() - wheelAt < 350) return; wheelAt = performance.now(); step(d > 0 ? 1 : -1);
      }, { passive: false });
      let t = null;
      row.addEventListener('scroll', () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
          const c = cards.reduce((b, x) => { const r = x.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); return !b || d < b[0] ? [d, x] : b; }, null);
          if (c && c[1].dataset.sheet !== activeId) setActive(c[1].dataset.sheet, true);
        }, 80);
      }, { passive: true });
    };
    this._sheetShow = id => show(id, false);
    // 확대·축소로 묶음이 다시 그려지면 핀이 새로 만들어져서 강조가 사라져요: 다시 붙여요
    map.on('zoomend moveend', () => { if (activeId) mark(activeId, true); });
    if (this._clusters && this._clusters !== map) this._clusters.on('animationend', () => { if (activeId) mark(activeId, true); });
    map.on('click', hide);
    map.on('popupopen', hide);
    if (this._sheet && byIt[this._sheet.id]) show(this._sheet.id, true); else this._sheet = null;
    // 주소창이 접히거나 화면을 돌리면 지도 높이를 다시 맞춰요
    if (this._phoneResize) removeEventListener('resize', this._phoneResize);
    // 폭이 바뀔 때만(화면 돌리기 등) 지도 높이를 다시 맞춰요. 폰에서 스크롤하면 주소창이 접혔다 펴지며 높이만 바뀌는데, 그때마다 맞추면 지도가 커졌다 작아졌어요 (사용자, 2026-11-19)
    let lastW = innerWidth;
    this._phoneResize = () => { if (!el.isConnected) return; if (innerWidth === lastW) { map.invalidateSize(); return; } lastW = innerWidth; fitPhone(); map.invalidateSize(); };
    addEventListener('resize', this._phoneResize);
  }
  // 목록에서 가리킨 장소의 핀 강조 (맨 위로 올리고, 지도 밖이면 살짝 옮겨 보이게)
  highlightPin(id, on) {
    const p = this._pins && this._pins[id], map = this._leaflet; if (!p || !map || !map._container || !map._container.isConnected) return;
    const el = p.mk.getElement(), pin = el && el.querySelector('.spot-pin');
    if (pin) pin.classList.toggle('hl', on);
    p.mk.setZIndexOffset(on ? 5000 : p.base);
    if (on && !map.getBounds().pad(-0.1).contains(p.mk.getLatLng())) map.panTo(p.mk.getLatLng(), { animate: true });
  }
  // 실제 지도 그리기: 화면을 통째로 다시 그릴 때마다 새로 만들되, 보던 위치·확대는 이어가요
  async drawMap() {
    const el = document.getElementById('lmap'); if (!el || !this._map) return;
    try { await loadLeaflet(); } catch (e) { el.innerHTML = '<p class="p-6 text-sm text-slate-500">The map could not load. Check your connection.</p>'; return; }
    const vec = await loadVector();
    if (!el.isConnected) return;
    const { items, picks, rank } = this._map, L = window.L;
    // 2026-11-19 (폰 먼저, 같은 날 데스크톱도): 지도가 헤더·검색 아래 화면을 꽉 채우고 바로 움직여요(한 손가락·마우스 끌기·휠 확대). 핀을 누르면 지도 아래쪽에 카드가 뜨고, 옆으로 넘기면 그 핀 근처 장소가 가까운 순서로 나와요 (phoneSheet).
    // 아래 목록 카드 + 지도 번호 핀이 따라가던 예전 방식은 phone = innerWidth < 640 으로 바꾸면 데스크톱에서 돌아와요
    const phone = true;
    const fitPhone = () => { if (!el.isConnected) return; const top = el.getBoundingClientRect().top + scrollY; el.style.height = (innerWidth < 640 ? Math.max(360, Math.round((innerHeight - top) * 1.15)) : Math.max(360, Math.round(innerHeight * 0.78), innerHeight - top - 16)) + 'px'; };
    // 폰: 검색·필터 아래 남은 화면 높이보다 15% 더 크게 (사용자, 2026-11-19). 지도가 화면보다 길고 밑에 행사 목록도 있어서,
    // 손가락 하나는 페이지 스크롤, 두 손가락은 지도 이동·확대예요 (아래 터치 처리). 핀·카드 누르기는 손가락 하나 그대로.
    // 데스크톱: 화면 높이의 78% 이상 (휠은 페이지를 내리니까 조금 스크롤해서 지도 전체를 봐요)
    if (phone) fitPhone(); else el.style.height = '';
    // 마우스(데스크톱)는 휠로 확대하지 않으니 오른쪽 위(칩 줄 아래)에 +/− 버튼을 둬요. 터치 화면은 두 손가락으로 확대해서 버튼 없이
    // +/− 버튼: 데스크톱(휠로는 페이지가 내려가서)과 폰(사용자, 2026-11-19: 폰에서도 +/−로 줌) 모두
    const map = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false, maxZoom: 19 });
    el.classList.toggle('vec', !!vec);
    map.zoomControl.setPosition('topright'); map.zoomControl.getContainer().style.marginTop = innerWidth < 640 ? '40px' : '52px';   // 칩 줄 바로 아래
    map.attributionControl.setPrefix(false);   // Leaflet 로고·링크는 빼고 지도 출처(OpenStreetMap)만 작게
    // 마우스 휠은 페이지 스크롤에 써요: 지도 위에서 그냥 굴리면 페이지가 스크롤되고, Ctrl(Mac은 ⌘)+휠(트랙패드 핀치도)일 때만 지도가 확대·축소돼요
    // (2026-11-19) 전체 화면 지도에서도 그대로: 페이지를 내리다 지도 위에서 휠을 굴려도 확대·축소되지 않게
    {
      const hint = document.createElement('div');
      hint.textContent = (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + scroll to zoom the map';
      hint.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:1000;background:rgba(15,23,42,.45);color:#fff;font:600 14px system-ui,sans-serif;opacity:0;transition:opacity .2s';
      el.appendChild(hint);
      let ht = null;
      el.addEventListener('wheel', e => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          map.setZoomAround(map.mouseEventToContainerPoint(e), Math.max(map.getMinZoom() || 0, Math.min(19, map.getZoom() - e.deltaY * (e.deltaMode ? 0.05 : 0.01))), { animate: false });
          return;
        }
        hint.style.opacity = '1'; clearTimeout(ht); ht = setTimeout(() => { hint.style.opacity = '0'; }, 900);
      }, { passive: false });
      // 터치 화면: 손가락 하나로 밀면 페이지가 스크롤되고, 두 손가락일 때만 지도가 움직여요 (이동·확대 모두)
      // 터치 화면: 한 손가락으로도 지도가 움직여요 (사용자, 2026-11-19 두 번째 요청). 페이지는 지도 위·아래(필터·행사 목록)를 밀어서 내려요.
      // 예전처럼 한 손가락 = 페이지 스크롤로 되돌리려면 아래 false를 true로
      if (false && matchMedia('(pointer: coarse)').matches) {
        map.dragging.disable();
        hint.textContent = 'Use two fingers to move the map';
        el.addEventListener('touchmove', e => {
          if (e.touches.length !== 1) return;
          hint.style.opacity = '1'; clearTimeout(ht); ht = setTimeout(() => { hint.style.opacity = '0'; }, 900);
        }, { passive: true });
      }
    }
    if (vec) {
      const layer = L.maplibreGL({ style: this.state.dark ? VEC_STYLE.dark : VEC_STYLE.light, attribution: VEC_ATTR }).addTo(map);
      // 벡터 지도는 지도 위치가 정해진 뒤에 만들어져서, 그때 POI를 더해요
      map.whenReady(() => this.state.dark ? addDarkPois(layer.getMaplibreMap()) : softenPois(layer.getMaplibreMap()));   // 메인 지도는 원래 fiord 그대로 (사용자, 2026-11-23: 그전이 나아요)
    }
    else L.tileLayer(TILES, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map);
    // 핀: 번호가 작을수록(순위가 높을수록) 위에 오게
    const z = m => typeof m === 'number' ? 1000 - m : 0;
    this._pins = {};
    // 가까운 핀 묶기: 줌아웃해서 핀이 몰리면 "+N" 동그라미 하나로 (누르면 그 범위로 확대). 많이 확대하면(15+) 다 풀어요
    const clus = await loadCluster();
    if (!el.isConnected) return;
    if (clus && !map.getPane('clusters')) map.createPane('clusters').style.zIndex = 620;   // 핀(600) 위, 팝업·카드(650+) 아래
    const layer = this._clusters = clus ? L.markerClusterGroup({
      clusterPane: 'clusters',
      // 너무 일찍 묶였어요 (사용자, 2026-11-19): 멀리서 볼 때만 겹치는 핀을 묶고, 가까이 갈수록 거의 안 묶고, 줌 14부터는 다 풀어요
      // (같은 날 두 번째: 아직도 빨라요) 핀이 거의 완전히 겹칠 때만 묶고, 줌 13부터는 다 풀어요
      maxClusterRadius: z => z >= 12 ? 6 : z >= 11 ? 10 : 14, disableClusteringAtZoom: 13, showCoverageOnHover: false, spiderfyOnMaxZoom: false, removeOutsideVisibleBounds: true,
      iconCreateFunction: c => { const n = c.getChildCount(), w = clusterWidth(n); return L.divIcon({ className: '', html: `<div class="pin-cluster" style="width:${w}px">+${n}</div>`, iconSize: [w, CLUSTER_SIZE], iconAnchor: [w / 2, CLUSTER_SIZE / 2] }); } }) : map;
    items.forEach(s => {
      // 핀 = 장소 종류 색 동그라미 + 흰색 아이콘 (이모지를 흰 실루엣으로: .glyph). 부모 리뷰가 있으면 별 배지 (pinIcon)
      const icon = this.pinIcon(s);
      // 마우스: 올리면 작은 카드, 누르면 모달. 터치 화면: 핀을 누르면 작은 카드, 그 카드를 누르면 모달 (호버가 없어서)
      const coarse = matchMedia('(pointer: coarse)').matches, sp = byId(s.id);
      // 리뷰가 있는 장소는 "+N"에 묶지 않고 늘 보이게 (별 배지가 묶음에 가려져서, 2026-11-23)
      const rv = !!this.reviewStats(s.id);
      const mk = L.marker([s.lat, s.lng], { icon, keyboard: true, zIndexOffset: z(s.mark) + (rv ? 500 : 0), alt: s.name, title: phone ? s.name : '' }).addTo(rv ? map : layer).on('click', () => {
        if (phone && sp) return this._sheetShow && this._sheetShow(s.id);
        if (coarse && sp) {
          if (this._tip) map.closeTooltip(this._tip);
          const tip = this._tip = L.tooltip({ className: 'card-tip tap', direction: 'auto', opacity: 1, interactive: true }).setLatLng(mk.getLatLng()).setContent(this.miniCard(sp)).addTo(map);
          const el = tip.getElement(); if (el) el.addEventListener('click', e => { e.stopPropagation(); map.closeTooltip(tip); this.opener = null; this.openModal(s.id); });
          return;
        }
        mk.closeTooltip(); this.opener = null; this.openModal(s.id);
      });
      if (sp && !coarse && !phone) mk.bindTooltip(() => this.miniCard(sp), { className: 'card-tip', direction: 'auto', offset: [0, 0], opacity: 1, sticky: false });
      this._pins[s.id] = { mk, base: z(s.mark), item: s };
    });
    // 행사·마켓 핀: 누르면 다음 날짜·시간과 장소/공식 정보 링크
    (this._map.events || []).forEach((ev, ei) => {
      const evk = ev.market ? 'market' : 'events';
      const icon = L.divIcon({ className: '', html: dropPin(EV_PIN[evk].color, EV_PIN[evk].ink, evk), iconSize: DROP_SIZE, iconAnchor: DROP_ANCHOR, popupAnchor: [0, -34], tooltipAnchor: [0, -20] });
      const html = `<div style="min-width:180px"><p class="font-brand" style="font-weight:700;margin:0">${esc(ev.name)}${ev.forParents ? ' ' + PARENTS_BADGE_POPUP : ''}</p><p style="margin:4px 0">${esc(ev.when)}</p>
        <p style="margin:0">${ev.spotId ? `<button data-act="open" data-val="${esc(ev.spotId)}" style="font-weight:600;margin-right:10px">Place details</button>` : ''}${/^https:\/\//.test(ev.source) ? `<a href="${esc(ev.source)}" target="_blank" rel="noopener" >Official info ↗</a>` : ''}</p></div>`;
      const emk = L.marker([ev.lat, ev.lng], { icon, title: ev.name, keyboard: true, zIndexOffset: 2000 }).addTo(layer).bindPopup(html);
      this._pins['ev:' + ei] = { mk: emk, base: 2000 };
    });
    // 기준 위치(내 위치·지역)와 반경 원
    const o = this.origin();
    // 위치 필터가 꺼져도(Anywhere) 알고 있는 내 위치는 점으로 계속 보여줘요
    const me = o || (this.state.origin ? { lat: this.state.origin.lat, lng: this.state.origin.lng, label: 'You' } : null);
    if (clus) {
      let wait;
      const spread = () => { clearTimeout(wait); wait = setTimeout(() => spreadClusters(map, layer, me && [me.lat, me.lng]), 30); };
      map.on('zoomend moveend', spread); layer.on('animationend', spread); spread();
    }
    if (me) {
      const r = this.state.radius;
      if (o && this.nearActive() && r !== 'any') L.circle([o.lat, o.lng], { radius: r * 1000, color: '#2c798f', weight: 2, dashArray: '6 4', fillOpacity: 0.08 }).addTo(map);
      L.marker([me.lat, me.lng], { icon: L.divIcon({ className: '', html: '<div class="spot-pin origin"></div>', iconSize: [11, 11], iconAnchor: [5.5, 5.5] }), zIndexOffset: 20000, keyboard: false, title: this.state.nearKey === 'here' || !o ? 'You' : o.label, interactive: false }).addTo(map);
    }
    // 보던 위치 이어가기: 같은 목록이면 저장한 위치로, 아니면 추천 장소에 맞춰 확대(전체 목록은 메트로 밴쿠버 범위)
    const key = (picks ? 'p:' : 'a:') + (this.state.q || '') + ':' + items.length + ':' + (items[0] ? items[0].id : '') + ':' + this.state.nearKey + ':' + this.state.radius;
    if (this._mapSaved && this._mapSaved.key === key) map.setView(this._mapSaved.center, this._mapSaved.zoom, { animate: false });
    else if (o && !picks && this.nearActive() && this.state.radius !== 'any') map.fitBounds(L.latLngBounds([o.lat - this.state.radius / 111, o.lng - this.state.radius / (111 * Math.cos(o.lat * Math.PI / 180))], [o.lat + this.state.radius / 111, o.lng + this.state.radius / (111 * Math.cos(o.lat * Math.PI / 180))]).pad(0.05), { maxZoom: 16, animate: false });   // 반경을 고르면 그 원이 지도에 꽉 차게
    else if ((picks || this.nearActive() || this.state.q) && items.length) map.fitBounds(L.latLngBounds(items.map(s => [s.lat, s.lng])).pad(0.15), { maxZoom: 14, animate: false });
    else map.fitBounds(METRO_BOUNDS, { animate: false });
    if (layer !== map) layer.addTo(map);   // 묶음 레이어는 지도 위치·확대가 정해진 뒤에 올려요
    // 아래 목록에서 지금 보이는 맨 앞 3장 = 지도에 펼친 카드 3장이에요. 스크롤하면 새로 나온 3곳으로 바뀌고 지도가 부드럽게 따라가요. 보던 위치를 이어갈 땐 처음 한 번은 지도를 움직이지 않아요
    if (phone) this.wireChips();
    if (phone) { this.phoneSheet(map, el, items, fitPhone); if (this._featScroll) { window.removeEventListener('scroll', this._featScroll); this._featScroll = null; } }
    else {
      const small = el.clientWidth < 640, cw = (small ? 112 : 150) + 6, ch = small ? 84 : 108, up = ch + 32, coarse = matchMedia('(pointer: coarse)').matches, N = (coarse || innerWidth < 768 || el.clientWidth < 640) ? 2 : 3;   // 폰은 2장만
      const byIt = {}; items.forEach(s => { byIt[s.id] = s; });
      const legendW = innerWidth >= 768 && !picks ? 168 : 0;   // 데스크톱은 지도 왼쪽에 카테고리 목록이 떠 있어서 카드가 그 밑에 안 가게
      let cur = [];
      // 카드와 지도 위치를 선으로 이어요: 핀 위치에서 카드의 가장 가까운 모서리까지 (흰 테두리 + 청록 선). 카드가 펼쳐진 장소의 핀 심볼은 숨기고 선 끝의 점이 정확한 위치를 알려요
      const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:595;overflow:visible';
      el.appendChild(svg);
      let lineRaf = 0;
      // 디자인 정리 (2026-11-16): 지도 위에 사진 카드를 펼쳐 두지 않아요 (핀 수십 개 위에 겹쳐 흐릿했어요).
      // 대신 목록 카드와 같은 번호를 핀에 크게 달고, 사진 카드는 핀을 누르거나(폰) 마우스를 올릴 때(데스크톱)만 떠요. true로 바꾸면 예전 펼친 카드로 돌아가요
      const FEAT_CALLOUTS = false;
      const ringPin = (pin, on, n) => {
        const e = pin.mk.getElement(), d = e && e.querySelector('.spot-pin'); if (!d) return;
        if (FEAT_CALLOUTS) { d.classList.toggle('feat-pin', on); return; }
        // 번호를 달 때 아이콘 자리에만 번호를 넣고, 뗄 때 원래 아이콘(SVG)을 되돌려요
        const slot = d.querySelector('.drop-ico') || d;
        if (d._icon == null) d._icon = slot.innerHTML;
        d.classList.toggle('feat-num', on); slot.innerHTML = on ? String(n) : d._icon;
      };
      // 아래 목록에서 지도에 펼친 카드와 같은 장소에 같은 번호 배지와 청록 테두리를 붙여요 (스크롤하면 새 카드로 옮겨가요)
      const markList = ids => {
        document.querySelectorAll('article.feat-list').forEach(a => { a.classList.remove('feat-list'); a.removeAttribute('data-featno'); const b = a.querySelector('.feat-no'); if (b) b.remove(); });
        ids.forEach((id, i) => {
          const a = document.querySelector(`article[data-act="open"][data-val="${CSS.escape(id)}"]`); if (!a) return;
          a.classList.add('feat-list'); a.dataset.featno = String(i + 1);
          const b = document.createElement('span'); b.className = 'feat-no'; b.textContent = String(i + 1); a.appendChild(b);
        });
      };
      // 마우스를 올리면 서로 강조: 목록 카드 ↔ 지도 카드 (같은 번호)
      if (!this._linkWired) {
        this._linkWired = true;
        document.addEventListener('mouseover', e => {
          const t = e.target; if (!t || !t.closest) return;
          document.querySelectorAll('.hl-link').forEach(x => x.classList.remove('hl-link'));
          const a = t.closest('article.feat-list'), tip = t.closest('.leaflet-tooltip.feat');
          const no = a ? a.dataset.featno : tip && tip.querySelector('[data-no]') ? tip.querySelector('[data-no]').dataset.no : '';
          if (!no) return;
          if (a) [...document.querySelectorAll('.leaflet-tooltip.feat')].filter(x => x.querySelector(`[data-no="${no}"]`)).forEach(x => x.classList.add('hl-link'));
          if (tip) { const l = document.querySelector(`article.feat-list[data-featno="${no}"]`); if (l) l.classList.add('hl-link'); }
        });
      }
      const drawLines = () => {
        lineRaf = 0;
        const mr = el.getBoundingClientRect(); let h = '';
        const rects = cur.map(cid => { const pn = this._pins[cid], tp = pn && pn.mk.getTooltip(), cd = tp && tp.getElement() && tp.getElement().firstElementChild, rr = cd && cd.getBoundingClientRect(); return rr && rr.width ? { id: cid, l: rr.left - mr.left, r: rr.right - mr.left, t: rr.top - mr.top, b: rr.bottom - mr.top } : null; }).filter(Boolean);
        cur.forEach(id => {
          const pin = this._pins[id], tip = pin && pin.mk.getTooltip(), te = tip && tip.getElement(), card = te && te.firstElementChild; if (!card) return;
          const r = card.getBoundingClientRect(); if (!r.width) return;
          const p = map.latLngToContainerPoint(pin.mk.getLatLng());
          // 카드의 변 중 핀 쪽을 향한 변에 붙여요: 핀이 카드 폭 안쪽이면 수직선, 모서리 쪽이면 모서리에서 10px 안쪽에 붙여서 자연스럽게
          const L0 = r.left - mr.left, R0 = r.right - mr.left, T0 = r.top - mr.top, B0 = r.bottom - mr.top, inset = 10;
          const cl = (v, a, b) => Math.min(Math.max(v, a), b);
          let qx, qy;
          if (p.y < T0) { qy = T0; qx = cl(p.x, L0 + inset, R0 - inset); }
          else if (p.y > B0) { qy = B0; qx = cl(p.x, L0 + inset, R0 - inset); }
          else if (p.x < L0) { qx = L0; qy = cl(p.y, T0 + inset, B0 - inset); }
          else { qx = R0; qy = cl(p.y, T0 + inset, B0 - inset); }
          const dd = Math.hypot(qx - p.x, qy - p.y); if (dd < 4) return;
          const ex = qx + (qx - p.x) / dd * 3, ey = qy + (qy - p.y) / dd * 3;   // 카드 안쪽으로 3px 더: 카드 가장자리와 틈 없이 이어져요
          // 기본은 직선. 직선이 다른 카드를 가로지를 때만 곡선으로 돌려요 (휘는 방향·정도를 바꿔 가며 안 가로지르는 첫 곡선)
          const hits = pts => pts.some(([x, y]) => rects.some(q => q.id !== id && x > q.l - 2 && x < q.r + 2 && y > q.t - 2 && y < q.b + 2));
          const sample = (k) => { const mx = (p.x + ex) / 2 - (ey - p.y) * k, my = (p.y + ey) / 2 + (ex - p.x) * k; return { mx, my, pts: [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(u => [(1 - u) * (1 - u) * p.x + 2 * (1 - u) * u * mx + u * u * ex, (1 - u) * (1 - u) * p.y + 2 * (1 - u) * u * my + u * u * ey]) }; };
          let d = `M${p.x} ${p.y} L${ex} ${ey}`;
          if (hits(sample(0).pts)) { for (const k of [0.25, -0.25, 0.45, -0.45]) { const c = sample(k); if (!hits(c.pts)) { d = `M${p.x} ${p.y} Q${c.mx} ${c.my} ${ex} ${ey}`; break; } } }
          h += `<path d="${d}" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/><circle cx="${p.x}" cy="${p.y}" r="3.2" fill="#111827"/>`;
        });
        svg.innerHTML = h;
      };
      const queueLines = () => { if (!lineRaf) lineRaf = requestAnimationFrame(drawLines); };
      const settleLines = () => { queueLines(); [120, 280, 480, 800].forEach(ms => setTimeout(drawLines, ms)); };
      map.on('move zoom viewreset', queueLines);
      const setFeat = (ids, animate) => {
        if (ids.join() === cur.join()) return;
        cur.forEach(id => {
          const pin = this._pins[id], sp = byId(id); if (!pin) return;
          pin.mk.setZIndexOffset(pin.base); ringPin(pin, false);
          if (!FEAT_CALLOUTS) return;
          pin.mk.unbindTooltip();
          if (sp && !coarse) pin.mk.bindTooltip(() => this.miniCard(sp), { className: 'card-tip', direction: 'auto', offset: [0, 0], opacity: 1, sticky: false });
        });
        cur = ids;
        markList(ids);
        ids.forEach((id, i) => {
          const pin = this._pins[id], sp = byId(id); if (!pin || !sp) return;
          if (!FEAT_CALLOUTS) { pin.mk.setZIndexOffset(5000); ringPin(pin, true, i + 1); return; }
          pin.mk.unbindTooltip();
          pin.mk.bindTooltip(() => this.featCard(sp, ids.indexOf(id) + 1), { className: 'card-tip feat', permanent: true, interactive: true, direction: 'top', offset: [0, -28], opacity: 1 });
          pin.mk.openTooltip(); pin.mk.setZIndexOffset(500); ringPin(pin, true);
          const te = pin.mk.getTooltip() && pin.mk.getTooltip().getElement();
          if (te) te.addEventListener('click', ev => { ev.stopPropagation(); this.opener = null; this.openModal(id); });
        });
        const pts = ids.map(id => byIt[id]).filter(Boolean);
      // 펼친 카드끼리 안 겹치게: 핀 위·오른쪽·왼쪽·아래 중 이미 놓은 카드와 안 겹치고 지도 안에 들어오는 첫 방향으로 놓아요
      const layout = fix => {
        const sz = map.getSize(), op = me ? map.latLngToContainerPoint([me.lat, me.lng]) : null;   // 내 위치(검은 점)는 카드가 가리지 않게
        const g = 28, hw = cw / 2, hh = ch / 2, s2 = 2, dirs = ['top', 'tr', 'tl', 'right', 'left', 'bottom', 'br', 'bl'];
        const items2 = cur.map(id => { const pin = this._pins[id], tip = pin && pin.mk.getTooltip(); if (!pin || !tip) return null; const p = map.latLngToContainerPoint(pin.mk.getLatLng());
          // 후보 위치 8곳: [카드 왼쪽 x, 위쪽 y, 방향, 오프셋]. 위·오른쪽·왼쪽·아래가 안 되면 대각선(위/아래 + 좌/우로 비껴서)도 써요
          return { id, pin, tip, opts: { top: [p.x - hw, p.y - g - ch, 'top', [0, -g]], tr: [p.x + s2, p.y - g - ch, 'top', [hw + s2, -g]], tl: [p.x - cw - s2, p.y - g - ch, 'top', [-(hw + s2), -g]], right: [p.x + g, p.y - hh, 'right', [g, 0]], left: [p.x - g - cw, p.y - hh, 'left', [-g, 0]], bottom: [p.x - hw, p.y + g, 'bottom', [0, g]], br: [p.x + s2, p.y + g, 'bottom', [hw + s2, g]], bl: [p.x - cw - s2, p.y + g, 'bottom', [-(hw + s2), g]] } }; }).filter(Boolean);
        const over = b => Math.max(0, legendW - b[0]) + Math.max(0, 38 - b[1]) + Math.max(0, b[0] + cw - sz.x) + Math.max(0, b[1] + ch - sz.y);   // 지도 밖으로 나간 정도(px)
        // 가리면 안 되는 점: 내 위치 + 펼친 카드들의 장소 시작점 (다른 카드가 시작점을 덮지 않게)
        const dots = [...(op ? [op] : []), ...items2.map(it => map.latLngToContainerPoint(it.pin.mk.getLatLng()))];
        const onDot = b => dots.some(q => q.x > b[0] - 8 && q.x < b[0] + cw + 8 && q.y > b[1] - 8 && q.y < b[1] + ch + 8);
        const inter = (a, b) => Math.max(0, Math.min(a[0] + cw, b[0] + cw) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + ch, b[1] + ch) - Math.max(a[1], b[1]));
        // 카드 2~3장의 모든 방향 조합(최대 512가지) 중 겹침·지도 밖·검은 점 가림이 가장 적은 조합을 골라요
        let best = null, bestCost = Infinity;
        const walk = (i, chosen, cost) => {
          if (cost >= bestCost) return;
          if (i === items2.length) { best = chosen.slice(); bestCost = cost; return; }
          dirs.forEach((d, di) => {
            const b = items2[i].opts[d];
            let c = cost + di * 3 + over(b) * 25 + (onDot(b) ? 1e6 : 0);
            chosen.forEach((q, j) => { c += inter(b, items2[j].opts[q]) * 1; });
            chosen.push(d); walk(i + 1, chosen, c); chosen.pop();
          });
        };
        walk(0, [], 0);
        // 카드와 내 위치 점이 모두 지도 안에 들어오도록 한꺼번에 밀어 줘요 (카드가 가장자리에서 잘리지 않게)
        if (best && best.length) {
          const bs = best.map((d, i) => items2[i].opts[d]);
          let x0 = Math.min(...bs.map(b => b[0])), x1 = Math.max(...bs.map(b => b[0] + cw)), y0 = Math.min(...bs.map(b => b[1])), y1 = Math.max(...bs.map(b => b[1] + ch));
          if (op) { x0 = Math.min(x0, op.x - 12); x1 = Math.max(x1, op.x + 12); y0 = Math.min(y0, op.y - 12); y1 = Math.max(y1, op.y + 12); }
          let dx = 0, dy = 0;
          if (x1 - x0 <= sz.x - 8 - legendW) { if (x0 < 4 + legendW) dx = 4 + legendW - x0; else if (x1 > sz.x - 4) dx = sz.x - 4 - x1; }
          if (y1 - y0 <= sz.y - 42) { if (y0 < 40) dy = 40 - y0; else if (y1 > sz.y - 4) dy = sz.y - 4 - y1; }
          if (fix && (dx || dy)) map.panBy([-dx, -dy], { animate: false });   // 지도가 움직이는 중엔 끝난 뒤(moveend)에만
        }
        (best || []).forEach((d, i) => {
          const it = items2[i], b = it.opts[d];
          if (it.tip._pick !== d) { it.tip._pick = d; it.tip.options.direction = b[2]; it.tip.options.offset = L.point(b[3]); it.pin.mk.closeTooltip(); it.pin.mk.openTooltip(); const t2 = it.pin.mk.getTooltip(); if (t2) t2._pick = d; const te = t2 && t2.getElement(); if (te) te.addEventListener('click', ev => { ev.stopPropagation(); this.opener = null; this.openModal(it.id); }); }
        });
        settleLines();
      };
        if (pts.length && !FEAT_CALLOUTS) { map.fitBounds(L.latLngBounds([...pts.map(s => [s.lat, s.lng]), ...(me ? [[me.lat, me.lng]] : [])]), { paddingTopLeft: [24 + legendW, 48], paddingBottomRight: [24, 24], maxZoom: 15, animate: !!animate, duration: 0.5, easeLinearity: 0.35 }); return; }
        if (pts.length) { map.once('moveend', layout); map.fitBounds(L.latLngBounds([...pts.map(s => [s.lat, s.lng]), ...(me ? [[me.lat, me.lng]] : [])]), { paddingTopLeft: [cw / 2 + legendW, up + 34], paddingBottomRight: [cw / 2, 14], maxZoom: 15, animate: !!animate, duration: 0.5, easeLinearity: 0.35 }); layout(); }
      };
      const restored = !!(this._mapSaved && this._mapSaved.key === key), top = rank.slice(0, N);
      if (restored) { const keep = map.getCenter(), z = map.getZoom(); setFeat(top, false); map.setView(keep, z, { animate: false }); } else setFeat(top, false);
      // 스크롤: 지도 아래로 완전히 보이기 시작한 목록 카드 앞 3장을 따라가요
      if (this._featScroll) window.removeEventListener('scroll', this._featScroll);
      let timer = null, hold = 0;
      el.addEventListener('pointerdown', () => { hold = Date.now() + 6000; });   // 직접 지도를 만지는 동안엔 따라가지 않아요
      // 스냅 보정을 부드럽게: 브라우저 기본 smooth 대신 천천히 시작해서 천천히 멈추는(easeInOut) 애니메이션으로 움직여요. 사용자가 휠·터치·키를 쓰면 바로 멈춰요
      const easeScroll = d => {
        if (this._easeRaf) cancelAnimationFrame(this._easeRaf);
        const y0 = scrollY, dur = Math.min(480, Math.max(240, 200 + Math.abs(d) * 2)), t0 = performance.now();
        const step = now => {
          const u = Math.min(1, (now - t0) / dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          window.scrollTo({ top: y0 + d * e, behavior: 'instant' });
          this._easeRaf = u < 1 ? requestAnimationFrame(step) : 0;
        };
        this._easeRaf = requestAnimationFrame(step);
      };
      if (!this._easeWired) { this._easeWired = true; ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => window.addEventListener(t, () => { if (this._easeRaf) { cancelAnimationFrame(this._easeRaf); this._easeRaf = 0; } }, { passive: true })); }
      // 폰·태블릿(터치): 스크롤은 브라우저 기본 관성 스크롤에만 맡겨요. 멈춘 뒤 JS로 페이지를 더 끌어당기면(스냅 보정) 관성이 끝나자마자 화면이 또 움직여서 끊겨 보였어요
      const touchUI = matchMedia('(pointer: coarse)').matches;
      // live: 스크롤하는 도중의 갱신 (스냅 보정 없이 카드·지도만 바로 바꿔요, 지도는 애니메이션 없이)
      const follow = (live) => {
        // 지도가 다시 그려져서 이 지도가 없어졌으면 그냥 끝내요. (예전엔 여기서 this._featScroll 을 지워서, 새 지도의 스크롤 연결까지 끊겨 카드가 목록을 안 따라갔어요. 옛 연결은 새 지도가 만들어질 때 지워요)
        if (!el.isConnected) return;
        if (Date.now() < hold) return;
        const bar = el.closest('.sticky'); if (!bar) return;
        const bottom = bar.getBoundingClientRect().bottom;
        const ids = [...document.querySelectorAll('article[data-act="open"]')].filter(c => c.getBoundingClientRect().bottom > bottom + 60).map(c => c.dataset.val).filter(id => byIt[id] && byIt[id].lat != null).slice(0, N);
        // 스냅을 아주 조금 더 강하게: 멈춘 자리가 카드 줄 정렬 위치(지도 밑 8px)에서 110px 안이면 부드럽게 끌어 붙여요 (손가락이 닿아 있는 동안은 안 해요)
        const WHEEL_SNAP = true;   // 2026-11-16: 데스크톱은 아래 휠 스냅(_wheelSnapFn)이 카드 줄을 맞춰서, 멈춘 뒤 끌어당기는 예전 보정은 꺼요. false로 바꾸면 예전 방식
        if (!WHEEL_SNAP && !live && !touchUI && !this._touching && bar.getBoundingClientRect().top <= 1) {   // 마우스·트랙패드에서만 스냅 보정 (터치는 위 설명대로 안 해요)
          const gaps = [...document.querySelectorAll('article[data-act="open"]')].map(c => c.getBoundingClientRect().top - (bottom + 8));
          // dir: 1 = 아래로, -1 = 위로 스크롤하는 중. 가던 방향 150px 안의 줄만 끌어요 (거꾸로 끌어당기면 답답해요)
          const ahead = gaps.filter(g => dir > 0 ? g > 2 && g < 150 : g < -2 && g > -150).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
          if (ahead != null) easeScroll(ahead);
        }
        if (ids.length) setFeat(ids, !touchUI && !live);   // 스크롤 도중(live)과 터치: 스크롤 중에 바뀌니까 지도는 애니메이션 없이 바로 옮겨요 (움직이는 도중에 또 바뀌면 Leaflet 오류가 나요)
      };
      // 데스크톱 휠 스냅 (2026-11-16, 사용자: 폰처럼 부드럽게): 휠 한 번에 다음(이전) 카드 줄이 지도 밑으로 미끄러지듯 와요.
      // 그 방향에 카드 줄이 없거나 너무 멀면(null) 브라우저 기본 스크롤 그대로 (맨 위 헤더, 맨 아래 등)
      this._wheelSnapFn = d => {
        if (!el.isConnected) return null;
        const bar = el.closest('.sticky'); if (!bar) return null;
        const line = bar.offsetHeight + 8;   // 카드 줄이 멈출 자리 (지도 바로 밑)
        const gaps = [...new Set([...document.querySelectorAll('article[data-act="open"]')].map(c => Math.round(c.getBoundingClientRect().top - line)))].sort((a, b) => a - b);
        const g = d > 0 ? gaps.find(x => x > 4) : gaps.slice().reverse().find(x => x < -4);
        return g == null || Math.abs(g) > innerHeight * 0.9 ? null : g;
      };
      if (!this._wheelSnapWired) {
        this._wheelSnapWired = true;
        let raf = 0, t0 = 0, locked = false, quiet = 0;
        const unlockLater = () => { clearTimeout(quiet); quiet = setTimeout(() => { locked = false; }, 180); };
        window.addEventListener('wheel', e => {
          if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
          const t = e.target; if (t && t.closest && t.closest('[role="dialog"], select, textarea, [aria-label="Category"]')) return;
          if (!document.documentElement.classList.contains('snap-list') || !this._wheelSnapFn) return;
          const small = e.deltaMode === 0 && Math.abs(e.deltaY) < 40;   // 트랙패드(작은 값이 연달아 와요)
          if (raf || locked) {
            // 움직이는 중: 트랙패드 관성은 무시하고, 마우스 휠을 계속 굴리면 0.2초 뒤부터 다음 줄로 이어 가요
            e.preventDefault(); if (small || locked) { unlockLater(); return; }
            if (performance.now() - t0 < 200) return;
          }
          const dist = this._wheelSnapFn(e.deltaY > 0 ? 1 : -1);
          if (dist == null) return;
          e.preventDefault();
          if (raf) cancelAnimationFrame(raf);
          if (small) { locked = true; unlockLater(); }
          const y0 = scrollY, dur = 420; t0 = performance.now();
          const step = now => {
            const u = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - u, 3);   // 빠르게 출발해서 천천히 멈춰요 (손가락으로 넘길 때처럼)
            window.scrollTo({ top: y0 + dist * k, behavior: 'instant' });
            raf = u < 1 ? requestAnimationFrame(step) : 0;
          };
          raf = requestAnimationFrame(step);
        }, { passive: false });
      }
      let lastY = scrollY, dir = 1, liveT = null;
      this._featScroll = () => { const y = scrollY; if (y > lastY + 1) dir = 1; else if (y < lastY - 1) dir = -1; lastY = y; if (touchUI) { if (!timer) timer = setTimeout(() => { timer = null; follow(); }, 120); } else { if (!liveT) liveT = setTimeout(() => { liveT = null; follow(true); }, 100); clearTimeout(timer); timer = setTimeout(() => follow(false), 160); } };   // 터치: 스크롤이 멈추길 기다리지 않고, 움직이는 동안에도 0.12초마다 지도 카드를 바꿔요 (멈춘 뒤에야 바뀌면 답답해요). 마우스 (2026-11-16, 사용자: 멈춰야 바뀌어 답답해요): 스크롤하는 동안에도 0.1초마다 카드·지도를 바꾸고, 멈춘 뒤 0.16초에 카드 줄 맞춤(스냅)만 따로 해요
      if (!this._touchWired) { this._touchWired = true; window.addEventListener('touchstart', () => { this._touching = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach(t => window.addEventListener(t, () => { this._touching = false; }, { passive: true })); }
      window.addEventListener('scroll', this._featScroll, { passive: true });
    }
    const save = () => { this._mapSaved = { key, center: map.getCenter(), zoom: map.getZoom() }; };
    save(); map.on('moveend zoomend', save); map.on('click', () => { if (this._tip) { map.closeTooltip(this._tip); this._tip = null; } });
    // 스크롤하면 아래 목록 카드 줄이 지도 바로 밑에 딱 맞춰 멈춰요 (CSS scroll-snap). 지도 높이는 --mapbar-h 로 알려 줘요
    if (!phone) {
      const root = document.documentElement, bar = el.closest('.sticky');
      root.classList.add('snap-list');
      if (bar) {
        const setH = () => root.style.setProperty('--mapbar-h', (bar.offsetHeight + 8) + 'px');
        setH();
        if (this._snapRO) this._snapRO.disconnect();
        if (window.ResizeObserver) { this._snapRO = new ResizeObserver(setH); this._snapRO.observe(bar); }
        // 맨 아래까지 내려도 마지막 카드 줄이 지도 밑에 딱 붙을 수 있도록 목록 끝에 여유 공간을 둬요 (페이지 끝이 너무 가까우면 스냅이 안 돼요)
        const padEnd = () => {
          const cards = [...document.querySelectorAll('article[data-act="open"]')]; if (!cards.length || !bar.isConnected) return;
          let sp = document.getElementById('snap-pad');
          if (!sp) { sp = document.createElement('div'); sp.id = 'snap-pad'; sp.setAttribute('aria-hidden', 'true'); cards[cards.length - 1].parentElement.insertAdjacentElement('afterend', sp); }
          const cur = sp.offsetHeight, docH = document.documentElement.scrollHeight - cur;
          const lastTop = Math.min(...cards.filter(c => Math.abs(c.getBoundingClientRect().top - cards[cards.length - 1].getBoundingClientRect().top) < 4).map(c => c.getBoundingClientRect().top)) + scrollY;
          const need = lastTop - (bar.offsetHeight + 8) + innerHeight - docH;   // 이만큼 더 있어야 마지막 줄이 지도 밑까지 올라와요
          const h = Math.max(0, Math.ceil(need) + 8);
          if (Math.abs(h - cur) > 2) sp.style.height = h + 'px';
        };
        padEnd(); setTimeout(padEnd, 400); setTimeout(padEnd, 1500);
        if (!this._padWired) { this._padWired = true; window.addEventListener('resize', () => { clearTimeout(this._padT); this._padT = setTimeout(() => { const f = this._padFn; if (f) f(); }, 150); }); }
        this._padFn = padEnd;
      }
    }
    this._leaflet = map;
  }
  // Saved 탭 안에서 "Saved"(저장한 곳)와 "My reviews"(내가 리뷰를 쓴 곳) 전환
  // ── 확인된 방문 정보 (data/spot-facts.json): 카드 한 줄 · 모달 상자 · 결과 필터 ──
  // 카드: "Adults $38, kids $27 · Book ahead" (확인된 입장료가 있을 때만)
  factsLine(s, mobile = false) {
    const f = fx(s.id), a = f && f.admission;
    if (!a || !a.text) return '';
    const bk = a.booking === 'required' ? 'Book ahead' : a.booking === 'recommended' ? 'Booking advised' : '';
    return `<p class="mt-2 sm:mt-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 ${mobile ? 'sm:hidden ' + LINES3 : 'max-sm:hidden'}"><span class="font-semibold">Admission:</span> ${esc(a.text)}${bk ? ` <span class="font-semibold text-amber-700 dark:text-amber-300">${bk}.</span>` : ''}</p>`;
  }
  // 모달 "Good to know": 입장료·예약, 유모차·기저귀·수유, 먹거리, 확인한 날짜와 출처 (다른 두 상자와 같은 모양)
  factsBox(s, dd) {
    const { rows, checked } = this.factsRows(s, dd);
    return rows.length ? infoBox('Good to know', rows.map(r => `<span class="font-semibold">${r.label}:</span> ${r.html}`), checked, 'Good to know') : '';
  }
  // 결과 위 체크 필터 칩 (숫자 = 지금 조건에 맞는 곳 중 그 필터에 해당하는 곳)
  fxChips() {
    const on = this.state.fxOn, n = this._fxCounts || {};
    const chip = (k, label) => `<button data-act="fxtoggle" data-val="${k}" aria-pressed="${on[k]}" class="min-h-[36px] px-3 rounded-md text-xs sm:text-sm font-semibold  ${on[k] ? 'bg-violet-600  text-white' : ' bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'}">${label}${n[k] != null ? ` <span class="font-normal opacity-80">${n[k]}</span>` : ''}</button>`;
    return `<div class="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2" role="group" aria-label="Narrow the results"><span class="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">Narrow down:</span>${chip('free', 'Free only')}${chip('stroller', 'Stroller OK')}${chip('rain', 'Rain OK')}${chip('short', '2 hrs or less')}</div>`;
  }
  planView() {
    const on = this.state.savedTab === 'reviews', btn = (v, label) => `<button data-act="savedtab" data-val="${v}" aria-pressed="${(v === 'reviews') === on}" class="min-h-[40px] px-4 rounded-lg text-sm font-bold transition-colors ${(v === 'reviews') === on ? 'bg-white text-violet-700 shadow-sm dark:bg-slate-700 dark:text-violet-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}">${label}</button>`;
    return `<div class="mt-6 inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800" role="group" aria-label="Saved or my reviews">${btn('saved', `Saved${this.state.plan.length ? ` (${this.state.plan.length})` : ''}`)}${btn('reviews', 'My reviews')}</div>${on ? this.myReviewsView() : this.savedList()}`;
  }
  myReviewsView() {
    const { user, reviewsOn } = this.state;
    const box = body => `<div class="mt-6 max-w-2xl rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-8 text-center">${body}</div>`;
    if (!FIREBASE_CONFIG) return box('<p class="font-brand font-bold">Reviews aren’t available right now.</p>');
    if (!reviewsOn) return box('<p class="text-slate-600 dark:text-slate-300" role="status">Loading reviews…</p>');
    if (!user) return box('<p class="font-brand text-lg font-bold">Sign in to see your reviews</p><p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in with the same Google account you used to write them.</p><button data-act="rvsignin" class="mt-4 min-h-[44px] px-5 rounded-xl font-semibold bg-violet-600 text-white">Sign in with Google</button>');
    const stars = n => `<span class="text-amber-500" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<span class="text-slate-300 dark:text-slate-600">${'★'.repeat(5 - n)}</span></span>`;
    const mine = Object.values(this.reviews || {}).flat().filter(r => r.uid === user.uid && byId(r.spotId)).sort((a, b) => b.date - a.date);
    if (!mine.length) return box('<p class="font-brand text-lg font-bold">No reviews yet</p><p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Open a place and tap ★ Review to share how it went.</p><button data-act="view" data-val="list" class="mt-4 min-h-[44px] px-5 rounded-xl font-semibold bg-violet-600 text-white">Browse places</button>');
    return `
    <div class="mt-6 max-w-2xl">
      <h2 class="text-2xl font-bold">My reviews</h2>
      <p class="text-sm text-slate-500 dark:text-slate-400">${plural(mine.length, 'place')} you’ve reviewed, newest first. Tap one to edit or delete your review.</p>
      <div class="mt-4 space-y-2">${mine.map(r => { const s = byId(r.spotId); return `
        <button data-act="open" data-val="${s.id}" class="w-full text-left flex items-start gap-3 rounded-xl p-4 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]     ">
          <span class="w-8 h-8 shrink-0 rounded-full flex items-center justify-center" style="background:${groupColor(s)};color:${groupInk(s)}" aria-hidden="true">${typeIcon(kindGroup(s), 16)}</span>
          <span class="flex-1 min-w-0">
            <span class="block font-brand font-bold truncate">${esc(s.name)}</span>
            <span class="block text-xs text-slate-500 dark:text-slate-400">${esc(s.area)} · ${esc(`${MON[r.date.getMonth()]} ${r.date.getDate()}, ${r.date.getFullYear()}`)}</span>
            <span class="block text-sm mt-0.5">${stars(r.rating)}</span>
            ${r.text ? `<span class="block mt-1 text-sm text-slate-700 dark:text-slate-300 clamp2">${esc(r.text)}</span>` : ''}
          </span>
        </button>`; }).join('')}</div>
    </div>`;
  }
  savedList() {
    const spots = this.state.plan.map(byId);
    if (!spots.length) return `
      <div class="mt-8 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]    p-12 text-center">
        <p class="font-brand text-lg font-bold">Nothing saved yet</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Tap a pin on the map, then the ♡ on its card. Saved places stay in this browser.</p>
        <button data-act="view" data-val="list" class="mt-4 px-4 py-2 rounded-lg font-semibold bg-violet-600 text-white">Browse places</button>
      </div>`;
    let total = 0;
    const rows = spots.map((s, i) => {
      const leg = i > 0 ? km(spots[i - 1], s) : null; if (leg) total += leg;
      return `
      ${leg != null ? `<p class="pl-12 text-xs text-slate-500 dark:text-slate-400">↓ ${leg.toFixed(1)} km straight-line</p>` : ''}
      <div class="flex items-center gap-3 rounded-xl p-4 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_rgba(15,23,42,.07)]   ">
        <span class="w-8 h-8 shrink-0 rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 text-sm font-semibold tabular-nums flex items-center justify-center">${i + 1}</span>
        <button data-act="open" data-val="${s.id}" class="flex-1 min-w-0 text-left">
          <span class="block font-brand font-bold truncate">${esc(s.name)}</span>
          <span class="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><span class="w-4 h-4 shrink-0 rounded-full flex items-center justify-center" style="background:${groupColor(s)};color:${groupInk(s)}">${typeIcon(kindGroup(s), 10)}</span><span class="min-w-0">${[CAT_GROUPS[kindGroup(s)].label, s.area, s.time].filter(Boolean).map(esc).join(' · ')}</span></span>
        </button>
        <a href="${dirUrl(s)}" target="_blank" rel="noopener" class="text-sm font-semibold text-violet-700 dark:text-violet-300 px-2">Directions</a>
        <button data-act="save" data-val="${s.id}" class="text-sm font-semibold text-slate-500 dark:text-slate-300 hover:text-rose-600 px-2" aria-label="Remove ${esc(s.name)}">Remove</button>
      </div>`;
    }).join('');
    return `
    <div class="mt-8 max-w-2xl">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-2xl font-bold">Saved</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">${plural(spots.length, 'place')}${spots.length > 1 ? `, about ${total.toFixed(1)} km straight-line in the order you saved them` : ''}</p>
        </div>
        <div class="flex gap-2">
          <button data-act="copyplan" class="px-4 py-2 rounded-lg font-semibold bg-violet-600 hover:bg-violet-700 text-white">Copy to share</button>
          <button data-act="clearplan" class="px-4 py-2 rounded-lg font-semibold   ">Clear all</button>
        </div>
      </div>
      ${this.state.copyMsg ? `<p class="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">${esc(this.state.copyMsg)}</p>` : ''}
      ${this.state.copyText ? `<textarea readonly class="mt-2 w-full h-40 p-3 rounded-lg text-sm bg-white dark:bg-slate-900   ">${esc(this.state.copyText)}</textarea>` : ''}
      <div class="mt-5 space-y-2">${rows}</div>
    </div>`;
  }

  // 확인된 방문 정보(data/spot-facts.json)를 "라벨 + 내용" 줄로: 장소 창의 Before you go 카드에 들어가요 (factsBox도 이걸 써요)
  factsRows(s, dd) {
    const f = fx(s.id), a = (f && f.admission) || {}, m = (f && f.amenities) || {}, fd = (f && f.food) || {};
    const chips = [
      m.stroller === 'yes' ? 'Stroller-friendly' : m.stroller === 'partial' ? 'Partly stroller-friendly' : m.stroller === 'no' ? 'Not stroller-friendly' : strollerInfo(s) === 'big' ? 'Stroller-friendly (large facility)' : '',
      m.stairs === 'none' ? 'No stairs' : m.stairs === 'some' ? 'Some stairs' : m.stairs === 'many' ? 'Many stairs' : '',
      m.changing === true ? 'Changing table' : '', m.nursing === true ? 'Nursing space' : '', m.washrooms === true ? 'Washrooms' : ''
    ].filter(Boolean);
    const food = [
      fd.onsite === 'cafe' ? 'Café on site' : fd.onsite === 'snacks' ? 'Snacks on site' : fd.onsite === 'none' ? 'No food on site' : '',
      fd.outside === 'allowed' ? 'Bring your own food' : fd.outside === 'not-allowed' ? 'Outside food not allowed' : ''
    ].filter(Boolean);
    const booking = a.booking === 'required' ? ` <span class="font-semibold text-amber-700 dark:text-amber-300">Booking required${a.bookingNote ? `: ${esc(a.bookingNote)}` : ''}.</span>`
      : a.booking === 'recommended' ? ` <span class="font-semibold text-amber-700 dark:text-amber-300">Booking recommended${a.bookingNote ? `: ${esc(a.bookingNote)}` : ''}.</span>` : a.booking === 'none' ? ' No booking needed.' : '';
    const rows = [];
    if (a.text || booking) rows.push({ label: 'Admission', html: (a.text ? esc(a.text) + (booking ? '.' : '') : '') + booking });
    if (chips.length || m.note) rows.push({ label: 'With little ones', html: esc(chips.join(' · ')) + (chips.length && m.note ? '. ' : '') + (m.note ? esc(m.note) : '') });
    if (food.length || fd.nearby) rows.push({ label: 'Food', html: esc(food.join(' · ')) + (food.length && fd.nearby ? '. ' : '') + (fd.nearby ? `Nearby: ${esc(fd.nearby)}` : '') });
    // 확인된 사실은 가장 먼저 장소 창의 "이미 나온 말"에 올려서, 뒤에 나오는 tip·후기·할 거리가 같은 말을 반복하지 않게 해요
    if (dd) rows.forEach(r => dd.add(`${r.label}: ${r.html.replace(/<[^>]+>/g, ' ')}`));
    const src = /^https:\/\//.test(a.source || '') ? ` · <a href="${esc(a.source)}" target="_blank" rel="noopener" class="underline">source</a>` : '';
    return { rows, checked: f && f.checked && rows.length ? `Info checked ${esc(shortDate(f.checked))}${src}` : '' };
  }
  // 요일별 영업시간 줄 (같은 시간인 요일은 묶어서), 오늘이 든 줄에 Today 표시. 모르면 빈 배열 (Hours unknown은 안 보여요)
  weekRows(s) {
    if (isDaylight(s)) return [{ days: 'Every day', text: 'Sunrise to sunset', today: true }];
    if (!s._oh || s.hoursSource === 'public') return [];
    try {
      const base = vanWallClock(); base.setHours(0, 0, 0, 0);
      const byDow = {};
      for (let i = 0; i < 7; i++) { const a = new Date(base); a.setDate(a.getDate() + i); byDow[a.getDay()] = fmtDayHours(s, a); }
      const order = [1, 2, 3, 4, 5, 6, 0], groups = [], today = order.indexOf(base.getDay());
      order.forEach((d, i) => { const g = groups[groups.length - 1]; if (g && g.text === byDow[d]) g.to = i; else groups.push({ from: i, to: i, text: byDow[d] }); });
      if (groups.length === 1) return [{ days: 'Every day', text: groups[0].text, today: true }];
      return groups.map(g => ({ days: g.from === g.to ? DOW[order[g.from]] : `${DOW[order[g.from]]}–${DOW[order[g.to]]}`, text: g.text, today: today >= g.from && today <= g.to }));
    } catch (e) { return []; }
  }
  // 장소 창 (2026-11-19 새 모양, 사용자 예시): 사진(닫기·공유·저장, 오늘 영업 상태) → 이름·지역·한 줄 소개 → 큰 버튼 2개(구글 리뷰·길 안내)
  // → Tiny Trips tip → 행사·시즌 → Before you go(시간·가격·나이·소요 시간·실내외·확인된 정보) → 할 거리 → What parents say → 부모 리뷰 → 위치 → 근처 장소
  modal(s, items) {
    const c = CATS[s.cat], st = this.state, tf = TF[st.tf];
    const cur = items.find(x => x.id === s.id);
    const saved = st.plan.includes(s.id);
    // 같은 말이 장소 창에 두 번 나오지 않게 (규칙, 2026-10-09): 한 줄 소개 → 영업시간 → Good to know(확인된 사실) → Tiny Trips tip → What parents say → 시즌·행사 → Things to do 순으로 적어 두고,
    // 뒤에 나오는 줄이 앞의 내용과 핵심 단어의 절반 이상 겹치면 그 줄을 숨겨요. 새 내용 칸을 만들 때도 dd.fresh(text)로 걸러요
    const dd = (() => { const seen = new Set(); const add = t => keyWords(t).forEach(w => seen.add(w)); add(weekHours(s) || s.hours || ''); return { add, fresh: t => { if (overlapsSeen(t, seen)) return false; add(t); return true; } }; })();
    const key = `${s.id}|${st.tf}|${st.weather}`, ai = this.ai[key];
    let aiBlock = '';
    if (this.sample) {
      if (ai && ai.status === 'loading') aiBlock = `
        <div class="mt-3 rounded-lg p-3 bg-white dark:bg-slate-800">
          <p id="ai-out" class="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line">${esc(ai.text || 'Analyzing...')}</p>
          <button data-act="aistop" class="mt-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">Stop</button>
        </div>`;
      else if (ai && (ai.status === 'done' || ai.status === 'error')) aiBlock = `
        <div class="mt-3 rounded-lg p-3 bg-white dark:bg-slate-800">
          ${ai.text ? `<p class="text-xs font-bold text-violet-700 dark:text-violet-300">AI analysis (${tf.label.toLowerCase()}, ${WEATHER[st.weather].label.toLowerCase()})</p><p class="mt-1 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line">${esc(ai.text)}</p>` : ''}
          ${ai.msg ? `<p class="mt-1 text-sm text-rose-600 dark:text-rose-400">${esc(ai.msg)}</p>` : ''}
          <button data-act="ai" data-val="${s.id}" class="mt-2 text-xs font-semibold text-violet-700 dark:text-violet-300">Analyze again</button>
        </div>`;
      else aiBlock = `<button data-act="ai" data-val="${s.id}" class="mt-3 px-3 py-2 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white">Get an AI take for right now</button>`;
    }

    // ── 내용 먼저 계산 (같은 말 거르기 순서대로) ──
    const summary = s.summary && dd.fresh(s.summary) ? s.summary : '';
    const facts = this.factsRows(s, dd);
    const notes = (NOTES[s.id] ? this.tipItems(s, 'modal') : []).filter(dd.fresh), src = (NOTES[s.id] || {}).source || '', host = (/^https:\/\/(?:www\.)?([^/]+)/.exec(src) || [])[1] || '';
    const says = SAYS[s.id] && dd.fresh(SAYS[s.id]) ? SAYS[s.id] : '';
    const evs = EVENTS.filter(ev => ev.spotId === s.id).map(ev => ({ ...ev, next: upcomingDates(ev, 60)[0] })).filter(ev => ev.next).sort((a, b) => a.next.localeCompare(b.next));
    const tagLines = spotTags(s).map(t => { const x = t.spots[s.id]; return { t, x, show: dd.fresh(x.why) }; });
    const g = GUIDES[s.id] || {};
    const doList = (g.do || []).filter(dd.fresh), eatList = (g.eat || []).filter(dd.fresh);

    // ── 사진 위: 오늘 영업 상태 칩 (날짜를 골랐으면 그날 시간), 시즌·행사 칩 ──
    const oi = this.planLater() && HOURS_READY && this.planHours(s) ? (ph => ({ open: ph.open, text: `${ph.text} (${WHEN_PHRASE[st.when]})` }))(this.planHours(s)) : openInfo(s);
    const evHere = this._spotEvents && this._spotEvents[s.id], tg = spotTags(s);
    const heroChips = [
      oi ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-white/95 text-slate-800 shadow"><span class="w-2 h-2 rounded-full ${oi.open ? 'bg-emerald-500' : 'bg-rose-500'}"></span>${esc(oi.text)}</span>` : '',
      ...tg.slice(0, 2).map(t => `<span class="text-xs font-semibold px-2.5 py-1 rounded-md ${TAG_ON_PHOTO} shadow">${esc(tagLabel(t))}</span>`),
      evHere ? `<span class="text-xs font-semibold px-2.5 py-1 rounded-md ${evHere.ev.type === 'market' ? 'bg-[#F0E442] text-[#1f2328]' : 'bg-[#1f2328] text-white'} shadow">${evHere.ev.type === 'market' ? 'Market' : 'Event'}</span>` : ''
    ].filter(Boolean).join('');
    const iconBtn = 'w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center shadow-lg backdrop-blur-sm';
    const shareMsg = st.shareMsg && st.shareMsg.id === s.id ? st.shareMsg.text : '';

    // ── 이름 밑 한 줄: 지역 · 거리만 (나이·소요 시간·가격은 아래 Before you go 카드에 있어서 반복하지 않아요) ──
    const meta = [s.area, cur && cur.dist != null ? fmtDist(cur.dist).split(' · ')[0] : ''].filter(Boolean).map(esc);

    // ── Before you go 카드: 라벨 | 내용 ──
    const wk = this.weekRows(s), adm = facts.rows.find(r => r.label === 'Admission');
    const row = (label, html) => `<div class="grid grid-cols-[4.5rem_1fr] sm:grid-cols-[7rem_1fr] gap-3 py-3 first:pt-0 last:pb-0"><dt class="text-sm text-slate-500 dark:text-slate-400">${label}</dt><dd class="text-sm text-slate-800 dark:text-slate-200 min-w-0">${html}</dd></div>`;
    const hoursHtml = wk.length ? wk.map(w => `<div class="${w.today ? 'font-semibold' : ''}">${esc(w.days)} <span class="whitespace-nowrap">${esc(w.text)}${w.today && wk.length > 1 ? '<span class="ml-1.5 ' + TAG_PILL + '">Today</span>' : ''}</span></div>`).join('')
      : (s.hours && !/unknown/i.test(s.hours) ? esc(s.hours) : '');
    const beforeRows = [
      hoursHtml ? row('Hours', hoursHtml) : '',
      // 가격: 확인된 입장료(Admission)가 있으면 그걸 Price 줄로 (따로 두면 같은 말이 두 번이었어요. 사용자, 2026-11-19). 없으면 가격대($$)
      adm ? row('Price', adm.html) : row('Price', `${esc(s.price || 'See website')}${/^free$/i.test(s.price || '') ? '' : ` <a href="${infoUrl(s)}" target="_blank" rel="noopener" class="ml-1 text-xs font-semibold text-violet-700 dark:text-violet-300">Check prices ↗</a>`}`),
      KIDS_ONLY && isKid(s) ? row('Ages', esc(kidProfile(s).agesText.replace(/^Ages\s+/i, ''))) : '',
      s.time ? row('Visit length', esc(s.time)) : '',
      ENV[s.env] ? row('Setting', esc(ENV[s.env])) : '',
      ...facts.rows.filter(r => r !== adm).map(r => row(esc(r.label), r.html))
    ].filter(Boolean).join('');

    // ── 근처 장소: 가까운 아이 장소 10곳 (사진 카드, 옆으로 넘기기). 누르면 그 장소 창 ──
    const nearby = s.lat == null ? [] : SPOTS.filter(x => x.id !== s.id && x.lat != null && (!KIDS_ONLY || isKid(x))).map(x => [km(s, x), x]).sort((a, b) => a[0] - b[0]).slice(0, 10);

    const H3 = MODAL_H3;
    return `
    <div data-act="close" class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center" style="position:fixed; inset:0; z-index:50; padding-top:max(12px, env(safe-area-inset-top, 0px)); padding-bottom:max(12px, env(safe-area-inset-bottom, 0px));">
      <div data-act="noop" role="dialog" aria-modal="true" tabindex="-1" aria-label="${esc(s.name)}" class="outline-none relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col" style="max-height:100%">
        <button data-act="close" aria-label="Close" class="absolute top-3 left-3 z-10 ${iconBtn}"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <div class="absolute top-3 right-3 z-10 flex items-center gap-2">
          ${shareMsg ? `<span class="px-2 py-1 rounded-md text-xs font-semibold bg-white text-slate-800 shadow" role="status">${esc(shareMsg)}</span>` : ''}
          <button data-act="share" data-val="${s.id}" aria-label="Share ${esc(s.name)}" class="${iconBtn}"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg></button>
          <button data-act="save" data-val="${s.id}" aria-pressed="${saved}" aria-label="${saved ? 'Saved' : 'Save'} ${esc(s.name)}" class="${iconBtn} ${saved ? '!bg-white !text-rose-600' : ''}"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg></button>
        </div>
        <div data-keep-scroll="modal" class="overflow-y-auto">
        <div class="relative">
          ${this.cover(s, 'h-60 sm:h-72')}
          <div class="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent pointer-events-none"></div>
          ${heroChips ? `<div class="absolute left-4 bottom-3 right-16 z-10 flex flex-wrap gap-1.5">${heroChips}</div>` : ''}
        </div>

        <div class="px-5 pt-4 pb-6 space-y-6">
          <div>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">${esc(s.name)}</h2>
            <p class="mt-1.5 text-sm text-slate-600 dark:text-slate-300">${meta.join(' · ')}</p>
            ${summary ? `<p class="mt-1.5 text-sm text-slate-500 dark:text-slate-400">${esc(summary)}</p>` : ''}
            <div class="mt-4 grid grid-cols-2 gap-2">
              <a href="${mapsUrl(s)}" target="_blank" rel="noopener" class="h-12 rounded-xl flex items-center justify-center gap-2 font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"><svg viewBox="0 0 24 24" class="w-5 h-5 text-amber-500" fill="currentColor" aria-hidden="true"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>Google Reviews</a>
              <a href="${dirUrl(s)}" target="_blank" rel="noopener" class="h-12 rounded-xl flex items-center justify-center gap-2 font-semibold text-white bg-violet-600 hover:bg-violet-700"><svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>Directions</a>
            </div>
          </div>

          ${notes.length ? `
          <section aria-label="Tiny Trips tip" class="${SECTION}">
            <h3 class="${H3}">Tiny Trips tip</h3>
            <div class="mt-2">
              <div class="space-y-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">${notes.slice(0, 2).map(n => `<p>${esc(n)}</p>`).join('')}</div>
              <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Checked ${esc(shortDate(NOTES_META.updatedAt))} · ${/^https:\/\//.test(src) ? `<a href="${esc(src)}" target="_blank" rel="noopener" class="underline">${esc(host)} ↗</a>` : 'official site'}. Hours can change.</p>
            </div>
          </section>` : ''}

          ${evs.length || tagLines.length ? (() => {
            // 행사: 카드에 Event 칩이 뜬 행사는 여기서도 항상 보여요 (사용자, 2026-10-14). 시즌 태그: 칩 뒤에 같은 줄로 이유 (이유가 앞과 겹치면 칩만)
            const evLabel = (evs.every(ev => ev.type === 'market') ? 'Market' : 'Event') + (evs.length > 1 ? 's' : '');
            const chip = (h, cls) => `<span class="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-md ${cls}">${h}</span>`;
            return `<section class="${SECTION} space-y-2">
            <h3 class="${H3}">${evs.length ? evLabel : 'In season'}</h3>
            ${evs.map(ev => `<p class="text-sm leading-relaxed text-slate-800 dark:text-slate-200"><span class="font-brand font-bold">${esc(ev.name)}</span> · ${esc(dayLabel(ev.next))}, ${esc(eventHours(ev))}</p>`).join('')}
            ${tagLines.map(({ t, x, show }) => show
              ? `<p class="text-sm leading-relaxed text-slate-800 dark:text-slate-200">${chip(`${esc(tagLabel(t))}`, TAG_CHIP.soft)} ${esc(x.why)}${/^https:\/\//i.test(x.source || '') ? ` <a href="${esc(x.source)}" target="_blank" rel="noopener" class="text-xs text-slate-500 dark:text-slate-400">Source ↗</a>` : ''}</p>`
              : `<div class="flex">${chip(`${esc(tagLabel(t))}`, TAG_CHIP.soft)}</div>`).join('')}
            </section>`; })() : ''}

          <section class="${SECTION}">
            <h3 class="${H3}">Before you go</h3>
            <dl class="mt-3 divide-y divide-slate-100 dark:divide-slate-800">${beforeRows}</dl>
            ${facts.checked ? `<p class="mt-1.5 text-xs text-slate-500 dark:text-slate-400">${facts.checked}</p>` : ''}
          </section>

          ${[['Things to do', doList], ['What to eat', eatList]].filter(([, l]) => l.length).map(([title, l]) => `
          <section class="${SECTION}">
            <h3 class="${H3}">${title}</h3>
            <div class="mt-2">
              <ul class="space-y-1.5 list-disc pl-5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>
          </section>`).join('')}

          ${says ? `
          <section class="${SECTION}">
            <h3 class="${H3}">What parents say</h3>
            <div class="mt-2">
              <p class="text-sm leading-relaxed text-slate-800 dark:text-slate-200">${esc(says)}</p>
              <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">A short summary of what parents mention in public reviews. Check the reviews too.</p>
            </div>
          </section>` : ''}

          ${isRising(s) ? (() => {
            const n = RISE_NOTES[s.id] || {};
            return `
          <section class="${SECTION}">
            <h3 class="${H3}">Why more people are searching</h3>
            <p class="mt-2 text-sm text-slate-700 dark:text-slate-300">Searched ${fmtRise(s.rise)} its usual amount over ${esc(recentLabel())}.</p>
            ${n.why ? `<p class="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">${esc(n.why)}${/^https:\/\//i.test(n.source || '') ? ` <a href="${esc(n.source)}" target="_blank" rel="noopener" class="text-xs text-slate-500 dark:text-slate-400">Source ↗</a>` : ''}</p>` : ''}
            ${n.rising && n.rising.length ? `
            <p class="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">Searches that rose alongside it in the past 7 days (Google Trends, BC)</p>
            <div class="mt-1.5 flex flex-wrap gap-1.5">${n.rising.map(x => `<span class="text-xs font-semibold px-2.5 py-1 rounded-md border ${TAG_NEUTRAL}">${esc(x)}</span>`).join('')}</div>` : ''}
            ${aiBlock}
          </section>`; })() : ''}

          ${this.reviewSection(s)}

          ${s.lat != null ? (() => {
            // 위치: 작은 지도에 이 장소 핀 + 거리 주소 + 지도 열기. 지도는 다 그린 뒤 drawMini()가 #mmap에 그려요. 누르면 구글 지도가 열려요
            const addr = ADDR[s.id] || s.area;
            return `
          <section class="${SECTION}">
            <h3 class="${H3}">Location</h3>
            <div class="mt-3 relative h-40 sm:h-48 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
              <div id="mmap" class="absolute inset-0" aria-hidden="true"></div>
              <a href="${mapsUrl(s)}" target="_blank" rel="noopener" aria-label="Open ${esc(s.name)} in Google Maps" class="absolute inset-0 z-[500]"></a>
            </div>
            <p class="mt-1 text-[10px] text-slate-400 dark:text-slate-500">Map: <a href="https://openfreemap.org" target="_blank" rel="noopener" class="underline">OpenFreeMap</a> · © <a href="https://openmaptiles.org/" target="_blank" rel="noopener" class="underline">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" class="underline">OpenStreetMap</a></p>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              <p class="flex-1 min-w-[10rem] text-sm text-slate-700 dark:text-slate-200">${esc(addr)}</p>
              <div class="flex gap-2 shrink-0">
                <a href="${transitUrl(s)}" target="_blank" rel="noopener" class="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l1.5-4M16 21l-1.5-4"/><circle cx="8.5" cy="14" r=".6" fill="currentColor"/><circle cx="15.5" cy="14" r=".6" fill="currentColor"/></svg>By transit</a>
                <a href="${dirUrl(s)}" target="_blank" rel="noopener" class="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>Directions</a>
              </div>
            </div>
            <div id="mtransit" class="mt-2 text-sm text-slate-700 dark:text-slate-200" aria-live="polite"></div>
          </section>`; })() : ''}

          ${nearby.length ? `
          <section class="${SECTION}">
            <h3 class="${H3}">Nearby places</h3>
            <div class="relative mt-3"><div data-keep-scroll="nearby" data-hscroll class="-mx-5 px-5 scroll-px-5 flex gap-3 overflow-x-auto no-scrollbar snap-x">
              ${nearby.map(([d, x]) => `<button data-act="open" data-val="${esc(x.id)}" class="snap-start shrink-0 w-36 text-left">
                <div class="h-24 rounded-xl overflow-hidden pointer-events-none">${this.cover(x, 'h-full')}</div>
                <p class="mt-1.5 font-brand text-sm font-bold leading-snug clamp2">${esc(x.name)}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${esc(fmtDist(d).split(' · ')[0])} · ${esc(CAT_GROUPS[kindGroup(x)].label)}</p>
              </button>`).join('')}
            </div></div>
          </section>` : ''}

          <p class="text-center"><button data-act="report" data-val="${esc(s.id)}" class="text-xs font-semibold text-slate-500 hover:text-violet-700 dark:text-slate-400 dark:hover:text-violet-300">Something wrong? Tell us</button></p>
        </div>
        </div>
      </div>
    </div>`;
  }
}

const app = new App();
// 맨 위로 가는 버튼: 목록을 600px 넘게 내려오면 나타나고, 누르면 한 번에 올라가요 (다시 그려지는 #app 바깥에 둬서 사라지지 않아요)
(() => {
  const b = document.getElementById('to-top'); if (!b) return;
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = () => { b.style.display = window.scrollY < 600 ? 'none' : 'flex'; };
  window.addEventListener('scroll', show, { passive: true }); show();
  // 폰·태블릿(터치): 스크롤 스냅이 켜져 있어서, 부드럽게 길게 올라가는 도중에 카드 줄에 걸려 화면이 튀고 꼭대기까지 못 갔어요. 그래서 스냅을 잠깐 끄고 한 번에 맨 위로 옮겨요. 마우스·트랙패드는 예전처럼 부드럽게 올라가요
  const touchUI = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  b.addEventListener('click', () => {
    if (!touchUI && !calm) return window.scrollTo({ top: 0, behavior: 'smooth' });
    const root = document.documentElement;
    const finish = () => { cancelAnimationFrame(raf); raf = 0; window.removeEventListener('touchstart', stop); setTimeout(() => { root.style.scrollSnapType = ''; root.style.scrollBehavior = ''; }, 250); };
    const stop = () => finish();   // 올라가는 도중에 화면을 만지면 거기서 멈춰요
    root.style.scrollSnapType = 'none'; root.style.scrollBehavior = 'auto';
    if (calm) { window.scrollTo({ top: 0, behavior: 'instant' }); return finish(); }
    // 한 번에 확 점프하면 어디로 갔는지 알기 어려워서, 올라가는 게 보이도록 0.5~0.9초 동안 빠르게 움직여요 (처음엔 빠르게, 끝에서 천천히 멈춰요)
    const y0 = scrollY, dur = Math.min(900, Math.max(500, 400 + y0 * 0.05)), t0 = performance.now();
    const step = now => {
      const u = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - u, 3);
      window.scrollTo({ top: Math.round(y0 * (1 - e)), behavior: 'instant' });
      if (u < 1) raf = requestAnimationFrame(step); else finish();
    };
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    raf = requestAnimationFrame(step);
  });
  let raf = 0;
})();
