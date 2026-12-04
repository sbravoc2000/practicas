/* =====================================================================
   CartaLab · Generación de documentos Word (.docx) y paquete ZIP
   Usa docx.js (vendor/docx.js), cargado solo cuando se exporta.
   ===================================================================== */
const Docs = (() => {
  let loading = null;
  function loadLibs() {
    if (window.docx && window.JSZip) return Promise.resolve();
    if (loading) return loading;
    const add = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); });
    loading = Promise.all([window.docx ? 1 : add('vendor/docx.js'), window.JSZip ? 1 : add('vendor/jszip.min.js')]);
    return loading;
  }

  const CM = 567; // twips por cm
  const COLORS = { principal: 'CFE0FF', subsidiaria: 'D9F0DF', cita: 'FFE6AD', final: 'E7D9FF' };

  function fecha() {
    const d = new Date();
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
    return d.getDate() + ' de ' + meses[d.getMonth()] + ' de ' + d.getFullYear();
  }

  /* ---------- Fábrica de documento ---------- */
  function build(M, children, opts = {}) {
    const D = window.docx;
    const f = opts.formato || M.formato();
    const font = f.fuente || 'Arial';
    const size = Math.round((f.tamano || 12) * 2);
    const line = Math.round(240 * (f.interlineado || 1.5));
    const carta = (f.papel || '').toLowerCase() === 'carta';
    const mg = f.margenes || { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 };
    const footerAlign = /izquierda/.test(f.numPagina || '') ? D.AlignmentType.LEFT : (/centro/.test(f.numPagina || '') ? D.AlignmentType.CENTER : D.AlignmentType.RIGHT);
    const pageNum = new D.Paragraph({ alignment: footerAlign, children: [new D.TextRun({ children: [D.PageNumber.CURRENT], font, size: size - 2 })] });
    const props = {
      page: {
        size: carta ? { width: 12240, height: 15840 } : { width: 11906, height: 16838 },
        margin: { top: Math.round(mg.sup * CM), bottom: Math.round(mg.inf * CM), left: Math.round(mg.izq * CM), right: Math.round(mg.der * CM) }
      }
    };
    if (opts.lineNumbers) props.lineNumbers = { countBy: 1, restart: D.LineNumberRestartFormat.CONTINUOUS };
    const top = /superior/.test(f.numPagina || '');
    return new D.Document({
      creator: 'CartaLab', title: opts.title || 'Documento', description: 'Generado con CartaLab',
      styles: { default: { document: { run: { font, size }, paragraph: { spacing: { line, lineRule: D.LineRuleType.AUTO, after: opts.after != null ? opts.after : 120 } } } } },
      sections: [{ properties: props, headers: top ? { default: new D.Header({ children: [pageNum] }) } : undefined, footers: top ? undefined : { default: new D.Footer({ children: [pageNum] }) }, children }]
    });
  }

  /* ---------- Atajos ---------- */
  function P(text, o = {}) {
    const D = window.docx;
    const runs = Array.isArray(text) ? text : [new D.TextRun({ text: text || '', bold: o.bold, italics: o.italics, size: o.size, color: o.color })];
    return new D.Paragraph({ children: runs, alignment: o.align, spacing: o.spacing, indent: o.indent, heading: o.heading, keepNext: o.keepNext });
  }
  const R = (t, o = {}) => new window.docx.TextRun(Object.assign({ text: t }, o));
  const segRuns = (segs, base = {}) => segs.map(s => R(s.t, Object.assign({}, base, s.sup ? { superScript: true } : {}, s.i ? { italics: true } : {})));
  const H = (t, size) => P([R(t, { bold: true, size: size || 26 })], { spacing: { before: 240, after: 120 }, keepNext: true });

  function openTable(rows, widths) {
    const D = window.docx;
    const none = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const line = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' };
    const total = widths.reduce((a, b) => a + b, 0);
    return new D.Table({
      width: { size: 100, type: D.WidthType.PERCENTAGE },
      borders: { top: line, bottom: line, left: none, right: none, insideHorizontal: none, insideVertical: none },
      rows: rows.map((r, ri) => new D.TableRow({
        tableHeader: ri === 0,
        children: r.map((c, ci) => new D.TableCell({
          width: { size: Math.round(100 * widths[ci] / total), type: D.WidthType.PERCENTAGE },
          borders: ri === 0 ? { bottom: line, top: line, left: none, right: none } : { top: none, bottom: none, left: none, right: none },
          margins: { top: 60, bottom: 60, left: 80, right: 80 },
          children: (Array.isArray(c) ? c : [c]).map(x => typeof x === 'string' ? P([R(x, { bold: ri === 0, size: 20 })], { spacing: { after: 0, line: 260 } }) : x)
        }))
      }))
    });
  }

  function firmas(M) {
    const out = [P(''), P('Atentamente,')];
    M.miembros().forEach(m => {
      out.push(P(''), P(''), P('_______________________________'), P([R(m.nombre || '[Nombre completo]', { bold: true })], { spacing: { after: 0 } }));
      out.push(P((m.grado ? m.grado + '. ' : '') + (m.filiacion || '[Filiación]'), { spacing: { after: 0 } }));
      out.push(P('ORCID: ' + (m.orcid || '[0000-0000-0000-0000]') + (m.correo ? ' · ' + m.correo : '')));
    });
    return out;
  }
  function encabezadoCarta(M) {
    const rv = M.revista();
    return [
      P((M.ciudad() || 'Lima') + ', ' + fecha(), { align: window.docx.AlignmentType.RIGHT }),
      P(''),
      P([R('Señor(a) Editor(a) en jefe', { bold: true })], { spacing: { after: 0 } }),
      P(rv.nombre, { spacing: { after: 0 } }),
      P('Presente.-'),
      P('')
    ];
  }
  const autoresTxt = M => M.miembros().map(m => m.nombre || '[Autor]').join(', ');

  /* ---------- 1. Carta al editor ---------- */
  function carta(M, { anonimo = false } = {}) {
    const D = window.docx;
    const f = M.formato();
    const just = f.alineacion === 'justificado' ? D.AlignmentType.JUSTIFIED : D.AlignmentType.LEFT;
    const ch = [];
    ch.push(P([R(M.st.titulo || '[Título de la carta]', { bold: true, size: Math.round((f.tamano || 12) * 2) + 4 })], { align: D.AlignmentType.CENTER, spacing: { after: 60 } }));
    if (M.st.tituloEn) ch.push(P([R(M.st.tituloEn, { italics: true })], { align: D.AlignmentType.CENTER }));
    if (!anonimo) {
      const affs = M.afiliaciones();
      ch.push(P(M.miembros().flatMap((m, i) => [R((i ? ', ' : '') + (m.nombre || '[Autor ' + (i + 1) + ']')), R(String(affs.idx[i]), { superScript: true })]), { align: D.AlignmentType.CENTER, spacing: { before: 120 } }));
      affs.lista.forEach((a, i) => ch.push(P([R(String(i + 1), { superScript: true, size: 18 }), R(' ' + a, { size: 18 })], { align: D.AlignmentType.CENTER, spacing: { after: 0 } })));
    }
    ch.push(P(''));
    ch.push(P(M.st.saludo || 'Señor Editor:', { spacing: { after: 160 } }));
    M.cuerpoSegmentos().forEach(segs => ch.push(new D.Paragraph({ children: segRuns(segs), alignment: just, spacing: { after: 160 } })));
    ch.push(H('Referencias', (f.tamano || 12) * 2));
    M.referenciasFormateadas().forEach((x, i) => {
      const lead = M.estilo() === 'apa' ? [] : [R((i + 1) + '. ')];
      ch.push(new D.Paragraph({ children: lead.concat(segRuns(x.seg)), indent: M.estilo() === 'apa' ? { left: 720, hanging: 720 } : { left: 400, hanging: 400 }, spacing: { after: 80 } }));
    });
    if (!anonimo) {
      ch.push(H('Declaraciones', (f.tamano || 12) * 2));
      const c = M.corresponsal();
      ch.push(P([R('Correspondencia: ', { bold: true }), R((c.nombre || '[Autor corresponsal]') + (c.correo ? '. Correo: ' + c.correo : '') + (M.st.direccion ? '. Dirección: ' + M.st.direccion : ''))]));
      ch.push(P([R('Contribuciones de autoría (CRediT): ', { bold: true }), R(M.contribTxt())]));
      ch.push(P([R('Financiamiento: ', { bold: true }), R(M.st.financiamiento || 'Autofinanciado.')]));
      ch.push(P([R('Conflictos de interés: ', { bold: true }), R(M.st.conflictos || 'Los autores declaran no tener conflictos de interés.')]));
      ch.push(P([R('Uso de inteligencia artificial: ', { bold: true }), R(M.iaTxt())]));
    }
    return build(M, ch, { title: 'Carta al editor', lineNumbers: anonimo ? !!f.numLinea : false });
  }

  /* ---------- 2. Carta de presentación ---------- */
  function presentacion(M) {
    const rv = M.revista(), tp = M.tipo();
    const ch = encabezadoCarta(M);
    ch.push(P('De nuestra consideración:'));
    ch.push(P('Por medio de la presente, sometemos a evaluación la ' + (tp.nombre || 'carta al editor').toLowerCase() + ' titulada «' + (M.st.titulo || '[Título]') + '», para su posible publicación en ' + rv.nombre + '.'));
    if (M.st.modo === 'respuesta' && M.st.articulo) {
      const a = M.st.articulo;
      ch.push(P('La carta comenta el artículo «' + a.title + '»' + (a.authors && a.authors[0] ? ', de ' + (a.authors[0].family || a.authors[0].literal) + (a.authors.length > 1 ? ' et al.' : '') : '') + ', publicado en ' + (a.year || '') + (a.volume ? ' (vol. ' + a.volume + (a.issue ? ', n.º ' + a.issue : '') + ')' : '') + (a.doi ? ' (doi:' + a.doi + ')' : '') + '.'));
    }
    ch.push(P('Consideramos que su contenido es de interés para los lectores de la revista porque ' + (M.st.tema && M.st.tema.relevancia ? M.st.tema.relevancia : '[explique en una o dos líneas el aporte de la carta]') + '.'));
    ch.push(P('Declaramos que el manuscrito es original e inédito, que no ha sido publicado total ni parcialmente y que no se encuentra en evaluación en otra revista. Todos los autores hemos leído y aprobado la versión final, cumplimos los criterios de autoría del ICMJE y hemos seguido las instrucciones para los autores de la revista.'));
    ch.push(P('Respecto del uso de inteligencia artificial: ' + M.iaTxt()));
    ch.push(P('Financiamiento: ' + (M.st.financiamiento || 'Autofinanciado.') + ' Conflictos de interés: ' + (M.st.conflictos || 'Ninguno.')));
    const c = M.corresponsal();
    ch.push(P('El autor corresponsal es ' + (c.nombre || '[Nombre]') + (c.correo ? ' (' + c.correo + ')' : '') + '.'));
    return build(M, ch.concat(firmas(M)), { title: 'Carta de presentación' });
  }

  /* ---------- 3. Declaración jurada ---------- */
  function declaracion(M) {
    const D = window.docx;
    const rv = M.revista();
    const ch = [P([R('DECLARACIÓN JURADA DE AUTORÍA, ORIGINALIDAD, FINANCIAMIENTO Y CONFLICTOS DE INTERÉS', { bold: true })], { align: D.AlignmentType.CENTER }), P('')];
    ch.push(P('Los autores que suscribimos declaramos bajo juramento que el manuscrito titulado «' + (M.st.titulo || '[Título]') + '», del tipo «' + (M.tipo().nombre || 'Carta al editor') + '», remitido a ' + rv.nombre + ':'));
    ['es original e inédito y no ha sido publicado ni enviado simultáneamente a otra revista;',
      'ha sido leído y aprobado en su versión final por todos los autores, quienes cumplimos los criterios de autoría del ICMJE;',
      'no incurre en plagio, fabricación ni falsificación de datos, y cita adecuadamente todas las fuentes;',
      'no incluiremos ni retiraremos autores una vez iniciado el proceso editorial;',
      'en caso de ser aceptado, autorizamos su publicación y difusión según la licencia de la revista.'].forEach((t, i) => ch.push(P('(' + String.fromCharCode(97 + i) + ') ' + t, { indent: { left: 360 } })));
    ch.push(H('Autores, filiación y contribución'));
    const rows = [['Autor', 'Filiación (ciudad, país)', 'Correo / ORCID', 'Contribución CRediT']];
    M.miembros().forEach(m => rows.push([m.nombre || '—', [m.filiacion, m.ciudad, m.pais].filter(Boolean).join(', ') || '—', (m.correo || '—') + ' · ' + (m.orcid || '—'), (m.credit || []).join('; ') || '—']));
    ch.push(openTable(rows, [22, 28, 24, 26]));
    ch.push(H('Financiamiento'));
    ch.push(P(M.st.financiamiento || 'Autofinanciado.'));
    ch.push(H('Conflictos de interés'));
    ch.push(P(M.st.conflictos || 'Los autores declaran no tener conflictos de interés.'));
    ch.push(H('Uso de inteligencia artificial'));
    ch.push(P(M.iaTxt()));
    ch.push(P(''), P((M.ciudad() || 'Lima') + ', ' + fecha()));
    return build(M, ch.concat(firmas(M).slice(1)), { title: 'Declaración jurada' });
  }

  /* ---------- 4. Página del título ---------- */
  function paginaTitulo(M) {
    const D = window.docx;
    const affs = M.afiliaciones();
    const ch = [P([R('Página del título', { bold: true, size: 22, color: '666666' })])];
    ch.push(P([R('Tipo de artículo: ', { bold: true }), R(M.tipo().nombre || 'Carta al editor')]));
    ch.push(P([R(M.st.titulo || '[Título]', { bold: true, size: 30 })], { spacing: { before: 200, after: 80 } }));
    if (M.st.tituloEn) ch.push(P([R(M.st.tituloEn, { italics: true })]));
    ch.push(H('Autores'));
    M.miembros().forEach((m, i) => ch.push(P([R(m.nombre || '[Autor]', { bold: true }), R(String(affs.idx[i]), { superScript: true }), R((m.grado ? ', ' + m.grado : '') + (m.orcid ? ' · ORCID: ' + m.orcid : ''))], { spacing: { after: 40 } })));
    ch.push(H('Filiaciones'));
    affs.lista.forEach((a, i) => ch.push(P([R(String(i + 1), { superScript: true }), R(' ' + a)], { spacing: { after: 40 } })));
    const c = M.corresponsal();
    ch.push(H('Autor corresponsal'));
    ch.push(P((c.nombre || '[Nombre]') + (c.correo ? ' · ' + c.correo : '') + (c.telefono ? ' · ' + c.telefono : '') + (M.st.direccion ? ' · ' + M.st.direccion : '')));
    ch.push(H('Recuento'));
    ch.push(P('Palabras del texto: ' + M.palabras() + ' · Referencias: ' + M.st.refs.length + ' · Tablas/figuras: ' + (M.st.figuras || 0)));
    ch.push(H('Declaraciones'));
    ch.push(P([R('Contribuciones: ', { bold: true }), R(M.contribTxt())]));
    ch.push(P([R('Financiamiento: ', { bold: true }), R(M.st.financiamiento || 'Autofinanciado.')]));
    ch.push(P([R('Conflictos de interés: ', { bold: true }), R(M.st.conflictos || 'Ninguno.')]));
    ch.push(P([R('Uso de IA: ', { bold: true }), R(M.iaTxt())]));
    return build(M, ch, { title: 'Página del título' });
  }

  /* ---------- 5. Otros documentos breves ---------- */
  function simple(M, titulo, parrafos, conFirmas = true) {
    const D = window.docx;
    const ch = encabezadoCarta(M);
    ch.splice(2, 0, P([R(titulo.toUpperCase(), { bold: true })], { align: D.AlignmentType.CENTER }));
    parrafos.forEach(t => ch.push(P(t)));
    return build(M, conFirmas ? ch.concat(firmas(M)) : ch, { title: titulo });
  }
  const T = M => '«' + (M.st.titulo || '[Título]') + '»';
  const cesion = M => simple(M, 'Declaración de exclusividad y cesión de derechos', [
    'Los autores del manuscrito ' + T(M) + ' declaramos que es un trabajo original e inédito, que no ha sido publicado ni se encuentra en evaluación en otra revista, y que nos comprometemos a no presentarlo a otra publicación mientras dure el proceso editorial en ' + M.revista().nombre + '.',
    'En caso de aceptación, cedemos a la revista los derechos de publicación y distribución del artículo bajo la licencia que esta utilice (por ejemplo, Creative Commons CC BY 4.0), conservando los derechos morales de autoría.',
    'Declaramos asimismo los siguientes conflictos de interés: ' + (M.st.conflictos || 'ninguno') + '.']);
  const ia = M => simple(M, 'Declaración de uso de inteligencia artificial', [
    'En relación con el manuscrito ' + T(M) + ', los autores declaramos: ' + M.iaTxt(),
    'Los autores revisamos y editamos todo el contenido y asumimos plena responsabilidad por la exactitud, originalidad e integridad del manuscrito. Ninguna herramienta de IA figura como autor.']);
  const institucional = M => simple(M, 'Constancia de conocimiento institucional', [
    'Quien suscribe, [nombre y cargo de la autoridad], de [institución], hace constar que tiene conocimiento del envío del manuscrito ' + T(M) + ', elaborado por ' + autoresTxt(M) + ', a la revista ' + M.revista().nombre + '.',
    'Se expide la presente a solicitud de los interesados.'], false);
  const originalidad = M => simple(M, 'Formulario de originalidad', [
    'Los autores declaramos que el manuscrito ' + T(M) + ' es original, que todas las ideas, datos y textos de terceros han sido debidamente citados y que no contiene plagio ni autoplagio.',
    'Autorizamos a la revista a verificar la originalidad mediante software de detección de similitud.']);
  const solicitud = M => simple(M, 'Carta de solicitud de publicación', [
    'Los abajo firmantes solicitamos la evaluación y publicación del manuscrito ' + T(M) + ' en ' + M.revista().nombre + '.',
    'Todos los autores hemos participado en su elaboración, conocemos y aprobamos su contenido final y aceptamos las normas de la revista.']);
  const eticos = M => simple(M, 'Declaración de principios éticos para la publicación', [
    'Los autores del manuscrito ' + T(M) + ' declaramos cumplir las recomendaciones del ICMJE y los principios de COPE: originalidad, autoría responsable, citación adecuada, transparencia en conflictos de interés y financiamiento, y ausencia de publicación redundante.',
    'Al tratarse de una carta al editor que no involucra participantes humanos ni datos personales, no requiere aprobación de un comité de ética (salvo que incluya datos propios de investigación).']);

  function checklist(M) {
    const D = window.docx;
    const ch = [P([R('Lista de verificación de envío', { bold: true, size: 30 })]), P(M.revista().nombre + ' · ' + (M.tipo().nombre || '') + ' · ' + fecha())];
    const rows = [['Criterio', 'Estado', 'Detalle']];
    M.verificacion().forEach(c => rows.push([c.t, c.s === 'ok' ? 'Cumple' : c.s === 'info' ? 'Info' : c.s === 'warn' ? 'Revisar' : 'No cumple', c.d || '']));
    ch.push(openTable(rows, [40, 14, 46]));
    return build(M, ch, { title: 'Lista de verificación', formato: Object.assign({}, M.formato(), { interlineado: 1.15, tamano: 11 }) });
  }

  /* ---------- 6. Informe de la práctica ---------- */
  function informe(M) {
    const D = window.docx;
    const rv = M.revista(), tp = M.tipo();
    const ch = [];
    ch.push(P([R('Informe de la práctica: carta al editor', { bold: true, size: 36 })]));
    ch.push(P([R('Taller de herramientas de investigación en salud · ' + fecha(), { color: '666666' })], { spacing: { after: 0 } }));
    ch.push(P([R('Docente: ' + AUTOR.nombre + ' · CartaLab', { color: '666666', size: 20 })]));
    ch.push(openTable([
      ['Dato', 'Detalle'],
      ['Proyecto', M.st.proyecto || '—'],
      ['Equipo', M.miembros().map(m => m.nombre || '—').join('; ')],
      ['Revista', rv.nombre + ' (' + rv.pais + ')'],
      ['Tipo de carta', tp.nombre || '—'],
      ['Modalidad', M.st.modo === 'respuesta' ? 'Respuesta a un artículo del último número' : 'Propuesta de tema'],
      ['Título', M.st.titulo || '—']
    ], [25, 75]));

    ch.push(H('1. Cumplimiento de requisitos'));
    const v = M.verificacion();
    const sc = M.puntaje();
    ch.push(P('Puntaje de verificación automática: ' + sc.pct + ' % (' + sc.ok + ' de ' + sc.total + ' criterios cumplidos). Estado: ' + sc.estado + '.'));
    const rows = [['Criterio', 'Estado', 'Detalle']];
    v.forEach(c => rows.push([c.t, c.s === 'ok' ? 'Cumple' : c.s === 'info' ? 'Info' : c.s === 'warn' ? 'Revisar' : 'No cumple', c.d || '']));
    ch.push(openTable(rows, [38, 14, 48]));

    ch.push(H('2. Estructura de los párrafos'));
    ch.push(P([R('Leyenda: ', { bold: true }), ...['principal', 'subsidiaria', 'cita', 'final'].map(k => R(' ' + TIPOS_ORACION[k].corto + ' ', { shading: { type: D.ShadingType.CLEAR, fill: COLORS[k], color: 'auto' } })).flatMap(r => [r, R('  ')])]));
    M.analisis().forEach((a, i) => {
      const p = M.st.parrafos[i];
      ch.push(P([R('Párrafo ' + (i + 1) + ' · ' + (FUNCIONES_PARRAFO.find(x => x.id === p.funcion) || {}).nombre + ' · ' + a.w + ' palabras · ' + a.score + ' % estructura', { bold: true })], { spacing: { before: 160 } }));
      const runs = [];
      a.ss.forEach(s => {
        const segs = Analysis.renderCitations(s.text, M.citeCtx());
        segs.forEach(sg => runs.push(R(sg.t, { superScript: !!sg.sup, shading: { type: D.ShadingType.CLEAR, fill: COLORS[s.tipo], color: 'auto' } })));
        runs.push(R(' '));
      });
      ch.push(new D.Paragraph({ children: runs, alignment: D.AlignmentType.JUSTIFIED }));
      ch.push(P([R('Controles: ', { bold: true, size: 18 }), R(a.checks.map(c => (c.ok ? '✓ ' : '✗ ') + c.m).join(' · '), { size: 18 })]));
    });

    ch.push(H('3. Métricas de redacción'));
    const met = M.metricas();
    ch.push(openTable([
      ['Indicador', 'Valor', 'Referencia'],
      ['Palabras del texto', String(met.palabras), met.limite ? 'Límite: ' + met.limite : 'Sin límite especificado'],
      ['Oraciones', String(met.oraciones), '—'],
      ['Promedio de palabras por oración', String(met.promedio), '15–25 recomendado'],
      ['Oraciones > 35 palabras', String(met.largas), '0 ideal'],
      ['Posibles pasivas', String(met.pasivas), 'Preferir voz activa'],
      ['Expresiones poco concisas', String(met.wordy), '0 ideal'],
      ['Conectores distintos usados', String(met.conectores), '≥ 4 sugerido'],
      ['Referencias', String(M.st.refs.length), M.tipo().refs ? 'Máximo: ' + M.tipo().refs : '—'],
      ['Referencias con DOI', met.doiPct + ' %', '100 % ideal'],
      ['Referencias de los últimos 5 años', met.recientesPct + ' %', '—']
    ], [46, 18, 36]));

    ch.push(H('4. Búsqueda de información'));
    const b = M.st.busqueda || {};
    ch.push(P([R('Pregunta / PICO: ', { bold: true }), R(['P: ' + (b.p || '—'), 'I: ' + (b.i || '—'), 'C: ' + (b.c || '—'), 'O: ' + (b.o || '—')].join(' · '))]));
    ch.push(P([R('Ecuación: ', { bold: true }), R(M.ecuacion() || '—', { font: 'Consolas', size: 18 })]));
    if ((b.registros || []).length) {
      const rr = [['Base', 'Ecuación / filtros', 'Resultados', 'Seleccionados', 'Fecha']];
      b.registros.forEach(x => rr.push([x.base || '', x.cadena || '', String(x.res || ''), String(x.sel || ''), x.fecha || '']));
      ch.push(openTable(rr, [16, 44, 13, 14, 13]));
    } else ch.push(P('No se registraron búsquedas en la bitácora.'));

    ch.push(H('5. Trabajo colaborativo'));
    const col = M.colaboracion();
    const cr = [['Integrante', 'Rol', 'Párrafos a cargo', 'Palabras aportadas', 'Aprobaciones dadas', 'Comentarios']];
    col.forEach(c => cr.push([c.nombre, c.rol, c.parrafos, String(c.palabras), String(c.aprob), String(c.coment)]));
    ch.push(openTable(cr, [24, 14, 16, 16, 16, 14]));
    const log = (M.st.log || []).slice(-25);
    if (log.length) {
      ch.push(P([R('Últimas acciones registradas', { bold: true })], { spacing: { before: 160 } }));
      log.forEach(l => ch.push(P([R(l.f + ' · ', { color: '777777', size: 18 }), R((M.nombre(l.q) || '') + ': ' + l.a, { size: 18 })], { spacing: { after: 0 } })));
    }

    ch.push(H('6. Decisión de envío'));
    const votos = M.votos();
    votos.forEach(x => ch.push(P([R(x.nombre + ': ', { bold: true }), R(x.voto ? (x.voto === 'si' ? 'Sí enviar' : x.voto === 'no' ? 'No enviar' : 'Enviar con cambios') : 'Sin voto'), R(x.just ? ' — ' + x.just : '')])));
    ch.push(P([R('Decisión del equipo: ', { bold: true }), R(M.decision())]));

    ch.push(H('7. Rúbrica (autoevaluación y calificación docente)'));
    const rb = [['Criterio', 'Descripción', 'Autoevaluación (1–4)', 'Docente (1–4)']];
    RUBRICA.forEach((r, i) => rb.push([r.c, r.d, String((M.st.rubrica || {})[i] || '—'), '']));
    ch.push(openTable(rb, [24, 46, 15, 15]));

    ch.push(H('8. Reflexión del equipo'));
    ch.push(P(M.st.reflexion || '[¿Qué aprendieron?, ¿qué fue lo más difícil?, ¿qué harían distinto?]'));

    ch.push(H('Anexo. Carta final'));
    ch.push(P([R(M.st.titulo || '', { bold: true })]));
    ch.push(P(M.st.saludo || 'Señor Editor:'));
    M.cuerpoSegmentos().forEach(segs => ch.push(new D.Paragraph({ children: segRuns(segs), alignment: D.AlignmentType.JUSTIFIED })));
    ch.push(P([R('Referencias', { bold: true })]));
    M.referenciasFormateadas().forEach((x, i) => ch.push(new D.Paragraph({ children: (M.estilo() === 'apa' ? [] : [R((i + 1) + '. ')]).concat(segRuns(x.seg, { size: 20 })), spacing: { after: 40 } })));
    return build(M, ch, { title: 'Informe de la práctica', formato: { fuente: 'Arial', tamano: 11, interlineado: 1.15, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 }, papel: 'A4', numPagina: 'inferior derecha' } });
  }

  /* ---------- Registro y descarga ---------- */
  const GEN = {
    carta: { n: 'Carta al editor', f: M => carta(M) },
    manuscrito_anonimo: { n: 'Manuscrito anonimizado', f: M => carta(M, { anonimo: true }) },
    carta_presentacion: { n: 'Carta de presentación', f: presentacion },
    declaracion_jurada: { n: 'Declaración jurada', f: declaracion },
    pagina_titulo: { n: 'Página del título', f: paginaTitulo },
    cesion_derechos: { n: 'Cesión de derechos', f: cesion },
    declaracion_ia: { n: 'Declaración de uso de IA', f: ia },
    conocimiento_institucional: { n: 'Constancia institucional', f: institucional },
    formulario_originalidad: { n: 'Formulario de originalidad', f: originalidad },
    carta_solicitud: { n: 'Carta de solicitud', f: solicitud },
    principios_eticos: { n: 'Principios éticos', f: eticos },
    lista_verificacion: { n: 'Lista de verificación', f: checklist },
    informe: { n: 'Informe de la práctica', f: informe }
  };
  const fname = (M, n) => (n + ' - ' + (M.revista().abrev || 'revista')).replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim() + '.docx';

  async function blobOf(M, id) { await loadLibs(); return window.docx.Packer.toBlob(GEN[id].f(M)); }
  function save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  async function download(M, id) { const b = await blobOf(M, id); save(b, fname(M, GEN[id].n)); }
  async function paquete(M, ids) {
    await loadLibs();
    const zip = new window.JSZip();
    for (const id of ids) { if (!GEN[id]) continue; zip.file(fname(M, GEN[id].n), await window.docx.Packer.toBlob(GEN[id].f(M))); }
    zip.file('proyecto-cartalab.json', JSON.stringify(M.st, null, 2));
    zip.file('LEEME.txt', 'Paquete de envío generado con CartaLab (' + fecha() + ').\n\nRevista: ' + M.revista().nombre + '\nNormas: ' + (M.revista().urls || {}).normas + '\nEnvío: ' + (M.revista().urls || {}).envio + '\n\nAntes de enviar:\n- Revise cada documento y complete los campos entre corchetes.\n- Si la revista ofrece formatos propios, cópielos desde estos borradores.\n- Firme las declaraciones y conviértalas a PDF si la revista lo pide.\n- Formularios externos: ' + M.docsExternos().join('; ') + '\n');
    save(await zip.generateAsync({ type: 'blob' }), 'Paquete de envío - ' + (M.revista().abrev || 'revista').replace(/[^\p{L}\p{N} ._-]/gu, '') + '.zip');
  }
  return { download, paquete, GEN, loadLibs, blobOf };
})();
