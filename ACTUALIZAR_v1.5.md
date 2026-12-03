# Actualizar a la versión 1.5.0

**Contenido del paquete** `actualizacion_v1.5.zip`

| Carpeta | Archivos |
|---|---|
| raíz | `index.html`, `GUIA.md`, `ACTUALIZAR_v1.5.md` |
| `css/` | `app.css` |
| `js/` | `app.js`, `mas.js` (nuevo), `i18n.js` (nuevo), `i18n-en.js` (nuevo), `db.js`, `solicitudes.js`, `rca.js`, `pdf.js`, `pdf-rca.js`, `utils.js`, `data.js`, `rca-data.js`, `borrador.js`, `sol-data.js` |
| `docs/` (nueva) | `Manual_usuario.pdf`, `Manual_tecnico.pdf`, `Guia_rapida.pdf` |

**No incluido y no se toca:** `js/config.js` (claves de Firebase), `lib/`, `img/`, `manifest.json`, `firestore.rules` (sin cambios), Excel / `modApp.bas` (sin cambios).

## Pasos

1. Descomprimir `actualizacion_v1.5.zip` en el PC.
2. Abrir en una pestaña nueva `https://github.dev/MantOlvega/quant-maintenance-olvega` (no reutilizar una pestaña antigua).
3. Arrastrar desde el Explorador de Windows:
   - `index.html`, `GUIA.md`, `ACTUALIZAR_v1.5.md` → zona vacía del panel izquierdo (raíz). Aceptar **Reemplazar**.
   - `css/app.css` → encima de la carpeta `css`.
   - Todos los archivos de `js/` del zip → encima de la carpeta `js`. Aceptar **Reemplazar**.
   - La carpeta `docs` completa → zona vacía (raíz).
4. Comprobar en **Control de código fuente**: `mas.js`, `i18n.js`, `i18n-en.js` y los 3 PDF con **A**; el resto con **M**. `config.js` **no** debe aparecer.
5. Mensaje `v1.5.0` → **Confirmar y enviar cambios**.
6. Esperar 2–10 min (caché de GitHub Pages). En el móvil: cerrar la app del todo y abrirla. En PC: **Ctrl + F5**.
7. Comprobar **Más → Soporte → Versión 1.5.0**.
8. Con un supervisor: **Más → Soporte → Correo de soporte** → escribir la dirección de contacto → **Guardar**.

## Comprobaciones tras actualizar

- Barra inferior con solo **Inicio** y **Más**.
- Inicio → **Supervisor** abre la portada con 5 tarjetas.
- Más → Idioma → English: textos en inglés; generar un PDF de prueba. Volver a Español.
- Más → Apariencia → Oscuro / Claro.
- Material (técnico): botón **Ver** en una solicitud pendiente.

## Efectos a comunicar al equipo

- Al abrir la v1.5, quien lleve más de 30 días sin escribir la contraseña en ese móvil tendrá que escribirla de nuevo.
- La primera vez aparece **¿Primera vez en la app?** con el recorrido guiado.
- Usuarios y Mi cuenta están ahora en **Más**.
