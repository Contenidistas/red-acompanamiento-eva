/* ============================================================================
   ARCHIVO EDITABLE: contenidos/funcionamiento.js
   ============================================================================
   DÓNDE SE VE EN PANTALLA:
     - Ventana emergente "Cómo funciona este sitio" (accesible desde la barra
       superior de estado, el menú desplegable y el pie de página).

   PROPÓSITO:
     - Transparentar de forma clara, precisa y sin tecnicismos cómo está
       construido este sitio, cómo responde el Asistente y cómo se cuidan
       la privacidad y la accesibilidad.

   CÓMO EDITAR:
     - Modificá solo el texto dentro de comillas simples ('...').
     - Si necesitás usar comillas dentro de un texto, usá comillas dobles ("...").
     - Podés agregar, quitar o reordenar bloques dentro de "secciones".
   ============================================================================ */

window.EVA_FUNCIONAMIENTO = {
    etiquetaSuperior: 'Transparencia pública · EDyTIC - DGES',
    titulo: 'Cómo funciona este sitio',
    introduccion: 'Esta guía interactiva es un recurso público elaborado por EDyTIC (ANEP - DGES) para acompañar la enseñanza y el aprendizaje en entornos virtuales. Aquí explicamos, en lenguaje claro y sin tecnicismos, cómo se organiza su contenido, cómo responde el Asistente y cómo se cuidan tus datos.',

    // Estilos disponibles para cada tarjeta: 'azul', 'naranja', 'suaveAzul', 'suaveNaranja'
    secciones: [
        {
            icono: 'fa-solid fa-diagram-project',
            titulo: 'Organización por nodos y perfiles',
            descripcion: 'El recorrido se estructura en seis nodos temáticos conectados entre sí y atravesados por la inteligencia artificial. Al cambiar entre perfil Docente y Estudiante, las síntesis y recomendaciones se adaptan a cada rol. Dentro de cada nodo podés leer una síntesis breve o ampliar para profundizar con fundamentos, propuestas de diseño y bibliografía.',
            estilo: 'azul'
        },
        {
            icono: 'fa-solid fa-sliders',
            titulo: 'Vista Minimalista y vista Extendida',
            descripcion: 'En la barra superior podés elegir el modo de vista para todo el sitio. Por defecto se muestra en modo Minimalista (interfaz despejada, tarjetas compactas y foco en lo esencial) para reducir la sobrecarga visual. En cualquier momento podés cambiar al modo Extendido para ver resúmenes, etiquetas, conexiones entre temas, visitas locales y valoración.',
            estilo: 'naranja'
        },
        {
            icono: 'fa-solid fa-robot',
            titulo: 'Cómo responde el Asistente de consulta',
            descripcion: 'El Asistente busca respuestas exclusivamente en los textos pedagógicos curados en este sitio y, cuando la biblioteca institucional en Google Drive está conectada, en los documentos oficiales de esas carpetas. No inventa contenido desde búsquedas abiertas en internet y siempre señala de qué nodo o material proviene la orientación.',
            estilo: 'suaveAzul'
        },
        {
            icono: 'fa-solid fa-shield-halved',
            titulo: 'Privacidad y datos en tu dispositivo',
            descripcion: 'El sitio no pide registro, no crea cuentas ni rastrea tu navegación con fines comerciales. Las preferencias que elegís (perfil, modo de vista, opciones de accesibilidad, nodos visitados, contador local y valoraciones) se guardan únicamente en tu propio navegador y no se envían a terceros. Por precaución, evitá escribir datos personales en el chat o en las sugerencias.',
            estilo: 'suaveNaranja'
        },
        {
            icono: 'fa-solid fa-pen-to-square',
            titulo: 'Curaduría editorial y selección de recursos',
            descripcion: 'Los recursos, textos y orientaciones de este sitio son procesados, seleccionados y actualizados por el equipo de Contenidistas de EDyTIC. La inclusión de los mismos es resultado de un análisis pedagógico, disciplinar, técnico y de pertinencia para las modalidades de Educación Secundaria (ANEP - DGES). Las etiquetas como "Curaduría en revisión", "Borrador" o "Publicado" indican en qué etapa de revisión se encuentra cada nodo.',
            estilo: 'azul'
        },
        {
            icono: 'fa-solid fa-universal-access',
            titulo: 'Accesibilidad integrada',
            descripcion: 'El sitio incluye herramientas pensadas para distintas formas de leer y navegar: modo de alto contraste, lectura facilitada, ajuste de tamaño de letra, reducción de animaciones, navegación completa por teclado y lectura en voz alta en español, tanto en computadoras como en teléfonos celulares.',
            estilo: 'naranja'
        }
    ],

    notaCierreTitulo: 'Compromiso de transparencia institucional:',
    notaCierreTexto: 'Este espacio está en mejora continua. Conocer cómo funciona una herramienta digital educativa también es parte de promover un uso crítico, ético y autónomo de la tecnología.'
};
