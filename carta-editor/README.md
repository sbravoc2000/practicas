# CartaLab · Taller de carta al editor

Web app para que equipos de tres estudiantes escriban, verifiquen y preparen el envío de una carta al editor a revistas de ciencias de la salud (fisioterapia, rehabilitación, educación médica y salud pública), con prioridad para revistas peruanas y en español.

Curso: Taller de herramientas de investigación en salud.

**Autor:** Profesor Sergio Bravo Cucci · [Scopus](https://www.scopus.com/authid/detail.uri?authorId=57204934539) · [Google Académico](https://scholar.google.com/citations?user=ot9ccB0AAAAJ&hl=es) · [CTI Vitae](https://ctivitae.concytec.gob.pe/appDirectorioCTI/VerDatosInvestigador.do?id_investigador=15712) · [ORCID](https://orcid.org/0000-0001-6357-0308)

## Qué hace

1. **Equipo**: tres autores, autor corresponsal, ORCID validado (dígito verificador) y contribuciones CRediT.
2. **Revista**: 16 revistas con los requisitos para cartas (palabras, referencias, autores, tablas, formato, estilo de citación y documentos de envío), revisados en las páginas oficiales el 04/12/2026. Se pueden editar los requisitos o agregar otra revista.
3. **Enfoque**: responder a un artículo del último número (lista automática desde OpenAlex/Crossref) o proponer un tema con un planificador del argumento.
4. **Búsqueda**: ruta ordenada, constructor de ecuaciones PICO, bases de datos (PubMed, LILACS, SciELO, PEDro, ALICIA…), herramientas de IA con advertencias y bitácora de búsqueda.
5. **Redacción**: hasta cuatro párrafos. Cada oración se colorea según su función (principal, subsidiaria, con cita, final o conectora). Detecta oraciones largas, posible voz pasiva, rellenos, persona gramatical y conectores de enlace.
6. **Referencias**: búsqueda por DOI, PMID o texto libre; conversor a Vancouver o APA 7; numeración por orden de aparición.
7. **Verificación**: lista automática contra las normas de la revista.
8. **Envío e informe**: carta en el formato de la revista (.docx), carta de presentación, declaración jurada, página del título, manuscrito anonimizado y otros documentos; votación del equipo; informe de la práctica con rúbrica.

## Trabajo entre tres

No necesita servidor. Todo se guarda en el navegador. El botón **Compartir** genera un enlace con el proyecto comprimido; **Fusionar** integra el aporte de un compañero párrafo por párrafo.

## Publicación

Sitio estático: basta con GitHub Pages (rama `main`, carpeta raíz o `/carta-editor`).

## Créditos

docx.js (MIT) y JSZip (MIT/GPLv3) en `vendor/`. Metadatos bibliográficos: Crossref y OpenAlex (APIs abiertas).
