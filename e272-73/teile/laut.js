/* Reim-Engine – phonetische Reimanalyse für deutschsprachige Songtexte.
 * Browser: window.Reim · Node: require('./reim.js')
 * Alles sind Heuristiken für die deutsche Aussprache. Sie werden gegen ein
 * beschriftetes Testset gemessen (test/run.js) und rundenweise verbessert.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Reim = api;
}(typeof self !== 'undefined' ? self : this, function () {
'use strict';

var VERSION = '1.0';
var VOW = 'aeiouäöüy';
function isV(c) { return !!c && VOW.indexOf(c) >= 0; }
function toSet(s) { var o = Object.create(null); s.split(/\s+/).forEach(function (w) { if (w) o[w] = 1; }); return o; }
function inSet(set, w) {
  if (set[w]) return true;
  var m = w.match(/^(.*?)(innen|en|es|er|em|e|s|n)$/);
  return !!(m && m[1].length > 2 && set[m[1]]);
}

/* ---------- Ausnahmelisten ---------- */
var LOAN = {
  style: 'stail', styles: 'stails', crew: 'kruh', crews: 'kruhs', flow: 'floh', flows: 'flohs', hype: 'haip',
  team: 'tiem', teams: 'tiems', cool: 'kuhl', chill: 'tschill', chillen: 'tschillen', chillt: 'tschillt',
  baby: 'behbi', babys: 'behbis', party: 'parti', partys: 'partis', money: 'manni', okay: 'o^keh', ok: 'o^keh',
  joint: 'dscheunt', joints: 'dscheunts', crack: 'kräck', rap: 'räpp', raps: 'räpps', rappen: 'räppen',
  rapper: 'räpper', rappt: 'räppt', beat: 'biet', beats: 'biets', cash: 'käsch', job: 'dschobb', jobs: 'dschobbs',
  hood: 'hudd', life: 'laif', live: 'laif', nice: 'nais', fake: 'fehk', bro: 'broh', game: 'gehm', games: 'gehms',
  fame: 'fehm', street: 'striet', streets: 'striets', shit: 'schitt', dope: 'dohp', high: 'hai', vibe: 'waib',
  vibes: 'waibs', handy: 'händi', handys: 'händis', show: 'schoh', shows: 'schohs', club: 'klabb', clubs: 'klabbs',
  gangster: 'gängster', swag: 'swägg', trap: 'träpp', hater: 'hehter', haters: 'hehters', weekend: 'wiekend',
  smartphone: 'smartfohn', online: 'onnlain', like: 'laik', likes: 'laiks', date: 'deht', dates: 'dehts',
  chat: 'tschätt', chats: 'tschätts', cafe: 'ka^feh', 'café': 'ka^feh', bike: 'baik', bikes: 'baiks',
  night: 'nait', light: 'lait', fight: 'fait', check: 'tschäck', checken: 'tschäcken', checkt: 'tschäckt',
  deal: 'diel', deals: 'diels', dealer: 'dieler', feeling: 'fieling', easy: 'iesi', crazy: 'krehsi',
  lady: 'lehdi', sorry: 'sorri', happy: 'häppi', hobby: 'hobbi', city: 'sitti', body: 'boddi', homie: 'hohmi',
  homies: 'hohmis', hoe: 'hoh', hoes: 'hohs', punk: 'pank', punks: 'panks', honey: 'hanni', later: 'lehter', bag: 'bägg', bags: 'bäggs', fresh: 'fresch', regime: 're^schiem',
  geimpft: 'ge|^impft', geirrt: 'ge|^irrt', beirrt: 'be|^irrt', geübt: 'ge|^übt', geeilt: 'ge|^eilt', geeint: 'ge|^eint',
  dient: 'dihnt', gedient: 'ge^dihnt', verdient: 'fer^dihnt', räum: 'reumm', träum: 'treumm', schäum: 'scheumm', abräum: 'abreumm', aufräum: 'aufreumm', einräum: 'einreumm', wegräum: 'wegreumm', story: 'stohri', fan: 'fänn', fans: 'fänns', sound: 'saund', sounds: 'saunds', flex: 'fläcks',
  flexen: 'fläcksen', drip: 'dripp', tape: 'tehp', feature: 'fietscher', beef: 'bief', level: 'lewel',
  nerd: 'nörd', nerds: 'nörds', jeans: 'dschiens', chips: 'tschipps', shop: 'schopp', shoppen: 'schoppen',
  trip: 'tripp', boy: 'beu', boys: 'beus', girl: 'görl', girls: 'görls', power: 'pauer', tower: 'tauer',
  hiphop: 'hipp-hopp', pool: 'puhl', pools: 'puhls', whirlpool: 'wörlpuhl', school: 'skuhl', oldschool: 'oldskuhl', newschool: 'njuskuhl', mood: 'muhd', food: 'fuhd', good: 'gudd', book: 'buck', look: 'luck', hook: 'huck', hooks: 'hucks', booking: 'bucking', cringe: 'krindsch', mood: 'muhd', tiktok: 'tick-tock', tour: 'tuhr', touren: 'tuhren',
  song: 'ssong', songs: 'ssongs', bitch: 'bitsch', fuck: 'fack', jet: 'dschett', comedy: 'kommedi',
  drink: 'drinck', drinks: 'drincks', chef: 'scheff', chefs: 'scheffs', chance: 'schangse', chancen: 'schangsen',
  genie: 'sche^nie', garage: 'ga^rahsche', etage: 'e^tahsche', journalist: 'schurna^list', jury: 'schüri',
  jogging: 'dschogging', manager: 'männätscher', computer: 'kom^pjuhter', champagner: 'scham^panjer',
  restaurant: 'resto^rong', niveau: 'ni^woh', bonbon: 'bong^bong', cousin: 'ku^säng', balkon: 'bal^kong',
  saison: 'sä^song', pommes: 'pomm', toilette: 'toa^lette', ingenieur: 'insche^njöhr', friseur: 'fri^söhr',
  chauffeur: 'scho^föhr', naiv: 'na|^iv', kokain: 'koka|^in', koffein: 'koffe|^in', protein: 'prote|^in', heroin: 'hero|^in', ruin: 'ru|^in', ruine: 'ru|^ine', europa: 'eu^ropa'
};
var LAENDER_IEN = toSet('spanien italien belgien tschechien australien brasilien albanien rumänien slowenien kroatien serbien bosnien asien indien sizilien kolumbien argentinien tunesien indonesien armenien georgien kalifornien britannien');
var LOAN_EN = { freestyle: 'friestail', freestyler: 'friestailer', haze: 'hehs', skate: 'skeht', skaten: 'skehten', skater: 'skehter', mic: 'maik', mics: 'maiks', mike: 'maik', line: 'lain', lines: 'lains', light: 'lait', lights: 'laits', night: 'nait', nights: 'naits', mind: 'maind', bike: 'baik', bikes: 'baiks', hype: 'haip', smile: 'smail', crime: 'kraim', ride: 'raid', rides: 'raids', wide: 'waid', fly: 'flai', sky: 'skai', guy: 'gai', guys: 'gais', bye: 'bai', eyes: 'ais', price: 'prais', spice: 'spais', slide: 'slaid', pride: 'praid', vibe: 'waib', vibes: 'waibs', high: 'hai', white: 'wait', shine: 'schain', sign: 'sain', sight: 'sait', right: 'rait', tight: 'tait', bright: 'brait', knife: 'naif', life: 'laif', wife: 'waif', five: 'faiw', drive: 'draiw', alive: 'a^laiw', why: 'wai', lie: 'lai', try: 'trai', cry: 'krai', dry: 'drai', shy: 'schai', spy: 'spai', buy: 'bai', bite: 'bait', grind: 'graind', grinding: 'graindinn', times: 'taims', time: 'taim', fights: 'faits', fight: 'fait', child: 'tschaild', dine: 'dain', wine: 'wain', sigh: 'sai', tie: 'tai', pie: 'pai', site: 'sait', write: 'rait', lime: 'laim', signs: 'sains', attack: 'ät^täck', back: 'bäck', black: 'bläck', track: 'träck', tracks: 'träcks', crack: 'kräck', jack: 'dschäck', rack: 'räck', stack: 'stäck', whack: 'wäck', snap: 'snäpp', trap: 'träpp', swag: 'swägg', bag: 'bägg', drag: 'drägg', cat: 'kätt', fat: 'fätt', that: 'dätt', mad: 'mäd', sad: 'säd', dad: 'däd', cash: 'käsch', flash: 'fläsch', smash: 'smäsch', crash: 'kräsch', trash: 'träsch', bang: 'bäng', slang: 'släng', cake: 'kehk', lake: 'lehk', make: 'mehk', take: 'tehk', fake: 'fehk', shake: 'schehk', snake: 'snehk', wake: 'wehk', late: 'leht', hate: 'heht', date: 'deht', wait: 'weht', great: 'greht', straight: 'streht', eight: 'eht', weight: 'weht', break: 'brehk', lane: 'lehn', rain: 'rehn', pain: 'pehn', brain: 'brehn', train: 'trehn', play: 'pleh', stay: 'steh', day: 'deh', say: 'seh', way: 'weh', pay: 'peh', okay: 'o^keh', lazy: 'lehsi', crazy: 'krehsi', shady: 'schehdi', daily: 'dehli', lady: 'lehdi', baby: 'behbi', gamer: 'gehmer', shame: 'schehm', flame: 'flehm', frame: 'frehm', beat: 'biet', street: 'striet', streets: 'striets', sweet: 'swiet', feet: 'fiet', meet: 'miet', heat: 'hiet', seat: 'siet', sheet: 'schiet', tweet: 'twiet', team: 'tiem', dream: 'driem', cream: 'kriem', scream: 'skriem', green: 'grien', queen: 'kwien', screen: 'skrien', teen: 'tien', mean: 'mien', clean: 'klien', deal: 'diel', feel: 'fiel', heal: 'hiel', steal: 'stiel', meal: 'miel', wheel: 'wiel', peace: 'pies', please: 'plies', freeze: 'fries', breeze: 'bries', cheese: 'tschies', beach: 'bietsch', speech: 'spietsch', teach: 'tietsch', reach: 'rietsch', each: 'ietsch', beer: 'bier', deer: 'dier', here: 'hier', year: 'jier', near: 'nier', clear: 'klier', fear: 'fier', gear: 'gier', house: 'haus', mouse: 'maus', out: 'aut', shout: 'schaut', about: 'e^baut', loud: 'laud', cloud: 'klaud', crowd: 'kraud', proud: 'praud', down: 'daun', town: 'taun', clown: 'klaun', crown: 'kraun', brown: 'braun', sound: 'saund', round: 'raund', ground: 'graund', found: 'faund', pound: 'paund', now: 'nau', how: 'hau', wow: 'wau', cow: 'kau', boy: 'beu', toy: 'teu', joy: 'dscheu', choice: 'tscheus', noise: 'neus', voice: 'weus', point: 'peunt', girl: 'görl', world: 'wörld', word: 'wörd', bird: 'börd', third: 'törd', work: 'wörk', worker: 'wörker', shirt: 'schört', dirt: 'dört', hurt: 'hört', burn: 'börn', learn: 'lörn', worst: 'wörst', nerd: 'nörd', boom: 'buhm', doom: 'duhm', room: 'ruhm', zoom: 'suhm', moon: 'muhn', soon: 'suhn', spoon: 'spuhn', noon: 'nuhn', fool: 'fuhl', pool: 'puhl', school: 'skuhl', tool: 'tuhl', shoe: 'schuh', two: 'tuh', road: 'rohd', load: 'lohd', boat: 'boht', coat: 'koht', goat: 'goht', soap: 'sohp', toast: 'tohst', coast: 'kohst', throat: 'troht', funny: 'fanni', bunny: 'banni', sunny: 'sanni', honey: 'hanni', money: 'manni', up: 'app', cup: 'kapp', double: 'dabbel', trouble: 'trabbel', glove: 'glaww', above: 'e^baw', battle: 'bättel', care: 'kehr', chair: 'tschehr', stare: 'stehr', hair: 'hehr', air: 'ehr', pair: 'pehr', fair: 'fehr', bear: 'behr', wear: 'wehr', tear: 'tehr', yeah: 'jäh', download: 'daun^lohd', upload: 'app^lohd', update: 'app^deht' };
for (var le in LOAN_EN) if (!LOAN[le]) LOAN[le] = LOAN_EN[le];
var LOAN_FEST = Object.create(null); for (var lf in LOAN) LOAN_FEST[lf] = 1;
var SHORT_MONO = toSet('is ham nen bus plus das was es des wes bis mit ab ob um im in an am man hin von vom zum drum dran ran drin hat bin hit chip top pop job cop bit fit web net gin kid gig clip flop stop mob rum lok');
var LONG_EXC = toSet('mond monde monden obst trost kloster ostern wüste wüsten husten erde erden pferd pferde herd herde schwert schwerter wert werte werden art arten bart zart arzt ärzte papst vogt behörde österreich düster beschwerde erz nächst nächste nächsten höchst höchste krebs jagd magd obrigkeit zebra kobra makro mikro metro afrika adler natron publikum holt holst geholt');
var LONG_CH = toSet('nach nachher nachdem nachricht nachrichten nachname sprache sprachen sprach buch bücher tuch tücher fluch flüche fluchen kuchen suchen sucht suchst besuch besuche besuchen versuch versuche versuchen versucht hoch schmach gemach brach stach');
var SHORT_OPEN = toSet('mama papa mami papi kamera paprika ananas');
var STRESS_LAST = toSet('allein zurück vorbei hinaus heraus herein hinein voran davon daran darauf darum warum herum worum vielleicht zuerst zuletzt sofort wieso weshalb sowieso jedoch indem nachdem obwohl woher wohin dahin daher hierher überall vorhin bisher seitdem anstatt bergab bergauf hurra hallo juhu büro kakao depot trikot kanu unterwegs zugleich zuvor voraus empor davor hervor bevor konsum famos grandios kurios');
var FINAL_STRONG = toSet('irgendwo irgendwie nirgendwo anderswo ebenso genauso ebenda irgendwann irgendwer irgendwas irgendwohin');
var WEAK_DICT = { heimat: [1], monat: [1], heirat: [1], zierat: [1], januar: [1, 2], februar: [1, 2], kleinod: [1], leichnam: [1], bräutigam: [1, 2] };
var IE_UN = toSet('familie familien linie linien lilie lilien petersilie folie folien arie arien komödie komödien tragödie tragödien prämie prämien serie serien aktie aktien bestie bestien studie studien materie kastanie kastanien geranie geranien pinie pinien historie historien glorie hostie hostien ferien medien bakterie bakterien kriterien arterie arterien mysterien akazie akazien mikrobakterien');
var IK_STRESSED = toSet('musik physik politik kritik fabrik republik mathematik mosaik replik rubrik');
var EM_STRESSED = toSet('problem system emblem extrem ekzem theorem diadem');
var ET_STRESSED = toSet('paket planet magnet prophet komet gebet alphabet sekret diskret konkret athlet poet asket interpret');
var EL_STRESSED = toSet('hotel kamel juwel motel');
var EN_STRESSED = toSet('phänomen');
var ES_STRESSED = toSet('protest manifest arrest');
var ERT_STRESSED = toSet('konzert dessert');
var IN_STRESSED = toSet('benzin termin kamin rubin berlin medizin disziplin vitamin delfin delphin magazin kokain heroin nikotin koffein protein rosmarin ruin');
var AT_UNSTRESSED = toSet('heimat monat heirat zierat');
var ON_UNSTRESSED = toSet('kanon natron marathon bariton lexikon neon photon elektron proton biathlon python stadion');
var OR_STRESSED = toSet('humor labor tresor dekor korridor matador meteor kontor');
var SHORT_FINAL = toSet('hotel motel');
var ANTEPEN = toSet('kamera paprika harmonika');

/* ---------- Normalisierung & Graphem→Laut ---------- */
var MAPV = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', 'ä': 'e', 'ö': 'ö', 'ü': 'ü', y: 'ü' };
var DIGITS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];

function normWord(raw) {
  var out = '', map = [], lower = raw.toLowerCase();
  for (var i = 0; i < lower.length; i++) {
    var c = lower[i];
    if (/[a-zäöüß^|]/.test(c)) { out += c; map.push(i); }
    else if (/[éèê]/.test(c)) { out += 'ee'; map.push(i, i); }
    else if (/[àâá]/.test(c)) { out += 'a'; map.push(i); }
  }
  if (/[aeiouäöüy][^aeiouäöüy]*[bdgptkfsßz]n$/.test(out) && !/(ch|ck|tz|ng|nk)n$/.test(out) ) { out = out.slice(0, -1) + 'en'; map.push(map[map.length - 1]); }
  if (/[aeiouäöüy][^aeiouäöüy]*[bp]m$/.test(out)) { out = out.slice(0, -1) + 'en'; map.push(map[map.length - 1]); }
  var w2 = '', m2 = [];
  for (var j = 0; j < out.length; j++) {
    if (j >= 2 && out[j] === out[j - 1] && out[j] === out[j - 2]) continue;
    if (j >= 1 && j + 1 < out.length && out[j] === out[j - 1] && out[j] === out[j + 1]) continue;
    w2 += out[j]; m2.push(map[j]);
  }
  return { w: w2, map: m2 };
}

function g2p(w) {
  var segs = [], i = 0, n = w.length, forced = false;
  function pv(q, long, len, src) { segs.push({ t: 'v', q: q, long: long, pos: i, len: len, src: src, f: forced }); forced = false; i += len; }
  function pc(s, len, ex) { var o = { t: 'c', s: s, pos: i }; if (ex) for (var k in ex) o[k] = ex[k]; segs.push(o); i += len; }
  function pc2(a, b, len, ex) {
    var o1 = { t: 'c', s: a, pos: i }, o2 = { t: 'c', s: b, pos: i };
    if (ex) for (var k in ex) { o1[k] = ex[k]; o2[k] = ex[k]; }
    segs.push(o1, o2); i += len;
  }
  function markLong() {
    for (var k = segs.length - 1; k >= 0; k--) {
      if (segs[k].t === 'v') { if (segs[k].q.length === 1 && segs[k].long === undefined) segs[k].long = true; return; }
    }
  }
  while (i < n) {
    var c = w[i], r = w.slice(i);
    if (c === '^') { forced = true; i++; continue; }
    if (c === '|') { i++; continue; }
    if (c === 'y' && isV(w[i + 1]) && (i === 0 || !isV(w[i - 1]))) { pc('j', 1); continue; }
    if (isV(c)) {
      if (r.indexOf('ieh') === 0) { pv('i', true, 3, 'ie'); continue; }
      if (r.indexOf('ie') === 0) { pv('i', true, 2, 'ie'); continue; }
      if (/^(ei|ai|ey|ay)/.test(r)) { pv('ai', null, 2, 'ei'); if (w[i] === 'h' && !isV(w[i + 1])) i++; continue; }
      if (/^(eu|äu)/.test(r)) { pv('oy', null, 2, 'eu'); if (w[i] === 'h' && !isV(w[i + 1])) i++; continue; }
      if (r.indexOf('au') === 0) { pv('au', null, 2, 'au'); if (w[i] === 'h' && !isV(w[i + 1])) i++; continue; }
      if (/^(aa|ee|oo)/.test(r)) { pv(MAPV[c], true, w[i + 2] === 'h' ? 3 : 2, c + c); continue; }
      var q = MAPV[c];
      if (c === 'y') q = (i === n - 1 && n > 2) ? 'i' : 'ü';
      if (w[i + 1] === 'h') { pv(q, true, 2, c + 'h'); continue; }
      pv(q, undefined, 1, c);
      continue;
    }
    if (r.indexOf('tsch') === 0) { pc2('t', 'S', 4); continue; }
    if (r.indexOf('sch') === 0) { pc('S', 3); continue; }
    if (r.indexOf('chs') === 0) { pc2('k', 's', 3, { x: 1 }); continue; }
    if (r.indexOf('ch') === 0) { pc(i === 0 ? 'k' : 'X', 2); continue; }
    if (r.indexOf('ck') === 0) { pc('k', 2, { dbl: 1 }); continue; }
    if (r.indexOf('tz') === 0) { pc2('t', 's', 2, { dbl: 1 }); continue; }
    if (r.indexOf('dt') === 0) { pc('t', 2, { dbl: 1 }); continue; }
    if (r.indexOf('th') === 0) { pc('t', 2); continue; }
    if (r.indexOf('ph') === 0) { pc('f', 2); continue; }
    if (r.indexOf('pf') === 0) { pc2('p', 'f', 2); continue; }
    if (r.indexOf('qu') === 0) { pc2('k', 'v', 2); continue; }
    if (r.indexOf('ng') === 0) { pc('N', 2); continue; }
    if (r.indexOf('nk') === 0) { pc2('N', 'k', 2); continue; }
    if (c === 'x') { pc2('k', 's', 1, { x: 1 }); continue; }
    if (c === 'z') { pc2('t', 's', 1, { z: 1 }); continue; }
    if (c === 'ß') { markLong(); pc('s', 1); continue; }
    if (c === 'c') { if (/[eiäy]/.test(w[i + 1] || '')) pc2('t', 's', 1, { z: 1 }); else pc('k', 1); continue; }
    if (c === 'v') { pc('f', 1); continue; }
    if (c === 'w') { pc('v', 1); continue; }
    if (c === 's' && i === 0 && (w[1] === 't' || w[1] === 'p')) { pc('S', 1); continue; }
    if (c === w[i + 1]) { pc(c, 2, { dbl: 1 }); continue; }
    pc(c, 1);
  }
  var vc = 0; for (var k = 0; k < segs.length; k++) if (segs[k].t === 'v') vc++;
  if (vc >= 2) {
    for (var k2 = 1; k2 < segs.length; k2++) {
      var s = segs[k2], p = segs[k2 - 1], nx = segs[k2 + 1];
      if (s.t === 'c' && s.s === 'g' && p.t === 'v' && p.src === 'i' && (!nx || nx.t !== 'v')) s.s = 'X';
    }
  }
  return segs;
}

/* ---------- Silbenstruktur ---------- */
var ONSETS = toSet('pr pl br bl tr dr kr kl gr gl gn kn fr fl vr Sr Sl Sm Sn Sv St Sp Str Spr Spl pf pfl pfr ts tsv kv tS dS ps sk sl sm sn sp st sv skr str spr');
var CLASS = { p: 'Pl', b: 'Pl', t: 'Pa', d: 'Pa', k: 'Pv', g: 'Pv', m: 'N', n: 'N', N: 'N', f: 'Fl', v: 'Fl', s: 'Fs', z: 'Fs', S: 'Fs', X: 'Fx', h: 'Fx', j: 'J', l: 'L', r: 'R', R: 'R' };
var DEVOICE = { b: 'p', d: 't', g: 'k', v: 'f' };

var SUFFIXES = [
  ['schaft', 'n'], ['heit', 'n'], ['keit', 'n'], ['lich', 'w'], ['lein', 'n'], ['chen', 'w'], ['ling', 'w'],
  ['bar', 'n'], ['sam', 'n'], ['haft', 'n'], ['los', 'n'], ['nis', 'w'], ['tum', 'n'], ['ung', 'w'], ['sal', 'w'],
  ['isch', 'w'], ['ig', 'w'], ['ich', 'w'], ['ing', 'w'], ['in', 'w'], ['um', 'w'], ['us', 'w'], ['os', 'w'],
  ['is', 'w'], ['as', 'w'], ['ik', 'w'], ['or', 'w']
];
var INFL_OK = toSet('schaft heit keit lich ling bar sam haft los tum ung ig isch');
var DIGRAPH_END = /(ei|ai|au|eu|äu|ie|ee|aa|oo)$/;

function matchSuffix(rest, key, ctx) {
  ctx = ctx || {};
  for (var i = 0; i < SUFFIXES.length; i++) {
    var suf = SUFFIXES[i][0];
    if (rest.length <= suf.length || rest.slice(-suf.length) !== suf) continue;
    var stem = rest.slice(0, -suf.length);
    if (!/[aeiouäöüy]/.test(stem)) continue;
    var prev = stem[stem.length - 1];
    if (prev === suf[0] && !isV(prev)) continue;
    if (isV(suf[0]) && DIGRAPH_END.test(prev + suf[0]) && !(suf === 'um' && /[^aeiouäöü](e|ä)um$/.test(rest))) continue;
    if (suf === 'chen') {
      var umlaut = /[äöü]/.test(stem);
      var ok = prev === 's' ? (isV(stem[stem.length - 2]) && umlaut) : (/[dtzßkpfgbm]/.test(prev) || (!isV(prev) && umlaut));
      if (!ok) continue;
    }
    if (suf === 'isch' && ctx.cap && !ctx.initial) continue;
    if (suf === 'in' && inSet(IN_STRESSED, key)) continue;
    if (suf === 'ik' && inSet(IK_STRESSED, key)) continue;
    if (suf === 'or' && inSet(OR_STRESSED, key)) continue;
    if (suf === 'lein' && key === 'allein') continue;
    return { suf: suf, typ: SUFFIXES[i][1], start: stem.length };
  }
  return null;
}

var KOMP_TAIL = toSet('bote boten boot boote booten tote toten note noten pfote pfoten quote quoten rot brot brote kot not schrot verbot verbote gebot gebote angebot schwanz tanz glanz kranz kette ketten wette wetten bett betten stelle stellen welle wellen zelle zellen quelle quellen messe messen presse zone zonen krone kronen bohne bohnen drohne rat staat saat see tee klee schnee uhr spur brei schrei bär ritt schritt rente kante kanten');
var KOMP_KEIN_KOPF = toSet('ver be ge er zer ent emp miss');
function kompositumTail(key) {
  for (var l = Math.min(8, key.length - 3); l >= 3; l--) {
    var tail = key.slice(key.length - l), head = key.slice(0, key.length - l);
    if (!KOMP_TAIL[tail] || head.length < 3 || KOMP_KEIN_KOPF[head] || (/[aiouy]$/.test(head) && !/(au|ei|eu|ai|äu|ey)$/.test(head)) || !/[aeiouäöüy]/.test(head)) continue;
    return tail;
  }
  return '';
}

var KOMP_SET = null;
var KOMP_STOP = toSet('ist und ein eine einer einen einem eines der die das den dem des aber oder nicht auch noch doch dies diese dieser dieses diesen diesem sind war wir ihr sie mir dir uns euch dich mich sich mit von vom zum zur bei für aus auf vor nach wenn weil dass dann denn schon nur mal hat hab bin bist ich du er es man kein keine wie was wer wo so da zu an in im am um ab ob bis als über unter hinter durch wieder gegen ohne eben halt ganz sehr mehr viel alle alles allen aller ihn ihm ihre ihren sein seine mein meine dein deine ende enden ente enten');
var KOMP_ADJ_KURZ = toSet('rot alt arm neu gut los nah fit');
var KOMP_KURZ = toSet('tag rat hof tor tür bus zug weg hut not tod mut wut ohr eis uhr arm amt ast art ort akt rad bad gas öl see tee zoo klo bar typ fan sex rap job hit hai kuh reh sau lob tat rum bär los gen mob pol ski bau tau heu lok kot axt elf abt zar');
function kompOk(h, zweit) { return h.length >= 3 && KOMP_SET[h] && !KOMP_STOP[h] && (h.length > 3 || KOMP_KURZ[h] || (zweit && KOMP_ADJ_KURZ[h])); }
function kompKopf(head) {
  if (kompOk(head)) return true;
  var m;
  if ((m = head.match(/^(.+[^sßzx])(es|s)$/)) && kompOk(m[1])) return true;
  if ((m = head.match(/^(.+e)n$/)) && kompOk(m[1])) return true;
  if ((m = head.match(/^(.+[^aeiouäöü])(en|e)$/)) && kompOk(m[1])) return true;
  return false;
}
var KOMP_NIE = toSet('beinhalten beinhalte beinhaltest beinhaltet beinhalteten versehen versehens versendung versendungen');
var KOMP_KOPF_STOP = toSet('vers');

function kompSplit(key, gross) {
  if (!KOMP_SET || key.length < 7 || LOAN[key] || STRESS_LAST[key] || FINAL_STRONG[key] || WEAK_DICT[key] || IE_UN[key] || KOMP_NIE[key]) return 0;
  var rest = key, infl = rest.match(/(en|er|es|em|e|n|s)$/), sufStart = -1;
  var ms = matchSuffix(rest, key, { cap: gross });
  if (!ms && infl && rest.length - infl[0].length > 2) { ms = matchSuffix(rest.slice(0, -infl[0].length), key, { cap: gross }); }
  if (ms && /^(lich|ung|heit|keit|schaft|isch|ig|ling|nis|tum|sam|haft|bar|chen|lein)$/.test(ms.suf)) sufStart = ms.start;
  for (var i = 3; i <= key.length - 3; i++) {
    var tail = key.slice(i), head = key.slice(0, i);
    if (!kompOk(tail, true)) continue;
    if (head.length === 3 && tail.length === 3) continue;
    if (sufStart >= 0 && i > sufStart - 3 && i !== sufStart && !(tail.length >= 6 && i <= sufStart)) continue;
    if (!gross) {
      if (LOAN[tail] || (/st$/.test(tail) && tail !== 'fest' && tail !== 'dreist') || (tail.length === 3 && !KOMP_ADJ_KURZ[tail])) continue;
    }
    if (KOMP_KOPF_STOP[head]) continue;
    if (kompKopf(head)) return i;
  }
  return 0;
}
function kompMerge(raw, nw, key, i, ctx) {
  var cap = /^[A-ZÄÖÜ]/.test(raw), gross = function (t) { return cap ? t.charAt(0).toUpperCase() + t.slice(1) : t; };
  var a1 = analyzeWord(gross(key.slice(0, i)), { initial: ctx.initial }), a2 = analyzeWord(gross(key.slice(i)), {});
  if (!a1 || !a2 || !a1.n || !a2.n) return null;
  var nuc = [], kopie = function (o) { var c = {}; for (var k in o) c[k] = o[k]; return c; };
  a1.nuc.forEach(function (o) { nuc.push(kopie(o)); });
  a2.nuc.forEach(function (o) { var c = kopie(o); c.pos += i; if (c.w >= 2.5) c.w = 2; nuc.push(c); });
  var kl = function (l) { return l.map(function (x) { return x.slice(); }); };
  var S = a1.P;
  for (var j = nuc.length - 1; j >= 0; j--) if (nuc[j].w >= 1.5) { S = j; break; }
  return { raw: raw, key: key, w: key, map: nw.map, exact: false, nuc: nuc, coda: kl(a1.coda).concat(kl(a2.coda)), onset: kl(a1.onset).concat(kl(a2.onset)), P: a1.P, S: S, n: nuc.length, Prel: true, komp: i };
}

var RULES = [
  [/j(o)n(en|s|är|äre|al|ale|alen)?$/],
  [/it(ä)t(en)?$/],
  [/(a)tor(s)?$/], [/at(o)ren$/],
  [/(ie)n?$/, function (k) { return !inSet(IE_UN, k) && !IE_UN[k]; }],
  [/(ie)r(e|en|er|es|t|st|te|ten|test|tet)?$/, function (k) { return !(/(bier|tier|hier|gier|stier)(e|en|s)?$/.test(k) && !/schier(e|en|s)?$/.test(k)) || /(quartier|portier|papier|revier|turnier|visier|offizier|kavalier|manier|klavier)/.test(k); }],
  [/(ei)(en)?$/, function (k) { return !/erlei$/.test(k); }],
  [/(u)r(en|s)?$/],
  [/(i)k(en|s)?$/, function (k) { return inSet(IK_STRESSED, k); }],
  [/[^s](a)l(e|en|es|s)?$/],
  [/(ä)l(e|en)$/],
  [/[^aeiouäöü](o)ffel(n|s)?$/],
  [/(e)ll(e|en|er|es|s)?$/],
  [/(e)tt(e|en|s)?$/],
  [/(e)ss(e|en|es)?$/],
  [/(e)nt(e|en|es|s|in|innen)?$/],
  [/(a)nt(e|en|es|s|in|innen)?$/],
  [/(e)nz(en)?$/], [/(a)nz(en)?$/],
  [/(i)st(en|in|innen)?$/],
  [/(i)sm(us|en)$/],
  [/(ä)r(e|en|s)?$/],
  [/(ö)s(e|en|er|es)?$/],
  [/(e)e(n|s)?$/],
  [/(i)v(e|en|er|es|s)?$/],
  [/(a)[td](e|en|es|s)?$/, function (k) { return !inSet(AT_UNSTRESSED, k); }],
  [/(o)t(e|en|es|s)?$/],
  [/(i)t(e|en|es|s)?$/],
  [/(o)n(e|en|es|s)?$/, function (k) { return !inSet(ON_UNSTRESSED, k); }],
  [/(e)m(e|en|s)?$/, function (k) { return inSet(EM_STRESSED, k); }],
  [/(e)t(e|en|s)?$/, function (k) { return inSet(ET_STRESSED, k); }],
  [/(e)l(e|en|s)?$/, function (k) { return inSet(EL_STRESSED, k); }],
  [/(e)n(e|en|s)?$/, function (k) { return inSet(EN_STRESSED, k); }],
  [/(e)st(e|en|s)?$/, function (k) { return inSet(ES_STRESSED, k); }],
  [/(e)rt(e|en|s)?$/, function (k) { return inSet(ERT_STRESSED, k); }],
  [/(e)kt(e|en|s)?$/],
  [/(i)n(e|en|nen)?$/, function (k) { return inSet(IN_STRESSED, k); }],
  [/(o)r(e|en|s)?$/, function (k) { return inSet(OR_STRESSED, k); }],
  [/(a)r(e|en|s)?$/, function (k) { return !/bar(e|en|s)?$/.test(k) && !/uar$/.test(k); }]
];

var FINAL_SCHWA = /^e(n|l|m|r|s|t|nd|ns|nds|rn|rt|rs|rst|rnd|lt|ls|lst|lnd|ln|st|nst|ndst|ts)?$/;

function analyzeWord(raw, ctx) {
  ctx = ctx || {};
  var nw = normWord(raw), lower = nw.w;
  if (!lower) return null;
  var key = lower.replace(/[\^|]/g, '');
  if (key === lower) { var ki = kompSplit(key, /^[A-ZÄÖÜ]/.test(raw)); if (ki) { var km = kompMerge(raw, nw, key, ki, ctx); if (km) return km; } }
  if (!LOAN[key]) { var eng = key.match(/^([^aeiouäöüy]*)a(rr|dd|pp|tt|ck|nn|ll|ss|gg|bb|mm|ff)y$/); if (eng) LOAN[key] = eng[1] + 'ä' + eng[2] + 'i'; }
  var w = LOAN[key] || lower, exact = !LOAN[key];
  var w0 = w;
  w = w.replace(/([^aeiouäöü])ient(en|e|s|in|innen)?$/, '$1jent$2');
  if (key !== 'stadion') w = w.replace(/([^aeiouäöü])ion(en|s|är|äre|al|ale|alen)?$/, '$1jon$2');
  w = w.replace(/([^aeiouäöü])eum$/, '$1e|um').replace(/äum$/, 'ä|um');
  if (exact && /[aeiouäöü][^aeiouäöü]+eur(e|en|in|innen|s)?$/.test(w)) w = w.replace(/eur(e|en|in|innen|s)?$/, '^öhr$1');
  w = w.replace(/eau$/, 'oh');
  var ieUn = !!(IE_UN[key] || LAENDER_IEN[key]);
  if (ieUn) w = w.replace(/ie(n)?$/, 'i|e$1');
  if (w !== w0) exact = false;
  var segs = g2p(w);
  var V = [];
  for (var k = 0; k < segs.length; k++) if (segs[k].t === 'v') V.push(k);
  var nN = V.length;
  var res = { raw: raw, key: key, w: w, map: nw.map, exact: exact, nuc: [], coda: [], onset: [], P: -1, S: -1, n: nN };
  if (!nN) return res;

  var sufAt = {}, bounds = [], rest = w.replace(/[\^|]/g, '');
  var restPosOffset = 0;
  var clean2w = []; for (var c2 = 0; c2 < w.length; c2++) if (w[c2] !== '^' && w[c2] !== '|') clean2w.push(c2);
  for (var round = 0; round < 3; round++) {
    var m = matchSuffix(rest, key, { cap: /^[A-ZÄÖÜ]/.test(raw), initial: ctx.initial });
    if (!m && round === 0) {
      var infl = rest.match(/(en|er|es|em|e|n|s)$/);
      if (infl && rest.length - infl[0].length > 2) {
        var m2 = matchSuffix(rest.slice(0, -infl[0].length), key, { cap: /^[A-ZÄÖÜ]/.test(raw), initial: ctx.initial });
        if (m2 && INFL_OK[m2.suf]) { bounds.push(clean2w[rest.length - infl[0].length]); rest = rest.slice(0, -infl[0].length); m = m2; }
      }
    }
    if (!m) break;
    var startW = clean2w[m.start];
    bounds.push(startW);
    for (var j = 0; j < nN; j++) if (segs[V[j]].pos >= startW && sufAt[j] === undefined) sufAt[j] = m.typ;
    rest = rest.slice(0, m.start);
  }
  function boundAfter(pos) { var b = Infinity; bounds.forEach(function (x) { if (x > pos && x < b) b = x; }); return b; }

  var clusters = [];
  for (var j2 = 0; j2 <= nN; j2++) {
    var from = j2 === 0 ? 0 : V[j2 - 1] + 1, to = j2 === nN ? segs.length : V[j2];
    clusters.push(segs.slice(from, to).filter(function (s) { return s.t === 'c'; }));
  }
  var isMono = nN === 1;

  for (var j3 = 0; j3 < nN; j3++) {
    var v = segs[V[j3]];
    if (v.q.length > 1 || v.long !== undefined) continue;
    if (j3 === 0 && SHORT_OPEN[key]) { v.long = false; continue; }
    var cl = clusters[j3 + 1], bnd = boundAfter(v.pos), atEnd = (j3 === nN - 1);
    var cut = cl.filter(function (s) { return s.pos < bnd; });
    if (cut.length < cl.length) { cl = cut; atEnd = true; }
    var long;
    var shortWeg = key === 'weg' && !(raw[0] === 'W' && !ctx.initial);
    if (!cl.length) long = true;
    else if (cl[0].dbl) long = false;
    else if (cl[0].x) long = false;
    else if (cl[0].s === 'S' || cl[0].s === 'N') long = false;
    else if (cl[0].s === 'X') long = !!(LONG_CH[key] || inSet(LONG_CH, key));
    else if (cl.length === 1 || (cl[0].z && cl.length === 2)) {
      if (!atEnd) long = true;
      else if (isMono) long = !(SHORT_MONO[key] || shortWeg);
      else long = !SHORT_FINAL[key];
    } else {
      var syms = cl.map(function (s) { return s.s; }).join('');
      if (LONG_EXC[key] || inSet(LONG_EXC, key)) long = true;
      else if (/^[bdg](t|st|s|d)$/.test(syms) && (atEnd || /^e/.test(w.slice(cl[cl.length - 1].pos + 1)))) long = true;
      else if (/[äöü]/.test(v.src) && syms === 'rt' && atEnd) long = true;
      else if (v.q === 'a' && cl[0].s === 'r') long = true;
      else long = false;
    }
    v.long = long;
  }

  var onset = [], coda = [];
  for (var j4 = 0; j4 < nN; j4++) { onset.push([]); coda.push([]); }
  onset[0] = clusters[0].map(function (s) { return s.s; });
  coda[nN - 1] = clusters[nN].map(function (s) { return s.s; });
  var closedByDbl = [];
  for (var j5 = 0; j5 < nN - 1; j5++) {
    var cs = clusters[j5 + 1].map(function (s) { return s.s; });
    var split = cs.length;
    for (var t = 0; t <= cs.length; t++) { var on = cs.slice(t).join(''); if (on === '' || cs.slice(t).length === 1 || ONSETS[on]) { split = t; break; } }
    coda[j5] = cs.slice(0, split); onset[j5 + 1] = cs.slice(split);
    closedByDbl[j5] = clusters[j5 + 1].some(function (s) { return s.dbl; });
  }

  var pre = -1, pm = key.match(/^(be|ge|er|ver|zer|ent|emp|her)(?=[^aeiouäöüy])/);
  if (!pm && exact && nN >= 3 && key.length >= 7 && /^(ge|be|er|ver|zer|ent)[aiouäöü]/.test(key) && !/^(ge|be)[iu]/.test(key) && !/^(ver|zer|er)[iu](?![rnm])/.test(key)) { pre = 0; pm = key.match(/^(ge|be|er|ver|zer|ent)/); }
  if (pm && nN >= 2 && exact) {
    var remainder = key.slice(pm[1].length);
    var onsetM = remainder.match(/^[^aeiouäöüy]+/);
    var onsetStr = onsetM ? onsetM[0] : '';
    var validOn = /^(sch[lmnrw]?|str|spr|st|sp|[bdfgkpt][lr]|[kg]n|pf[lr]?|zw|qu|tsch|ch|[bcdfghjklmnpqrstvwxzß])$/.test(onsetStr);
    var onlySchwa = new RegExp('^' + onsetStr + 'e(n|l|r|m|s|t|nd|rn|rt|st|ns)?$').test(remainder);
    if (validOn && !onlySchwa) pre = 0;
  }

  var P = -1, Prel = false;
  function nucAtPos(pos) { for (var x = 0; x < nN; x++) if (segs[V[x]].pos === pos) return x; return -1; }
  for (var f = 0; f < nN; f++) if (segs[V[f]].f) { P = f; Prel = true; }
  if (P < 0 && STRESS_LAST[key]) { P = nN - 1; Prel = true; }
  if (P < 0 && WEAK_DICT[key]) { P = 0; Prel = true; }
  if (P < 0 && ieUn) { P = Math.max(0, nN - 3); Prel = true; }
  if (P < 0 && nN >= 2 && kompositumTail(key)) { P = (pre === 0 && nN > 2) ? 1 : 0; }
  if (P < 0 && nN >= 2) {
    for (var ri = 0; ri < RULES.length && P < 0; ri++) {
      var re = RULES[ri][0]; re.lastIndex = 0;
      var mm = re.exec(w.replace(/[\^|]/g, function () { return '§'; }));
      if (!mm) { continue; }
      if (RULES[ri][1] && !RULES[ri][1](key)) continue;
      var vor = re.source.slice(0, re.source.indexOf('(')), vorM = vor ? new RegExp('^' + vor).exec(mm[0]) : null;
      var j6 = nucAtPos(mm.index + (vorM ? vorM[0].length : 0));
      if (j6 >= 0) { P = j6; Prel = true; }
    }
  }
  if (P < 0 && nN >= 3 && /iker(n|s|in|innen)?$/.test(key)) {
    var ip = w.replace(/[\^|]/g, '§').search(/iker(n|s|in|innen)?$/);
    var ji = nucAtPos(ip); if (ji > 0) { P = ji - 1; Prel = true; }
  }
  var lastSuf = sufAt[nN - 1];
  if (P < 0 && nN >= 2 && lastSuf === 'w' && /(ik)$/.test(key)) { P = nN - 2; Prel = true; }
  if (P < 0 && nN >= 2 && lastSuf === 'w' && /(um|us|os|or|as)$/.test(key)) {
    if (nN === 2) P = 0;
    else {
      var pen = nN - 2, pv = segs[V[pen]], nextIsV = clusters[pen + 1].length === 0;
      var heavy = pv.q.length > 1 || pv.src === 'ie' || pv.src.length === 2 || coda[pen].length > 0 || closedByDbl[pen] || (nextIsV && pv.q === 'e') || (w[pv.pos + 1] === 'h');
      if (nextIsV && pv.q === 'i') heavy = false;
      P = heavy ? pen : pen - 1;
    }
    Prel = true;
  }
  if (P < 0 && nN >= 3 && /[ie]o$/.test(key)) { P = nN - 3; Prel = true; }
  var lastV = segs[V[nN - 1]];
  var finalOpenFull = !clusters[nN].length && lastV.q.length === 1 && lastV.src.length === 1 && /[aiouü]/.test(lastV.q) && lastV.src !== 'e';
  if (P < 0 && nN >= 2 && finalOpenFull && !FINAL_STRONG[key]) { P = (ANTEPEN[key] || /ika$/.test(key)) ? Math.max(0, nN - 3) : nN - 2; Prel = true; }
  if (P < 0) { P = (pre === 0 && nN > 1) ? 1 : 0; }

  var nuc = [];
  var absorbR = {};
  for (var j7 = 0; j7 < nN; j7++) {
    var sv = segs[V[j7]];
    var o = { q: sv.q, long: sv.long, w: 2, src: sv.src, pos: sv.pos, suf: sufAt[j7] || '' };
    if (j7 === P) o.w = 3;
    else if (j7 === pre) {
      o.w = 0.3; o.pre = 1;
      if (/^(be|ge)$/.test(pm[1])) { o.q = 'ə'; o.long = false; }
      else if (/^(er|ver|zer|her)$/.test(pm[1])) { o.q = 'ɐ'; o.long = false; absorbR[j7] = 1; }
      else { o.long = false; }
    } else if (j7 < P) {
      o.w = 0.5;
      if (j7 === 0 && P === 1 && pm && /^(be|ge)$/.test(pm[1]) && sv.src === 'e' && onset[0].length === 1) { o.q = 'ə'; o.long = false; o.w = 0.3; o.pre = 1; }
    }
    else {
      var isE = sv.src === 'e';
      var after = w.replace(/[\^|]/g, '').slice(0);
      if (isE && j7 === nN - 1) {
        var restStr = w.slice(sv.pos).replace(/[\^|]/g, '');
        if (FINAL_SCHWA.test(restStr)) {
          if (/^er/.test(restStr)) { o.q = 'ɐ'; absorbR[j7] = 1; } else o.q = 'ə';
          o.w = 0; o.long = false;
        }
      } else if (isE && j7 === nN - 2 && !Prel && /^[A-ZÄÖÜ]/.test(raw) && !ctx.initial && segs[V[nN - 1]].src === 'e' && FINAL_SCHWA.test(w.slice(segs[V[nN - 1]].pos).replace(/[\^|]/g, ''))) {
        o.w = 2;
      } else if (isE && j7 < nN - 1) {
        var onl = onset[j7].length;
        var nextCl = clusters[j7 + 1];
        var dbl = nextCl.length && nextCl[0].dbl;
        var codaStr = coda[j7].join('');
        if (onl <= 1 && !dbl && (codaStr === '' || /^(n|r|l|s|m|ns|rs|ls|nd|nds|rn|rt)$/.test(codaStr))) {
          var nxt = segs[V[j7 + 1]];
          if (/^r/.test(codaStr)) { o.q = 'ɐ'; absorbR[j7] = 1; }
          else if (codaStr === '' && onset[j7 + 1].length === 1 && onset[j7 + 1][0] === 'r' && nxt && nxt.src !== 'e') { o.q = 'ɐ'; absorbR[j7] = 1; }
          else o.q = 'ə';
          o.w = 0; o.long = false;
        } else o.w = Prel ? 0.5 : 2;
      } else if (j7 === nN - 1 && !clusters[nN].length && sv.q.length === 1 && sv.src.length === 1 && !FINAL_STRONG[key]) {
        o.w = 0.5; if (sv.q === 'a') o.q = 'ɐ';
      } else if (j7 < nN - 1) {
        o.w = Prel ? 0.5 : 2;
        var lastSchwa = segs[V[nN - 1]].src === 'e' && FINAL_SCHWA.test(w.slice(segs[V[nN - 1]].pos).replace(/[\^|]/g, ''));
        var nextIsFinalSchwa = (j7 + 1 === nN - 1) && lastSchwa;
        if (!Prel && !coda[j7].length && !closedByDbl[j7] && sv.src.length === 1 && !nextIsFinalSchwa) o.w = 0.5;
      }
    }
    if (j7 !== P) {
      if (j7 === nN - 1 && j7 > 0 && !onset[j7].length && o.w === 2) o.w = 0.5;
      if (sufAt[j7] === 'w') o.w = Math.min(o.w, 0.5);
      if (sufAt[j7] === 'n' && o.w > 0) o.w = 1.5;
      if (WEAK_DICT[key] && WEAK_DICT[key].indexOf(j7) >= 0) o.w = 0.5;
    }
    nuc.push(o);
  }
  var kt = kompositumTail(key);
  if (kt && exact) {
    var kopf = key.slice(0, key.length - kt.length), hm = kopf.match(/e(n|l|r|s|m|rn)?$/), hi = -1;
    for (var q2 = 0; q2 < nN; q2++) if (segs[V[q2]].pos < kopf.length) hi = q2;
    if (hm && hi > 0 && hi !== P && nuc[hi].src === 'e') {
      nuc[hi].q = /^er/.test(hm[0]) ? 'ɐ' : 'ə'; nuc[hi].w = 0; nuc[hi].long = false;
      if (/^er/.test(hm[0])) absorbR[hi] = 1;
    }
  }
  for (var j8 = 0; j8 < nN; j8++) {
    var cd = coda[j8];
    if (absorbR[j8] && cd[0] === 'r') cd.shift();
    else if (absorbR[j8] && !cd.length && onset[j8 + 1] && onset[j8 + 1][0] === 'r' && onset[j8 + 1].length === 1) onset[j8 + 1] = [];
    for (var x = 0; x < cd.length; x++) if (DEVOICE[cd[x]]) cd[x] = DEVOICE[cd[x]];
    if (cd[0] === 'r') cd[0] = 'R';
  }
  var S = -1;
  for (var j9 = nN - 1; j9 >= 0; j9--) if (nuc[j9].w >= 1.5) { S = j9; break; }
  if (S < 0) S = P;
  res.nuc = nuc; res.coda = coda; res.onset = onset; res.P = P; res.S = S; res.Prel = Prel;
  return res;
}

/* ---------- Phrasen (mehrere Wörter) ---------- */
var FUNC = toSet('ich du er sie es wir ihr man mich dich sich mir dir ihm ihn uns euch der die das den dem des ein eine einen einem einer eines und oder aber doch ja nur so mal noch schon auch zu in im an am auf aus bei mit nach von vom zum zur um für ist bin bist sind war hat hab habe');

function tokenize(text) {
  var t = text.replace(/\d/g, function (d) { return ' ' + DIGITS[+d] + ' '; });
  var re = /[A-Za-zÄÖÜäöüßéèêàâá'’^|]+(?:-[A-Za-zÄÖÜäöüßéèêàâá'’]+)*/g, m, out = [];
  while ((m = re.exec(t))) out.push({ raw: m[0], start: m.index });
  return out;
}

var cache = Object.create(null);
function wordCached(raw, ctx) {
  var k = raw + (ctx && ctx.initial ? '#i' : '');
  if (!(k in cache)) cache[k] = analyzeWord(raw, ctx);
  return cache[k];
}

function phrase(text, opts) {
  opts = opts || {};
  var toks = tokenize(text), words = [];
  toks.forEach(function (tk, ti) {
    var parts0 = tk.raw.split('-'), parts = [], off = 0;
    parts0.forEach(function (p, pi) { if (pi > 0 && parts.length && p.length <= 4 && /^[^aeiouäöüyAEIOUÄÖÜY]*[eE][^aeiouäöüyAEIOUÄÖÜY]*$/.test(p) && !FUNC[p.toLowerCase()]) parts[parts.length - 1] += p; else parts.push(p); });
    var joined = parts.length < parts0.length;
    parts.forEach(function (p, pi) {
      var a = wordCached(p, { initial: !!opts.line && ti === 0 && pi === 0 });
      if (a && a.n) words.push({ a: a, start: tk.start + off, raw: p, tok: ti, part: pi, nparts: parts.length });
      off += p.length + (joined ? 0 : 1);
    });
  });
  var nuc = [], after = [], onsetArr = [], owner = [];
  words.forEach(function (wd, wi) {
    var a = wd.a, func = FUNC[a.key] && a.n === 1;
    for (var j = 0; j < a.n; j++) {
      var o = {}; for (var kk in a.nuc[j]) o[kk] = a.nuc[j][kk];
      if (func && o.w === 3 && words.length > 1) o.w = 2;
      o.word = wi; o.j = j;
      nuc.push(o);
      var aft = a.coda[j].slice();
      if (j < a.n - 1) aft = aft.concat(a.onset[j + 1]);
      else if (wi < words.length - 1) aft = aft.concat(words[wi + 1].a.onset[0]);
      after.push(aft);
      onsetArr.push(a.onset[j]);
    }
  });
  return { text: text, words: words, nuc: nuc, after: after, onset: onsetArr, silben: nuc.length };
}

/* ---------- Vergleich ---------- */
var RANK = { R: 5, U: 4, A: 3, I: 2, E: 1, N: 0 };
var ROUND = { 'iü': 1, 'üi': 1, 'eö': 1, 'öe': 1, 'aioy': 1, 'oyai': 1 };
function vsim(x, y, stressed) {
  if (x.q === y.q) {
    if (!stressed || x.q.length > 1 || x.q === 'ə' || x.q === 'ɐ') return 1;
    return (!!x.long === !!y.long) ? 1 : 0.8;
  }
  if (ROUND[x.q + y.q]) return 0.6;
  if (!stressed) {
    var p = x.q + y.q;
    if (p === 'ɐa' || p === 'aɐ') return 0.9;
    if (p === 'əe' || p === 'eə') return 0.7;
    if (p === 'əɐ' || p === 'ɐə') return 0.5;
  }
  return 0;
}
function clusterSimilar(a, b, lastVowel, isLast) {
  if (a.join('') === b.join('')) return true;
  var A = a.filter(function (s) { return s !== 'R'; }), B = b.filter(function (s) { return s !== 'R'; });
  if (A.join('') === B.join('')) return true;
  if (isLast && lastVowel === 'ə') {
    var A2 = A[A.length - 1] === 'n' ? A.slice(0, -1) : A, B2 = B[B.length - 1] === 'n' ? B.slice(0, -1) : B;
    if (A2.join('') === B2.join('')) return true;
  }
  if (isLast) { var Lg = A.length > B.length ? A : B, Kz = A.length > B.length ? B : A, ex = Lg.slice(Kz.length).join(''); if (Kz.length && Lg.slice(0, Kz.length).join('') === Kz.join('') && /^(t|s|ts|st)$/.test(ex)) return true; }
  if (A.length !== B.length) return false;
  for (var i = 0; i < A.length; i++) if (CLASS[A[i]] !== CLASS[B[i]]) return false;
  return true;
}
function endCheck(A, B) {
  var la = A.nuc.length - 1, lb = B.nuc.length - 1, fa = A.nuc[la], fb = B.nuc[lb];
  var sameV = vsim(fa, fb, false) >= 0.9;
  var sameC = A.after[la].join('') === B.after[lb].join('');
  if (sameV && sameC && (fa.w < 1.5 || fb.w < 1.5)) return { kat: 'E' };
  return { kat: 'N' };
}
function compareFrom(A, ka, B, kb) {
  var va = A.nuc.slice(ka), vb = B.nuc.slice(kb);
  if (va.length !== vb.length) return endCheck(A, B);
  var s0 = vsim(va[0], vb[0], true);
  if (s0 === 0) return endCheck(A, B);
  var minRest = 1;
  for (var i = 1; i < va.length; i++) minRest = Math.min(minRest, vsim(va[i], vb[i], false));
  if (minRest < 0.6) return { kat: s0 >= 0.8 ? 'A' : 'N' };
  var ca = A.after.slice(ka), cb = B.after.slice(kb);
  var exact = ca.map(function (x) { return x.join(''); }).join('|') === cb.map(function (x) { return x.join(''); }).join('|');
  var sim = exact;
  if (!sim) { sim = true; for (var c = 0; c < ca.length; c++) if (!clusterSimilar(ca[c], cb[c], va[c].q, c === ca.length - 1)) { sim = false; break; } }
  var vExact = s0 === 1 && minRest >= 0.99;
  if (vExact && exact) return { kat: A.onset[ka].join('') === B.onset[kb].join('') ? 'I' : 'R' };
  if (vExact && sim) return { kat: 'U' };
  if (exact && s0 >= 0.6) return { kat: 'U' };
  return { kat: s0 >= 0.8 ? 'A' : 'N' };
}
function candidates(ph) {
  var S = -1, P = -1, n = ph.nuc.length;
  for (var k = n - 1; k >= 0; k--) if (ph.nuc[k].w >= 1.5) { S = k; break; }
  for (var k2 = n - 1; k2 >= 0; k2--) if (ph.nuc[k2].w >= 3) { P = k2; break; }
  if (S < 0) S = P >= 0 ? P : n - 1;
  var out = [S]; if (P >= 0 && P !== S) out.push(P);
  return out;
}
function msim(x, y) {
  var rx = x.q === 'ə' || x.q === 'ɐ', ry = y.q === 'ə' || y.q === 'ɐ';
  if (rx && ry) return x.q === y.q ? 1 : 0;
  if (rx !== ry) return ((x.q === 'ɐ' && y.q === 'a') || (x.q === 'a' && y.q === 'ɐ')) ? 0.9 : 0;
  return vsim(x, y, false);
}
function dpMulti(A, B) {
  var memo = Object.create(null);
  function f(i, j, k) {
    if (i < 0 || j < 0) return { c: 0, i0: -1, j0: -1 };
    var key = i + ',' + j + ',' + k;
    if (memo[key]) return memo[key];
    var best = { c: 0, i0: -1, j0: -1 }, s = msim(A[i], B[j]);
    if (s >= 0.6) { var r = f(i - 1, j - 1, k); best = { c: r.c + 1, i0: r.i0 >= 0 ? r.i0 : i, j0: r.j0 >= 0 ? r.j0 : j }; }
    if (k < 2) {
      var wa = A[i].w < 1, wb = B[j].w < 1, alt;
      if (wa && wb) { alt = f(i - 1, j - 1, k + 1); if (alt.c > best.c) best = alt; }
      if (wa) { alt = f(i - 1, j, k + 1); if (alt.c > best.c) best = alt; }
      if (wb) { alt = f(i, j - 1, k + 1); if (alt.c > best.c) best = alt; }
    }
    memo[key] = best; return best;
  }
  return f(A.length - 1, B.length - 1, 0);
}
function wordSig(a) {
  return a.nuc.map(function (v, i) { return v.q + (v.long ? ':' : '') + a.onset[i].join('') + '.' + a.coda[i].join(''); }).join('|');
}
function endsWithWord(long, short) {
  if (short.length < 3 || FUNC[short] || long.length <= short.length + 1 || long.slice(-short.length) !== short) return false;
  return /[aeiouäöüy]/.test(long.slice(0, -short.length));
}
function dropLastWord(ph) {
  var last = ph.words.length - 1, lastTok = ph.words[last].tok;
  var keep = ph.words.filter(function (w) { return w.tok !== lastTok; });
  if (!keep.length) return null;
  var nuc = [], after = [], onset = [];
  for (var i = 0; i < ph.nuc.length; i++) {
    if (ph.words[ph.nuc[i].word].tok === lastTok) continue;
    nuc.push(ph.nuc[i]); after.push(ph.after[i]); onset.push(ph.onset[i]);
  }
  if (!nuc.length) return null;
  after[after.length - 1] = ph.words[nuc[nuc.length - 1].word].a.coda[nuc[nuc.length - 1].j].slice();
  return { words: keep, nuc: nuc, after: after, onset: onset };
}
function comparePh(A, B) {
  if (!A.nuc.length || !B.nuc.length) return { kat: 'N', multi: 0 };
  var best = null;
  candidates(A).forEach(function (ka) {
    candidates(B).forEach(function (kb) {
      var r = compareFrom(A, ka, B, kb);
      r.ka = ka; r.kb = kb;
      if (!best || RANK[r.kat] > RANK[best.kat]) best = r;
    });
  });
  var la = A.words[A.words.length - 1], lb = B.words[B.words.length - 1];
  if (best.kat === 'I') {
    var same = la && lb && wordSig(la.a) === wordSig(lb.a);
    var contained = la && lb && (endsWithWord(la.a.key, lb.a.key) || endsWithWord(lb.a.key, la.a.key));
    if (!same && !contained) {
      var na = A.nuc[best.ka], nb = B.nuc[best.kb];
      best.kat = (na && nb && na.suf && nb.suf) ? 'E' : 'R';
    }
  }
  if (best.kat === 'I' && la && lb && la.a.key === lb.a.key) {
    var A2 = dropLastWord(A), B2 = dropLastWord(B);
    if (A2 && B2) {
      var r2 = comparePh(A2, B2);
      if (RANK[r2.kat] >= 3) { best = { kat: r2.kat, ka: r2.ka, kb: r2.kb, identEnde: true }; }
    }
  }
  var m = (RANK[best.kat] >= 2) ? dpMulti(A.nuc, B.nuc) : { c: 0, i0: -1, j0: -1 };
  best.multi = m.c; best.ma = m.i0; best.mb = m.j0;
  var sa = A.nuc[best.ka], sb = B.nuc[best.kb];
  best.nebenton = !!((sa && sa.w === 1.5) || (sb && sb.w === 1.5));
  return best;
}
function vergleich(a, b) {
  var A = phrase(a), B = phrase(b);
  var r = comparePh(A, B);
  r.teilA = teil(A, r.ka); r.teilB = teil(B, r.kb);
  return r;
}

/* ---------- Anzeige ---------- */
var VDISP = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', 'ö': 'ö', 'ü': 'ü', ai: 'ei', au: 'au', oy: 'eu', 'ə': 'e', 'ɐ': 'a' };
var CDISP = { S: 'sch', X: 'ch', N: 'ng', R: 'r', j: 'j', v: 'w', z: 's' };
function teil(ph, k) {
  if (k === undefined || k < 0 || !ph.nuc[k]) return '';
  var s = '';
  for (var i = k; i < ph.nuc.length; i++) {
    var v = ph.nuc[i];
    var vd = VDISP[v.q] || v.q;
    if (v.q.length === 1 && v.long && /[aeiouöü]/.test(v.q) && v.w >= 1.5) vd = vd + vd;
    s += vd + ph.after[i].map(function (c) { return CDISP[c] || c; }).join('');
  }
  return '-' + s;
}
function skelett(text) {
  var ph = phrase(text);
  return ph.nuc.map(function (v) { var d = VDISP[v.q] || v.q; return (v.w === 0 ? '(' + d + ')' : d); }).join('-');
}
function silben(text) { return phrase(text).silben; }

/* ---------- Songtext-Analyse ---------- */
var CLICHE_PAIRS = [['herz', 'schmerz'], ['liebe', 'triebe'], ['sonne', 'wonne'], ['feuer', 'abenteuer'], ['glück', 'zurück'], ['himmel', 'getümmel'], ['träume', 'bäume'], ['nacht', 'gemacht'], ['zeit', 'ewigkeit'], ['dich', 'mich'], ['leben', 'geben'], ['sehnsucht', 'flucht'], ['tränen', 'sehnen'], ['herzen', 'schmerzen'], ['allein', 'sein'], ['ewig', 'selig']];
var CLICHE_PHRASES = ['für immer und ewig', 'tief in meinem herzen', 'hand in hand', 'bis ans ende der welt', 'schmetterlinge im bauch', 'wolke sieben', 'licht am ende des tunnels', 'durch höhen und tiefen', 'seite an seite', 'mitten ins herz', 'tränen in den augen', 'die zeit bleibt stehen', 'die welt steht still', 'nie mehr allein', 'mein ein und alles', 'hier und jetzt', 'ich lass dich nie mehr los', 'gemeinsam sind wir stark', 'mit dem kopf durch die wand', 'wie ein phönix aus der asche', 'die nacht ist noch jung', 'zwei herzen', 'ein herz und eine seele', 'im hier und jetzt', 'auf ewig', 'du bist mein licht', 'wie ein stern'];

function median(arr) { var s = arr.slice().sort(function (a, b) { return a - b; }); var n = s.length; if (!n) return 0; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
function lastWordKey(ph) { var w = ph.words[ph.words.length - 1]; return w ? w.a.key : ''; }

function analyse(text, opts) {
  opts = opts || {};
  var ziel = opts.ziel || { quote: 0.75, multi: 1.5, toleranz: 0.35, assonanz: true };
  var fenster = opts.fenster || 4;
  var rows = text.replace(/\r/g, '').split('\n');
  var out = [], strophe = 0, abschnitt = '', meta = {};
  rows.forEach(function (raw, idx) {
    var t = raw.trim();
    if (!t) { strophe++; out.push({ nr: idx, raw: raw, typ: 'leer' }); return; }
    var mk = t.match(/^\[(.+)\]$/);
    if (mk) { strophe++; abschnitt = mk[1]; out.push({ nr: idx, raw: raw, typ: 'kopf', name: mk[1] }); return; }
    var mm = t.match(/^(TITEL|TITLE|STYLE|EXCLUDE)\s*:\s*(.*)$/i);
    if (mm) { meta[mm[1].toUpperCase()] = mm[2]; out.push({ nr: idx, raw: raw, typ: 'meta' }); return; }
    var main = t.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    if (!main) { out.push({ nr: idx, raw: raw, typ: 'neben' }); return; }
    var ph = phrase(main, { line: true });
    out.push({ nr: idx, raw: raw, typ: 'zeile', text: main, abschnitt: abschnitt, strophe: strophe, ph: ph, silben: ph.silben, partner: [], fam: -1 });
  });
  var L = out.filter(function (o) { return o.typ === 'zeile' && o.ph.nuc.length; });
  var edges = [];
  for (var i = 0; i < L.length; i++) {
    for (var j = i + 1; j < L.length && j <= i + fenster; j++) {
      if (L[j].strophe !== L[i].strophe) break;
      var r = comparePh(L[i].ph, L[j].ph);
      if (RANK[r.kat] >= 2 && !(r.kat === 'A' && r.multi < 2)) {
        var e = { a: i, b: j, kat: r.kat, multi: r.multi, ma: r.ma, mb: r.mb, ident: r.kat === 'I', nebenton: r.nebenton, identEnde: !!r.identEnde };
        edges.push(e); L[i].partner.push(e); L[j].partner.push(e);
      }
    }
  }
  var par = L.map(function (_, k) { return k; });
  function find(x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }
  edges.forEach(function (e) { if (!e.ident) par[find(e.a)] = find(e.b); });
  var famId = {}, famCount = 0, famSize = {};
  L.forEach(function (l, k) {
    var real = l.partner.filter(function (e) { return !e.ident; });
    if (!real.length) return;
    var root = find(k);
    if (famId[root] === undefined) famId[root] = famCount++;
    l.fam = famId[root]; famSize[l.fam] = (famSize[l.fam] || 0) + 1;
  });
  L.forEach(function (l, k) {
    var best = null;
    l.partner.forEach(function (e) { if (e.ident) return; if (!best || e.multi > best.multi || (e.multi === best.multi && RANK[e.kat] > RANK[best.kat])) best = e; });
    l.best = best;
    if (best) {
      var mine = best.a === k ? best.ma : best.mb;
      l.multi = best.multi; l.kat = best.kat;
      l.markStart = markStart(l, mine);
    }
  });
  var strophen = {};
  L.forEach(function (l) { (strophen[l.strophe] = strophen[l.strophe] || []).push(l); });
  var issues = [], rhymable = 0, rhymed = 0, multiSum = 0, qualSum = 0, flowBad = 0;
  var qualW = { R: 1, U: 0.9, A: ziel.assonanz ? 0.85 : 0.6 };
  Object.keys(strophen).forEach(function (sk) {
    var ls = strophen[sk];
    var med = median(ls.map(function (l) { return l.silben; }));
    ls.forEach(function (l) {
      if (ls.length >= 2) {
        rhymable++;
        if (l.fam >= 0) { rhymed++; multiSum += l.multi || 1; qualSum += qualW[l.kat] || 0.6; }
        else {
          var onlyIdent = l.partner.length && l.partner.every(function (e) { return e.ident; });
          issues.push({ typ: onlyIdent ? 'ident' : 'waise', nr: l.nr, text: l.text });
        }
      }
      var dev = Math.abs(l.silben - med);
      if (ls.length >= 3 && dev >= 3 && dev > ziel.toleranz * med) { flowBad++; issues.push({ typ: 'silben', nr: l.nr, text: l.text, ist: l.silben, soll: Math.round(med) }); l.silbenFehler = l.silben - Math.round(med); }
    });
  });
  var lowText = ' ' + L.map(function (l) { return normLine(l.text); }).join(' / ') + ' ';
  CLICHE_PHRASES.forEach(function (p) { if (lowText.indexOf(p) >= 0) issues.push({ typ: 'klischee', text: p }); });
  edges.forEach(function (e) {
    var a = lastWordKey(L[e.a].ph), b = lastWordKey(L[e.b].ph);
    CLICHE_PAIRS.forEach(function (cp) {
      if ((a === cp[0] && b === cp[1]) || (a === cp[1] && b === cp[0])) issues.push({ typ: 'klischee', nr: L[e.b].nr, text: cp[0] + ' / ' + cp[1] });
    });
  });
  (opts.tabu || []).forEach(function (tb) {
    var n = normLine(tb); if (!n) return;
    var multiWord = n.indexOf(' ') > 0 || n.length >= 7 || (opts.namen || []).indexOf(tb) >= 0;
    L.forEach(function (l) {
      var low = ' ' + normLine(l.text) + ' ';
      if ((multiWord && low.indexOf(' ' + n + ' ') >= 0) || low.trim() === n) issues.push({ typ: 'tabu', nr: l.nr, text: tb });
    });
  });
  Object.keys(strophen).forEach(function (sk) {
    var ls = strophen[sk]; if (/chorus|refrain|hook/i.test(ls[0].abschnitt || '')) return;
    var cnt = {};
    ls.forEach(function (l) { var k = lastWordKey(l.ph); cnt[k] = (cnt[k] || 0) + 1; });
    Object.keys(cnt).forEach(function (k) { if (cnt[k] >= 3 && !FUNC[k]) issues.push({ typ: 'wiederholung', text: k, anzahl: cnt[k] }); });
  });
  var quote = rhymable ? rhymed / rhymable : 1;
  var multiAvg = rhymed ? multiSum / rhymed : 0;
  var qual = rhymed ? qualSum / rhymed : 0;
  var flow = L.length ? 1 - flowBad / L.length : 1;
  var nKlischee = issues.filter(function (x) { return x.typ === 'klischee' || x.typ === 'wiederholung'; }).length;
  var nTabu = issues.filter(function (x) { return x.typ === 'tabu'; }).length;
  var sR = Math.min(1, quote / ziel.quote), sM = Math.min(1, multiAvg / ziel.multi), sK = Math.max(0, 1 - 0.15 * nKlischee - 0.3 * nTabu);
  var nWaise = issues.filter(function (x) { return x.typ === 'waise' || x.typ === 'ident'; }).length;
  var score = Math.max(0, Math.round(100 * (0.35 * sR + 0.2 * sM + 0.2 * flow + 0.15 * sK + 0.1 * qual)) - Math.min(10, 2 * nWaise));
  return {
    zeilen: out, reimzeilen: L, kanten: edges, familien: famCount, meta: meta, issues: issues,
    werte: { quote: quote, multi: multiAvg, qualitaet: qual, fluss: flow, frische: sK, score: score, zeilenzahl: L.length }
  };
}
function normLine(s) { return s.toLowerCase().replace(/[^a-zäöüß ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
function markStart(l, nucIndex) {
  if (nucIndex === undefined || nucIndex < 0) return -1;
  var v = l.ph.nuc[nucIndex]; if (!v) return -1;
  var wd = l.ph.words[v.word];
  if (!wd.a.exact) return wd.start;
  var p = wd.a.map[v.pos];
  if (p === undefined) return wd.start;
  return wd.start + p;
}

/* ---------- Reimsuche ---------- */
function finde(wort, lexikon, opts) {
  opts = opts || {};
  var A = phrase(wort), out = [], seen = {};
  var key = normLine(wort);
  lexikon.forEach(function (e, idx) {
    var k = normLine(e); if (!k || seen[k] || k === key) return; seen[k] = 1;
    var B = phrase(e); if (!B.nuc.length) return;
    var r = comparePh(A, B);
    if (RANK[r.kat] >= 3) out.push({ wort: e, kat: r.kat, multi: r.multi, idx: idx, nebenton: r.nebenton });
  });
  out = out.filter(function (x) { return x.kat !== 'A' || x.multi >= 2; });
  out.sort(function (a, b) { return (RANK[b.kat] - RANK[a.kat]) || ((a.nebenton ? 1 : 0) - (b.nebenton ? 1 : 0)) || (b.multi - a.multi) || (a.idx - b.idx); });
  return opts.max ? out.slice(0, opts.max) : out;
}

return {
  VERSION: VERSION, wort: analyzeWord, phrase: phrase, vergleich: vergleich, vergleichPh: comparePh,
  loan: function (k) { return LOAN[k] || ''; },
  setKomposita: function (set) { KOMP_SET = set || null; for (var c in cache) delete cache[c]; },
  addLoan: function (m) { for (var k in m) if (m.hasOwnProperty(k) && !LOAN_FEST[k]) LOAN[k] = m[k]; for (var c in cache) delete cache[c]; },
  silben: silben, skelett: skelett, analyse: analyse, finde: finde, RANK: RANK, vdisp: function (q) { return VDISP[q] || q; }, kclass: function (c) { return CLASS[c] || c; },
  _intern: { g2p: g2p, normWord: normWord, teil: teil }
};
}));

/* Aussprache englischer und anderer Fremdwörter, dazu Silben im Satz (Füllwörter werden schwächer betont) */
(function (root) {
var R = root.Reim;
R.addLoan({"beat":"biet","beats":"biets","beef":"bief","bitch":"bitsch","bitches":"bitsches","swag":"swäg","track":"träck","tracks":"träcks","rap":"räp","rapper":"räpper","hook":"huck","hater":"hehter","haters":"hehters","gangster":"gängster","cash":"käsch","homie":"hohmi","homies":"hohmis","bro":"broh","bros":"brohs","drip":"dripp","shit":"schitt","fuck":"fack","fucking":"facking","bling":"bling","chick":"tschick","chicks":"tschicks","hood":"hudd","club":"klabb","drink":"drink","drinks":"drinks","shot":"schott","shots":"schotts","highway":"haiweh","lifestyle":"laifstail","business":"bisniss","deal":"diel","deals":"diels","dealer":"dieler","player":"plehjer","game":"gehm","hustle":"hassel","hustler":"hassler","struggle":"straggel","squad":"skwodd","feature":"fietscher","punchline":"pantschlain","sneaker":"snieker","sneakers":"sniekers","jeans":"dschiens","hoodie":"hudi","cap":"käpp","chain":"tschehn","ice":"ais","dope":"dohp","bounce":"bauns","smoke":"smohk","weed":"wied","joint":"dscheunt","blunt":"blannt","lean":"lien","money":"manni","bae":"beh","baby":"behbi","love":"laff","life":"laif","nightlife":"naitlaif","afterhour":"afterauer","rave":"rehf","lit":"litt","fame":"fehm","flex":"fläcks","gun":"gann","guns":"ganns","killer":"killer","boss":"boss","bosses":"bosses","king":"king","queen":"kwien","champion":"tschempien","loser":"luser","looser":"luser","nerd":"nörd","nerds":"nörds","freak":"friek","freaks":"frieks","sex":"sex","porno":"porno","pornostar":"pornostar","hardcore":"hardkor","fuckboy":"fackbeu","cringe":"krindsch","vibe":"waib","vibes":"waibs","mood":"muhd","handy":"händi","party":"parti","partys":"partis","show":"schoh","star":"star","stars":"stars","style":"stail","crew":"kruh","flow":"floh","team":"tiem","cool":"kuhl","chill":"tschill","outfit":"autfitt","body":"boddi","gym":"dschimm","workout":"wörkaut","selfie":"selfi","story":"stori","followers":"folloers","like":"laike","likes":"laiks","online":"onlain","offline":"offlain","bitcoin":"bittkeun","benz":"bents","lambo":"lambo","ferrari":"ferrari","porsche":"porsche","gucci":"gutschi","prada":"prada","louis":"lui","rolex":"rolex","nike":"naiki","adidas":"adidas","supreme":"supriem","versace":"wersatsche","dealen":"dielen","gedealt":"gedielt","chatten":"tschätten","gechattet":"getschättet","crashen":"kräschen","gecrasht":"gekräscht","campen":"kämpen","zappen":"zäppen","leasen":"liesen","downloaden":"daunlohden","mail":"mehl","mails":"mehls","mailen":"mehlen","gemailt":"gemehlt","speed":"spied","liken":"laiken","gelikt":"gelaikt","googeln":"guhgeln","gegoogelt":"geguhgelt","couch":"kautsch","down":"daun","surfen":"sörfen","gesurft":"gesörft","surft":"sörft","coole":"kuhle","cooler":"kuhler","coolen":"kuhlen","cooles":"kuhles","gestylt":"ge^stailt","stylen":"stailen","tequila":"tekiela","chille":"tschille","chillst":"tschillst","chillt":"tschillt","chillte":"tschillte","chillten":"tschillten","gechillt":"getschillt","skate":"skehte","skatest":"skehtest","skatet":"skehtet","skatete":"skehtete","skateten":"skehteten","geskatet":"geskehtet","surfe":"sörfe","surfst":"sörfst","surfte":"sörfte","surften":"sörften","surf":"sörf","abchecke":"abtschäcke","abcheckst":"abtschäckst","abcheckt":"abtschäckt","abcheckte":"abtschäckte","abcheckten":"abtschäckten","abgecheckt":"abgetschäckt","abcheck":"abtschäck","checke":"tschäcke","checkst":"tschäckst","checkt":"tschäckt","checkte":"tschäckte","checkten":"tschäckten","gecheckt":"getschäckt","check":"tschäck","maile":"mehle","mailst":"mehlst","mailt":"mehlt","mailte":"mehlte","mailten":"mehlten","auschecke":"austschäcke","auscheckst":"austschäckst","auscheckt":"austschäckt","auscheckte":"austschäckte","auscheckten":"austschäckten","ausgecheckt":"ausgetschäckt","auscheck":"austschäck","einchecke":"eintschäcke","eincheckst":"eintschäckst","eincheckt":"eintschäckt","eincheckte":"eintschäckte","eincheckten":"eintschäckten","eingecheckt":"eingetschäckt","eincheck":"eintschäck","mitrappe":"miträppe","mitrappst":"miträppst","mitrappt":"miträppt","mitrappte":"miträppte","mitrappten":"miträppten","mitgerappt":"mitgeräppt","mitrapp":"miträpp","abchille":"abtschille","abchillst":"abtschillst","abchillt":"abtschillt","abchillte":"abtschillte","abchillten":"abtschillten","abgechillt":"abgetschillt","abchill":"abtschill","deale":"diele","dealst":"dielst","dealt":"dielt","dealte":"dielte","dealten":"dielten","chatte":"tschätte","chattest":"tschättest","chattet":"tschättet","chattete":"tschättete","chatteten":"tschätteten","crashe":"kräsche","crashst":"kräschst","crasht":"kräscht","crashte":"kräschte","crashten":"kräschten","crash":"kräsch","campe":"kämpe","campst":"kämpst","campt":"kämpt","campte":"kämpte","campten":"kämpten","gecampt":"gekämpt","camp":"kämp","zappe":"zäppe","zappst":"zäppst","zappt":"zäppt","zappte":"zäppte","zappten":"zäppten","gezappt":"gezäppt","zapp":"zäpp","lease":"liese","least":"liest","leaste":"lieste","leasten":"liesten","geleast":"geliest","leas":"lies","flexe":"fläckse","flext":"fläckst","flexte":"fläckste","flexten":"fläcksten","geflext":"gefläckst","rappe":"räppe","rappst":"räppst","rappt":"räppt","rappte":"räppte","rappten":"räppten","gerappt":"geräppt","rapp":"räpp","likst":"laikst","likt":"laikt","likte":"laikte","likten":"laikten","lik":"laik"});
var FUNKTION = {};
('und is nix nich ne nen mal halt eben ganz grad oft bald gleich immer ohne unter wieder schon doch noch auch ja nein so wo da hier dort mit für auf aus bei nach vor zu an in im am um ab bis durch wie als ob wenn weil dass ich du er sie es wir ihr man mich dich sich mir dir uns euch mein dein sein kein keine ein eine einer einen der die das den dem des ist bin bist sind seid war hab hat kann muss will soll darf mag nur sehr voll echt nie jetzt')
  .split(' ').forEach(function (w) { FUNKTION[w] = true; });
var REDUZIERT = { 'ə': 1, 'ɐ': 1 };
function klasse(n) { return REDUZIERT[n.q] ? 'S' : n.w >= 2.5 ? 'H' : n.w >= 1.5 ? 'N' : 'U'; }

var wcache = {};
function silben(text) {
  var k = String(text || '').replace(/\s+/g, ' ').trim();
  var einzeln = k.indexOf(' ') < 0;
  if (einzeln && wcache[k]) return wcache[k];
  var out = [];
  try {
    var ph = R.phrase(k);
    ph.nuc.forEach(function (n, i) {
      var wd = ph.words && ph.words[n.word], fw = !!(wd && wd.a && wd.a.n === 1 && FUNKTION[wd.a.key]);
      out.push({ q: n.q, d: R.vdisp ? R.vdisp(n.q) : n.q, w: n.w, lang: !!n.long, k: klasse(n), fw: fw, nach: (ph.after[i] || []).slice() });
    });
  } catch (e) { out = []; }
  if (einzeln) wcache[k] = out;
  return out;
}
root.Baukasten = { silben: silben };
})(typeof self !== 'undefined' ? self : this);
