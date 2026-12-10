# Actualizar Olvega a v1.7.4
1. GitHub (MantOlvega / quant-maintenance-olvega) → Add file → Upload files → arrastrar index.html, firestore.rules y las carpetas js, css y docs → Commit changes. (js/config.js no va incluido: no se toca.)
2. Firebase (quant-maintenance-olvega) → Firestore Database → Reglas → borrar todo → pegar el contenido de firestore.rules → Publicar. OBLIGATORIO: corrige el error "Sin permiso para esta operación" al abrir un parte y habilita las listas aprendidas (rcaAprendido).
3. Esperar 1-2 min (GitHub Pages). Móvil: cerrar y abrir la app → Más → comprobar versión 1.7.4.
4. Prueba: técnico → Parte de turno → + Nuevo parte → Noche → Abrir parte (sin error). RCA → paro < 2 h → Comenzar formulario OT.
