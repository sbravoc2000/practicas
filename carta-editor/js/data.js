/* =====================================================================
   CartaLab · Datos de referencia
   Revistas, conectores, sinónimos, concisión, tips, temas y búsqueda.
   Requisitos verificados en las páginas oficiales el 04/12/2026.
   Las normas cambian: la app siempre enlaza la página oficial.
   ===================================================================== */

const VERIFICADO = '04/12/2026';

const AUTOR = {
  nombre: 'Profesor Sergio Bravo Cucci',
  afiliacion: 'Universidad Peruana de Ciencias Aplicadas · Laboratorio de Ciencias del Movimiento',
  enlaces: [
    { n: 'Scopus', u: 'https://www.scopus.com/authid/detail.uri?authorId=57204934539', d: 'Author ID 57204934539' },
    { n: 'Google Académico', u: 'https://scholar.google.com/citations?user=ot9ccB0AAAAJ&hl=es', d: 'Perfil de citas' },
    { n: 'CTI Vitae', u: 'https://ctivitae.concytec.gob.pe/appDirectorioCTI/VerDatosInvestigador.do?id_investigador=15712', d: 'CONCYTEC · RENACYT P0015712' },
    { n: 'ORCID', u: 'https://orcid.org/0000-0001-6357-0308', d: '0000-0001-6357-0308' }
  ]
};

/* enTexto: 'paren' (1) · 'super' ¹ · 'superparen' ⁽¹⁾ · 'bracket' [1] · 'apa' (Autor, año)
   null en un límite = la revista no lo especifica */
const REVISTAS = [
  {
    id: 'rhr', nombre: 'Revista Herediana de Rehabilitación', abrev: 'Rev Hered Rehabil',
    pais: 'Perú', editorial: 'Universidad Peruana Cayetano Heredia', areas: ['Fisioterapia', 'Rehabilitación'],
    idioma: 'Español', issn: ['2518-8526'], indexacion: 'OJS UPCH (consultar indización en el sitio)',
    destacada: true,
    urls: {
      normas: 'https://revistas.upch.edu.pe/index.php/RHR/about/submissions',
      envio: 'https://revistas.upch.edu.pe/index.php/RHR/submission/wizard',
      registro: 'https://revistas.upch.edu.pe/index.php/RHR/user/register',
      actual: 'https://revistas.upch.edu.pe/index.php/RHR/issue/current'
    },
    email: 'famed.revista.rehabilitacion@oficinas-upch.pe',
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 1000, refs: 10, autores: null, figuras: null,
        alcance: 'Comentarios sobre artículos publicados en la revista o reflexiones sobre temas actuales de rehabilitación.' }
    ],
    formato: { fuente: 'Times New Roman', tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 3, der: 3 },
      papel: 'A4', alineacion: 'justificado', numPagina: 'inferior derecha', numLinea: true },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: true },
    documentos: ['declaracion_jurada', 'manuscrito_anonimo'],
    notas: [
      'La declaración jurada (originalidad, autoría, financiamiento y conflictos de interés) la firma el autor corresponsal e incluye ORCID y contribuciones CRediT de cada autor.',
      'El manuscrito se envía anonimizado y con numeración de líneas.',
      'Las cartas al editor no requieren declaración de financiamiento.',
      'Tablas solo con líneas horizontales; figuras en archivo aparte (≥300 dpi).'
    ]
  },
  {
    id: 'rmh', nombre: 'Revista Médica Herediana', abrev: 'Rev Med Hered',
    pais: 'Perú', editorial: 'Universidad Peruana Cayetano Heredia', areas: ['Medicina', 'Educación médica', 'Salud pública'],
    idioma: 'Español', issn: ['1729-214X', '1018-130X'], indexacion: 'Scopus · SciELO Perú · DOAJ',
    urls: {
      normas: 'https://revistas.upch.edu.pe/index.php/RMH/about/submissions',
      envio: 'https://revistas.upch.edu.pe/index.php/RMH/submission/wizard',
      registro: 'https://revistas.upch.edu.pe/index.php/RMH/user/register',
      actual: 'https://revistas.upch.edu.pe/index.php/RMH/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 600, refs: 10, autores: null, figuras: 2,
        alcance: 'Publicación a discreción del Consejo Editorial. Las 600 palabras excluyen las referencias.' }
    ],
    formato: { fuente: 'Times New Roman', tamano: 12, interlineado: 2, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'superparen', verificado: true },
    documentos: ['pagina_titulo', 'carta_presentacion', 'declaracion_jurada', 'coi_icmje', 'constancia_similitud'],
    notas: [
      'La carta de presentación debe indicar si se usaron herramientas de inteligencia artificial.',
      'La declaración jurada la firman todos los autores. La revista ofrece formatos propios descargables en su sitio.',
      'Constancia de similitud ≤15 % (Turnitin u otro), sin referencias ni datos de autores.',
      'No se aceptan cambios de autores una vez iniciado el proceso editorial.'
    ]
  },
  {
    id: 'rpmesp', nombre: 'Revista Peruana de Medicina Experimental y Salud Pública', abrev: 'Rev Peru Med Exp Salud Publica',
    pais: 'Perú', editorial: 'Instituto Nacional de Salud', areas: ['Salud pública', 'Medicina', 'Epidemiología'],
    idioma: 'Español', issn: ['1726-4634', '1726-4642'], indexacion: 'Scopus · MEDLINE · SciELO',
    urls: {
      normas: 'https://rpmesp.ins.gob.pe/index.php/rpmesp/about/submissions',
      envio: 'https://rpmesp.ins.gob.pe/index.php/rpmesp/submission/wizard',
      registro: 'https://rpmesp.ins.gob.pe/index.php/rpmesp/user/register',
      actual: 'https://rpmesp.ins.gob.pe/index.php/rpmesp/issue/current'
    },
    tipos: [
      { id: 'discusion', nombre: 'Carta de discusión (artículo del último número)', palabras: 500, refs: 6, autores: 3, figuras: 1,
        alcance: 'Discute o complementa resultados de un artículo original u original breve del ÚLTIMO número. Los autores aludidos pueden responder.',
        soloRespuesta: true },
      { id: 'cientifica', nombre: 'Carta científica', palabras: 800, refs: 6, autores: 5, figuras: 1,
        alcance: 'Resultados preliminares de investigación o intervención inéditos: objetivo, metodología, resultados, limitaciones y conclusiones.' }
    ],
    formato: { fuente: 'Arial', tamano: 10, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false, margenesNoEspecificados: true },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['declaracion_jurada', 'orcid', 'registro_ojs'],
    notas: [
      'Manuscritos que no siguen Vancouver no ingresan al proceso editorial. El DOI es obligatorio en publicaciones electrónicas.',
      'No se aceptan cartas que no discutan un artículo publicado o que no califiquen como carta científica.',
      'Todos los autores deben registrarse en el OJS en orden de aparición, con ORCID.',
      'Dos autores en el texto: ambos apellidos; tres o más: primer autor + «et al.».'
    ]
  },
  {
    id: 'amp', nombre: 'Acta Médica Peruana', abrev: 'Acta Med Peru',
    pais: 'Perú', editorial: 'Colegio Médico del Perú', areas: ['Medicina', 'Salud pública', 'Educación médica'],
    idioma: 'Español', issn: ['1728-5917', '1018-8800'], indexacion: 'Scopus · SciELO Perú',
    urls: {
      normas: 'https://amp.cmp.org.pe/index.php/AMP/about/submissions',
      envio: 'https://amp.cmp.org.pe/index.php/AMP/submission/wizard',
      registro: 'https://amp.cmp.org.pe/index.php/AMP/user/register',
      actual: 'https://amp.cmp.org.pe/index.php/AMP/issue/current'
    },
    tipos: [
      { id: 'comentario', nombre: 'Carta de comentario', palabras: 500, refs: 5, autores: 3, figuras: 1,
        alcance: 'Comentario sobre un artículo o tema. Revisión por pares, sin resumen.' },
      { id: 'cientifica', nombre: 'Carta científica', palabras: 1000, refs: 10, autores: null, figuras: 1,
        alcance: 'Hallazgos de investigación breves. Revisión por pares, sin resumen.' }
    ],
    formato: { fuente: null, tamano: 11, interlineado: 1, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'bracket', verificado: true },
    documentos: ['declaracion_jurada', 'coi_icmje', 'orcid', 'registro_ojs'],
    notas: [
      'Citas entre corchetes y en orden de aparición: [1], [5-8].',
      'Formulario de conflictos de interés del ICMJE por cada autor.',
      'Datos tomados de las Instrucciones para los autores 2023 (Acta Med Peru 2023;40(2)).'
    ]
  },
  {
    id: 'afm', nombre: 'Anales de la Facultad de Medicina', abrev: 'An Fac Med',
    pais: 'Perú', editorial: 'Universidad Nacional Mayor de San Marcos', areas: ['Medicina', 'Salud pública', 'Ciencias de la salud'],
    idioma: 'Español', issn: ['1609-9419', '1025-5583'], indexacion: 'Scopus · SciELO Perú',
    urls: {
      normas: 'https://revistasinvestigacion.unmsm.edu.pe/index.php/anales/about/submissions',
      envio: 'https://revistasinvestigacion.unmsm.edu.pe/index.php/anales/submission/wizard',
      actual: 'https://revistasinvestigacion.unmsm.edu.pe/index.php/anales/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 500, palabrasIncluyeRefs: true, refs: 10, autores: 3, figuras: 2,
        alcance: 'Plantea brevemente el problema, lo discute y propone soluciones o conclusiones. Las 500 palabras (2 páginas) INCLUYEN las referencias.' },
      { id: 'preliminar', nombre: 'Carta con avance de investigación', palabras: 1000, palabrasIncluyeRefs: true, refs: 10, autores: 3, figuras: 2,
        alcance: 'Avances preliminares o descripción breve de una investigación.' }
    ],
    formato: { fuente: null, tamano: 12, interlineado: 2, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'superior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['declaracion_jurada', 'lista_verificacion'],
    notas: [
      'Declaración de autoría y autorización de publicación firmada por todos los autores: filiación, profesión, grado, correo, teléfono y contribución.',
      'Con más de seis autores en una referencia: seis primeros + «et al.».',
      'La página de normas del OJS bloquea lectores automáticos; datos tomados de la versión SciELO Perú. Verifica en el sitio.'
    ]
  },
  {
    id: 'hm', nombre: 'Horizonte Médico (Lima)', abrev: 'Horiz Med',
    pais: 'Perú', editorial: 'Universidad de San Martín de Porres', areas: ['Medicina', 'Ciencias de la salud', 'Educación médica'],
    idioma: 'Español / inglés', issn: ['2227-3530', '1727-558X'], indexacion: 'SciELO Perú (consultar otras en el sitio)',
    urls: {
      normas: 'https://www.horizontemedico.usmp.edu.pe/index.php/horizontemed/about/submissions',
      envio: 'https://www.horizontemedico.usmp.edu.pe/index.php/horizontemed/submission/wizard',
      actual: 'https://www.horizontemedico.usmp.edu.pe/index.php/horizontemed/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 1000, refs: 10, autores: 5, figuras: 1,
        alcance: 'Enriquece o discute un artículo publicado en los DOS últimos números; excepcionalmente, artículos de otras revistas nacionales. Extensión: dos páginas.' }
    ],
    formato: { fuente: 'Arial', tamano: 10, interlineado: 1, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'superparen', verificado: true },
    documentos: ['carta_presentacion', 'declaracion_jurada', 'coi_icmje', 'formulario_originalidad', 'conocimiento_institucional', 'orcid'],
    notas: [
      'El texto del manuscrito no debe incluir datos de los autores.',
      'Incluir contribuciones de autoría, financiamiento (entidad, proyecto, contrato) y datos del autor corresponsal.',
      'Palabras clave: 3 a 10, en español e inglés (norma general).'
    ]
  },
  {
    id: 'rcmhnaaa', nombre: 'Revista del Cuerpo Médico Hospital Nacional Almanzor Aguinaga Asenjo', abrev: 'Rev Cuerpo Med HNAAA',
    pais: 'Perú', editorial: 'Hospital Nacional Almanzor Aguinaga Asenjo (Chiclayo)', areas: ['Medicina', 'Salud pública'],
    idioma: 'Español', issn: ['2227-4731', '2225-5109'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://cmhnaaa.org.pe/ojs/index.php/rcmhnaaa/about/submissions',
      envio: 'https://cmhnaaa.org.pe/ojs/index.php/rcmhnaaa/submission/wizard',
      actual: 'https://cmhnaaa.org.pe/ojs/index.php/rcmhnaaa/issue/current'
    },
    tipos: [
      { id: 'otros', nombre: 'Carta informativa / de opinión', palabras: 1000, refs: 5, autores: 4, figuras: 2,
        alcance: 'Estructura: título, texto de la carta y referencias. Sin resumen.' },
      { id: 'cientifica', nombre: 'Carta científica', palabras: 2000, refs: 10, autores: 5, figuras: 2,
        alcance: 'Comunicación de hallazgos de investigación. Sin resumen.' }
    ],
    formato: { fuente: 'Times New Roman', tamano: 12, interlineado: 1, margenes: { sup: 3, inf: 3, izq: 3, der: 3 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['carta_presentacion', 'declaracion_jurada', 'principios_eticos'],
    notas: ['Tablas en Excel, gráficos editables e imágenes ≥300 dpi.']
  },
  {
    id: 'repis', nombre: 'Revista Peruana de Investigación en Salud (REPIS)', abrev: 'Rev Peru Investig Salud',
    pais: 'Perú', editorial: 'Universidad Nacional Hermilio Valdizán (Huánuco)', areas: ['Ciencias de la salud', 'Salud pública'],
    idioma: 'Español', issn: ['2616-6097'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://revistas.unheval.edu.pe/index.php/repis/about/submissions',
      envio: 'https://revistas.unheval.edu.pe/index.php/repis/submission/wizard',
      actual: 'https://revistas.unheval.edu.pe/index.php/repis/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 700, refs: 10, autores: 4, figuras: 1,
        alcance: 'Incluye título y hasta 3 palabras clave en español e inglés.' }
    ],
    formato: { fuente: 'Times New Roman', tamano: 12, interlineado: 2, margenes: { sup: 2.5, inf: 2.5, izq: 3, der: 3 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['carta_presentacion', 'carta_solicitud', 'cesion_derechos'],
    notas: [
      'La carta de presentación indica si el trabajo es parte de una tesis y puede proponer 2–3 revisores.',
      'Carta de solicitud firmada por todos los autores en PDF/A.',
      'Declaración de exclusividad, derechos autorales y conflictos de intereses según el modelo de la revista.'
    ]
  },
  {
    id: 'rfmh', nombre: 'Revista de la Facultad de Medicina Humana', abrev: 'Rev Fac Med Hum',
    pais: 'Perú', editorial: 'Universidad Ricardo Palma', areas: ['Medicina', 'Salud pública', 'Educación médica'],
    idioma: 'Español / inglés', issn: ['2308-0531', '1814-5469'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://revistas.urp.edu.pe/index.php/RFMH/about/submissions',
      envio: 'https://revistas.urp.edu.pe/index.php/RFMH/submission/wizard',
      actual: 'https://revistas.urp.edu.pe/index.php/RFMH/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: null, refs: null, autores: null, figuras: null, pendiente: true,
        alcance: 'Publica cartas al editor; pueden ser evaluadas por al menos un revisor externo. Límites NO verificados: ingrésalos desde la página oficial.' }
    ],
    formato: { fuente: null, tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false, noVerificado: true },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['carta_presentacion', 'declaracion_jurada'],
    notas: ['El sitio bloquea lectores automáticos: completa los límites en «Editar requisitos» con la página oficial abierta.']
  },
  {
    id: 'fisio', nombre: 'Fisioterapia', abrev: 'Fisioterapia',
    pais: 'España', editorial: 'Elsevier · Asociación Española de Fisioterapeutas', areas: ['Fisioterapia', 'Rehabilitación'],
    idioma: 'Español', issn: ['0211-5638'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://www.elsevier.es/es-revista-fisioterapia-146-normas-publicacion',
      envio: 'https://www.editorialmanager.com/',
      actual: 'https://www.elsevier.es/es-revista-fisioterapia-146-ultimo-numero'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al director', palabras: 700, refs: 5, autores: 4, figuras: null,
        alcance: 'Comentarios u objeciones sobre artículos recientes de la revista, artículos relevantes de otras revistas o temas importantes para la fisioterapia.' }
    ],
    formato: { fuente: null, tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false, noVerificado: true },
    cita: { estilo: 'vancouver', enTexto: 'bracket', verificado: true },
    documentos: ['pagina_titulo', 'manuscrito_anonimo', 'declaracion_ia', 'declaracion_jurada'],
    notas: [
      'Revisión doble ciego: página del título aparte y manuscrito anonimizado.',
      'Declaraciones de financiamiento y conflictos de interés obligatorias; declarar uso de IA generativa si la hubo.',
      'Nombres de revistas abreviados según LTWA; se recomienda incluir DOI.'
    ]
  },
  {
    id: 'rehab', nombre: 'Rehabilitación (SERMEF)', abrev: 'Rehabilitacion (Madr)',
    pais: 'España', editorial: 'Elsevier · Sociedad Española de Rehabilitación y Medicina Física', areas: ['Rehabilitación', 'Fisioterapia'],
    idioma: 'Español / inglés', issn: ['0048-7120'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://www.elsevier.es/es-revista-rehabilitacion-120-normas-publicacion',
      envio: 'https://www.editorialmanager.com/rh',
      actual: 'https://www.elsevier.es/es-revista-rehabilitacion-120-ultimo-numero'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al director', palabras: 500, refs: 5, autores: null, figuras: 1,
        alcance: 'Argumentos a favor o en contra de artículos recientes de la revista, comentarios de resultados de otras revistas o debates actuales. Revisión por pares.' }
    ],
    formato: { fuente: null, tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false, noVerificado: true },
    cita: { estilo: 'vancouver', enTexto: 'bracket', verificado: true },
    documentos: ['pagina_titulo', 'declaracion_jurada', 'declaracion_ia'],
    notas: [
      'Texto a una columna, sin justificar ni dividir palabras.',
      'Primera página con declaraciones de ética, financiamiento, conflictos de interés, uso de IA y autoría, aunque no apliquen.',
      'Envío por Editorial Manager.'
    ]
  },
  {
    id: 'edumed', nombre: 'Educación Médica', abrev: 'Educ Med',
    pais: 'España', editorial: 'Elsevier', areas: ['Educación médica', 'Educación en ciencias de la salud'],
    idioma: 'Español / inglés', issn: ['1575-1813'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://www.elsevier.es/es-revista-educacion-medica-71-normas-publicacion',
      envio: 'https://www.editorialmanager.com/',
      actual: 'https://www.elsevier.es/es-revista-educacion-medica-71-ultimo-numero'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 300, refs: null, autores: null, figuras: null,
        alcance: 'Extensión máxima de 300 palabras. Bibliografía en Vancouver numerada por orden de aparición.' }
    ],
    formato: { fuente: null, tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false, noVerificado: true },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['carta_presentacion', 'declaracion_jurada'],
    notas: ['La carta de presentación es obligatoria para todos los manuscritos (se adjunta en Editorial Manager).']
  },
  {
    id: 'riem', nombre: 'Investigación en Educación Médica', abrev: 'Investig Educ Med',
    pais: 'México', editorial: 'Facultad de Medicina, UNAM', areas: ['Educación médica', 'Educación en ciencias de la salud'],
    idioma: 'Español / inglés', issn: ['2007-865X', '2007-5057'], indexacion: 'SciELO · consultar otras en el sitio',
    urls: {
      normas: 'https://riem.facmed.unam.mx/index.php/riem/about/submissions',
      envio: 'https://riem.facmed.unam.mx/index.php/riem/submission/wizard',
      actual: 'https://riem.facmed.unam.mx/index.php/riem/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 400, refs: 3, autores: null, figuras: 0, resumen: 40,
        alcance: 'Resumen de hasta 40 palabras. Sin tablas ni figuras.' }
    ],
    formato: { fuente: 'Arial', tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'Carta', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'super', verificado: true },
    documentos: ['pagina_titulo', 'manuscrito_anonimo', 'cesion_derechos', 'declaracion_ia'],
    notas: [
      'Archivo de primera página con nombre completo, ORCID y una filiación por autor.',
      'En «Aclaraciones», la contribución de autoría se describe solo con iniciales.',
      'Declaración de IA en la sección «Declaración de IA y tecnologías asistidas por IA en el proceso de escritura».'
    ]
  },
  {
    id: 'ems', nombre: 'Educación Médica Superior', abrev: 'Educ Med Super',
    pais: 'Cuba', editorial: 'Editorial Ciencias Médicas (ECIMED)', areas: ['Educación médica', 'Educación en ciencias de la salud'],
    idioma: 'Español', issn: ['1561-2902', '0864-2141'], indexacion: 'SciELO · consultar otras en el sitio',
    urls: {
      normas: 'https://ems.sld.cu/index.php/ems/about/submissions',
      envio: 'https://ems.sld.cu/index.php/ems/submission/wizard',
      actual: 'https://ems.sld.cu/index.php/ems/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 1500, refs: null, autores: 2, figuras: null,
        alcance: 'Hasta 3 páginas o 1500 palabras; uno o dos autores. El 50 % de las referencias de revistas debe ser de los últimos 5 años.' }
    ],
    formato: { fuente: 'Times New Roman', tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'superparen', verificado: true },
    documentos: ['declaracion_jurada', 'orcid'],
    notas: ['Cursiva en lugar de subrayado (salvo URL).', 'Declarar conflictos de interés y que el envío es inédito.'],
    recencia: { anios: 5, porcentaje: 50 }
  },
  {
    id: 'rmchile', nombre: 'Revista Médica de Chile', abrev: 'Rev Med Chil',
    pais: 'Chile', editorial: 'Sociedad Médica de Santiago', areas: ['Medicina', 'Educación médica', 'Salud pública'],
    idioma: 'Español', issn: ['0717-6163', '0034-9887'], indexacion: 'Scopus · MEDLINE · SciELO',
    urls: {
      normas: 'https://www.revistamedicadechile.cl/index.php/rmedica/about/submissions',
      envio: 'https://www.revistamedicadechile.cl/index.php/rmedica/submission/wizard',
      actual: 'https://www.revistamedicadechile.cl/index.php/rmedica/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: 1000, palabrasMin: 300, refs: 6, autores: null, figuras: 2,
        alcance: 'Entre 300 y 1000 palabras. Las cartas al editor deben enviarse en español.' }
    ],
    formato: { fuente: null, tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false, noVerificado: true },
    cita: { estilo: 'vancouver', enTexto: 'paren', verificado: false },
    documentos: ['carta_presentacion', 'declaracion_jurada', 'lista_verificacion'],
    notas: ['Instrucciones a los autores actualizadas en enero de 2024 (Tabla 1).', 'Incluir recuento de palabras.']
  },
  {
    id: 'rcmfr', nombre: 'Revista Cubana de Medicina Física y Rehabilitación', abrev: 'Rev Cuba Med Fis Rehabil',
    pais: 'Cuba', editorial: 'Editorial Ciencias Médicas (ECIMED)', areas: ['Rehabilitación', 'Fisioterapia'],
    idioma: 'Español', issn: ['2078-7162'], indexacion: 'Consultar en el sitio',
    urls: {
      normas: 'https://revrehabilitacion.sld.cu/index.php/reh/about/submissions',
      envio: 'https://revrehabilitacion.sld.cu/index.php/reh/submission/wizard',
      actual: 'https://revrehabilitacion.sld.cu/index.php/reh/issue/current'
    },
    tipos: [
      { id: 'carta', nombre: 'Carta al editor', palabras: null, refs: null, autores: null, figuras: null,
        alcance: 'La revista no fija límites para cartas; exige bibliografía de respaldo. Recomendación práctica: ≤800 palabras.' }
    ],
    formato: { fuente: 'Times New Roman', tamano: 12, interlineado: 1.5, margenes: { sup: 2.5, inf: 2.5, izq: 2.5, der: 2.5 },
      papel: 'A4', alineacion: 'izquierda', numPagina: 'inferior derecha', numLinea: false },
    cita: { estilo: 'vancouver', enTexto: 'superparen', verificado: true },
    documentos: ['declaracion_jurada', 'orcid'],
    notas: ['El número de cita va en superíndice, entre paréntesis y después del signo de puntuación.']
  }
];

/* ---------------- Documentos de envío ---------------- */
const DOCUMENTOS = {
  carta_presentacion: { nombre: 'Carta de presentación al editor', genera: true,
    desc: 'Solicita la evaluación, declara originalidad, exclusividad y uso (o no) de IA.' },
  declaracion_jurada: { nombre: 'Declaración jurada de autoría, originalidad, financiamiento y conflictos de interés', genera: true,
    desc: 'Incluye contribuciones CRediT, ORCID, filiaciones y firmas.' },
  pagina_titulo: { nombre: 'Página del título (archivo aparte)', genera: true,
    desc: 'Título, autores, filiaciones, ORCID, correspondencia y declaraciones.' },
  manuscrito_anonimo: { nombre: 'Manuscrito anonimizado', genera: true,
    desc: 'La carta sin nombres ni filiaciones (revisión ciega).' },
  cesion_derechos: { nombre: 'Cesión de derechos / declaración de exclusividad', genera: true,
    desc: 'Inédito, no enviado a otra revista y licencia de publicación.' },
  declaracion_ia: { nombre: 'Declaración de uso de inteligencia artificial', genera: true,
    desc: 'Qué herramienta, para qué y bajo qué supervisión humana.' },
  conocimiento_institucional: { nombre: 'Constancia de conocimiento institucional', genera: true,
    desc: 'Borrador para que la autoridad certifique que conoce el envío.' },
  formulario_originalidad: { nombre: 'Formulario de originalidad', genera: true,
    desc: 'Borrador; si la revista ofrece formato propio, úsalo.' },
  carta_solicitud: { nombre: 'Carta de solicitud de publicación (firmada por todos)', genera: true,
    desc: 'Firmada por todos los autores; REPIS la pide en PDF/A.' },
  principios_eticos: { nombre: 'Formulario de principios éticos para la publicación', genera: true,
    desc: 'Borrador basado en COPE/ICMJE; usa el formato de la revista si existe.' },
  lista_verificacion: { nombre: 'Lista de verificación de envío', genera: true,
    desc: 'Se genera a partir de la verificación automática de CartaLab.' },
  coi_icmje: { nombre: 'Formulario ICMJE de conflictos de interés (uno por autor)', genera: false,
    url: 'https://www.icmje.org/disclosure-of-interest/', desc: 'Se llena en el sitio del ICMJE y se descarga en PDF.' },
  constancia_similitud: { nombre: 'Constancia de similitud (Turnitin u otro)', genera: false,
    desc: 'Solicítala a tu biblioteca o asesor; sin referencias ni datos de autores.' },
  orcid: { nombre: 'ORCID de cada autor', genera: false, url: 'https://orcid.org/register', desc: 'Registro gratuito.' },
  registro_ojs: { nombre: 'Registro de todos los autores en el OJS', genera: false, desc: 'En el orden de aparición.' }
};

/* ---------------- Funciones de los párrafos ---------------- */
const FUNCIONES_PARRAFO = [
  { id: 'apertura', nombre: 'Apertura: motivo y tesis',
    guia: 'Identifica el artículo (autores, año y cita) o el problema, y enuncia tu posición en una oración.',
    ejemplo: 'Hemos leído con interés el artículo de Pérez et al. [@ref1], publicado en el último número de su revista, sobre…' },
  { id: 'argumento1', nombre: 'Argumento 1 con evidencia',
    guia: 'Desarrolla el primer argumento. Oración principal + datos/estudios citados + oración que enlace con el siguiente.',
    ejemplo: 'En primer lugar, los resultados podrían estar influidos por…' },
  { id: 'argumento2', nombre: 'Argumento 2 / limitación / contraargumento',
    guia: 'Aporta un segundo argumento, una limitación metodológica o una perspectiva alternativa respaldada por la literatura.',
    ejemplo: 'Por otro lado, la evidencia disponible en población latinoamericana sugiere…' },
  { id: 'cierre', nombre: 'Cierre: conclusión y propuesta',
    guia: 'Sintetiza, señala implicancias para la práctica, la docencia o la investigación y propone una acción concreta.',
    ejemplo: 'En síntesis, consideramos necesario… Proponemos que futuros estudios…' }
];

/* ---------------- Tipos de oración ---------------- */
const TIPOS_ORACION = {
  principal:  { nombre: 'Oración principal', corto: 'Principal', desc: 'Idea central del párrafo; suele ir al inicio.' },
  subsidiaria:{ nombre: 'Oración subsidiaria', corto: 'Subsidiaria', desc: 'Desarrolla, explica o ejemplifica la principal (párrafo analizante).' },
  cita:       { nombre: 'Oración con cita', corto: 'Cita', desc: 'Respalda la idea con evidencia citada.' },
  final:      { nombre: 'Oración final / conectora', corto: 'Final', desc: 'Cierra el párrafo y enlaza con el siguiente.' }
};

/* ---------------- Conectores ---------------- */
const CONECTORES = [
  { cat: 'Adición', uso: 'Suma una idea del mismo sentido.', items: ['además', 'asimismo', 'igualmente', 'de igual modo', 'del mismo modo', 'también', 'por otra parte', 'a esto se suma', 'sumado a ello', 'incluso', 'más aún', 'aparte de ello', 'por añadidura'],
    ej: 'El protocolo omitió la fase de familiarización. Asimismo, no reportó la confiabilidad del instrumento.' },
  { cat: 'Contraste / oposición', uso: 'Opone o matiza lo anterior.', items: ['sin embargo', 'no obstante', 'por el contrario', 'en cambio', 'pero', 'a diferencia de', 'mientras que', 'ahora bien', 'con todo', 'aun así', 'en contraste', 'antes bien'],
    ej: 'El tamaño muestral fue adecuado; sin embargo, la pérdida de seguimiento superó el 20 %.' },
  { cat: 'Concesión', uso: 'Reconoce un punto y mantiene la postura.', items: ['si bien', 'aunque', 'a pesar de que', 'pese a que', 'aun cuando', 'admitiendo que', 'bien es cierto que', 'aun reconociendo que'],
    ej: 'Si bien el diseño transversal limita la inferencia causal, los hallazgos son consistentes con…' },
  { cat: 'Causa', uso: 'Explica el porqué.', items: ['porque', 'ya que', 'puesto que', 'dado que', 'debido a', 'a causa de', 'en virtud de', 'considerando que', 'habida cuenta de que', 'como'],
    ej: 'Los resultados deben interpretarse con cautela, dado que no se controló el nivel de actividad física.' },
  { cat: 'Consecuencia / efecto', uso: 'Presenta un resultado o derivación.', items: ['por lo tanto', 'por consiguiente', 'en consecuencia', 'así pues', 'de ahí que', 'de modo que', 'por ende', 'por ello', 'como resultado', 'de manera que', 'así'],
    ej: 'La escala no está validada en población peruana; por consiguiente, sus puntos de corte podrían no aplicarse.' },
  { cat: 'Condición', uso: 'Plantea un supuesto.', items: ['si', 'siempre que', 'en caso de que', 'a condición de que', 'con tal de que', 'salvo que', 'a menos que', 'siempre y cuando'],
    ej: 'La intervención sería costo-efectiva siempre que se implemente en el primer nivel de atención.' },
  { cat: 'Finalidad', uso: 'Indica el propósito.', items: ['para', 'a fin de', 'con el fin de', 'con el propósito de', 'con el objetivo de', 'de modo que'],
    ej: 'Sugerimos reportar el tamaño del efecto a fin de facilitar futuros metaanálisis.' },
  { cat: 'Ejemplificación', uso: 'Ilustra con un caso concreto.', items: ['por ejemplo', 'a saber', 'tal es el caso de', 'como muestra', 'en particular', 'así', 'como se observa en', 'pongamos por caso'],
    ej: 'Diversos programas lo han incorporado; por ejemplo, el currículo de…' },
  { cat: 'Aclaración / reformulación', uso: 'Explica con otras palabras.', items: ['es decir', 'o sea', 'en otras palabras', 'dicho de otro modo', 'esto es', 'mejor dicho', 'vale decir'],
    ej: 'El ICC fue de 0,45; es decir, la confiabilidad fue pobre.' },
  { cat: 'Énfasis', uso: 'Resalta una idea.', items: ['sobre todo', 'en especial', 'cabe destacar que', 'es preciso subrayar que', 'conviene resaltar que', 'de hecho', 'precisamente', 'especialmente', 'en efecto'],
    ej: 'De hecho, la mayoría de estudios incluidos procede de países de altos ingresos.' },
  { cat: 'Comparación / semejanza', uso: 'Relaciona ideas parecidas.', items: ['de manera similar', 'análogamente', 'al igual que', 'de forma semejante', 'en comparación con', 'como', 'del mismo modo que'],
    ej: 'Al igual que en el estudio de referencia, observamos…' },
  { cat: 'Orden / secuencia (seguimiento)', uso: 'Ordena los argumentos.', items: ['en primer lugar', 'en segundo lugar', 'en tercer lugar', 'para empezar', 'a continuación', 'seguidamente', 'luego', 'posteriormente', 'por último', 'finalmente'],
    ej: 'En primer lugar, la muestra… En segundo lugar, el instrumento…' },
  { cat: 'Tiempo', uso: 'Ubica en el tiempo.', items: ['actualmente', 'en la actualidad', 'recientemente', 'en los últimos años', 'desde entonces', 'mientras tanto', 'al mismo tiempo', 'previamente', 'hasta la fecha'],
    ej: 'Hasta la fecha, no existen guías nacionales sobre…' },
  { cat: 'Retoma / continuidad (seguimiento)', uso: 'Retoma lo dicho y continúa el hilo.', items: ['en este sentido', 'al respecto', 'en relación con', 'en cuanto a', 'respecto de', 'sobre este punto', 'en este contexto', 'a propósito de', 'como se mencionó', 'dicho esto'],
    ej: 'En este sentido, la formación de pregrado cumple un rol decisivo.' },
  { cat: 'Enlace entre párrafos', uso: 'Para la oración final o el inicio del siguiente párrafo.', items: ['ante ello', 'frente a esta situación', 'a la luz de lo anterior', 'de lo expuesto se desprende que', 'considerando lo anterior', 'sobre esta base', 'esto nos lleva a', 'lo anterior plantea una segunda cuestión'],
    ej: 'A la luz de lo anterior, surge una segunda limitación que merece atención.' },
  { cat: 'Síntesis / conclusión', uso: 'Cierra y resume.', items: ['en síntesis', 'en resumen', 'en conclusión', 'para concluir', 'en suma', 'en definitiva', 'en pocas palabras', 'a modo de cierre', 'en términos generales'],
    ej: 'En síntesis, los hallazgos son valiosos, pero requieren confirmación en…' },
  { cat: 'Atenuación (lenguaje prudente)', uso: 'Evita afirmaciones absolutas; propio de la escritura científica.', items: ['probablemente', 'posiblemente', 'al parecer', 'en cierta medida', 'sugiere que', 'podría', 'es probable que', 'los datos indican que', 'parece razonable'],
    ej: 'Estos resultados sugieren que la intervención podría beneficiar a…' }
];

/* ---------------- Sinónimos académicos ---------------- */
const SINONIMOS = {
  'importante': ['relevante', 'trascendente', 'fundamental', 'significativo', 'crucial', 'esencial', 'primordial', 'decisivo'],
  'mostrar': ['evidenciar', 'demostrar', 'revelar', 'indicar', 'poner de manifiesto', 'exhibir'],
  'aumentar': ['incrementar', 'elevar', 'acrecentar', 'ampliar', 'intensificar'],
  'disminuir': ['reducir', 'decrecer', 'atenuar', 'aminorar', 'mermar'],
  'problema': ['dificultad', 'limitación', 'deficiencia', 'desafío', 'brecha', 'inconveniente'],
  'estudio': ['investigación', 'trabajo', 'análisis', 'indagación', 'ensayo'],
  'resultado': ['hallazgo', 'efecto', 'desenlace', 'producto'],
  'usar': ['utilizar', 'emplear', 'aplicar', 'recurrir a'],
  'analizar': ['examinar', 'evaluar', 'estudiar', 'valorar', 'escrutar'],
  'decir': ['afirmar', 'señalar', 'sostener', 'plantear', 'manifestar', 'argumentar', 'expresar'],
  'creer': ['considerar', 'estimar', 'sostener', 'juzgar'],
  'mejorar': ['optimizar', 'perfeccionar', 'fortalecer', 'potenciar', 'consolidar'],
  'necesario': ['indispensable', 'imprescindible', 'preciso', 'requerido', 'ineludible'],
  'hacer': ['realizar', 'efectuar', 'elaborar', 'ejecutar', 'desarrollar'],
  'tener': ['poseer', 'presentar', 'contar con', 'disponer de'],
  'dar': ['proporcionar', 'otorgar', 'brindar', 'aportar', 'ofrecer'],
  'poner': ['colocar', 'situar', 'establecer', 'ubicar'],
  'ver': ['observar', 'apreciar', 'advertir', 'constatar', 'notar'],
  'cambiar': ['modificar', 'transformar', 'variar', 'ajustar', 'reorientar'],
  'causa': ['origen', 'motivo', 'factor', 'determinante', 'razón'],
  'efecto': ['consecuencia', 'impacto', 'repercusión', 'resultado', 'influencia'],
  'objetivo': ['propósito', 'finalidad', 'meta', 'fin'],
  'método': ['procedimiento', 'técnica', 'estrategia', 'enfoque', 'abordaje'],
  'relación': ['asociación', 'vínculo', 'correlación', 'nexo', 'conexión'],
  'grande': ['amplio', 'considerable', 'extenso', 'notable', 'sustancial'],
  'limitado': ['restringido', 'acotado', 'reducido', 'escaso', 'insuficiente'],
  'pequeño': ['reducido', 'limitado', 'escaso', 'exiguo', 'modesto'],
  'claro': ['evidente', 'manifiesto', 'explícito', 'nítido', 'inequívoco'],
  'bueno': ['adecuado', 'favorable', 'apropiado', 'satisfactorio', 'óptimo'],
  'malo': ['inadecuado', 'deficiente', 'desfavorable', 'perjudicial'],
  'nuevo': ['reciente', 'novedoso', 'innovador', 'emergente'],
  'medir': ['cuantificar', 'evaluar', 'determinar', 'estimar', 'registrar'],
  'demostrar': ['probar', 'acreditar', 'comprobar', 'evidenciar', 'confirmar'],
  'proponer': ['plantear', 'sugerir', 'recomendar', 'formular', 'postular'],
  'considerar': ['tener en cuenta', 'contemplar', 'ponderar', 'valorar', 'examinar'],
  'destacar': ['resaltar', 'subrayar', 'enfatizar', 'remarcar', 'poner de relieve'],
  'explicar': ['aclarar', 'exponer', 'detallar', 'justificar', 'esclarecer'],
  'permitir': ['posibilitar', 'facilitar', 'habilitar', 'viabilizar'],
  'lograr': ['alcanzar', 'conseguir', 'obtener'],
  'existir': ['haber', 'darse', 'presentarse', 'registrarse'],
  'importancia': ['relevancia', 'trascendencia', 'valor', 'peso', 'pertinencia'],
  'limitación': ['restricción', 'debilidad', 'sesgo', 'carencia', 'salvedad'],
  'evidencia': ['prueba', 'sustento', 'respaldo', 'datos', 'literatura disponible'],
  'diferente': ['distinto', 'diverso', 'dispar', 'heterogéneo'],
  'parecido': ['similar', 'semejante', 'análogo', 'comparable'],
  'frecuente': ['habitual', 'común', 'recurrente', 'reiterado'],
  'raro': ['infrecuente', 'inusual', 'excepcional', 'atípico'],
  'difícil': ['complejo', 'arduo', 'complicado', 'exigente'],
  'fácil': ['sencillo', 'accesible', 'factible', 'asequible'],
  'rápido': ['ágil', 'expedito', 'breve', 'pronto'],
  'lento': ['pausado', 'gradual', 'progresivo', 'paulatino'],
  'ayudar': ['contribuir', 'favorecer', 'apoyar', 'coadyuvar'],
  'empezar': ['iniciar', 'comenzar', 'emprender', 'inaugurar'],
  'terminar': ['concluir', 'finalizar', 'culminar', 'completar'],
  'obtener': ['conseguir', 'adquirir', 'alcanzar', 'recabar'],
  'incluir': ['abarcar', 'comprender', 'incorporar', 'integrar'],
  'excluir': ['descartar', 'omitir', 'suprimir', 'eliminar'],
  'aplicar': ['implementar', 'emplear', 'ejecutar', 'poner en práctica'],
  'actual': ['vigente', 'contemporáneo', 'presente', 'reciente'],
  'principal': ['central', 'primordial', 'fundamental', 'medular'],
  'dato': ['cifra', 'registro', 'información', 'valor'],
  'paciente': ['persona usuaria', 'participante', 'persona atendida'],
  'enseñanza': ['docencia', 'formación', 'instrucción', 'educación'],
  'aprendizaje': ['adquisición', 'asimilación', 'formación', 'desarrollo de competencias'],
  'estudiante': ['alumno', 'discente', 'educando', 'participante'],
  'docente': ['profesor', 'formador', 'educador', 'instructor'],
  'calidad': ['excelencia', 'idoneidad', 'nivel', 'estándar'],
  'riesgo': ['peligro', 'probabilidad', 'amenaza', 'vulnerabilidad'],
  'beneficio': ['ventaja', 'provecho', 'utilidad', 'ganancia'],
  'tratamiento': ['intervención', 'terapia', 'abordaje', 'manejo'],
  'evaluación': ['valoración', 'medición', 'apreciación', 'examen'],
  'capacidad': ['aptitud', 'competencia', 'habilidad', 'facultad'],
  'función': ['papel', 'rol', 'cometido', 'funcionalidad'],
  'aspecto': ['dimensión', 'componente', 'elemento', 'faceta', 'arista'],
  'forma': ['manera', 'modo', 'procedimiento', 'vía'],
  'tema': ['asunto', 'cuestión', 'tópico', 'materia'],
  'idea': ['planteamiento', 'noción', 'concepto', 'propuesta'],
  'opinión': ['postura', 'posición', 'parecer', 'juicio', 'punto de vista'],
  'crítica': ['objeción', 'reparo', 'cuestionamiento', 'observación'],
  'error': ['equivocación', 'imprecisión', 'inexactitud', 'falla', 'sesgo'],
  'faltar': ['carecer', 'adolecer', 'requerir', 'necesitar'],
  'suficiente': ['adecuado', 'bastante', 'satisfactorio', 'idóneo'],
  'muy': ['notablemente', 'considerablemente', 'marcadamente', 'sumamente'],
  'cosa': ['elemento', 'aspecto', 'factor', 'asunto', 'componente'],
  'algo': ['un aspecto', 'un elemento', 'cierto factor'],
  'siempre': ['sistemáticamente', 'invariablemente', 'de forma constante'],
  'nunca': ['en ningún caso', 'de ningún modo'],
  'solo': ['únicamente', 'exclusivamente', 'solamente'],
  'aunque': ['si bien', 'pese a que', 'aun cuando', 'a pesar de que'],
  'pero': ['sin embargo', 'no obstante', 'empero', 'ahora bien'],
  'entonces': ['por lo tanto', 'en consecuencia', 'por consiguiente', 'así pues'],
  'también': ['asimismo', 'igualmente', 'además', 'de igual modo'],
  'por eso': ['por ello', 'por tal motivo', 'por esta razón', 'en consecuencia'],
  'sugerir': ['proponer', 'recomendar', 'indicar', 'plantear'],
  'interesante': ['valioso', 'pertinente', 'sugerente', 'llamativo'],
  'interés': ['relevancia', 'atención', 'pertinencia', 'valor'],
  'investigar': ['indagar', 'estudiar', 'explorar', 'examinar'],
  'encontrar': ['hallar', 'identificar', 'detectar', 'observar'],
  'comparar': ['contrastar', 'cotejar', 'confrontar', 'equiparar'],
  'concluir': ['inferir', 'deducir', 'colegir', 'determinar'],
  'reflexionar': ['meditar', 'ponderar', 'analizar', 'considerar'],
  'actividad física': ['ejercicio', 'práctica física', 'movimiento'],
  'rendimiento': ['desempeño', 'eficiencia', 'performance', 'resultado'],
  'lesión': ['daño', 'trauma', 'afección', 'alteración'],
  'dolor': ['molestia', 'malestar', 'sintomatología dolorosa'],
  'salud': ['bienestar', 'estado de salud', 'condición de salud'],
  'mayor': ['superior', 'más elevado', 'más amplio'],
  'menor': ['inferior', 'más reducido', 'más bajo']
};

/* Muletillas y palabras vacías */
const PALABRAS_VACIAS = [
  { p: 'cosa', s: 'Nombra el elemento concreto (factor, aspecto, variable…).' },
  { p: 'algo', s: 'Especifica de qué se trata.' },
  { p: 'muy', s: 'Usa un adjetivo más preciso o un dato.' },
  { p: 'bastante', s: 'Cuantifica o elimina.' },
  { p: 'realmente', s: 'Suele sobrar.' },
  { p: 'obviamente', s: 'Lo obvio no necesita anunciarse; puede sonar condescendiente.' },
  { p: 'claramente', s: 'Muestra la evidencia en lugar de afirmarlo.' },
  { p: 'todo el mundo sabe', s: 'Afirmación no verificable; cita evidencia.' },
  { p: 'siempre', s: 'Evita absolutos; matiza.' },
  { p: 'nunca', s: 'Evita absolutos; matiza.' },
  { p: 'etcétera', s: 'Enumera lo relevante o usa «entre otros».' },
  { p: 'etc.', s: 'Enumera lo relevante o usa «entre otros».' },
  { p: 'súper', s: 'Registro coloquial.' },
  { p: 'demasiado', s: 'Cuantifica.' }
];

/* Concisión: expresión → alternativa */
const CONCISION = [
  ['llevar a cabo', 'realizar'], ['llevó a cabo', 'realizó'], ['llevaron a cabo', 'realizaron'],
  ['con el fin de', 'para'], ['con el objetivo de', 'para'], ['con el propósito de', 'para'],
  ['en el caso de que', 'si'], ['en caso de que', 'si'], ['debido al hecho de que', 'porque'],
  ['a pesar del hecho de que', 'aunque'], ['es importante destacar que', '(elimínalo y afirma directamente)'],
  ['cabe mencionar que', '(elimínalo)'], ['es necesario señalar que', '(elimínalo)'], ['hay que tener en cuenta que', 'considere que / (elimínalo)'],
  ['realizar un análisis de', 'analizar'], ['realizar una evaluación de', 'evaluar'], ['hacer una revisión de', 'revisar'],
  ['realizar una comparación', 'comparar'], ['dar comienzo', 'comenzar'], ['tomar en consideración', 'considerar'],
  ['tomar una decisión', 'decidir'], ['en el momento actual', 'actualmente'], ['en la actualidad', 'hoy / actualmente'],
  ['en base a', 'con base en / según'], ['a nivel de', 'en'], ['de cara a', 'para / ante'],
  ['en relación a', 'en relación con / sobre'], ['con respecto a', 'sobre'], ['en lo que respecta a', 'sobre'],
  ['un gran número de', 'muchos'], ['la gran mayoría de', 'la mayoría de'], ['en un período de tiempo', 'en un período'],
  ['totalmente completo', 'completo'], ['previamente planificado', 'planificado'], ['volver a repetir', 'repetir'],
  ['resultados obtenidos', 'resultados'], ['de manera significativa', 'significativamente'], ['de forma adecuada', 'adecuadamente'],
  ['el día de hoy', 'hoy'], ['a lo largo de', 'durante'], ['por medio de', 'mediante'], ['con la finalidad de', 'para'],
  ['es por ello que', 'por ello'], ['es por esto que', 'por esto'], ['jugar un rol', 'desempeñar un papel'],
  ['jugar un papel', 'desempeñar un papel / influir']
];

/* ---------------- Tips de redacción ---------------- */
const TIPS = [
  { titulo: 'Claro y conciso', icono: 'target', items: [
    'Una idea por oración y un propósito por párrafo.',
    'Oraciones de 15–25 palabras en promedio; revisa las que superen 35.',
    'Prefiere verbos a sustantivos: «evaluar» mejor que «realizar una evaluación».',
    'Elimina rellenos («es importante destacar que», «cabe mencionar»). Si es importante, demuéstralo con el dato.',
    'Usa términos técnicos precisos y define las siglas en su primera aparición.',
    'Cifras exactas en lugar de adjetivos vagos: «el 38 %» en lugar de «muchos».'
  ], antes: 'Es importante destacar que se llevó a cabo un análisis de los datos con el fin de realizar una evaluación de la confiabilidad.',
     despues: 'Analizamos los datos para evaluar la confiabilidad.' },
  { titulo: 'Tiempos verbales', icono: 'clock', items: [
    'Presente para el conocimiento establecido y para tu argumento: «La fatiga reduce la potencia…», «Consideramos que…».',
    'Pretérito para lo que hicieron o hallaron los autores del artículo comentado: «Los autores incluyeron…», «encontraron…».',
    'Pretérito perfecto compuesto para hechos recientes con vigencia: «Diversos estudios han reportado…».',
    'Condicional para propuestas y matices: «sería conveniente», «podría explicar».',
    'Mantén la coherencia temporal dentro de cada párrafo.'
  ], antes: 'Los autores incluyen 40 participantes y encontrarán una mejora que demostraba la eficacia.',
     despues: 'Los autores incluyeron 40 participantes y encontraron una mejora que sugiere eficacia.' },
  { titulo: 'Persona gramatical', icono: 'user', items: [
    'En la carta al editor la primera persona del plural es aceptada y frecuente: «Leímos con interés…», «Proponemos…».',
    'Evita la primera persona del singular cuando firman varios autores.',
    'No alternes entre «nosotros», impersonal («se observa») y pasiva en el mismo párrafo.',
    'Dirígete al editor al inicio («Señor Editor:») y luego argumenta para los lectores.',
    'Usa la voz activa: «Los autores no reportaron…» en lugar de «No fue reportado por los autores…».'
  ], antes: 'Yo creo que fue omitido por los autores el ajuste por edad, y se observa que nosotros…',
     despues: 'Los autores no ajustaron por edad, lo que consideramos una limitación relevante.' },
  { titulo: 'Párrafo analizante', icono: 'layers', items: [
    'Oración principal: enuncia la idea central (qué afirmas).',
    'Oraciones subsidiarias: explican, ejemplifican o aportan datos; aquí van las citas.',
    'Oración final o conectora: cierra la idea y anticipa el siguiente párrafo.',
    'Una oración principal por párrafo: si aparecen dos ideas centrales, divide el párrafo.',
    'El último párrafo cierra con una conclusión o propuesta, no con un conector abierto.'
  ], antes: 'La muestra fue pequeña. Hay otros estudios. También el instrumento.',
     despues: 'El tamaño muestral limita la precisión de las estimaciones. Con 32 participantes, el intervalo de confianza del efecto incluye valores clínicamente irrelevantes [@ref]. Esta limitación se agrava por un segundo aspecto: el instrumento empleado.' },
  { titulo: 'Tono y cortesía académica', icono: 'feather', items: [
    'Critica el trabajo, nunca a las personas.',
    'Reconoce primero el aporte del artículo y luego plantea el reparo.',
    'Usa lenguaje prudente: «sugiere», «podría», «consideramos».',
    'Sé constructivo: cada crítica debería ir acompañada de una propuesta.',
    'Evita el sarcasmo, los adjetivos descalificadores y los signos de exclamación.'
  ], antes: '¡Es evidente que los autores cometieron un grave error!',
     despues: 'Consideramos que el análisis podría beneficiarse de un ajuste por variables de confusión.' },
  { titulo: 'Evidencia y citas', icono: 'book', items: [
    'Cita el artículo comentado en la primera oración y como referencia 1.',
    'Cada afirmación no evidente necesita una cita; las opiniones propias se marcan como tales.',
    'Prefiere fuentes primarias, recientes y revisadas por pares; verifica el DOI.',
    'Revisa que ninguna referencia esté retractada (Retraction Watch / Crossmark).',
    'Respeta el máximo de referencias de la revista: elige las más sólidas.'
  ] },
  { titulo: 'Errores frecuentes', icono: 'alert', items: [
    'Exceder el límite de palabras o de referencias (causa rechazo inmediato).',
    'Comentar un artículo fuera de la ventana temporal que fija la revista.',
    'Resumir el artículo en lugar de aportar algo nuevo.',
    'Título genérico: el título debe anticipar tu aporte.',
    'No adjuntar la declaración jurada, ORCID o el formulario de conflictos de interés.'
  ] }
];

/* Literatura de apoyo (verificada) */
const LITERATURA = [
  'Peh WC, Ng KH. Writing a letter to the Editor. Singapore Med J. 2010;51(7):532-5.',
  'Tierney E, O\'Rourke C, Fenton JE. What is the role of «the letter to the editor»? Eur Arch Otorhinolaryngol. 2015;272(9):2089-93. doi:10.1007/s00405-014-3289-7',
  'Montenegro-Idrogo JJ, Mejía-Dolores JW, Chalco-Huamán JL. Cartas al editor publicadas en revistas biomédicas peruanas indizadas en SciELO-Perú 2006-2013. Rev Peru Med Exp Salud Publica. 2015;32(1):104-8.',
  'Dextre-Vilchez SA, Febres-Ramos RJ, Vásquez-Mercado RP, Ventura-Egoávil J. Características de las cartas al editor publicadas en revistas de educación médica editadas en español, 2015-2020. Inv Ed Med. 2022;11(44).',
  'International Committee of Medical Journal Editors. Recommendations for the Conduct, Reporting, Editing, and Publication of Scholarly Work in Medical Journals. https://www.icmje.org/recommendations/'
];

/* ---------------- Banco de temas ---------------- */
const TEMAS = [
  { area: 'Fisioterapia y rehabilitación', items: [
    'Telerrehabilitación en el Perú: brechas de conectividad y equidad.',
    'Uso de instrumentos de evaluación sin validación transcultural en población peruana.',
    'Acceso directo a fisioterapia sin derivación médica.',
    'Rehabilitación post-COVID y condiciones crónicas: continuidad de servicios.',
    'Sensores inerciales y apps de bajo costo para la evaluación del movimiento.',
    'Fisioterapia en el primer nivel de atención.',
    'Reporte de la dosis del ejercicio terapéutico (frecuencia, intensidad, volumen) en ensayos clínicos.'
  ]},
  { area: 'Educación médica y en ciencias de la salud', items: [
    'Inteligencia artificial generativa en la formación de profesionales de la salud: integridad y competencias.',
    'Evaluación por competencias (ECOE) en carreras de tecnología médica.',
    'Simulación clínica de bajo costo en universidades peruanas.',
    'Formación en investigación en pregrado y producción científica estudiantil.',
    'Salud mental de estudiantes de ciencias de la salud.',
    'Enseñanza de la ética y la bioética en programas de fisioterapia.'
  ]},
  { area: 'Salud pública y actividad física', items: [
    'Sedentarismo en universitarios y vigilancia de la actividad física.',
    'Actividad física en adultos mayores para prevenir caídas.',
    'Discapacidad y acceso a servicios de rehabilitación en regiones.',
    'Lesiones en deportistas amateurs: sistemas de registro.',
    'Determinantes sociales en población migrante.'
  ]},
  { area: 'Integridad y comunicación científica', items: [
    'Revistas depredadoras y su impacto en jóvenes investigadores.',
    'Uso de la IA en la redacción científica: transparencia y autoría.',
    'Datos abiertos y reproducibilidad en estudios peruanos.',
    'Reporte del tamaño del efecto y la significancia clínica, no solo del valor p.'
  ]}
];

/* ---------------- Guía de búsqueda ---------------- */
const BUSQUEDA = {
  pasos: [
    { t: 'Define la pregunta', d: 'Usa PICO (paciente, intervención, comparación, resultado) o PEO/PCC para temas no clínicos. Escribe la pregunta en una línea antes de buscar.' },
    { t: 'Traduce a vocabulario controlado', d: 'Busca descriptores en DeCS (español) y MeSH (inglés). Combina descriptor + palabras libres (sinónimos, siglas, variantes).' },
    { t: 'Arma la ecuación', d: 'OR une sinónimos dentro de un concepto; AND une conceptos distintos; NOT excluye con cautela. Usa comillas para frases y * para truncar (rehabilit*).' },
    { t: 'Busca en orden', d: '1) Síntesis (Cochrane, Epistemonikos) → 2) PubMed/LILACS → 3) bases de la disciplina (PEDro, ERIC) → 4) SciELO/Redalyc → 5) literatura gris y repositorios peruanos.' },
    { t: 'Filtra y selecciona', d: 'Aplica filtros de año, idioma y tipo de estudio. Lee título → resumen → texto completo. Registra cuántos resultados obtuviste en cada base.' },
    { t: 'Verifica y gestiona', d: 'Comprueba DOI y estado (retractado o no). Guarda en Zotero o Mendeley y exporta en el estilo de la revista.' }
  ],
  bases: [
    { grupo: 'Biomedicina general', items: [
      { n: 'PubMed / MEDLINE', u: 'https://pubmed.ncbi.nlm.nih.gov/', q: 'https://pubmed.ncbi.nlm.nih.gov/?term=', d: 'Referencia mundial; usa MeSH y filtros por tipo de estudio.' },
      { n: 'BVS / LILACS', u: 'https://pesquisa.bvsalud.org/portal/', q: 'https://pesquisa.bvsalud.org/portal/?q=', d: 'Literatura latinoamericana; descriptores DeCS.' },
      { n: 'SciELO', u: 'https://search.scielo.org/', q: 'https://search.scielo.org/?q=', d: 'Revistas iberoamericanas de acceso abierto.' },
      { n: 'Redalyc', u: 'https://www.redalyc.org/', q: 'https://www.redalyc.org/busquedaArticuloFiltros.oa?q=', d: 'Revistas de Iberoamérica, acceso abierto.' },
      { n: 'Google Académico', u: 'https://scholar.google.com/', q: 'https://scholar.google.com/scholar?q=', d: 'Amplio pero sin control de calidad; úsalo para completar.' }
    ]},
    { grupo: 'Evidencia sintetizada', items: [
      { n: 'Cochrane Library', u: 'https://www.cochranelibrary.com/', q: 'https://www.cochranelibrary.com/search?searchBy=6&searchText=', d: 'Revisiones sistemáticas de intervenciones.' },
      { n: 'Epistemonikos', u: 'https://www.epistemonikos.org/', q: 'https://www.epistemonikos.org/es/search?q=', d: 'Revisiones sistemáticas multilingüe; interfaz en español.' },
      { n: 'TRIP Database', u: 'https://www.tripdatabase.com/', q: 'https://www.tripdatabase.com/Searchresult?criteria=', d: 'Guías y evidencia clínica jerarquizada.' }
    ]},
    { grupo: 'Disciplinares', items: [
      { n: 'PEDro', u: 'https://pedro.org.au/spanish/', q: null, d: 'Fisioterapia: ensayos, revisiones y guías con escala de calidad.' },
      { n: 'ERIC', u: 'https://eric.ed.gov/', q: 'https://eric.ed.gov/?q=', d: 'Investigación en educación.' },
      { n: 'SPORTDiscus (EBSCO)', u: 'https://www.ebsco.com/products/research-databases/sportdiscus', q: null, d: 'Deporte y actividad física (acceso institucional).' }
    ]},
    { grupo: 'Multidisciplinares (acceso institucional)', items: [
      { n: 'Scopus', u: 'https://www.scopus.com/', q: null, d: 'Citas, métricas y revistas indizadas.' },
      { n: 'Web of Science', u: 'https://www.webofscience.com/', q: null, d: 'Citas y factor de impacto.' }
    ]},
    { grupo: 'Perú y literatura gris', items: [
      { n: 'ALICIA (CONCYTEC)', u: 'https://alicia.concytec.gob.pe/', q: 'https://alicia.concytec.gob.pe/vufind/Search/Results?lookfor=', d: 'Repositorio nacional de producción científica peruana.' },
      { n: 'RENATI (SUNEDU)', u: 'https://renati.sunedu.gob.pe/', q: null, d: 'Tesis de universidades peruanas.' },
      { n: 'LA Referencia', u: 'https://www.lareferencia.info/', q: 'https://www.lareferencia.info/vufind/Search/Results?lookfor=', d: 'Repositorios latinoamericanos.' },
      { n: 'Repositorio INS', u: 'https://repositorio.ins.gob.pe/', q: null, d: 'Documentos técnicos de salud pública del Perú.' }
    ]},
    { grupo: 'Descriptores', items: [
      { n: 'DeCS (BIREME)', u: 'https://decs.bvsalud.org/es/', q: null, d: 'Descriptores en Ciencias de la Salud, en español.' },
      { n: 'MeSH Browser', u: 'https://meshb.nlm.nih.gov/search', q: null, d: 'Medical Subject Headings.' }
    ]}
  ],
  ia: [
    { n: 'Consensus', u: 'https://consensus.app/', d: 'Responde preguntas con artículos citados; útil para ver el «consenso».', ojo: 'Resume solo una parte de la evidencia; lee las fuentes.' },
    { n: 'Elicit', u: 'https://elicit.com/', d: 'Encuentra artículos y extrae datos en tablas.', ojo: 'Revisa la extracción manualmente.' },
    { n: 'Semantic Scholar', u: 'https://www.semanticscholar.org/', d: 'Buscador académico con resúmenes TLDR y redes de citas.', ojo: 'Cobertura menor en revistas latinoamericanas.' },
    { n: 'OpenEvidence', u: 'https://www.openevidence.com/', d: 'Respuestas clínicas con referencias.', ojo: 'Orientado a clínicos; verifica cada cita.' },
    { n: 'Research Rabbit', u: 'https://www.researchrabbit.ai/', d: 'Mapas de artículos relacionados a partir de uno semilla.', ojo: 'Para explorar, no para búsquedas sistemáticas.' },
    { n: 'Connected Papers', u: 'https://www.connectedpapers.com/', d: 'Grafo visual de artículos relacionados.', ojo: 'Plan gratuito con búsquedas limitadas.' },
    { n: 'Scite', u: 'https://scite.ai/', d: 'Muestra si las citas apoyan o contradicen un artículo.', ojo: 'Funciones avanzadas de pago.' },
    { n: 'Perplexity (modo académico)', u: 'https://www.perplexity.ai/', d: 'Búsqueda conversacional con fuentes.', ojo: 'Puede mezclar fuentes no académicas.' }
  ],
  reglasIA: [
    'La IA no reemplaza la búsqueda en bases de datos: úsala para explorar y luego verifica en PubMed, LILACS o SciELO.',
    'Nunca cites un artículo que no hayas abierto: las IA pueden inventar referencias.',
    'Comprueba cada DOI en doi.org o Crossref.',
    'Declara el uso de IA en la carta de presentación si la revista lo pide.',
    'No subas datos personales ni manuscritos inéditos de terceros a herramientas de IA.'
  ],
  gestores: [
    { n: 'Zotero', u: 'https://www.zotero.org/', d: 'Gratuito y abierto; miles de estilos CSL (Vancouver, APA).' },
    { n: 'Mendeley', u: 'https://www.mendeley.com/', d: 'Gestor de Elsevier con plugin para Word.' },
    { n: 'Retraction Watch Database', u: 'https://retractiondatabase.org/', d: 'Verifica que tus referencias no estén retractadas.' }
  ]
};

/* ---------------- Rúbrica de la práctica ---------------- */
const RUBRICA = [
  { c: 'Pertinencia y originalidad del aporte', d: 'El tema o la respuesta aporta algo nuevo y relevante para los lectores de la revista.' },
  { c: 'Estructura de párrafos', d: 'Cada párrafo tiene oración principal, subsidiarias y oración final/conectora.' },
  { c: 'Uso de evidencia y citación', d: 'Afirmaciones respaldadas, citas correctas en el estilo de la revista.' },
  { c: 'Claridad y concisión', d: 'Oraciones breves, sin rellenos, tiempos y persona coherentes.' },
  { c: 'Cumplimiento de normas', d: 'Respeta límites de palabras, referencias, autores y formato.' },
  { c: 'Trabajo colaborativo', d: 'Aportes equilibrados, revisión cruzada y decisión de envío fundamentada.' }
];

const CREDIT = ['Conceptualización', 'Curación de datos', 'Análisis formal', 'Investigación', 'Metodología', 'Administración del proyecto',
  'Supervisión', 'Visualización', 'Redacción – borrador original', 'Redacción – revisión y edición'];
