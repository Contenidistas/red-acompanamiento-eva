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
            descripcion: 'Para reducir la sobrecarga visual, las tarjetas de los nodos se muestran por defecto en modo Minimalista (solo número, ícono y título). En cualquier momento podés pasar al modo Extendido para ver los resúmenes, las conexiones entre temas, la marca de visitado y el estado editorial de cada nodo.',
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
            descripcion: 'El sitio no pide registro, no crea cuentas ni rastrea tu navegación con fines comerciales. Las preferencias que elegís —perfil, vista de tarjetas, opciones de accesibilidad, nodos visitados, contador local y valoraciones— se guardan únicamente en tu propio navegador y no se envían a terceros. Por precaución, evitá escribir datos personales en el chat o en las sugerencias.',
            estilo: 'suaveNaranja'
        },
        {
            icono: 'fa-solid fa-pen-to-square',
            titulo: 'Curaduría editorial transparente',
            descripcion: 'Las etiquetas como "Curaduría en revisión", "Borrador" o "Publicado" muestran en qué etapa de elaboración y revisión se encuentra cada nodo. Los contenidos se mantienen separados del diseño para que el equipo de EDyTIC pueda revisarlos, ampliarlos y actualizarlos de manera continua.',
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
