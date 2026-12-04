/* ============================================================================
   ARCHIVO EDITABLE: contenidos/contexto.js
   ============================================================================
   DÓNDE SE VE EN PANTALLA:
     - Ventana emergente "Contexto: Modalidades a Distancia DGES" (botón
       CONTEXTO en el riel lateral derecho o en el menú superior).

   CÓMO EDITAR:
     - Modificá el título, la introducción o cualquiera de las tarjetas de
       modalidades. También podés agregar o quitar tarjetas manteniendo el
       mismo formato.
   ============================================================================ */

window.EVA_CONTEXTO = {
    titulo: 'Contexto: Modalidades a Distancia DGES',
    introduccion: 'La Dirección General de Educación Secundaria (ANEP - DGES), a través de EDyTIC, articula una red de propuestas flexibles y semipresenciales para acompañar trayectorias educativas en todo el país.',

    // Estilos disponibles para cada tarjeta: 'azul', 'naranja', 'suaveAzul', 'suaveNaranja'
    modalidades: [
        {
            titulo: 'Aulas Alternativas en Línea (AAL)',
            descripcion: 'Propuesta semipresencial con fuerte mediación virtual que permite cursar asignaturas y tramos con tutoría docente en línea, encuentros sincrónicos y evaluaciones planificadas.',
            estilo: 'azul'
        },
        {
            titulo: 'Modalidad Semipresencial (SEMI+)',
            descripcion: 'Articula trabajo autónomo guiado en entornos virtuales (CREA / Moodle) con instancias presenciales o virtuales de orientación, consulta y acreditación.',
            estilo: 'naranja'
        },
        {
            titulo: 'Plan 2009 / Cursos en Línea',
            descripcion: 'Dispositivos orientados a jóvenes y adultos que necesitan flexibilidad horaria o territorial, con foco en el diseño tecnopedagógico claro y el acompañamiento cercano.',
            estilo: 'suaveAzul'
        },
        {
            titulo: 'Portal Uruguay Educa (UE)',
            descripcion: 'Red abierta de Recursos Educativos Abiertos (REA), secuencias didácticas y contenidos curados para enriquecer las aulas virtuales de todos los niveles.',
            estilo: 'suaveNaranja'
        }
    ]
};
