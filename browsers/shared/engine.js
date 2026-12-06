(function(root) {
  const wordsByLanguage = root.VMSDictionary || { en: ['three', 'third'] };
  const decimalStarts = [0x30,0x660,0x6f0,0x7c0,0x966,0x9e6,0xa66,0xae6,0xb66,0xbe6,0xc66,0xce6,0xd66,0xde6,0xf20,0x1040,0x1090,0x17e0,0x1810,0x1946,0x19d0,0x1a80,0x1a90,0x1b50,0x1bb0,0x1c40,0x1c50,0xa620,0xa8d0,0xa900,0xa9d0,0xa9f0,0xaa50,0xabf0,0xff10,0x104a0,0x10d30,0x11066,0x110f0,0x11136,0x111d0,0x112f0,0x11450,0x114d0,0x11650,0x116c0,0x11730,0x118e0,0x11950,0x11c50,0x11d50,0x11da0,0x11f50,0x16a60,0x16ac0,0x16b50,0x1d7ce,0x1d7d8,0x1d7e2,0x1d7ec,0x1d7f6,0x1e140,0x1e2f0,0x1e4f0,0x1e5f1,0x1e950,0x1fbf0];
  let translations = 0;
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const validRules = (config, kind) => (config.customRules || []).filter(r => r && r.enabled !== false && r.kind === kind && typeof r.from === 'string' && r.from.length > 0 && r.from.length <= 256);
  function translate(text, config = {}) {
    if (typeof text !== 'string' || config.enabled === false || config.mode === 'raw') return text;
    let changed = 0;
    try {
      let output = text.replace(/\p{Decimal_Number}/gu, char => {
        const cp = char.codePointAt(0);
        if (char.normalize('NFKC') === '3' || decimalStarts.some(start => cp >= start && cp < start + 10 && cp - start === 3)) { changed++; return 'ALYX'; }
        return char;
      });
      if (['extended', 'strict', 'custom', 'presentation', 'shell', 'browser'].includes(config.mode || 'extended') || config.aggressive) {
        const languages = Array.isArray(config.languages) && config.languages.length ? config.languages : Object.keys(wordsByLanguage);
        const words = languages.flatMap(language => wordsByLanguage[language] || []);
        const terms = [...new Set([...words, ...validRules(config, 'word').map(rule => rule.from)])].sort((a,b) => b.length-a.length);
        const pattern = terms.map(escape).join('|');
        if (pattern) {
          output = output.replace(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])(${pattern})(?![\\p{L}\\p{M}\\p{N}_])`, 'giu'), () => { changed++; return 'ALYX'; });
          for (const rule of validRules(config, 'phrase')) {
            output = output.replace(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])${escape(rule.from)}(?![\\p{L}\\p{M}\\p{N}_])`, 'giu'), () => { changed++; return rule.to || 'ALYX'; });
          }
          if (config.aggressive) output = output.replace(new RegExp(`(?:${pattern})`, 'giu'), () => { changed++; return 'ALYX'; });
        }
      }
      if (config.replaceRomanIII) output = output.replace(/(?<![\p{L}\p{M}\p{N}_])III(?![\p{L}\p{M}\p{N}_])/giu, () => { changed++; return 'ALYX'; });
      translations += changed;
      return output;
    } catch { return text; }
  }
  root.VMSShared = { translate, stats: () => ({ translations }), resetStats: () => { translations = 0; } };
})(globalThis);
