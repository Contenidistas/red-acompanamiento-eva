# Red de Acompañamiento EVA | EDyTIC - DGES (ANEP)

Prototipo web colaborativo diseñado para desplegarse **por capas** con Git (por ejemplo, GitHub Pages) y con un **asistente de consulta preparado para leer carpetas de Google Drive** con apoyo de IA generativa (Gemini).

---

## Arquitectura por capas

```text
Guia/
├── index.html                        # Estructura principal (comentada con marcas [EDITABLE])
├── README.md                         # Documentación técnica y flujo de despliegue Git
├── GUIA_EDICION.md                   # Manual para administradores sin conocimientos técnicos
├── .gitignore                        # Exclusiones estándar para Git
│
├── assets/
│   └── img/
│       └── logo-edytic.jpg           # Logotipo oficial EDyTIC (extraído del Base64 original)
│
├── css/
│   └── estilos.css                   # Estilos globales, accesibilidad y responsive consolidados
│
├── contenidos/                       # CAPA EDITORIAL (editada por el equipo EDyTIC)
│   ├── configuracion.js              # Textos de portada/footer, preguntas sugeridas y URL de Drive
│   ├── nodos.js                      # Los 6 nodos temáticos (síntesis, profundización y referencias)
│   ├── glosario.js                   # Red de Términos y Conceptos
│   ├── contexto.js                   # Modalidades a distancia DGES
│   └── intro.js                      # Guion de los 4 capítulos de presentación (1 min)
│
├── js/                               # CAPA DE APLICACIÓN (lógica desacoplada)
│   ├── accesibilidad.js              # Perfiles A11y, escala A-/A/A+/A++, voz es-UY, focus trap
│   ├── fondo-red.js                  # Canvas animado de red institucional
│   ├── asistente-drive.js            # Chatbot con modo Google Drive + IA y respaldo local automático
│   ├── interfaz.js                   # Renderizado de perfiles, mapa SVG, tarjetas y modales
│   └── main.js                       # Inicialización ordenada de capas
│
└── integracion-drive/                # CAPA DE INTEGRACIÓN EXTERNA (Google Drive + Gemini)
    ├── Code.gs                       # Código listo para Google Apps Script
    └── INSTALACION_DRIVE.md          # Guía paso a paso para conectar Drive y API Key segura
```

---

## Plan sugerido de despliegue en capas

1. **Capa 1 — Base editorial y despliegue en Git (lista):**
   - Sitio estático sin dependencias de compilación: funciona abriendo `index.html` directamente o publicado en GitHub Pages.
   - Nodo 01 (*Diseño de entorno*) con curaduría consolidada; Nodos 02–06 editables en `contenidos/nodos.js`.
   - Asistente operativo en modo **LOCAL** sobre los textos editoriales reales.
2. **Capa 2 — Conexión del Asistente con Google Drive + Gemini (lista para activar):**
   - Desplegar `integracion-drive/Code.gs` en Google Apps Script siguiendo [integracion-drive/INSTALACION_DRIVE.md](integracion-drive/INSTALACION_DRIVE.md).
   - Pegar la URL `/exec` en `contenidos/configuracion.js` (`asistente.appsScriptUrl`).
   - El asistente cambia automáticamente a modo **DRIVE + IA** con citas clicables a los documentos reales de Drive, listado en vivo dentro de *Bibliografía* y respaldo local automático si falla la conexión.
3. **Capa 3 — Curaduría progresiva y analítica institucional (próximas iteraciones):**
   - Completar la curaduría editorial de los Nodos 02 al 06 en `contenidos/nodos.js`.
   - Opcionalmente conectar el formulario de valoración y las métricas a una planilla de Google Sheets mediante el mismo Apps Script.

---

## Vista previa local y despliegue con Git

### Vista previa local
No requiere Node.js ni compilación: basta con abrir `index.html` con doble clic en cualquier navegador moderno.

### Primer despliegue en Git / GitHub Pages
```bash
git init
git add .
git commit -m "Capa 1: estructura modular, contenidos editables y conector Google Drive"
git branch -M main
git remote add origin <URL_DEL_REPOSITORIO>
git push -u origin main
```
Luego, en el repositorio de GitHub: **Settings → Pages → Branch: `main` / `/ (root)` → Save**.
