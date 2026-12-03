// =====================================================================
//  Solicitud de material
//  Técnico: crea la solicitud (aunque no tenga OT) con fotos por línea.
//  Supervisor: revisa, completa (OT real, centro de coste…) y valida.
//  Excel (fase 2): importa las validadas con la macro modApp.bas.
//  Las validaciones replican modFormulario.GuardarSolicitud de la Excel
//  para que la importación no rechace ninguna solicitud validada.
// =====================================================================
import { h, toast, confirmar, comprimirFoto, fmtDate, fmtDateTime, pad2 } from './utils.js';
import { DEF_PRIORIDADES, DEF_TIPOSSOL, DEF_TIPOSCOMPRA, DEF_UNIDADES, DEF_CENTROS, DEF_EQUIPOS, DEF_PROVEEDORES,
  OT_FIJA, COMPRA_FIJA, esOTReal, MAX_FOTOS_LINEA, DIAS_CONSERVAR_FOTOS } from './sol-data.js';
import { tr } from './i18n.js';
import { guardarDiferido, leerBorrador, borrarBorrador, cancelarDiferido } from './borrador.js';

function verFoto(src) {
  const ov = h('div', { class: 'visor', onclick: () => ov.remove() }, h('img', { src }), h('div', { class: 'muted' }, 'Toque para cerrar'));
  document.body.append(ov);
}
const rc = (el, ...c) => el.replaceChildren(...c.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false && x !== ''));
const ESTADOS = {
  pendiente: { t: 'Pendiente de validar', c: 'aviso' }, validada: { t: 'Validada · pendiente de importar a la Excel', c: 'info' },
  importada: { t: 'Registrada en la Excel', c: 'ok' }, rechazada: { t: 'Rechazada', c: 'mal' }, anulada: { t: 'Anulada', c: '' },
};
const TIPOS_CON_OT = ['OT/ID', 'SERVICIO', 'CALIDAD'];
const normOT = v => { let o = (v || '').toUpperCase().replace(/\s/g, ''); if (/^\d{7}$/.test(o)) o = 'ES' + o; return o; };

export function crearModuloSolicitudes(ctx) {
  const { S, pintar, navegar, mensajeError } = ctx;
  const clave = () => `sol:${S.user.usuario}`;
  let F = null;                      // formulario en curso
  let L = null;                      // listas vigentes

  async function listas() {
    if (L) return L;
    let r = {};
    try { r = await S.db.leerListasSol(); } catch { }
    const v = (a, d) => Array.isArray(a) && a.length ? a : d;
    L = { prioridades: v(r.prioridades, DEF_PRIORIDADES), tiposSol: v(r.tiposSol, DEF_TIPOSSOL), tiposCompra: v(r.tiposCompra, DEF_TIPOSCOMPRA),
      unidades: v(r.unidades, DEF_UNIDADES), centros: v(r.centros, DEF_CENTROS), equipos: v(r.equipos, DEF_EQUIPOS), proveedores: v(r.proveedores, DEF_PROVEEDORES),
      actualizado: r.actualizado || null, actualizadoPor: r.actualizadoPor || null };
    return L;
  }
  const sucio = () => { S.sucioSol = true; guardarDiferido(clave(), () => F); };
  function limpiar() { if (S.user) { cancelarDiferido(clave()); borrarBorrador(clave()); } F = null; S.sucioSol = false; }
  async function recuperar() { const b = await leerBorrador(clave()); if (b) { F = b; S.sucioSol = true; } return !!b; }
  const lineaVacia = () => ({ descripcion: '', referencia: '', proveedor: '', cantidad: '', unidad: 'UND', cantAlm: '', fotos: [] });
  const nuevo = () => ({ prioridad: 'Media', tipoSol: '', ot: '', otPendiente: false, tipoCompra: '', cc: '', equipo: '', obs: '', lineas: [lineaVacia()] });

  // Ajustes automáticos según el tipo (como AutoTipoSol de la Excel)
  function aplicarTipo(s) {
    if (OT_FIJA[s.tipoSol]) { s.ot = OT_FIJA[s.tipoSol]; s.otPendiente = false; s.tipoCompra = COMPRA_FIJA[s.tipoSol]; s.lineas.forEach(l => (l.cantAlm = '')); }
    else if (TIPOS_CON_OT.includes(s.tipoSol)) {
      if (Object.values(OT_FIJA).includes(s.ot)) s.ot = '';
      if (!['Correctivo', 'Preventivo'].includes(s.tipoCompra)) s.tipoCompra = 'Correctivo';
      if (s.tipoSol !== 'OT/ID') s.lineas.forEach(l => (l.cantAlm = ''));
    }
  }

  // completa=false: requisitos del técnico · completa=true: requisitos de la Excel (validar)
  function errores(s, completa) {
    const e = [];
    const l = L;
    if (!l.prioridades.includes(s.prioridad)) e.push('Prioridad');
    if (!l.tiposSol.includes(s.tipoSol)) e.push('Tipo de solicitud');
    const ot = normOT(s.ot);
    if (OT_FIJA[s.tipoSol] && ot !== OT_FIJA[s.tipoSol]) e.push(`OT/ID debe ser ${OT_FIJA[s.tipoSol]}`);
    if (TIPOS_CON_OT.includes(s.tipoSol)) {
      if (completa && !esOTReal(ot)) e.push('OT real (ES + 7 dígitos). Si no hay OT, cambie el tipo a REPUESTO o CONSUMIBLE');
      if (!completa && !s.otPendiente && !esOTReal(ot)) e.push('OT (ES + 7 dígitos) o marcar "Aún no tengo OT"');
      if (!['Correctivo', 'Preventivo'].includes(s.tipoCompra)) e.push('Tipo de compra: Correctivo o Preventivo');
    }
    if (completa && !l.centros.includes(s.cc)) e.push('Centro de coste (de la lista)');
    if (!s.equipo.trim()) e.push('Equipo');
    if (!s.lineas.length) e.push('Al menos un material');
    s.lineas.forEach((x, i) => {
      const n = s.lineas.length > 1 ? ` (material ${i + 1})` : '';
      if (x.descripcion.trim().length < 5) e.push('Descripción de al menos 5 caracteres' + n);
      if (!x.referencia.trim()) e.push('Referencia o SIN REFERENCIA' + n);
      if (!x.proveedor.trim()) e.push('Proveedor o NO CONOCIDO' + n);
      if (!(Number(String(x.cantidad).replace(',', '.')) > 0)) e.push('Cantidad mayor que 0' + n);
      if (!l.unidades.includes(x.unidad)) e.push('Unidad de medida' + n);
      if (String(x.cantAlm).trim() && !(Number(String(x.cantAlm).replace(',', '.')) > 0)) e.push('Cantidad para almacén no válida' + n);
      if (String(x.cantAlm).trim() && s.tipoSol !== 'OT/ID') e.push('Cantidad para almacén solo con tipo OT/ID' + n);
    });
    return e;
  }

  // ------------------------------------------------------------ componentes
  const chips = (opciones, valor, onSel) => h('div', { class: 'chips' }, opciones.map(o =>
    h('button', { type: 'button', class: 'chip' + (valor === o ? ' sel' : ''), onclick: () => onSel(o) }, o)));
  const inp = (obj, k, o = {}) => h('input', { type: o.tipo || 'text', value: obj[k] ?? '', list: o.list, placeholder: o.ph || '', inputmode: o.inputmode,
    oninput: e => { obj[k] = o.mayus ? e.target.value.toUpperCase() : e.target.value; if (o.mayus) { const p = e.target.selectionStart; e.target.value = obj[k]; e.target.setSelectionRange(p, p); } o.on?.(); } });
  const sel = (obj, k, opciones, o = {}) => h('select', { onchange: e => { obj[k] = e.target.value; o.on?.(); } },
    h('option', { value: '' }, o.vacio || '— seleccionar —'), opciones.map(x => h('option', { value: x, selected: obj[k] === x }, x)));
  const campo = (label, el, hint) => h('div', { class: 'campo' }, h('label', {}, label), hint ? h('div', { class: 'hint' }, hint) : null, el);
  const etq = est => h('span', { class: 'etq ' + (ESTADOS[est]?.c || '') }, ESTADOS[est]?.t || est);
  const codigo = () => { const d = new Date(); const r = Math.random().toString(16).slice(2, 6).toUpperCase();
    return `APP-${String(d.getFullYear()).slice(2)}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}-${r}`; };
  const datalists = () => [h('datalist', { id: 'dl-sol-equipos' }, L.equipos.map(x => h('option', { value: x }))),
    h('datalist', { id: 'dl-sol-prov' }, L.proveedores.map(x => h('option', { value: x })))];

  // Bloques comunes al formulario del técnico y a la edición del supervisor
  function bloqueCabecera(s, rehacer, esSupervisor, onCambio) {
    const fija = !!OT_FIJA[s.tipoSol];
    return h('div', { class: 'card' },
      h('h3', {}, '1 · Tipo de solicitud y OT'),
      chips(L.tiposSol, s.tipoSol, v => { s.tipoSol = v; aplicarTipo(s); rehacer(); }),
      h('div', { class: 'hint' }, 'OT/ID y SERVICIO: material para una OT · CONSUMIBLE / REPUESTO: para almacén · PREVENTIVO: para gamas.'),
      s.tipoSol ? [
        fija ? campo('OT/ID', h('input', { value: s.ot, disabled: true }), 'Código fijo para este tipo.')
          : [campo('OT/ID (ES + 7 dígitos)', inp(s, 'ot', { ph: 'ES3250101', mayus: true, on: () => { if (s.ot) { s.otPendiente = false; if (chk) chk.checked = false; } onCambio(); } })),
            !esSupervisor ? h('label', { class: 'check' }, (chk = h('input', { type: 'checkbox', checked: s.otPendiente, onchange: e => { s.otPendiente = e.target.checked; if (s.otPendiente) s.ot = ''; rehacer(); } })),
              'Aún no tengo OT (el supervisor la completa antes de validar)') : null,
            esSupervisor && s.otPendiente ? h('div', { class: 'aviso aviso-aviso' }, 'El técnico no tenía OT: escriba la OT real o cambie el tipo a REPUESTO / CONSUMIBLE.') : null],
        campo('Tipo de compra', fija ? h('input', { value: s.tipoCompra, disabled: true }) : chips(['Correctivo', 'Preventivo'], s.tipoCompra, v => { s.tipoCompra = v; rehacer(); })),
      ] : null,
      campo('Prioridad', chips(L.prioridades, s.prioridad, v => { s.prioridad = v; rehacer(); })));
  }
  let chk = null;

  function bloqueDestino(s, onCambio, esSupervisor) {
    return h('div', { class: 'card' },
      h('h3', {}, '2 · Destino'),
      campo('Equipo / máquina *', inp(s, 'equipo', { list: 'dl-sol-equipos', mayus: true, on: onCambio }), 'Escriba y elija una de las sugerencias (equipos ya usados en la Excel). Si no está, escríbalo completo.'),
      campo(esSupervisor ? 'Centro de coste *' : 'Centro de coste (opcional)', sel(s, 'cc', L.centros, { on: onCambio }), esSupervisor ? null : 'Si no lo sabe, lo completa el supervisor.'),
      campo('Observaciones', h('textarea', { rows: 2, value: s.obs, oninput: e => { s.obs = e.target.value; onCambio(); } })));
  }

  function bloqueLineas(s, rehacer, onCambio, conFotos) {
    return h('div', { class: 'card' },
      h('h3', {}, '3 · Material'),
      s.lineas.map((x, i) => {
        const fotosBox = h('div', { class: 'fotos' });
        const pintarF = () => rc(fotosBox, (x.fotos || []).map((f, k) => h('div', { class: 'th' }, h('img', { src: f.data, onclick: () => verFoto(f.data) }),
          conFotos ? h('button', { class: 'del', onclick: () => { x.fotos.splice(k, 1); onCambio(); pintarF(); } }, '×') : null)));
        pintarF();
        const fileIn = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'hidden', onchange: async e => {
          for (const f of e.target.files) {
            if (x.fotos.length >= MAX_FOTOS_LINEA) { toast(`Máximo ${MAX_FOTOS_LINEA} fotos por material`, 'error'); break; }
            try { x.fotos.push(await comprimirFoto(f, 1000, 0.6)); } catch { toast('No se pudo leer la foto', 'error'); }
          }
          e.target.value = ''; onCambio(); pintarF();
        } });
        return h('div', { class: 'accion-rca' },
          h('div', { class: 'fila-tit' }, h('b', {}, `Material ${i + 1}`),
            s.lineas.length > 1 ? h('button', { type: 'button', class: 'btn-sec btn-peq', onclick: () => { s.lineas.splice(i, 1); rehacer(); } }, 'Quitar') : null),
          campo('Descripción *', h('textarea', { rows: 2, value: x.descripcion, placeholder: 'Tipo, medidas, material, tensión…', oninput: e => { x.descripcion = e.target.value.toUpperCase(); onCambio(); } })),
          h('div', { class: 'grid2' },
            campo('Referencia / web *', h('div', {}, inp(x, 'referencia', { on: onCambio }),
              h('button', { type: 'button', class: 'chip', onclick: () => { x.referencia = 'SIN REFERENCIA'; rehacer(); } }, 'SIN REFERENCIA'))),
            campo('Proveedor / fabricante *', h('div', {}, inp(x, 'proveedor', { list: 'dl-sol-prov', mayus: true, on: onCambio }),
              h('button', { type: 'button', class: 'chip', onclick: () => { x.proveedor = 'NO CONOCIDO'; rehacer(); } }, 'NO CONOCIDO')))),
          h('div', { class: 'grid2' },
            campo('Cantidad *', inp(x, 'cantidad', { tipo: 'text', inputmode: 'decimal', on: onCambio })),
            campo('Unidad *', sel(x, 'unidad', L.unidades, { on: onCambio }))),
          s.tipoSol === 'OT/ID' ? campo('Cantidad adicional para almacén (opcional)', inp(x, 'cantAlm', { inputmode: 'decimal', on: onCambio }),
            'Crea una 2ª línea ESRRRRRRR para stock al importar en la Excel.') : null,
          conFotos ? h('div', { class: 'campo' }, h('label', {}, `Fotos (máx. ${MAX_FOTOS_LINEA})`),
            h('button', { type: 'button', class: 'btn-sec btn-peq', disabled: x.fotos.length >= MAX_FOTOS_LINEA, onclick: () => fileIn.click() }, '📷 Añadir foto'), fileIn, fotosBox) : null);
      }),
      h('button', { type: 'button', class: 'btn-sec btn-peq', onclick: () => { s.lineas.push(lineaVacia()); rehacer(); } }, '+ Añadir otro material'));
  }

  // ------------------------------------------------------------ técnico
  async function vistaMaterial(param, id) {
    await listas();
    if (param === 'ver' && id) return detalleLectura(id);
    if (!F) await recuperar();
    if (param === 'nueva' || F) return formulario();
    // Solo pendientes (y rechazadas de los últimos 7 días, con su motivo). El seguimiento posterior se hace en la Excel.
    const todas = await S.db.solicitudesUsuario(S.user.usuario);
    const mias = todas.filter(x => x.estado === 'pendiente' || rechazadaReciente(x)).sort((a, b) => (b.creado || '').localeCompare(a.creado || ''));
    const gestionadas = todas.filter(x => ['validada', 'importada'].includes(x.estado)).length;
    return h('div', {},
      h('div', { class: 'migas' }, h('a', { class: 'btn btn-sec btn-peq', href: '#/inicio' }, '◀ Inicio')),
      h('h1', {}, 'Solicitud de material'),
      h('p', { class: 'sub' }, 'Pida material desde la máquina, con fotos. El supervisor la valida y pasa a la Excel de solicitudes.'),
      h('button', { class: 'btn-verde btn-bloque', onclick: () => { F = nuevo(); sucio(); navegar('#/material/nueva'); } }, '+ Nueva solicitud'),
      h('h2', {}, 'Mis solicitudes pendientes'),
      mias.length ? mias.map(x => tarjeta(x, false)) : h('div', { class: 'card muted' }, 'No tiene solicitudes pendientes de validar.'),
      gestionadas ? h('p', { class: 'muted' }, `${gestionadas} solicitud(es) ya validadas: su seguimiento (pedido, plazo, entrega) lo hace el supervisor en la Excel.`) : null);
  }

  // Vista de solo lectura para el técnico (datos y fotos de su solicitud)
  async function detalleLectura(id) {
    const s0 = await S.db.leerSolicitud(id);
    if (!s0) return h('div', { class: 'card error' }, 'Solicitud no encontrada.');
    const s = JSON.parse(JSON.stringify(s0));
    s.lineas = (s.lineas || []).map(l => ({ ...l, fotos: [] }));
    try { (await S.db.fotosSolicitud(id)).forEach(f => s.lineas[f.linea]?.fotos.push(f)); } catch { }
    return h('div', {},
      h('div', { class: 'migas' }, h('a', { class: 'btn btn-sec btn-peq', href: '#/material' }, '◀ Mis solicitudes')),
      h('div', { class: 'card' }, h('h1', {}, s.codigo), h('div', { class: 'muted' }, `${s.tecnico} · ${fmtDateTime(s.creado)}`), etq(s.estado),
        s.estado === 'rechazada' && s.motivo ? h('div', { class: 'aviso aviso-error' }, `Motivo: ${s.motivo}`) : null),
      resumenSolo(s),
      h('p', { class: 'muted' }, 'Solo lectura. Para cambiar algo, anule la solicitud y haga una nueva, o avise al supervisor.'));
  }
  function rechazadaReciente(x) {
    if (x.estado !== 'rechazada') return false;
    const t = Date.parse(x.validadoEn || x.editadoEn || x.creado || '');
    return Number.isFinite(t) && Date.now() - t < 7 * 864e5;
  }

  function tarjeta(s, sup) {
    const lin = s.lineas || [];
    return h('div', { class: 'card' },
      h('div', { class: 'fila' },
        h('div', { class: 'grow' },
          h('div', {}, h('b', {}, lin[0]?.descripcion || '—'), lin.length > 1 ? h('span', { class: 'muted' }, ` + ${lin.length - 1} más`) : null),
          h('div', { class: 'muted' }, `${s.codigo} · ${fmtDateTime(s.creado)}${sup ? ' · ' + s.tecnico : ''}`),
          h('div', { class: 'muted' }, `${s.tipoSol} · ${s.otPendiente && !esOTReal(s.ot) ? 'OT pendiente' : s.ot} · ${s.equipo} · prioridad ${s.prioridad}${s.nFotos ? ` · ${s.nFotos} foto(s)` : ''}`),
          etq(s.estado),
          s.otPendiente && !esOTReal(s.ot) && s.estado === 'pendiente' ? h('span', { class: 'etq mal', style: { marginLeft: '6px' } }, 'Sin OT') : null,
          s.estado === 'rechazada' && s.motivo ? h('div', { class: 'aviso aviso-error' }, `Motivo: ${s.motivo}`) : null,
          s.importado?.sol?.length ? h('div', { class: 'muted' }, `Excel: ${s.importado.sol.join(', ')}${s.statusExcel ? ' · ' + s.statusExcel : ''}` +
            `${s.plazo ? ' · plazo ' + s.plazo : ''}${s.entregaReal ? ' · entregado ' + s.entregaReal : ''}`) : null),
        sup ? h('button', { class: 'btn-peq', onclick: () => navegar(`#/sup/solicitudes/${s.id}`) }, s.estado === 'pendiente' ? 'Revisar' : 'Ver')
          : h('div', { class: 'col-btn' },
            h('button', { class: 'btn-peq', onclick: () => navegar(`#/material/ver/${s.id}`) }, 'Ver'),
            s.estado === 'pendiente' ? h('button', { class: 'btn-sec btn-peq', onclick: async () => {
              if (!confirmar('¿Anular esta solicitud?')) return;
              try { await S.db.actualizarSolicitud(s.id, { estado: 'anulada', anuladoEn: new Date().toISOString() }); toast('Solicitud anulada'); ctx.enrutar(); } catch (e) { toast(mensajeError(e), 'error'); }
            } }, 'Anular') : null)));
  }

  function formulario() {
    if (!F) F = nuevo();
    const cont = h('div', {});
    const err = h('div', {});
    const rehacer = () => { sucio(); pintarF(); };
    const btn = h('button', { class: 'btn-verde btn-bloque', onclick: () => enviar(btn, err) }, '📤 Enviar solicitud al supervisor');
    const pintarF = () => {
      const y = window.scrollY;
      rc(cont, bloqueCabecera(F, rehacer, false, sucio), bloqueDestino(F, sucio, false), bloqueLineas(F, rehacer, sucio, true), datalists());
      window.scrollTo(0, y);
    };
    pintarF();
    return h('div', {},
      h('div', { class: 'migas' }, h('a', { class: 'btn btn-sec btn-peq', href: '#/material' }, '◀ Mis solicitudes')),
      h('h1', {}, 'Nueva solicitud de material'),
      h('p', { class: 'muted' }, `Solicitante: ${S.user.nombre}. Lo rellenado se conserva aunque cambie de pestaña.`),
      cont, err, btn,
      h('button', { class: 'btn-sec btn-bloque', onclick: () => { if (!confirmar('¿Descartar esta solicitud?')) return; limpiar(); navegar('#/material'); } }, 'Descartar'));
  }

  async function enviar(btn, err) {
    const e = errores(F, false);
    if (e.length) { rc(err, h('div', { class: 'aviso aviso-error' }, 'Falta o no es válido: ' + e.join(' · '))); err.scrollIntoView({ block: 'center' }); return; }
    rc(err);
    btn.disabled = true; btn.textContent = 'Enviando…';
    const fotos = [];
    const lineas = F.lineas.map((x, i) => { (x.fotos || []).forEach(f => fotos.push({ linea: i, data: f.data, w: f.w, h: f.h }));
      return { descripcion: x.descripcion.trim(), referencia: x.referencia.trim(), proveedor: x.proveedor.trim(), cantidad: Number(String(x.cantidad).replace(',', '.')),
        unidad: x.unidad, cantAlm: String(x.cantAlm).trim() ? Number(String(x.cantAlm).replace(',', '.')) : '', nFotos: (x.fotos || []).length }; });
    const sol = { codigo: codigo(), creado: new Date().toISOString(), usuario: S.user.usuario, tecnico: S.user.nombre,
      prioridad: F.prioridad, tipoSol: F.tipoSol, ot: normOT(F.ot), otPendiente: !!F.otPendiente && !esOTReal(F.ot), tipoCompra: F.tipoCompra,
      cc: F.cc, equipo: F.equipo.trim().toUpperCase(), obs: F.obs.trim(), lineas, nFotos: fotos.length, estado: 'pendiente' };
    try {
      await S.db.crearSolicitud(sol, fotos);
    } catch (x) { btn.disabled = false; btn.textContent = '📤 Enviar solicitud al supervisor'; rc(err, h('div', { class: 'aviso aviso-error' }, 'No se pudo enviar: ' + mensajeError(x) + '. Lo rellenado se conserva; inténtelo de nuevo.')); return; }
    limpiar();
    const resumen = `Solicitud de material ${sol.codigo} (${sol.prioridad}) de ${sol.tecnico}: ${lineas.map(l => `${l.cantidad} ${l.unidad} ${l.descripcion}`).join('; ')}. Equipo ${sol.equipo}. ${sol.otPendiente ? 'SIN OT todavía.' : 'OT ' + sol.ot + '.'} Pendiente de validar en la app.`;
    const wa = (S.envio.whatsapp || '').replace(/\D/g, '');
    pintar(h('div', { class: 'card compartir' },
      h('div', { class: 'icono-pdf' }, '✅'), h('h2', {}, 'Solicitud enviada'),
      h('div', { class: 'nombre' }, sol.codigo), h('p', { class: 'muted' }, 'Queda en la bandeja del supervisor. Verá el estado en "Mis solicitudes".'),
      h('div', { class: 'acciones-fila' },
        h('a', { class: 'btn btn-wa', href: `https://wa.me/${wa}?text=${encodeURIComponent(resumen)}`, target: '_blank', rel: 'noopener' }, 'Avisar al supervisor por WhatsApp (opcional)'),
        h('button', { class: 'btn-verde', onclick: () => { F = nuevo(); sucio(); navegar('#/material/nueva'); } }, '+ Otra solicitud'),
        h('button', { onclick: () => navegar('#/material') }, 'Ver mis solicitudes'))));
  }

  // ------------------------------------------------------------ supervisor
  async function vistaSupSolicitudes(id) {
    await listas();
    if (id) return detalleSup(id);
    const [pend, val] = await Promise.all([S.db.solicitudesPorEstado(['pendiente']), S.db.solicitudesPorEstado(['validada'])]);
    pend.sort((a, b) => (a.creado || '').localeCompare(b.creado || ''));   // la más antigua primero
    return h('div', {},
      h('h2', {}, `Por validar (${pend.length})`),
      pend.length ? pend.map(x => tarjeta(x, true)) : h('div', { class: 'card muted' }, 'No hay solicitudes pendientes de validar.'),
      val.length ? h('div', { class: 'aviso aviso-info' }, `${val.length} solicitud(es) validada(s) esperando a la Excel: pulse IMPORTAR DESDE APP en la Excel de solicitudes. El seguimiento posterior se hace en la Excel.`) : null,
      // Excepción: si la Excel no puede importar una validada (p. ej. centro de coste fuera de SETUP), desde aquí se corrige o se devuelve a pendiente
      val.length ? h('details', { class: 'card' }, h('summary', {}, `Validadas sin importar (${val.length}) · corregir o devolver a pendiente`), val.map(x => tarjeta(x, true))) : null);
  }

  // ---- utilidades para el apartado Más > Sincronización
  async function recargarListas() { L = null; return listas(); }
  async function contar() {
    const [p, v] = await Promise.all([S.db.solicitudesPorEstado(['pendiente']), S.db.solicitudesPorEstado(['validada'])]);
    return { pendiente: p.length, validada: v.length };
  }
  async function borrarFotosAntiguas() {
    const lista = await S.db.solicitudesPorEstado(['importada', 'rechazada', 'anulada']);
    const lim = new Date(Date.now() - DIAS_CONSERVAR_FOTOS * 864e5).toISOString();
    const viejas = lista.filter(x => x.nFotos > 0 && ((x.importado?.en || x.validadoEn || x.anuladoEn || x.creado || '') < lim));
    if (!viejas.length) { toast('No hay fotos antiguas que borrar'); return 0; }
    if (!confirmar(`¿Borrar las fotos de ${viejas.length} solicitud(es)?`)) return 0;
    let tot = 0;
    for (const x of viejas) { tot += await S.db.borrarFotosSolicitud(x.id); await S.db.actualizarSolicitud(x.id, { nFotos: 0, fotosBorradas: new Date().toISOString() }); }
    toast(`${tot} foto(s) borradas`);
    return tot;
  }

  async function detalleSup(id) {
    const s0 = await S.db.leerSolicitud(id);
    if (!s0) return h('div', { class: 'card error' }, 'Solicitud no encontrada.');
    const s = JSON.parse(JSON.stringify(s0));
    s.lineas = (s.lineas || []).map(l => ({ ...l, cantidad: l.cantidad ?? '', cantAlm: l.cantAlm ?? '', fotos: [] }));
    let fotos = [];
    try { fotos = await S.db.fotosSolicitud(id); } catch { }
    fotos.forEach(f => s.lineas[f.linea]?.fotos.push(f));
    const editable = s.estado === 'pendiente' || s.estado === 'validada';
    const cont = h('div', {}), err = h('div', {});
    let cambios = false;
    const marca = () => { cambios = true; };
    const rehacer = () => { cambios = true; pintarD(); };
    const pintarD = () => rc(cont, editable ? [bloqueCabecera(s, rehacer, true, marca), bloqueDestino(s, marca, true), bloqueLineas(s, rehacer, marca, false), datalists()]
      : resumenSolo(s));
    pintarD();
    const datosGuardar = () => ({ prioridad: s.prioridad, tipoSol: s.tipoSol, ot: normOT(s.ot), tipoCompra: s.tipoCompra, cc: s.cc, equipo: s.equipo.trim().toUpperCase(), obs: s.obs,
      otPendiente: !!s.otPendiente && !esOTReal(s.ot),
      lineas: s.lineas.map(l => ({ descripcion: l.descripcion.trim(), referencia: l.referencia.trim(), proveedor: l.proveedor.trim(),
        cantidad: Number(String(l.cantidad).replace(',', '.')) || l.cantidad, unidad: l.unidad,
        cantAlm: String(l.cantAlm).trim() ? Number(String(l.cantAlm).replace(',', '.')) : '', nFotos: l.fotos.length })),
      editadoPor: S.user.nombre, editadoEn: new Date().toISOString() });
    const guardar = async (extra, msg) => {
      try { await S.db.actualizarSolicitud(id, { ...datosGuardar(), ...extra }); toast(msg); navegar('#/sup/solicitudes'); }
      catch (x) { rc(err, h('div', { class: 'aviso aviso-error' }, mensajeError(x))); }
    };
    return h('div', {},
      h('div', { class: 'card' },
        h('div', { class: 'fila' }, h('div', { class: 'grow' }, h('h1', {}, s.codigo), h('div', { class: 'muted' }, `${s.tecnico} · ${fmtDateTime(s.creado)}`), etq(s.estado)),
          h('button', { class: 'btn-sec btn-peq', onclick: () => { if (cambios && !confirmar('Hay cambios sin guardar. ¿Volver?')) return; navegar('#/sup/solicitudes'); } }, 'Volver')),
        s.motivo ? h('div', { class: 'aviso aviso-error' }, `Motivo de rechazo: ${s.motivo}`) : null,
        s.validadoPor ? h('div', { class: 'muted' }, `Validada por ${s.validadoPor} · ${fmtDateTime(s.validadoEn)}`) : null),
      cont, err,
      editable ? h('div', { class: 'acciones-fila' },
        h('button', { class: 'btn-verde', onclick: () => {
          const e = errores(s, true);
          if (e.length) { rc(err, h('div', { class: 'aviso aviso-error' }, 'Para validar falta: ' + e.join(' · '))); err.scrollIntoView({ block: 'center' }); return; }
          guardar({ estado: 'validada', otPendiente: false, validadoPor: S.user.nombre, validadoEn: new Date().toISOString(), motivo: '' }, 'Solicitud validada');
        } }, '✔ Validar'),
        h('button', { class: 'btn-sec', onclick: () => guardar({}, 'Cambios guardados') }, 'Guardar sin validar'),
        h('button', { class: 'btn-rojo', onclick: () => {
          const m = window.prompt(tr('Motivo del rechazo (lo verá el técnico):')); if (!m || !m.trim()) return;
          guardar({ estado: 'rechazada', motivo: m.trim(), validadoPor: S.user.nombre, validadoEn: new Date().toISOString() }, 'Solicitud rechazada');
        } }, 'Rechazar'),
        s.estado === 'validada' ? h('button', { class: 'btn-sec', onclick: () => guardar({ estado: 'pendiente' }, 'Devuelta a pendiente') }, 'Devolver a pendiente') : null) : null);
  }

  function resumenSolo(s) {
    return h('div', { class: 'card' },
      h('table', { class: 't' }, h('tbody', {},
        [['Tipo', s.tipoSol], ['OT/ID', s.ot || 'pendiente'], ['Tipo compra', s.tipoCompra], ['Prioridad', s.prioridad], ['Centro de coste', s.cc || '—'],
          ['Equipo', s.equipo], ['Observaciones', s.obs || '—'], ['Registro Excel', (s.importado?.sol || []).join(', ') || '—']].map(([k, v]) => h('tr', {}, h('td', {}, h('b', {}, k)), h('td', {}, v))))),
      h('h3', {}, 'Material'),
      s.lineas.map((l, i) => h('div', { class: 'accion-rca' }, h('b', {}, `${i + 1}. ${l.descripcion}`),
        h('div', { class: 'muted' }, `${l.cantidad} ${l.unidad}${l.cantAlm ? ` + ${l.cantAlm} almacén` : ''} · Ref: ${l.referencia} · ${l.proveedor}`),
        l.fotos.length ? h('div', { class: 'fotos' }, l.fotos.map(f => h('div', { class: 'th' }, h('img', { src: f.data, onclick: () => verFoto(f.data) })))) : null)));
  }

  return { vistaMaterial, vistaSupSolicitudes, limpiar, recuperar, hayBorrador: () => !!F,
    rechazadaReciente, recargarListas, contar, borrarFotosAntiguas, listas };
}
