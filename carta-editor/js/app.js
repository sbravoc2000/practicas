/* =====================================================================
   CartaLab · Aplicación principal
   ===================================================================== */
(() => {
  'use strict';
  const LS = 'cartalab_v1';
  const COLORES = ['#b0442a', '#1f6f6b', '#5b4bb7'];
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => (p || 'x') + Math.random().toString(36).slice(2, 9);
  const hash = s => { let h = 0; for (let i = 0; i < (s || '').length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const nowStr = () => new Date().toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
  const iniciales = n => (n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';

  const STEPS = [
    { id: 'equipo', t: 'Equipo', s: 'Tres autores y roles' },
    { id: 'revista', t: 'Revista', s: 'Normas y requisitos' },
    { id: 'enfoque', t: 'Enfoque', s: 'Tema o respuesta a un artículo' },
    { id: 'busqueda', t: 'Búsqueda', s: 'Bases, IA y bitácora' },
    { id: 'referencias', t: 'Referencias', s: 'Guardar fuentes y claves' },
    { id: 'redaccion', t: 'Redacción', s: 'Párrafos y citas unidas' },
    { id: 'verificacion', t: 'Verificación', s: 'Requisitos de la revista' },
    { id: 'envio', t: 'Envío e informe', s: 'Documentos y decisión' }
  ];

  /* ---------------- Estado ---------------- */
  function nuevoEstado() {
    return {
      v: 1, id: uid('p'), creado: new Date().toISOString(), proyecto: 'Carta al editor — equipo',
      paso: 'equipo', yo: 'm1',
      equipo: [1, 2, 3].map(i => ({ id: 'm' + i, nombre: '', correo: '', orcid: '', filiacion: '', ciudad: 'Lima', pais: 'Perú', grado: '', telefono: '', rol: i === 1 ? 'corresponsal' : 'coautor', credit: [] })),
      revistaId: 'rhr', tipoId: null, override: {}, custom: null,
      modo: null, articulo: null, ultimo: null,
      tema: { area: '', enunciado: '', problema: '', posicion: '', evidencia: '', propuesta: '', relevancia: '' },
      titulo: '', tituloEn: '', saludo: 'Señor Editor:', resumen: '', figuras: 0,
      parrafos: FUNCIONES_PARRAFO.map((f, i) => ({ id: uid('par'), funcion: f.id, owner: 'm' + (i % 3 + 1), texto: '', overrides: {}, aprob: {}, coment: [] })),
      refs: [], estiloVista: null,
      busqueda: { p: '', i: '', c: '', o: '', filtros: '', registros: [] },
      financiamiento: 'Autofinanciado.', conflictos: 'Los autores declaran no tener conflictos de interés.',
      ia: { usado: false, detalle: '' }, direccion: '',
      docsOk: {}, votos: {}, rubrica: {}, reflexion: '', log: []
    };
  }
  let st;
  try { st = JSON.parse(localStorage.getItem(LS)) || nuevoEstado(); } catch (e) { st = nuevoEstado(); }
  st = Object.assign(nuevoEstado(), st);

  let saveT = null;
  function save(msg) {
    $('#saveState').textContent = 'Guardando…';
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try { localStorage.setItem(LS, JSON.stringify(st)); $('#saveState').textContent = 'Guardado ' + new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }); }
      catch (e) { $('#saveState').textContent = 'No se pudo guardar'; }
      renderSide();
    }, 350);
  }
  const lastLog = {};
  function log(a, k) {
    if (k) { const t = Date.now(); if (lastLog[k] && t - lastLog[k] < 120000) return; lastLog[k] = t; }
    st.log.push({ id: uid('l'), t: Date.now(), f: nowStr(), q: st.yo, a });
    if (st.log.length > 400) st.log = st.log.slice(-400);
  }
  function toast(m, ms = 2400) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }

  /* ---------------- Modelo (usado también por docs.js) ---------------- */
  const M = {
    get st() { return st; },
    revista() {
      if (st.revistaId === 'custom' && st.custom) return st.custom;
      return REVISTAS.find(r => r.id === st.revistaId) || REVISTAS[0];
    },
    tipo() {
      const rv = M.revista();
      const base = (rv.tipos || []).find(t => t.id === st.tipoId) || (rv.tipos || [])[0] || {};
      const o = st.override || {};
      const t = Object.assign({}, base);
      ['palabras', 'refs', 'autores', 'figuras'].forEach(k => { if (o[k] !== undefined && o[k] !== '') t[k] = o[k] === null ? null : Number(o[k]); });
      return t;
    },
    formato() {
      const f = Object.assign({}, M.revista().formato || {});
      const o = st.override || {};
      if (o.fuente) f.fuente = o.fuente; if (o.tamano) f.tamano = Number(o.tamano); if (o.interlineado) f.interlineado = Number(o.interlineado);
      return f;
    },
    enTexto() { return (st.override && st.override.enTexto) || M.revista().cita.enTexto; },
    estilo() { return M.enTexto() === 'apa' ? 'apa' : 'vancouver'; },
    miembros() { return st.equipo; },
    nombre(id) { const m = st.equipo.find(x => x.id === id); return m ? (m.nombre || 'Integrante ' + id.slice(1)) : ''; },
    corresponsal() { return st.equipo.find(m => m.rol === 'corresponsal') || st.equipo[0]; },
    ciudad() { return M.corresponsal().ciudad || 'Lima'; },
    afiliaciones() {
      const lista = []; const idx = [];
      st.equipo.forEach(m => { const a = [m.filiacion, m.ciudad, m.pais].filter(Boolean).join(', ') || '[Filiación, ciudad, país]'; let k = lista.indexOf(a); if (k < 0) { lista.push(a); k = lista.length - 1; } idx.push(k + 1); });
      return { lista, idx };
    },
    contribTxt() { return st.equipo.map(m => iniciales(m.nombre) + ': ' + ((m.credit || []).join(', ') || '[contribución]')).join('; ') + '. Todos los autores aprobaron la versión final.'; },
    iaTxt() { return st.ia.usado ? ('Se utilizó ' + (st.ia.detalle || '[herramienta y propósito]') + '. Los autores revisaron y editaron el contenido y asumen total responsabilidad por él.') : 'No se utilizaron herramientas de inteligencia artificial generativa en la redacción del manuscrito.'; },
    refsByKey() { const o = {}; st.refs.forEach(r => o[r.key] = r); return o; },
    orden() { return Analysis.citationOrder(M.parrafosActivos()); },
    parrafosActivos() { return st.parrafos.filter(p => (p.texto || '').trim()); },
    citeCtx() {
      const num = {}; M.orden().forEach((k, i) => num[k] = i + 1);
      return { num, byKey: M.refsByKey(), enTexto: M.enTexto() };
    },
    refsOrdenadas() {
      const by = M.refsByKey();
      if (M.estilo() === 'apa') return st.refs.slice().sort((a, b) => Refs.toText(Refs.apa(a)).localeCompare(Refs.toText(Refs.apa(b)), 'es'));
      const ord = M.orden().map(k => by[k]).filter(Boolean);
      return ord.concat(st.refs.filter(r => !ord.includes(r)));
    },
    referenciasFormateadas() { return M.refsOrdenadas().map(r => ({ r, seg: Refs.format(r, M.estilo()) })); },
    cuerpoSegmentos() { const ctx = M.citeCtx(); return M.parrafosActivos().map(p => Analysis.renderCitations(p.texto.trim(), ctx)); },
    palabras() {
      let w = M.parrafosActivos().reduce((a, p) => a + Analysis.words(p.texto), 0);
      if (M.tipo().palabrasIncluyeRefs) w += M.referenciasFormateadas().reduce((a, x) => a + Analysis.words(Refs.toText(x.seg)), 0);
      return w;
    },
    analisis() {
      const act = M.parrafosActivos();
      return act.map((p, i) => Analysis.paragraph(Object.assign({}, p, { requiereArticulo: st.modo === 'respuesta' && i === 0 }), i, act.length));
    },
    metricas() {
      const an = M.analisis();
      const ss = an.flatMap(a => a.ss);
      const conns = new Set(); ss.forEach(s => Analysis.connectorsIn(s.text).forEach(c => conns.add(c.i)));
      const anio = new Date().getFullYear();
      const conAnio = st.refs.filter(r => parseInt(r.year));
      return {
        palabras: M.palabras(), limite: M.tipo().palabras || null, oraciones: ss.length,
        promedio: ss.length ? Math.round(ss.reduce((a, s) => a + s.words, 0) / ss.length) : 0,
        largas: ss.filter(s => s.words > 35).length,
        pasivas: ss.filter(s => s.flags.some(f => /pasiva/.test(f.m))).length,
        wordy: ss.filter(s => s.flags.some(f => /→/.test(f.m))).length,
        conectores: conns.size,
        doiPct: st.refs.length ? Math.round(100 * st.refs.filter(r => r.doi).length / st.refs.length) : 0,
        recientesPct: conAnio.length ? Math.round(100 * conAnio.filter(r => anio - parseInt(r.year) <= 5).length / conAnio.length) : 0,
        estructura: an.length ? Math.round(an.reduce((a, x) => a + x.score, 0) / an.length) : 0
      };
    },
    ecuacion() {
      const b = st.busqueda;
      const term = t => t.includes(' ') && !/^".*"$/.test(t) ? '"' + t + '"' : t;
      const parts = [b.p, b.i, b.c, b.o].map(x => (x || '').split(/[,;]/).map(s => s.trim()).filter(Boolean)).filter(a => a.length).map(a => a.length > 1 ? '(' + a.map(term).join(' OR ') + ')' : term(a[0]));
      return parts.join(' AND ');
    },
    colaboracion() {
      return st.equipo.map(m => ({
        nombre: m.nombre || M.nombre(m.id), rol: m.rol === 'corresponsal' ? 'Corresponsal' : 'Coautor',
        parrafos: st.parrafos.map((p, i) => p.owner === m.id && p.texto.trim() ? 'P' + (i + 1) : null).filter(Boolean).join(', ') || '—',
        palabras: st.parrafos.filter(p => p.owner === m.id).reduce((a, p) => a + Analysis.words(p.texto), 0),
        aprob: st.parrafos.filter(p => p.aprob[m.id] === hash(p.texto)).length,
        coment: st.parrafos.reduce((a, p) => a + p.coment.filter(c => c.q === m.id).length, 0)
      }));
    },
    votos() { return st.equipo.map(m => Object.assign({ nombre: m.nombre || M.nombre(m.id) }, st.votos[m.id] || {})); },
    decision() {
      const v = Object.values(st.votos).map(x => x.voto).filter(Boolean);
      if (v.length < 3) return 'Pendiente (' + v.length + ' de 3 votos).';
      const si = v.filter(x => x === 'si').length, no = v.filter(x => x === 'no').length;
      if (si >= 2) return 'Enviar la carta a la revista.';
      if (no >= 2) return 'No enviar por ahora; mantener como ejercicio formativo.';
      return 'Enviar después de incorporar los cambios acordados.';
    },
    docsExternos() { return (M.revista().documentos || []).filter(d => DOCUMENTOS[d] && !DOCUMENTOS[d].genera).map(d => DOCUMENTOS[d].nombre + (DOCUMENTOS[d].url ? ' (' + DOCUMENTOS[d].url + ')' : '')); },
    verificacion,
    puntaje() {
      const v = verificacion().filter(c => c.s !== 'info');
      const ok = v.filter(c => c.s === 'ok').length;
      const bad = v.filter(c => c.s === 'bad').length;
      const pct = v.length ? Math.round(100 * ok / v.length) : 0;
      return { ok, total: v.length, bad, pct, estado: bad === 0 && pct >= 85 ? 'Lista para enviar' : (pct >= 65 ? 'Casi lista' : 'En desarrollo') };
    }
  };
  window.CartaLab = M;

  /* ---------------- Verificación ---------------- */
  function verificacion() {
    const out = [];
    const add = (t, s, d) => out.push({ t, s, d });
    const rv = M.revista(), tp = M.tipo(), f = M.formato();
    const an = M.analisis();
    const act = M.parrafosActivos();
    add('Revista y tipo de carta', rv && tp.nombre ? 'ok' : 'bad', rv.nombre + ' · ' + (tp.nombre || 'sin tipo'));
    if (tp.soloRespuesta) add('Tipo de carta coherente con el enfoque', st.modo === 'respuesta' ? 'ok' : 'bad', st.modo === 'respuesta' ? 'Responde a un artículo publicado' : 'Este tipo de carta solo admite discutir un artículo del último número.');
    const tw = Analysis.words(st.titulo);
    add('Título', !tw ? 'bad' : (tw > 20 ? 'warn' : 'ok'), tw ? tw + ' palabras' + (tw > 20 ? ' (sugerido ≤ 20)' : '') : 'Falta el título');
    add('Saludo al editor', /editor|director/i.test(st.saludo || '') ? 'ok' : 'warn', st.saludo || 'Sin saludo');
    add('Número de párrafos', act.length >= 2 && act.length <= 4 ? 'ok' : 'bad', act.length + ' párrafo(s) con texto (2 a 4)');
    const w = M.palabras();
    if (tp.palabras) add('Extensión', w > tp.palabras ? 'bad' : (tp.palabrasMin && w < tp.palabrasMin ? 'warn' : (w < tp.palabras * 0.35 ? 'warn' : 'ok')), w + ' de ' + tp.palabras + ' palabras' + (tp.palabrasIncluyeRefs ? ' (incluye referencias)' : '') + (tp.palabrasMin ? '; mínimo ' + tp.palabrasMin : ''));
    else add('Extensión', 'info', w + ' palabras (la revista no fija límite; sugerido ≤ 800)');
    if (tp.resumen) add('Resumen', st.resumen && Analysis.words(st.resumen) <= tp.resumen ? 'ok' : 'bad', 'Requerido, hasta ' + tp.resumen + ' palabras (' + Analysis.words(st.resumen) + ')');
    const nr = st.refs.length;
    if (tp.refs != null) add('Número de referencias', nr > tp.refs ? 'bad' : (nr === 0 ? 'bad' : 'ok'), nr + ' de ' + tp.refs + ' máximo');
    else add('Número de referencias', nr ? 'ok' : 'warn', nr + ' (sin máximo especificado)');
    const na = st.equipo.filter(m => m.nombre.trim()).length;
    if (tp.autores != null) add('Número de autores', na > tp.autores ? 'bad' : 'ok', na + ' de ' + tp.autores + ' máximo' + (na > tp.autores ? '. Decidan quién figura como autor y reconozcan a los demás en agradecimientos.' : ''));
    else add('Número de autores', 'info', na + ' autores (sin máximo especificado)');
    if (tp.figuras != null) add('Tablas y figuras', (st.figuras || 0) > tp.figuras ? 'bad' : 'ok', (st.figuras || 0) + ' de ' + tp.figuras);
    const est = an.filter(a => a.cnt.principal >= 1 && a.cnt.subsidiaria + a.cnt.cita >= 1 && a.cnt.final >= 1).length;
    add('Estructura principal–subsidiarias–final', act.length && est === act.length ? 'ok' : (est ? 'warn' : 'bad'), est + ' de ' + act.length + ' párrafos completos');
    const sinConector = an.slice(0, -1).filter(a => a.checks.some(c => /conector de enlace/.test(c.m))).length;
    if (act.length > 1) add('Enlace entre párrafos', sinConector ? 'warn' : 'ok', sinConector ? sinConector + ' oración(es) final(es) sin conector' : 'Todas las oraciones finales enlazan');
    const by = M.refsByKey();
    const usadas = M.orden();
    const faltan = usadas.filter(k => !by[k]);
    const noCit = st.refs.filter(r => !usadas.includes(r.key));
    add('Citas y referencias concordantes', faltan.length ? 'bad' : (noCit.length ? 'warn' : (usadas.length ? 'ok' : 'bad')),
      faltan.length ? 'Claves sin referencia: ' + faltan.join(', ') : (noCit.length ? 'Referencias no citadas: ' + noCit.map(r => r.key).join(', ') : usadas.length + ' referencias citadas en orden'));
    if (st.modo === 'respuesta') {
      const a = st.articulo;
      const ref = a && st.refs.find(r => (a.doi && r.doi === a.doi) || r.key === a.key);
      const p1 = act[0] ? Analysis.citKeys(act[0].texto) : [];
      add('Artículo comentado citado en el primer párrafo', ref && p1.includes(ref.key) ? 'ok' : 'bad', ref ? (p1.includes(ref.key) ? 'Referencia ' + (M.citeCtx().num[ref.key] || '') : 'Inserta [@' + ref.key + '] en el párrafo 1') : 'Selecciona el artículo en «Enfoque»');
      if (a && st.ultimo && (rv.id === 'rpmesp' || rv.id === 'hm')) {
        const okU = String(a.volume) === String(st.ultimo.vol) && String(a.issue) === String(st.ultimo.num);
        const okP = rv.id === 'hm' && (st.ultimo.previos || []).some(p => String(p.vol) === String(a.volume) && String(p.num) === String(a.issue));
        add('Ventana temporal del artículo', okU || okP ? 'ok' : 'warn', rv.id === 'rpmesp' ? 'La RPMESP exige que sea del último número' : 'Horizonte Médico: dos últimos números');
      }
    }
    if (nr) {
      const sinDoi = st.refs.filter(r => !r.doi && r.type === 'article').length;
      add('DOI en referencias', sinDoi ? (rv.id === 'rpmesp' ? 'bad' : 'warn') : 'ok', sinDoi ? sinDoi + ' artículo(s) sin DOI' : 'Todas con DOI');
      const met = M.metricas();
      if (rv.recencia) add('Actualidad de las referencias', met.recientesPct >= rv.recencia.porcentaje ? 'ok' : 'bad', met.recientesPct + ' % de los últimos ' + rv.recencia.anios + ' años (exige ' + rv.recencia.porcentaje + ' %)');
      else add('Actualidad de las referencias', met.recientesPct >= 50 ? 'ok' : 'warn', met.recientesPct + ' % de los últimos 5 años');
    }
    const met = M.metricas();
    add('Claridad: oraciones largas', met.largas ? 'warn' : 'ok', met.largas + ' oración(es) > 35 palabras · promedio ' + met.promedio);
    add('Concisión', met.wordy ? 'warn' : 'ok', met.wordy ? met.wordy + ' expresión(es) mejorable(s)' : 'Sin rellenos detectados');
    const sing = an.reduce((a, x) => a + x.persona.singular, 0);
    add('Persona gramatical', sing && na > 1 ? 'warn' : 'ok', sing ? sing + ' oración(es) en 1.ª persona singular con varios autores' : 'Coherente');
    const faltanDatos = st.equipo.filter(m => !m.nombre || !m.filiacion || !m.correo);
    add('Datos de los autores', faltanDatos.length ? 'bad' : 'ok', faltanDatos.length ? 'Incompletos: ' + faltanDatos.map(m => M.nombre(m.id)).join(', ') : 'Nombre, filiación y correo completos');
    const orcBad = st.equipo.filter(m => m.nombre && !Analysis.orcidValid(m.orcid));
    add('ORCID válidos', orcBad.length ? 'warn' : 'ok', orcBad.length ? 'Revisar: ' + orcBad.map(m => m.nombre).join(', ') : 'Formato y dígito verificador correctos');
    add('Declaraciones (financiamiento, conflictos, IA)', st.financiamiento && st.conflictos && (!st.ia.usado || st.ia.detalle) ? 'ok' : 'warn', st.ia.usado ? 'IA declarada' : 'Sin uso de IA declarado');
    const aprobados = act.filter(p => st.equipo.every(m => p.aprob[m.id] === hash(p.texto))).length;
    add('Revisión cruzada del equipo', act.length && aprobados === act.length ? 'ok' : 'warn', aprobados + ' de ' + act.length + ' párrafos aprobados por los tres');
    const reqDocs = (rv.documentos || []);
    const docsOk = reqDocs.filter(d => st.docsOk[d]).length;
    add('Documentos de envío', reqDocs.length && docsOk === reqDocs.length ? 'ok' : 'warn', docsOk + ' de ' + reqDocs.length + ' marcados como listos');
    add('Formato de la revista', 'info', (f.fuente || 'Fuente no especificada (Arial)') + ' ' + f.tamano + ' pt · interlineado ' + f.interlineado + ' · márgenes ' + f.margenes.sup + '/' + f.margenes.izq + ' cm · ' + f.papel + (f.numLinea ? ' · numeración de líneas' : '') + ' — se aplica automáticamente al exportar.');
    return out;
  }

  /* ---------------- Barra superior ---------------- */
  function renderTop() {
    $('#projTitle').value = st.proyecto || '';
    $('#teamAvatars').innerHTML = st.equipo.map((m, i) => `<span class="avatar ${m.id === st.yo ? 'me' : ''}" style="background:${COLORES[i]}" title="${esc(M.nombre(m.id))}">${esc(iniciales(m.nombre) === '?' ? 'A' + (i + 1) : iniciales(m.nombre))}</span>`).join('');
    $('#whoami').innerHTML = st.equipo.map((m, i) => `<option value="${m.id}" ${m.id === st.yo ? 'selected' : ''}>Escribo yo: ${esc(m.nombre || 'Integrante ' + (i + 1))}</option>`).join('');
  }

  function renderSteps() {
    const done = {
      equipo: st.equipo.every(m => m.nombre && m.filiacion),
      revista: !!st.revistaId,
      enfoque: st.modo === 'respuesta' ? !!st.articulo : (st.modo === 'tema' && !!st.tema.posicion),
      busqueda: !!M.ecuacion() || st.busqueda.registros.length > 0,
      redaccion: M.parrafosActivos().length >= 2,
      referencias: st.refs.length > 0,
      verificacion: M.puntaje().pct >= 85,
      envio: Object.keys(st.votos).length >= 3
    };
    $('#steps').innerHTML = STEPS.map((s, i) => `<li><button class="step-btn ${st.paso === s.id ? 'active' : ''} ${done[s.id] ? 'done' : ''}" data-step="${s.id}"><span class="step-num">${done[s.id] && st.paso !== s.id ? '✓' : i + 1}</span><span class="step-lbl"><b>${s.t}</b><small>${s.s}</small></span></button></li>`).join('');
  }

  function renderAutor() {
    const el = $('#authorCard'); if (!el) return;
    el.innerHTML = `<h4>Autor de CartaLab</h4><div class="au-name">${esc(AUTOR.nombre)}</div><div class="au-aff">${esc(AUTOR.afiliacion)}</div>
      <div class="au-links">${AUTOR.enlaces.map(l => `<a href="${l.u}" target="_blank" rel="noopener" title="${esc(l.d)}">${esc(l.n)} ↗</a>`).join('')}</div>`;
  }

  function renderSide() {
    renderSteps();
    const tp = M.tipo(), w = M.palabras(), sc = M.puntaje();
    const lim = tp.palabras;
    const pct = lim ? Math.min(100, Math.round(100 * w / lim)) : 0;
    $('#sideStatus').innerHTML = `<h4>Estado de la carta</h4>
      <div class="small"><b>${esc(M.revista().abrev || M.revista().nombre)}</b></div>
      <div class="small muted">${esc(tp.nombre || '')}</div>
      <div class="small" style="margin-top:8px">Palabras: <b>${w}</b>${lim ? ' / ' + lim : ''}</div>
      ${lim ? `<div class="meter ${w > lim ? 'bad' : pct > 90 ? 'warn' : ''}"><i style="width:${pct}%"></i></div>` : ''}
      <div class="small">Referencias: <b>${st.refs.length}</b>${tp.refs != null ? ' / ' + tp.refs : ''}</div>
      <div class="small" style="margin-top:6px">Verificación: <b>${sc.pct} %</b> · ${sc.estado}</div>
      <div class="meter ${sc.bad ? 'bad' : sc.pct < 85 ? 'warn' : ''}"><i style="width:${sc.pct}%"></i></div>`;
  }

  /* ---------------- Router ---------------- */
  function go(id) { st.paso = id; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); $('#main').focus({ preventScroll: true }); }
  function render() {
    renderTop(); renderSide();
    const fn = { equipo: vEquipo, revista: vRevista, enfoque: vEnfoque, busqueda: vBusqueda, redaccion: vRedaccion, referencias: vReferencias, verificacion: vVerificacion, envio: vEnvio }[st.paso] || vEquipo;
    $('#main').innerHTML = fn() + navFoot();
    after[st.paso] && after[st.paso]();
  }
  function navFoot() {
    const i = STEPS.findIndex(s => s.id === st.paso);
    const prev = STEPS[i - 1], next = STEPS[i + 1];
    return `<div class="nav-foot">${prev ? `<button class="btn" data-step="${prev.id}">← ${prev.t}</button>` : '<span></span>'}${next ? `<button class="btn primary" data-step="${next.id}">${next.t} →</button>` : '<span></span>'}</div>`;
  }
  const head = (eb, t, p, right = '') => `<div class="page-head"><div><div class="eyebrow">${eb}</div><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</div><div class="row">${right}</div></div>`;
  const after = {};

  /* ================= 1. EQUIPO ================= */
  function vEquipo() {
    const cards = st.equipo.map((m, i) => `
      <div class="card member" style="--mc:${COLORES[i]}">
        <div class="m-head"><span class="avatar" style="background:${COLORES[i]}">${esc(iniciales(m.nombre) === '?' ? 'A' + (i + 1) : iniciales(m.nombre))}</span>
          <div><b>Autor ${i + 1}</b><div class="tiny muted">${m.rol === 'corresponsal' ? 'Autor corresponsal' : 'Coautor'}</div></div>
          <span class="spacer"></span>
          <label class="small row" style="gap:4px"><input type="radio" name="corr" data-corr="${m.id}" ${m.rol === 'corresponsal' ? 'checked' : ''}> Corresponsal</label>
        </div>
        <div class="field"><label>Nombres y apellidos</label><input class="inp" data-bind="equipo.${i}.nombre" value="${esc(m.nombre)}" placeholder="Como figurará en la carta"></div>
        <div class="grid g2">
          <div class="field"><label>Grado / profesión</label><input class="inp" data-bind="equipo.${i}.grado" value="${esc(m.grado)}" placeholder="Estudiante de Terapia Física"></div>
          <div class="field"><label>Correo</label><input class="inp" type="email" data-bind="equipo.${i}.correo" value="${esc(m.correo)}"></div>
        </div>
        <div class="field"><label>Filiación institucional</label><input class="inp" data-bind="equipo.${i}.filiacion" value="${esc(m.filiacion)}" placeholder="Facultad, universidad"></div>
        <div class="grid g2">
          <div class="field"><label>Ciudad</label><input class="inp" data-bind="equipo.${i}.ciudad" value="${esc(m.ciudad)}"></div>
          <div class="field"><label>País</label><input class="inp" data-bind="equipo.${i}.pais" value="${esc(m.pais)}"></div>
        </div>
        <div class="field"><label>ORCID <a class="tiny" href="https://orcid.org/register" target="_blank" rel="noopener">crear</a></label>
          <input class="inp ${m.orcid ? (Analysis.orcidValid(m.orcid) ? 'good' : 'bad') : ''}" data-bind="equipo.${i}.orcid" data-orcid value="${esc(m.orcid)}" placeholder="0000-0000-0000-0000">
          <span class="hint" data-orcid-msg>${m.orcid ? (Analysis.orcidValid(m.orcid) ? '✓ Dígito verificador correcto' : '✗ Formato o dígito verificador inválido') : 'Se valida el dígito verificador (ISO 7064)'}</span></div>
        <div class="lbl" style="margin:6px 0">Contribución (taxonomía CRediT)</div>
        <div class="credit-list">${CREDIT.map(c => `<label><input type="checkbox" data-credit="${i}" value="${esc(c)}" ${(m.credit || []).includes(c) ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div>
      </div>`).join('');
    return head('Paso 1', 'El equipo de autores', 'Registren a los tres integrantes. El autor corresponsal recibe la correspondencia de la revista. Cada integrante elige «Escribo yo» en la barra superior para que la app registre sus aportes.') +
      `<div class="grid g3">${cards}</div>
      <div class="grid g2" style="margin-top:14px">
        <div class="card"><h3>Cómo trabajar entre tres</h3>
          <ol class="flow">
            <li><span>El corresponsal crea el proyecto, elige la revista y pulsa <b>Compartir</b> para enviar el enlace por WhatsApp o correo.</span></li>
            <li><span>Cada integrante abre el enlace, elige su nombre en <b>Escribo yo</b> y redacta el párrafo que tiene asignado.</span></li>
            <li><span>Al terminar, cada uno pulsa <b>Compartir</b> y envía su enlace (o descarga el archivo .json desde ⋯).</span></li>
            <li><span>El corresponsal usa <b>Fusionar</b> dos veces, una por cada compañero. En cada párrafo con diferencias elige su versión, la del compañero o ambas unidas; las referencias con claves repetidas se renombran solas.</span></li>
            <li><span>El corresponsal <b>comparte la versión integrada</b> para que los tres trabajen desde el mismo texto.</span></li>
            <li><span>Los tres revisan, comentan y <b>aprueban</b> cada párrafo; luego votan si envían la carta.</span></li>
          </ol>
        </div>
        <div class="card"><h3>Declaraciones del equipo</h3>
          <div class="field"><label>Financiamiento</label><input class="inp" data-bind="financiamiento" value="${esc(st.financiamiento)}"></div>
          <div class="field"><label>Conflictos de interés</label><input class="inp" data-bind="conflictos" value="${esc(st.conflictos)}"></div>
          <div class="field"><label class="row" style="gap:6px"><input type="checkbox" data-bind-check="ia.usado" ${st.ia.usado ? 'checked' : ''}> Usamos IA generativa en la redacción o búsqueda</label>
            <input class="inp ${st.ia.usado ? '' : 'hidden'}" id="iaDet" data-bind="ia.detalle" value="${esc(st.ia.detalle)}" placeholder="Ej.: ChatGPT (OpenAI) para mejorar la redacción del párrafo 2, con revisión de los autores"></div>
          <div class="field"><label>Dirección postal del corresponsal (si la revista la pide)</label><input class="inp" data-bind="direccion" value="${esc(st.direccion)}"></div>
        </div>
      </div>`;
  }

  /* ================= 2. REVISTA ================= */
  let fArea = 'Todas', fPais = 'Todos', fQ = '';
  function vRevista() {
    const areas = ['Todas', ...new Set(REVISTAS.flatMap(r => r.areas))];
    const paises = ['Todos', ...new Set(REVISTAS.map(r => r.pais))];
    const list = REVISTAS.filter(r => (fArea === 'Todas' || r.areas.includes(fArea)) && (fPais === 'Todos' || r.pais === fPais) && (!fQ || Analysis.norm(r.nombre + ' ' + r.editorial).includes(Analysis.norm(fQ))))
      .sort((a, b) => (b.destacada ? 1 : 0) - (a.destacada ? 1 : 0) || (a.pais === 'Perú' ? -1 : 0) - (b.pais === 'Perú' ? -1 : 0));
    const sel = M.revista();
    const card = r => {
      const t = r.tipos[0];
      const ls = v => v == null ? '—' : v;
      return `<div class="j-card ${st.revistaId === r.id ? 'sel' : ''}">
        ${r.destacada ? '<span class="star badge acc">Destacada</span>' : ''}
        <div class="j-meta">${esc(r.pais)} · ${esc(r.editorial)}</div>
        <h4>${esc(r.nombre)}</h4>
        <div class="row" style="gap:4px">${r.areas.map(a => `<span class="badge">${esc(a)}</span>`).join('')}</div>
        <div class="j-stats">
          <div class="j-stat"><b>${ls(t.palabras)}</b><span>palabras</span></div>
          <div class="j-stat"><b>${ls(t.refs)}</b><span>refs.</span></div>
          <div class="j-stat"><b>${ls(t.autores)}</b><span>autores</span></div>
          <div class="j-stat"><b>${ls(t.figuras)}</b><span>tab/fig</span></div>
        </div>
        ${r.tipos.length > 1 ? `<div class="tiny muted">${r.tipos.length} tipos de carta: ${r.tipos.map(x => esc(x.nombre)).join(' · ')}</div>` : ''}
        <div class="tiny muted">${esc(r.indexacion)} · ${esc(r.cita.estilo === 'vancouver' ? 'Vancouver' : 'APA')}</div>
        <div class="row" style="margin-top:auto"><button class="btn ${st.revistaId === r.id ? 'accent' : 'primary'} sm" data-pick-journal="${r.id}">${st.revistaId === r.id ? '✓ Seleccionada' : 'Elegir'}</button><a class="btn sm" href="${r.urls.normas}" target="_blank" rel="noopener">Normas ↗</a></div>
      </div>`;
    };
    const tp = M.tipo(), f = M.formato();
    const fmtTxt = { paren: '(1)', super: '¹ superíndice', superparen: '⁽¹⁾ superíndice entre paréntesis', bracket: '[1] corchetes', apa: '(Autor, año)' };
    const detalle = `
      <div class="card" id="reqCard">
        <div class="row between"><h3>${esc(sel.nombre)} <small>· requisitos para cartas</small></h3>
          <div class="row"><button class="btn sm" data-act="editReq">Editar requisitos</button><a class="btn sm" href="${sel.urls.normas}" target="_blank" rel="noopener">Normas oficiales ↗</a>${sel.urls.actual ? `<a class="btn sm" href="${sel.urls.actual}" target="_blank" rel="noopener">Número actual ↗</a>` : ''}</div></div>
        ${sel.tipos.length > 1 ? `<div class="row" style="margin:6px 0 12px"><span class="lbl">Tipo de carta:</span>${sel.tipos.map(x => `<button class="chip ${tp.id === x.id ? 'on' : ''}" data-tipo="${x.id}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
        ${tp.pendiente && !Object.keys(st.override).length ? '<div class="note warn" style="margin-bottom:10px"><b>Límites no verificados.</b> Abre las normas oficiales y completa los valores en «Editar requisitos».</div>' : ''}
        <table class="req-table">
          <tr><th>Alcance</th><td>${esc(tp.alcance || '—')}</td></tr>
          <tr><th>Extensión máxima</th><td>${tp.palabras ? tp.palabras + ' palabras' + (tp.palabrasIncluyeRefs ? ' <span class="badge warn">incluye referencias</span>' : '') + (tp.palabrasMin ? ' (mínimo ' + tp.palabrasMin + ')' : '') : 'No especificada'}</td></tr>
          <tr><th>Referencias / autores / tablas-figuras</th><td>${tp.refs ?? 'No especifica'} / ${tp.autores ?? 'No especifica'} / ${tp.figuras ?? 'No especifica'}</td></tr>
          ${tp.resumen ? `<tr><th>Resumen</th><td>Hasta ${tp.resumen} palabras</td></tr>` : ''}
          <tr><th>Formato</th><td>${esc(f.fuente || 'Fuente no especificada (se usará Arial)')}, ${f.tamano} pt · interlineado ${f.interlineado} · márgenes sup/inf ${f.margenes.sup} cm, izq/der ${f.margenes.izq}/${f.margenes.der} cm · ${esc(f.papel)} · ${esc(f.alineacion)} · número de página ${esc(f.numPagina)}${f.numLinea ? ' · <b>numeración de líneas</b>' : ''}${f.noVerificado || f.margenesNoEspecificados ? ' <span class="badge warn">algunos valores no especificados por la revista</span>' : ''}</td></tr>
          <tr><th>Estilo de citación</th><td>${sel.cita.estilo === 'vancouver' ? 'Vancouver (ICMJE), numeradas por orden de aparición' : 'APA 7'} · en el texto: <b>${fmtTxt[M.enTexto()]}</b> ${sel.cita.verificado ? '' : '<span class="badge warn">formato en el texto no especificado; verifícalo en un número reciente</span>'}</td></tr>
          <tr><th>Documentos para el envío</th><td>${(sel.documentos || []).map(d => DOCUMENTOS[d] ? `<span class="badge teal" style="margin:2px">${esc(DOCUMENTOS[d].nombre)}</span>` : '').join(' ')}</td></tr>
          <tr><th>Notas de la revista</th><td><ul style="margin:0;padding-left:18px">${(sel.notas || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul></td></tr>
          <tr><th>Plataforma</th><td>${sel.urls.envio ? `<a href="${sel.urls.envio}" target="_blank" rel="noopener">${esc(sel.urls.envio)}</a>` : '—'}${sel.email ? ' · ' + esc(sel.email) : ''} · ISSN ${esc((sel.issn || []).join(' / '))}</td></tr>
        </table>
        <p class="tiny muted" style="margin:10px 0 0">Requisitos revisados en la página oficial el ${VERIFICADO}. Las normas cambian: confirma antes de enviar.</p>
      </div>`;
    return head('Paso 2', 'Elige la revista', 'Revistas en español que publican cartas al editor, con prioridad para las peruanas. Al elegir una, la app ajusta límites, formato, estilo de citación y documentos de envío.', `<button class="btn" data-act="customJournal">+ Otra revista</button>`) +
      detalle +
      `<div class="card" style="margin-top:14px">
        <div class="filters"><input class="inp" style="max-width:260px" placeholder="Buscar revista…" id="jq" value="${esc(fQ)}">
          ${areas.map(a => `<button class="chip ${fArea === a ? 'on' : ''}" data-farea="${esc(a)}">${esc(a)}</button>`).join('')}</div>
        <div class="filters">${paises.map(p => `<button class="chip ${fPais === p ? 'on' : ''}" data-fpais="${esc(p)}">${esc(p)}</button>`).join('')}</div>
        <div class="j-grid">${list.map(card).join('') || '<div class="empty">Sin coincidencias</div>'}</div>
      </div>`;
  }

  /* ================= 3. ENFOQUE ================= */
  let artState = { loading: false, msg: '', data: null, err: '', showAll: false };
  function vEnfoque() {
    const rv = M.revista(), tp = M.tipo();
    let body = `<div class="grid g2">
      <button class="card" style="text-align:left;cursor:pointer;${st.modo === 'respuesta' ? 'border:2px solid var(--accent)' : ''}" data-modo="respuesta">
        <div class="eyebrow">Opción A</div><h3 style="font-family:var(--serif);font-size:22px;margin:4px 0">Responder a un artículo</h3>
        <p class="muted small" style="margin:0">Comentar, complementar o discutir un artículo del último número de ${esc(rv.abrev || rv.nombre)}. Es el tipo de carta más frecuente y el que la mayoría de revistas prioriza.</p></button>
      <button class="card" style="text-align:left;cursor:pointer;margin-top:0;${st.modo === 'tema' ? 'border:2px solid var(--accent)' : ''}" data-modo="tema" ${tp.soloRespuesta ? 'disabled title="Este tipo de carta solo admite responder a un artículo"' : ''}>
        <div class="eyebrow">Opción B</div><h3 style="font-family:var(--serif);font-size:22px;margin:4px 0">Proponer un tema importante</h3>
        <p class="muted small" style="margin:0">${tp.soloRespuesta ? '<b>No disponible para «' + esc(tp.nombre) + '»</b>: elige otro tipo de carta en el paso 2.' : 'Llamar la atención sobre un problema relevante para la disciplina, con evidencia y una propuesta concreta.'}</p></button>
    </div>`;
    if (st.modo === 'respuesta') {
      const d = artState.data;
      let lista = '';
      if (artState.loading) lista = `<div class="empty"><span class="spinner"></span> ${esc(artState.msg)}</div>`;
      else if (artState.err) lista = `<div class="note warn">${esc(artState.err)} Abre el <a href="${rv.urls.actual}" target="_blank" rel="noopener">número actual</a> y pega el DOI del artículo abajo.</div>`;
      else if (d) {
        const items = artState.showAll ? d.todos : d.ultimo.items;
        lista = `<div class="row between" style="margin-bottom:8px"><div class="small"><b>Último número detectado:</b> ${d.ultimo.vol ? 'Vol. ' + esc(d.ultimo.vol) : ''} ${d.ultimo.num ? 'N.º ' + esc(d.ultimo.num) : ''} ${d.ultimo.fecha ? '· ' + esc(d.ultimo.fecha) : ''} · ${d.ultimo.items.length} artículos <span class="badge teal">${d.fuente}</span></div>
          <label class="small row" style="gap:4px"><input type="checkbox" id="showAll" ${artState.showAll ? 'checked' : ''}> Ver los ${d.todos.length} más recientes</label></div>
          <div class="art-list">${items.map((a, i) => `<div class="art ${st.articulo && st.articulo.doi && st.articulo.doi === a.doi ? 'sel' : ''}" data-art="${i}">
            <h5>${esc(a.title)}</h5><div class="a-meta">${esc((a.authors || []).slice(0, 3).map(x => x.family || x.literal).join(', '))}${(a.authors || []).length > 3 ? ' et al.' : ''} · ${esc(a.year)} ${a.volume ? '· Vol. ' + esc(a.volume) : ''}${a.issue ? '(' + esc(a.issue) + ')' : ''} ${a.oaType ? '· ' + esc(a.oaType) : ''} ${a.doi ? '· <span class="mono">' + esc(a.doi) + '</span>' : ''}</div></div>`).join('')}</div>`;
      } else lista = `<div class="empty">Pulsa «Cargar último número» para listar los artículos publicados más recientemente.</div>`;
      const a = st.articulo;
      body += `<div class="grid g2" style="margin-top:14px">
        <div class="card"><div class="row between"><h3>Artículos del último número</h3><button class="btn accent sm" data-act="loadIssue">${d ? 'Recargar' : 'Cargar último número'}</button></div>
          <p class="small muted" style="margin-top:0">${rv.id === 'rpmesp' ? '<b>RPMESP:</b> solo artículos originales u originales breves del último número.' : rv.id === 'hm' ? '<b>Horizonte Médico:</b> artículos de los dos últimos números.' : 'Consulta datos abiertos de OpenAlex/Crossref. Si la revista aún no indexó el número más reciente, usa el DOI manual.'}</p>
          ${lista}
          <div class="row" style="margin-top:10px"><input class="inp" id="artDoi" placeholder="…o pega el DOI del artículo (10.xxxx/…)" style="flex:1"><button class="btn sm" data-act="artDoi">Usar DOI</button></div>
        </div>
        <div class="card"><h3>Artículo seleccionado</h3>
          ${a ? `<div class="small muted">${esc((a.authors || []).map(x => x.family || x.literal).slice(0, 6).join(', '))} · ${esc(a.journal)} · ${esc(a.year)}</div>
            <h4 style="font-family:var(--serif);font-size:19px;margin:6px 0 10px">${esc(a.title)}</h4>
            <div class="row" style="margin-bottom:10px"><span class="r-key mono" style="background:var(--tok);padding:2px 6px;border-radius:4px">[@${esc(a.key)}]</span>${a.doi ? `<a class="btn sm" href="https://doi.org/${esc(a.doi)}" target="_blank" rel="noopener">Abrir texto completo ↗</a>` : ''}<button class="btn sm" data-act="skeleton">Crear esqueleto de la carta</button></div>
            ${a.abstract ? `<div class="lbl">Resumen</div><div class="abstract">${esc(a.abstract)}</div>` : '<div class="note warn">Sin resumen disponible en la API. Lee el artículo completo antes de escribir.</div>'}
            <div class="note" style="margin-top:12px"><b>Lectura crítica guiada.</b> Antes de redactar, respondan: ¿la pregunta está clara? ¿el diseño responde a la pregunta? ¿hay sesgos o variables no controladas? ¿los resultados justifican las conclusiones? ¿qué aporta la literatura latinoamericana que el artículo no consideró?</div>`
        : '<div class="empty">Ningún artículo seleccionado.</div>'}
        </div></div>`;
    }
    if (st.modo === 'tema') {
      const t = st.tema;
      body += `<div class="grid g2" style="margin-top:14px">
        <div class="card"><h3>Banco de temas <small>· haz clic para usar</small></h3>
          ${TEMAS.map(g => `<details class="acc" ${g.area === t.area ? 'open' : ''}><summary>${esc(g.area)}</summary><div class="acc-body">${g.items.map(x => `<button class="cx" style="display:block;text-align:left;width:100%" data-tema="${esc(g.area)}|${esc(x)}">${esc(x)}</button>`).join('')}</div></details>`).join('')}
          <p class="tiny muted">Un buen tema es actual, controversial o desatendido, y relevante para los lectores de la revista elegida.</p>
        </div>
        <div class="card"><h3>Planificador del argumento</h3>
          <div class="field"><label>Tema</label><input class="inp" data-bind="tema.enunciado" value="${esc(t.enunciado)}"></div>
          <div class="field"><label>Problema: ¿qué está pasando y por qué importa?</label><textarea class="inp" data-bind="tema.problema">${esc(t.problema)}</textarea></div>
          <div class="field"><label>Tesis: nuestra posición en una oración</label><textarea class="inp" data-bind="tema.posicion" placeholder="Consideramos que…">${esc(t.posicion)}</textarea></div>
          <div class="field"><label>Evidencia clave (2–3 estudios)</label><textarea class="inp" data-bind="tema.evidencia">${esc(t.evidencia)}</textarea></div>
          <div class="field"><label>Propuesta concreta</label><textarea class="inp" data-bind="tema.propuesta" placeholder="Proponemos…">${esc(t.propuesta)}</textarea></div>
          <button class="btn sm" data-act="skeleton">Crear esqueleto de la carta</button>
        </div></div>`;
    }
    if (st.modo) body += `<div class="card" style="margin-top:14px"><h3>Título de la carta</h3>
        <div class="grid g2"><div class="field"><label>Título en español</label><input class="inp" data-bind="titulo" value="${esc(st.titulo)}" placeholder="Que anticipe su aporte, no solo el tema"><span class="hint">${Analysis.words(st.titulo)} palabras · sugerido ≤ 20, sin siglas ni signos de exclamación.</span></div>
        <div class="field"><label>Título en inglés (opcional; algunas revistas lo piden)</label><input class="inp" data-bind="tituloEn" value="${esc(st.tituloEn)}"></div></div>
        <div class="field"><label>¿Por qué interesa a los lectores? (se usa en la carta de presentación)</label><input class="inp" data-bind="tema.relevancia" value="${esc(st.tema.relevancia)}" placeholder="aporta evidencia regional sobre…"></div>
      </div>`;
    return head('Paso 3', 'Enfoque de la carta', 'Decidan si responderán a un artículo reciente o si propondrán un tema. La elección define el primer párrafo y la cita principal.') + body;
  }

  /* ================= 4. BÚSQUEDA ================= */
  function vBusqueda() {
    const b = st.busqueda, eq = M.ecuacion(), q = encodeURIComponent(eq || '');
    const base = it => `<div class="row between" style="padding:6px 0;border-bottom:1px dashed var(--line-2)"><div><b class="small">${esc(it.n)}</b><div class="tiny muted">${esc(it.d)}</div></div><div class="row">${it.q && eq ? `<a class="btn sm accent" target="_blank" rel="noopener" href="${it.q}${q}">Buscar ↗</a>` : ''}<a class="btn sm" target="_blank" rel="noopener" href="${it.u}">Abrir</a></div></div>`;
    return head('Paso 4', 'Búsqueda de evidencia', 'Ordenen la búsqueda: pregunta → descriptores → ecuación → bases en orden → selección → verificación. Registren cada búsqueda en la bitácora; aparecerá en el informe.') +
      `<div class="card"><h3>Ruta de búsqueda</h3><div class="grid g3">${BUSQUEDA.pasos.map((p, i) => `<div><div class="row" style="gap:8px"><span class="step-num" style="background:var(--ink);color:#fff;border-color:var(--ink)">${i + 1}</span><b>${esc(p.t)}</b></div><p class="small muted" style="margin:6px 0 0">${esc(p.d)}</p></div>`).join('')}</div></div>
      <div class="grid g2" style="margin-top:14px">
        <div class="card"><h3>Constructor de la ecuación <small>· separa sinónimos con comas</small></h3>
          <div class="field"><label>P · Población / problema</label><input class="inp" data-bind="busqueda.p" value="${esc(b.p)}" placeholder="adulto mayor, anciano, older adults"></div>
          <div class="field"><label>I · Intervención / exposición</label><input class="inp" data-bind="busqueda.i" value="${esc(b.i)}" placeholder="realidad virtual, virtual reality"></div>
          <div class="field"><label>C · Comparación (opcional)</label><input class="inp" data-bind="busqueda.c" value="${esc(b.c)}"></div>
          <div class="field"><label>O · Resultado / desenlace</label><input class="inp" data-bind="busqueda.o" value="${esc(b.o)}" placeholder="caídas, accidental falls"></div>
          <div class="lbl">Ecuación generada</div>
          <div class="conv-out mono" id="eqOut" style="font-family:var(--mono);font-size:13px">${esc(eq) || '<span class="muted">Completa al menos dos conceptos.</span>'}</div>
          <div class="row" style="margin-top:8px"><button class="btn sm" data-act="copyEq">Copiar</button><a class="btn sm" href="https://decs.bvsalud.org/es/" target="_blank" rel="noopener">DeCS ↗</a><a class="btn sm" href="https://meshb.nlm.nih.gov/search" target="_blank" rel="noopener">MeSH ↗</a></div>
          <p class="tiny muted">Tip: incluye términos en español e inglés; LILACS y SciELO indexan ambos idiomas.</p>
        </div>
        <div class="card"><h3>Bases de datos <small>· en orden sugerido</small></h3>
          ${BUSQUEDA.bases.map(g => `<details class="acc" ${g.grupo === 'Biomedicina general' ? 'open' : ''}><summary>${esc(g.grupo)}</summary><div class="acc-body">${g.items.map(base).join('')}</div></details>`).join('')}
        </div>
      </div>
      <div class="grid g2" style="margin-top:14px">
        <div class="card"><h3>IA para buscar <small>· úsala para explorar, no para citar</small></h3>
          ${BUSQUEDA.ia.map(x => `<div style="padding:7px 0;border-bottom:1px dashed var(--line-2)"><div class="row between"><b class="small">${esc(x.n)}</b><a class="btn sm" href="${x.u}" target="_blank" rel="noopener">Abrir ↗</a></div><div class="tiny">${esc(x.d)}</div><div class="tiny" style="color:var(--warn)">⚠ ${esc(x.ojo)}</div></div>`).join('')}
          <div class="note warn" style="margin-top:10px"><b>Reglas de oro</b><ul style="margin:4px 0 0;padding-left:18px">${BUSQUEDA.reglasIA.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
        </div>
        <div class="card"><h3>Gestores y verificación</h3>
          ${BUSQUEDA.gestores.map(x => `<div class="row between" style="padding:6px 0;border-bottom:1px dashed var(--line-2)"><div><b class="small">${esc(x.n)}</b><div class="tiny muted">${esc(x.d)}</div></div><a class="btn sm" href="${x.u}" target="_blank" rel="noopener">Abrir ↗</a></div>`).join('')}
          <h3 style="margin-top:16px">Bitácora de búsqueda</h3>
          <table class="open"><thead><tr><th>Base</th><th>Ecuación / filtros</th><th>Result.</th><th>Selec.</th><th></th></tr></thead><tbody>
            ${b.registros.map((r, i) => `<tr><td>${esc(r.base)}</td><td class="tiny mono">${esc(r.cadena)}</td><td>${esc(r.res)}</td><td>${esc(r.sel)}</td><td><button class="btn ghost sm" data-delreg="${i}">✕</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted small">Sin registros</td></tr>'}
          </tbody></table>
          <div class="grid g4" style="margin-top:8px;grid-template-columns:1.1fr 2fr .7fr .7fr">
            <input class="inp" id="rgBase" placeholder="Base" list="basesList"><input class="inp" id="rgCad" placeholder="Ecuación y filtros" value="${esc(eq)}"><input class="inp" id="rgRes" placeholder="N.º" type="number"><input class="inp" id="rgSel" placeholder="Sel." type="number">
          </div>
          <datalist id="basesList">${BUSQUEDA.bases.flatMap(g => g.items).map(x => `<option value="${esc(x.n)}">`).join('')}</datalist>
          <button class="btn sm primary" style="margin-top:8px" data-act="addReg">Agregar a la bitácora</button>
          <h3 style="margin-top:16px">¿Seleccionaste un artículo? Guárdalo ya</h3>
          <div class="row"><input class="inp" id="bqRef" style="flex:1" placeholder="DOI o PMID del artículo seleccionado"><button class="btn sm accent" data-act="bqAddRef">Guardar en Referencias</button></div>
          <p class="tiny muted">${st.refs.length} referencia(s) guardada(s). En la Redacción las unirás a cada oración con «❝ Citar».</p>
        </div>
      </div>`;
  }

  /* ================= 5. REDACCIÓN ================= */
  let plain = false;
  function vRedaccion() {
    const tp = M.tipo();
    const nAct = st.parrafos.length;
    return head('Paso 6', 'Redacción colaborativa', 'Cada ventana es un párrafo. La app colorea la oración principal, las subsidiarias, las que llevan cita y la oración final o conectora. Aquí se <b>une cada cita a su referencia</b>: coloca el cursor donde termina la afirmación y pulsa «❝ Citar».',
      `<button class="btn" data-act="togglePlain">${plain ? 'Ver colores' : 'Ocultar colores'}</button><button class="btn" data-act="preview">Vista previa</button>`) +
      `<div class="card" style="position:sticky;top:64px;z-index:20;padding:12px 16px"><div class="stat-strip" id="statStrip"></div></div>
      <div class="letter-sheet" style="margin-top:14px">
        <div class="legend" style="margin-bottom:14px">${['principal', 'subsidiaria', 'cita', 'final'].map(k => `<span class="lg ${k}" title="${esc(TIPOS_ORACION[k].desc)}"><i></i>${TIPOS_ORACION[k].nombre}</span>`).join('')}<span class="lg tok"><i></i>Cita [@clave]</span></div>
        <div class="field"><label>Título</label><input class="inp" style="font-family:var(--serif);font-size:18px;font-weight:600" data-bind="titulo" value="${esc(st.titulo)}" placeholder="Título de la carta"></div>
        ${tp.resumen ? `<div class="field"><label>Resumen (hasta ${tp.resumen} palabras)</label><textarea class="inp" data-bind="resumen">${esc(st.resumen)}</textarea></div>` : ''}
        <div class="row"><div class="field" style="flex:1"><label>Saludo</label><input class="inp" style="font-family:var(--serif)" data-bind="saludo" value="${esc(st.saludo)}"></div>
          <div class="field" style="width:150px"><label>Tablas/figuras</label><input class="inp" type="number" min="0" data-bind-num="figuras" value="${st.figuras || 0}"></div></div>
        <div id="paras">${st.parrafos.map((p, i) => paraHTML(p, i)).join('')}</div>
        <div class="row" style="margin-top:14px">${nAct < 4 ? '<button class="btn" data-act="addPar">+ Agregar párrafo</button>' : ''}${nAct > 2 ? '<button class="btn ghost danger" data-act="delPar">Quitar último párrafo</button>' : ''}<span class="tiny muted">La carta admite hasta cuatro párrafos.</span></div>
      </div>`;
  }

  function paraHTML(p, i) {
    const fn = FUNCIONES_PARRAFO.find(f => f.id === p.funcion) || FUNCIONES_PARRAFO[0];
    const oi = st.equipo.findIndex(m => m.id === p.owner);
    return `<section class="para ${plain ? 'plain' : ''}" data-pidx="${i}">
      <div class="para-head"><span class="para-num">${i + 1}</span>
        <div style="flex:1;min-width:200px"><select class="inp" style="padding:3px 6px;font-weight:700;width:auto" data-pfun="${i}">${FUNCIONES_PARRAFO.map(f => `<option value="${f.id}" ${f.id === p.funcion ? 'selected' : ''}>${esc(f.nombre)}</option>`).join('')}</select>
          <div class="p-guide">${esc(fn.guia)}</div></div>
        <label class="small row" style="gap:6px">Responsable <select class="inp" style="padding:3px 6px;width:auto;border-left:4px solid ${COLORES[oi] || '#999'}" data-powner="${i}">${st.equipo.map((m, k) => `<option value="${m.id}" ${m.id === p.owner ? 'selected' : ''}>${esc(m.nombre || 'Integrante ' + (k + 1))}</option>`).join('')}</select></label>
      </div>
      <div class="para-tools">
        <div class="dropdown"><button class="btn sm" data-dd="cite-${i}">❝ Citar ▾</button><div class="dd-menu hidden" id="dd-cite-${i}"></div></div>
        <div class="dropdown"><button class="btn sm" data-dd="conn-${i}">⇄ Conectores ▾</button><div class="dd-menu hidden" id="dd-conn-${i}"></div></div>
        <button class="btn sm" data-syn="${i}" title="Selecciona una palabra y pulsa">≈ Sinónimos de la selección</button>
        <button class="btn sm" data-ejemplo="${i}" title="Insertar una frase de inicio">✎ Frase modelo</button>
        <span class="spacer"></span><span class="tiny muted" data-pwords="${i}"></span>
      </div>
      <div class="hl-wrap"><div class="hl-back" data-back="${i}"></div><textarea class="hl-area" data-par="${i}" spellcheck="true" lang="es" placeholder="${esc(fn.ejemplo)}">${esc(p.texto)}</textarea></div>
      <div class="pchecks" data-pchecks="${i}"></div>
      <div class="plinks" data-plinks="${i}"></div>
      <div class="smap" data-smap="${i}"></div>
      <div class="para-foot"><div class="approvals" data-appr="${i}"></div><span class="spacer"></span><button class="btn ghost sm" data-togglecmt="${i}">💬 Comentarios (${p.coment.length})</button></div>
      <div class="comments hidden" data-cmts="${i}"></div>
    </section>`;
  }

  function hlHTML(text, ss) {
    let html = '', pos = 0;
    const tokWrap = s => esc(s).replace(/\[@[^\]]*\]/g, m => `<span class="tok">${m}</span>`);
    ss.forEach(s => {
      html += tokWrap(text.slice(pos, s.start));
      html += `<mark class="${s.tipo}">${tokWrap(text.slice(s.start, s.end))}</mark>`;
      pos = s.end;
    });
    html += tokWrap(text.slice(pos));
    return html + '\n ';
  }

  function updatePara(i) {
    const p = st.parrafos[i];
    const ta = document.querySelector(`[data-par="${i}"]`);
    if (!ta) return;
    const act = M.parrafosActivos();
    const ai = act.indexOf(p);
    const an = Analysis.paragraph(Object.assign({}, p, { requiereArticulo: st.modo === 'respuesta' && ai === 0 }), ai < 0 ? i : ai, Math.max(act.length, 1));
    document.querySelector(`[data-back="${i}"]`).innerHTML = hlHTML(p.texto, an.ss);
    ta.style.height = 'auto'; ta.style.height = Math.max(150, ta.scrollHeight) + 'px';
    document.querySelector(`[data-pwords="${i}"]`).textContent = an.w + ' palabras · ' + an.ss.length + ' oraciones';
    document.querySelector(`[data-pchecks="${i}"]`).innerHTML = an.checks.map(c => `<span class="badge ${c.lvl}">${c.ok ? '✓' : c.lvl === 'bad' ? '✗' : '!'} ${esc(c.m)}</span>`).join('') +
      (an.ss.length ? `<span class="badge">Persona: ${an.persona.plural ? '1.ª plural ×' + an.persona.plural : ''}${an.persona.singular ? ' · 1.ª singular ×' + an.persona.singular : ''}${an.persona.impersonal ? ' · impersonal ×' + an.persona.impersonal : ''}${!an.persona.plural && !an.persona.singular && !an.persona.impersonal ? '3.ª persona' : ''}</span>` : '');
    document.querySelector(`[data-smap="${i}"]`).innerHTML = an.ss.length ? an.ss.map((s, k) => `<div class="smap-row">
        <button class="stype ${s.tipo}" data-cycle="${i}|${esc(s.key)}|${s.tipo}" title="Clic para cambiar el tipo">${TIPOS_ORACION[s.tipo].corto}<small>${s.manual ? 'manual · ' : 'auto · '}${s.words} pal.</small></button>
        <div class="stext">${esc(s.text).replace(/\[@[^\]]*\]/g, m => `<span class="r-key">${m}</span>`)}</div>
        <div class="sflags">${s.flags.map(f => `<span class="badge ${f.t}">${esc(f.m)}</span>`).join('')}${s.citas.length ? `<span class="badge acc">${s.citas.length} cita</span>` : ''}</div></div>`).join('')
      : '<div class="tiny muted">Escribe el párrafo: la primera oración será la principal, la última la final y las intermedias, subsidiarias.</div>';
    renderAppr(i);
    renderLinks();
    renderStats();
  }

  /* Panel de unión cita ↔ referencia (los números dependen de todos los párrafos) */
  function renderLinks() {
    const ctx = M.citeCtx();
    st.parrafos.forEach((p, i) => {
      const el = document.querySelector(`[data-plinks="${i}"]`); if (!el) return;
      const keys = [...new Set(Analysis.citKeys(p.texto))];
      const lbl = n => M.estilo() === 'apa' ? '' : ({ paren: '(' + n + ')', super: n, superparen: '(' + n + ')', bracket: '[' + n + ']' })[M.enTexto()] || '(' + n + ')';
      el.innerHTML = '<b class="tiny">Citas unidas:</b> ' + (keys.length ? keys.map(k => {
        const r = ctx.byKey[k];
        if (!r) return `<span class="link bad" title="Esta clave no existe en Referencias">[@${esc(k)}] → ✗ sin referencia: agrégala en el paso 5 o corrige la clave</span>`;
        const a = r.authors && r.authors[0] ? (r.authors[0].family || r.authors[0].literal) : (r.org || '');
        return `<span class="link ok" title="${esc(Refs.toText(Refs.format(r, M.estilo())))}">[@${esc(k)}] → <b>${M.estilo() === 'apa' ? '(' + esc(Refs.apaInText(r)) + ')' : esc(lbl(ctx.num[k]))}</b> ${esc(a)}${r.authors && r.authors.length > 1 ? ' et al.' : ''}, ${esc(r.year || 's.f.')}</span>`;
      }).join('') : '<span class="tiny muted">ninguna. Coloca el cursor al final de la afirmación y usa «❝ Citar» para unirla a su referencia.</span>');
      const back = document.querySelector(`[data-back="${i}"]`);
      if (back) back.querySelectorAll('.tok').forEach(t => { const ks = Analysis.citKeys(t.textContent); t.classList.toggle('bad', ks.some(k => !ctx.byKey[k])); });
    });
  }

  function renderAppr(i) {
    const p = st.parrafos[i];
    const h = hash(p.texto);
    const el = document.querySelector(`[data-appr="${i}"]`);
    if (!el) return;
    el.innerHTML = '<span class="tiny muted">Aprobación:</span>' + st.equipo.map((m, k) => {
      const on = p.aprob[m.id] === h, old = p.aprob[m.id] && !on;
      return `<button class="appr ${on ? 'on' : ''}" data-approve="${i}|${m.id}" ${m.id !== st.yo ? 'disabled title="Solo ' + esc(M.nombre(m.id)) + ' puede aprobar"' : 'title="Aprobar esta versión"'}><span class="avatar" style="background:${COLORES[k]}">${esc(iniciales(m.nombre) === '?' ? 'A' + (k + 1) : iniciales(m.nombre))}</span>${on ? 'Aprobado' : old ? 'Cambió' : 'Pendiente'}</button>`;
    }).join('');
  }

  function renderStats() {
    const el = $('#statStrip'); if (!el) return;
    const met = M.metricas(), tp = M.tipo();
    const lim = tp.palabras;
    const cls = lim ? (met.palabras > lim ? 'bad' : met.palabras > lim * 0.9 ? 'warn' : 'ok') : '';
    el.innerHTML = `<div class="stat ${cls}"><b>${met.palabras}${lim ? '<small style="font-size:14px;color:var(--muted)">/' + lim + '</small>' : ''}</b><span>Palabras${tp.palabrasIncluyeRefs ? ' (con refs.)' : ''}</span></div>
      <div class="stat ${tp.refs != null && st.refs.length > tp.refs ? 'bad' : ''}"><b>${M.orden().length}<small style="font-size:14px;color:var(--muted)">/${st.refs.length}${tp.refs != null ? ' (máx ' + tp.refs + ')' : ''}</small></b><span>Citadas / refs.</span></div>
      <div class="stat"><b>${met.oraciones}</b><span>Oraciones</span></div>
      <div class="stat ${met.promedio > 28 ? 'warn' : ''}"><b>${met.promedio}</b><span>Pal./oración</span></div>
      <div class="stat ${met.estructura >= 85 ? 'ok' : 'warn'}"><b>${met.estructura}%</b><span>Estructura</span></div>
      <div class="stat"><b>${met.conectores}</b><span>Conectores</span></div>
      <span class="spacer"></span>
      <span class="badge">${esc(M.revista().abrev || '')} · citas ${({ paren: '(1)', super: '¹', superparen: '⁽¹⁾', bracket: '[1]', apa: '(Autor, año)' })[M.enTexto()]}</span>`;
    renderSide();
  }

  function renderComments(i) {
    const p = st.parrafos[i];
    const el = document.querySelector(`[data-cmts="${i}"]`); if (!el) return;
    el.innerHTML = p.coment.map(c => { const k = st.equipo.findIndex(m => m.id === c.q); return `<div class="cmt"><span class="avatar" style="background:${COLORES[k] || '#888'}">${esc(iniciales(M.nombre(c.q)))}</span><div class="cmt-body"><b class="small">${esc(M.nombre(c.q))}</b> <span class="tiny muted">${esc(c.f)}</span><div>${esc(c.t)}</div></div></div>`; }).join('') +
      `<div class="row"><input class="inp" style="flex:1" placeholder="Comentario para el equipo (como ${esc(M.nombre(st.yo))})" data-cmtin="${i}"><button class="btn sm primary" data-addcmt="${i}">Enviar</button></div>`;
  }

  after.redaccion = () => {
    st.parrafos.forEach((p, i) => updatePara(i));
    renderStats();
  };

  /* ================= 6. REFERENCIAS ================= */
  function vReferencias() {
    const fr = M.referenciasFormateadas();
    const num = M.citeCtx().num;
    return head('Paso 5', 'Referencias', 'Guarden aquí las fuentes que seleccionaron en la búsqueda, antes de redactar. Cada referencia recibe una clave [@Apellido2024] que luego se coloca en el párrafo para unir la cita con su referencia.',
      `<button class="btn" data-act="copyRefs">Copiar lista</button>`) +
      `<div class="card" style="margin-bottom:14px"><h3>¿En qué momento se une una cita a su referencia?</h3>
        <ol class="flow">
          <li><span><b>Paso 5 · Referencias (aquí).</b> Guardas la fuente por DOI, PMID o texto. La app la verifica en Crossref/OpenAlex y le asigna una <b>clave</b>, p. ej. <span class="r-key">[@Perez2025]</span>. El artículo elegido en «Enfoque» ya se guardó solo.</span></li>
          <li><span><b>Paso 6 · Redacción: aquí ocurre la unión.</b> En cada oración que necesita respaldo, colocas el cursor al final de la afirmación y eliges la fuente en <b>❝ Citar</b>. La clave queda dentro del texto y, debajo del párrafo, el panel <b>Citas unidas</b> muestra a qué referencia y con qué número quedó enlazada.</span></li>
          <li><span><b>Automático.</b> En la vista previa y al exportar, cada clave se convierte en ${M.estilo() === 'apa' ? '(Autor, año)' : 'su número según el orden de <i>primera aparición</i>'} con el formato de ${esc(M.revista().abrev || M.revista().nombre)} (${({ paren: '(1)', super: '¹', superparen: '⁽¹⁾', bracket: '[1]', apa: '(Autor, año)' })[M.enTexto()]}); la lista final se ordena sola.</span></li>
          <li><span><b>Paso 7 · Verificación.</b> Se comprueba que toda clave tenga su referencia y que toda referencia esté citada al menos una vez.</span></li>
        </ol></div>
      <div class="grid g2">
        <div class="card"><h3>Agregar referencia</h3>
          <div class="field"><label>DOI, PMID, enlace o referencia completa en cualquier estilo</label><textarea class="inp" id="refIn" placeholder="10.1016/j.physio.2020.01.001 · PMID 31234567 · o pega una cita en APA/Vancouver"></textarea></div>
          <div class="row"><button class="btn primary" data-act="refAdd">Buscar y agregar</button><button class="btn" data-act="refManual">Ingresar manualmente</button></div>
          <div id="refCands" style="margin-top:8px"></div>
        </div>
        <div class="card" id="convCard">${converterHTML('pg')}</div>
      </div>
      <div class="card" style="margin-top:14px"><div class="row between"><h3>Lista de referencias <small>· ${esc(M.estilo() === 'apa' ? 'APA 7, orden alfabético' : 'Vancouver, orden de aparición')}</small></h3><span class="small muted">${st.refs.length}${M.tipo().refs != null ? ' de ' + M.tipo().refs + ' permitidas' : ''}</span></div>
        ${fr.length ? fr.map((x, i) => `<div class="ref"><div class="r-n">${M.estilo() === 'apa' ? '•' : (num[x.r.key] ? num[x.r.key] + '.' : '—')}</div>
          <div><div class="r-txt">${Refs.toHTML(x.seg)}</div><div class="row" style="margin-top:4px"><span class="r-key">[@${esc(x.r.key)}]</span>${num[x.r.key] ? '<span class="badge ok">unida en ' + citadaEn(x.r.key) + '</span>' : '<span class="badge warn">aún no unida a ninguna oración</span>'}${x.r.doi ? '' : '<span class="badge warn">sin DOI</span>'}</div></div>
          <div class="row"><button class="btn sm" data-refedit="${x.r.id}">Editar</button><button class="btn ghost sm danger" data-refdel="${x.r.id}">✕</button></div></div>`).join('') : '<div class="empty">Aún no hay referencias.</div>'}
      </div>`;
  }

  function citadaEn(key) {
    return st.parrafos.map((p, i) => Analysis.citKeys(p.texto).includes(key) ? 'P' + (i + 1) : null).filter(Boolean).join(', ');
  }

  function converterHTML(sfx) {
    return `<h3>Conversor de citas <small>· al estilo que elijas</small></h3>
      <div class="field"><label>Pega una referencia (cualquier estilo) o un DOI</label><textarea class="inp" id="cvIn-${sfx}" placeholder="García-López M, Ruiz A. Título… 2021;12(3):45-52."></textarea></div>
      <div class="row"><select class="inp" id="cvSty-${sfx}" style="width:auto"><option value="rev">Estilo de la revista (${M.estilo() === 'apa' ? 'APA 7' : 'Vancouver'})</option><option value="vancouver">Vancouver (ICMJE/NLM)</option><option value="apa">APA 7.ª ed.</option></select>
        <button class="btn primary sm" data-conv="${sfx}">Convertir</button></div>
      <div id="cvRes-${sfx}" style="margin-top:10px"></div>
      <p class="tiny muted">Busca la referencia en Crossref (DOI o búsqueda bibliográfica) y la reescribe con los metadatos oficiales; así se evitan errores de transcripción.</p>`;
  }

  async function convert(sfx) {
    const txt = ($('#cvIn-' + sfx) || {}).value || '';
    const out = $('#cvRes-' + sfx);
    if (!txt.trim()) return;
    const sty = $('#cvSty-' + sfx).value === 'rev' ? M.estilo() : $('#cvSty-' + sfx).value;
    out.innerHTML = '<span class="spinner"></span> Buscando…';
    try {
      let cands;
      const doi = Refs.findDOI(txt);
      if (doi) cands = [await Refs.byDOI(doi)];
      else if (/^\s*(pmid:?\s*)?\d{6,9}\s*$/i.test(txt)) cands = [await Refs.byPMID(txt.replace(/\D/g, ''))];
      else cands = await Refs.search(txt, 4);
      if (!cands.length) { out.innerHTML = '<div class="note warn">Sin coincidencias. Ingrésala manualmente.</div>'; return; }
      out.innerHTML = cands.map((r, k) => `<div class="cand"><div class="tiny muted">${k === 0 ? 'Mejor coincidencia' : 'Alternativa ' + k}</div><div class="conv-out" style="margin:4px 0">${Refs.toHTML(Refs.format(r, sty))}</div>
        <div class="tiny muted" style="margin-bottom:4px">En el texto: ${sty === 'apa' ? '(' + esc(Refs.apaInText(r)) + ')' : 'número según orden de aparición, p. ej. ' + ({ paren: '(1)', super: '¹', superparen: '⁽¹⁾', bracket: '[1]', apa: '(1)' })[M.enTexto()]}</div>
        <div class="row"><button class="btn sm" data-copyconv="${k}">Copiar</button><button class="btn sm accent" data-addconv="${k}">Agregar a referencias</button></div></div>`).join('');
      out._cands = cands; out._sty = sty;
    } catch (e) { out.innerHTML = '<div class="note warn">No se pudo consultar Crossref/OpenAlex (' + esc(e.message) + '). Revisa la conexión o ingresa la referencia manualmente.</div>'; }
  }

  function addRef(r) {
    if (r.doi && st.refs.some(x => x.doi && x.doi === r.doi)) { toast('Esa referencia ya está en la lista'); return st.refs.find(x => x.doi === r.doi); }
    r.id = r.id || Refs.uid();
    r.key = Refs.makeKey(r, st.refs);
    delete r.abstract;
    st.refs.push(r);
    log('agregó la referencia ' + r.key);
    save(); toast('Referencia agregada: [@' + r.key + ']');
    return r;
  }

  function refModal(r) {
    const isNew = !r;
    r = r || { id: Refs.uid(), type: 'article', authors: [], title: '', journal: '', journalAbbrev: '', year: '', volume: '', issue: '', pages: '', doi: '', url: '' };
    const autores = (r.authors || []).map(a => a.literal || (a.family + (a.given ? ', ' + a.given : ''))).join('\n');
    modal(isNew ? 'Nueva referencia' : 'Editar referencia', `
      <div class="grid g2"><div class="field"><label>Tipo</label><select class="inp" id="rf-type">${[['article', 'Artículo de revista'], ['book', 'Libro'], ['chapter', 'Capítulo de libro'], ['web', 'Página web / documento']].map(([v, l]) => `<option value="${v}" ${r.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label>Año</label><input class="inp" id="rf-year" value="${esc(r.year)}"></div></div>
      <div class="field"><label>Autores (uno por línea: Apellido, Nombres) — o institución</label><textarea class="inp" id="rf-auth" rows="4">${esc(autores || r.org || '')}</textarea></div>
      <div class="field"><label>Título</label><input class="inp" id="rf-title" value="${esc(r.title)}"></div>
      <div class="grid g2"><div class="field"><label>Revista / libro contenedor</label><input class="inp" id="rf-jour" value="${esc(r.journal || r.container || '')}"></div>
      <div class="field"><label>Abreviatura NLM <a class="tiny" href="https://www.ncbi.nlm.nih.gov/nlmcatalog/journals" target="_blank" rel="noopener">buscar</a></label><input class="inp" id="rf-abbr" value="${esc(r.journalAbbrev)}"></div></div>
      <div class="grid g4"><div class="field"><label>Volumen</label><input class="inp" id="rf-vol" value="${esc(r.volume)}"></div><div class="field"><label>Número</label><input class="inp" id="rf-iss" value="${esc(r.issue)}"></div><div class="field"><label>Páginas</label><input class="inp" id="rf-pag" value="${esc(r.pages)}"></div><div class="field"><label>Editorial</label><input class="inp" id="rf-pub" value="${esc(r.publisher)}"></div></div>
      <div class="grid g2"><div class="field"><label>DOI</label><input class="inp" id="rf-doi" value="${esc(r.doi)}"></div><div class="field"><label>URL</label><input class="inp" id="rf-url" value="${esc(r.url)}"></div></div>`,
      [{ t: 'Cancelar' }, {
        t: 'Guardar', cls: 'primary', fn: () => {
          const lines = $('#rf-auth').value.split('\n').map(s => s.trim()).filter(Boolean);
          const authors = lines.map(l => l.includes(',') ? { family: l.split(',')[0].trim(), given: l.split(',').slice(1).join(',').trim() } : (lines.length === 1 && l.split(/\s+/).length > 3 ? { literal: l } : Refs.splitName(l)));
          Object.assign(r, { type: $('#rf-type').value, year: $('#rf-year').value.trim(), authors, title: $('#rf-title').value.trim(), journal: $('#rf-jour').value.trim(), container: $('#rf-jour').value.trim(), journalAbbrev: $('#rf-abbr').value.trim(), volume: $('#rf-vol').value.trim(), issue: $('#rf-iss').value.trim(), pages: $('#rf-pag').value.trim(), publisher: $('#rf-pub').value.trim(), doi: (Refs.findDOI($('#rf-doi').value) || '').toLowerCase(), url: $('#rf-url').value.trim() });
          if (isNew) addRef(r); else { save(); }
          render();
        }
      }]);
  }

  /* ================= 7. VERIFICACIÓN ================= */
  function vVerificacion() {
    const v = verificacion(), sc = M.puntaje();
    const color = sc.bad ? 'var(--bad)' : sc.pct < 85 ? 'var(--warn)' : 'var(--ok)';
    const ico = { ok: '✓', warn: '!', bad: '✗', info: 'i' };
    return head('Paso 7', 'Verificación de requisitos', 'Revisión automática contra las normas de ' + esc(M.revista().nombre) + ' y las buenas prácticas de redacción. Corrijan los puntos en rojo antes de decidir el envío.') +
      `<div class="card"><div class="big-score"><div class="ring" style="--p:${sc.pct};--rc:${color}"><div><b>${sc.pct}%</b><span>${sc.ok}/${sc.total}</span></div></div>
        <div><h3 style="font-family:var(--serif);font-size:24px">${sc.estado}</h3><p class="muted" style="margin:4px 0">${sc.bad ? sc.bad + ' requisito(s) obligatorio(s) sin cumplir.' : 'No hay requisitos obligatorios pendientes.'} El formato tipográfico se aplica solo al exportar.</p>
        <div class="row"><button class="btn" data-step="redaccion">Volver a redactar</button><button class="btn primary" data-step="envio">Preparar envío →</button></div></div></div></div>
      <div class="card">${v.map(c => `<div class="check"><span class="ico ${c.s}">${ico[c.s]}</span><div><b>${esc(c.t)}</b><p>${esc(c.d || '')}</p></div><span class="badge ${c.s === 'info' ? 'teal' : c.s}">${c.s === 'ok' ? 'Cumple' : c.s === 'info' ? 'Info' : c.s === 'warn' ? 'Revisar' : 'No cumple'}</span></div>`).join('')}</div>`;
  }

  /* ================= 8. ENVÍO E INFORME ================= */
  function vEnvio() {
    const rv = M.revista(), sc = M.puntaje();
    const req = (rv.documentos || []);
    const gen = ['carta', ...req.filter(d => DOCUMENTOS[d] && DOCUMENTOS[d].genera)];
    const docRow = (id, nombre, desc, ext) => `<div class="doc-item"><div class="doc-ic ${ext ? 'ext' : ''}">${ext ? 'WEB' : 'DOCX'}</div><div style="flex:1"><b class="small">${esc(nombre)}</b><div class="tiny muted">${esc(desc || '')}</div></div>
      ${req.includes(id) ? `<label class="tiny row" style="gap:4px"><input type="checkbox" data-docok="${id}" ${st.docsOk[id] ? 'checked' : ''}> Listo</label>` : ''}
      ${ext ? (DOCUMENTOS[id].url ? `<a class="btn sm" href="${DOCUMENTOS[id].url}" target="_blank" rel="noopener">Abrir ↗</a>` : '') : `<button class="btn sm" data-dl="${id}">Descargar</button>`}</div>`;
    return head('Paso 8', 'Envío e informe', 'Generen los documentos con el formato de la revista, completen los campos entre corchetes, decidan en equipo si envían la carta y descarguen el informe de la práctica.') +
      `<div class="grid g2">
        <div class="card"><div class="row between"><h3>Documentos para ${esc(rv.abrev || rv.nombre)}</h3><button class="btn accent sm" data-act="zip">Descargar paquete .zip</button></div>
          ${docRow('carta', 'Carta al editor (formato de la revista)', 'Título, saludo, párrafos, referencias y declaraciones', false)}
          ${req.map(d => DOCUMENTOS[d] ? docRow(d, DOCUMENTOS[d].nombre, DOCUMENTOS[d].desc, !DOCUMENTOS[d].genera) : '').join('')}
          <div class="note acc" style="margin-top:10px">Si la revista ofrece <b>formatos propios</b> (declaración jurada, carta de presentación), úsenlos y copien los datos desde estos borradores.</div>
        </div>
        <div class="card"><h3>Cómo enviar <small>· plataforma OJS / Editorial Manager</small></h3>
          <ol class="flow">
            <li><span>Registren a ${rv.id === 'rpmesp' || rv.id === 'amp' ? '<b>todos</b> los autores' : 'al autor corresponsal'} en la plataforma${rv.urls.registro ? ` (<a href="${rv.urls.registro}" target="_blank" rel="noopener">registro</a>)` : ''}, con ORCID.</span></li>
            <li><span>Inicien un <b>nuevo envío</b> y elijan la sección «Cartas al editor».</span></li>
            <li><span>Acepten la lista de comprobación y los derechos de autor.</span></li>
            <li><span>Suban la carta (anonimizada si corresponde) y los documentos complementarios.</span></li>
            <li><span>Completen los metadatos: título (ES/EN), autores en orden, filiaciones, palabras clave.</span></li>
            <li><span>Confirmen el envío y guarden el correo de acuse de recibo.</span></li>
          </ol>
          <div class="row" style="margin-top:12px">${rv.urls.envio ? `<a class="btn primary" href="${rv.urls.envio}" target="_blank" rel="noopener">Ir a la plataforma ↗</a>` : ''}<button class="btn" data-act="copyLetter">Copiar texto de la carta</button></div>
          <p class="tiny muted">Estado de verificación: <b>${sc.pct} % · ${sc.estado}</b></p>
        </div>
      </div>
      <div class="grid g2" style="margin-top:14px">
        <div class="card"><h3>¿La enviamos? <small>· cada integrante vota con su perfil</small></h3>
          ${st.equipo.map((m, k) => { const v = st.votos[m.id] || {}; const mine = m.id === st.yo; return `<div class="vote"><span class="avatar" style="background:${COLORES[k]}">${esc(iniciales(m.nombre) === '?' ? 'A' + (k + 1) : iniciales(m.nombre))}</span><div><div class="row between"><b class="small">${esc(M.nombre(m.id))}</b>
            <div class="seg">${[['si', 'Sí', 'yes'], ['cambios', 'Con cambios', ''], ['no', 'No', 'no']].map(([val, l, c]) => `<button class="${v.voto === val ? 'on ' + c : ''}" data-vote="${m.id}|${val}" ${mine ? '' : 'disabled'}>${l}</button>`).join('')}</div></div>
            <input class="inp" style="margin-top:6px" placeholder="${mine ? 'Justificación breve' : 'Solo ' + esc(M.nombre(m.id)) + ' puede votar'}" data-votejust="${m.id}" value="${esc(v.just || '')}" ${mine ? '' : 'disabled'}></div></div>`; }).join('')}
          <div class="note" style="margin-top:10px"><b>Decisión:</b> ${esc(M.decision())}</div>
        </div>
        <div class="card"><h3>Informe de la práctica</h3>
          <p class="small muted" style="margin-top:0">Incluye cumplimiento de requisitos, estructura coloreada de cada párrafo, métricas, bitácora de búsqueda, aportes de cada integrante, votación y rúbrica.</p>
          <div class="lbl">Autoevaluación con la rúbrica (1 = inicial · 4 = logrado)</div>
          ${RUBRICA.map((r, i) => `<div class="row between" style="padding:5px 0;border-bottom:1px dashed var(--line-2)"><span class="small" title="${esc(r.d)}">${esc(r.c)}</span><div class="seg">${[1, 2, 3, 4].map(n => `<button class="${(st.rubrica[i] || 0) === n ? 'on' : ''}" data-rub="${i}|${n}">${n}</button>`).join('')}</div></div>`).join('')}
          <div class="field" style="margin-top:10px"><label>Reflexión del equipo</label><textarea class="inp" data-bind="reflexion" placeholder="¿Qué aprendimos?, ¿qué fue lo más difícil?, ¿qué haríamos distinto?">${esc(st.reflexion)}</textarea></div>
          <div class="row"><button class="btn accent" data-dl="informe">Descargar informe (.docx)</button><button class="btn" data-dl="lista_verificacion">Lista de verificación</button><button class="btn" data-act="exportJSON">Respaldo .json</button></div>
        </div>
      </div>`;
  }

  /* ================= Herramientas (panel derecho) ================= */
  let toolTab = 'conectores', connQ = '', synQ = '';
  let active = { i: null, s: 0, e: 0 };
  function renderTools() {
    document.querySelectorAll('#toolsTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === toolTab));
    $('#toolsTarget').textContent = active.i != null ? 'Inserta en: párrafo ' + (active.i + 1) : 'Haz clic en un párrafo para insertar';
    const body = $('#toolsBody');
    if (toolTab === 'conectores') {
      const q = Analysis.norm(connQ);
      const hl = s => { if (!q) return esc(s); const n = Analysis.norm(s); const k = n.indexOf(q); return k < 0 ? esc(s) : esc(s.slice(0, k)) + '<mark>' + esc(s.slice(k, k + q.length)) + '</mark>' + esc(s.slice(k + q.length)); };
      const cats = CONECTORES.map(c => ({ c, items: c.items.filter(i => !q || Analysis.norm(i).includes(q) || Analysis.norm(c.cat).includes(q)) })).filter(x => x.items.length);
      body.innerHTML = `<input class="inp" id="connQ" placeholder="Buscar conector o relación (p. ej., contraste, síntesis)…" value="${esc(connQ)}">
        <p class="tiny muted">Clic en un conector para insertarlo en el cursor. Al inicio de oración se escribe con mayúscula y coma.</p>
        ${cats.map(({ c, items }) => `<details class="acc" ${q || c.cat.startsWith('Enlace') ? 'open' : ''}><summary>${esc(c.cat)} <span class="badge">${items.length}</span></summary><div class="acc-body"><div class="tiny muted" style="margin-bottom:4px">${esc(c.uso)}</div>${items.map(i => `<span class="cx" data-ins-conn="${esc(i)}">${hl(i)}</span>`).join('')}<div class="ex">${esc(c.ej)}</div></div></details>`).join('') || '<div class="empty">Sin resultados</div>'}`;
    } else if (toolTab === 'sinonimos') {
      const q0 = Analysis.norm(synQ.trim());
      let res = [];
      const forms = q0 ? [...new Set([q0, q0.replace(/as$/, 'o'), q0.replace(/os$/, 'o'), q0.replace(/a$/, 'o'), q0.replace(/es$/, ''), q0.replace(/s$/, '')])] : [];
      let q = q0;
      for (const fq of forms) { if (Object.entries(SINONIMOS).some(([k, arr]) => Analysis.norm(k) === fq || arr.some(a => Analysis.norm(a) === fq))) { q = fq; break; } }
      if (q) {
        Object.entries(SINONIMOS).forEach(([k, arr]) => {
          if (Analysis.norm(k) === q) res.unshift({ k, arr, exact: true });
          else if (arr.some(a => Analysis.norm(a) === q)) res.push({ k, arr: [k, ...arr.filter(a => Analysis.norm(a) !== q)] });
          else if (Analysis.norm(k).startsWith(q) && q.length > 2) res.push({ k, arr });
        });
      }
      body.innerHTML = `<input class="inp" id="synQ" placeholder="Escribe o selecciona una palabra en el párrafo…" value="${esc(synQ)}">
        <div style="margin-top:10px">${q ? (res.length ? res.slice(0, 6).map(r => `<div style="margin-bottom:10px"><div class="lbl">${esc(r.k)}${r.exact ? '' : ' <span class="tiny muted">(relacionado)</span>'}</div>${r.arr.map(a => `<span class="syn" data-syn-word="${esc(a)}">${esc(a)}</span>`).join('')}</div>`).join('') : '<div class="note warn">No está en el diccionario académico interno. Prueba los diccionarios externos.</div>') : '<p class="tiny muted">Diccionario académico de ' + Object.keys(SINONIMOS).length + ' entradas. Si hay texto seleccionado en el párrafo, el sinónimo lo reemplaza; si no, se copia.</p>'}</div>
        ${q ? `<div class="row" style="margin:6px 0 14px"><a class="btn sm" target="_blank" rel="noopener" href="https://dle.rae.es/${encodeURIComponent(synQ.trim())}">RAE ↗</a><a class="btn sm" target="_blank" rel="noopener" href="https://www.wordreference.com/sinonimos/${encodeURIComponent(synQ.trim())}">WordReference ↗</a><a class="btn sm" target="_blank" rel="noopener" href="https://www.fundeu.es/?s=${encodeURIComponent(synQ.trim())}">FundéuRAE ↗</a></div>` : ''}
        <details class="acc"><summary>Palabras vagas o muletillas</summary><div class="acc-body">${PALABRAS_VACIAS.map(v => `<div class="small" style="padding:3px 0"><b>${esc(v.p)}</b> — ${esc(v.s)}</div>`).join('')}</div></details>
        <details class="acc"><summary>Expresiones para hacer conciso</summary><div class="acc-body"><table class="open"><thead><tr><th>En vez de</th><th>Usa</th></tr></thead><tbody>${CONCISION.map(([a, b]) => `<tr><td class="small">${esc(a)}</td><td class="small"><b>${esc(b)}</b></td></tr>`).join('')}</tbody></table></div></details>`;
    } else if (toolTab === 'tips') {
      body.innerHTML = TIPS.map((t, k) => `<details class="acc" ${k === 0 ? 'open' : ''}><summary>${esc(t.titulo)}</summary><div class="acc-body"><ul style="margin:0;padding-left:18px">${t.items.map(x => `<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ul>${t.antes ? `<div class="ba"><div class="antes"><b>Antes</b>${esc(t.antes)}</div><div class="despues"><b>Después</b>${esc(t.despues)}</div></div>` : ''}</div></details>`).join('') +
        `<details class="acc"><summary>Lo que dice la literatura</summary><div class="acc-body"><p class="small" style="margin-top:0">Una carta al editor es una comunicación breve, objetiva, constructiva y con un propósito claro: aporta información nueva o una perspectiva alternativa, con puntos específicos y concisos.</p><ol class="small" style="padding-left:18px">${LITERATURA.map(l => `<li style="margin-bottom:6px">${esc(l)}</li>`).join('')}</ol></div></details>`;
    } else {
      body.innerHTML = converterHTML('tool') + `<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><h3 style="font-size:15px">Insertar cita en el párrafo activo</h3>
        ${st.refs.length ? st.refs.map(r => `<button class="dd-item" data-ins-cite="${esc(r.key)}"><span class="r-key">[@${esc(r.key)}]</span> ${esc((r.title || '').slice(0, 70))}</button>`).join('') : '<div class="empty small">Agrega referencias primero.</div>'}
        <p class="tiny muted">Las marcas [@clave] se convierten en números (o autor-año) al exportar, según la revista. Para citar varias: [@A; @B].</p>`;
    }
  }

  function insertText(txt, kind) {
    const i = active.i;
    const ta = i != null && document.querySelector(`[data-par="${i}"]`);
    if (!ta) { navigator.clipboard && navigator.clipboard.writeText(txt); toast('Copiado: haz clic en un párrafo para insertar directamente'); return; }
    const v = ta.value; let s = active.s, e = active.e;
    const before = v.slice(0, s), aft = v.slice(e);
    const atStart = !before.trim() || /[.?!]\s*$/.test(before);
    let ins = txt;
    if (kind === 'conn') {
      if (atStart) { ins = ins[0].toUpperCase() + ins.slice(1); if (!/^(porque|si|para|como|aunque|ya que|puesto que|dado que|mientras que)$/i.test(txt) && !/,\s*$/.test(ins)) ins += ','; }
      ins = (before && !/\s$/.test(before) ? ' ' : '') + ins + (aft && !/^\s/.test(aft) ? ' ' : (aft ? '' : ' '));
    } else if (kind === 'cite') {
      const m = before.match(/([.;:])(\s*)$/);
      if (m && M.revista().id !== 'rcmfr' && M.enTexto() !== 'apa') {
        // Vancouver: la cita va antes del signo de puntuación que cierra la afirmación
        const core = before.slice(0, before.length - m[0].length);
        ins = (core && !/[\s(]$/.test(core) ? ' ' : '') + txt + m[1] + (m[2] || (aft && !/^\s/.test(aft) ? ' ' : ''));
        ta.value = core + ins + aft;
        const pos2 = core.length + ins.length - (m[1] + (m[2] || '')).length + 1;
        ta.focus(); ta.setSelectionRange(pos2, pos2); active.s = active.e = pos2;
        st.parrafos[i].texto = ta.value; st.parrafos[i].ult = { q: st.yo, t: Date.now() }; log('unió una cita en el párrafo ' + (i + 1)); updatePara(i); save();
        toast('Cita unida antes del punto, como indica Vancouver');
        return;
      }
      ins = (before && !/[\s(]$/.test(before) ? ' ' : '') + txt;
    } else if (kind === 'syn') {
      const sel = v.slice(s, e);
      if (sel && /^[A-ZÁÉÍÓÚÑ]/.test(sel)) ins = ins[0].toUpperCase() + ins.slice(1);
    }
    ta.value = before + ins + aft;
    const pos = before.length + ins.length;
    ta.focus(); ta.setSelectionRange(pos, pos);
    active.s = active.e = pos;
    st.parrafos[i].texto = ta.value; st.parrafos[i].ult = { q: st.yo, t: Date.now() };
    log('editó el párrafo ' + (i + 1), 'p' + i + st.yo);
    updatePara(i); save();
  }

  /* ================= Modales ================= */
  function modal(title, html, buttons = [{ t: 'Cerrar' }], wide) {
    const root = $('#modalRoot');
    root.innerHTML = `<div class="modal-back"><div class="modal" style="${wide ? 'max-width:1000px' : ''}"><div class="modal-head"><h3>${title}</h3><button class="btn ghost sm" data-mclose>✕</button></div><div class="modal-body">${html}</div><div class="modal-foot">${buttons.map((b, k) => `<button class="btn ${b.cls || ''}" data-mbtn="${k}">${b.t}</button>`).join('')}</div></div></div>`;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('[data-mclose]').onclick = close;
    root.querySelector('.modal-back').onclick = e => { if (e.target.classList.contains('modal-back')) close(); };
    buttons.forEach((b, k) => root.querySelector(`[data-mbtn="${k}"]`).onclick = () => { if (b.fn && b.fn() === false) return; close(); });
    return root;
  }

  function previewModal() {
    const ctx = M.citeCtx();
    const colored = !plain;
    const paras = M.parrafosActivos().map((p, i) => {
      const an = M.analisis()[i];
      if (colored) return '<p class="colored">' + an.ss.map(s => `<span class="${s.tipo}">${Analysis.renderCitations(s.text, ctx).map(g => g.sup ? '<sup>' + esc(g.t) + '</sup>' : esc(g.t)).join('')}</span>`).join(' ') + '</p>';
      return '<p>' + Analysis.renderCitations(p.texto.trim(), ctx).map(g => g.sup ? '<sup>' + esc(g.t) + '</sup>' : esc(g.t)).join('') + '</p>';
    }).join('');
    const affs = M.afiliaciones();
    const f = M.formato();
    modal('Vista previa', `<div class="note" style="margin-bottom:14px">Formato al exportar: ${esc(f.fuente || 'Arial')} ${f.tamano} pt, interlineado ${f.interlineado}, citas ${esc(M.estilo() === 'apa' ? 'APA' : 'Vancouver')}. ${colored ? 'Se muestran los colores de las oraciones.' : ''}</div>
      <div class="preview letter-sheet"><h3>${esc(st.titulo || '[Título]')}</h3>${st.tituloEn ? `<div class="pv-sub">${esc(st.tituloEn)}</div>` : ''}
      <div class="pv-auth">${st.equipo.map((m, i) => esc(m.nombre || 'Autor ' + (i + 1)) + '<sup>' + affs.idx[i] + '</sup>').join(', ')}<br><small>${affs.lista.map((a, i) => '<sup>' + (i + 1) + '</sup>' + esc(a)).join(' · ')}</small></div>
      <p>${esc(st.saludo)}</p>${paras}<h4 style="font-family:var(--serif)">Referencias</h4><ol ${M.estilo() === 'apa' ? 'style="list-style:none;padding-left:0"' : ''}>${M.referenciasFormateadas().map(x => '<li>' + Refs.toHTML(x.seg) + '</li>').join('')}</ol></div>`,
      [{ t: 'Cerrar' }, { t: 'Descargar Word', cls: 'accent', fn: () => { dl('carta'); } }], true);
  }

  async function dl(id) {
    try { toast('Generando documento…', 1500); await Docs.download(M, id); log('descargó ' + (Docs.GEN[id] || {}).n); save(); }
    catch (e) { console.error(e); toast('No se pudo generar: ' + e.message, 4000); }
  }

  function editReqModal() {
    const tp = M.tipo(), f = M.formato(), o = st.override || {};
    modal('Editar requisitos', `<p class="small muted" style="margin-top:0">Úsalo si la revista actualizó sus normas o si sus límites no estaban verificados. Deja vacío para usar el valor de la app.</p>
      <div class="grid g4">${[['palabras', 'Palabras'], ['refs', 'Referencias'], ['autores', 'Autores'], ['figuras', 'Tablas/fig.']].map(([k, l]) => `<div class="field"><label>${l}</label><input class="inp" type="number" id="ov-${k}" value="${o[k] ?? ''}" placeholder="${tp[k] ?? '—'}"></div>`).join('')}</div>
      <div class="grid g3"><div class="field"><label>Fuente</label><input class="inp" id="ov-fuente" value="${esc(o.fuente || '')}" placeholder="${esc(f.fuente || 'Arial')}"></div><div class="field"><label>Tamaño</label><input class="inp" type="number" id="ov-tamano" value="${o.tamano || ''}" placeholder="${f.tamano}"></div><div class="field"><label>Interlineado</label><input class="inp" type="number" step="0.5" id="ov-interlineado" value="${o.interlineado || ''}" placeholder="${f.interlineado}"></div></div>
      <div class="field"><label>Formato de la cita en el texto</label><select class="inp" id="ov-enTexto"><option value="">Según la revista</option>${[['paren', '(1)'], ['super', '¹ superíndice'], ['superparen', '⁽¹⁾ superíndice con paréntesis'], ['bracket', '[1] corchetes'], ['apa', '(Autor, año) — APA']].map(([v, l]) => `<option value="${v}" ${o.enTexto === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`,
      [{ t: 'Restablecer', fn: () => { st.override = {}; save(); render(); } }, { t: 'Cancelar' }, {
        t: 'Guardar', cls: 'primary', fn: () => {
          const n = {};
          ['palabras', 'refs', 'autores', 'figuras', 'tamano', 'interlineado'].forEach(k => { const v = $('#ov-' + k).value; if (v !== '') n[k] = Number(v); });
          ['fuente', 'enTexto'].forEach(k => { const v = $('#ov-' + k).value.trim(); if (v) n[k] = v; });
          st.override = n; log('editó los requisitos de la revista'); save(); render();
        }
      }]);
  }

  function customJournalModal() {
    const c = st.custom || {};
    const t = (c.tipos || [{}])[0], f = c.formato || {};
    modal('Otra revista', `<div class="grid g2"><div class="field"><label>Nombre</label><input class="inp" id="cj-n" value="${esc(c.nombre || '')}"></div><div class="field"><label>Abreviatura</label><input class="inp" id="cj-a" value="${esc(c.abrev || '')}"></div></div>
      <div class="grid g3"><div class="field"><label>País</label><input class="inp" id="cj-p" value="${esc(c.pais || 'Perú')}"></div><div class="field"><label>ISSN (separados por coma)</label><input class="inp" id="cj-i" value="${esc((c.issn || []).join(', '))}"></div><div class="field"><label>Estilo</label><select class="inp" id="cj-e"><option value="vancouver">Vancouver</option><option value="apa" ${c.cita && c.cita.estilo === 'apa' ? 'selected' : ''}>APA 7</option></select></div></div>
      <div class="grid g2"><div class="field"><label>URL de normas</label><input class="inp" id="cj-un" value="${esc((c.urls || {}).normas || '')}"></div><div class="field"><label>URL de envío</label><input class="inp" id="cj-ue" value="${esc((c.urls || {}).envio || '')}"></div></div>
      <div class="grid g4"><div class="field"><label>Palabras</label><input class="inp" type="number" id="cj-w" value="${t.palabras || ''}"></div><div class="field"><label>Referencias</label><input class="inp" type="number" id="cj-r" value="${t.refs || ''}"></div><div class="field"><label>Autores</label><input class="inp" type="number" id="cj-au" value="${t.autores || ''}"></div><div class="field"><label>Tablas/fig.</label><input class="inp" type="number" id="cj-f" value="${t.figuras ?? ''}"></div></div>
      <div class="grid g3"><div class="field"><label>Fuente</label><input class="inp" id="cj-fu" value="${esc(f.fuente || 'Times New Roman')}"></div><div class="field"><label>Tamaño</label><input class="inp" type="number" id="cj-ta" value="${f.tamano || 12}"></div><div class="field"><label>Interlineado</label><input class="inp" type="number" step="0.5" id="cj-il" value="${f.interlineado || 1.5}"></div></div>`,
      [{ t: 'Cancelar' }, {
        t: 'Usar esta revista', cls: 'primary', fn: () => {
          const num = id => { const v = $(id).value; return v === '' ? null : Number(v); };
          const est = $('#cj-e').value;
          st.custom = {
            id: 'custom', nombre: $('#cj-n').value || 'Revista personalizada', abrev: $('#cj-a').value || $('#cj-n').value, pais: $('#cj-p').value, editorial: 'Ingresada por el equipo', areas: ['Personalizada'], idioma: 'Español',
            issn: $('#cj-i').value.split(',').map(s => s.trim()).filter(Boolean), indexacion: '—',
            urls: { normas: $('#cj-un').value, envio: $('#cj-ue').value, actual: '' },
            tipos: [{ id: 'carta', nombre: 'Carta al editor', palabras: num('#cj-w'), refs: num('#cj-r'), autores: num('#cj-au'), figuras: num('#cj-f'), alcance: 'Requisitos ingresados por el equipo.' }],
            formato: { fuente: $('#cj-fu').value, tamano: Number($('#cj-ta').value) || 12, interlineado: Number($('#cj-il').value) || 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 }, papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
            cita: { estilo: est, enTexto: est === 'apa' ? 'apa' : 'paren', verificado: false },
            documentos: ['carta_presentacion', 'declaracion_jurada'], notas: ['Revista ingresada manualmente: verifica cada requisito en sus normas.']
          };
          st.revistaId = 'custom'; st.tipoId = 'carta'; st.override = {}; log('configuró la revista ' + st.custom.nombre); save(); render();
        }
      }]);
  }

  /* ---------- Compartir / fusionar ---------- */
  async function encodeState(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let out = bytes, z = '0';
    if (window.CompressionStream) {
      try { out = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); z = '1'; } catch (e) { out = bytes; z = '0'; }
    }
    let bin = ''; out.forEach(b => bin += String.fromCharCode(b));
    return z + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function decodeState(s) {
    const z = s[0]; s = s.slice(1).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(s); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    let txt;
    if (z === '1') txt = new TextDecoder().decode(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else txt = new TextDecoder().decode(bytes);
    return JSON.parse(txt);
  }
  async function share() {
    const code = await encodeState(st);
    const url = location.origin + location.pathname + '#p=' + code;
    try { await navigator.clipboard.writeText(url); } catch (e) { }
    modal('Compartir el proyecto', `<p class="small">El enlace contiene todo el proyecto (no se guarda en ningún servidor). Envíalo por WhatsApp o correo; quien lo abra podrá <b>abrirlo</b> o <b>fusionarlo</b> con su versión.</p>
      <textarea class="inp mono" rows="4" readonly onclick="this.select()">${esc(url)}</textarea><p class="tiny muted">${url.length.toLocaleString('es-PE')} caracteres · ${navigator.clipboard ? 'copiado al portapapeles' : 'cópialo manualmente'}. Si el enlace resulta muy largo para tu app de mensajería, usa ⋯ → Exportar .json.</p>
      <div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Proyecto CartaLab: ' + url)}">Enviar por WhatsApp ↗</a><a class="btn" href="mailto:?subject=${encodeURIComponent('Proyecto CartaLab — ' + (st.proyecto || ''))}&body=${encodeURIComponent(url)}">Enviar por correo</a></div>`);
    log('compartió el proyecto'); save();
  }

  /* ---------- Fusión por pares (con tres integrantes: el corresponsal fusiona dos veces) ---------- */
  function emparejar(inc) {
    const incP = inc.parrafos || [];
    const usados = new Set();
    const pares = st.parrafos.map((p, i) => {
      let k = incP.findIndex(q => q.id === p.id);
      if (k < 0 && incP[i] && !st.parrafos.some(x => x.id === incP[i].id)) k = i;
      if (k >= 0) usados.add(k);
      return { p, i, q: k >= 0 ? incP[k] : null };
    });
    const nuevos = incP.filter((q, k) => !usados.has(k) && (q.texto || '').trim());
    return { pares, nuevos };
  }
  function mapaClaves(inc) {
    const map = {}, agregar = [];
    const tituloN = t => Analysis.norm(t || '').replace(/[^a-z0-9]/g, '').slice(0, 60);
    const todas = st.refs.slice();
    (inc.refs || []).forEach(r => {
      const porDoi = r.doi && todas.find(x => x.doi && x.doi === r.doi);
      const porClave = todas.find(x => x.key === r.key);
      if (porDoi) map[r.key] = porDoi.key;
      else if (porClave && tituloN(porClave.title) === tituloN(r.title)) map[r.key] = porClave.key;
      else {
        const nr = Object.assign({}, r, { id: Refs.uid() });
        if (porClave) nr.key = Refs.makeKey(nr, todas);
        map[r.key] = nr.key; todas.push(nr); agregar.push(nr);
      }
    });
    return { map, agregar };
  }
  const remap = (txt, map) => (txt || '').replace(/\[@([^\]]*)\]/g, (m, inner) => '[@' + inner.split(/([;,]\s*)/).map(part => { const k = part.trim().replace(/^@/, ''); return map[k] && map[k] !== k ? part.replace(k, map[k]) : part; }).join('') + ']');
  const ultTxt = u => u ? esc(nombreDe(st, u.q) || '') + ', ' + new Date(u.t).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }) : 'sin registro';

  function mergeModal(inc) {
    const quien = nombreDe(inc, inc.yo);
    const { pares, nuevos } = emparejar(inc);
    const { map, agregar } = mapaClaves(inc);
    const renombradas = Object.entries(map).filter(([a, b]) => a !== b);
    let conflictos = 0;
    const rows = pares.map(({ p, i, q }) => {
      if (!q) return '';
      const qt = remap(q.texto, map);
      if ((qt || '').trim() === (p.texto || '').trim()) return '';
      const mt = (p.texto || '').trim(), st2 = (qt || '').trim();
      let def;
      if (!st2) def = 'mia';
      else if (!mt) def = 'suya';
      else if (q.ult && (!p.ult || q.ult.t > p.ult.t)) def = 'suya';
      else if (q.ult && p.ult && q.ult.t === p.ult.t) def = q.owner === inc.yo ? 'suya' : 'mia';
      else def = 'mia';
      const ambos = mt && st2 && p.ult && q.ult && q.ult.q === inc.yo && p.ult.q !== inc.yo;
      if (ambos) conflictos++;
      return `<div class="card" style="padding:12px;${ambos ? 'border-left:4px solid var(--warn)' : ''}"><div class="row between"><b>Párrafo ${i + 1} · ${esc((FUNCIONES_PARRAFO.find(f => f.id === p.funcion) || {}).nombre || '')}</b><span class="tiny muted">responsable: ${esc(M.nombre(p.owner))}${ambos ? ' · <b style="color:var(--warn)">editado por dos personas</b>' : ''}</span></div>
        <div class="grid g2" style="margin-top:6px">
          <label class="small"><input type="radio" name="mg${i}" value="mia" ${def === 'mia' ? 'checked' : ''}> <b>Versión actual (mía)</b> <span class="tiny muted">· ${Analysis.words(mt)} pal. · última edición: ${ultTxt(p.ult)}</span><div class="ex">${esc((mt || '(vacío)').slice(0, 300))}${mt.length > 300 ? '…' : ''}</div></label>
          <label class="small"><input type="radio" name="mg${i}" value="suya" ${def === 'suya' ? 'checked' : ''}> <b>Versión de ${esc(quien)}</b>${q.ult && p.ult && q.ult.t < p.ult.t && q.ult.q !== inc.yo ? ' <span class="badge">más antigua, sin cambios suyos</span>' : ''} <span class="tiny muted">· ${Analysis.words(st2)} pal. · última edición: ${q.ult ? esc(nombreDe(inc, q.ult.q)) + ', ' + new Date(q.ult.t).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }) : 'sin registro'}</span><div class="ex">${esc((st2 || '(vacío)').slice(0, 300))}${st2.length > 300 ? '…' : ''}</div></label>
        </div>
        ${mt && st2 ? `<label class="small" style="display:block;margin-top:6px"><input type="radio" name="mg${i}" value="ambas"> <b>Unir ambas</b> <span class="tiny muted">(se coloca una a continuación de la otra para editarlas juntas; revisa la estructura después)</span></label>` : ''}
      </div>`;
    }).join('');
    const espacio = 4 - st.parrafos.length;
    const filasNuevos = nuevos.map((q, k) => `<label class="card small" style="display:block;padding:10px"><input type="checkbox" name="mgnew" value="${k}" ${k < espacio ? 'checked' : 'disabled'}> <b>Párrafo nuevo de ${esc(quien)}</b>${k >= espacio ? ' <span class="badge warn">no cabe: la carta ya tiene 4 párrafos</span>' : ''}<div class="ex">${esc(remap(q.texto, map).slice(0, 260))}</div></label>`).join('');
    modal('Fusionar el aporte de ' + esc(quien), `
      <div class="note" style="margin-bottom:12px"><b>Con tres integrantes la fusión se hace de dos en dos.</b> El corresponsal fusiona primero el archivo o enlace de un compañero, luego el del otro, y al final pulsa <b>Compartir</b> para que los tres continúen desde la misma versión integrada.</div>
      <p class="small muted" style="margin-top:0">Solo se muestran los párrafos con diferencias. Por defecto se propone la versión editada más recientemente; nunca se propone una versión vacía sobre una con texto.</p>
      ${rows || '<div class="note">No hay diferencias de texto en los párrafos.</div>'}
      ${filasNuevos}
      <div class="note ${renombradas.length ? 'warn' : ''}" style="margin-top:10px">Referencias: se agregarán <b>${agregar.length}</b> nueva(s).${renombradas.length ? ' Para no confundir fuentes distintas, se renombrarán estas claves en el texto recibido: ' + renombradas.map(([a, b]) => '[@' + esc(a) + '] → [@' + esc(b) + ']').join(', ') + '.' : ' Las citas del texto recibido quedan unidas a sus referencias.'}<br>También se unen comentarios, aprobaciones, votos, la bitácora de búsqueda y el registro de actividad.</div>`,
      [{ t: 'Cancelar' }, {
        t: 'Fusionar', cls: 'primary', fn: () => {
          agregar.forEach(r => st.refs.push(r));
          let tomadas = 0, unidas = 0;
          pares.forEach(({ p, i, q }) => {
            if (!q) return;
            const sel = document.querySelector(`input[name="mg${i}"]:checked`);
            const qt = remap(q.texto, map);
            if (sel && sel.value === 'suya') { p.texto = qt; p.overrides = Object.assign({}, p.overrides, q.overrides); p.funcion = q.funcion; p.ult = q.ult || p.ult; tomadas++; }
            if (sel && sel.value === 'ambas') { p.texto = p.texto.trim() + ' ' + qt.trim(); p.ult = { q: st.yo, t: Date.now() }; unidas++; }
            const ids = new Set(p.coment.map(c => c.id)); (q.coment || []).forEach(c => { if (!ids.has(c.id)) p.coment.push(c); });
            Object.entries(q.aprob || {}).forEach(([m, h]) => { if (!p.aprob[m] || m === inc.yo) p.aprob[m] = h; });
          });
          document.querySelectorAll('input[name="mgnew"]:checked').forEach(c => {
            if (st.parrafos.length >= 4) return;
            const q = nuevos[+c.value];
            st.parrafos.splice(st.parrafos.length - 1, 0, Object.assign({}, q, { texto: remap(q.texto, map), coment: q.coment || [], aprob: q.aprob || {}, overrides: q.overrides || {} }));
          });
          st.equipo.forEach((m, i) => { const o = (inc.equipo || []).find(x => x.id === m.id) || (inc.equipo || [])[i]; if (!o) return; if (m.id === inc.yo) Object.assign(m, o); else Object.keys(m).forEach(k => { if ((!m[k] || (Array.isArray(m[k]) && !m[k].length)) && o[k]) m[k] = o[k]; }); });
          Object.entries(inc.votos || {}).forEach(([m, v]) => { if (m === inc.yo || !st.votos[m]) st.votos[m] = v; });
          Object.entries(inc.rubrica || {}).forEach(([k, v]) => { if (!st.rubrica[k]) st.rubrica[k] = v; });
          Object.entries(inc.docsOk || {}).forEach(([k, v]) => { if (v) st.docsOk[k] = true; });
          const lids = new Set(st.log.map(l => l.id)); (inc.log || []).forEach(l => { if (!lids.has(l.id)) st.log.push(l); });
          st.log.sort((a, b) => (a.t || 0) - (b.t || 0));
          const b = inc.busqueda || {};
          ['p', 'i', 'c', 'o', 'filtros'].forEach(k => { if (!st.busqueda[k] && b[k]) st.busqueda[k] = b[k]; });
          const regs = new Set(st.busqueda.registros.map(r => r.base + r.cadena)); (b.registros || []).forEach(r => { if (!regs.has(r.base + r.cadena)) st.busqueda.registros.push(r); });
          Object.keys(st.tema).forEach(k => { if (!st.tema[k] && inc.tema && inc.tema[k]) st.tema[k] = inc.tema[k]; });
          ['titulo', 'tituloEn', 'resumen', 'reflexion', 'modo'].forEach(k => { if (!st[k] && inc[k]) st[k] = inc[k]; });
          if (!st.articulo && inc.articulo) st.articulo = Object.assign({}, inc.articulo, { key: map[inc.articulo.key] || inc.articulo.key });
          st.fusiones = (st.fusiones || []).concat({ de: inc.yo, nombre: quien, t: Date.now() });
          log('fusionó el aporte de ' + quien + ' (' + tomadas + ' párrafo(s) tomados, ' + unidas + ' unidos, ' + agregar.length + ' referencia(s) nuevas)');
          save(); render();
          const faltan = st.equipo.filter(m => m.id !== st.yo && m.id !== inc.yo && !(st.fusiones || []).some(f => f.de === m.id));
          setTimeout(() => modal('Fusión completada', `<p>Se integró el aporte de <b>${esc(quien)}</b>: ${tomadas} párrafo(s) tomados${unidas ? ', ' + unidas + ' unidos' : ''} y ${agregar.length} referencia(s) nueva(s).</p>
            ${faltan.length ? `<div class="note warn">Falta fusionar el aporte de <b>${faltan.map(m => esc(M.nombre(m.id))).join(' y ')}</b>. Usa <b>Fusionar</b> con su archivo o enlace.</div>` : `<div class="note">Ya están integrados los aportes de los tres. Comparte esta versión para que todos revisen y aprueben sobre el mismo texto.</div>`}
            ${unidas ? '<div class="note warn" style="margin-top:8px">En los párrafos «unidos» revisen la estructura: debe quedar una sola oración principal y una final.</div>' : ''}`,
            [{ t: 'Cerrar' }].concat(faltan.length ? [] : [{ t: 'Compartir versión integrada', cls: 'primary', fn: () => { setTimeout(share, 50); } }])), 80);
        }
      }], true);
  }
  const nombreDe = (s, id) => { const m = (s.equipo || []).find(x => x.id === id); return (m && m.nombre) || 'un compañero'; };

  function incoming(obj, origen) {
    if (!obj || !obj.parrafos) { toast('Archivo no válido'); return; }
    if (obj.id === st.id || !M.parrafosActivos().length) {
      modal('Proyecto recibido', `<p>Recibiste un proyecto ${origen} de <b>${esc(nombreDe(obj, obj.yo))}</b>. ¿Qué deseas hacer?</p>`, [
        { t: 'Cancelar' },
        { t: 'Abrir como mi proyecto', fn: () => { localStorage.setItem(LS + '_respaldo', JSON.stringify(st)); const yo = st.yo; st = Object.assign(nuevoEstado(), obj); st.yo = yo; save(); render(); toast('Proyecto abierto. Elige tu nombre en «Escribo yo» antes de escribir.', 5000); } },
        { t: 'Fusionar con el mío', cls: 'primary', fn: () => { setTimeout(() => mergeModal(obj), 50); } }]);
    } else mergeModal(obj);
  }

  function moreMenu() {
    modal('Opciones', `<div class="grid g2">
      <button class="btn" data-mm="export">⬇ Exportar proyecto (.json)</button>
      <button class="btn" data-mm="import">⬆ Importar / fusionar .json</button>
      <button class="btn" data-mm="guia">👩‍🏫 Guía para el docente</button>
      <button class="btn" data-mm="fuentes">📚 Fuentes de las normas</button>
      <button class="btn" data-mm="acerca">ℹ Acerca de CartaLab</button>
      <button class="btn" data-mm="restore">↺ Restaurar respaldo anterior</button>
      <button class="btn danger" data-mm="nuevo">✕ Nuevo proyecto (borra el actual)</button></div>
      <p class="tiny muted" style="margin-top:14px">CartaLab guarda todo en este navegador (localStorage). Nada se envía a servidores, salvo las consultas de metadatos bibliográficos a Crossref y OpenAlex.</p>`);
  }

  function guiaDocente() {
    modal('Guía para el docente', `<div class="small">
      <p style="margin-top:0"><b>Propósito.</b> Que equipos de tres estudiantes escriban una carta al editor real, ajustada a las normas de una revista, practicando búsqueda de evidencia, citación, estructura del párrafo y trabajo colaborativo.</p>
      <table class="open"><thead><tr><th>Momento</th><th>Actividad</th><th>Tiempo</th></tr></thead><tbody>
      <tr><td>1</td><td>Equipo, roles y elección de revista (pasos 1–2)</td><td>15 min</td></tr>
      <tr><td>2</td><td>Lectura crítica del artículo o planificación del tema (paso 3)</td><td>25 min</td></tr>
      <tr><td>3</td><td>Búsqueda y bitácora (paso 4)</td><td>25 min</td></tr>
      <tr><td>4</td><td>Registro de las fuentes seleccionadas como referencias (paso 5)</td><td>10 min</td></tr>
      <tr><td>5</td><td>Redacción del párrafo asignado y unión de cada cita con su referencia (paso 6)</td><td>30 min</td></tr>
      <tr><td>6</td><td>Fusión y revisión cruzada (paso 6)</td><td>15 min</td></tr>
      <tr><td>7</td><td>Verificación, votación y documentos (pasos 7–8)</td><td>15 min</td></tr></tbody></table>
      <p><b>Producto entregable.</b> Informe de la práctica (.docx) + carta en formato de la revista + paquete de envío.</p>
      <p><b>Criterios de evaluación.</b> ${RUBRICA.map(r => esc(r.c)).join(' · ')}. El informe deja una columna para la calificación docente.</p>
      <p><b>Variantes.</b> (a) Asignar la misma revista a todos los equipos y comparar; (b) intercambiar cartas entre equipos para una revisión por pares simulada; (c) pedir la «réplica» del autor aludido como segunda práctica.</p>
      <p><b>Limitaciones de la app.</b> La detección de oraciones, voz pasiva y conectores es heurística: el estudiante puede corregir el tipo de cada oración y debe justificarlo. Las normas de las revistas se verificaron el ${VERIFICADO}; enseñe a confirmarlas siempre en la fuente.</p></div>`);
  }

  function fuentes() {
    modal('Fuentes de las normas', `<p class="small muted" style="margin-top:0">Requisitos extraídos de las páginas oficiales de cada revista (revisión: ${VERIFICADO}).</p>
      <table class="open"><thead><tr><th>Revista</th><th>Normas</th></tr></thead><tbody>${REVISTAS.map(r => `<tr><td class="small">${esc(r.nombre)}</td><td class="small"><a href="${r.urls.normas}" target="_blank" rel="noopener">${esc(r.urls.normas.replace(/^https?:\/\//, '').slice(0, 60))}…</a></td></tr>`).join('')}</tbody></table>
      <h4 style="margin-top:14px">Literatura sobre cartas al editor</h4><ol class="small">${LITERATURA.map(l => `<li>${esc(l)}</li>`).join('')}</ol>`);
  }

  function exportJSON() {
    const b = new Blob([JSON.stringify(st, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b);
    a.download = 'CartaLab - ' + (st.proyecto || 'proyecto').replace(/[^\p{L}\p{N} ._-]/gu, '') + ' - ' + (M.nombre(st.yo) || '').replace(/[^\p{L}\p{N} ._-]/gu, '') + '.json';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    log('exportó el proyecto'); save();
  }

  function skeleton() {
    const a = st.articulo, t = st.tema;
    const k = a ? a.key : null;
    const au = a && a.authors && a.authors[0] ? (a.authors[0].family || a.authors[0].literal) + (a.authors.length > 2 ? ' et al.' : a.authors.length === 2 ? ' y ' + (a.authors[1].family || '') : '') : '';
    const plant = st.modo === 'respuesta' ? [
      `Hemos leído con interés el artículo de ${au} [@${k}], publicado en el último número de su revista, sobre ${(a.title || '').replace(/\.$/, '').toLowerCase().slice(0, 90)}. `,
      'En primer lugar, ', 'Por otro lado, ', 'En síntesis, '
    ] : [
      (t.problema ? t.problema.trim().replace(/\.?$/, '. ') : 'Señalamos un problema relevante: ') + (t.posicion ? t.posicion.trim().replace(/\.?$/, '. ') : ''),
      'En primer lugar, ', 'Por otro lado, ', (t.propuesta ? 'En síntesis, ' + t.propuesta.trim().replace(/^proponemos/i, 'proponemos') : 'En síntesis, ')
    ];
    let n = 0;
    st.parrafos.forEach((p, i) => { if (!p.texto.trim() && plant[i]) { p.texto = plant[i]; n++; } });
    log('creó el esqueleto de la carta'); save();
    toast(n ? 'Esqueleto creado en ' + n + ' párrafo(s)' : 'Los párrafos ya tienen texto');
    go('redaccion');
  }

  async function loadIssue() {
    artState = { loading: true, msg: 'Conectando…', data: null, err: '', showAll: false };
    render();
    try {
      const d = await Refs.latestIssue(M.revista(), m => { artState.msg = m; const e = document.querySelector('.empty .spinner'); if (e) e.parentElement.lastChild.textContent = ' ' + m; });
      artState = { loading: false, msg: '', data: d, err: '', showAll: false };
      st.ultimo = { vol: d.ultimo.vol, num: d.ultimo.num, fecha: d.ultimo.fecha, previos: d.previos.map(p => ({ vol: p.vol, num: p.num })), revista: M.revista().id };
      save();
    } catch (e) { artState = { loading: false, msg: '', data: null, err: 'No se pudo obtener la lista automáticamente.', showAll: false }; }
    render();
  }

  function setArticulo(r) {
    const ex = st.refs.find(x => r.doi && x.doi === r.doi);
    const abs = r.abstract;
    const ref = ex || addRef(Object.assign({}, r));
    st.articulo = Object.assign({}, r, { key: ref.key, abstract: abs });
    log('eligió el artículo «' + (r.title || '').slice(0, 60) + '»');
    save(); render();
  }

  /* ================= Eventos ================= */
  function setPath(obj, path, val) { const ks = path.split('.'); let o = obj; ks.slice(0, -1).forEach(k => o = o[isNaN(k) ? k : Number(k)]); o[ks[ks.length - 1]] = val; }

  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-step],[data-act],[data-pick-journal],[data-tipo],[data-farea],[data-fpais],[data-modo],[data-art],[data-tema],[data-delreg],[data-dd],[data-ins-conn],[data-ins-cite],[data-syn],[data-syn-word],[data-ejemplo],[data-cycle],[data-approve],[data-togglecmt],[data-addcmt],[data-conv],[data-copyconv],[data-addconv],[data-refedit],[data-refdel],[data-dl],[data-vote],[data-rub],[data-mm]');
    document.querySelectorAll('.dd-menu').forEach(m => { if (!t || !t.dataset.dd || m.id !== 'dd-' + t.dataset.dd) if (!m.contains(e.target)) m.classList.add('hidden'); });
    if (!t) return;
    const d = t.dataset;
    if (d.step) return go(d.step);
    if (d.pickJournal) { st.revistaId = d.pickJournal; st.tipoId = null; st.override = {}; artState = { loading: false, msg: '', data: null, err: '', showAll: false }; log('eligió la revista ' + M.revista().nombre); save(); render(); document.getElementById('reqCard').scrollIntoView({ behavior: 'smooth' }); return; }
    if (d.tipo) { st.tipoId = d.tipo; save(); render(); return; }
    if (d.farea) { fArea = d.farea; render(); return; }
    if (d.fpais) { fPais = d.fpais; render(); return; }
    if (d.modo) { st.modo = d.modo; log('eligió el enfoque: ' + (d.modo === 'tema' ? 'proponer tema' : 'responder a un artículo')); save(); render(); return; }
    if (d.art) { const d0 = artState.data; const list = artState.showAll ? d0.todos : d0.ultimo.items; setArticulo(list[+d.art]); return; }
    if (d.tema) { const [area, x] = d.tema.split('|'); st.tema.area = area; st.tema.enunciado = x; save(); render(); return; }
    if (d.delreg) { st.busqueda.registros.splice(+d.delreg, 1); save(); render(); return; }
    if (d.mm) {
      $('#modalRoot').innerHTML = '';
      if (d.mm === 'export') exportJSON();
      if (d.mm === 'import') $('#fileInput').click();
      if (d.mm === 'guia') guiaDocente();
      if (d.mm === 'fuentes') fuentes();
      if (d.mm === 'acerca') modal('Acerca de CartaLab', `<p style="margin-top:0">Aplicativo para la práctica de redacción y envío de una carta al editor del curso <b>Taller de herramientas de investigación en salud</b>.</p>
        <p><b>Diseño y dirección académica:</b> ${esc(AUTOR.nombre)}<br><span class="small muted">${esc(AUTOR.afiliacion)}</span></p>
        <table class="open"><thead><tr><th>Perfil</th><th>Identificador</th><th></th></tr></thead><tbody>${AUTOR.enlaces.map(l => `<tr><td>${esc(l.n)}</td><td class="small">${esc(l.d)}</td><td><a class="btn sm" href="${l.u}" target="_blank" rel="noopener">Abrir ↗</a></td></tr>`).join('')}</tbody></table>
        <p class="tiny muted" style="margin-top:12px">Metadatos bibliográficos: Crossref y OpenAlex. Bibliotecas: docx.js y JSZip (licencia MIT).</p>`);
      if (d.mm === 'restore') { const r = localStorage.getItem(LS + '_respaldo'); if (r) { st = Object.assign(nuevoEstado(), JSON.parse(r)); save(); render(); toast('Respaldo restaurado'); } else toast('No hay respaldo'); }
      if (d.mm === 'nuevo') modal('¿Nuevo proyecto?', '<p>Se borrará el proyecto actual de este navegador. Exporta un respaldo .json si lo necesitas.</p>', [{ t: 'Cancelar' }, { t: 'Borrar y empezar', cls: 'accent', fn: () => { localStorage.setItem(LS + '_respaldo', JSON.stringify(st)); st = nuevoEstado(); save(); render(); } }]);
      return;
    }
    if (d.dd) {
      const menu = document.getElementById('dd-' + d.dd);
      const [kind, i] = d.dd.split('-');
      captureSel(+i);
      if (kind === 'cite') menu.innerHTML = '<div class="tiny muted" style="padding:6px 9px">Une la oración donde está el cursor con la referencia elegida.</div>' + (st.refs.length ? st.refs.map(r => `<button class="dd-item" data-ins-cite="${esc(r.key)}"><span class="r-key">[@${esc(r.key)}]</span>${esc((r.title || '').slice(0, 60))}<small>${esc(Refs.toText(Refs.vancouver(r)).slice(0, 90))}</small></button>`).join('') : '<div class="dd-item muted">Sin referencias todavía: guárdalas primero en el paso 5.</div>') + `<button class="dd-item" data-step="referencias"><b>+ Ir a Referencias (paso 5)</b></button>`;
      else menu.innerHTML = CONECTORES.map(c => `<div class="tiny muted" style="padding:6px 9px 2px;font-weight:700">${esc(c.cat)}</div>` + c.items.slice(0, 8).map(x => `<button class="dd-item" data-ins-conn="${esc(x)}" style="padding:4px 9px">${esc(x)}</button>`).join('')).join('');
      menu.classList.toggle('hidden');
      return;
    }
    if (d.insConn) { insertText(d.insConn, 'conn'); t.closest('.dd-menu') && t.closest('.dd-menu').classList.add('hidden'); return; }
    if (d.insCite) { insertText('[@' + d.insCite + ']', 'cite'); t.closest('.dd-menu') && t.closest('.dd-menu').classList.add('hidden'); return; }
    if (d.syn) {
      const i = +d.syn; captureSel(i);
      const ta = document.querySelector(`[data-par="${i}"]`);
      const sel = ta.value.slice(active.s, active.e).trim();
      synQ = sel || ''; toolTab = 'sinonimos'; openTools(); renderTools();
      if (!sel) toast('Selecciona primero una palabra en el párrafo');
      return;
    }
    if (d.synWord) { if (active.i != null && active.e > active.s) insertText(d.synWord, 'syn'); else { navigator.clipboard && navigator.clipboard.writeText(d.synWord); toast('Copiado: ' + d.synWord); } return; }
    if (d.ejemplo) {
      const i = +d.ejemplo; const fn = FUNCIONES_PARRAFO.find(f => f.id === st.parrafos[i].funcion);
      captureSel(i);
      let ex = fn.ejemplo.replace('[@ref1]', st.articulo ? '[@' + st.articulo.key + ']' : '[@clave]');
      insertText(ex.replace(/…$/, ' '), 'ex'); return;
    }
    if (d.cycle) {
      const [i, key, tipo] = d.cycle.split('|');
      const order = ['principal', 'subsidiaria', 'cita', 'final'];
      const p = st.parrafos[+i];
      const nx = order[(order.indexOf(tipo) + 1) % 4];
      p.overrides = p.overrides || {}; p.overrides[key] = nx;
      save(); updatePara(+i); return;
    }
    if (d.approve) {
      const [i, m] = d.approve.split('|'); const p = st.parrafos[+i];
      if (m !== st.yo) return;
      if (p.aprob[m] === hash(p.texto)) delete p.aprob[m]; else { p.aprob[m] = hash(p.texto); log('aprobó el párrafo ' + (+i + 1)); }
      save(); renderAppr(+i); return;
    }
    if (d.togglecmt) { const el = document.querySelector(`[data-cmts="${d.togglecmt}"]`); el.classList.toggle('hidden'); renderComments(+d.togglecmt); return; }
    if (d.addcmt) {
      const i = +d.addcmt; const inp = document.querySelector(`[data-cmtin="${i}"]`);
      if (!inp.value.trim()) return;
      st.parrafos[i].coment.push({ id: uid('c'), q: st.yo, f: nowStr(), t: inp.value.trim() });
      log('comentó el párrafo ' + (i + 1)); save(); renderComments(i);
      document.querySelector(`[data-togglecmt="${i}"]`).textContent = '💬 Comentarios (' + st.parrafos[i].coment.length + ')';
      return;
    }
    if (d.conv) return convert(d.conv);
    if (d.copyconv != null || d.addconv != null) {
      const box = t.closest('[id^="cvRes-"]'); const r = box._cands[+(d.copyconv ?? d.addconv)];
      if (d.copyconv != null) { navigator.clipboard.writeText(Refs.toText(Refs.format(r, box._sty))); toast('Referencia copiada'); }
      else { addRef(Object.assign({}, r)); if (st.paso === 'referencias') render(); else renderTools(); }
      return;
    }
    if (d.refedit) return refModal(st.refs.find(r => r.id === d.refedit));
    if (d.refdel) { const r = st.refs.find(x => x.id === d.refdel); modal('¿Eliminar referencia?', `<p>Se eliminará <b>[@${esc(r.key)}]</b>. Las marcas en el texto quedarán marcadas como faltantes.</p>`, [{ t: 'Cancelar' }, { t: 'Eliminar', cls: 'accent', fn: () => { st.refs = st.refs.filter(x => x.id !== r.id); log('eliminó la referencia ' + r.key); save(); render(); } }]); return; }
    if (d.dl) return dl(d.dl);
    if (d.vote) { const [m, v] = d.vote.split('|'); if (m !== st.yo) return; st.votos[m] = Object.assign(st.votos[m] || {}, { voto: v }); log('votó: ' + v); save(); render(); return; }
    if (d.rub) { const [i, n] = d.rub.split('|').map(Number); st.rubrica[i] = n; save(); render(); return; }

    switch (d.act) {
      case 'editReq': return editReqModal();
      case 'customJournal': return customJournalModal();
      case 'loadIssue': return loadIssue();
      case 'artDoi': {
        const v = $('#artDoi').value; if (!Refs.findDOI(v)) return toast('Ingresa un DOI válido');
        toast('Buscando DOI…'); try { setArticulo(await Refs.byDOI(v)); } catch (er) { toast('No se encontró ese DOI'); } return;
      }
      case 'skeleton': return skeleton();
      case 'copyEq': navigator.clipboard.writeText(M.ecuacion()); return toast('Ecuación copiada');
      case 'addReg': {
        const r = { base: $('#rgBase').value.trim(), cadena: $('#rgCad').value.trim(), res: $('#rgRes').value, sel: $('#rgSel').value, fecha: new Date().toLocaleDateString('es-PE') };
        if (!r.base) return toast('Indica la base de datos');
        st.busqueda.registros.push(r); log('registró una búsqueda en ' + r.base); save(); render(); return;
      }
      case 'togglePlain': plain = !plain; render(); return;
      case 'preview': return previewModal();
      case 'addPar': if (st.parrafos.length < 4) { st.parrafos.splice(st.parrafos.length - 1, 0, { id: uid('par'), funcion: 'argumento2', owner: st.yo, texto: '', overrides: {}, aprob: {}, coment: [] }); save(); render(); } return;
      case 'delPar': {
        const last = st.parrafos[st.parrafos.length - 2];
        if (st.parrafos.length > 2) modal('¿Quitar un párrafo?', `<p>Se quitará el párrafo ${st.parrafos.length - 1} (${esc((last.texto || 'vacío').slice(0, 80))}…). El cierre se mantiene como último párrafo.</p>`, [{ t: 'Cancelar' }, { t: 'Quitar', cls: 'accent', fn: () => { st.parrafos.splice(st.parrafos.length - 2, 1); save(); render(); } }]);
        return;
      }
      case 'refAdd': {
        const v = $('#refIn').value.trim(); if (!v) return;
        const box = $('#refCands'); box.innerHTML = '<span class="spinner"></span> Buscando…';
        try {
          const doi = Refs.findDOI(v);
          if (doi) { addRef(await Refs.byDOI(doi)); render(); return; }
          if (/^\s*(pmid:?\s*)?\d{6,9}\s*$/i.test(v)) { addRef(await Refs.byPMID(v.replace(/\D/g, ''))); render(); return; }
          const c = await Refs.search(v, 4);
          box._c = c;
          box.innerHTML = c.length ? '<div class="small muted">Elige la coincidencia correcta:</div>' + c.map((r, k) => `<div class="cand" data-pickcand="${k}">${Refs.toHTML(Refs.vancouver(r))}</div>`).join('') : '<div class="note warn">Sin coincidencias; ingrésala manualmente.</div>';
        } catch (er) { box.innerHTML = '<div class="note warn">Error de conexión con Crossref/OpenAlex. Ingrésala manualmente.</div>'; }
        return;
      }
      case 'refManual': return refModal(null);
      case 'bqAddRef': {
        const v = $('#bqRef').value.trim(); if (!v) return;
        toast('Buscando…');
        try {
          if (Refs.findDOI(v)) addRef(await Refs.byDOI(v));
          else if (/^\s*(pmid:?\s*)?\d{6,9}\s*$/i.test(v)) addRef(await Refs.byPMID(v.replace(/\D/g, '')));
          else return toast('Ingresa un DOI o PMID; para texto libre usa el paso 5');
          render();
        } catch (er) { toast('No se encontró; agrégala en el paso 5'); }
        return;
      }
      case 'copyRefs': navigator.clipboard.writeText(M.referenciasFormateadas().map((x, i) => (M.estilo() === 'apa' ? '' : (i + 1) + '. ') + Refs.toText(x.seg)).join('\n')); return toast('Lista copiada');
      case 'copyLetter': {
        const txt = [st.titulo, '', st.saludo, ...M.cuerpoSegmentos().map(s => s.map(g => g.sup ? '^' + g.t : g.t).join('')), '', 'Referencias', ...M.referenciasFormateadas().map((x, i) => (M.estilo() === 'apa' ? '' : (i + 1) + '. ') + Refs.toText(x.seg))].join('\n');
        navigator.clipboard.writeText(txt); return toast('Texto copiado');
      }
      case 'zip': {
        const ids = ['carta', ...(M.revista().documentos || []).filter(dd => Docs.GEN[dd]), 'lista_verificacion', 'informe'];
        try { toast('Generando paquete…', 2000); await Docs.paquete(M, [...new Set(ids)]); log('descargó el paquete de envío'); save(); } catch (er) { toast('Error: ' + er.message, 4000); }
        return;
      }
      case 'exportJSON': return exportJSON();
    }
  });

  document.addEventListener('click', e => {
    const c = e.target.closest('[data-pickcand]'); if (!c) return;
    const box = $('#refCands'); addRef(Object.assign({}, box._c[+c.dataset.pickcand])); render();
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.par != null) {
      const i = +t.dataset.par; st.parrafos[i].texto = t.value; st.parrafos[i].ult = { q: st.yo, t: Date.now() }; captureSel(i);
      log('editó el párrafo ' + (i + 1), 'p' + i + st.yo);
      updatePara(i); save(); return;
    }
    if (t.dataset.bind) {
      setPath(st, t.dataset.bind, t.value);
      if (t.dataset.orcid != null) { const ok = Analysis.orcidValid(t.value); t.classList.toggle('good', ok); t.classList.toggle('bad', !!t.value && !ok); const msg = t.parentElement.querySelector('[data-orcid-msg]'); if (msg) msg.textContent = !t.value ? 'Se valida el dígito verificador (ISO 7064)' : ok ? '✓ Dígito verificador correcto' : '✗ Formato o dígito verificador inválido'; }
      if (/^busqueda\.[pico]$/.test(t.dataset.bind)) { const eq = M.ecuacion(); $('#eqOut').innerHTML = esc(eq) || '<span class="muted">Completa al menos dos conceptos.</span>'; const rc = $('#rgCad'); if (rc) rc.value = eq; }
      if (/^equipo/.test(t.dataset.bind)) renderTop();
      if (t.dataset.bind === 'titulo' || t.dataset.bind === 'resumen') renderSide();
      save(); return;
    }
    if (t.dataset.bindNum) { st[t.dataset.bindNum] = Number(t.value) || 0; save(); return; }
    if (t.id === 'jq') { fQ = t.value; const pos = t.selectionStart; render(); const n = $('#jq'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.id === 'connQ') { connQ = t.value; renderTools(); const n = $('#connQ'); n.focus(); n.setSelectionRange(connQ.length, connQ.length); return; }
    if (t.id === 'synQ') { synQ = t.value; renderTools(); const n = $('#synQ'); n.focus(); n.setSelectionRange(synQ.length, synQ.length); return; }
    if (t.dataset.votejust) { st.votos[t.dataset.votejust] = Object.assign(st.votos[t.dataset.votejust] || {}, { just: t.value }); save(); return; }
  });

  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.corr) { st.equipo.forEach(m => m.rol = m.id === d.corr ? 'corresponsal' : 'coautor'); save(); render(); return; }
    if (d.credit != null) { const m = st.equipo[+d.credit]; m.credit = [...t.closest('.credit-list').querySelectorAll('input:checked')].map(x => x.value); save(); return; }
    if (d.bindCheck) { setPath(st, d.bindCheck, t.checked); if (d.bindCheck === 'ia.usado') $('#iaDet').classList.toggle('hidden', !t.checked); save(); return; }
    if (d.pfun != null) { st.parrafos[+d.pfun].funcion = t.value; save(); render(); return; }
    if (d.powner != null) { st.parrafos[+d.powner].owner = t.value; log('asignó el párrafo ' + (+d.powner + 1) + ' a ' + M.nombre(t.value)); save(); render(); return; }
    if (d.docok) { st.docsOk[d.docok] = t.checked; save(); return; }
    if (t.id === 'showAll') { artState.showAll = t.checked; render(); return; }
  });

  function captureSel(i) { const ta = document.querySelector(`[data-par="${i}"]`); if (!ta) return; active = { i, s: ta.selectionStart, e: ta.selectionEnd }; document.querySelectorAll('.para').forEach(p => p.classList.toggle('focus', +p.dataset.pidx === i)); if (toolTab !== 'citar' || true) $('#toolsTarget').textContent = 'Inserta en: párrafo ' + (i + 1); }
  document.addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.par != null) captureSel(+e.target.dataset.par); });
  ['keyup', 'mouseup', 'select'].forEach(ev => document.addEventListener(ev, e => { if (e.target.dataset && e.target.dataset.par != null) captureSel(+e.target.dataset.par); }));
  document.addEventListener('keydown', e => {
    if (e.target.dataset && e.target.dataset.par != null && e.key === 'Enter') { e.preventDefault(); toast('Cada ventana es un párrafo: continúa en la siguiente.'); }
    if (e.target.dataset && e.target.dataset.cmtin != null && e.key === 'Enter') document.querySelector(`[data-addcmt="${e.target.dataset.cmtin}"]`).click();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); toast('Guardado en este navegador'); }
  });
  // pegar: sin saltos de línea
  document.addEventListener('paste', e => {
    if (!(e.target.dataset && e.target.dataset.par != null)) return;
    const txt = (e.clipboardData || window.clipboardData).getData('text');
    if (/\n/.test(txt)) { e.preventDefault(); document.execCommand('insertText', false, txt.replace(/\s*\n\s*/g, ' ')); }
  });

  /* ---------- Barra superior ---------- */
  $('#projTitle').addEventListener('input', e => { st.proyecto = e.target.value; save(); });
  $('#whoami').addEventListener('change', e => { st.yo = e.target.value; save(); render(); toast('Ahora escribes como ' + M.nombre(st.yo)); });
  $('#btnShare').onclick = share;
  $('#btnMerge').onclick = () => $('#fileInput').click();
  $('#btnMore').onclick = moreMenu;
  function openTools() { $('#layout').classList.remove('tools-closed'); localStorage.setItem(LS + '_tools', '1'); }
  $('#btnTools').onclick = () => { const c = $('#layout').classList.toggle('tools-closed'); localStorage.setItem(LS + '_tools', c ? '0' : '1'); renderTools(); };
  $('#btnCloseTools').onclick = () => { $('#layout').classList.add('tools-closed'); localStorage.setItem(LS + '_tools', '0'); };
  $('#toolsTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; toolTab = b.dataset.t; renderTools(); });
  $('#fileInput').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { incoming(JSON.parse(rd.result), 'en archivo'); } catch (er) { toast('No es un archivo de CartaLab válido'); } e.target.value = ''; };
    rd.readAsText(f);
  });

  /* ---------- Inicio ---------- */
  if (localStorage.getItem(LS + '_tools') === '0' || window.innerWidth < 1100) $('#layout').classList.add('tools-closed');
  render(); renderTools(); renderAutor();
  if (location.hash.startsWith('#p=')) {
    decodeState(location.hash.slice(3)).then(obj => { history.replaceState(null, '', location.pathname); incoming(obj, 'por enlace'); }).catch(() => toast('El enlace está incompleto o dañado'));
  }
  window.addEventListener('beforeunload', () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) { } });
})();
