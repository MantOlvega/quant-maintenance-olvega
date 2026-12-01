# Actualizar a la versión 1.2 (módulo RCA)

1. Descomprimir `actualizacion_v1.2.zip`.
2. GitHub → repositorio → **Add file → Upload files** → arrastrar las carpetas `css`, `img`, `js`, `lib` y los archivos `index.html`, `manifest.json`, `firestore.rules`, `GUIA.md`, `README.md` → **Commit changes**. El zip no incluye `js/config.js`: no lo toque.
3. Firebase → **Firestore Database → Reglas** → borrar todo, pegar el contenido del nuevo `firestore.rules` → **Publicar**. (Añade la colección `rca`. Sin este paso el PDF se genera igualmente, pero el RCA no aparece en las estadísticas del supervisor.)
4. Esperar 2–10 minutos. En el móvil: cerrar la app completamente y volver a abrirla. En el PC: Ctrl+F5.
5. Comprobar: menú inferior con 5 botones (5S · Registro · RCA · Supervisor · Cuenta) y en Cuenta “v1.2.0”.
6. Supervisor → pestaña **RCA** → revisar umbrales (2 h / 8 h) y, si se desea, el coste de parada €/h → **Guardar parámetros**.

No hace falta reinstalar la app en los móviles: el icono abre siempre la versión publicada en GitHub.
