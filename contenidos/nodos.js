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
     4. El índice de búsqueda local del asistente (cuando no está conectado a Drive).

   GUÍA RÁPIDA PARA ADMINISTRADORES:
     - Cada nodo tiene un bloque separado y numerado (NODO 01 al NODO 06).
     - NO cambiar los valores de "id" ('diseno', 'situaciones', 'rol_docente',
       'evaluacion', 'comunicacion', 'ia_eva') porque conectan el mapa SVG,
       las tarjetas y las carpetas de Google Drive.
     - Podés usar **negrita** y *cursiva* (por ejemplo, en referencias APA)
       dentro de textos, puntos y bibliografía.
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

        // Vista "Síntesis" (al abrir el nodo) - Versión básica
        limpia: {
            docente: {
                subtitulo: 'Un entorno claro ayuda a aprender',
                intro: 'Un entorno virtual bien diseñado permite que los estudiantes sepan dónde están, qué tienen que hacer y cómo avanzar. La organización y la claridad reducen la incertidumbre inicial, facilitan la participación y permiten dedicar más atención al aprendizaje.',
                tituloClaves: 'Claves para diseñar el entorno',
                puntos: [
                    '**Organizá el aula de manera consistente.** Estructurá los contenidos por semanas, unidades o módulos, utilizando nombres claros y manteniendo una organización similar a lo largo del curso.',
                    '**Incluí una hoja de ruta visible.** Presentá los temas, las actividades, los recursos necesarios, las fechas importantes y las entregas previstas. El estudiante debe poder reconocer rápidamente qué está trabajando y cuál es el siguiente paso.',
                    '**Ofrecé consejos para estudiar.** Incorporá orientaciones breves y concretas: cómo abordar una lectura, interpretar una consigna, organizar el tiempo, tomar apuntes o revisar una producción.',
                    '**Invitá a establecer metas.** Habilitá un espacio para que cada estudiante identifique qué quiere lograr, qué necesita hacer para conseguirlo y cómo puede reconocer sus avances.'
                ],
                tip: 'Al ingresar al aula, el estudiante debería poder responder tres preguntas: ¿qué tengo que aprender?, ¿qué tengo que hacer? y ¿cuál es mi próximo paso?'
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
            // Pestaña 1: Teoría
            teoriaParrafos: [
                'En los entornos virtuales, la diversidad de materiales, actividades y espacios de participación puede generar desorientación si no se presenta de manera articulada. Por eso, el diseño del aula debe ofrecer referencias que funcionen como hoja de ruta y permitan a los estudiantes organizar el estudio y construir un recorrido entre los componentes de la propuesta (Schwartzman et al., 2015).',
                'Esta orientación supone concebir el aula virtual como un espacio que acompaña la enseñanza y el aprendizaje, y no como un depósito de contenidos. Una propuesta en línea debe atender a la actividad de los estudiantes, la interacción y la ayuda pedagógica que sostiene la construcción del conocimiento (Rabajoli y García Cabeza, 2018). En el plano de las actividades, esto se traduce en instrucciones claras, materiales fácilmente localizables y tiempos suficientes para su realización (Vomero Lara, 2018).',
                'Una secuencia estructurada permite, además, reconocer qué contenidos son relevantes y cómo se vinculan entre sí, de modo que no se perciban como elementos aislados. La coherencia entre contenidos y experiencias de aprendizaje es especialmente importante para quienes se inician en un campo de conocimiento (Bates, 2022).',
                'El diseño del entorno implica también decisiones sobre el tiempo y el espacio pedagógico, dimensiones que el rediseño de las prácticas de enseñanza invita a revisar junto con el currículo (Lion y Maggio, 2019). Dosificar la visualización de materiales y actividades de acuerdo con el avance del curso es un criterio que favorece la focalización.',
                'En definitiva, el diseño del entorno es una decisión pedagógica: un aula clara, organizada y con referencias reconocibles favorece la orientación de los estudiantes y el desarrollo progresivo de su autonomía.'
            ],

            // Pestaña 2: Propuestas de diseño - Versión más completa
            propuestasCompletas: {
                titulo: 'Diseño de un entorno que acompaña el aprendizaje',
                subtitulo: 'Un entorno previsible para aprender con autonomía',
                introParrafos: [
                    'El diseño del entorno virtual constituye una dimensión fundamental de la propuesta pedagógica. No se trata solamente de organizar materiales y actividades, sino de construir un espacio que oriente, acompañe y facilite el recorrido de aprendizaje.',
                    'Un entorno previsible permite que los estudiantes anticipen qué se espera de ellos, reconozcan la secuencia de trabajo y encuentren los recursos que necesitan. Esta organización contribuye a disminuir la desorientación y favorece progresivamente la autonomía.'
                ],
                tituloClaves: 'Claves para diseñar el entorno',
                claves: [
                    {
                        titulo: 'Construí una estructura clara y consistente',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Organizá el aula por semanas, unidades o módulos, con títulos descriptivos y una disposición estable. Mantené criterios de organización similares en las distintas secciones para que los estudiantes puedan reconocer dónde encontrar los contenidos, las actividades, los recursos y los espacios de intercambio.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Aprovechá también la descripción de cada carpeta para incluir un breve mapa de ruta de su contenido. Anticipá qué encontrará el estudiante, qué actividades deberá realizar y qué recursos tendrá disponibles. Por ejemplo: «En esta carpeta encontrarás una introducción al tema, dos materiales de lectura, un video explicativo y una actividad de aplicación que deberás entregar al finalizar la semana».'
                            },
                            {
                                tipo: 'p',
                                texto: 'De esta manera, el estudiante puede anticipar el recorrido antes de ingresar a cada sección y orientarse con mayor facilidad dentro del aula.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Incluí también un espacio de bienvenida con la presentación del curso, los propósitos, la modalidad de trabajo, los canales de comunicación y las pautas generales de funcionamiento. Este espacio, junto con las descripciones de las carpetas, permitirá que el estudiante tenga desde el comienzo una visión general del entorno y pueda anticipar el recorrido de aprendizaje, reconocer cómo se organiza el aula y saber dónde encontrar la información y los recursos que necesita.'
                            }
                        ]
                    },
                    {
                        titulo: 'Incorporá una hoja de ruta que oriente el recorrido',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Presentá una síntesis visual de cada unidad o semana que permita anticipar el trabajo. La hoja de ruta puede incluir:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    '¿Qué vamos a aprender? Temas y propósitos de aprendizaje.',
                                    '¿Qué actividades vamos a realizar? Tareas individuales y en equipos.',
                                    '¿Con qué recursos contamos? Textos, videos, simuladores y otros materiales.',
                                    '¿Qué tenemos que entregar? Productos esperados y fechas importantes.',
                                    '¿Cómo se relaciona esta etapa con lo que ya trabajamos y con lo que viene?'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'La hoja de ruta debe facilitar una mirada global del proceso y ayudar a identificar los próximos pasos.'
                            }
                        ]
                    },
                    {
                        titulo: 'Ofrecé orientaciones y consejos para estudiar',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Aprender en entornos virtuales y bimodales requiere poner en juego estrategias para organizar el tiempo, comprender las consignas y abordar las tareas. Estas destrezas no deben darse por supuestas: necesitan ser enseñadas y acompañadas.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Incorporá recomendaciones breves y vinculadas con las actividades propuestas, por ejemplo:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    'Antes de comenzar, revisá la consigna e identificá qué tenés que hacer, para cuándo y con qué recursos.',
                                    'Organizá un horario de estudio y distribuí las tareas en momentos posibles.',
                                    'Realizá una primera lectura global y luego volvé sobre las ideas principales.',
                                    'Tomá notas, elaborá esquemas o registrá las preguntas que surjan.',
                                    'Si encontrás dificultades, revisá los materiales, consultá las orientaciones y solicitá ayuda.',
                                    'Al finalizar, revisá tu producción y comprobá si responde a lo solicitado.'
                                ]
                            }
                        ]
                    },
                    {
                        titulo: 'Habilitá un espacio para establecer metas y revisar avances',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Incluí un espacio personal en el que cada estudiante pueda formular metas de aprendizaje y planificar cómo alcanzarlas. Las metas deben ser concretas, posibles y vinculadas con el trabajo que está realizando.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Podés proponer preguntas orientadoras:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    '¿Qué quiero lograr en esta unidad?',
                                    '¿Qué destrezas necesito fortalecer?',
                                    '¿Qué acciones voy a realizar para alcanzar mi meta?',
                                    '¿Qué dificultades podrían presentarse y cómo podría resolverlas?',
                                    '¿Cómo voy a reconocer si estoy avanzando?'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'Al finalizar la unidad, invitá a recuperar esas metas y reflexionar sobre los logros, las dificultades y los aspectos que necesitan seguir trabajando.'
                            }
                        ]
                    }
                ],
                sugerenciaTitulo: 'Sugerencia práctica: regla de los tres clics',
                sugerenciaTexto: 'Cualquier estudiante debería poder llegar a la consigna semanal en un máximo de tres clics. La información importante debe estar visible, ser fácil de localizar y mantener una organización coherente durante todo el curso.'
            },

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
                    text: 'Integrar la IA al diseño del entorno desde los principios del Diseño Universal para el Aprendizaje (DUA) permite explorar alternativas para reducir barreras de acceso y participación. Las pautas de CAST (2024) proponen ofrecer múltiples medios de compromiso, representación, acción y expresión. Desde esta perspectiva, la IA puede utilizarse como una herramienta para diversificar la presentación de la información y facilitar distintas formas de acceso a los contenidos. Por ejemplo, permite elaborar borradores de textos alternativos, generar transcripciones, adaptar materiales a un lenguaje claro o producir representaciones visuales de los recorridos de aprendizaje. Es importante validar estos recursos antes de su publicación y considerar las características de sus destinatarios.'
                },
                {
                    title: 'Integrar la IA desde una perspectiva ética y crítica',
                    text: 'Incorporar herramientas de IA al entorno virtual implica considerar sus limitaciones, los posibles sesgos, la protección de datos personales y las desigualdades de acceso. Las orientaciones de la UNESCO (Miao y Holmes, 2023) y de la Comisión Europea (2026) sitúan la supervisión humana y el uso responsable entre los criterios que deben orientar su integración educativa. Revisar los materiales generados, transparentar el uso de estas tecnologías cuando corresponda y evitar introducir información personal del estudiantado en herramientas no autorizadas. Prever alternativas de participación para quienes no puedan acceder a ellas.'
                }
            ],

            // Pestaña 4: Referencias bibliográficas en formato APA (usar *cursiva*)
            referencias: [
                {
                    titulo: 'Bates, A. W. (2022). *Teaching in a digital age: Guidelines for designing teaching and learning* (3.ª ed.). Tony Bates Associates.',
                    url: 'https://pressbooks.pub/teachinginadigitalagev3m/'
                },
                {
                    titulo: 'CAST. (2024). *Universal Design for Learning Guidelines version 3.0*.',
                    url: 'https://udlguidelines.cast.org'
                },
                {
                    titulo: 'Comisión de Accesibilidad Educativa. (2024). *Diseño universal para el aprendizaje (DUA) en aulas AAL*.',
                    url: ''
                },
                {
                    titulo: 'Comisión Europea. (2026). *Directrices para educadores sobre el uso ético de la inteligencia artificial y los datos en la enseñanza y el aprendizaje* (ed. rev.). Oficina de Publicaciones de la Unión Europea.',
                    url: 'https://doi.org/10.2766/1500940'
                },
                {
                    titulo: 'Equipo EDyTIC - ANEP. (2025). *Guía de diseño tecnopedagógico de aulas virtuales en DGES*.',
                    url: ''
                },
                {
                    titulo: 'Lion, C., y Maggio, M. (2019). Desafíos para la enseñanza universitaria en los escenarios digitales contemporáneos: Aportes desde la investigación. *Cuadernos de Investigación Educativa*, *10*(1), 13-25.',
                    url: 'https://doi.org/10.18861/cied.2019.10.1.2878'
                },
                {
                    titulo: 'Mayer, R. E. (2021). *Multimedia learning* (3.ª ed.). Cambridge University Press.',
                    url: 'https://doi.org/10.1017/9781316941355'
                },
                {
                    titulo: 'Miao, F., y Holmes, W. (2023). *Guidance for generative AI in education and research*. UNESCO.',
                    url: 'https://doi.org/10.54675/EWZM9535'
                },
                {
                    titulo: 'Rabajoli, G., y García Cabeza, S. (Comps.). (2018). *Aula en línea: Rediseño de prácticas educativas para entornos virtuales*. FLACSO Uruguay.',
                    url: 'https://flacso.edu.uy/wp-content/uploads/2018/04/Aula-en-linea-2018.pdf'
                },
                {
                    titulo: 'Schwartzman, G., Odetti, V., y Langhi, M. de los M. (2015, noviembre). *El material didáctico como hoja de ruta: Experiencia en el diseño de portadas para un posgrado en línea* [Ponencia]. II Jornadas Nacionales y IV Jornadas sobre Experiencia e Investigación en Educación a Distancia y Tecnología Educativa, Universidad Nacional de Córdoba, Córdoba, Argentina.',
                    url: 'https://pent.flacso.org.ar/producciones/el-material-didactico-como-hoja-de-ruta-experiencia-en-el-diseno-de-portadas-para-un'
                },
                {
                    titulo: 'Vomero Lara, M. I. (2018). Trabajo colaborativo: Planificación de una salida de campo. En G. Rabajoli y S. García Cabeza (Comps.), *Aula en línea: Rediseño de prácticas educativas para entornos virtuales* (pp. 13-19). FLACSO Uruguay.',
                    url: 'https://flacso.edu.uy/wp-content/uploads/2018/04/Aula-en-linea-2018.pdf'
                },
                {
                    titulo: 'Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. *Theory Into Practice*, *41*(2), 64-70.',
                    url: 'https://doi.org/10.1207/s15430421tip4102_2'
                }
            ]
        }
    },

    /* ========================================================================
       [EDITABLE] NODO 02: SITUACIONES DE APRENDIZAJE
       Estado actual: Curaduría en revisión
    ========================================================================= */
    {
        id: 'situaciones',
        numero: '02',
        estado: 'Curaduría en revisión',
        titulo: 'Situaciones de aprendizaje',
        icono: 'fa-solid fa-puzzle-piece',
        carpeta: '/carpeta_situaciones/',
        carpetaDriveEtiqueta: 'Carpeta Drive · Situaciones de aprendizaje',
        conexiones: ['Diseño de entorno', 'Evaluación', 'IA'],
        resumenDocente: 'Propuestas flexibles que acompañan distintas formas de aprender, facilitan la comprensión y promueven la autorregulación.',
        resumenEstudiante: 'Claves para abordar consignas virtuales, proyectos colaborativos y actividades prácticas con mayor autonomía.',

        // Vista "Síntesis" - Versión básica
        limpia: {
            docente: {
                subtitulo: 'Propuestas flexibles que acompañan distintas formas de aprender',
                intro: 'En los entornos virtuales y bimodales, las situaciones de aprendizaje deben ofrecer oportunidades variadas para acceder a la información, comprender los contenidos, desarrollar actividades y construir conocimientos. Diseñar propuestas flexibles implica reconocer que no todos los estudiantes aprenden de la misma manera y ofrecer apoyos que favorezcan su participación y autonomía.',
                tituloClaves: 'Claves para diseñar las situaciones de aprendizaje',
                puntos: [
                    '**Ofrecé diferentes formas de acceder a la información.** Alterná textos, imágenes, esquemas, videos, audios, simulaciones y otros recursos. La lectura en pantalla puede demandar más tiempo y esfuerzo cognitivo, por lo que es conveniente ofrecer alternativas y combinar distintos lenguajes y formatos para facilitar la comprensión.',
                    '**Incorporá opciones y apoyos personalizados.** Diseñá alternativas para abordar un mismo contenido: explicaciones globales o analíticas, ejemplos, organizadores gráficos, actividades guiadas o propuestas de exploración. Podés utilizar IA para generar versiones alternativas de los materiales y ofrecer apoyos diferenciados, considerando las características cognitivas y las necesidades de los estudiantes.',
                    '**Facilitá la comprensión del lenguaje específico.** Incluí un glosario con los conceptos fundamentales de la unidad, sus definiciones y ejemplos. Podés incorporar imágenes, esquemas o enlaces a explicaciones complementarias.',
                    '**Ayudá a los estudiantes a conocerse como aprendices.** Proponé instancias para que reconozcan sus fortalezas, dificultades, conocimientos previos y estrategias habituales de aprendizaje. Es importante que conozcan distintas estrategias y comprendan cuándo y para qué pueden utilizarlas.',
                    {
                        texto: '**Incorporá apoyos para regular el aprendizaje.** Organizá el acompañamiento en tres momentos:',
                        subpuntos: [
                            '**Al comenzar la unidad:** un módulo de planificación para reconocer los conocimientos previos, establecer metas de aprendizaje, seleccionar estrategias y organizar el tiempo de estudio.',
                            '**Durante las actividades:** preguntas y orientaciones que ayuden a monitorear la comprensión, reconocer dificultades y modificar las estrategias cuando sea necesario.',
                            '**Al finalizar la unidad:** un módulo de reflexión para valorar los aprendizajes alcanzados, revisar las metas y analizar qué estrategias resultaron útiles y cuáles sería conveniente cambiar.'
                        ]
                    }
                ],
                tip: 'No esperes al final de la unidad para preguntarte si el estudiante está aprendiendo. Incorporá pequeñas pausas de reflexión durante las actividades para que pueda reconocer cómo va, qué dificultades encuentra y qué decisiones puede tomar para seguir avanzando.'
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

            // Pestaña 2: Propuestas de diseño - Versión más completa
            propuestasCompletas: {
                titulo: 'Situaciones de aprendizaje personalizadas y metacognitivas',
                subtitulo: 'Diseñar experiencias flexibles y promover la autorregulación del aprendizaje',
                introParrafos: [
                    'Diseñar situaciones de aprendizaje en entornos virtuales y bimodales implica considerar tanto la diversidad de los estudiantes como las demandas propias del aprendizaje mediado por tecnologías. No alcanza con trasladar actividades presenciales a una plataforma: es necesario ofrecer propuestas que faciliten el acceso a la información, promuevan la comprensión, estimulen el pensamiento y acompañen la regulación del propio aprendizaje.',
                    'La inteligencia artificial amplía las posibilidades de diseñar materiales y actividades con diferentes niveles de orientación, lenguajes, formatos y formas de presentación. Su potencial reside en facilitar propuestas flexibles que respondan a las características cognitivas de los estudiantes, sin convertir los estilos cognitivos en categorías rígidas ni limitar las oportunidades de aprender.'
                ],
                tituloClaves: 'Claves para diseñar las situaciones de aprendizaje',
                claves: [
                    {
                        titulo: 'Diversificá las formas de presentar la información',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'La lectura en pantalla puede demandar más tiempo y esfuerzo cognitivo, especialmente cuando los materiales son extensos o presentan una organización poco clara. Por eso, es conveniente evitar que el texto escrito sea la única vía de acceso al conocimiento.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Combiná diferentes lenguajes y medios:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    'Textos breves y organizados mediante títulos y subtítulos.',
                                    'Esquemas, infografías, mapas conceptuales y representaciones visuales.',
                                    'Videos explicativos y animaciones.',
                                    'Audios y explicaciones orales.',
                                    'Simuladores y recursos interactivos.',
                                    'Ejemplos, analogías y situaciones contextualizadas.'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'Ofrecé alternativas para acceder a los contenidos, procurando que los diferentes formatos mantengan los mismos propósitos y conceptos fundamentales de aprendizaje.'
                            }
                        ]
                    },
                    {
                        titulo: 'Ofrecé opciones y apoyos adaptados a las características cognitivas',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Diseñá diferentes recorridos para abordar un mismo contenido. Por ejemplo, podés ofrecer:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    'Una presentación global del tema, acompañada de ejemplos y relaciones entre conceptos.',
                                    'Una presentación analítica, con explicaciones secuenciadas y desarrollo detallado de cada componente.',
                                    'Actividades con orientaciones paso a paso y pistas para resolverlas.',
                                    'Propuestas más abiertas que permitan explorar, establecer relaciones y construir explicaciones propias.',
                                    'Organizadores gráficos, cuadros comparativos y preguntas orientadoras.'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'La IA puede colaborar en la elaboración de estas alternativas: reformular explicaciones, generar ejemplos, construir organizadores, proponer preguntas de diferente complejidad y transformar un material escrito en otros formatos.'
                            },
                            {
                                tipo: 'p',
                                texto: 'La adaptación debe considerar la información disponible sobre el perfil cognitivo, las necesidades y las preferencias del estudiante, así como sus respuestas y avances durante el proceso. Es importante permitir que pueda explorar otras formas de abordar los contenidos y no quedar limitado a una única modalidad.'
                            }
                        ]
                    },
                    {
                        titulo: 'Incorporá recursos que faciliten la comprensión del lenguaje disciplinar',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'En cada unidad, incluí un glosario con los conceptos fundamentales, sus definiciones y ejemplos de uso en contexto.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Podés enriquecerlo con:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    'Imágenes y representaciones visuales.',
                                    'Ejemplos vinculados con situaciones cotidianas.',
                                    'Relaciones entre conceptos.',
                                    'Audios con explicaciones breves.',
                                    'Enlaces a materiales complementarios.'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'La IA puede ayudar a generar definiciones alternativas, analogías y ejemplos, pero es necesario revisar la precisión conceptual y la pertinencia disciplinar de los materiales producidos.'
                            }
                        ]
                    },
                    {
                        titulo: 'Promové el conocimiento de uno mismo como aprendiz',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Para desarrollar la autonomía, los estudiantes necesitan reconocer cómo aprenden, qué saben, qué les resulta difícil y qué estrategias pueden utilizar para resolver las dificultades.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Incorporá actividades que permitan reflexionar sobre:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    'Los conocimientos previos y las ideas que tienen sobre el tema.',
                                    'Sus fortalezas y dificultades al aprender.',
                                    'Las estrategias que habitualmente utilizan.',
                                    'Las condiciones y los recursos que favorecen su aprendizaje.',
                                    'Las situaciones en las que necesitan orientación o ayuda.'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'No se trata solamente de conocer las estrategias disponibles, sino de desarrollar conocimiento condicional: comprender cuándo, por qué y para qué conviene utilizar cada una.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Por ejemplo, elaborar un mapa conceptual puede ser útil para relacionar conceptos; realizar un cuadro comparativo, para reconocer semejanzas y diferencias; y explicar con palabras propias, para comprobar si se comprendió una idea.'
                            }
                        ]
                    },
                    {
                        titulo: 'Incorporá un módulo de planificación al inicio de la unidad',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Antes de comenzar, habilitá un espacio para que cada estudiante anticipe su recorrido y tome decisiones sobre su aprendizaje. El módulo puede incluir tres componentes:'
                            },
                            {
                                tipo: 'subgrupo',
                                titulo: 'Conocimiento del punto de partida',
                                items: [
                                    '¿Qué sé sobre este tema?',
                                    '¿Qué aspectos me resultan conocidos?',
                                    '¿Qué me gustaría aprender?',
                                    '¿Qué dificultades imagino que puedo encontrar?'
                                ]
                            },
                            {
                                tipo: 'subgrupo',
                                titulo: 'Definición de metas',
                                items: [
                                    '¿Qué quiero lograr al finalizar esta unidad?',
                                    '¿Qué nivel de profundización me propongo alcanzar?',
                                    '¿Qué conocimientos o destrezas necesito desarrollar?'
                                ]
                            },
                            {
                                tipo: 'subgrupo',
                                titulo: 'Planificación del recorrido',
                                items: [
                                    '¿Cuánto tiempo voy a dedicar semanalmente al estudio?',
                                    '¿Cómo voy a distribuir las actividades?',
                                    '¿Qué estrategias voy a utilizar?',
                                    '¿Qué recursos y apoyos voy a necesitar?'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'Las metas deben ser realistas y ajustarse a los propósitos de aprendizaje, las posibilidades y la disponibilidad de tiempo de cada estudiante.'
                            }
                        ]
                    },
                    {
                        titulo: 'Acompañá el monitoreo y la depuración durante las actividades',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'La regulación del aprendizaje no debe quedar concentrada en el inicio y el cierre de la unidad. Durante el desarrollo de las actividades, incorporá preguntas, orientaciones y pequeñas instancias de autoevaluación que ayuden a los estudiantes a reconocer cómo están avanzando.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Podés utilizar preguntas como:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    '¿Estoy comprendiendo lo que estoy leyendo o realizando?',
                                    '¿Puedo explicar con mis palabras lo que aprendí?',
                                    '¿Qué parte de la actividad me está resultando más difícil?',
                                    '¿Me está dando resultado la estrategia que estoy utilizando?',
                                    '¿Necesito buscar otra explicación, consultar un recurso o pedir ayuda?',
                                    '¿Qué podría cambiar para continuar avanzando?'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'La depuración supone identificar aquello que no está funcionando y tomar decisiones para corregirlo. Es importante que los estudiantes comprendan que cambiar de estrategia no significa fracasar, sino ajustar el modo de aprender frente a una dificultad.'
                            }
                        ]
                    },
                    {
                        titulo: 'Incorporá un módulo de reflexión y evaluación al finalizar la unidad',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Al terminar, proponé una instancia de reflexión que permita recuperar las metas iniciales y analizar el recorrido realizado.'
                            },
                            {
                                tipo: 'p',
                                texto: 'Podés incluir preguntas como:'
                            },
                            {
                                tipo: 'lista',
                                items: [
                                    '¿Alcancé la meta que me había propuesto?',
                                    '¿Qué aprendí y qué necesito seguir trabajando?',
                                    '¿Qué actividades me ayudaron más a comprender?',
                                    '¿Qué estrategias utilicé y cuáles resultaron más efectivas?',
                                    '¿Tuve que modificar mi planificación o mis estrategias?',
                                    'El tiempo que dediqué al estudio, ¿fue suficiente?',
                                    '¿Qué haría diferente en una próxima unidad?'
                                ]
                            },
                            {
                                tipo: 'p',
                                texto: 'Esta instancia permite valorar tanto los resultados como el proceso seguido, y recuperar lo aprendido sobre uno mismo para futuras experiencias de aprendizaje.'
                            }
                        ]
                    },
                    {
                        titulo: 'Diseñá un ambiente educativo digital personalizado',
                        bloques: [
                            {
                                tipo: 'p',
                                texto: 'Articulá los diferentes componentes en un entorno que ofrezca recursos, actividades y apoyos ajustados a las características y necesidades de los estudiantes.'
                            },
                            {
                                tipo: 'p',
                                texto: 'La IA puede colaborar en la adaptación de explicaciones, ejemplos, actividades, formatos y orientaciones metacognitivas. También puede ayudar a generar preguntas para la planificación, el monitoreo y la reflexión.'
                            },
                            {
                                tipo: 'p',
                                texto: 'La personalización no consiste en crear recorridos completamente aislados, sino en ofrecer diferentes apoyos y alternativas para que todos puedan alcanzar los propósitos de aprendizaje. La intervención docente continúa siendo fundamental para seleccionar, revisar y validar los recursos, acompañar las decisiones de los estudiantes y valorar sus avances.'
                            }
                        ]
                    }
                ],
                sugerenciaTitulo: 'Sugerencia práctica',
                sugerenciaTexto: 'Articulá tres momentos de acompañamiento (planificación, monitoreo y reflexión) a lo largo de cada unidad. De esta manera, las situaciones de aprendizaje no solo permiten construir conocimientos disciplinares, sino que también enseñan a los estudiantes a reconocer cómo aprenden y a tomar decisiones para mejorar su aprendizaje.'
            },

            rolIA: 'La IA permite diseñar simulaciones de casos, generar variantes de práctica graduadas por nivel y ofrecer tutores socráticos que dan pistas sin resolver la tarea. El estudiante puede utilizarla para contrastar argumentos y autoevaluar su comprensión, transparentando siempre su uso.',
            documentos: [
                {
                    archivo: '/carpeta_situaciones/secuencias_activas_eva.pdf',
                    titulo: 'Diseño de situaciones de aprendizaje activas en entornos virtuales',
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
                'Desde el modelo de comunidad de indagación (Garrison, Anderson y Archer), la presencia docente articula la presencia cognitiva y la presencia social. En DGES, el docente en línea es curador de contenidos, diseñador de experiencias, moderador del diálogo y tutor que combate la soledad frente a la pantalla.'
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
                    titulo: 'Presencia docente y tutoría en modalidades virtuales y semipresenciales',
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
                'Rúbrica holística visible en CREA/Moodle al inicio de cada unidad en modalidad semipresencial.',
                'Entrega multimodal en AAL: texto escrito acompañado de un audio de 2 minutos explicando con palabras propias la conclusión.',
                'Portafolio de evidencias con instancia de defensa oral sincrónica al cierre del período.'
            ],
            rolIA: 'Ante la presencia cotidiana de IA generativa, la evaluación debe enfocarse en el proceso, la argumentación situada y la trazabilidad. Se promueve explicitar acuerdos de uso de IA (declaración transparente) y proponer actividades que evalúen críticamente respuestas producidas por IA.',
            documentos: [
                {
                    archivo: '/carpeta_evaluacion/evaluacion_autentica_ia.pdf',
                    titulo: 'Evaluación auténtica y formativa en tiempos de inteligencia artificial',
                    autor: 'EDyTIC - Mesa Pedagógica DGES (2025)'
                },
                {
                    archivo: '/carpeta_evaluacion/rubricas_retroalimentacion.pdf',
                    titulo: 'Diseño de rúbricas y retroalimentación efectiva en EVA',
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
                tip: 'Explicitar los tiempos habituales de respuesta (por ejemplo, 24 a 48 horas hábiles) para dar tranquilidad al grupo.'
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
                    titulo: 'Comunicación afectiva y efectiva en entornos virtuales de aprendizaje',
                    autor: 'EDyTIC - DGES (2024)'
                },
                {
                    archivo: '/carpeta_comunicacion/netiqueta_foros_aal.pdf',
                    titulo: 'Guía de netiqueta y moderación de foros educativos',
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
                intro: 'La inteligencia artificial atraviesa los EVA: el reto es construir una integración crítica, transparente y con foco pedagógico.',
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
                'Semáforo de IA en modalidad semipresencial: verde (uso libre declarado), amarillo (uso acotado a lluvia de ideas o revisión), rojo (sin IA).',
                'Asistentes RAG institucionales acotados a carpetas bibliográficas validadas en Google Drive.'
            ],
            rolIA: 'En este nodo la IA es objeto de reflexión y herramienta mediadora a la vez. El horizonte es desarrollar agencia crítica: saber cuándo apoyarse en la IA y cuándo el esfuerzo cognitivo directo es insustituible para aprender.',
            documentos: [
                {
                    archivo: '/carpeta_ia_eva/marco_etico_ia_anep.pdf',
                    titulo: 'Orientaciones para el uso ético y pedagógico de la IA en educación media',
                    autor: 'ANEP - DGES / EDyTIC (2025)'
                },
                {
                    archivo: '/carpeta_ia_eva/alfabetizacion_ia_estudiantes.pdf',
                    titulo: 'Alfabetización crítica en IA y diseño de prompts educativos',
                    autor: 'Laboratorio de Innovación Educativa (2026)'
                }
            ]
        }
    }
];
