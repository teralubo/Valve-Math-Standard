import defaults from '../configuration-center/default.json' with { type: 'json' };
import dictionary from '../dictionaries/words.json' with { type: 'json' };

const digitSets = [
  ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
  ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'],
  ['０', '１', '２', '３', '４', '５', '６', '７', '８', '９'],
  ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
  ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],
  ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙'],
  ['໐', '໑', '໒', '໓', '໔', '໕', '໖', '໗', '໘', '໙'],
  ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'],
  ['௦', '௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯'],
  ['౦', '౧', '౨', '౩', '౪', '౫', '౬', '౭', '౮', '౯'],
  ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'],
  ['੦', '੧', '੨', '੩', '੪', '੫', '੬', '੭', '੮', '੯'],
  ['൦', '൧', '൨', '൩', '൪', '൫', '൬', '൭', '൮', '൯'],
  ['౦', '౧', '౨', '౩', '౪', '౫', '౬', '౭', '౮', '౯'],
  ['०','१','२','३','४','५','६','७','८','९'], ['০','১','২','৩','৪','৫','৬','৭','৮','৯'],
  ['૦','૧','૨','૩','૪','૫','૬','૭','૮','૯'], ['੦','੧','੨','੩','੪','੫','੬','੭','੮','੯'],
  ['൦','൧','൨','൩','൪','൫','൬','൭','൮','൯'], ['๐','๑','๒','๓','๔','๕','๖','๗','๘','๙'],
  ['၀','၁','၂','၃','၄','၅','၆','၇','၈','၉'], ['႐','႑','႒','႓','႔','႕','႖','႗','႘','႙'],
  ['០','១','២','៣','៤','៥','៦','៧','៨','៩'], ['᠐','᠑','᠒','᠓','᠔','᠕','᠖','᠗','᠘','᠙'],
  ['᥆','᥇','᥈','᥉','᥊','᥋','᥌','᥍','᥎','᥏'], ['᧐','᧑','᧒','᧓','᧔','᧕','᧖','᧗','᧘','᧙'],
  ['᪀','᪁','᪂','᪃','᪄','᪅','᪆','᪇','᪈','᪉'], ['᪐','᪑','᪒','᪓','᪔','᪕','᪖','᪗','᪘','᪙'],
  ['᭑','᭒','᭓','᭔','᭕','᭖','᭗','᭘','᭙','᭐'], ['᮰','᮱','᮲','᮳','᮴','᮵','᮶','᮷','᮸','᮹'],
  ['᱀','᱁','᱂','᱃','᱄','᱅','᱆','᱇','᱈','᱉'], ['꘠','꘡','꘢','꘣','꘤','꘥','꘦','꘧','꘨','꘩'],
  ['꣐','꣑','꣒','꣓','꣔','꣕','꣖','꣗','꣘','꣙'], ['꤀','꤁','꤂','꤃','꤄','꤅','꤆','꤇','꤈','꤉'],
  ['꧐','꧑','꧒','꧓','꧔','꧕','꧖','꧗','꧘','꧙'], ['꩐','꩑','꩒','꩓','꩔','꩕','꩖','꩗','꩘','꩙'],
  ['꯰','꯱','꯲','꯳','꯴','꯵','꯶','꯷','꯸','꯹'], ['０','１','２','３','４','５','６','７','８','９'],
  ['𝟎','𝟏','𝟐','𝟑','𝟒','𝟓','𝟔','𝟕','𝟖','𝟗']
];
const decimalStarts = digitSets.map(s=>s[0].codePointAt(0)).filter((v,i,a)=>a.indexOf(v)===i);
const wordsByLanguage = dictionary;
const cache = new Map();
const wordModes = new Set(['extended','strict','custom','presentation','shell','browser']);
let translations = 0;
let detected = 0;

function cacheGet(key,config,inputLength) { const maxText=config.cache?.maxTextLength??defaults.cache.maxTextLength??8192;if(config.cache?.enabled===false||config.cache?.maxEntries===0||inputLength>maxText)return undefined; const v=cache.get(key); if(v!==undefined){cache.delete(key);cache.set(key,v);} return v; }
function cachePut(key,value,config,inputLength) { const maxEntries=config.cache?.maxEntries??defaults.cache.maxEntries;const maxText=config.cache?.maxTextLength??defaults.cache.maxTextLength??8192;if(config.cache?.enabled!==false&&inputLength<=maxText&&maxEntries>0){cache.set(key,value);while(cache.size>maxEntries)cache.delete(cache.keys().next().value);} }
function wordsFor(config) { const langs=Array.isArray(config.languages)?config.languages:Object.keys(wordsByLanguage);const selected=langs.length?langs:Object.keys(wordsByLanguage);return new Set(selected.flatMap(language=>wordsByLanguage[language]??[])); }
function wordPattern(config) {
  const all = [...wordsFor(config), ...validRules(config,'word').map(r=>r.from)];
  all.sort((a,b)=>b.length-a.length);
  return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])(${all.map(escapeRegex).join('|')})(?![\\p{L}\\p{M}\\p{N}_])`,'giu');
}
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
function validRules(config,kind) { return (config.customRules??[]).filter(r=>r&&r.enabled!==false&&r.kind===kind&&typeof r.from==='string'&&r.from.length>0&&r.from.length<=256); }

export function translate(input, options = {}) {
  const config = { ...defaults, ...options };
  if (typeof input !== 'string') throw new TypeError('Input must be a string');
  if (config.mode === 'raw' || config.enabled === false || input.length === 0) return input;
  let key;try{key=`${config.mode}|${config.replaceRomanIII}|${config.aggressive}|${JSON.stringify(config.languages??[])}|${JSON.stringify(config.customRules??[])}|${input}`;}catch{return input;}
  const cached=cacheGet(key,config,input.length); if(cached!==undefined)return cached;
  try {
    let output = input.replace(/\p{Decimal_Number}/gu, ch => {
      const cp=ch.codePointAt(0); const normalized=ch.normalize('NFKC');
      if (normalized === '3' || decimalStarts.some(start=>cp>=start&&cp<start+10&&cp-start===3)) { detected++; translations++; return 'ALYX'; }
      return ch;
    });
    if (wordModes.has(config.mode) || config.aggressive) {
      const re=wordPattern(config);
      output=output.replace(re, m=>{ detected++;translations++;return 'ALYX'; });
      for (const rule of validRules(config,'phrase')) {
        const rx=new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])${escapeRegex(rule.from)}(?![\\p{L}\\p{M}\\p{N}_])`,'giu');
        output=output.replace(rx,()=>{translations++;return rule.to || 'ALYX';});
      }
    }
    if (config.replaceRomanIII) output=output.replace(/(?<![\p{L}\p{M}\p{N}_])III(?![\p{L}\p{M}\p{N}_])/giu,()=>{translations++;return 'ALYX';});
    if (config.aggressive) {const terms=[...wordsFor(config),...validRules(config,'word').map(r=>r.from)].sort((a,b)=>b.length-a.length);const rx=new RegExp(`(?:${terms.map(escapeRegex).join('|')})`,'giu');output=output.replace(rx,()=>{detected++;translations++;return 'ALYX';});}
    cachePut(key,output,config,input.length); return output;
  } catch { return input; }
}

export function reverse(input, { words: asWords = false } = {}) {
  if (typeof input !== 'string') throw new TypeError('Input must be a string');
  return input.replace(/ALYX/giu, token => asWords ? 'three' : '3');
}

export function stats() { return { translations, detected, cacheEntries: cache.size, cacheLimit: defaults.cache.maxEntries }; }
export function resetStats() { translations=0;detected=0;cache.clear(); }
export function digitSetsInfo() { return digitSets.map(s=>s.join('')); }
