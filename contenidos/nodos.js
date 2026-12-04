/* ============================================================================
   ARCHIVO EDITABLE: contenidos/nodos.js
   ============================================================================
   DÓNDE SE VE EN PANTALLA:
     1. Las 6 tarjetas de la grilla principal (columna izquierda).
     2. La ventana emergente (modal) de cada nodo:
        - Vista "Síntesis" (diferenciada para Docente y Estudiante).
        - Vista "Ampliar para profundizar" (Teoría, Propuestas de diseño,
          Puente con IA y Bibliografía).
     3. Las 6 tarjetas del modal transversal de IA.
     4. El índice de búsqueda local del Asistente (cuando no está conectado a Drive).

   GUÍA RÁPIDA PARA ADMINISTRADORES:
     - Cada nodo tiene un bloque separado y numerado (NODO 01 al NODO 06).
     - NO cambiar los valores de "id" ('diseno', 'situaciones', 'rol_docente',
       'evaluacion', 'comunicacion', 'ia_eva') porque conectan el mapa SVG,
       las tarjetas y las carpetas de Google Drive.
     - Podés cambiar libremente títulos, resúmenes, puntos, sugerencias,
       párrafos teóricos, propuestas, secciones de IA y referencias.
     - Cuando un nodo termine su revisión editorial, cambiá:
         estado: 'Borrador'  --->  estado: 'Curaduría en revisión' (o 'Publicado')
   ============================================================================ */

window.EVA_NODOS = [

    /* ========================================================================
       [EDITABLE] NODO 01: DISEÑO DE ENTORNO
       Estado actual: Curaduría en revisión (Beta 2 consolidado)
    ========================================================================= */
    {
        id: 'diseno',
        numero: '01',
        estado: 'Curaduría en revisión',
        titulo: 'Diseño de entorno',
        icono: 'fa-solid fa-layer-group',
        carpeta: '/carpeta_diseno/',
        carpetaDriveEtiqueta: 'Carpeta Drive · Diseño de entorno',
        conexiones: ['Situaciones de aprendizaje', 'IA'],

        // Textos breves que aparecen en la tarjeta principal según el perfil
        resumenDocente: 'Un entorno virtual bien diseñado permite que los estudiantes sepan dónde están, qué tienen que hacer y cómo avanzar.',
        resumenEstudiante: 'Aprender a recorrer el aula virtual, localizar mapas de ruta, cronogramas y organizar el espacio de trabajo. Un entorno claro ayuda a aprender.',

        // Vista "Síntesis" (al abrir el nodo)
        limpia: {
            docente: {
                intro: 'Diseñar el entorno de manera que se facilite la navegación, con una estructura predecible que ayude al estudiante a orientarse y a conocer sus avances. La organización y la claridad reducen la incertidumbre inicial, facilitan la participación, contribuyen a mantener la motivación y permiten dedicar más atención al aprendizaje.',
                puntos: [
                    'Incluir un espacio de bienvenida, una explicación de cómo se organiza el aula, un foro de consultas y un mapa de ruta.',
                    'Organizar el aula por semanas, unidades o módulos aplicando un mismo criterio visual.',
                    'Dosificar la visualización de las actividades y materiales de acuerdo con el progreso del curso.'
                ],
                tip: 'Regla de los 3 clics: cualquier estudiante debería llegar a la consigna semanal en un máximo de tres clics.',
                // Opcional: recuadro destacado de Accesibilidad y DUA (si se deja vacío no se muestra)
                access: 'Utilizar distintos formatos para reducir barreras de acceso y participación. Aplicar criterios del DUA: títulos jerárquicos, contraste accesible y archivos livianos.'
            },
            estudiante: {
                intro: 'Conocer la estructura del aula virtual otorga autonomía para planificar la semana y evitar perder entregas clave.',
                puntos: [
                    'Revisar siempre el bloque inicial: allí están el mapa de ruta y las fechas importantes.',
                    'Ubicar los tres espacios base: materiales de estudio, tareas evaluadas y foro de dudas.',
                    'Configurar notificaciones en la plataforma para recibir recordatorios sin saturarse.'
                ],
                tip: 'Crear una carpeta local o en Drive con los mismos nombres de los módulos del curso.'
            }
        },

        // Vista "Ampliar para profundizar" (4 pestañas)
        profundizacion: {
            // Pestaña 1: Teoría (se puede escribir como lista de párrafos en teoriaParrafos)
            teoriaParrafos: [
                'En los entornos virtuales, la diversidad de materiales, actividades y espacios de participación puede generar desorientación si no se presenta de manera articulada. Por eso, el diseño del aula debe ofrecer referencias que funcionen como hoja de ruta y permitan a los estudiantes organizar el estudio y construir un recorrido entre los componentes de la propuesta (Schwartzman et al., 2015).',
                'Esta orientación supone concebir el aula virtual como un espacio que acompaña la enseñanza y el aprendizaje, y no como un depósito de contenidos. Una propuesta en línea debe atender a la actividad de los estudiantes, la interacción y la ayuda pedagógica que sostiene la construcción del conocimiento (Rabajoli y García Cabeza, 2018). En el plano de las actividades, esto se traduce en instrucciones claras, materiales fácilmente localizables y tiempos suficientes para su realización (Vomero Lara, 2018).',
                'Una secuencia estructurada permite, además, reconocer qué contenidos son relevantes y cómo se vinculan entre sí, de modo que no se perciban como elementos aislados. La coherencia entre contenidos y experiencias de aprendizaje es especialmente importante para quienes se inician en un campo de conocimiento (Bates, 2022).',
                'El diseño del entorno implica también decisiones sobre el tiempo y el espacio pedagógico, dimensiones que el rediseño de las prácticas de enseñanza invita a revisar junto con el currículo (Lion y Maggio, 2019). Dosificar la visualización de materiales y actividades de acuerdo con el avance del curso es un criterio que favorece la focalización.',
                'En definitiva, el diseño del entorno es una decisión pedagógica: un aula clara, organizada y con referencias reconocibles favorece la orientación de los estudiantes y el desarrollo progresivo de su autonomía.'
            ],

            // Pestaña 2: Propuestas de diseño
            ejemplosDGES: [
                'Mantener criterios de organización similares en las distintas secciones.',
                'Incluir en la descripción de cada carpeta un breve mapa de ruta de su contenido, aspectos clave y fecha de entrega.',
                'Anticipar qué actividades deberá realizar el estudiantado y qué recursos tendrá disponibles.',
                'Accesibilidad aplicada: acompañar cada video embebido con una síntesis breve o transcripción.'
            ],

            // Pestaña 3: Puente con IA (admite secciones desplegables en iaSecciones)
            iaSecciones: [
                {
                    title: 'Diseñar con intencionalidad pedagógica',
                    text: 'La inteligencia artificial generativa (IAG) puede contribuir al diseño de entornos virtuales de aprendizaje mediante la exploración de alternativas de organización, navegación y presentación de contenidos. Su incorporación requiere partir de las necesidades educativas del estudiantado y de los propósitos de enseñanza. Miao y Holmes (2023) plantean un enfoque centrado en las personas, en el que la integración de estas tecnologías debe preservar la agencia humana. En este sentido, utilizar la IA como interlocutora en el proceso de diseño permite explorar posibilidades, manteniendo la toma de decisiones bajo el criterio profesional docente.'
                },
                {
                    title: 'Organizar el entorno y reducir la carga cognitiva',
                    text: 'Utilizar la IA para elaborar mapas de ruta, organizar contenidos en módulos, redactar mensajes de bienvenida y revisar la coherencia de la estructura del aula virtual. Los principios de coherencia y señalización del aprendizaje multimedia (Mayer, 2021) ofrecen criterios para reducir el procesamiento cognitivo innecesario y orientar la atención hacia la información relevante. A partir de estos principios, es posible solicitar a la IA una revisión de la organización del entorno, identificar información redundante o anticipar posibles dificultades de navegación.'
                },
                {
                    title: 'Favorecer la accesibilidad y la inclusión',
                    text: 'Integrar la IA al diseño del entorno desde los principios del Diseño Universal para el Aprendizaje (DUA) permite explorar alternativas para reducir barreras de acceso y participación. Las pautas de CAST (2024) proponen ofrecer múltiples medios de compromiso, representación, acción y expresión. En este marco, utilizar la IA para elaborar borradores de textos alternativos, generar transcripciones, adaptar materiales a lenguaje claro, o producir representaciones visuales de los recorridos de aprendizaje. Validar estos recursos antes de su publicación y considerar las características de sus destinatarios.'
                },
                {
                    title: 'Promover la autonomía y la autorregulación',
                    text: 'Un entorno virtual bien diseñado debe facilitar que cada estudiante pueda planificar su actividad, reconocer sus avances y tomar decisiones sobre su aprendizaje. Zimmerman (2002) vincula la autorregulación con procesos de planificación, seguimiento y reflexión sobre el propio desempeño. La IA puede apoyar estos procesos mediante la elaboración de calendarios personalizados, la distribución de actividades y la identificación de prioridades a partir del mapa de ruta docente. Su utilización debe favorecer la apropiación progresiva de estrategias de organización personal.'
                },
                {
                    title: 'Integrar la IA desde una perspectiva ética y crítica',
                    text: 'Incorporar herramientas de IA al entorno virtual implica considerar sus limitaciones, los posibles sesgos, la protección de datos personales y las desigualdades de acceso. Las orientaciones de la UNESCO (Miao y Holmes, 2023) y de la Comisión Europea (2026) sitúan la supervisión humana y el uso responsable entre los criterios que deben orientar su integración educativa. Revisar los materiales generados, transparentar el uso de estas tecnologías cuando corresponda y evitar introducir información personal del estudiantado en herramientas no autorizadas. Prever alternativas de participación para quienes no puedan acceder a ellas.'
                }
            ],

            // Pestaña 4: Referencias bibliográficas reales con enlace (url opcional)
            referencias: [
                {
                    titulo: 'Bates, A. W. (2022). Teaching in a digital age: Guidelines for designing teaching and learning (3.ª ed.). Tony Bates Associates.',
                    url: 'https://pressbooks.pub/teachinginadigitalagev3m/',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'CAST. (2024). Universal Design for Learning Guidelines version 3.0.',
                    url: 'https://udlguidelines.cast.org',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Comisión de Accesibilidad Educativa. (2024). Diseño Universal para el Aprendizaje (DUA) en Aulas AAL.',
                    url: '',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Comisión Europea. (2026). Directrices para educadores sobre el uso ético de la inteligencia artificial y los datos en la enseñanza y el aprendizaje (ed. rev.). Oficina de Publicaciones de la Unión Europea.',
                    url: 'https://doi.org/10.2766/1500940',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Equipo EDyTIC – ANEP. (2025). Guía de diseño tecnopedagógico de aulas virtuales en DGES.',
                    url: '',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Lion, C., y Maggio, M. (2019). Desafíos para la enseñanza universitaria en los escenarios digitales contemporáneos: Aportes desde la investigación. Cuadernos de Investigación Educativa, 10(1), 13–25.',
                    url: 'https://doi.org/10.18861/cied.2019.10.1.2878',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Mayer, R. E. (2021). Multimedia learning (3.ª ed.). Cambridge University Press.',
                    url: 'https://doi.org/10.1017/9781316941355',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Miao, F., y Holmes, W. (2023). Guidance for generative AI in education and research. UNESCO.',
                    url: 'https://doi.org/10.54675/EWZM9535',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Rabajoli, G., y García Cabeza, S. (Comps.). (2018). Aula en línea: Rediseño de prácticas educativas para entornos virtuales. FLACSO Uruguay.',
                    url: 'https://flacso.edu.uy/wp-content/uploads/2018/04/Aula-en-linea-2018.pdf',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Schwartzman, G., Odetti, V., y Langhi, M. de los M. (2015, noviembre). El material didáctico como hoja de ruta: Experiencia en el diseño de portadas para un posgrado en línea [Ponencia]. II Jornadas Nacionales y IV Jornadas sobre Experiencia e Investigación en Educación a Distancia y Tecnología Educativa, Universidad Nacional de Córdoba, Córdoba, Argentina.',
                    url: 'https://pent.flacso.org.ar/producciones/el-material-didactico-como-hoja-de-ruta-experiencia-en-el-diseno-de-portadas-para-un',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Vomero Lara, M. I. (2018). Trabajo colaborativo: Planificación de una salida de campo. En G. Rabajoli y S. García Cabeza (Comps.), Aula en línea: Rediseño de prácticas educativas para entornos virtuales (pp. 13–19). FLACSO Uruguay.',
                    url: 'https://flacso.edu.uy/wp-content/uploads/2018/04/Aula-en-linea-2018.pdf',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                },
                {
                    titulo: 'Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. Theory Into Practice, 41(2), 64–70.',
                    url: 'https://doi.org/10.1207/s15430421tip4102_2',
                    nota: 'Referencia aportada por el equipo; pendiente de revisión editorial.'
                }
            ]
        }
    },

    /* ========================================================================
       [EDITABLE] NODO 02: SITUACIONES DE APRENDIZAJE
       Estado actual: Borrador (listo para curaduría editorial)
    ========================================================================= */
    {
        id: 'situaciones',
        numero: '02',
        estado: 'Borrador',
        titulo: 'Situaciones de aprendizaje',
        icono: 'fa-solid fa-puzzle-piece',
        carpeta: '/carpeta_situaciones/',
        carpetaDriveEtiqueta: 'Carpeta Drive · Situaciones de aprendizaje',
        conexiones: ['Diseño de entorno', 'Evaluación', 'IA'],
        resumenDocente: 'Crear secuencias activas, situadas y desafiantes que promuevan el hacer reflexivo en entornos virtuales.',
        resumenEstudiante: 'Claves para abordar consignas virtuales, proyectos colaborativos y actividades prácticas con mayor autonomía.',
        limpia: {
            docente: {
                intro: 'En la educación a distancia se aprende haciendo. Las consignas potentes conectan teoría con problemas reales y cercanos.',
                puntos: [
                    'Redactar consignas completas: propósito, pasos concretos, formato, plazo y criterios de evaluación.',
                    'Alternar formatos: estudios de caso, foros argumentativos, análisis multimedia y microproducciones.',
                    'Dosificar la carga semanal contemplando los tiempos reales del estudiantado a distancia.'
                ],
                tip: 'Leer la consigna desde la perspectiva de un estudiante que la abre a las 22:00 sin el docente presente.'
            },
            estudiante: {
                intro: 'Cada actividad en el entorno virtual está pensada para construir comprensión paso a paso.',
                puntos: [
                    'Leer la consigna completa antes de empezar e identificar qué se solicita hacer (analizar, comparar, justificar).',
                    'Dividir las tareas largas en bloques cortos de 25-30 minutos distribuidos en la semana.',
                    'Participar temprano en foros para enriquecer la mirada dialogando con los pares.'
                ],
                tip: 'Si algún punto de la consigna no queda claro, consultar en el foro de dudas: esa pregunta ayuda a todo el grupo.'
            }
        },
        profundizacion: {
            teoriaParrafos: [
                'Las situaciones de aprendizaje en modalidad virtual se apoyan en el aprendizaje activo y significativo. Buscan superar la reproducción mecánica hacia desempeños de comprensión: resolver problemas contextualizados, analizar fuentes locales y construir producciones digitales con voz propia.'
            ],
            ejemplosDGES: [
                'Estudio de caso territorial (AAL): analizar una situación de la localidad del estudiante y compartir un audio breve o infografía en el foro.',
                'Aula invertida (SEMI+): explorar un REA de Uruguay Educa antes del encuentro sincrónico para dedicar la instancia en vivo al debate.',
                'Andamiaje progresivo: dividir un trabajo integrador en 3 entregas parciales con devolución formativa.'
            ],
            rolIA: 'La IA permite diseñar simulaciones de casos, generar variantes de práctica graduadas por nivel y ofrecer tutores socráticos que dan pistas sin resolver la tarea. El estudiante puede utilizarla para contrastar argumentos y autoevaluar su comprensión, transparentando siempre su uso.',
            documentos: [
                {
                    archivo: '/carpeta_situaciones/secuencias_activas_eva.pdf',
                    titulo: 'Diseño de Situaciones de Aprendizaje Activas en Entornos Virtuales',
                    autor: 'EDyTIC - Formación Permanente (2025)'
                },
                {
                    archivo: '/carpeta_situaciones/consignas_claras_distancia.pdf',
                    titulo: 'El arte de escribir consignas claras para la educación a distancia',
                    autor: 'Cuadernos Pedagógicos DGES (2024)'
                }
            ]
        }
    },

    /* ========================================================================
       [EDITABLE] NODO 03: ROL DEL DOCENTE EN LÍNEA
       Estado actual: Borrador (listo para curaduría editorial)
    ========================================================================= */
    {
        id: 'rol_docente',
        numero: '03',
        estado: 'Borrador',
        titulo: 'Rol del docente en línea',
        icono: 'fa-solid fa-chalkboard-user',
        carpeta: '/carpeta_rol_docente/',
        carpetaDriveEtiqueta: 'Carpeta Drive · Rol docente en línea',
        conexiones: ['Comunicación', 'Evaluación', 'IA'],
        resumenDocente: 'Construir presencia docente, mediación pedagógica y seguimiento cálido que sostenga cada trayectoria virtual.',
        resumenEstudiante: 'Conocer cómo acompaña el docente tutor en línea y cómo aprovechar las devoluciones y espacios de consulta.',
        limpia: {
            docente: {
                intro: 'La presencia docente en un EVA se construye de forma intencional: implica mediar saberes, orientar y sostener el vínculo humano.',
                puntos: [
                    'Mantener un ritmo visible y predecible (mensaje semanal de apertura y síntesis de cierre).',
                    'Articular cuatro dimensiones: pedagógica, social, organizativa y orientadora.',
                    'Realizar seguimiento temprano ante inactividad para prevenir la desvinculación.'
                ],
                tip: 'Un audio o video breve de 1 minuto al abrir cada unidad acerca mucho más que un bloque extenso de texto.'
            },
            estudiante: {
                intro: 'El docente en línea es referente y guía durante todo el curso, acompañando el proceso aunque no se comparta un salón físico.',
                puntos: [
                    'Leer los mensajes semanales de apertura y conocer los horarios de consulta disponibles.',
                    'Revisar las devoluciones de cada entrega: allí están las pistas para mejorar el siguiente trabajo.',
                    'Avisar a tiempo ante problemas de conectividad o de organización personal.'
                ],
                tip: 'Evitar dejar las consultas para la noche anterior a la entrega; escribir a tiempo facilita el acompañamiento.'
            }
        },
        profundizacion: {
            teoriaParrafos: [
                'Desde el modelo de Comunidad de Indagación (Garrison, Anderson y Archer), la presencia docente articula la presencia cognitiva y la presencia social. En DGES, el docente en línea es curador de contenidos, diseñador de experiencias, moderador del diálogo y tutor que combate la soledad frente a la pantalla.'
            ],
            ejemplosDGES: [
                'Seguimiento temprano en AAL: mensaje cálido y personalizado ante 10 días sin ingreso al aula para detectar barreras.',
                'Moderación activa de foros: intervenir cada 48 horas sintetizando ideas de los estudiantes y relanzando preguntas.',
                'Devoluciones en audio breve dentro de CREA/Moodle para transmitir cercanía en comentarios complejos.'
            ],
            rolIA: 'La IA puede aliviar tareas operativas del docente (borradores de cronogramas, síntesis de tendencias en foros numerosos, bancos de preguntas), liberando tiempo para lo irremplazable: la escucha empática, el vínculo y la orientación personalizada.',
            documentos: [
                {
                    archivo: '/carpeta_rol_docente/presencia_docente_virtual.pdf',
                    titulo: 'Presencia Docente y Tutoría en Modalidades Virtuales y Semipresenciales',
                    autor: 'Dirección de Educación a Distancia DGES (2025)'
                },
                {
                    archivo: '/carpeta_rol_docente/acompanamiento_trayectorias.pdf',
                    titulo: 'Estrategias de seguimiento y revinculación en Aulas Alternativas en Línea',
                    autor: 'Equipo Técnico AAL (2024)'
                }
            ]
        }
    },

    /* ========================================================================
       [EDITABLE] NODO 04: EVALUACIÓN
       Estado actual: Borrador (listo para curaduría editorial)
    ========================================================================= */
    {
        id: 'evaluacion',
        numero: '04',
        estado: 'Borrador',
        titulo: 'Evaluación',
        icono: 'fa-solid fa-clipboard-check',
        carpeta: '/carpeta_evaluacion/',
        carpetaDriveEtiqueta: 'Carpeta Drive · Evaluación',
        conexiones: ['Situaciones de aprendizaje', 'Rol docente', 'IA'],
        resumenDocente: 'Diseñar evaluaciones formativas, auténticas y transparentes con rúbricas claras y retroalimentación oportuna.',
        resumenEstudiante: 'Usar las rúbricas, las devoluciones formativas y la autoevaluación para potenciar y visibilizar los logros.',
        limpia: {
            docente: {
                intro: 'Evaluar en entornos virtuales es acompañar el proceso, hacer visible el pensamiento y fomentar la autorregulación.',
                puntos: [
                    'Publicar los criterios (rúbricas o listas de cotejo) junto con la consigna desde el día uno.',
                    'Priorizar evidencias de proceso: borradores, portafolios, defensas breves y reflexión metacognitiva.',
                    'Brindar retroalimentación descriptiva, accionable y en plazos acordados.'
                ],
                tip: 'Incluir una breve pregunta metacognitiva al final de cada entrega: "¿Qué aprendí y qué me costó más?"'
            },
            estudiante: {
                intro: 'La evaluación es una brújula para el aprendizaje: muestra qué se consolidó y qué conviene fortalecer.',
                puntos: [
                    'Revisar la rúbrica antes de subir la entrega para asegurarse de cubrir todos los criterios.',
                    'Aprovechar los cuestionarios de autoevaluación para detectar dudas antes de las acreditaciones.',
                    'Conservar las devoluciones como un portafolio para observar la evolución.'
                ],
                tip: 'Después de leer una devolución docente, anotar una mejora concreta para la próxima actividad.'
            }
        },
        profundizacion: {
            teoriaParrafos: [
                'La evaluación auténtica y formativa en EVA traslada el énfasis desde la repetición memorística hacia desempeños situados y complejos. El ciclo de retroalimentación formativa (Anijovich) busca reducir la brecha entre el desempeño actual y el esperado mediante autoevaluación y coevaluación.'
            ],
            ejemplosDGES: [
                'Rúbrica holística visible en CREA/Moodle al inicio de cada unidad en Semipresencial.',
                'Entrega multimodal en AAL: texto escrito acompañado de un audio de 2 minutos explicando con palabras propias la conclusión.',
                'Portafolio de evidencias con instancia de defensa oral sincrónica al cierre del período.'
            ],
            rolIA: 'Ante la presencia cotidiana de IA generativa, la evaluación debe enfocarse en el proceso, la argumentación situada y la trazabilidad. Se promueve explicitar acuerdos de uso de IA (declaración transparente) y proponer actividades que evalúen críticamente respuestas producidas por IA.',
            documentos: [
                {
                    archivo: '/carpeta_evaluacion/evaluacion_autentica_ia.pdf',
                    titulo: 'Evaluación Auténtica y Formativa en tiempos de Inteligencia Artificial',
                    autor: 'EDyTIC - Mesa Pedagógica DGES (2025)'
                },
                {
                    archivo: '/carpeta_evaluacion/rubricas_retroalimentacion.pdf',
                    titulo: 'Diseño de Rúbricas y Retroalimentación Efectiva en EVA',
                    autor: 'Uruguay Educa / ANEP (2024)'
                }
            ]
        }
    },

    /* ========================================================================
       [EDITABLE] NODO 05: COMUNICACIÓN
       Estado actual: Borrador (listo para curaduría editorial)
    ========================================================================= */
    {
        id: 'comunicacion',
        numero: '05',
        estado: 'Borrador',
        titulo: 'Comunicación',
        icono: 'fa-solid fa-comments',
        carpeta: '/carpeta_comunicacion/',
        carpetaDriveEtiqueta: 'Carpeta Drive · Comunicación',
        conexiones: ['Rol docente', 'Diseño de entorno', 'IA'],
        resumenDocente: 'Tejer vínculos claros, empáticos y organizados combinando espacios asincrónicos y encuentros sincrónicos.',
        resumenEstudiante: 'Practicar la netiqueta, participar con claridad en foros y aprovechar los canales de comunicación del curso.',
        limpia: {
            docente: {
                intro: 'En educación a distancia, la comunicación es el hilo que sostiene la comunidad y transforma una plataforma en un aula.',
                puntos: [
                    'Acordar reglas de canales: foro público para dudas académicas y mensajería privada para asuntos personales.',
                    'Cuidar el tono escrito: cercano, claro, con párrafos breves y sin ambigüedades.',
                    'Equilibrar la flexibilidad asincrónica con encuentros sincrónicos breves y grabados.'
                ],
                tip: 'Explicitar los tiempos habituales de respuesta (ej. 24 a 48 hs hábiles) para dar tranquilidad al grupo.'
            },
            estudiante: {
                intro: 'Comunicarse con claridad y cortesía digital agiliza las respuestas y enriquece el intercambio con los compañeros.',
                puntos: [
                    'Al consultar, indicar siempre el número de módulo y el nombre de la actividad.',
                    'Aplicar la netiqueta: saludar, argumentar con respeto y evitar escribir todo en mayúsculas.',
                    'Leer los mensajes anteriores en un foro antes de publicar para dialogar con los aportes previos.'
                ],
                tip: 'Un mensaje claro con asunto específico se responde mucho más rápido y sin idas y vueltas.'
            }
        },
        profundizacion: {
            teoriaParrafos: [
                'La comunicación mediada por tecnologías requiere cuidar la dimensión afectiva y la pragmática digital. Sin el lenguaje gestual presencial, la estructura visual de los mensajes, la cortesía (netiqueta) y la regularidad comunicativa son esenciales para generar pertenencia.'
            ],
            ejemplosDGES: [
                'Foro "Cafetería / Presentación" en la semana 1 de AAL para construir lazo social antes de las tareas académicas.',
                'Píldoras de audio o video de 90 segundos resumiendo la semana y anticipando el foco del siguiente módulo.',
                'Acuerdos de videoconferencia en SEMI+: cámara opcional, uso activo del chat y grabación accesible.'
            ],
            rolIA: 'La IA puede colaborar revisando claridad y tono en comunicados largos o adaptando avisos a lenguaje más accesible. No obstante, la contención afectiva y el diálogo genuino en el aula deben conservar siempre la voz auténtica de docentes y estudiantes.',
            documentos: [
                {
                    archivo: '/carpeta_comunicacion/comunicacion_vinculos_eva.pdf',
                    titulo: 'Comunicación Afectiva y Efectiva en Entornos Virtuales de Aprendizaje',
                    autor: 'EDyTIC - DGES (2024)'
                },
                {
                    archivo: '/carpeta_comunicacion/netiqueta_foros_aal.pdf',
                    titulo: 'Guía de Netiqueta y Moderación de Foros Educativos',
                    autor: 'Red de Tutores en Línea (2025)'
                }
            ]
        }
    },

    /* ========================================================================
       [EDITABLE] NODO 06: IA EN ENTORNOS VIRTUALES
       Estado actual: Borrador (listo para curaduría editorial)
    ========================================================================= */
    {
        id: 'ia_eva',
        numero: '06',
        estado: 'Borrador',
        titulo: 'IA en entornos virtuales',
        icono: 'fa-solid fa-brain',
        carpeta: '/carpeta_ia_eva/',
        carpetaDriveEtiqueta: 'Carpeta Drive · IA en entornos virtuales',
        conexiones: ['Evaluación', 'Diseño de entorno', 'Todos los nodos'],
        resumenDocente: 'Integrar la IA con sentido pedagógico, criterios éticos, alfabetización crítica y protección de datos.',
        resumenEstudiante: 'Usar la IA como aliada para estudiar, verificar fuentes y potenciar el pensamiento sin reemplazar la autoría.',
        limpia: {
            docente: {
                intro: 'La Inteligencia Artificial atraviesa los EVA: el reto es construir una integración crítica, transparente y con foco pedagógico.',
                puntos: [
                    'Definir acuerdos explícitos en cada consigna (qué usos de IA se habilitan, limitan o analizan).',
                    'Enseñar a verificar: las IA generativas pueden producir "alucinaciones" y reproducir sesgos.',
                    'Proteger los datos personales: no introducir nombres, notas ni producciones identificables en herramientas públicas.'
                ],
                tip: 'Solicitar una breve bitácora de uso de IA que explique qué se consultó y qué se corrigió.'
            },
            estudiante: {
                intro: 'Aprovechar bien la IA significa multiplicar la capacidad de aprender, nunca delegar el pensamiento propio.',
                puntos: [
                    'Solicitar a la IA explicaciones alternativas, ejemplos cotidianos o cuestionarios de práctica para estudiar.',
                    'Verificar siempre datos, fechas y citas contrastándolos con la bibliografía oficial del aula.',
                    'Transparentar el uso de IA como apoyo, de acuerdo con las pautas docentes.'
                ],
                tip: 'Solicitar preguntas para comprobar la comprensión de un tema en vez de delegar el trabajo.'
            }
        },
        profundizacion: {
            teoriaParrafos: [
                'La alfabetización crítica en IA en educación media contempla tres ejes: comprender cómo funcionan estos modelos (alcances, límites probabilísticos y sesgos), aplicarlos de forma ética y creativa, y reflexionar sobre su impacto social y ambiental (en sintonía con UNESCO y ANEP).'
            ],
            ejemplosDGES: [
                'Actividad "Cazadores de alucinaciones" en AAL: analizar una respuesta generada por IA y corregirla con la bibliografía oficial.',
                'Semáforo de IA en Semipresencial: Verde (uso libre declarado), Amarillo (uso acotado a lluvia de ideas o revisión), Rojo (sin IA).',
                'Asistentes RAG institucionales acotados a carpetas bibliográficas validadas en Google Drive.'
            ],
            rolIA: 'En este nodo la IA es objeto de reflexión y herramienta mediadora a la vez. El horizonte es desarrollar agencia crítica: saber cuándo apoyarse en la IA y cuándo el esfuerzo cognitivo directo es insustituible para aprender.',
            documentos: [
                {
                    archivo: '/carpeta_ia_eva/marco_etico_ia_anep.pdf',
                    titulo: 'Orientaciones para el Uso Ético y Pedagógico de la IA en Educación Media',
                    autor: 'ANEP - DGES / EDyTIC (2025)'
                },
                {
                    archivo: '/carpeta_ia_eva/alfabetizacion_ia_estudiantes.pdf',
                    titulo: 'Alfabetización Crítica en IA y Diseño de Prompts Educativos',
                    autor: 'Laboratorio de Innovación Educativa (2026)'
                }
            ]
        }
    }
];
