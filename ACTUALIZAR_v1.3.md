# Actualizar a la versión 1.3 (Solicitud de material · fase 1)

1. Descomprimir `actualizacion_v1.3.zip`.
2. GitHub → repositorio → **Add file → Upload files** → arrastrar las carpetas `css`, `img`, `js`, `lib` y los archivos `index.html`, `manifest.json`, `firestore.rules`, `GUIA.md`, `README.md` → **Commit changes**. No tocar `js/config.js` (no va en el zip).
3. Firebase → **Firestore Database → Reglas** → borrar todo → pegar el nuevo `firestore.rules` → **Publicar**. Sin este paso, al enviar una solicitud aparece "Sin permiso".
4. Esperar 2–10 min; cerrar y abrir la app en el móvil (en PC, Ctrl+F5). En **Cuenta** debe poner v1.3.0 y abajo 6 botones: 5S · Registro · RCA · Material · Supervisor · Cuenta.
5. Prueba real: un técnico (o usted desde la pestaña Material) envía una solicitud con "Aún no tengo OT" y una foto → Supervisor → Solicitudes → Revisar → poner OT y centro de coste → Validar → aparece en "Por importar".

No hace falta reinstalar la app en los móviles.
