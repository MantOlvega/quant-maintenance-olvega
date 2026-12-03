# Quant Maintenance - Olvega · Guía de instalación paso a paso

Tiempo estimado: 45–60 min. Necesario: un PC con Chrome o Edge, la cuenta de GitHub **MantOlvega** y una cuenta de Google (para Firebase).

Cómo está montada la app:

| Parte | Dónde vive | Qué guarda |
|---|---|---|
| La aplicación (pantallas, PDF) | GitHub Pages (gratis) | Nada; solo los archivos de la app |
| Usuarios y contraseñas | Firebase Authentication (gratis) | Usuario + contraseña cifrada |
| Planificación y estado de los 5S, plan de acciones | Firebase Firestore (gratis) | Semana, zona, técnico, realizado sí/no, puntuación, nº de NOK |
| Respuestas, fotos y registro diario | **No se guardan** | Solo existen en el PDF que se envía |

---

## PASO 1 · Crear el repositorio en GitHub

1. Entre en https://github.com con la cuenta **MantOlvega** (la pantalla de su captura).
2. Arriba a la derecha pulse el botón **`+`** → **New repository**.
3. Rellene:
   - **Repository name:** `quant-maintenance-olvega`
     (si prefiere `5S`, la dirección final será `https://mantolvega.github.io/5S/`).
   - **Description:** `Quant Maintenance - Olvega`
   - Marque **Public** (GitHub Pages gratuito exige repositorio público; el código no contiene datos ni contraseñas, la seguridad la dan las reglas de Firebase).
   - Marque **Add a README file**.
4. Pulse **Create repository**.

## PASO 2 · Subir los archivos de la app

1. Descomprima en el PC el archivo `quant-maintenance-olvega.zip`.
2. En la página del repositorio pulse **Add file** → **Upload files**.
3. Abra la carpeta descomprimida, seleccione **todo su contenido** (carpetas `css`, `img`, `js`, `lib` y los archivos `index.html`, `manifest.json`, `firestore.rules`, `GUIA.md`, `.nojekyll`) y arrástrelo a la zona de subida.
   - Si `.nojekyll` no aparece (archivo oculto), no pasa nada.
   - Compruebe en la lista que se ven las rutas `js/app.js`, `lib/firebase.js`, etc. Si las carpetas no se subieron, use Chrome/Edge (Firefox no sube carpetas arrastradas).
4. Abajo, en **Commit changes**, escriba `Versión 1.0` y pulse **Commit changes**.

## PASO 3 · Activar GitHub Pages

1. En el repositorio: **Settings** (pestaña superior) → menú izquierdo **Pages**.
2. En **Build and deployment** → **Source**: `Deploy from a branch`.
3. **Branch**: `main` y carpeta `/ (root)` → **Save**.
4. Espere 1–3 minutos y recargue la página: aparecerá **Your site is live at**
   `https://mantolvega.github.io/quant-maintenance-olvega/`
5. Abra esa dirección: debe salir la pantalla de Quant con el aviso “La aplicación aún no está conectada a Firebase”. El botón **Probar en modo demostración** ya funciona (usuarios `supervisor` / `jlumbreras`, contraseña `demo`; nada se guarda).

## PASO 4 · Crear el proyecto Firebase

1. Entre en https://console.firebase.google.com con una cuenta de Google de la empresa (recomendado: una cuenta genérica de mantenimiento, no personal).
2. **Crear un proyecto** → nombre `quant-maintenance-olvega` → puede desactivar Google Analytics → **Crear proyecto**.
3. En la página del proyecto pulse el icono **`</>`** (Web) para registrar una app:
   - Apodo: `Quant Maintenance - Olvega`
   - **No** marque Firebase Hosting.
   - Pulse **Registrar app**.
4. Aparece un bloque `const firebaseConfig = { apiKey: "...", authDomain: "...", ... }`. **Déjelo abierto o cópielo a un bloc de notas**: se usa en el paso 7.

## PASO 5 · Activar el inicio de sesión (Authentication)

1. Menú izquierdo **Compilación / Build** → **Authentication** → **Comenzar**.
2. Pestaña **Sign-in method** → **Correo electrónico/contraseña** → activar el primer interruptor → **Guardar**.
3. Pestaña **Configuración / Settings** → **Dominios autorizados** → **Agregar dominio** → `mantolvega.github.io` → **Agregar**.

## PASO 6 · Crear la base de datos (Firestore) y sus reglas

1. Menú izquierdo **Firestore Database** → **Crear base de datos**.
2. Ubicación: `eur3 (europe-west)` (no se puede cambiar después) → **Siguiente**.
3. Elija **Iniciar en modo de producción** → **Crear**.
4. Pestaña **Reglas**: borre todo el texto, abra el archivo `firestore.rules` del repositorio (o del zip), copie **todo** su contenido, péguelo y pulse **Publicar**.

## PASO 7 · Conectar la app con Firebase

1. En GitHub, dentro del repositorio, abra `js` → `config.js` → icono del lápiz (**Edit this file**).
2. Sustituya cada `"PEGAR_AQUI"` por el valor correspondiente del paso 4. Ejemplo:
   ```js
   export const FIREBASE_CONFIG = {
     apiKey: "AIzaSy...",
     authDomain: "quant-maintenance-olvega.firebaseapp.com",
     projectId: "quant-maintenance-olvega",
     storageBucket: "quant-maintenance-olvega.firebasestorage.app",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abc123..."
   };
   ```
   Mantenga comillas y comas. No cambie `DOMINIO_USUARIOS`.
3. **Commit changes** → **Commit changes**.
4. Espere 1–2 minutos y abra de nuevo la dirección de la app (si sigue el aviso, recargue con Ctrl+F5).

## PASO 8 · Crear el primer supervisor

1. En la pantalla de entrada aparece **Configuración inicial** → **Crear primer supervisor**.
2. Rellene nombre (`Rodrigo Souza`), usuario (`rsouza`) y contraseña (mín. 6 caracteres) → **Crear y entrar**.
3. Esta opción desaparece después: solo se puede usar una vez. El resto de usuarios se crean desde la propia app.

## PASO 9 · Registrar los técnicos y supervisores existentes

Con la sesión del supervisor: menú inferior **Más** → **Usuarios** → **Añadir técnico o supervisor**. Para cada persona:

| Campo | Qué poner |
|---|---|
| Nombre y apellidos | Tal como debe salir en el PDF |
| Usuario | Minúsculas, sin espacios ni tildes (3–30 caracteres: letras, números, punto, guion) |
| Contraseña inicial | Mín. 6 caracteres; la persona la cambia luego en **Más → Mi cuenta** |
| Rol | Técnico o Supervisor |
| Teléfono / correo | Opcional (informativo) |

Personal que figura en las Excel de calendario (propuesta de usuario; revise nombres antes de crearlos):

| Nombre en la Excel | Usuario propuesto | Rol |
|---|---|---|
| Javier Lumbreras | `jlumbreras` | Técnico |
| Francisco Soriano | `fsoriano` | Técnico |
| Rafel Nieto (¿Rafael?) | `rnieto` | Técnico |
| David Ranea | `dranea` | Técnico |
| Alberto Puyuelo | `apuyuelo` | Técnico |
| Rodrigo Souza | `rsouza` | Supervisor (creado en el paso 8) |

Entregue a cada uno: dirección de la app + usuario + contraseña inicial.

En la misma pestaña, apartado **Destino de los envíos**, ponga el correo y el WhatsApp del supervisor (WhatsApp con prefijo, solo números, ej. `34600111222`) → **Guardar**.

**Bajas:** botón **Desactivar** (no se borra el histórico; el usuario ya no puede entrar).

**Contraseña olvidada:** Firebase no permite que la app cambie la contraseña de otra persona. Procedimiento:
1. Firebase → Authentication → Usuarios → buscar `usuario@olvega-quant.app` → menú ⋮ → **Eliminar cuenta**.
2. En la app → Más → Usuarios → crear de nuevo con **el mismo usuario** y una contraseña nueva. La planificación y el histórico se conservan (van ligados al nombre de usuario); el perfil antiguo queda desactivado automáticamente.

## PASO 10 · Planificar los 5S

Menú **Supervisor** → **Planificación**:
- **Semana a semana:** flechas ◀ ▶, y en cada zona elegir el técnico. Se guarda al momento.
- **Copiar rotación de la semana anterior:** asigna la semana mostrada rotando un puesto (mismo patrón que `CALENDARIO 5s`: el técnico de Zona 3 pasa a Zonas 1+2, el de Zonas 4+6 pasa a Zona 3, etc.).
- **Generar rotación automática:** elegir quién hace cada grupo de zonas (1+2, 3, 4+6, 5) en la semana inicial y el nº de semanas.
- **Vista anual:** tabla de todas las semanas con las iniciales del técnico y el color del estado.
- **Cerrar sin realizar:** en semanas pasadas abiertas. Puntúa 0 y libera al técnico (mientras exista un 5S antiguo abierto, la app no le deja hacer uno más nuevo).
- **Reabrir:** devuelve un 5S realizado o cerrado a pendiente.
- **Puntuación:** automática (2 = todo OK o NOK con ST cerrada; 1 = algún NOK con ST abierta; 0 = no realizado). El supervisor puede cambiarla en el desplegable.

## PASO 11 · Instalar la app en los móviles

- **Android (Chrome):** abrir la dirección → menú ⋮ → **Añadir a pantalla de inicio** / **Instalar aplicación**.
- **iPhone (Safari):** abrir la dirección → botón **Compartir** → **Añadir a pantalla de inicio**.

## RCA · Análisis de causa raíz (desde v1.2)

Menú inferior **RCA**. El técnico indica inicio y fin del paro y la app propone el nivel según los umbrales de la planta:

| Tiempo de paro | Nivel | Formulario |
|---|---|---|
| < umbral RCA (2 h por defecto) | 1 · Orden de trabajo | No obligatorio. Se puede hacer un RCA voluntario. |
| ≥ umbral RCA y < umbral RCA+ | 2 · RCA | 5 pasos: datos, problema (un objeto + un defecto), 5 porqués, acciones, conclusión. |
| ≥ umbral RCA+ (8 h por defecto) | 3 · RCA+ | 8 pasos en 4 fases: Planificar (proyecto, función, evidencias 5P), Hacer (Ishikawa 6M, 5 porqués y verificación, causas raíz y acciones), Revisar (+1/+2/+4/+8/+26 semanas), Actuar (estandarización). |

Ayudas dentro del formulario: textos de la formación PPI, las 48 preguntas de orientación (Quién/Qué/Dónde/Cuándo/Por qué/Cómo) seleccionadas por fase, sugerencias según el modo de falla, avisos (respuestas “no sé”, culpar a personas, menos de 3 porqués, solo raíz física, causas raíz sin acción) y una conclusión redactada automáticamente con indicador de calidad.

**Exportar PDF y enviar** genera el PDF con las fotos de cada apartado. **Finalizar** borra el contenido del móvil. En Firebase solo queda un registro mínimo (fecha, nivel, horas, área, equipo, componente, modo de falla, técnico) para la pestaña **Supervisor → RCA**, donde se ajustan los umbrales, el coste de parada (€/h) y se ve el Pareto de horas por equipo.

## Solicitud de material (desde v1.3)

**Técnico** (menú inferior **Material**): tipo de solicitud (OT/ID, SERVICIO, CONSUMIBLE, REPUESTO, PREVENTIVO), OT o casilla "Aún no tengo OT", prioridad, equipo, centro de coste (opcional) y uno o varios materiales con descripción, referencia (o SIN REFERENCIA), proveedor (o NO CONOCIDO), cantidad, unidad, cantidad adicional para almacén (solo OT/ID) y hasta 3 fotos por material. Al enviar puede avisar al supervisor por WhatsApp. En "Mis solicitudes" ve el estado y el nº SOL cuando ya está en la Excel.

**Supervisor** (Supervisor → **Solicitudes**): **Solicitudes de los técnicos**: filtros arriba (Por validar, Por importar, En la Excel, Entregadas, Rechazadas, Anuladas, Todas) y buscador sobre todo el histórico. Desde **Por importar** se corrige o se devuelve a pendiente una validada que la Excel no puede importar. Para **Validar** se exigen las mismas reglas que la macro GuardarSolicitud de la Excel: OT real ES + 7 dígitos (o tipo REPUESTO/CONSUMIBLE/PREVENTIVO con su código fijo), centro de coste de la lista, equipo, descripción ≥ 5 caracteres, referencia, proveedor, cantidad > 0 y unidad de la lista. **Rechazar** pide un motivo que ve el técnico.

**Excel** (módulo modApp.bas, sesión COMPRAS o MASTER, usuario de la app con rol supervisor):
- **IMPORTAR DESDE APP**: registra las validadas en tSolicitudes (una fila por material; con "cantidad para almacén" crea la 2ª línea ESRRRRRRR igual que el formulario), da de alta al técnico en SOLICITANTES si no existe, marca en la app el nº SOL. ORIGEN DE REGISTRO = "App | técnico | código | #id". Si se repite, no duplica.
- **PUBLICAR LISTAS EN APP**: envía las listas de SETUP y los 150 equipos / 100 proveedores más usados.
- **SINCRONIZAR ESTADOS APP**: envía STATUS, plazo y fecha de entrega; el técnico lo ve en "Mis solicitudes". Las solicitudes ENTREGADAS o ANULADAS dejan de sincronizarse.

Las fotos se guardan reducidas en Firestore (plan gratuito). En "Importadas" hay un botón para borrar las fotos de más de 90 días.

## Uso diario (técnicos)

- **5S:** al entrar ven sus checklists pendientes. Solo se habilita el más antiguo. OK/NOK en cada punto, acción correctora obligatoria si NOK, casilla ST si ya está subsanado, 📷 para fotos (van al anexo del PDF). **Guardar y generar PDF** → marca el 5S como realizado en el calendario → **Enviar PDF** abre el menú del móvil para elegir WhatsApp o correo → **Finalizar** borra los datos del formulario.
- **Registro diario:** marcar Conforme / No conforme en cada punto (botón “Marcar todo conforme” por sala), valores medidos, observaciones (obligatorias si No conforme). La casilla **Día de producción** activa Fabricación, Saladero, Envasadora y Encajado (si no, salen como N/A). **Concluir** → PDF de 2 páginas → enviar → **Finalizar** borra el formulario.

## Problemas frecuentes

| Síntoma | Causa / solución |
|---|---|
| El supervisor no ve dónde crear usuarios | Menú inferior **Más** → tarjeta **Usuarios**. Arriba a la derecha debe poner “Supervisor”; si pone “Técnico”, en Firebase → Firestore → colección `users` → documento de esa persona, el campo `rol` debe ser `supervisor`. |
| Cambios subidos a GitHub que no aparecen | Esperar 2–10 min (caché de GitHub Pages) y cerrar/abrir la app o recargar con Ctrl+F5. |
| Se pierde lo rellenado al cambiar de pestaña | Desde la v1.1 no se pierde: los formularios se conservan hasta Finalizar o Cancelar. |

## Actualizar la app más adelante

**Importante:** al subir una versión nueva, **no sustituir `js/config.js`** (contiene los datos de su Firebase).

Editar o subir los archivos en GitHub (Add file → Upload files, misma ruta) y hacer Commit. Los móviles reciben la versión nueva en 1–2 minutos (si no, cerrar y abrir la app). Para nuevas funciones (“a posteriori”), se añaden nuevas pestañas en `js/app.js` sin tocar Firebase.

## Límites conocidos

| Tema | Detalle |
|---|---|
| Enviar el PDF “adjunto” | Funciona con el botón **Enviar PDF** en Android (Chrome) e iPhone (Safari iOS 15+). En PC o navegadores sin esa función: **Descargar PDF** y adjuntarlo a mano; los botones “WhatsApp/Correo al supervisor” solo envían el texto. |
| Datos del formulario | Mientras se rellena, se guarda un borrador solo en el móvil (no en Firebase). Si el sistema cierra o recarga la app, al volver a entrar se recupera. El borrador se borra al pulsar Finalizar, Cancelar, Borrar formulario o Cerrar sesión, y como máximo a las 12 h. |
| Sin conexión | Hace falta internet para entrar y para marcar el 5S como realizado. El PDF se genera en el móvil. |
| Coste | Plan gratuito Spark de Firebase: 50.000 lecturas/día y 20.000 escrituras/día; el uso previsto es muy inferior. |


## Versión 1.5 (diciembre 2026)

- Barra inferior: **Inicio** y **Más**. Inicio → Supervisor abre la portada del supervisor.
- **Más**: Ayuda (temas + recorrido guiado), Apariencia (claro por defecto / oscuro / automático), Mi cuenta, Usuarios (supervisor), Sincronización, Idioma (Español / English, también en PDF), Soporte.
- **Correo de soporte**: lo configura un supervisor en Más → Soporte (se guarda en `config/envio.soporteCorreo`).
- La contraseña se pide de nuevo **cada 30 días** en cada dispositivo (`DIAS_CLAVE` en `js/app.js`).
- Solicitudes: técnico y supervisor ven solo las pendientes (rechazadas 7 días); el técnico puede abrirlas en solo lectura.
- Manuales en PDF dentro de la app: carpeta `docs/`.
- Traducciones: `js/i18n-en.js` (clave = texto exacto en castellano).

## Versión 1.6 (diciembre 2026)

- Supervisor: la tarjeta pasa a llamarse **Solicitudes de los técnicos**; filtros por estado arriba y buscador; se ve todo el histórico (no se borra nada).
- Técnico: **Mis solicitudes** con todos los estados; rechazadas y anuladas visibles 15 días, entregadas 7 días (`DIAS_VISIBLE` en `js/solicitudes.js`). **🔎 Historial / buscar** con todas; **🔁 Re-solicitar** crea una nueva pendiente con los mismos datos y fotos (campo `reSolicitudDe`).
- Los imports entre archivos de la app llevan `?v=1.6.0` para que una actualización renueve todos los archivos a la vez.

## Versión 1.7 (diciembre 2026)

- **Parte de turno** (sustituye al Excel "Informe de turno"): el supervisor planifica por día, turno y técnico (Supervisor → Partes de turno); el técnico registra horas, estado F/N/P/S, parada y comentarios, marca los 5 puntos de seguridad y genera el **PDF para firmar en papel**. Los partes se guardan 90 días (colección `partes`).
- **Cierre de semana** (Supervisor): plan publicado desde la Excel **"Seguimiento Programacion OLVEGA"** (botón PUBLICAR EN APP, colección `programacion`) frente a los partes; destaca las OT finalizadas en el parte y sin cerrar en Máximo.
- **Código de Máximo** por usuario (Más → Usuarios) para enlazar con la columna "Mano de obra" del plan.
- Reglas de Firestore nuevas: hay que publicar `firestore.rules`.
