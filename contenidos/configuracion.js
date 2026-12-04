/* ============================================================================
   ARCHIVO EDITABLE: contenidos/configuracion.js
   ============================================================================
   DÓNDE SE VE EN PANTALLA:
     - Encabezado, portada (Hero), barra de estado, pie de página y
       configuración del Asistente (conexión con Google Drive + IA).

   CÓMO EDITAR ESTE ARCHIVO SIN CONOCIMIENTOS DE PROGRAMACIÓN:
     1. Cambiá únicamente el texto que está entre comillas simples ('...').
     2. No borres las comas (,) al final de cada línea ni las llaves ({ }).
     3. Si dentro de un texto necesitás usar comillas, usá comillas dobles ("...").
     4. Guardá el archivo y recargá el navegador para ver el cambio al instante.
   ============================================================================ */

window.EVA_CONFIG = {

    /* ------------------------------------------------------------------------
       [EDITABLE 1] IDENTIDAD INSTITUCIONAL Y TEXTOS DE PORTADA
    ------------------------------------------------------------------------- */
    sitio: {
        // Título que aparece en la pestaña del navegador
        tituloPestana: 'Red de Acompañamiento EVA | EDyTIC - DGES | Beta 2',

        // Sigla y bajada institucional (arriba a la izquierda)
        siglaInstitucional: 'ANEP - DGES',
        subtituloInstitucional: 'Dirección General de Educación Secundaria',

        // Ruta del logotipo (para cambiar el logo, reemplazá el archivo en assets/img/)
        logoRuta: 'assets/img/logo-edytic.jpg',
        logoTextoAlternativo: 'EDyTIC - Educación a Distancia y Entornos Virtuales',

        // Etiqueta superior, título principal y nota de estado en portada
        etiquetaPortada: 'Educación a Distancia y Entornos Virtuales • DGES',
        tituloPrincipal: 'Red de Acompañamiento en Entornos Virtuales de Aprendizaje',
        notaBarraEstado: 'Seis nodos con orientaciones diferenciadas por perfil. Beta en revisión editorial.',

        // Bajada dinámica según el perfil seleccionado
        subtituloDocente: 'Orientaciones pedagógicas, diseño de aulas virtuales y uso crítico de la Inteligencia Artificial para potenciar los cursos en línea y semipresenciales.',
        subtituloEstudiante: 'Claves prácticas para organizar el estudio, aprovechar las aulas virtuales de DGES y utilizar la Inteligencia Artificial con autonomía y criterio.'
    },

    /* ------------------------------------------------------------------------
       [EDITABLE 2] CONFIGURACIÓN DEL ASISTENTE Y CONEXIÓN CON GOOGLE DRIVE
       ------------------------------------------------------------------------
       CAPA DE CONEXIÓN CON DRIVE:
         - Mientras "appsScriptUrl" esté vacía (''), el asistente funciona en
           modo LOCAL buscando automáticamente en los textos de los 6 nodos.
         - Cuando despliegues integracion-drive/Code.gs en Google Apps Script,
           pegá la URL terminada en "/exec" dentro de appsScriptUrl.
           El sitio cambiará automáticamente a modo "DRIVE + IA".
    ------------------------------------------------------------------------- */
    asistente: {
        // 'auto' = usa Google Drive + IA si hay URL pegada; si no, usa búsqueda local.
        // 'local' = fuerza siempre la búsqueda local sin consultar Drive.
        modo: 'auto',

        // [EDITABLE] Pegar aquí la URL de la Aplicación Web de Google Apps Script:
        // Ejemplo: 'https://script.google.com/macros/s/AKfycbx.../exec'
        appsScriptUrl: '',

        // Tiempo máximo de espera (en milisegundos) antes de pasar al respaldo local
        timeoutMs: 25000,

        // Si es true y hay appsScriptUrl activa, la pestaña "Bibliografía" de cada nodo
        // también puede listar en vivo los documentos cargados en la carpeta de Drive.
        mostrarArchivosDriveEnModales: true,

        // [EDITABLE] Mensajes visibles en la ventana del chatbot
        subtituloLocal: 'Consulta de textos de los nodos',
        subtituloDrive: 'Consulta sobre carpetas de Google Drive + IA',
        saludoLocal: 'Busca pasajes en los textos editoriales disponibles en este sitio. Para conectar carpetas de Google Drive e IA, configurar la URL de Apps Script en contenidos/configuracion.js.',
        saludoDrive: 'Conectado a las carpetas bibliográficas de Google Drive de EDyTIC - DGES. Seleccionar una carpeta o formular una consulta para obtener respuestas con citas directas.',
        avisoPrivacidad: 'Seleccionar una carpeta o una consulta rápida. No ingresar datos personales.',

        // [EDITABLE] Botones de consultas sugeridas debajo del chat
        // Podés modificar el texto del botón (etiqueta) y la pregunta enviada (pregunta),
        // o agregar/quitar elementos siguiendo el mismo formato.
        consultasSugeridas: [
            {
                etiqueta: 'Diseño de aula',
                pregunta: '¿Cómo organizar un aula virtual clara en CREA o Moodle?'
            },
            {
                etiqueta: 'Evaluación e IA',
                pregunta: '¿Qué estrategias de evaluación auténtica recomiendan frente a la IA?'
            },
            {
                etiqueta: 'Comunicación AAL',
                pregunta: '¿Cómo sostener la comunicación y el acompañamiento en AAL?'
            }
        ]
    },

    /* ------------------------------------------------------------------------
       [EDITABLE 3] VENTANA EMERGENTE DEL PUENTE TRANSVERSAL DE IA
    ------------------------------------------------------------------------- */
    modalIA: {
        etiquetaSuperior: 'Nodo Central Transversal',
        titulo: 'Cómo la Inteligencia Artificial conecta los 6 nodos',
        introduccion: 'En la red de EDyTIC, la Inteligencia Artificial es el nodo articulador que cruza cada dimensión de la educación a distancia: desde diseñar entornos accesibles hasta repensar la evaluación auténtica y la comunicación educativa.',
        principioRectorTitulo: 'Principio rector ANEP - DGES:',
        principioRectorTexto: 'La IA potencia la mediación pedagógica y la autonomía estudiantil, preservando siempre la agencia humana, la ética y la protección de datos.'
    },

    /* ------------------------------------------------------------------------
       [EDITABLE 4] PIE DE PÁGINA (FOOTER) Y ENLACES INSTITUCIONALES
    ------------------------------------------------------------------------- */
    footer: {
        titulo: 'Red de Acompañamiento EVA',
        descripcion: 'Espacio articulado por EDyTIC para acompañar a docentes y estudiantes en los entornos virtuales de aprendizaje y modalidades a distancia.',
        copyright: '© 2026 ANEP - DGES • EDyTIC (Uruguay)',
        atributos: 'Diseño de Red Pedagógica • Accesibilidad Integrada • Eje Transversal IA',

        // Podés cambiar textos, URLs o agregar/quitar botones aquí
        enlaces: [
            {
                texto: 'EDyTIC',
                url: 'https://edytic.ces.edu.uy/',
                colorPunto: 'bg-edytic-orange'
            },
            {
                texto: 'Uruguay Educa (UE)',
                url: 'https://uruguayeduca.anep.edu.uy/',
                colorPunto: 'bg-sky-300'
            },
            {
                texto: 'Semipresencial (SEMI+)',
                url: 'https://edytic.ces.edu.uy/index.php/propuestas-semipresenciales/aulas-alternativas-en-linea-aal',
                colorPunto: 'bg-edytic-orange'
            }
        ]
    }
};
