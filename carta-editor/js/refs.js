/* =====================================================================
   CartaLab · Referencias: búsqueda (Crossref / OpenAlex) y formato
   ===================================================================== */
const MAILTO = 'cartalab@example.org';

const Refs = (() => {
  const strip = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const clean = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const uid = () => 'r' + Math.random().toString(36).slice(2, 9);

  function initials(given) {
    if (!given) return '';
    return given.replace(/\./g, ' ').split(/[\s-]+/).filter(Boolean).map(w => w[0].toUpperCase()).join('');
  }
  function apaInitials(given) {
    if (!given) return '';
    return given.replace(/\./g, ' ').split(/\s+/).filter(Boolean)
      .map(w => w.split('-').map(p => p[0].toUpperCase() + '.').join('-')).join(' ');
  }
  function shortPages(p) {
    if (!p) return '';
    p = String(p).replace(/[–—]/g, '-');
    const m = p.match(/^(\D*)(\d+)-(\D*)(\d+)$/);
    if (!m || m[1] !== m[3]) return p;
    const a = m[2], b = m[4];
    if (b.length !== a.length) return p;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return m[1] + a + '-' + (b.slice(i) || b.slice(-1));
  }
  const endDot = s => { s = (s || '').trim(); return /[.?!]$/.test(s) ? s : s + '.'; };

  function makeKey(ref, existing) {
    const fam = strip((ref.authors && ref.authors[0] && (ref.authors[0].family || ref.authors[0].literal)) || ref.org || 'Ref')
      .replace(/[^A-Za-z]/g, '') || 'Ref';
    const base = fam.charAt(0).toUpperCase() + fam.slice(1, 14) + (ref.year || 'sf');
    let key = base, n = 0;
    const used = new Set((existing || []).filter(r => r.id !== ref.id).map(r => r.key));
    while (used.has(key)) { n++; key = base + String.fromCharCode(96 + n); }
    return key;
  }

  /* ---------- Formatos: devuelven segmentos [{t, i}] ---------- */
  function vancouver(r) {
    const seg = [];
    let au = '';
    if (r.authors && r.authors.length) {
      const list = r.authors.slice(0, 6).map(a => a.literal ? a.literal : (a.family + (a.given ? ' ' + initials(a.given) : '')));
      au = list.join(', ') + (r.authors.length > 6 ? ', et al' : '');
    } else if (r.org) au = r.org;
    if (au) seg.push({ t: endDot(au) + ' ' });
    const tipo = r.type || 'article';
    if (tipo === 'article') {
      seg.push({ t: endDot(r.title) + ' ' });
      const j = r.journalAbbrev || r.journal || '';
      let tail = j ? j.replace(/\.$/, '') + '. ' : '';
      tail += (r.year || '');
      if (r.volume) tail += ';' + r.volume;
      if (r.issue) tail += '(' + r.issue + ')';
      if (r.pages) tail += ':' + shortPages(r.pages);
      tail += '.';
      seg.push({ t: tail });
      if (r.doi) seg.push({ t: ' doi:' + r.doi });
    } else if (tipo === 'book') {
      seg.push({ t: endDot(r.title) + ' ' });
      if (r.edition) seg.push({ t: endDot(r.edition + ' ed') + ' ' });
      seg.push({ t: (r.city ? r.city + ': ' : '') + (r.publisher || '') + (r.year ? '; ' + r.year : '') + '.' });
      if (r.doi) seg.push({ t: ' doi:' + r.doi });
    } else if (tipo === 'chapter') {
      seg.push({ t: endDot(r.title) + ' En: ' + (r.editors ? r.editors + ', editores. ' : '') + endDot(r.container || '') + ' ' });
      seg.push({ t: (r.city ? r.city + ': ' : '') + (r.publisher || '') + (r.year ? '; ' + r.year : '') + (r.pages ? '. p. ' + r.pages : '') + '.' });
    } else {
      seg.push({ t: (r.title || '').replace(/\.$/, '') + ' [Internet]. ' });
      seg.push({ t: (r.city ? r.city + ': ' : '') + (r.publisher ? r.publisher + '; ' : '') + (r.year || 's.f.') });
      seg.push({ t: ' [citado ' + (r.accessed || new Date().toISOString().slice(0, 10)) + ']. ' });
      if (r.url) seg.push({ t: 'Disponible en: ' + r.url });
    }
    return seg;
  }

  function apa(r) {
    const seg = [];
    const A = r.authors || [];
    let au = '';
    if (A.length) {
      const fmt = a => a.literal ? a.literal : (a.family + (a.given ? ', ' + apaInitials(a.given) : ''));
      if (A.length === 1) au = fmt(A[0]);
      else if (A.length <= 20) au = A.slice(0, -1).map(fmt).join(', ') + ', & ' + fmt(A[A.length - 1]);
      else au = A.slice(0, 19).map(fmt).join(', ') + ', … ' + fmt(A[A.length - 1]);
    } else if (r.org) au = r.org;
    seg.push({ t: (au ? endDot(au).replace(/\.\.$/, '.') + ' ' : '') + '(' + (r.year || 's.f.') + '). ' });
    const tipo = r.type || 'article';
    if (tipo === 'article') {
      seg.push({ t: endDot(r.title) + ' ' });
      if (r.journal) seg.push({ t: r.journal, i: true });
      if (r.volume) { seg.push({ t: ', ' }); seg.push({ t: String(r.volume), i: true }); }
      if (r.issue) seg.push({ t: '(' + r.issue + ')' });
      if (r.pages) seg.push({ t: ', ' + String(r.pages).replace('-', '–') });
      seg.push({ t: '.' });
      if (r.doi) seg.push({ t: ' https://doi.org/' + r.doi });
      else if (r.url) seg.push({ t: ' ' + r.url });
    } else if (tipo === 'book') {
      seg.push({ t: endDot(r.title), i: true });
      seg.push({ t: ' ' + (r.publisher ? endDot(r.publisher) : '') });
      if (r.doi) seg.push({ t: ' https://doi.org/' + r.doi });
    } else if (tipo === 'chapter') {
      seg.push({ t: endDot(r.title) + ' En ' + (r.editors ? r.editors + ' (Eds.), ' : '') });
      seg.push({ t: r.container || '', i: true });
      seg.push({ t: (r.pages ? ' (pp. ' + r.pages + ')' : '') + '. ' + (r.publisher ? endDot(r.publisher) : '') });
    } else {
      seg.push({ t: (r.title || ''), i: true });
      seg.push({ t: '. ' + (r.publisher ? endDot(r.publisher) + ' ' : '') + (r.url || '') });
    }
    return seg;
  }

  function apaInText(r) {
    const A = r.authors || [];
    let n = r.org || 'Anónimo';
    if (A.length === 1) n = A[0].family || A[0].literal;
    else if (A.length === 2) n = (A[0].family || A[0].literal) + ' y ' + (A[1].family || A[1].literal);
    else if (A.length > 2) n = (A[0].family || A[0].literal) + ' et al.';
    return n + ', ' + (r.year || 's.f.');
  }

  const toText = seg => seg.map(s => s.t).join('');
  const toHTML = seg => seg.map(s => s.i ? '<i>' + esc(s.t) + '</i>' : esc(s.t)).join('');
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function format(r, estilo) { return estilo === 'apa' ? apa(r) : vancouver(r); }

  /* ---------- Mapear respuestas ---------- */
  function fromCrossref(m) {
    const d = m['published-print'] || m['published-online'] || m.issued || m.published || {};
    const year = d['date-parts'] && d['date-parts'][0] && d['date-parts'][0][0];
    const tmap = { 'journal-article': 'article', 'book': 'book', 'monograph': 'book', 'book-chapter': 'chapter' };
    return {
      id: uid(), type: tmap[m.type] || (m['container-title'] && m['container-title'].length ? 'article' : 'web'),
      authors: (m.author || []).map(a => a.family ? { family: a.family, given: a.given || '' } : { literal: a.name || '' }),
      title: clean((m.title || [''])[0]),
      journal: clean((m['container-title'] || [''])[0]),
      journalAbbrev: clean((m['short-container-title'] || [''])[0]),
      year: year ? String(year) : '', volume: m.volume || '', issue: m.issue || '', pages: m.page || m['article-number'] || '',
      doi: (m.DOI || '').toLowerCase(), url: m.URL || '', publisher: m.publisher || '',
      abstract: m.abstract ? clean(m.abstract) : ''
    };
  }

  function invertedToText(inv) {
    if (!inv) return '';
    const arr = [];
    Object.entries(inv).forEach(([w, pos]) => pos.forEach(p => { arr[p] = w; }));
    return arr.filter(Boolean).join(' ');
  }

  function fromOpenAlex(w) {
    const b = w.biblio || {};
    const src = (w.primary_location && w.primary_location.source) || {};
    const pages = b.first_page ? (b.first_page + (b.last_page && b.last_page !== b.first_page ? '-' + b.last_page : '')) : '';
    return {
      id: uid(), type: (w.type === 'book' ? 'book' : w.type === 'book-chapter' ? 'chapter' : 'article'),
      authors: (w.authorships || []).map(a => splitName(a.author && a.author.display_name || '')),
      title: clean(w.title || w.display_name || ''),
      journal: src.display_name || '', journalAbbrev: src.abbreviated_title || '',
      year: w.publication_year ? String(w.publication_year) : '', volume: b.volume || '', issue: b.issue || '', pages,
      doi: (w.doi || '').replace(/^https?:\/\/doi\.org\//i, '').toLowerCase(), url: (w.primary_location && w.primary_location.landing_page_url) || '',
      abstract: invertedToText(w.abstract_inverted_index), date: w.publication_date || '', oaType: w.type || ''
    };
  }

  /* «Juan Carlos Pérez-García» → family/given (heurística para nombres hispanos) */
  function splitName(full) {
    full = (full || '').trim();
    if (!full) return { literal: '' };
    if (full.includes(',')) { const [f, g] = full.split(','); return { family: f.trim(), given: (g || '').trim() }; }
    const parts = full.split(/\s+/);
    if (parts.length === 1) return { family: parts[0], given: '' };
    if (parts.length >= 4) return { family: parts.slice(-2).join(' '), given: parts.slice(0, -2).join(' ') };
    if (parts.length === 3 && /^[A-ZÁÉÍÓÚÑ]\.?$/.test(parts[1])) return { family: parts[2], given: parts.slice(0, 2).join(' ') };
    if (parts.length === 3) return { family: parts.slice(1).join(' '), given: parts[0] };
    return { family: parts[parts.length - 1], given: parts.slice(0, -1).join(' ') };
  }

  /* ---------- Red ---------- */
  async function getJSON(url, ms = 15000) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  const DOI_RE = /10\.\d{4,9}\/[^\s"<>]+/i;
  function findDOI(s) { const m = (s || '').match(DOI_RE); return m ? m[0].replace(/[.,;)\]]+$/, '') : null; }

  async function byDOI(doi) {
    doi = findDOI(doi) || doi;
    try {
      const j = await getJSON('https://api.crossref.org/works/' + encodeURIComponent(doi) + '?mailto=' + MAILTO);
      return fromCrossref(j.message);
    } catch (e) {
      const w = await getJSON('https://api.openalex.org/works/doi:' + encodeURIComponent(doi) + '?mailto=' + MAILTO);
      return fromOpenAlex(w);
    }
  }
  async function byPMID(pmid) {
    const w = await getJSON('https://api.openalex.org/works/pmid:' + encodeURIComponent(String(pmid).trim()) + '?mailto=' + MAILTO);
    const r = fromOpenAlex(w);
    if (r.doi) { try { const c = await byDOI(r.doi); return Object.assign(r, c, { id: r.id }); } catch (e) { } }
    return r;
  }
  async function search(text, rows = 5) {
    const j = await getJSON('https://api.crossref.org/works?rows=' + rows + '&query.bibliographic=' + encodeURIComponent(text.slice(0, 400)) + '&mailto=' + MAILTO);
    return (j.message.items || []).map(fromCrossref);
  }

  /* ---------- Último número de una revista ---------- */
  async function latestIssue(revista, onStatus) {
    const say = m => onStatus && onStatus(m);
    let source = null;
    for (const issn of revista.issn || []) {
      try { say('Buscando la revista en OpenAlex (ISSN ' + issn + ')…'); source = await getJSON('https://api.openalex.org/sources/issn:' + issn + '?mailto=' + MAILTO, 12000); if (source && source.id) break; } catch (e) { }
    }
    if (!source) {
      try {
        say('Buscando por nombre…');
        const s = await getJSON('https://api.openalex.org/sources?search=' + encodeURIComponent(revista.nombre) + '&per-page=1&mailto=' + MAILTO);
        source = s.results && s.results[0];
      } catch (e) { }
    }
    let works = [];
    if (source && source.id) {
      try {
        say('Descargando artículos recientes…');
        const sid = source.id.split('/').pop();
        const j = await getJSON('https://api.openalex.org/works?filter=primary_location.source.id:' + sid + '&sort=publication_date:desc&per-page=60&mailto=' + MAILTO);
        works = (j.results || []).map(fromOpenAlex);
      } catch (e) { }
    }
    if (!works.length) {
      for (const issn of revista.issn || []) {
        try {
          say('Probando Crossref (ISSN ' + issn + ')…');
          const j = await getJSON('https://api.crossref.org/journals/' + issn + '/works?sort=published&order=desc&rows=60&mailto=' + MAILTO);
          works = (j.message.items || []).map(m => { const r = fromCrossref(m); const d = m.published || m.issued; r.date = d && d['date-parts'] ? d['date-parts'][0].join('-') : ''; return r; });
          if (works.length) break;
        } catch (e) { }
      }
    }
    if (!works.length) throw new Error('Sin resultados');
    // Agrupar por volumen/número y detectar el último
    const groups = {};
    works.forEach(w => {
      const k = (w.volume || '?') + '|' + (w.issue || '?');
      (groups[k] = groups[k] || { vol: w.volume, num: w.issue, items: [], fecha: '' }).items.push(w);
      if ((w.date || '') > groups[k].fecha) groups[k].fecha = w.date || '';
    });
    const ordered = Object.values(groups).filter(g => g.vol || g.num).sort((a, b) => {
      const va = parseInt(a.vol) || 0, vb = parseInt(b.vol) || 0;
      if (vb !== va) return vb - va;
      const na = parseInt(a.num) || 0, nb = parseInt(b.num) || 0;
      if (nb !== na) return nb - na;
      return (b.fecha || '').localeCompare(a.fecha || '');
    });
    return { fuente: source ? 'OpenAlex' : 'Crossref', ultimo: ordered[0] || { vol: '', num: '', items: works, fecha: '' }, previos: ordered.slice(1, 3), todos: works };
  }

  return { vancouver, apa, apaInText, format, toText, toHTML, byDOI, byPMID, search, latestIssue, findDOI, makeKey, splitName, uid, shortPages, fromOpenAlex };
})();
