/* ==========================================================================
   Prototipo visual del ajuste de inventario v2 — API simulada
   Sustituye window.fetch para que la página se pueda abrir como archivo
   estático (sin PHP ni sesión) usando el MISMO bundle js/ajustes_inv_v2.js.
   Mantiene un estado en memoria con datos de ejemplo; nada se guarda.
   ========================================================================== */
(function () {
  'use strict';

  var B = window.DEMO_AJUSTE;
  if (!B || !B.materiales) throw new Error('Faltan los datos de ejemplo (ajustes_v2_demo_datos.js).');

  var MES = B.mes;
  var YO = B.sesion;

  function ahora(haceMin) {
    var d = new Date(Date.now() - (haceMin || 0) * 60000);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
      p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  // Materiales + conteo en curso de ejemplo.
  var filas = B.materiales.map(function (m, i) {
    return {
      id: m.id, descripcion: m.descripcion, marca: m.marca, modelo: m.modelo,
      unidad: m.unidad, sistema: m.sistema, costo: m.costo,
      contado: null, contado_por: null, contado_por_id: null, contado_en: null, mio: false
    };
  });

  // Algunos ya capturados para que se vea el conteo compartido y las diferencias.
  function capturar(indice, diferencia, quien) {
    var f = filas[indice];
    if (!f) return;
    f.contado = Math.max(0, Math.round(f.sistema + diferencia));
    f.contado_por = quien.nombre;
    f.contado_por_id = quien.id;
    f.contado_en = ahora(6 + indice);
    f.mio = quien.id === YO.id;
  }
  capturar(1, -3, { id: 3, nombre: 'María Soledad Zalazar' });
  capturar(2, 0, { id: 3, nombre: 'María Soledad Zalazar' });   // cuadra
  capturar(5, 2, { id: 3, nombre: 'María Soledad Zalazar' });
  capturar(7, -1, { id: 8, nombre: 'Cristian Almacén 2' });
  capturar(8, 0, { id: 8, nombre: 'Cristian Almacén 2' });
  capturar(11, 4, { id: 1, nombre: 'Oscar Vaca' });

  var presencia = [
    { id: 3, nombre: 'María Soledad Zalazar', ultima: ahora(2), movimientos: 7, capturas: 3 },
    { id: 8, nombre: 'Cristian Almacén 2', ultima: ahora(11), movimientos: 4, capturas: 2 }
  ];

  var movimientos = [
    { id: 6, material: filas[11].id, descripcion: filas[11].descripcion, unidad: filas[11].unidad, admin: 1, nombre: 'Oscar Vaca', accion: 'captura', accion_texto: 'Conteo capturado', anterior: null, nuevo: filas[11].contado, comentario: '', fecha: ahora(1) },
    { id: 5, material: filas[8].id, descripcion: filas[8].descripcion, unidad: filas[8].unidad, admin: 8, nombre: 'Cristian Almacén 2', accion: 'captura', accion_texto: 'Conteo capturado', anterior: filas[8].sistema, nuevo: filas[8].contado, comentario: '', fecha: ahora(11) },
    { id: 4, material: filas[5].id, descripcion: filas[5].descripcion, unidad: filas[5].unidad, admin: 3, nombre: 'María Soledad Zalazar', accion: 'captura', accion_texto: 'Conteo capturado', anterior: null, nuevo: filas[5].contado, comentario: '', fecha: ahora(19) },
    { id: 3, material: filas[2].id, descripcion: filas[2].descripcion, unidad: filas[2].unidad, admin: 3, nombre: 'María Soledad Zalazar', accion: 'captura', accion_texto: 'Conteo capturado', anterior: filas[2].sistema, nuevo: filas[2].contado, comentario: '', fecha: ahora(24) },
    { id: 2, material: filas[7].id, descripcion: filas[7].descripcion, unidad: filas[7].unidad, admin: 8, nombre: 'Cristian Almacén 2', accion: 'captura', accion_texto: 'Conteo capturado', anterior: null, nuevo: filas[7].contado, comentario: '', fecha: ahora(31) },
    { id: 1, material: filas[1].id, descripcion: filas[1].descripcion, unidad: filas[1].unidad, admin: 3, nombre: 'María Soledad Zalazar', accion: 'captura', accion_texto: 'Conteo capturado', anterior: null, nuevo: filas[1].contado, comentario: '', fecha: ahora(38) }
  ];
  var siguienteLog = 7;

  var cerrado = false;

  function redondear(n, d) {
    var f = Math.pow(10, d);
    return Math.round(n * f) / f;
  }

  function kpis() {
    var materiales = filas.length;
    var contados = 0, conDif = 0, difPiezas = 0, difValor = 0, valorContado = 0, valorSistema = 0;
    var personas = {};
    filas.forEach(function (f) {
      valorSistema += f.sistema * f.costo;
      if (f.contado === null) return;
      contados++;
      valorContado += f.contado * f.costo;
      if (f.contado_por_id) personas[f.contado_por_id] = true;
      var dif = f.contado - f.sistema;
      if (Math.abs(dif) > 0.0005) {
        conDif++;
        difPiezas += dif;
        difValor += dif * f.costo;
      }
    });
    return {
      materiales: materiales,
      contados: contados,
      pendientes: materiales - contados,
      personas: Object.keys(personas).length,
      con_diferencia: conDif,
      dif_piezas: redondear(difPiezas, 3),
      dif_valor: redondear(difValor, 2),
      valor_contado: redondear(valorContado, 2),
      valor_sistema: redondear(valorSistema, 2),
      porcentaje: materiales ? redondear((contados / materiales) * 100, 3) : 0
    };
  }

  function personasCierre() {
    var mapa = {};
    filas.forEach(function (f) {
      if (f.contado === null || !f.contado_por_id) return;
      if (!mapa[f.contado_por_id]) mapa[f.contado_por_id] = { id: f.contado_por_id, nombre: f.contado_por, materiales: 0 };
      mapa[f.contado_por_id].materiales++;
    });
    return Object.keys(mapa).map(function (k) { return mapa[k]; });
  }

  function json(datos) {
    return { ok: true, json: function () { return Promise.resolve(datos); } };
  }

  function respuestaError(codigo, mensaje) {
    return {
      ok: false, status: 409,
      json: function () { return Promise.resolve({ ok: false, error: codigo, mensaje: mensaje }); }
    };
  }

  function sesion() { return YO; }

  function contexto() {
    return json({
      ok: true,
      sesion: sesion(),
      almacen: B.almacen,
      mes: MES,
      kpis: kpis(),
      presencia: presencia,
      bitacora: true,
      ultimo_ajuste: cerrado ? ahora(1) : null
    });
  }

  function listado() {
    return json({ ok: true, almacen: B.almacen, mes: MES, filas: filas.map(clonarFila) });
  }

  function clonarFila(f) {
    return {
      id: f.id, descripcion: f.descripcion, marca: f.marca, modelo: f.modelo,
      unidad: f.unidad, sistema: f.sistema, costo: f.costo,
      contado: f.contado, contado_por: f.contado_por, contado_por_id: f.contado_por_id,
      contado_en: f.contado_en, mio: f.mio
    };
  }

  function guardar(cuerpo) {
    if (cerrado) return respuestaError('no_hay_conteo_abierto');
    var items = (cuerpo && cuerpo.items) || [];
    var guardados = 0, sinCambio = 0;
    var motivo = cuerpo && cuerpo.motivo === 'todo_cuadra' ? 'todo_cuadra' : 'captura';
    items.forEach(function (item) {
      var f = null;
      for (var i = 0; i < filas.length; i++) if (filas[i].id === item.id) { f = filas[i]; break; }
      if (!f || item.valor === null || item.valor === undefined) return;
      var valor = Number(item.valor);
      if (!isFinite(valor) || valor < 0) return;
      if (f.contado !== null && Math.abs(f.contado - valor) < 0.0005) { sinCambio++; return; }
      var anterior = f.contado;
      f.contado = valor;
      f.contado_por = YO.nombre;
      f.contado_por_id = YO.id;
      f.contado_en = ahora(0);
      f.mio = true;
      guardados++;
      var idx = -1;
      for (var j = 0; j < presencia.length; j++) if (presencia[j].id === YO.id) { idx = j; break; }
      if (idx === -1) presencia.unshift({ id: YO.id, nombre: YO.nombre, ultima: ahora(0), movimientos: 1, capturas: 1 });
      else { presencia[idx].ultima = ahora(0); presencia[idx].movimientos++; presencia[idx].capturas++; }
      movimientos.unshift({
        id: siguienteLog++, material: f.id, descripcion: f.descripcion, unidad: f.unidad,
        admin: YO.id, nombre: YO.nombre,
        accion: motivo, accion_texto: motivo === 'todo_cuadra' ? 'Se dio por cuadrado' : 'Conteo capturado',
        anterior: anterior, nuevo: valor, comentario: '', fecha: ahora(0)
      });
    });
    return json({ ok: true, guardados: guardados, sin_cambio: sinCambio, rechazados: [], kpis: kpis(), presencia: presencia });
  }

  function anticipo() {
    var detalle = [];
    var difPiezas = 0, difValor = 0, conDif = 0, contados = 0;
    filas.forEach(function (f) {
      if (f.contado === null) return;
      contados++;
      var dif = f.contado - f.sistema;
      if (Math.abs(dif) > 0.0005) {
        conDif++; difPiezas += dif; difValor += dif * f.costo;
        detalle.push({ id: f.id, anterior: f.sistema, nuevo: f.contado, dif_piezas: dif, dif_valor: redondear(dif * f.costo, 2) });
      }
    });
    if (contados === 0) return respuestaError('no_hay_conteo_abierto');
    return json({
      ok: true, requiere_confirmacion: true, ya_cerradas: 0,
      resumen: {
        materiales: contados, con_diferencia: conDif,
        dif_piezas: redondear(difPiezas, 3), dif_valor: redondear(difValor, 2),
        pendientes: filas.length - contados, personas: personasCierre()
      },
      detalle: detalle
    });
  }

  function cerrar() {
    if (cerrado) return respuestaError('no_hay_conteo_abierto');
    var a = anticipo();
    var datos = null;
    a.json().then(function (r) { datos = r; });
    // anticipo() es síncrono en la práctica; se reconstruye aquí para no encadenar promesas.
    var contados = 0;
    filas.forEach(function (f) {
      if (f.contado === null) return;
      contados++;
      if (Math.abs(f.contado - f.sistema) > 0.0005) {
        movimientos.unshift({
          id: siguienteLog++, material: f.id, descripcion: f.descripcion, unidad: f.unidad,
          admin: YO.id, nombre: YO.nombre, accion: 'cerrar', accion_texto: 'Conteo cerrado',
          anterior: f.sistema, nuevo: f.contado, comentario: 'capturado por ' + (f.contado_por || YO.nombre), fecha: ahora(0)
        });
      }
      f.sistema = f.contado; // el stock queda como se contó
    });
    cerrado = true;
    var k = kpis();
    return json({
      ok: true, cerrado: true, materiales: contados,
      dif_piezas: 0, dif_valor: 0,
      personas: personasCierre(), kpis: k
    });
  }

  function descartar() {
    var quitadas = 0;
    filas.forEach(function (f) {
      if (f.contado !== null && f.contado_por_id === YO.id) {
        movimientos.unshift({
          id: siguienteLog++, material: f.id, descripcion: f.descripcion, unidad: f.unidad,
          admin: YO.id, nombre: YO.nombre, accion: 'descartar', accion_texto: 'Conteo descartado',
          anterior: f.contado, nuevo: null, comentario: '', fecha: ahora(0)
        });
        f.contado = null; f.contado_por = null; f.contado_por_id = null; f.contado_en = null; f.mio = false;
        quitadas++;
      }
    });
    if (!quitadas) return respuestaError('no_hay_capturas_propias');
    presencia = presencia.filter(function (p) { return p.id !== YO.id; });
    return json({ ok: true, descartadas: quitadas, kpis: kpis() });
  }

  function auditoria() {
    var totales = {};
    movimientos.forEach(function (m) { totales[m.accion] = (totales[m.accion] || 0) + 1; });
    return json({
      ok: true, disponible: true,
      movimientos: movimientos.slice(0, 200),
      presencia: presencia,
      acciones: {
        captura: 'Conteo capturado', todo_cuadra: 'Se dio por cuadrado',
        ajuste_manual: 'Ajuste manual', cerrar: 'Conteo cerrado', descartar: 'Conteo descartado'
      },
      totales: totales
    });
  }

  // Interceptor: todo lo que vaya a php/ajustes_v2/* se responde con datos de ejemplo.
  var fetchOriginal = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (url, opciones) {
    var texto = String(url || '');
    var cuerpo = null;
    if (opciones && typeof opciones.body === 'string') {
      try { cuerpo = JSON.parse(opciones.body); } catch (e) { cuerpo = null; }
    }
    if (texto.indexOf('php/ajustes_v2/') === -1) {
      return fetchOriginal ? fetchOriginal(url, opciones) : Promise.reject(new Error('fetch no disponible'));
    }
    if (texto.indexOf('contexto.php') !== -1) return Promise.resolve(contexto());
    if (texto.indexOf('listar.php') !== -1) return Promise.resolve(listado());
    if (texto.indexOf('guardar.php') !== -1) return Promise.resolve(guardar(cuerpo));
    if (texto.indexOf('finalizar.php') !== -1) {
      return Promise.resolve(cuerpo && cuerpo.confirmar === true ? cerrar() : anticipo());
    }
    if (texto.indexOf('descartar.php') !== -1) return Promise.resolve(descartar());
    if (texto.indexOf('auditoria.php') !== -1) return Promise.resolve(auditoria());
    return Promise.resolve(contexto());
  };

  // Aviso discreto de que es un prototipo.
  window.addEventListener('DOMContentLoaded', function () {
    var aviso = document.createElement('div');
    aviso.setAttribute('style', 'position:fixed;right:18px;bottom:18px;z-index:2000;' +
      'background:#fff;border:1px solid #dce3eb;border-radius:8px;padding:8px 12px;' +
      'box-shadow:0 10px 26px rgba(10,20,35,.18);font-family:Segoe UI,Tahoma,sans-serif;' +
      'font-size:11px;color:#5f6b7a;max-width:250px;line-height:1.45');
    aviso.innerHTML = '<strong style="color:#1f4675">Prototipo visual</strong> · datos de ejemplo en memoria: ' +
      'puedes capturar, cerrar y descartar sin tocar la base.';
    document.body.appendChild(aviso);
  });
})();
