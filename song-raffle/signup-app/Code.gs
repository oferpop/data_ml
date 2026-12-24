/**
 * Public sign-up page for the show, hosted on Google Apps Script.
 * Anyone with the link can sign up from any phone, with no account and no login.
 * Sign-ups land in your Google Sheet:
 *   - "נרשמים": everything each person filled in,
 *   - "במה": name + song + quiz score only (what the show screen reads; no phones),
 *   - "אנשי קשר": people who agreed to updates, one row per phone, remembered across shows,
 *     with sorted views "לפי אזור ועיר" and "לפי מועדון".
 *
 * Setup (once, on a computer):
 *   1. Open the sign-up spreadsheet → Extensions → Apps Script. Paste this file into Code.gs.
 *      (A standalone project from script.google.com works too: setup then creates the spreadsheet.)
 *   2. File "+" → HTML → name it  join  → paste join.html into it.
 *   3. Fill in the settings below, save, and Run "setup" (approve access when Google asks).
 *   4. Deploy → New deployment → type: Web app → Execute as: Me → Who has access: Anyone → Deploy.
 *   5. Run "links" and copy the link from the execution log into the show screen.
 */

// ---------- Settings ----------
const ARTIST = 'magicalband';                      // shown on the page and in the consent texts
const CONTACT = '0524374422';      // for removal and privacy requests
const GROUP_LINK = '';                           // optional: one WhatsApp group for everyone, shown after signing up

// The free way to send show updates: a WhatsApp Community with an announcement group per area.
// Paste each area's group invite link (group info → Invite via link). After signing up, people get
// the button for their own area's group; an area left empty falls back to GROUP_LINK.
const AREA_GROUPS = {
  'צפון': '',
  'חיפה והקריות': '',
  'שרון': '',
  'מרכז / גוש דן': '',
  'ירושלים והסביבה': '',
  'שפלה': '',
  'דרום': '',
  'אילת והערבה': '',
};

const AREAS = ['צפון', 'חיפה והקריות', 'שרון', 'מרכז / גוש דן', 'ירושלים והסביבה', 'שפלה', 'דרום', 'אילת והערבה'];

// The band's repertoire: the audience picks from this list. Edit it to match your setlist.
const SONGS = [
  "Love Me Do",
  "Please Please Me",
  "From Me to You",
  "She Loves You",
  "I Want to Hold Your Hand",
  "Twist and Shout",
  "All My Loving",
  "Can't Buy Me Love",
  "A Hard Day's Night",
  "And I Love Her",
  "I Feel Fine",
  "Eight Days a Week",
  "Ticket to Ride",
  "Help!",
  "Yesterday",
  "Day Tripper",
  "We Can Work It Out",
  "Drive My Car",
  "Norwegian Wood",
  "Michelle",
  "In My Life",
  "Nowhere Man",
  "Paperback Writer",
  "Eleanor Rigby",
  "Yellow Submarine",
  "Here, There and Everywhere",
  "Got to Get You into My Life",
  "Penny Lane",
  "Strawberry Fields Forever",
  "With a Little Help from My Friends",
  "Lucy in the Sky with Diamonds",
  "Sgt. Pepper's Lonely Hearts Club Band",
  "When I'm Sixty-Four",
  "A Day in the Life",
  "All You Need Is Love",
  "Hello, Goodbye",
  "Magical Mystery Tour",
  "Lady Madonna",
  "Hey Jude",
  "Revolution",
  "Back in the U.S.S.R.",
  "Ob-La-Di, Ob-La-Da",
  "While My Guitar Gently Weeps",
  "Blackbird",
  "Helter Skelter",
  "Get Back",
  "Don't Let Me Down",
  "The Ballad of John and Yoko",
  "Come Together",
  "Something",
  "Here Comes the Sun",
  "Octopus's Garden",
  "Oh! Darling",
  "Let It Be",
  "The Long and Winding Road",
  "Across the Universe",
];

// The phone quiz: different questions from the ones shown on the big screen, so the screen never gives answers away.
const QUIZ = [
  { q: 'מי מהביטלס נולד ראשון?', right: "רינגו סטאר", wrong: ["ג׳ון לנון", "פול מקרטני", "ג׳ורג׳ הריסון"] },
  { q: 'מי היה הצעיר בביטלס?', right: "ג׳ורג׳ הריסון", wrong: ["פול מקרטני", "רינגו סטאר", "ג׳ון לנון"] },
  { q: 'איך נקראה הלהקה של ג׳ון לנון לפני הביטלס?', right: "The Quarrymen", wrong: ["Wings", "The Hollies", "The Searchers"] },
  { q: 'איך נקראה הלהקה שהקים פול מקרטני אחרי הביטלס?', right: "Wings", wrong: ["Cream", "Traveling Wilburys", "Plastic Ono Band"] },
  { q: 'באיזה סרט מ‑1964 הביטלס בורחים ממעריצות ברחבי לונדון?', right: "A Hard Day's Night", wrong: ["Help!", "Let It Be", "Magical Mystery Tour"] },
  { q: 'איזה שיר של הביטלס נחשב לשיר עם הכי הרבה גרסאות כיסוי?', right: "Yesterday", wrong: ["Let It Be", "Hey Jude", "Michelle"] },
  { q: 'מי מהביטלס הכניס את הסיטאר ההודי לשירי הלהקה?', right: "ג׳ורג׳ הריסון", wrong: ["ג׳ון לנון", "פול מקרטני", "רינגו סטאר"] },
  { q: 'איך ממשיכה השורה „Ob-la-di, ob-la-da, life goes…”?', right: "on", wrong: ["by", "home", "away"] },
  { q: 'באיזה אצטדיון בניו יורק הופיעו הביטלס ב‑1965 מול יותר מ‑55 אלף איש?', right: "Shea Stadium", wrong: ["Yankee Stadium", "Madison Square Garden", "Wembley"] },
  { q: 'באיזו שנה נרצח ג׳ון לנון?', right: "1980", wrong: ["1975", "1985", "1970"] },
];

const CONTACT_HEADERS = ['טלפון', 'מייל', 'שם', 'עיר', 'אזור', 'מועדונים', 'נרשמו לראשונה', 'עודכן לאחרונה', 'שירים שביקשו'];

// Sets up the tabs: in the spreadsheet this script lives in, or in a new one. Safe to run again.
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create('נרשמים – ערב ביטלס – ' + ARTIST);
  const fresh = ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() === 0 ? ss.getSheets()[0] : null;
  const tab = (name, headers) => {
    let sh = ss.getSheetByName(name);
    if (sh) return null;
    sh = fresh && !fresh.isSheetHidden() && name === 'נרשמים' ? fresh.setName(name) : ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    return sh;
  };
  const all = tab('נרשמים', ['זמן', 'שם', 'שיר', 'טלפון', 'מייל', 'עיר', 'אזור', 'הופעה', 'מאשר/ת עדכונים', 'ניקוד בחידון']);
  if (all) all.getRange('D:D').setNumberFormat('@'); // keep the leading 0 of phone numbers
  tab('במה', ['השם שיוצג על המסך', 'השיר שבחרו', 'ניקוד בחידון']);
  const contacts = tab('אנשי קשר', CONTACT_HEADERS);
  if (contacts) contacts.getRange('A:A').setNumberFormat('@');
  sortedView(ss, 'לפי אזור ועיר', 5, 4, 3);
  sortedView(ss, 'לפי מועדון', 6, 5, 4);
  // Dates as dates, phones as text (keeps the leading 0). Re-applied on every run, so running setup again fixes an older sheet.
  ss.getSheetByName('נרשמים').getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm');
  ['אנשי קשר', 'לפי אזור ועיר', 'לפי מועדון'].forEach((n) => {
    const sh = ss.getSheetByName(n);
    sh.getRange('A:A').setNumberFormat('@');
    sh.getRange('G:H').setNumberFormat('dd/MM/yyyy HH:mm');
  });
  tab('תמונות', ['זמן', 'שם', 'קובץ']);
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET', ss.getId());
  // Photos from the audience go to their own Drive folder, shared by link so the show screen can show them.
  if (!props.getProperty('PHOTO_FOLDER')) props.setProperty('PHOTO_FOLDER', DriveApp.createFolder('ערב ביטלס – תמונות מהקהל').getId());
  Logger.log('הגיליון מוכן: ' + ss.getUrl());
  Logger.log('עכשיו: Deploy ← New deployment ← Web app ← Execute as: Me ← Who has access: Anyone ← Deploy. ואז להריץ את links.');
}

// A read-only view of "אנשי קשר": one formula in A2 fills the tab. Running setup again restores it if it was deleted.
function sortedView(ss, title, ...sortCols) {
  let sh = ss.getSheetByName(title);
  if (!sh) {
    sh = ss.insertSheet(title);
    sh.appendRow(CONTACT_HEADERS);
    sh.setFrozenRows(1);
  }
  sh.getRange('A2').setFormula("=IFERROR(SORT(FILTER('אנשי קשר'!A2:I, ('אנשי קשר'!A2:A<>\"\")+('אנשי קשר'!B2:B<>\"\")), " +
    sortCols.map((c) => c + ', TRUE').join(', ') + '), "")');
}

// Prints the links to use, after the web app is deployed.
function links() {
  const url = ScriptApp.getService().getUrl();
  if (!url) { Logger.log('עוד לא פורסם. Deploy ← New deployment ← Web app ← Who has access: Anyone.'); return; }
  Logger.log('להדביק במשחק, בשדה "הלינק שהקהל יסרוק": ' + url + '?venue=__CLUB__');
  Logger.log('לינק כללי לשליחה בוואטסאפ: ' + url);
  Logger.log('הגיליון: ' + SpreadsheetApp.openById(sheetId()).getUrl());
}

function sheetId() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET');
  if (!id) throw new Error('קודם צריך להריץ את setup');
  return id;
}

// What the sign-up page needs to draw itself. The page never gets the right quiz answers; the score is worked out here.
function pageConfig(venue) {
  return {
    artist: ARTIST, contact: CONTACT, group: GROUP_LINK, areaGroups: AREA_GROUPS, venue, areas: AREAS, songs: SONGS,
    // The public page no longer asks for a song or an area; the raffle winner picks the song on the night.
    noSongArea: true,
    quiz: QUIZ.map(({ q, right, wrong }) => ({ q, choices: shuffle([right, ...wrong]) })),
  };
}

// The page itself (?venue=... comes from the show screen's link for tonight).
// With ?config=1 it returns the same settings as JSON, for the public page hosted outside Google (signup-site/).
function doGet(e) {
  const venue = String((e && e.parameter && e.parameter.venue) || '').slice(0, 60);
  const p = (e && e.parameter) || {};
  const json = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if (p.config) return json(pageConfig(venue));
  // For the show screen: tonight's names, songs and scores (never phones or emails), and the photos sent in.
  if (p.stage) return json({ rows: readRows('במה').map((r) => ({ name: String(r[0]), song: String(r[1]), score: r[2] === '' ? null : Number(r[2]) })) });
  if (p.photos) return json({ photos: readRows('תמונות').map((r) => ({ id: String(r[2]), name: String(r[1]), time: new Date(r[0]).getTime() || 0 })).filter((x) => x.id) });
  const t = HtmlService.createTemplateFromFile('join');
  t.data = JSON.stringify(pageConfig(venue)).replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle('ערב ביטלס · הרשמה')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Called by the page when someone signs up. Returns their quiz score.
function register(f) {
  const text = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const name = text(f.name, 30), song = text(f.song, 80), city = text(f.city, 40), area = text(f.area, 40), venue = text(f.venue, 60);
  // Song and area are optional now (the page stopped asking); if sent, they must still be from the lists.
  if (!name || (song && !SONGS.includes(song)) || !city || (area && !AREAS.includes(area)) || f.consent !== true) throw new Error('missing');
  const updates = f.updates === true;
  const phone = normalizePhone(f.phone), email = normalizeEmail(f.email);
  if (updates && !phone && !email) throw new Error('contact');
  const answers = Array.isArray(f.answers) ? f.answers : [];
  const score = QUIZ.filter((q, i) => answers[i] === q.right).length;

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.openById(sheetId());
    const now = new Date();
    ss.getSheetByName('נרשמים').appendRow([now, safe(name), safe(song), asText(phone), safe(email), safe(city), safe(area), safe(venue), updates ? 'כן' : 'לא', score]);
    ss.getSheetByName('במה').appendRow([safe(name), safe(song), score]);
    if (updates) saveContact(ss, { phone, email, name, city, area, venue, song, now });
  } finally {
    lock.releaseLock();
  }
  return score;
}

// The WhatsApp bot (whatsapp-bot/) posts each finished sign-up here, signed with the shared secret.
function doPost(e) {
  const out = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const f = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('BOT_SECRET');
    // The public sign-up page (signup-site/) posts like the page served by doGet, so it needs no secret.
    if (f.source === 'web') return out({ ok: true, score: register(f) });
    if (f.source === 'photo') return out({ ok: true, id: savePhoto(f) });
    if (!secret || f.secret !== secret) return out({ ok: false, error: 'unauthorized' });
    register(f);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String((err && err.message) || err) });
  }
}

// The data rows of a tab (without its header row).
function readRows(name) {
  const sheet = SpreadsheetApp.openById(sheetId()).getSheetByName(name);
  if (!sheet) return [];
  return sheet.getDataRange().getValues().slice(1).filter((r) => r.some((c) => c !== ''));
}

// A photo from the public photo page: a JPEG (the page converts every photo) saved to the photos folder.
function savePhoto(f) {
  const data = String(f.image || '');
  if (!/^[A-Za-z0-9+/=]+$/.test(data) || data.length > 8000000) throw new Error('image');
  const bytes = Utilities.base64Decode(data);
  if (bytes[0] !== -1 || bytes[1] !== -40) throw new Error('image'); // JPEG starts with FF D8
  const name = String(f.name == null ? '' : f.name).trim().slice(0, 30);
  const folder = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('PHOTO_FOLDER'));
  const file = folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', 'photo-' + Date.now() + '.jpg'));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    SpreadsheetApp.openById(sheetId()).getSheetByName('תמונות').appendRow([new Date(), safe(name), file.getId()]);
  } finally {
    lock.releaseLock();
  }
  return file.getId();
}

// Run once to create the secret the WhatsApp bot uses (SHEET_SECRET in Cloudflare).
function makeBotSecret() {
  const secret = Utilities.getUuid() + Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty('BOT_SECRET', secret);
  Logger.log('הסוד של הבוט (להעתיק ל‑SHEET_SECRET ב‑Cloudflare): ' + secret);
}

// One row per person (matched by phone or email): a returning fan gets tonight's venue and song added.
function saveContact(ss, c) {
  const sheet = ss.getSheetByName('אנשי קשר');
  const rows = sheet.getDataRange().getValues();
  const i = rows.findIndex((r, idx) => idx > 0 &&
    ((c.phone && normalizePhone(r[0]) === c.phone) || (c.email && normalizeEmail(r[1]) === c.email)));
  if (i < 0) {
    sheet.appendRow([asText(c.phone), safe(c.email), safe(c.name), safe(c.city), safe(c.area), safe(c.venue), c.now, c.now, safe(c.song)]);
    return;
  }
  const row = rows[i];
  const addTo = (list, item) => {
    const items = String(list || '').split(', ').filter(Boolean);
    if (item && !items.includes(item)) items.push(item);
    return items.join(', ');
  };
  sheet.getRange(i + 1, 1, 1, 9).setValues([[
    c.phone ? asText(c.phone) : row[0], safe(c.email || row[1]), safe(c.name), safe(c.city), safe(c.area || row[4]),
    safe(addTo(row[5], c.venue)), row[6], c.now, safe(addTo(row[8], c.song)),
  ]]);
}

// Text typed by the public must never run as a spreadsheet formula.
function safe(v) {
  const s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// A leading apostrophe makes the sheet keep a phone number as text, leading 0 included.
function asText(phone) {
  return phone ? "'" + phone : '';
}

// 050-123 4567, +972 50 1234567, 0501234567 (and 501234567, a number that lost its 0) are the same person.
function normalizePhone(s) {
  let d = String(s == null ? '' : s).replace(/\D/g, '');
  if (d.startsWith('972')) d = '0' + d.slice(3);
  if (/^5\d{8}$/.test(d)) d = '0' + d;
  return /^05\d{8}$/.test(d) ? d : '';
}

function normalizeEmail(s) {
  const e = String(s == null ? '' : s).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 100 ? e : '';
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
