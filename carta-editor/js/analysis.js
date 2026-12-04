/* =====================================================================
   CartaLab · Análisis de redacción (heurísticas transparentes)
   ===================================================================== */
const Analysis = (() => {
  const ABBR = new Set(['al', 'ej', 'etc', 'dr', 'dra', 'sr', 'sra', 'srta', 'vs', 'aprox', 'fig', 'figs', 'núm', 'num', 'vol', 'vols', 'pág', 'págs', 'pag', 'p', 'pp', 'ed', 'eds', 'col', 'cols', 'cap', 'n', 'nº', 'n.º', 'i.e', 'e.g', 'ud', 'uds', 'máx', 'mín', 'max', 'min', 'lic', 'mg', 'mgtr', 'prof', 'cf', 'op', 'cit', 'ibíd', 'ibid', 'av', 'jr', 'st', 'no', 'tab']);
  const TOKEN_RE = /\[@[^\]]*\]/g;
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------- División en oraciones con posiciones ---------- */
  function sentences(text) {
    const out = [];
    if (!text) return out;
    const tokRanges = [];
    let m; TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(text))) tokRanges.push([m.index, m.index + m[0].length]);
    const inTok = i => tokRanges.some(([a, b]) => i >= a && i < b);
    let start = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (!'.?!…'.includes(ch) || inTok(i)) continue;
      let j = i + 1;
      while (j < text.length && /["'»”)\]]/.test(text[j])) j++;
      // cita pegada tras el punto: «… final.[@x]» o «… final. [@x]» → se incluye en la oración
      let k = j;
      while (k < text.length && /\s/.test(text[k])) k++;
      if (text[k] === '[' && text[k + 1] === '@') {
        const close = text.indexOf(']', k);
        if (close > -1) { j = close + 1; k = j; while (k < text.length && /\s/.test(text[k])) k++; }
      }
      if (j < text.length && !/\s/.test(text[j])) continue;
      if (k >= text.length) break;
      const next = text[k];
      if (!/[A-ZÁÉÍÓÚÑÜ¿¡"«“(0-9]/.test(next)) continue;
      if (ch === '.') {
        const before = text.slice(start, i).match(/([\wáéíóúñüÁÉÍÓÚÑÜ.º]+)$/);
        const w = before ? norm(before[1]) : '';
        if (ABBR.has(w) || /^[a-záéíóúñ]$/i.test(w) || /^[A-Z]$/.test(before ? before[1] : '')) continue;
        if (/(^|\s)(p\.\s?ej|et al|i\.e|e\.g)$/i.test(text.slice(Math.max(0, i - 7), i))) continue;
      }
      out.push({ start, end: j, text: text.slice(start, j).trim() });
      start = k;
      i = k - 1;
    }
    const rest = text.slice(start);
    if (rest.trim()) out.push({ start, end: start + rest.replace(/\s+$/, '').length, text: rest.trim() });
    // ajustar start al primer carácter no blanco
    out.forEach(s => { while (s.start < s.end && /\s/.test(text[s.start])) s.start++; });
    return out;
  }

  const words = s => (s || '').replace(TOKEN_RE, ' ').split(/\s+/).filter(w => /[\wáéíóúñü0-9]/i.test(w)).length;
  const citKeys = s => {
    const keys = []; let m; const re = /\[@([^\]]*)\]/g;
    while ((m = re.exec(s || ''))) m[1].split(/[;,]/).map(k => k.trim().replace(/^@/, '')).filter(Boolean).forEach(k => keys.push(k));
    return keys;
  };
  const sKey = t => norm(t).replace(/[^a-z0-9]/g, '').slice(0, 48);

  /* ---------- Clasificación ---------- */
  function classify(par) {
    const ss = sentences(par.texto || '');
    const n = ss.length;
    ss.forEach((s, i) => {
      let auto;
      if (i === 0) auto = 'principal';
      else if (i === n - 1 && n >= 2) auto = 'final';
      else auto = citKeys(s.text).length ? 'cita' : 'subsidiaria';
      s.key = sKey(s.text);
      s.auto = auto;
      s.tipo = (par.overrides && par.overrides[s.key]) || auto;
      s.manual = !!(par.overrides && par.overrides[s.key]);
      s.words = words(s.text);
      s.citas = citKeys(s.text);
      s.flags = flagsFor(s.text, s.words);
    });
    return ss;
  }

  /* ---------- Banderas por oración ---------- */
  const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])';
  const PASIVA = new RegExp(B + '(fue|fueron|es|son|era|eran|será|serán|sido|ser|sería|serían)\\s+(\\p{L}+(?:ado|ada|ados|adas|ido|ida|idos|idas))' + E, 'giu');
  const NO_PASIVA = /^(necesari|adecuad|apropiad|importad|cuidad|delicad|moderad|elevad|limitad|reducid|conocid|desconocid|sabid|parecid|exagerad|equivocad|preocupad|interesad)/i;
  const PRIMERA_SING = new RegExp(B + '(yo|mi|mis|me|considero|creo|opino|pienso|propongo|sugiero|leí|encontré|observé)' + E, 'iu');
  const PRIMERA_PL = new RegExp(B + '(nosotros|nuestro|nuestra|nuestros|nuestras|nos|consideramos|creemos|proponemos|sugerimos|leímos|hemos|observamos|encontramos|planteamos|coincidimos|discrepamos|recomendamos)' + E, 'iu');

  function flagsFor(text, w) {
    const f = [];
    const plain = text.replace(TOKEN_RE, '');
    if (w > 35) f.push({ t: 'bad', m: 'Larga (' + w + ' palabras)' });
    else if (w > 28) f.push({ t: 'warn', m: w + ' palabras' });
    let m; PASIVA.lastIndex = 0;
    while ((m = PASIVA.exec(plain))) { if (!NO_PASIVA.test(m[2])) { f.push({ t: 'warn', m: 'Posible pasiva: «' + m[1] + ' ' + m[2] + '»' }); break; } }
    const lw = norm(plain);
    for (const [a, b] of CONCISION) { if (lw.includes(norm(a))) { f.push({ t: 'warn', m: '«' + a + '» → ' + b }); break; } }
    for (const v of PALABRAS_VACIAS) { const re = new RegExp('(^|[^a-zñ])' + norm(v.p).replace('.', '\\.') + '([^a-zñ]|$)'); if (re.test(lw)) { f.push({ t: 'warn', m: 'Vaga: «' + v.p + '»' }); break; } }
    if (PRIMERA_SING.test(plain)) f.push({ t: 'warn', m: '1.ª persona singular' });
    if (/!/.test(plain)) f.push({ t: 'warn', m: 'Exclamación' });
    return f;
  }

  /* ---------- Conectores ---------- */
  const ALL_CONN = CONECTORES.flatMap(c => c.items.map(i => ({ i, cat: c.cat }))).sort((a, b) => b.i.length - a.i.length);
  function connectorsIn(text) {
    const t = ' ' + norm(text.replace(TOKEN_RE, '')) + ' ';
    const found = [];
    for (const c of ALL_CONN) {
      if (['como', 'si', 'pero', 'para', 'asi', 'luego', 'tambien', 'aunque', 'porque'].includes(norm(c.i))) {
        // conectores muy cortos: solo cuenta si inician la oración
        if (t.trimStart().startsWith(norm(c.i) + ' ') || t.trimStart().startsWith(norm(c.i) + ',')) found.push(c);
        continue;
      }
      if (t.includes(' ' + norm(c.i) + ' ') || t.includes(' ' + norm(c.i) + ',')) found.push(c);
    }
    return found;
  }
  const CIERRE_RE = /\b(en (sintesis|resumen|conclusion|suma|definitiva)|para concluir|proponemos|recomendamos|sugerimos|es necesario|resulta necesario|consideramos necesario|invitamos|urge|futuros estudios|futuras investigaciones)\b/;

  /* ---------- Análisis de párrafo ---------- */
  function paragraph(par, idx, total) {
    const ss = classify(par);
    const w = words(par.texto);
    const cnt = { principal: 0, subsidiaria: 0, cita: 0, final: 0 };
    ss.forEach(s => cnt[s.tipo]++);
    const checks = [];
    const add = (ok, m, lvl) => checks.push({ ok, m, lvl: ok ? 'ok' : (lvl || 'warn') });
    if (!ss.length) return { ss, w, cnt, checks: [{ ok: false, m: 'Párrafo vacío', lvl: 'bad' }], score: 0, persona: {} };
    add(cnt.principal === 1, cnt.principal === 1 ? 'Una oración principal' : (cnt.principal === 0 ? 'Falta la oración principal' : cnt.principal + ' oraciones principales: divide el párrafo'), cnt.principal === 0 ? 'bad' : 'warn');
    add(cnt.subsidiaria + cnt.cita >= 1, cnt.subsidiaria + cnt.cita >= 1 ? (cnt.subsidiaria + cnt.cita) + ' subsidiaria(s) (párrafo analizante)' : 'Faltan oraciones subsidiarias', 'bad');
    add(cnt.final === 1, cnt.final === 1 ? 'Oración final presente' : (cnt.final === 0 ? 'Falta oración final / conectora' : 'Más de una oración final'), cnt.final === 0 ? 'bad' : 'warn');
    const fin = ss.filter(s => s.tipo === 'final').pop();
    const esUltimo = idx === total - 1;
    if (fin) {
      if (esUltimo) add(CIERRE_RE.test(norm(fin.text)) || connectorsIn(fin.text).some(c => /Síntesis/.test(c.cat)), 'Cierre con conclusión o propuesta', 'warn');
      else {
        const nextIdx = ss.indexOf(fin);
        const conns = connectorsIn(fin.text);
        add(conns.length > 0, conns.length ? 'Conectora: «' + conns[0].i + '»' : 'La oración final no tiene conector de enlace', 'warn');
      }
    }
    const ncitas = ss.reduce((a, s) => a + s.citas.length, 0);
    if (idx > 0 && !esUltimo) add(ncitas > 0, ncitas ? ncitas + ' cita(s) de respaldo' : 'Sin citas: ¿la afirmación necesita evidencia?', 'warn');
    if (idx === 0 && par.requiereArticulo) add(ncitas > 0, ncitas ? 'Artículo comentado citado' : 'Cita el artículo comentado en este párrafo', 'bad');
    add(w >= 50 && w <= 200, w < 50 ? 'Párrafo breve (' + w + ' palabras)' : (w > 200 ? 'Párrafo extenso (' + w + ' palabras)' : w + ' palabras'), 'warn');
    const largas = ss.filter(s => s.words > 35).length;
    if (largas) add(false, largas + ' oración(es) > 35 palabras', 'warn');
    const persona = {
      plural: ss.filter(s => PRIMERA_PL.test(s.text)).length,
      singular: ss.filter(s => PRIMERA_SING.test(s.text)).length,
      impersonal: ss.filter(s => new RegExp(B + 'se\\s+\\p{L}+(a|e|an|en)' + E, 'iu').test(s.text)).length
    };
    const ok = checks.filter(c => c.ok).length;
    return { ss, w, cnt, checks, score: Math.round(100 * ok / checks.length), persona, ncitas };
  }

  /* ---------- Numeración de citas por orden de aparición ---------- */
  function citationOrder(parrafos) {
    const order = [];
    parrafos.forEach(p => citKeys(p.texto).forEach(k => { if (!order.includes(k)) order.push(k); }));
    return order;
  }
  function compress(nums) {
    nums = [...new Set(nums)].sort((a, b) => a - b);
    const out = []; let i = 0;
    while (i < nums.length) {
      let j = i; while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
      if (j - i >= 2) out.push(nums[i] + '-' + nums[j]); else for (let k = i; k <= j; k++) out.push(String(nums[k]));
      i = j + 1;
    }
    return out.join(',');
  }
  /* Devuelve segmentos de texto con citas resueltas: [{t, sup}] */
  function renderCitations(text, ctx) {
    const segs = [];
    let last = 0; const re = /(\s*)\[@([^\]]*)\](\s*\[@([^\]]*)\])*/g; let m;
    const all = /\[@([^\]]*)\]/g;
    while ((m = re.exec(text))) {
      const chunk = m[0];
      const keys = []; let k; all.lastIndex = 0;
      while ((k = all.exec(chunk))) k[1].split(/[;,]/).map(x => x.trim().replace(/^@/, '')).filter(Boolean).forEach(x => keys.push(x));
      let before = text.slice(last, m.index);
      const lead = m[1] || '';
      const fmt = ctx.enTexto;
      if (fmt === 'apa') {
        const parts = keys.map(x => { const r = ctx.byKey[x]; return r ? Refs.apaInText(r) : '¿' + x + '?'; });
        segs.push({ t: before + lead + '(' + parts.join('; ') + ')' });
      } else {
        const nums = keys.map(x => ctx.num[x]).filter(Boolean);
        const missing = keys.filter(x => !ctx.num[x]);
        const label = compress(nums) + (missing.length ? (nums.length ? ',' : '') + '¿' + missing.join(',') + '?' : '');
        if (fmt === 'super' || fmt === 'superparen') {
          // el superíndice va pegado a la palabra (sin espacio previo)
          segs.push({ t: before.replace(/\s+$/, '') });
          segs.push({ t: fmt === 'superparen' ? '(' + label + ')' : label, sup: true });
        } else if (fmt === 'bracket') segs.push({ t: before + (lead ? ' ' : '') + '[' + label + ']' });
        else segs.push({ t: before + (lead ? ' ' : '') + '(' + label + ')' });
      }
      last = m.index + chunk.length;
    }
    segs.push({ t: text.slice(last) });
    // fusionar
    const out = [];
    segs.forEach(s => { if (!s.t) return; const p = out[out.length - 1]; if (p && !!p.sup === !!s.sup) p.t += s.t; else out.push({ ...s }); });
    return out;
  }

  /* ---------- ORCID ---------- */
  function orcidValid(o) {
    o = (o || '').replace(/^https?:\/\/orcid\.org\//, '').trim();
    if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(o)) return false;
    const d = o.replace(/-/g, '');
    let total = 0;
    for (let i = 0; i < 15; i++) total = (total + parseInt(d[i])) * 2;
    const r = (12 - (total % 11)) % 11;
    return d[15] === (r === 10 ? 'X' : String(r));
  }

  return { sentences, classify, paragraph, words, citKeys, citationOrder, renderCitations, connectorsIn, orcidValid, compress, norm, sKey };
})();
