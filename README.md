# Quant Maintenance - Olvega

Aplicación web (PWA) de mantenimiento de la planta TGT Olvega:

- **5S**: checklist por zona con fotos → PDF → envío por WhatsApp / correo. Bloqueo de checklists nuevos si hay uno antiguo abierto.
- **Registro diario de mantenimiento**: formulario → PDF de 2 páginas con logos Quant / Tgt / Ólvega.
- **Supervisor**: planificación semanal (rotación), estadísticas de cumplimiento (PDF), plan de acciones (PDF), usuarios.

Instalación y uso: ver [GUIA.md](GUIA.md). Prueba sin Firebase: añadir `?demo=1` a la dirección.

Estructura: `index.html` · `css/` · `js/` (app.js vistas, data.js contenido de formularios, pdf.js PDFs, db.js Firebase) · `lib/` (Firebase 11, jsPDF 2.5, AutoTable 3.8) · `firestore.rules`.
