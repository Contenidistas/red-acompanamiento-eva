/**
 * ============================================================================
 * PUENTE GOOGLE DRIVE + GEMINI PARA EL ASISTENTE EVA (EDyTIC - DGES)
 * Archivo: integracion-drive/Code.gs
 * ============================================================================
 * CARPETA RAÍZ CONFIGURADA:
 *   https://drive.google.com/drive/folders/1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV
 *
 * CÓMO FUNCIONA:
 *   1. Explora automáticamente la carpeta raíz de Google Drive (y todas sus
 *      subcarpetas de forma recursiva) leyendo Google Docs, PDF, Word (.docx),
 *      Slides y archivos TXT/Markdown.
 *   2. Asocia automáticamente cada subcarpeta a uno de los 6 nodos temáticos
 *      (por palabras clave en el nombre) y también indexa los archivos sueltos
 *      de la carpeta raíz bajo categoría "general".
 *   3. Guarda un índice JSON en Drive para responder en segundos sin reprocesar
 *      todos los PDFs en cada pregunta.
 *   4. Cuando un docente o estudiante pregunta desde la web, recupera los
 *      pasajes más relevantes y consulta Gemini API usando una API Key
 *      protegida en Propiedades del Script (NUNCA en GitHub).
 *
 * INSTRUCCIONES PASO A PASO:
 *   Ver integracion-drive/INSTALACION_DRIVE.md
 * ============================================================================
 */

/* ============================================================================
   [EDITABLE 1] CARPETA RAÍZ DE GOOGLE DRIVE Y MAPEO DE NODOS
   ============================================================================ */

// ID de la carpeta madre de consumo en Google Drive:
// https://drive.google.com/drive/folders/1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV
const CARPETA_RAIZ_ID = '1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV';

/**
 * Mapeo de los 6 nodos de la Red EVA.
 * - Si dejás "folderId: ''", el script detecta automáticamente la subcarpeta
 *   dentro de CARPETA_RAIZ_ID usando las palabras clave de "aliases".
 * - Si preferís fijar manualmente un ID puntual para un nodo, pegalo en "folderId".
 */
const CARPETAS_DRIVE = {
  diseno: {
    nombre: 'Diseño de entorno',
    folderId: '',
    aliases: ['diseno', 'entorno', 'carpeta_diseno', 'nodo 1', 'nodo_1', '01']
  },
  situaciones: {
    nombre: 'Situaciones de aprendizaje',
    folderId: '',
    aliases: ['situacion', 'aprendizaje', 'consigna', 'carpeta_situaciones', 'nodo 2', 'nodo_2', '02']
  },
  rol_docente: {
    nombre: 'Rol del docente en línea',
    folderId: '',
    aliases: ['rol', 'docente', 'tutoria', 'carpeta_rol_docente', 'nodo 3', 'nodo_3', '03']
  },
  evaluacion: {
    nombre: 'Evaluación',
    folderId: '',
    aliases: ['evaluacion', 'rubrica', 'retroalimentacion', 'carpeta_evaluacion', 'nodo 4', 'nodo_4', '04']
  },
  comunicacion: {
    nombre: 'Comunicación',
    folderId: '',
    aliases: ['comunicacion', 'foro', 'netiqueta', 'carpeta_comunicacion', 'nodo 5', 'nodo_5', '05']
  },
  ia_eva: {
    nombre: 'IA en entornos virtuales',
    folderId: '',
    aliases: ['ia', 'inteligencia artificial', 'carpeta_ia_eva', 'ia_eva', 'nodo 6', 'nodo_6', '06']
  }
};

/* ============================================================================
   [EDITABLE 2] CONFIGURACIÓN DEL MODELO DE IA Y DEL ÍNDICE
   ============================================================================ */
const CONFIG_ASISTENTE = {
  // Modelo de Gemini (rápido y económico para RAG educativo)
  geminiModel: 'gemini-2.5-flash',

  // Temperatura baja (0.2) para respuestas fieles a los documentos de Drive
  temperature: 0.2,

  // Máximo de fragmentos de Drive que se envían como contexto a Gemini
  maxChunksContexto: 6,

  // Tamaño aproximado de cada fragmento (en caracteres)
  chunkSize: 1400,
  chunkOverlap: 200,

  // Profundidad máxima de subcarpetas a recorrer dentro de la carpeta raíz
  maxProfundidadSubcarpetas: 4,

  // Nombre del archivo índice que el script guarda automáticamente
  nombreArchivoIndice: '_indice_asistente_eva_edytic.json',

  // Opcional: ID de una carpeta privada donde guardar el archivo índice JSON.
  // Si se deja vacío (''), se guarda en "Mi unidad" del propietario del script
  // (así no ensucia la carpeta compartida del equipo).
  carpetaIndiceId: '',

  // Si es true, extrae texto también de PDFs y Word (.docx) usando Drive API avanzada
  extraerPdfYWord: true
};

/* ============================================================================
   PUNTOS DE ENTRADA WEB APP (doGet / doPost) — NO REQUIERE EDICIÓN
   ============================================================================ */

/**
 * Solicitudes GET:
 *   - ?action=health             -> Estado del servicio, carpetas detectadas e índice
 *   - ?action=files&folder=diseno -> Lista los documentos de Drive de un nodo (o todas)
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = params.action || 'health';

    if (action === 'files') {
      const folderKey = params.folder || 'todas';
      const files = listarArchivosDrive(folderKey);
      return jsonResponse({ ok: true, folder: folderKey, files: files });
    }

    const index = cargarIndice();
    return jsonResponse({
      ok: true,
      service: 'Asistente EVA EDyTIC - DGES',
      rootFolderId: CARPETA_RAIZ_ID,
      geminiConfigured: Boolean(obtenerGeminiApiKey()),
      indexedDocuments: index ? index.documentCount : 0,
      indexedChunks: index ? index.chunks.length : 0,
      detectedFolders: index ? (index.detectedFolders || []) : [],
      updatedAt: index ? index.updatedAt : null
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Solicitudes POST (desde el chatbot de la web):
 *   Recibe JSON en texto plano: { action: "ask", question, folder, profile, history }
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);

    const question = String(payload.question || '').trim().slice(0, 600);
    const folder = String(payload.folder || 'todas').trim();
    const profile = payload.profile === 'estudiante' ? 'estudiante' : 'docente';
    const history = Array.isArray(payload.history) ? payload.history.slice(-4) : [];

    if (!question) {
      return jsonResponse({ ok: false, error: 'La consulta está vacía.' });
    }

    let index = cargarIndice();
    if (!index || !index.chunks || !index.chunks.length) {
      index = reconstruirIndiceDrive();
    }

    const matches = buscarFragmentosRelevantes(
      index.chunks || [],
      question,
      folder,
      CONFIG_ASISTENTE.maxChunksContexto
    );

    if (!matches.length) {
      return jsonResponse({
        ok: true,
        mode: obtenerGeminiApiKey() ? 'drive-ai' : 'drive-search',
        answer: 'No se encontraron pasajes relacionados en los documentos de Google Drive para la carpeta seleccionada. Intentar reformular la consulta o seleccionar "Todas las carpetas temáticas".',
        sources: []
      });
    }

    const sources = deduplicarFuentes(matches);
    const apiKey = obtenerGeminiApiKey();

    if (apiKey) {
      const answer = consultarGeminiConContexto(apiKey, question, profile, matches, history);
      return jsonResponse({
        ok: true,
        mode: 'drive-ai',
        answer: answer,
        sources: sources
      });
    }

    // Respaldo sin Gemini API Key: devuelve pasajes reales de Drive + enlaces
    const resumenSinIA = matches.slice(0, 3).map((m, i) =>
      `**${i + 1}. ${m.title}** (${m.folderName})\n${m.text.slice(0, 360)}...`
    ).join('\n\n');

    return jsonResponse({
      ok: true,
      mode: 'drive-search',
      answer: 'Se encontraron los siguientes pasajes en Google Drive:\n\n' + resumenSinIA,
      sources: sources
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/* ============================================================================
   FUNCIONES DE ADMINISTRACIÓN (EJECUTABLES DESDE EL EDITOR DE APPS SCRIPT)
   ============================================================================ */

/**
 * Muestra en el registro cómo detecta Apps Script las subcarpetas y archivos
 * dentro de CARPETA_RAIZ_ID (útil para comprobar permisos y mapeo antes de indexar).
 */
function inspeccionarCarpetaRaiz() {
  const root = DriveApp.getFolderById(CARPETA_RAIZ_ID);
  Logger.log('Carpeta raíz: ' + root.getName() + ' (' + root.getId() + ')');

  const subs = root.getFolders();
  while (subs.hasNext()) {
    const sub = subs.next();
    const nodo = inferirNodoPorNombre(sub.getName());
    Logger.log('  Subcarpeta: "' + sub.getName() + '" -> Nodo asignado: ' + nodo + ' | ID: ' + sub.getId());
  }

  const files = root.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    Logger.log('  Archivo en raíz: "' + f.getName() + '" (' + f.getMimeType() + ')');
  }
}

/**
 * Reconstruye el índice leyendo todos los documentos de CARPETA_RAIZ_ID
 * (subcarpetas y archivos en raíz) más cualquier folderId explícito.
 * RECOMENDADO: Ejecutar una vez tras instalar y luego con un activador diario.
 */
function reconstruirIndiceDrive() {
  const chunks = [];
  const errores = [];
  const visitedFileIds = {};
  const detectedFolders = [];
  let documentCount = 0;

  function procesarCarpetaRecursivo(folder, folderKey, folderLabel, depth) {
    if (depth > CONFIG_ASISTENTE.maxProfundidadSubcarpetas) return;

    // 1. Procesar archivos en esta carpeta
    const files = folder.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      const fid = file.getId();
      if (file.isTrashed() || visitedFileIds[fid]) continue;
      if (file.getName() === CONFIG_ASISTENTE.nombreArchivoIndice) continue;

      visitedFileIds[fid] = true;
      try {
        const text = extraerTextoDeArchivo(file);
        if (!text || text.trim().length < 30) continue;

        documentCount += 1;
        const partes = dividirEnFragmentos(text, CONFIG_ASISTENTE.chunkSize, CONFIG_ASISTENTE.chunkOverlap);
        partes.forEach((parte, idx) => {
          chunks.push({
            fileId: fid,
            title: file.getName(),
            url: file.getUrl(),
            folderId: folderKey,
            folderName: folderLabel,
            chunkIndex: idx,
            text: parte
          });
        });
      } catch (fileErr) {
        errores.push(file.getName() + ': ' + fileErr.message);
      }
    }

    // 2. Recorrer subcarpetas
    const subfolders = folder.getFolders();
    while (subfolders.hasNext()) {
      const sub = subfolders.next();
      if (sub.isTrashed()) continue;

      const subKey = (folderKey === 'general') ? inferirNodoPorNombre(sub.getName()) : folderKey;
      const subLabel = CARPETAS_DRIVE[subKey] ? CARPETAS_DRIVE[subKey].nombre : sub.getName();

      detectedFolders.push({
        driveName: sub.getName(),
        driveId: sub.getId(),
        mappedNode: subKey
      });

      procesarCarpetaRecursivo(sub, subKey, subLabel, depth + 1);
    }
  }

  // A) Recorrer primero los folderId fijados explícitamente (si el equipo configuró alguno)
  Object.keys(CARPETAS_DRIVE).forEach(key => {
    const info = CARPETAS_DRIVE[key];
    if (esFolderIdValido(info.folderId)) {
      try {
        const f = DriveApp.getFolderById(info.folderId);
        procesarCarpetaRecursivo(f, key, info.nombre, 0);
      } catch (err) {
        errores.push(key + ': ' + err.message);
      }
    }
  });

  // B) Recorrer la carpeta raíz principal (1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV)
  if (esFolderIdValido(CARPETA_RAIZ_ID)) {
    const rootFolder = DriveApp.getFolderById(CARPETA_RAIZ_ID);
    procesarCarpetaRecursivo(rootFolder, 'general', 'Biblioteca General EVA', 0);
  }

  const indexData = {
    updatedAt: new Date().toISOString(),
    rootFolderId: CARPETA_RAIZ_ID,
    documentCount: documentCount,
    detectedFolders: detectedFolders,
    chunks: chunks,
    errors: errores
  };

  guardarIndice(indexData);
  Logger.log('Índice reconstruido. Documentos: ' + documentCount + ' | Fragmentos: ' + chunks.length);
  if (detectedFolders.length) Logger.log('Subcarpetas detectadas: ' + JSON.stringify(detectedFolders));
  if (errores.length) Logger.log('Avisos: ' + JSON.stringify(errores));
  return indexData;
}

/**
 * Función de prueba rápida ejecutable desde el editor de Apps Script.
 */
function probarConsultaLocal() {
  const index = cargarIndice() || reconstruirIndiceDrive();
  const pregunta = '¿Cómo organizar un aula virtual clara y accesible?';
  const matches = buscarFragmentosRelevantes(index.chunks || [], pregunta, 'todas', 4);
  Logger.log('Documentos indexados: ' + (index ? index.documentCount : 0) + ' | Fragmentos hallados: ' + matches.length);

  const apiKey = obtenerGeminiApiKey();
  if (apiKey && matches.length) {
    const resp = consultarGeminiConContexto(apiKey, pregunta, 'docente', matches, []);
    Logger.log('Respuesta Gemini:\n' + resp);
  } else {
    Logger.log('Sin API Key o sin fragmentos. Verificá los archivos en Drive y GEMINI_API_KEY.');
  }
}

/* ============================================================================
   EXTRACCIÓN DE TEXTO Y LISTADO DE ARCHIVOS DESDE DRIVE
   ============================================================================ */

function inferirNodoPorNombre(folderName) {
  const norm = normalizarTexto(folderName);
  const keys = Object.keys(CARPETAS_DRIVE);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const aliases = CARPETAS_DRIVE[key].aliases || [];
    for (let j = 0; j < aliases.length; j++) {
      const alias = normalizarTexto(aliases[j]);
      if (alias.length <= 2) {
        // Evitar falsos positivos con "ia" o "01" dentro de otras palabras
        const regex = new RegExp('(^|[^a-z0-9])' + alias + '([^a-z0-9]|$)');
        if (regex.test(norm)) return key;
      } else if (norm.indexOf(alias) !== -1) {
        return key;
      }
    }
  }
  return 'general';
}

function extraerTextoDeArchivo(file) {
  const mime = file.getMimeType();

  if (mime === MimeType.GOOGLE_DOCS) {
    return DocumentApp.openById(file.getId()).getBody().getText();
  }

  if (mime === MimeType.GOOGLE_SLIDES) {
    const pres = SlidesApp.openById(file.getId());
    const textos = [];
    pres.getSlides().forEach(slide => {
      slide.getShapes().forEach(shape => {
        const t = shape.getText().asString().trim();
        if (t) textos.push(t);
      });
    });
    return textos.join('\n\n');
  }

  if (
    mime === MimeType.PLAIN_TEXT ||
    mime === 'text/markdown' ||
    mime === MimeType.CSV ||
    mime === 'application/json'
  ) {
    return file.getBlob().getDataAsString('UTF-8');
  }

  const esPdfOWord = (
    mime === MimeType.PDF ||
    mime === MimeType.MICROSOFT_WORD ||
    mime === MimeType.MICROSOFT_WORD_LEGACY
  );

  if (esPdfOWord && CONFIG_ASISTENTE.extraerPdfYWord) {
    return extraerTextoViaConversionDrive(file);
  }

  return '';
}

function extraerTextoViaConversionDrive(file) {
  if (typeof Drive === 'undefined' || !Drive.Files) {
    throw new Error('Servicio avanzado "Drive" no activado en Apps Script (necesario para leer PDF/Word).');
  }

  let tempDoc = null;
  try {
    const resource = {
      name: '_tmp_ocr_' + file.getName(),
      title: '_tmp_ocr_' + file.getName(),
      mimeType: MimeType.GOOGLE_DOCS
    };

    try {
      tempDoc = Drive.Files.copy(resource, file.getId(), { ocr: true, ocrLanguage: 'es' });
    } catch (e) {
      tempDoc = Drive.Files.copy({ name: resource.name, mimeType: MimeType.GOOGLE_DOCS }, file.getId());
    }

    if (!tempDoc || !tempDoc.id) return '';
    return DocumentApp.openById(tempDoc.id).getBody().getText();
  } finally {
    if (tempDoc && tempDoc.id) {
      try {
        DriveApp.getFileById(tempDoc.id).setTrashed(true);
      } catch (e) {
        // Ignorar error al enviar temporal a papelera
      }
    }
  }
}

function listarArchivosDrive(folderKey) {
  const index = cargarIndice();
  if (index && Array.isArray(index.chunks) && index.chunks.length) {
    const seen = {};
    const list = [];
    index.chunks.forEach(c => {
      const match = folderKey === 'todas' || c.folderId === folderKey || c.folderId === 'general';
      if (match && !seen[c.fileId]) {
        seen[c.fileId] = true;
        list.push({
          id: c.fileId,
          title: c.title,
          url: c.url,
          folderId: c.folderId,
          folderName: c.folderName
        });
      }
    });
    list.sort((a, b) => a.title.localeCompare(b.title, 'es'));
    return list;
  }

  // Si aún no hay índice creado, listar directamente el primer nivel de CARPETA_RAIZ_ID
  const root = DriveApp.getFolderById(CARPETA_RAIZ_ID);
  const direct = [];
  const files = root.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (f.isTrashed() || f.getName() === CONFIG_ASISTENTE.nombreArchivoIndice) continue;
    direct.push({
      id: f.getId(),
      title: f.getName(),
      url: f.getUrl(),
      folderId: 'general',
      folderName: root.getName()
    });
  }
  return direct;
}

/* ============================================================================
   ALMACENAMIENTO DEL ÍNDICE, CHUNKING Y BÚSQUEDA LÉXICA
   ============================================================================ */

function guardarIndice(indexData) {
  const props = PropertiesService.getScriptProperties();
  const json = JSON.stringify(indexData);
  const existingId = props.getProperty('EVA_INDEX_FILE_ID');

  if (existingId) {
    try {
      const existingFile = DriveApp.getFileById(existingId);
      if (!existingFile.isTrashed()) {
        existingFile.setContent(json);
        return;
      }
    } catch (e) {
      // Crear uno nuevo si el archivo previo ya no existe
    }
  }

  let newFile;
  if (esFolderIdValido(CONFIG_ASISTENTE.carpetaIndiceId)) {
    const folder = DriveApp.getFolderById(CONFIG_ASISTENTE.carpetaIndiceId);
    newFile = folder.createFile(CONFIG_ASISTENTE.nombreArchivoIndice, json, MimeType.PLAIN_TEXT);
  } else {
    newFile = DriveApp.createFile(CONFIG_ASISTENTE.nombreArchivoIndice, json, MimeType.PLAIN_TEXT);
  }
  props.setProperty('EVA_INDEX_FILE_ID', newFile.getId());
}

function cargarIndice() {
  const fileId = PropertiesService.getScriptProperties().getProperty('EVA_INDEX_FILE_ID');
  if (!fileId) return null;
  try {
    const file = DriveApp.getFileById(fileId);
    if (file.isTrashed()) return null;
    return JSON.parse(file.getBlob().getDataAsString('UTF-8'));
  } catch (e) {
    return null;
  }
}

function dividirEnFragmentos(text, size, overlap) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const chunks = [];
  let start = 0;

  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      const lastSpace = clean.lastIndexOf(' ', end);
      if (lastSpace > start + Math.floor(size * 0.6)) {
        end = lastSpace;
      }
    }
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(0, end - overlap);
  }
  return chunks;
}

function normalizarTexto(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function buscarFragmentosRelevantes(chunks, question, folderKey, limit) {
  const stopWords = {
    como: 1, cual: 1, cuales: 1, para: 1, sobre: 1, puedo: 1, puede: 1, debo: 1,
    donde: 1, cuando: 1, quiero: 1, tengo: 1, hacer: 1, esta: 1, esto: 1, entre: 1,
    desde: 1, unas: 1, unos: 1, esos: 1, este: 1, del: 1, las: 1, los: 1, que: 1,
    una: 1, por: 1, con: 1, sin: 1, son: 1, hay: 1, tambien: 1, mas: 1, muy: 1
  };

  const terms = Array.from(new Set(
    normalizarTexto(question)
      .split(/[^a-z0-9]+/)
      .filter(w => w.length >= 2 && !stopWords[w])
  ));

  // Si el usuario filtra por un nodo puntual, se prioriza ese nodo e incluye también documentos "general" de la raíz
  const filtered = chunks.filter(c =>
    folderKey === 'todas' || c.folderId === folderKey || c.folderId === 'general'
  );

  const scored = filtered.map(chunk => {
    const hay = normalizarTexto(chunk.title + ' ' + chunk.folderName + ' ' + chunk.text);
    const titleNorm = normalizarTexto(chunk.title + ' ' + chunk.folderName);
    let score = 0;

    terms.forEach(term => {
      if (hay.indexOf(term) !== -1) {
        score += 2;
        if (titleNorm.indexOf(term) !== -1) score += 2;
      }
    });

    // Bonificar si coincide exactamente con el nodo seleccionado
    if (score > 0 && folderKey !== 'todas' && chunk.folderId === folderKey) {
      score += 2;
    }

    return { chunk: chunk, score: score };
  })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.chunk);

  return scored;
}

function deduplicarFuentes(matches) {
  const seen = {};
  const list = [];
  matches.forEach(m => {
    if (!seen[m.fileId]) {
      seen[m.fileId] = true;
      list.push({
        fileId: m.fileId,
        title: m.title,
        url: m.url,
        folderId: m.folderId,
        folderName: m.folderName
      });
    }
  });
  return list;
}

/* ============================================================================
   CONEXIÓN SEGURA CON GEMINI API
   ============================================================================ */

function obtenerGeminiApiKey() {
  return PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
}

function consultarGeminiConContexto(apiKey, question, profile, matches, history) {
  const contexto = matches.map((m, idx) =>
    `[FUENTE ${idx + 1}] Archivo: "${m.title}" | Carpeta: ${m.folderName}\n${m.text}`
  ).join('\n\n---\n\n');

  const instruccionSistema = [
    'Sos el Asistente de consulta de la Red de Acompañamiento EVA de EDyTIC - ANEP - DGES (Uruguay).',
    'Reglas estrictas:',
    '1. Respondé EXCLUSIVAMENTE con base en las FUENTES provistas de las carpetas de Google Drive.',
    '2. Si las fuentes no alcanzan para responder algo, indicalo con claridad sin inventar información, normativa ni citas.',
    '3. Citá explícitamente el nombre de los documentos utilizados en tu respuesta.',
    '4. Adaptá la claridad y los ejemplos al perfil activo: ' + (profile === 'estudiante' ? 'Estudiante de Educación Media.' : 'Docente de Educación Media.'),
    '5. Sé conciso, claro, estructurado (usá viñetas cuando ayude) y escribí en español institucional claro.'
  ].join('\n');

  const contents = [];
  history.forEach(msg => {
    if (msg && msg.text) {
      contents.push({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(msg.text).slice(0, 600) }]
      });
    }
  });

  contents.push({
    role: 'user',
    parts: [{
      text: `FUENTES DE GOOGLE DRIVE:\n${contexto}\n\nPREGUNTA DEL USUARIO (${profile}):\n${question}`
    }]
  });

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(CONFIG_ASISTENTE.geminiModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({
      system_instruction: { parts: [{ text: instruccionSistema }] },
      contents: contents,
      generationConfig: {
        temperature: CONFIG_ASISTENTE.temperature,
        maxOutputTokens: 700
      }
    })
  });

  const code = response.getResponseCode();
  const data = JSON.parse(response.getContentText());

  if (code < 200 || code >= 300) {
    const msg = (data && data.error && data.error.message) ? data.error.message : ('Error Gemini HTTP ' + code);
    throw new Error(msg);
  }

  const candidateText = data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts &&
    data.candidates[0].content.parts.map(p => p.text || '').join('\n').trim();

  return candidateText || 'No fue posible redactar una respuesta a partir de los documentos recuperados.';
}

/* ============================================================================
   UTILIDADES INTERNAS
   ============================================================================ */

function esFolderIdValido(id) {
  return typeof id === 'string' && id.trim().length > 10 && id.indexOf('PEGAR_ID_') === -1;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
