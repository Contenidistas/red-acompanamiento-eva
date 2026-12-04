# Guía de conexión del Asistente con Google Drive + Gemini (Apps Script)

Esta guía conecta el chatbot de la **Red de Acompañamiento EVA** directamente con la carpeta de consumo del equipo:

- **Carpeta raíz ya preconfigurada en `Code.gs`:**  
  `https://drive.google.com/drive/folders/1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV`  
  *(ID: `1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV`)*

---

## Cómo funciona la detección automática de documentos

```text
Navegador (GitHub Pages / web estática)
        │  POST pregunta + nodo seleccionado + perfil
        ▼
Google Apps Script (Web App gratuita)
        ├── Explora recursivamente la carpeta 1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV
        │   • Asocia automáticamente subcarpetas a los 6 nodos por su nombre
        │   • Indexa también archivos sueltos en la raíz ("Biblioteca General")
        │   • Soporta Google Docs, PDF, Word (.docx), Slides y TXT/Markdown
        └── Consulta Gemini API usando una clave guardada de forma segura
            en Propiedades del Script (nunca expuesta en GitHub)
```

> **Dato útil:** si todavía no cargás una API Key de Gemini, el conector igual funciona como **buscador real sobre Google Drive** devolviendo pasajes y enlaces a los archivos.

---

## Paso 1: Crear el proyecto en Google Apps Script

1. Ingresá a [https://script.google.com](https://script.google.com) con una cuenta de Google que tenga acceso de lectura a la carpeta `1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV`.
2. Pulsá **Nuevo proyecto** y nombralo `Asistente_EVA_EDyTIC`.
3. Borrá el contenido inicial de `Código.gs` y pegá todo el contenido del archivo **`integracion-drive/Code.gs`**.
4. **No necesitás buscar IDs de carpetas:** el ID `1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV` ya está cargado en `CARPETA_RAIZ_ID`.
   - *(Opcional)* Si más adelante querés forzar un ID exacto para algún nodo puntual, podés pegarlo en el campo `folderId` de ese nodo dentro de `CARPETAS_DRIVE`.
5. Guardá (`Ctrl + S`).

---

## Paso 2: Activar el servicio avanzado de Drive (para leer PDFs y Word)

1. En el menú izquierdo de Apps Script, junto a **Servicios**, pulsá el botón **`+`**.
2. Buscá **Google Drive API**, seleccionalo y pulsá **Agregar**.
3. Listo: el script ya puede leer texto de PDFs y archivos `.docx` además de Google Docs y Slides.

---

## Paso 3: Cargar la API Key de Gemini de forma segura

1. Obtené una clave en [Google AI Studio](https://aistudio.google.com/apikey).
2. En el editor de Apps Script, abrí **Configuración del proyecto** (ícono de engranaje a la izquierda).
3. En **Propiedades de la secuencia de comandos**, pulsá **Agregar propiedad de la secuencia de comandos**:
   - **Propiedad:** `GEMINI_API_KEY`
   - **Valor:** *(pegá tu clave de Gemini)*
4. Pulsá **Guardar propiedades de la secuencia de comandos**.

---

## Paso 4: Verificar la carpeta y construir el índice inicial

1. En la barra superior del editor de Apps Script, elegí la función **`inspeccionarCarpetaRaiz`** y pulsá **Ejecutar**.
   - La primera vez Google te pedirá autorizar permisos: aceptalos.
   - En el registro verás todas las subcarpetas detectadas y a qué nodo quedó asociada cada una.
2. Luego elegí la función **`reconstruirIndiceDrive`** y pulsá **Ejecutar**.
   - En el registro verás el total de documentos y fragmentos indexados.
3. *(Opcional, recomendado)* Para que los archivos nuevos que suba el equipo a Drive se incorporen solos cada día:
   - Abrí **Activadores** (ícono de reloj a la izquierda) → **Agregar activador**:
     - Función: `reconstruirIndiceDrive`
     - Fuente del evento: **Según el tiempo**
     - Tipo: **Temporizador por día** (ej. 03:00 a 04:00).

---

## Paso 5: Publicar como Aplicación Web y conectar el sitio

1. Arriba a la derecha en Apps Script, pulsá **Implementar** → **Nueva implementación**.
2. Elegí tipo **Aplicación web**:
   - **Descripción:** `Asistente EVA v1`
   - **Ejecutar como:** `Yo`
   - **Quién tiene acceso:** `Cualquier persona`
3. Pulsá **Implementar** y copiá la URL terminada en `/exec`.
4. Abrí **`contenidos/configuracion.js`** y pegá esa URL en:

```js
appsScriptUrl: 'https://script.google.com/macros/s/TU_URL_AQUI/exec',
```

5. Guardá y subí el cambio con Git. Al recargar la web, el asistente cambiará automáticamente de **`LOCAL`** a **`DRIVE + IA`**.

---

## Permisos recomendados de la carpeta en Google Drive

Para que docentes y estudiantes puedan abrir los enlaces directos a los documentos que cita el chatbot, asegurate de que la carpeta `1WRSeIeldyi3JbYBQX5CQFmka9TbT83JV` esté compartida con permiso de **Lector** para **"Cualquier persona con el enlace"** (o para el dominio institucional si el acceso será interno).
