// Live photos: an endless supply from Wikimedia Commons, looked for while the rounds go on. After each glimpse the
// page turns the way the eyes are leaning into a few words (fog, mist, reflection; or lightning, surf, eruption) and
// asks Commons for a handful of photos that match, at random, from its Featured and Quality pictures (about half a
// million, all checked by people there for quality and licence). They are the only photos the page shows: the
// opening four are found the same way, by the words for four kinds of feeling, so each run follows its own way
// through far more photos than the page could carry.
// Nothing about the eyes is sent: only the words, as anyone searching Commons would.
// Live photos have no hand tags, so what they feel like is worked out in creature-page.js from their words (title
// and categories, read here) and their pixels.
window.LivePhotos = (() => {
  const API = 'https://commons.wikimedia.org/w/api.php';
  const UA = 'Drawn/1.0 (https://acjeff.github.io/drawn/)';
  const SETS = 'incategory:Featured_pictures_on_Wikimedia_Commons|Quality_images filemime:image/jpeg';

  // The words to look for, for each way the eyes can lean: the six moods, and both ends of close-up or vast, night,
  // moving and living. Four of a list are asked for at once ("fog OR mist OR …"), and Commons picks at random from
  // all the photos with any of them, so a word with far more photos than the rest would crowd them out, and a
  // word with other meanings (still, current, detail) would bring the wrong photos: such words are left out.
  const LEANS = {
    Cm: ['fog', 'mist', 'misty', 'calm', 'tranquil', 'reflection', 'serene', 'haze'],
    Ch: ['lightning', 'thunderstorm', 'storm', 'surf', 'eruption', 'rapids', 'tornado', 'avalanche', 'blizzard'],
    Gl: ['aurora', 'glow', 'sunset', 'fireworks', 'neon', 'afterglow', 'sunbeams', 'campfire', 'bonfire', 'moonrise'],
    Fl: ['river', 'dunes', 'waves', 'ripples', 'meander', 'waterfall', 'cascade', 'swirl', 'stream'],
    Cl: ['flock', 'swarm', 'colony', 'pebbles', 'blossoms', 'lichen', 'wildflowers', 'shoal', 'starlings', 'fungi'],
    Ge: ['symmetry', 'staircase', 'spiral', 'dome', 'geometric', 'honeycomb', 'crystal', 'basalt', 'colonnade', 'bridge', 'facade', 'spiral staircase'],
    ZmHi: ['aerial', 'panorama', 'panoramic', 'vista', 'overview', 'skyline'],
    ZmLo: ['macro', 'close-up', 'closeup', 'texture', 'dewdrops'],
    NtHi: ['night', 'nocturnal', 'stars', 'astrophotography', 'moonlight', 'twilight'],
    NtLo: ['summer', 'sunny', 'beach', 'sunshine', 'blue sky'],
    MoHi: ['flight', 'flying', 'waterfall', 'splash', 'surf', 'eruption', 'galloping', 'takeoff'],
    MoLo: ['calm', 'reflection', 'resting', 'sleeping', 'frozen', 'tranquil'],
    LvHi: ['bird', 'insect', 'butterfly', 'mammal', 'animal', 'fish', 'dragonfly', 'lizard', 'frog'],
    LvLo: ['rock', 'geology', 'glacier', 'desert', 'crystal', 'basalt', 'cliffs']
  };

  // What the words of a photo (its title and its categories) say about it. Each entry: the words, then the six
  // moods (calm, charged, glowing, flowing, clustered, geometric) or null, then close-up/vast, night, moving,
  // living (null where the word says nothing about it).
  const _ = null;
  const LEX = [
    ['fog|foggy|mist|misty|haze|hazy|nebel', [1, 0, .2, .6, 0, 0], [_, _, .2, _]],
    ['calm|serene|tranquil|stillness|quiet', [1, 0, .1, .3, 0, .1], [_, _, .1, _]],
    ['reflections?|mirrored', [.9, 0, .3, .3, 0, .4], [_, _, .1, _]],
    ['snow|snowy|winter|frost|frosty', [.9, 0, .1, .2, .2, .2], [_, _, .2, _]],
    ['dawn|morning|sunrise', [.8, .1, .7, .2, 0, .1], [_, .4, _, _]],
    ['sunset|dusk|twilight|golden hour|blue hour|afterglow', [.6, .2, .9, .3, .1, .1], [_, .6, _, _]],
    ['night|nocturnal|nighttime|at night|by night', [.6, .2, .6, .1, .2, .2], [_, .95, _, _]],
    ['stars|starry|milky way|astrophotography|star trails?|nebula|galaxy|astronomy', [.7, .1, .7, .3, .7, .1], [1, 1, _, 0]],
    ['aurora|aurora borealis|northern lights', [.6, .3, .8, 1, .1, 0], [.9, 1, .6, 0]],
    ['moon|moonlight|moonrise', [1, 0, .7, .2, 0, .2], [_, .9, _, 0]],
    ['lightning|thunderstorm|thunder|tornado|supercell', [0, 1, .6, .3, .1, .2], [.9, .6, 1, 0]],
    ['storm|stormy|blizzard|avalanche', [.1, .9, .2, .5, .1, .1], [_, _, .8, _]],
    ['eruption|volcano|volcanic|lava|magma', [0, 1, .9, .5, .1, .1], [.8, _, .8, 0]],
    ['fire|flames?|fireworks|bonfire|campfire', [.1, .9, 1, .5, .4, .1], [_, .8, .9, 0]],
    ['lanterns?|candles?|candlelight|neon|illuminated|illumination|lights|glow|glowing|bioluminescen\\w*', [.4, .3, 1, .1, .5, .4], [_, .8, _, _]],
    ['sunbeams?|sun rays|crepuscular rays|god rays|rays of light', [.7, .2, .9, .4, .1, .4], [.7, .2, _, _]],
    ['surf|breaking waves?|waves|rapids|splash|splashing', [.1, .8, .1, 1, .1, 0], [_, _, .9, _]],
    ['ripples?|swirls?|eddy|eddies|whirlpool', [.6, .3, .1, 1, .2, .3], [.3, _, .6, _]],
    ['waterfalls?|cascades?|falls', [.3, .6, .1, 1, .1, .1], [.6, _, .9, _]],
    ['rivers?|streams?|creek|brook|meander', [.6, .2, .1, .9, .1, 0], [.7, _, .6, _]],
    ['dunes?|sand', [.8, .1, .3, .7, 0, .2], [.7, _, .2, .05]],
    ['clouds?|cloudscape|cumulus|sky', [.7, .2, .3, .6, .3, 0], [.9, _, .4, 0]],
    ['ocean|sea|seascape|beach|coast|coastline|bay|lake', [.7, .2, .1, .7, .1, .1], [.8, _, _, _]],
    ['flocks?|swarms?|colony|colonies|herds?|shoals?|school of|starlings|murmuration', [.3, .5, .1, .3, 1, .1], [.6, _, .7, 1]],
    ['blossoms?|flowers?|flowering|wildflowers|meadow|tulips|bloom', [.7, .1, .3, .2, .8, .1], [.2, _, .1, .6]],
    ['pebbles|stones|lichens?|moss|leaves|autumn|foliage|mushrooms?|fungi|fungus', [.7, .1, .1, .1, .8, .2], [.2, _, .1, .4]],
    ['architecture|buildings?|facade|cathedral|church|basilica|mosque|temple|palace|castle|interior|dome|vault|staircase|stairs|stairway|bridge|tower|skyscraper|library|hall', [.6, .2, .3, 0, .2, 1], [_, _, .05, .05]],
    ['symmetry|symmetrical|geometric|geometry|pattern|patterns|spiral|honeycomb|crystals?|columns?|colonnade|grid|tiles?|mosaic', [.5, .2, .2, .1, .4, 1], [.3, _, .1, _]],
    ['basalt|rock formations?|cliffs?|canyon|gorge|arch', [.6, .2, .4, .2, .1, .7], [.8, _, .1, .05]],
    ['rocks?|geology|geological|minerals?|stratification|strata', [.7, .2, .2, .2, .3, .6], [.4, _, .05, .05]],
    ['ice|icy|glaciers?|icebergs?|frozen', [.8, .1, .2, .2, .1, .6], [.6, _, .1, .05]],
    ['mountains?|peaks?|alps|alpine|summit|ridge|massif', [.6, .3, .1, .1, .2, .5], [.85, _, .2, .1]],
    ['valley|landscapes?|vista|panorama|panoramic|aerial|overview|from above|skyline|cityscape|view from|views from', _, [.9, _, _, _]],
    ['desert', [.8, .1, .3, .4, 0, .3], [.85, _, .2, .05]],
    ['forests?|woods|woodland|trees', [.8, .1, .1, .2, .5, .2], [.6, _, .2, .5]],
    ['macro|close-up|closeup|close up|detail|details|texture', _, [.05, _, _, _]],
    ['dew|dewdrops?|droplets?|raindrops?', [.8, 0, .4, .2, .6, .3], [.02, _, .1, _]],
    ['birds?|aves|in flight|flying', [.4, .5, .2, .3, .2, .2], [.35, _, .6, .95]],
    ['insects?|butterfl\\w*|dragonfl\\w*|damselfl\\w*|bees?|beetles?|moths?|lepidoptera|odonata|hymenoptera|spiders?|caterpillar', [.4, .4, .2, .3, .4, .6], [.1, _, .3, .95]],
    ['jellyfish|corals?|reef|underwater|fish|fishes', [.6, .2, .6, .8, .5, .2], [.3, _, .5, .9]],
    ['mammals?|fox|foxes|deer|wolf|wolves|bears?|tiger|lion|leopard|horses?|elephants?|whales?|seals?|squirrels?|monkeys?|cats?|dogs?', [.4, .6, .2, .2, .1, .2], [.35, _, .5, .95]],
    ['reptiles?|lizards?|snakes?|frogs?|amphibians?|turtles?|tortoise|crocodiles?', [.5, .4, .1, .2, .1, .5], [.2, _, .2, .95]],
    ['animals?|wildlife|fauna', _, [.35, _, .5, .95]],
    ['city|town|street|streets|village|harbour|harbor|port|market', [.3, .6, .5, .1, .6, .8], [.6, _, .4, .2]],
    ['locomotive|train|railway|ship|boat|sailing|aircraft|airplane|machine|engine|car|cars|vehicle', [.3, .6, .1, .2, .3, .9], [.5, _, .6, .05]],
    ['galloping|running|leaping|jumping|takeoff|take-off|landing|racing|flight', [.1, .9, .1, .6, .1, .1], [_, _, 1, _]],
    ['resting|sleeping|perched|still life', [.9, 0, .1, .1, .1, .3], [_, _, .1, _]],
    ['sunny|daylight|noon|midday|sunshine|summer|blue sky', _, [_, .05, _, _]]
  ].map(([w, m, t]) => [new RegExp('\\b(' + w + ')\\b', 'i'), m, t]);
  // words that say it is made by people, or the sky, for which kind of thing it is (KIND in creature-page.js)
  const MADE = /\b(architecture|buildings?|facade|cathedral|church|basilica|mosque|temple|palace|castle|interior|staircase|stairs|bridge|tower|skyscraper|library|locomotive|train|railway|ship|boat|aircraft|airplane|machine|engine|lanterns?|candles?|neon|city|town|street)\b/i;
  const SKY = /\b(sky|clouds?|cloudscape|sunset|sunrise|aurora|stars|milky way|astrophotography|nebula|galaxy|moon|lightning|rainbow|twilight|dusk)\b/i;

  // Photos the page does not show: of people (who did not ask to be in it), of other people's art (paintings,
  // statues, murals, posters), of hurt or dead things, and of things that are not photographs of a scene (maps,
  // diagrams, documents, scans).
  const AVOID = new RegExp('\\b(' + [
    'people', 'persons?', 'humans?', 'portraits?', 'women', 'woman', 'men', 'man', 'girls?', 'boys?', 'child(ren)?', 'kids?', 'babies', 'baby',
    'crowds?', 'actors?', 'actress\\w*', 'musicians?', 'singers?', 'politicians?', 'athletes?', 'players?', 'models?', 'dancers?', 'nudes?',
    'nudity', 'naked', 'selfie', 'weddings?', 'protests?', 'demonstration', 'soldiers?', 'military', 'army', 'war', 'weapons?', 'guns?',
    'dead', 'death', 'corpses?', 'carcass\\w*', 'roadkill', 'hunting', 'hunted', 'slaughter\\w*', 'meat', 'blood', 'injur\\w*', 'wounds?',
    'surgery', 'medical', 'anatomy', 'skulls?', 'skeletons?', 'graves?', 'cemetery', 'cemeteries', 'funeral',
    'maps?', 'diagrams?', 'charts?', 'logos?', 'flags?', 'coats? of arms', 'emblems?', 'heraldry', 'documents?', 'manuscripts?',
    'inscriptions?', 'posters?', 'graffiti', 'street art', 'murals?', 'frescos?', 'frescoes', 'paintings?', 'painted', 'drawings?',
    'illustrations?', 'engravings?', 'sculptures?', 'statues?', 'artworks?', 'stamps?', 'coins?', 'banknotes?', 'museums?', 'museo', 'musée', 'museu', 'exhibit\\w*',
    'memorials?', 'monumento', 'denkmal', 'equestrian',
    'screenshots?', 'scans?', 'scanned', 'microscop\\w*', 'x-rays?', 'food', 'dishes', 'cuisine', 'tattoos?', 'costumes?', 'masks?',
    'aircraft', 'airplanes?', 'aeroplanes?', 'jets?', 'helicopters?', 'airshows?', 'air shows?', 'air force', 'navy', 'warships?',
    'missiles?', 'rockets?', 'lockheed', 'boeing', 'airbus',
    'hikers?', 'tourists?', 'visitors?', 'climbers?', 'skiers?', 'swimmers?', 'surfers?', 'bathers?', 'fishermen', 'farmers?', 'workers?',
    'couples?', 'family', 'families', 'pedestrians?', 'cyclists?', 'riders?', 'kayakers?', 'canoeists?', 'spectators?', 'audience',
    'performers?', 'festivals?', 'concerts?', 'parades?', 'carnival', 'markets?', 'sports?'
  ].join('|') + ')\\b', 'i');
  const LICENCE = /^(CC BY(-SA)? \d(\.\d)?|CC0|Public domain)\b/i;

  // what the words say: the moods and the four facts, each with how sure the words are (more words, surer)
  function wordTags(text) {
    const ms = [0, 0, 0, 0, 0, 0], tn = [0, 0, 0, 0], ts = [0, 0, 0, 0];
    let mn = 0;
    const hits = [];
    for (const [re, m, t] of LEX) {
      if (!re.test(text)) continue;
      hits.push(re.exec(text)[1].toLowerCase());
      if (m) { m.forEach((v, i) => { ms[i] += v; }); mn++; }
      if (t) t.forEach((v, i) => { if (v !== null) { ts[i] += v; tn[i]++; } });
    }
    return {
      moods: mn ? ms.map(v => v / mn) : null, moodConf: Math.min(0.8, mn / (mn + 1.2)),
      meta: ts.map((v, i) => tn[i] ? v / tn[i] : null), metaConf: tn.map(n => Math.min(0.85, n / (n + 0.8))),
      made: MADE.test(text), sky: SKY.test(text), hits
    };
  }

  const strip = html => { try { return (new DOMParser().parseFromString(html || '', 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (err) { return ''; } };
  const cut = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…';
  const nameOf = title => title.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ').slice(0, 90);
  let calmUntil = 0;   // after Commons says "too many requests", leave it alone for a while
  async function call(params, ms = 7000) {
    if (Date.now() < calmUntil) return null;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
    try {
      const u = API + '?' + new URLSearchParams(Object.assign({action: 'query', format: 'json', formatversion: '2', origin: '*'}, params));
      const r = await fetch(u, {headers: {'Api-User-Agent': UA}, signal: ctl.signal});
      if (r.status === 429 || r.status >= 500) { calmUntil = Date.now() + 60000; return null; }
      const j = await r.json();
      if (j.error) { if (/ratelimit|maxlag/i.test(j.error.code || '')) calmUntil = Date.now() + 60000; return null; }
      return j;
    } catch (err) { return null; } finally { clearTimeout(timer); }
  }
  // A photo's categories say what is in it, but also how it was taken ("Taken with … Macro lens", "Exposure time
  // 1/80 sec"), who took it and its licence: only the ones about what is in it are read.
  const TECH = /^(taken with|shot with|created with|photographs (by|with|taken)|self-published|iso speed|exposure time|f-number|focal length|lens focal|information field|images (by|from|with)|files (by|from|with)|media |pages |uploaded|supported by|changes of|valued images|cc-|pd-|license|gfdl|cultural heritage monuments .* ids|quality images by|featured pictures by|pictures by|.*\bcamera\b|.*\blens\b)/i;
  const cats = s => s.split('|').map(c => c.slice(c.lastIndexOf('/') + 1).trim()).filter(c => c && !TECH.test(c)).join(' | ');
  const card = (pg, ii, md) => {
    const v = k => (md[k] && md[k].value) || '';
    return {pageid: pg.pageid, title: pg.title, name: nameOf(pg.title), page: ii.descriptionurl || 'https://commons.wikimedia.org/?curid=' + pg.pageid,
      by: cut(strip(v('Artist')), 90) || 'unknown', license: strip(v('LicenseShortName')), cats: cats(v('Categories'))};
  };

  // A random handful of photos with any of these words, that the page can show: photographs (JPEG), wide enough
  // for a quarter of the screen and big enough to fill it, under a licence that only asks for credit, and not one
  // of the kinds it leaves out. skip: titles it already has.
  async function search(words, skip, why = {}) {   // (why: counts of what was left out and why, for testing)
    const no = k => { why[k] = (why[k] || 0) + 1; };
    const j = await call({generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsrsort: 'random',
      // (the sets first: "a OR b" only works after them; two words kept together in quotes)
      gsrsearch: SETS + ' ' + words.map(w => / /.test(w) ? '"' + w + '"' : w).join(' OR '),
      prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '330',
      iiextmetadatafilter: 'Artist|LicenseShortName|Categories|Restrictions', _: String(Math.random()).slice(2, 10)});
    if (!j || !j.query || !j.query.pages) { no(j ? 'none found' : 'no answer'); return []; }
    const out = [];
    for (const pg of j.query.pages) {
      const ii = pg.imageinfo && pg.imageinfo[0];
      if (!ii || !ii.thumburl || (skip && skip.has(pg.title))) { no('have it'); continue; }
      const md = ii.extmetadata || {}, c = card(pg, ii, md), text = c.name + ' | ' + c.cats;
      const ratio = ii.width / ii.height;
      // (wide or nearly square: a quarter of a screen crops a tall photo to a strip of its middle; and at least the
      // 1280 px the full-size copy is asked for)
      if (ii.width < 1300 || ratio < 0.9 || ratio > 2.6) { no('size or shape'); continue; }
      if (!LICENCE.test(c.license) || /personality|trademark/i.test((md.Restrictions && md.Restrictions.value) || '')) { no('licence'); continue; }
      if (AVOID.test(text)) { no('subject: ' + AVOID.exec(text)[1].toLowerCase()); continue; }
      // (Commons matches the words anywhere in a photo's description, where "glow" can be a rose's colour and
      // "lightning" an aeroplane: the title or categories have to say it too)
      if (!words.some(w => new RegExp('\\b' + w.replace(/(es|s|ing)$/, '').replace(/-/g, '[- ]?'), 'i').test(text))) { no('words only in description'); continue; }
      const thumb = ii.thumburl, src = /\/330px-/.test(thumb) ? thumb.replace('/330px-', '/1280px-') : null;
      if (!src) { no('no thumbnail'); continue; }
      out.push(Object.assign(c, {thumb, src, text, word: wordTags(text)}));
    }
    return out;
  }
  // the credits for photos named in a result's link (by their Commons page number)
  async function credits(ids) {
    const out = new Map();
    for (let i = 0; i < ids.length; i += 40) {
      const j = await call({pageids: ids.slice(i, i + 40).join('|'), prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1280',
        iiextmetadatafilter: 'Artist|LicenseShortName'});
      if (!j || !j.query) continue;
      for (const pg of j.query.pages || []) { const ii = pg.imageinfo && pg.imageinfo[0]; if (ii) out.set(pg.pageid, Object.assign(card(pg, ii, ii.extmetadata || {}), {src: ii.thumburl})); }
    }
    return out;
  }
  return {LEANS, search, credits, wordTags};
})();
