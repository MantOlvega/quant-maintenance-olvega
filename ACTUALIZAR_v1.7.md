# Actualizar a la versión 1.7.0

**Paquete** `actualizacion_v1.7.zip`: `index.html`, `GUIA.md`, `ACTUALIZAR_v1.7.md`, `firestore.rules`, `css/app.css`, todos los archivos de `js/` **excepto `config.js`** (incluye el nuevo `partes.js`) y `docs/` (3 manuales).

## Pasos

1. **Reglas de Firestore (obligatorio en esta versión):** Firebase → Firestore Database → Reglas → borrar todo → pegar el contenido de `firestore.rules` del paquete → **Publicar**. Sin este paso los partes darán "Sin permiso". (Si ya pegó las reglas de la Excel 2027, estas las incluyen y añaden `partes`.)
2. Abrir en una pestaña nueva `https://github.dev/MantOlvega/quant-maintenance-olvega`.
3. Arrastrar y **Reemplazar**: `index.html`, `GUIA.md`, `ACTUALIZAR_v1.7.md`, `firestore.rules` → raíz · `css/app.css` → `css` · todos los `js/` del zip → `js` · los 3 PDF → `docs`.
4. Control de código fuente: `partes.js` y `ACTUALIZAR_v1.7.md` con **A**, el resto con **M**; `config.js` no debe aparecer. Mensaje `v1.7.0` → **Confirmar y enviar cambios**.
5. Esperar 2–10 min; cerrar y abrir la app (PC: Ctrl+F5). Más → Soporte → **1.7.0**.

## Configuración inicial

1. Supervisor → Más → **Usuarios**: escribir el **código de Máximo** de cada técnico (AESJALU, AESFRSO, AESRANI, AESDARA…).
2. En la Excel "Seguimiento Programacion OLVEGA": 2 · IMPORTAR MÁXIMO → **PUBLICAR EN APP**.
3. Supervisor → **Cierre de semana**: debe aparecer la semana actual.
4. Supervisor → **Partes de turno** → "+ Planificar parte" a un técnico → añadir trabajos.
5. El técnico: Inicio → **Parte de turno** → abrir, seguridad, horas y estado → **PDF para imprimir y firmar** → **Entregar parte**.
