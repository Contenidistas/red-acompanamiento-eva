/* ============================================================================
   ARCHIVO EDITABLE: contenidos/intro.js
   ============================================================================
   DÓNDE SE VE EN PANTALLA:
     - Ventana emergente "INTRO (1 min)" que se abre desde el botón coral de
       la portada o desde el menú superior.

   CÓMO EDITAR:
     - Cada capítulo cubre un tramo de 15 segundos (de 0 a 60).
     - Podés editar badge, title y subtitle sin tocar nada de programación.
   ============================================================================ */

window.EVA_INTRO = {
    // [EDITABLE] Comportamiento automático al iniciar o recargar la página
    abrirAutomaticamente: true,        // true = muestra el video introductorio en cada carga/recarga
    reproducirAlAbrir: true,           // true = comienza a reproducirse automáticamente al abrirse
    presentarAsistenteAlCerrar: true,  // true = presenta la tarjeta cerrable del Asistente al cerrar la intro

    etiquetaSuperior: 'Bienvenida a la red · presentación interactiva de 1 minuto',
    tituloModal: '¿Por qué existe este espacio?',
    subtituloInicial: 'Seleccionar Reproducir para conocer en 1 minuto cómo esta red acompaña a docentes y estudiantes en los entornos virtuales de DGES.',
    notaPie: 'Los recursos de este sitio son procesados, seleccionados y actualizados por el equipo de Contenidistas de EDyTIC tras un análisis pedagógico, disciplinar y técnico. Esta presentación puede cerrarse en cualquier momento y volver a abrirse desde Intro.',
    textoBotonCierre: 'Explorar la red',

    // [EDITABLE] Tarjeta automática y cerrable de presentación del Asistente
    presentacionAsistente: {
        etiqueta: 'Asistente de la red EVA',
        titulo: '¿Necesitás orientación rápida?',
        descripcion: 'El asistente responde consultas sobre los 6 nodos y materiales procesados, seleccionados y actualizados por el equipo de Contenidistas de EDyTIC (incluyendo la biblioteca en Google Drive). Podés cerrar este aviso en cualquier momento.',
        botonConsultar: 'Ir al asistente',
        botonCerrar: 'Cerrar'
    },

    capitulos: [
        {
            start: 0,
            end: 15,
            badge: 'Capítulo 1 de 4',
            icon: 'fa-solid fa-circle-nodes',
            bg: 'from-[#723A25] via-[#003E6B] to-[#005DA8]',
            title: 'Una red para la educación a distancia',
            subtitle: '00:00 - Este espacio de EDyTIC y ANEP - DGES nace para conectar saberes, recursos y acompañamiento en los entornos virtuales de aprendizaje.'
        },
        {
            start: 15,
            end: 30,
            badge: 'Capítulo 2 de 4',
            icon: 'fa-solid fa-users-between-lines',
            bg: 'from-[#003E6B] via-[#005DA8] to-[#7A1B4D]',
            title: 'Elegir el perfil: docente o estudiante',
            subtitle: '00:15 - Seleccionar el perfil en la barra superior. Los 6 nodos temáticos adaptan sus orientaciones a los desafíos en AAL, Semipresencial o cursos en línea.'
        },
        {
            start: 30,
            end: 45,
            badge: 'Capítulo 3 de 4',
            icon: 'fa-solid fa-diagram-project',
            bg: 'from-[#7A1B4D] via-[#003E6B] to-[#B5540B]',
            title: 'Síntesis, profundización y nodo IA',
            subtitle: '00:30 - Cada tema ofrece una síntesis limpia y una profundización con teoría, propuestas de diseño, el puente transversal con IA y bibliografía.'
        },
        {
            start: 45,
            end: 60,
            badge: 'Capítulo 4 de 4',
            icon: 'fa-solid fa-robot',
            bg: 'from-[#003E6B] via-[#8F1D58] to-[#005DA8]',
            title: 'Asistente, curaduría EDyTIC y accesibilidad',
            subtitle: '00:45 · El asistente consulta materiales procesados, seleccionados y actualizados por el equipo de Contenidistas de EDyTIC (incluyendo la biblioteca en Google Drive), junto con perfiles de accesibilidad para navegar a medida.'
        }
    ]
};
