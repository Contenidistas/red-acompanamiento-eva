# Guía de Edición para Administradores (sin conocimientos de programación)

Esta guía está pensada para el equipo editorial de **EDyTIC - DGES**. Toda la información visible del sitio fue separada en archivos simples dentro de la carpeta **`contenidos/`** para que puedas actualizar textos, nodos, referencias y enlaces sin tocar la programación interna.

---

## Mapa rápido: ¿qué archivo abrir según lo que quieras cambiar?

| Qué querés modificar | Archivo a abrir | Qué buscar dentro del archivo |
| --- | --- | --- |
| Título del sitio, subtítulos de portada, enlaces del footer o preguntas sugeridas del chat | `contenidos/configuracion.js` | `[EDITABLE 1]` al `[EDITABLE 4]` |
| Activar o cambiar la conexión del Asistente con Google Drive | `contenidos/configuracion.js` | `appsScriptUrl:` |
| Textos de cualquiera de los 6 nodos (síntesis Docente/Estudiante, teoría, propuestas, IA, bibliografía o estado *Borrador* / *Publicado*) | `contenidos/nodos.js` | `NODO 01` al `NODO 06` |
| Términos y definiciones del glosario | `contenidos/glosario.js` | Cada bloque `{ termino, categoria, definicion }` |
| Modalidades DGES (AAL, SEMI+, Plan 2009, Uruguay Educa) | `contenidos/contexto.js` | `modalidades:` |
| Explicación "Cómo funciona este sitio" (transparencia y privacidad) | `contenidos/funcionamiento.js` | `secciones:` |
| Guion de la presentación "INTRO (1 min)" | `contenidos/intro.js` | `capitulos:` |
| Logotipo institucional ANEP Educación Secundaria | `assets/img/logo-anep-secundaria.svg` y `logo-anep-secundaria-blanco.svg` | Reemplazar manteniendo los nombres (respetar Manual ANEP 2026) |
| Logotipo institucional EDyTIC | `assets/img/logo-edytic.jpg` | Reemplazar la imagen manteniendo el mismo nombre |
| Etiquetas cortas del menú superior o los nombres dentro del mapa SVG | `index.html` | Buscar `[EDITABLE]` con `Ctrl + F` |

---

## 5 reglas de oro para editar sin romper el sitio

1. **Modificá solo lo que está entre comillas simples (`'...'`).**
   - Correcto: `titulo: 'Diseño de entorno',`
   - Incorrecto: `titulo: Diseño de entorno,` *(faltan las comillas)*
2. **Si dentro del texto necesitás usar comillas, usá comillas dobles (`"..."`).**
   - Ejemplo: `'Actividad "Cazadores de alucinaciones" en AAL.'`
3. **No borres las comas (`,`) al final de cada línea ni las llaves (`{ }`) o corchetes (`[ ]`).**
4. **No cambies los identificadores `id` de los 6 nodos** (`'diseno'`, `'situaciones'`, `'rol_docente'`, `'evaluacion'`, `'comunicacion'`, `'ia_eva'`), porque conectan el mapa SVG con las carpetas de Google Drive.
5. **Probá el cambio antes de publicar:** hacé doble clic en `index.html` en tu computadora. Si la página carga normalmente y ves tu texto nuevo, está todo correcto.

---

## Cómo pasar un nodo de "Borrador" a versión curada (despliegue por capas)

Actualmente el **Nodo 01 (*Diseño de entorno*)** ya tiene la curaduría completa y sirve como plantilla exacta para los nodos 02 al 06. Para actualizar otro nodo en `contenidos/nodos.js`:

1. Cambiá `estado: 'Borrador'` por `estado: 'Curaduría en revisión'` (o `'Publicado'`).
2. Reemplazá los párrafos en `teoriaParrafos: [ ... ]` (cada párrafo va entre comillas simples, separado por coma).
3. *(Opcional)* Si querés desplegables en la pestaña **Puente con IA**, reemplazá `rolIA: '...'` por `iaSecciones: [ { title: 'Título 1', text: 'Contenido...' } ]` (copiando el formato del Nodo 01).
4. Para cargar bibliografía con enlaces reales, agregá `referencias: [ { titulo: 'Cita APA...', url: 'https://...' } ]` (si una referencia no tiene enlace, dejá `url: ''`).

---

## Cómo editar directamente desde GitHub (flujo colaborativo)

Cuando el proyecto esté subido a GitHub:
1. Abrí el archivo que quieras editar (por ejemplo `contenidos/nodos.js`).
2. Pulsá el ícono del **lápiz (Edit this file)**.
3. Hacé el cambio de texto respetando las reglas de oro.
4. Pulsá **Commit changes...**, escribí un mensaje breve (ej. *"Actualiza teoría del Nodo 02"*) y guardá.
5. En menos de 2 minutos el sitio publicado en GitHub Pages mostrará la actualización automáticamente.
