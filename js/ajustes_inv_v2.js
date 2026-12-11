/* SIAM · ajuste de inventario v2 — generado desde _trabajo/ajustes-v2/src, no editar a mano */
"use strict";
(() => {
  // _trabajo/ajustes-v2/src/api.ts
  var BASE = "php/ajustes_v2/";
  var MENSAJES = {
    sin_sesion: "La sesión se cerró. Vuelve a iniciar sesión.",
    sin_permiso_para_contar: "Tu usuario no puede capturar conteos.",
    sin_permiso_para_cerrar: "Tu usuario no puede cerrar el conteo.",
    sin_permiso_para_descartar: "Tu usuario no puede descartar el conteo.",
    no_hay_conteo_abierto: "Ya no hay conteo abierto: alguien más lo cerró o lo descartó.",
    no_hay_capturas_propias: "No hay capturas tuyas sin cerrar que descartar.",
    sin_items: "No hay cambios que guardar.",
    demasiados_items: "El lote es demasiado grande; guarda por partes.",
    valor_invalido: "Hay una cantidad inválida.",
    no_es_del_almacen: "Un material no pertenece al almacén activo.",
    no_se_pudo_guardar: "No se pudo guardar. Intenta de nuevo.",
    no_se_pudo_cerrar: "No se pudo cerrar el conteo. Intenta de nuevo.",
    no_se_pudo_descartar: "No se pudo descartar. Intenta de nuevo."
  };
  var ApiError = class extends Error {
    constructor(mensaje, codigo, estado2) {
      super(mensaje);
      this.codigo = codigo;
      this.estado = estado2;
    }
  };
  async function pedir(ruta, opciones = {}) {
    var _a, _b, _c;
    const respuesta = await fetch(BASE + ruta, {
      method: (_a = opciones.metodo) != null ? _a : "GET",
      credentials: "same-origin",
      headers: opciones.cuerpo ? { "Content-Type": "application/json" } : void 0,
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : void 0
    });
    let datos = null;
    try {
      datos = await respuesta.json();
    } catch (e) {
      throw new ApiError(`Respuesta inválida del servidor (${respuesta.status}).`, "respuesta_invalida", respuesta.status);
    }
    if (!respuesta.ok) {
      const codigo = (_b = datos == null ? void 0 : datos.error) != null ? _b : "error";
      throw new ApiError((_c = MENSAJES[codigo]) != null ? _c : `No se pudo completar (${codigo}).`, codigo, respuesta.status);
    }
    return datos;
  }
  var api = {
    contexto: () => pedir("contexto.php"),
    listar: () => pedir("listar.php"),
    guardar: (items, motivo = "captura") => pedir("guardar.php", { metodo: "POST", cuerpo: { items, motivo } }),
    anticipo: () => pedir("finalizar.php", { metodo: "POST", cuerpo: { confirmar: false } }),
    cerrar: () => pedir("finalizar.php", { metodo: "POST", cuerpo: { confirmar: true } }),
    descartar: () => pedir("descartar.php", { metodo: "POST", cuerpo: { confirmar: true } }),
    auditoria: (limite = 200) => pedir(`auditoria.php?limite=${limite}`)
  };
  function mensajeDeError(error) {
    if (error instanceof ApiError) return error.message;
    if (error instanceof Error) return error.message;
    return "Ocurrió un error inesperado.";
  }

  // _trabajo/ajustes-v2/src/main.ts
  var TAMANO_LOTE = 100;
  var ESPERA_AUTOGUARDADO = 700;
  var REFRESCO_MS = 2e4;
  var fmtNumero = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });
  var fmtDinero = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 2 });
  var estado;
  var temporizadorRefresco = null;
  var $ = (selector) => {
    const nodo = document.querySelector(selector);
    if (!nodo) throw new Error(`Falta el nodo ${selector}`);
    return nodo;
  };
  var escapar = (texto) => texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  var AYUDAS = {
    pantalla: "Conteo físico del almacén. Escribes lo que hay realmente y el sistema te muestra la diferencia. Al cerrar el mes, el stock se ajusta con lo que contaste.",
    materiales: "Materiales activos que tiene tu almacén en este momento.",
    contados: "Materiales con conteo capturado. Se guarda solo: no hay botón de guardar.",
    diferencia: "Materiales donde lo contado no coincide con el sistema. Revísalos antes de cerrar.",
    valor_sistema: "Valor del inventario según el sistema: existencias por costo.",
    valor_contado: "Valor del inventario según lo que se ha contado.",
    dif_valor: "Diferencia en pesos entre el sistema y el conteo. Las piezas indican a favor (+) o en contra (−).",
    compartido: "Varias personas pueden contar el mismo almacén y mes a la vez. El renglón es compartido: quien capture al final deja su nombre en «Capturó» y la bitácora guarda cada cambio.",
    en_linea: "Otras personas capturando este mismo conteo ahora mismo.",
    solo_lectura: "Tu usuario puede ver el ajuste, pero no capturar ni cerrar. Pide apoyo a un administrador de almacén.",
    buscar: "Filtra por material, marca, modelo o ID mientras escribes. La tecla / lleva el cursor al buscador.",
    filtros: "Todos: el almacén completo. Pendientes: lo que falta capturar. Con diferencia: solo lo que no cuadra.",
    sello: "Estado del autoguardado: guardando, guardado con hora, o error.",
    bitacora: "Historial de este mes: quién capturó, quién cambió un valor, quién cuadró y quién cerró.",
    conteo: "Escribe la cantidad que contaste (piezas). Deja vacío para no capturar. Se guarda solo al escribir.",
    dif_col: "Lo contado menos el sistema. Verde: cuadra. Ámbar: hay diferencia.",
    capturo: "Quién dejó ese valor y cuándo (hace X minutos).",
    todo_cuadra: "Da por revisados (iguales al sistema) todos los materiales que faltan de capturar. Úsalo al final, cuando el conteo ya está completo.",
    cerrar: "Aplica el ajuste al stock y cierra el mes. Solo se toma lo que está capturado; lo demás queda como está.",
    descartar: "Borra tus capturas de este mes que aún no se han cerrado. No toca lo de otras personas.",
    manual: "Manual del usuario: qué puede hacer cada rol, paso a paso y con preguntas frecuentes."
  };
  var ayuda = (clave) => `<button type="button" class="aj-ayuda" data-ayuda="${clave}" aria-label="Ayuda">?</button>`;
  var tituloMes = (ctx) => {
    var _a, _b;
    const meses = [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre"
    ];
    return `${(_b = meses[((_a = ctx.mes.mes) != null ? _a : 1) - 1]) != null ? _b : "mes"} ${ctx.mes.anio}`;
  };
  function horaCorta(fecha) {
    var _a;
    if (!fecha) return "";
    const partes = fecha.replace("T", " ").split(" ");
    const hora = ((_a = partes[1]) != null ? _a : "").slice(0, 5);
    return hora || "";
  }
  function hace(fecha) {
    if (!fecha) return "";
    const cuando = new Date(fecha.replace(" ", "T")).getTime();
    if (!Number.isFinite(cuando)) return "";
    const minutos = Math.max(0, Math.round((Date.now() - cuando) / 6e4));
    if (minutos < 1) return "ahora";
    if (minutos < 60) return `hace ${minutos} min`;
    const horas = Math.round(minutos / 60);
    if (horas < 24) return `hace ${horas} h`;
    return `hace ${Math.round(horas / 24)} d`;
  }
  function valorFila(fila) {
    const valor = estado.valores.get(fila.id);
    return valor === void 0 ? fila.contado : valor;
  }
  function diferenciaFila(fila) {
    const valor = valorFila(fila);
    if (valor === null) return 0;
    return Math.round((valor - fila.sistema) * 100) / 100;
  }
  function estadoFila(fila) {
    const valor = valorFila(fila);
    if (valor === null) return "pendiente";
    const dif = diferenciaFila(fila);
    if (dif === 0) return "listo";
    return dif > 0 ? "sobra" : "rev";
  }
  var SEMAFORO = {
    pendiente: { texto: "Falta capturar" },
    listo: { texto: "Cuadra con el sistema" },
    sobra: { texto: "Sobra material: revisar" },
    rev: { texto: "Falta material: revisar antes de cerrar" }
  };
  function filasFiltradas() {
    const texto = estado.busqueda.trim().toLowerCase();
    return estado.filas.filter((fila) => {
      if (texto) {
        const pajar = `${fila.descripcion} ${fila.marca} ${fila.modelo} ${fila.id}`.toLowerCase();
        if (!pajar.includes(texto)) return false;
      }
      const marca = estadoFila(fila);
      if (estado.filtro === "pendientes") return marca === "pendiente";
      if (estado.filtro === "diferencias") return marca === "sobra" || marca === "rev";
      return true;
    });
  }
  function quienCapturo(fila) {
    if (valorFila(fila) === null) return "—";
    if (estado.sucios.has(fila.id)) return "Tú · sin guardar";
    if (fila.mio) return `Tú · ${hace(fila.contado_en)}`;
    if (fila.contado_por) return `${fila.contado_por} · ${hace(fila.contado_en)}`;
    return "—";
  }
  function pintarCabecera() {
    const { ctx } = estado;
    const presencia = ctx.presencia.filter((p) => p.id !== ctx.sesion.id);
    const companeras = presencia.length ? presencia.map((p) => escapar(p.nombre)).join(", ") : "";
    $("#aj-cabecera").innerHTML = `
    <div class="aj-cabecera__fila">
      <div>
        <p class="aj-sobre">Administración · Inventarios</p>
        <h1 class="aj-titulo">Ajuste de inventario${ayuda("pantalla")}</h1>
        <p class="aj-sub">Conteo físico de <strong>${escapar(ctx.almacen.nombre)}</strong>
          para <strong>${tituloMes(ctx)}</strong>. Se guarda solo; cierra el mes cuando esté completo.</p>
      </div>
      <div class="aj-cabecera__lado">
        <span class="aj-chip aj-chip--navy">${escapar(ctx.sesion.nombre)} · ${escapar(ctx.sesion.rol)}</span>
        ${ctx.sesion.solo_lectura ? `<span class="aj-chip aj-chip--rojo">Solo lectura${ayuda("solo_lectura")}</span>` : ""}
        ${companeras ? `<span class="aj-chip aj-chip--verde">En línea: ${companeras}${ayuda("en_linea")}</span>` : ""}
        <button type="button" class="aj-boton aj-boton--fantasma aj-boton--chico" id="aj-manual" data-ayuda="manual">Manual</button>
      </div>
    </div>`;
  }
  function pintarKpis() {
    const { ctx } = estado;
    const k = ctx.kpis;
    const partes = [
      ["Materiales", fmtNumero.format(k.materiales), "en el almacén", false, "materiales"],
      ["Contados", `${fmtNumero.format(k.contados)}`, `${k.porcentaje.toFixed(0)}% del total`, false, "contados"],
      ["Con diferencia", fmtNumero.format(k.con_diferencia), k.con_diferencia ? "por revisar" : "todo cuadra", k.con_diferencia > 0, "diferencia"],
      ["Valor del sistema", fmtDinero.format(k.valor_sistema), "según sistema", false, "valor_sistema"],
      ["Valor contado", fmtDinero.format(k.valor_contado), "según conteo", false, "valor_contado"],
      [
        "Diferencia",
        fmtDinero.format(k.dif_valor),
        Math.abs(k.dif_valor) < 5e-3 ? "cuadra" : `${k.dif_piezas > 0 ? "+" : ""}${fmtNumero.format(k.dif_piezas)} piezas`,
        Math.abs(k.dif_valor) >= 5e-3,
        "dif_valor"
      ]
    ];
    $("#aj-kpis").innerHTML = partes.map(([titulo, valor, nota, alerta, clave]) => `
    <div class="aj-kpi">
      <span class="aj-kpi__titulo">${titulo}${ayuda(clave)}</span>
      <strong class="aj-kpi__valor${alerta ? " es-alerta" : clave === "dif_valor" ? " es-bien" : ""}">${valor}</strong>
      <span class="aj-kpi__nota">${nota}</span>
    </div>`).join("");
    const progreso = Math.max(0, Math.min(100, k.porcentaje));
    $("#aj-progreso").innerHTML = `
    <div class="aj-barra"><span style="width:${progreso.toFixed(1)}%"></span></div>
    <span class="aj-progreso__texto">${fmtNumero.format(k.contados)} de ${fmtNumero.format(k.materiales)} capturados</span>
    ${k.personas > 1 ? `<span class="aj-progreso__texto aj-suave">· ${k.personas} personas en este conteo</span>` : ""}
    ${ctx.ultimo_ajuste ? `<span class="aj-progreso__texto aj-suave">· último cierre: ${escapar(ctx.ultimo_ajuste)}</span>` : ""}`;
  }
  function pintarAvisos() {
    const avisos = [];
    if (estado.ctx.sesion.solo_lectura) {
      avisos.push("Tu usuario está en <strong>solo lectura</strong>: puedes revisar, pero no capturar ni cerrar.");
    }
    if (!estado.ctx.bitacora) {
      avisos.push("La bitácora todavía no está instalada (falta la migración 12). Todo lo demás funciona normal.");
    }
    const otras = estado.ctx.presencia.filter((p) => p.id !== estado.ctx.sesion.id);
    if (otras.length > 0) {
      const nombres = otras.map((p) => `${escapar(p.nombre)} (${p.capturas} capturas)`).join(", ");
      avisos.push(`También está capturando: <strong>${nombres}</strong>. El conteo es compartido: lo que ella/él guarde aparece aquí solo.${ayuda("compartido")}`);
    }
    const bloque = $("#aj-avisos");
    bloque.innerHTML = avisos.map((texto) => `<div class="aj-aviso">${texto}</div>`).join("");
  }
  function pintarSello() {
    const nodo = document.querySelector("#aj-sello");
    if (!nodo) return;
    const textos = {
      sin_cambios: "Sin cambios",
      guardando: "Guardando…",
      guardado: "Guardado",
      error: "No se pudo guardar"
    };
    nodo.textContent = estado.sello === "guardado" && estado.selloHora ? `Guardado · ${estado.selloHora}` : textos[estado.sello];
    nodo.className = `aj-sello aj-sello--${estado.sello}`;
  }
  function pintarTabla(reiniciar) {
    if (reiniciar) estado.limite = TAMANO_LOTE;
    const visibles = filasFiltradas();
    const cuerpo = $("#aj-cuerpo");
    const envoltura = document.querySelector(".aj-tabla-envoltura");
    const scroll = envoltura ? envoltura.scrollTop : 0;
    const total = Math.min(visibles.length, estado.limite);
    const bloque = visibles.slice(0, total);
    cuerpo.innerHTML = bloque.map((fila) => {
      const valor = valorFila(fila);
      const dif = diferenciaFila(fila);
      const estadoActual = estadoFila(fila);
      const semaforo = SEMAFORO[estadoActual];
      const claseValor = estadoActual === "sobra" ? " es-malo" : estadoActual === "listo" ? " es-bien" : "";
      const captura = valor === null ? "" : String(valor);
      const difTexto = valor === null ? "—" : `${dif > 0 ? "+" : ""}${fmtNumero.format(dif)}`;
      const autor = quienCapturo(fila);
      return `
      <tr class="aj-fila aj-fila--${estadoActual}">
        <td class="aj-celda-semaforo"><span class="aj-semaforo aj-semaforo--${estadoActual}"
          title="${semaforo.texto}" aria-label="${semaforo.texto}"></span></td>
        <td class="aj-celda-id">${fila.id}</td>
        <td class="aj-celda-material">
          <span class="aj-nombre">${escapar(fila.descripcion)}</span>
          <span class="aj-detalle">${escapar([fila.marca, fila.modelo, fila.unidad].filter(Boolean).join(" · "))}</span>
        </td>
        <td class="aj-celda-num">${fmtNumero.format(fila.sistema)}</td>
        <td class="aj-celda-num aj-suave">${fmtDinero.format(fila.costo)}</td>
        <td class="aj-celda-captura">
          <input class="aj-captura${claseValor}" data-id="${fila.id}" type="number" inputmode="decimal"
                 min="0" step="1" value="${captura}" placeholder="—" ${estado.ctx.sesion.solo_lectura ? "disabled" : ""}>
        </td>
        <td class="aj-celda-dif">${difTexto}</td>
        <td class="aj-celda-autor"><span class="aj-autor${fila.mio && !estado.sucios.has(fila.id) ? " aj-autor--mio" : ""}">${escapar(autor)}</span></td>
      </tr>`;
    }).join("");
    if (envoltura) envoltura.scrollTop = scroll;
    const pie = $("#aj-mas");
    if (total < visibles.length) {
      pie.innerHTML = `<button class="aj-boton aj-boton--fantasma" id="aj-cargar-mas" type="button">
        Mostrar ${Math.min(TAMANO_LOTE, visibles.length - total)} más
        <span class="aj-suave">(${fmtNumero.format(total)} de ${fmtNumero.format(visibles.length)})</span>
      </button>`;
      $("#aj-cargar-mas").addEventListener("click", () => {
        estado.limite += TAMANO_LOTE;
        pintarTabla(false);
      });
    } else {
      pie.innerHTML = visibles.length === 0 ? '<p class="aj-vacio">No hay materiales que coincidan con el filtro.</p>' : `<p class="aj-suave aj-centro">${fmtNumero.format(visibles.length)} material(es) en la vista</p>`;
    }
    $("#aj-contador-vista").textContent = fmtNumero.format(visibles.length);
  }
  function pintarLeyenda() {
    const conteo = { pendiente: 0, listo: 0, sobra: 0, rev: 0 };
    for (const fila of estado.filas) conteo[estadoFila(fila)] += 1;
    const bloque = document.querySelector("#aj-leyenda");
    if (!bloque) return;
    const orden = [
      ["rev", "Por revisar"],
      ["sobra", "En proceso"],
      ["listo", "Listos"],
      ["pendiente", "Pendientes"]
    ];
    bloque.innerHTML = orden.map(([clave, texto]) => `
    <span class="aj-leyenda__item" title="${SEMAFORO[clave].texto}">
      <span class="aj-semaforo aj-semaforo--${clave}"></span>${texto}
      <strong>${fmtNumero.format(conteo[clave])}</strong>
    </span>`).join("");
  }
  function pintarSegmentos() {
    document.querySelectorAll("[data-filtro]").forEach((boton) => {
      boton.classList.toggle("es-activo", boton.dataset.filtro === estado.filtro);
    });
  }
  function pintarTodo() {
    pintarCabecera();
    pintarKpis();
    pintarAvisos();
    pintarSello();
    pintarSegmentos();
    pintarLeyenda();
    pintarTabla(true);
    actualizarBotones();
  }
  function actualizarBotones() {
    const soloLectura = estado.ctx.sesion.solo_lectura;
    const ocupado = estado.ocupado || estado.guardando;
    const cerrar = document.querySelector("#aj-cerrar");
    if (cerrar) cerrar.disabled = soloLectura || ocupado || estado.ctx.kpis.contados === 0;
    const cuadra = document.querySelector("#aj-cuadra");
    if (cuadra) {
      cuadra.disabled = soloLectura || ocupado || estado.ctx.kpis.pendientes === 0;
      cuadra.textContent = estado.ctx.kpis.pendientes > 0 ? `Todo cuadra (${fmtNumero.format(estado.ctx.kpis.pendientes)})` : "Todo cuadrado";
    }
    const descartar = document.querySelector("#aj-descartar");
    if (descartar) descartar.disabled = soloLectura || ocupado;
  }
  function leerEntrada(entrada) {
    const texto = entrada.value.trim();
    if (texto === "") return null;
    const numero = Number(texto.replace(",", "."));
    return Number.isFinite(numero) && numero >= 0 ? Math.round(numero * 100) / 100 : null;
  }
  function alEscribir(evento) {
    var _a;
    const entrada = evento.target;
    if (!entrada.classList.contains("aj-captura")) return;
    const id = Number(entrada.dataset.id);
    const fila = estado.filas.find((f) => f.id === id);
    if (!fila || estado.ctx.sesion.solo_lectura) return;
    const valor = leerEntrada(entrada);
    estado.valores.set(id, valor);
    estado.sucios.add(id);
    estado.sello = "sin_cambios";
    if (valor !== null) entrada.value = String(valor);
    const dif = diferenciaFila(fila);
    const filaHtml = entrada.closest("tr");
    const celdaDif = filaHtml == null ? void 0 : filaHtml.querySelector(".aj-celda-dif");
    if (celdaDif) celdaDif.textContent = valor === null ? "—" : `${dif > 0 ? "+" : ""}${fmtNumero.format(dif)}`;
    const autor = filaHtml == null ? void 0 : filaHtml.querySelector(".aj-autor");
    if (autor) {
      autor.textContent = valor === null ? (_a = fila.contado_por) != null ? _a : "—" : "Tú · sin guardar";
      autor.classList.remove("aj-autor--mio");
    }
    entrada.classList.toggle("es-malo", valor !== null && dif !== 0);
    entrada.classList.toggle("es-bien", valor !== null && dif === 0);
    pintarSello();
    programarGuardado();
  }
  function programarGuardado() {
    if (estado.ctx.sesion.solo_lectura) return;
    if (estado.temporizador !== null) window.clearTimeout(estado.temporizador);
    estado.temporizador = window.setTimeout(() => {
      estado.temporizador = null;
      void guardarPendientes("captura", true);
    }, ESPERA_AUTOGUARDADO);
  }
  async function guardarPendientes(motivo, silencioso) {
    if (estado.guardando || estado.sucios.size === 0 || estado.ctx.sesion.solo_lectura) return;
    const items = [...estado.sucios].map((id) => {
      var _a;
      return {
        id,
        valor: (_a = estado.valores.get(id)) != null ? _a : null
      };
    });
    estado.guardando = true;
    estado.sello = "guardando";
    pintarSello();
    actualizarBotones();
    try {
      const resultado = await api.guardar(items, motivo);
      items.forEach((item) => {
        estado.sucios.delete(item.id);
        const fila = estado.filas.find((f) => f.id === item.id);
        if (!fila) return;
        fila.contado = item.valor;
        fila.contado_por = estado.ctx.sesion.nombre;
        fila.contado_por_id = estado.ctx.sesion.id;
        fila.contado_en = (/* @__PURE__ */ new Date()).toISOString().slice(0, 19).replace("T", " ");
        fila.mio = true;
        estado.valores.delete(item.id);
        estado.firmas.set(item.id, `${fila.contado}|${fila.contado_en}`);
      });
      estado.ctx.kpis = resultado.kpis;
      estado.ctx.presencia = resultado.presencia;
      estado.sello = "guardado";
      estado.selloHora = (/* @__PURE__ */ new Date()).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
      estado.guardando = false;
      pintarKpis();
      pintarAvisos();
      pintarSello();
      pintarTabla(false);
      actualizarBotones();
      if (!silencioso) avisar(`${resultado.guardados} material(es) guardados.`, "exito");
    } catch (error) {
      estado.sello = "error";
      estado.guardando = false;
      pintarSello();
      actualizarBotones();
      avisar(mensajeDeError(error), "error");
    }
  }
  function pedirTodoCuadra() {
    if (estado.ocupado || estado.ctx.sesion.solo_lectura) return;
    const pendientes = estado.filas.filter((f) => valorFila(f) === null && !estado.sucios.has(f.id));
    if (pendientes.length === 0) {
      avisar("No queda ningún material pendiente.", "info");
      return;
    }
    abrirModal(
      "Poner “todo cuadra”",
      `<p>Se llenarán <strong>${fmtNumero.format(pendientes.length)}</strong> material(es) pendientes
       con el stock del sistema, como si el conteo físico hubiera coincidido.</p>
     <p class="aj-suave">Los materiales que ya capturaste (tú o alguien más) no se tocan.</p>`,
      [
        { texto: "Volver", alHacer: cerrarModal },
        { texto: "Sí, todo cuadra", principal: true, alHacer: () => {
          void ejecutarTodoCuadra(pendientes);
        } }
      ]
    );
  }
  async function ejecutarTodoCuadra(pendientes) {
    estado.ocupado = true;
    actualizarBotones();
    const items = pendientes.map((fila) => ({ id: fila.id, valor: fila.sistema }));
    try {
      const resultado = await api.guardar(items, "todo_cuadra");
      estado.ctx.kpis = resultado.kpis;
      estado.ctx.presencia = resultado.presencia;
      avisar(`${resultado.guardados} material(es) quedaron en “todo cuadra”.`, "exito");
      await recargarFilas();
      pintarKpis();
      pintarAvisos();
      pintarTabla(true);
    } catch (error) {
      avisar(mensajeDeError(error), "error");
    } finally {
      estado.ocupado = false;
      actualizarBotones();
    }
  }
  function abrirModal(titulo, cuerpo, acciones) {
    const modal = $("#aj-modal");
    modal.querySelector("#aj-modal-titulo").textContent = titulo;
    modal.querySelector("#aj-modal-cuerpo").innerHTML = cuerpo;
    modal.querySelector("#aj-modal-acciones").innerHTML = acciones.map((accion, indice) => `
    <button type="button" class="aj-boton${accion.principal ? " aj-boton--principal" : ""}${accion.peligro ? " aj-boton--peligro" : ""}"
            data-modal="${indice}">${escapar(accion.texto)}</button>`).join("");
    modal.hidden = false;
    modal.querySelectorAll("[data-modal]").forEach((boton) => {
      boton.addEventListener("click", () => {
        const accion = acciones[Number(boton.dataset.modal)];
        modal.hidden = true;
        accion == null ? void 0 : accion.alHacer();
      });
    });
    modal.querySelector("#aj-modal-cerrar").onclick = () => {
      modal.hidden = true;
    };
  }
  function cerrarModal() {
    const modal = document.querySelector("#aj-modal");
    if (modal) modal.hidden = true;
  }
  var ayudaVisible = null;
  function mostrarAyuda(disparador) {
    var _a;
    const clave = (_a = disparador.dataset.ayuda) != null ? _a : "";
    const texto = AYUDAS[clave];
    const tip = document.querySelector("#aj-tip");
    if (!texto || !tip) return;
    ayudaVisible = disparador;
    tip.innerHTML = texto;
    tip.classList.add("es-visible");
    const caja = disparador.getBoundingClientRect();
    const ancho = tip.offsetWidth;
    const alto = tip.offsetHeight;
    const margen = 8;
    let x = caja.left + caja.width / 2 - ancho / 2;
    x = Math.max(margen, Math.min(x, window.innerWidth - ancho - margen));
    let y = caja.top - alto - margen;
    if (y < margen) y = caja.bottom + margen;
    tip.style.left = `${Math.round(x)}px`;
    tip.style.top = `${Math.round(y)}px`;
  }
  function ocultarAyuda() {
    const tip = document.querySelector("#aj-tip");
    if (tip) tip.classList.remove("es-visible");
    ayudaVisible = null;
  }
  function abrirManual() {
    const srcdoc = window.AJ_MANUAL_SRCDOC;
    if (typeof srcdoc === "string" && srcdoc.trim()) {
      const ventana = window.open("", "_blank");
      if (ventana) {
        ventana.document.open();
        ventana.document.write(srcdoc);
        ventana.document.close();
        return;
      }
    }
    const embebido = window.AJ_MANUAL_HTML;
    if (typeof embebido === "string" && embebido.trim()) {
      abrirModal(
        "Manual del ajuste de inventario",
        `<div class="aj-manual-html">${embebido}</div>`,
        [{ texto: "Entendido", principal: true, alHacer: () => void 0 }]
      );
      return;
    }
    window.open("manual_ajustes.html", "_blank", "noopener");
  }
  function filaDetalle(detalle) {
    const signo = detalle.dif_piezas > 0 ? "+" : "";
    return `<tr>
      <td class="aj-celda-id">${detalle.id}</td>
      <td class="aj-celda-num">${fmtNumero.format(detalle.anterior)}</td>
      <td class="aj-celda-num">${fmtNumero.format(detalle.nuevo)}</td>
      <td class="aj-celda-num es-malo">${signo}${fmtNumero.format(detalle.dif_piezas)}</td>
      <td class="aj-celda-num">${fmtDinero.format(detalle.dif_valor)}</td>
    </tr>`;
  }
  function bloquePersonas(anticipo) {
    const personas = anticipo.resumen.personas;
    if (personas.length === 0) return "";
    return `<p class="aj-suave">Capturas de: ${personas.map((p) => `<strong>${escapar(p.nombre)}</strong> (${fmtNumero.format(p.materiales)})`).join(" · ")}</p>`;
  }
  async function pedirCierre() {
    if (estado.ocupado) return;
    if (estado.sucios.size > 0) {
      await guardarPendientes("captura", true);
      if (estado.sucios.size > 0) return;
    }
    estado.ocupado = true;
    actualizarBotones();
    try {
      const anticipo = await api.anticipo();
      const resumen = anticipo.resumen;
      const detalle = anticipo.detalle.map(filaDetalle).join("");
      const pendientesTexto = resumen.pendientes > 0 ? `<p class="aj-aviso aj-aviso--ambar">Quedan <strong>${fmtNumero.format(resumen.pendientes)}</strong> materiales sin contar:
         su stock <strong>no se ajusta</strong>. Si deben quedar igual, usa antes “Todo cuadra”.</p>` : "";
      abrirModal(
        "Cerrar el mes",
        `<p>Esto aplica el conteo al stock de <strong>${escapar(estado.ctx.almacen.nombre)}</strong> y cierra el mes.</p>
       <div class="aj-resumen">
         <div><span>Materiales</span><strong>${fmtNumero.format(resumen.materiales)}</strong></div>
         <div><span>Con diferencia</span><strong class="${resumen.con_diferencia ? "es-alerta" : ""}">${fmtNumero.format(resumen.con_diferencia)}</strong></div>
         <div><span>Diferencia en piezas</span><strong>${resumen.dif_piezas > 0 ? "+" : ""}${fmtNumero.format(resumen.dif_piezas)}</strong></div>
         <div><span>Diferencia en valor</span><strong>${fmtDinero.format(resumen.dif_valor)}</strong></div>
       </div>
       ${bloquePersonas(anticipo)}
       ${detalle ? `<p class="aj-suave">Mayores diferencias:</p>
         <div class="aj-tabla-envoltura aj-tabla-envoltura--modal"><table class="aj-tabla-detalle"><thead><tr>
           <th>ID</th><th>Antes</th><th>Contado</th><th>Dif.</th><th>Valor</th>
         </tr></thead><tbody>${detalle}</tbody></table></div>` : ""}
       ${pendientesTexto}
       <p class="aj-aviso aj-aviso--ambar">El cierre <strong>no se puede deshacer</strong>. Revisa las diferencias antes de continuar.</p>`,
        [
          { texto: "Volver", alHacer: cerrarModal },
          { texto: "Sí, cerrar mes", principal: true, alHacer: () => {
            void ejecutarCierre();
          } }
        ]
      );
    } catch (error) {
      avisar(mensajeDeError(error), "error");
    } finally {
      estado.ocupado = false;
      actualizarBotones();
    }
  }
  async function ejecutarCierre() {
    if (estado.ocupado) return;
    estado.ocupado = true;
    actualizarBotones();
    try {
      const resultado = await api.cerrar();
      const personas = resultado.personas.length ? `<p class="aj-suave">Capturas de: ${resultado.personas.map((p) => `<strong>${escapar(p.nombre)}</strong> (${fmtNumero.format(p.materiales)})`).join(" · ")}</p>` : "";
      abrirModal(
        "Mes cerrado",
        `<p>Se ajustaron <strong>${fmtNumero.format(resultado.materiales)}</strong> materiales
        (${resultado.dif_piezas > 0 ? "+" : ""}${fmtNumero.format(resultado.dif_piezas)} piezas,
        ${fmtDinero.format(resultado.dif_valor)}).</p>
       ${personas}
       <p class="aj-suave">El stock ya refleja el conteo. En cuanto haya un movimiento nuevo se abre el conteo siguiente.</p>`,
        [{ texto: "Entendido", principal: true, alHacer: () => location.reload() }]
      );
      avisar("Mes cerrado y aplicado al stock.", "exito");
    } catch (error) {
      avisar(mensajeDeError(error), "error");
    } finally {
      estado.ocupado = false;
      actualizarBotones();
    }
  }
  function pedirDescarte() {
    if (estado.ocupado || estado.ctx.sesion.solo_lectura) return;
    abrirModal(
      "Descartar mis capturas",
      `<p>Se borrarán <strong>solo tus capturas sin cerrar</strong> de este almacén y mes.</p>
     <p class="aj-suave">Lo que capturó otra persona y lo que ya está en el historial no se toca.</p>`,
      [
        { texto: "Volver", alHacer: cerrarModal },
        {
          texto: "Sí, descartar",
          peligro: true,
          alHacer: () => {
            void (async () => {
              estado.ocupado = true;
              actualizarBotones();
              try {
                const resultado = await api.descartar();
                avisar(`Se descartaron ${resultado.descartadas} captura(s).`, "exito");
                estado.ctx.kpis = resultado.kpis;
                estado.valores.clear();
                estado.sucios.clear();
                await recargarFilas();
                pintarKpis();
                pintarTabla(true);
              } catch (error) {
                avisar(mensajeDeError(error), "error");
              } finally {
                estado.ocupado = false;
                actualizarBotones();
              }
            })();
          }
        }
      ]
    );
  }
  function pintarAuditoria(datos) {
    var _a, _b;
    const caja = $("#aj-auditoria-cuerpo");
    if (!datos.disponible) {
      caja.innerHTML = `<p class="aj-vacio">${escapar((_a = datos.nota) != null ? _a : "La bitácora no está disponible todavía.")}</p>`;
      return;
    }
    const totales = Object.entries((_b = datos.totales) != null ? _b : {}).map(([clave, n]) => {
      var _a2, _b2;
      return `<span class="aj-chip">${escapar((_b2 = (_a2 = datos.acciones) == null ? void 0 : _a2[clave]) != null ? _b2 : clave)}: ${n}</span>`;
    }).join(" ");
    const filas = datos.movimientos.map((m) => {
      const valores = m.anterior === null && m.nuevo === null ? "" : `<span class="aj-auditoria__valores">${m.anterior === null ? "—" : fmtNumero.format(m.anterior)} → ${m.nuevo === null ? "—" : fmtNumero.format(m.nuevo)}</span>`;
      return `<li class="aj-auditoria__fila">
        <span class="aj-auditoria__hora">${horaCorta(m.fecha)}</span>
        <span class="aj-auditoria__quien">${escapar(m.nombre)}</span>
        <span class="aj-auditoria__accion aj-auditoria__accion--${m.accion}">${escapar(m.accion_texto)}</span>
        <span class="aj-auditoria__material">${escapar(m.descripcion)}</span>
        ${valores}
      </li>`;
    }).join("");
    caja.innerHTML = `
    <div class="aj-auditoria__totales">${totales || '<span class="aj-suave">Sin movimientos este mes.</span>'}</div>
    ${filas ? `<ul class="aj-auditoria__lista">${filas}</ul>` : '<p class="aj-vacio">Sin movimientos este mes.</p>'}`;
  }
  async function abrirAuditoria() {
    const caja = $("#aj-auditoria");
    caja.hidden = false;
    estado.auditoriaAbierta = true;
    $("#aj-auditoria-cuerpo").innerHTML = '<p class="aj-vacio">Cargando bitácora…</p>';
    try {
      const datos = await api.auditoria();
      pintarAuditoria(datos);
    } catch (error) {
      $("#aj-auditoria-cuerpo").innerHTML = `<p class="aj-vacio">${escapar(mensajeDeError(error))}</p>`;
    }
  }
  function cerrarAuditoria() {
    const caja = document.querySelector("#aj-auditoria");
    if (caja) caja.hidden = true;
    estado.auditoriaAbierta = false;
  }
  async function recargarFilas() {
    const listado = await api.listar();
    const avisos = [];
    listado.filas.forEach((nueva) => {
      var _a;
      const vieja = estado.filas.find((f) => f.id === nueva.id);
      if (!vieja) return;
      const firmaNueva = `${nueva.contado}|${nueva.contado_en}`;
      const firmaVieja = estado.firmas.get(nueva.id);
      if (!estado.sucios.has(nueva.id)) {
        if (firmaVieja !== void 0 && firmaVieja !== firmaNueva && nueva.contado_por_id !== estado.ctx.sesion.id) {
          avisos.push((_a = nueva.contado_por) != null ? _a : "Alguien");
        }
        vieja.contado = nueva.contado;
        vieja.contado_por = nueva.contado_por;
        vieja.contado_por_id = nueva.contado_por_id;
        vieja.contado_en = nueva.contado_en;
        vieja.mio = nueva.mio;
        estado.firmas.set(nueva.id, firmaNueva);
      }
    });
    estado.filas = listado.filas.map((nueva) => {
      const actual = estado.filas.find((f) => f.id === nueva.id);
      return actual != null ? actual : nueva;
    });
    if (avisos.length > 0) {
      const nombres = [...new Set(avisos)];
      avisar(`${nombres.join(", ")} actualizó ${avisos.length} material(es).`, "info");
    }
  }
  async function refrescar() {
    if (document.hidden || estado.ocupado || estado.guardando) return;
    try {
      const [contexto] = await Promise.all([api.contexto(), recargarFilas()]);
      estado.ctx = contexto;
      pintarKpis();
      pintarAvisos();
      pintarCabecera();
      actualizarBotones();
      const enfocado = document.activeElement;
      const escribiendo = enfocado instanceof HTMLInputElement && enfocado.classList.contains("aj-captura");
      if (!escribiendo) pintarTabla(false);
      if (estado.auditoriaAbierta) void abrirAuditoria();
    } catch (e) {
    }
  }
  function programarRefresco() {
    if (temporizadorRefresco !== null) window.clearInterval(temporizadorRefresco);
    temporizadorRefresco = window.setInterval(() => {
      void refrescar();
    }, REFRESCO_MS);
  }
  function avisar(texto, tipo = "info") {
    const contenedor = $("#aj-toasts");
    const nodo = document.createElement("div");
    nodo.className = `aj-toast aj-toast--${tipo}`;
    nodo.textContent = texto;
    contenedor.appendChild(nodo);
    setTimeout(() => nodo.classList.add("es-visible"), 10);
    setTimeout(() => {
      nodo.classList.remove("es-visible");
      setTimeout(() => nodo.remove(), 250);
    }, 4200);
  }
  function conectarEventos() {
    $("#aj-buscar").addEventListener("input", (evento) => {
      estado.busqueda = evento.target.value;
      pintarTabla(true);
    });
    document.querySelectorAll("[data-filtro]").forEach((boton) => {
      boton.addEventListener("click", () => {
        var _a;
        estado.filtro = (_a = boton.dataset.filtro) != null ? _a : "todos";
        pintarSegmentos();
        pintarTabla(true);
      });
    });
    $("#aj-cuerpo").addEventListener("input", alEscribir);
    $("#aj-cuerpo").addEventListener("focusout", (evento) => {
      const entrada = evento.target;
      if (!(entrada instanceof HTMLInputElement) || !entrada.classList.contains("aj-captura")) return;
      if (estado.temporizador !== null) {
        window.clearTimeout(estado.temporizador);
        estado.temporizador = null;
      }
      if (estado.sucios.size > 0) void guardarPendientes("captura", true);
    });
    $("#aj-cuerpo").addEventListener("keydown", (evento) => {
      const entrada = evento.target;
      if (!(entrada instanceof HTMLInputElement) || !entrada.classList.contains("aj-captura")) return;
      if (evento.key !== "Enter") return;
      evento.preventDefault();
      const entradas = [...document.querySelectorAll("#aj-cuerpo .aj-captura:not([disabled])")];
      const siguiente = entradas[entradas.indexOf(entrada) + 1];
      if (siguiente) {
        siguiente.focus();
        siguiente.select();
      }
    });
    $("#aj-cuadra").addEventListener("click", pedirTodoCuadra);
    $("#aj-cerrar").addEventListener("click", () => {
      void pedirCierre();
    });
    $("#aj-descartar").addEventListener("click", pedirDescarte);
    $("#aj-bitacora").addEventListener("click", () => {
      void abrirAuditoria();
    });
    $("#aj-auditoria-cerrar").addEventListener("click", cerrarAuditoria);
    $("#aj-auditoria-refrescar").addEventListener("click", () => {
      void abrirAuditoria();
    });
    document.addEventListener("click", (evento) => {
      const objetivos = evento.target.closest("#aj-manual, [data-manual]");
      if (objetivos) abrirManual();
    });
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape") {
        ocultarAyuda();
        cerrarModal();
        cerrarAuditoria();
        return;
      }
      const destino = evento.target;
      const escribiendo = destino instanceof HTMLInputElement || destino instanceof HTMLTextAreaElement;
      if (evento.key === "/" && !escribiendo) {
        evento.preventDefault();
        $("#aj-buscar").focus();
      }
    });
    document.addEventListener("pointerover", (evento) => {
      const disparador = evento.target.closest("[data-ayuda]");
      if (disparador) mostrarAyuda(disparador);
    });
    document.addEventListener("pointerout", (evento) => {
      const disparador = evento.target.closest("[data-ayuda]");
      if (disparador && disparador === ayudaVisible) ocultarAyuda();
    });
    document.addEventListener("focusin", (evento) => {
      const disparador = evento.target.closest("[data-ayuda]");
      if (disparador) mostrarAyuda(disparador);
    });
    document.addEventListener("focusout", () => ocultarAyuda());
    document.addEventListener("scroll", () => ocultarAyuda(), true);
    window.addEventListener("resize", () => ocultarAyuda());
    window.addEventListener("beforeunload", (evento) => {
      if (estado.sucios.size > 0) {
        eventual(evento);
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !estado.guardando && !estado.sucios.size) void refrescar();
    });
  }
  function eventual(evento) {
    evento.preventDefault();
    evento.returnValue = "";
  }
  function pintarEsqueleto() {
    const app = $("#aj-app");
    app.innerHTML = `
    <section class="aj-panel">
      <div id="aj-cabecera"></div>
      <div class="aj-kpis" id="aj-kpis"></div>
      <div id="aj-avisos"></div>
      <div class="aj-progreso" id="aj-progreso"></div>
    </section>

    <section class="aj-panel aj-panel--tabla">
      <div class="aj-toolbar">
        <label class="aj-buscador">
          <span class="aj-buscador__icono" aria-hidden="true">⌕</span>
          <input id="aj-buscar" type="search" placeholder="Buscar por material, marca, modelo o ID" autocomplete="off">
          <kbd>/</kbd>
        </label>${ayuda("buscar")}
        <div class="aj-segmentos" role="tablist">
          <button type="button" data-filtro="todos" class="es-activo">Todos</button>
          <button type="button" data-filtro="pendientes">Pendientes</button>
          <button type="button" data-filtro="diferencias">Con diferencia</button>
        </div>${ayuda("filtros")}
        <div class="aj-toolbar__meta">
          <span id="aj-sello" class="aj-sello aj-sello--sin_cambios">Sin cambios</span>${ayuda("sello")}
          <span><span id="aj-contador-vista">0</span> en vista</span>
          <button type="button" class="aj-boton aj-boton--fantasma aj-boton--chico" id="aj-bitacora" data-ayuda="bitacora">Bitácora</button>
        </div>
      </div>

      <div id="aj-leyenda" class="aj-leyenda"></div>

      <div class="aj-tabla-envoltura">
        <table class="aj-tabla">
          <colgroup>
            <col class="aj-col-semaforo">
            <col class="aj-col-id">
            <col>
            <col class="aj-col-num">
            <col class="aj-col-num">
            <col class="aj-col-captura">
            <col class="aj-col-dif">
            <col class="aj-col-autor">
          </colgroup>
          <thead>
            <tr>
              <th class="aj-celda-semaforo" aria-label="Estado"><span class="aj-sr">Estado</span></th>
              <th class="aj-celda-id">ID</th>
              <th>Material</th>
              <th class="aj-celda-num">Sistema</th>
              <th class="aj-celda-num">Costo</th>
              <th class="aj-celda-captura">Conteo físico${ayuda("conteo")}</th>
              <th class="aj-celda-dif">Diferencia${ayuda("dif_col")}</th>
              <th class="aj-celda-autor">Capturó${ayuda("capturo")}</th>
            </tr>
          </thead>
          <tbody id="aj-cuerpo"></tbody>
        </table>
      </div>
      <div id="aj-mas" class="aj-mas"></div>

      <footer class="aj-pie">
        <div class="aj-pie__izq">
          <button type="button" class="aj-boton aj-boton--rojo" id="aj-descartar" data-ayuda="descartar">Descartar mis capturas</button>
        </div>
        <div class="aj-pie__der">
          <button type="button" class="aj-boton aj-boton--verde" id="aj-cuadra" data-ayuda="todo_cuadra">Todo cuadra</button>
          <button type="button" class="aj-boton aj-boton--principal aj-boton--grande" id="aj-cerrar" data-ayuda="cerrar">Cerrar el mes</button>
        </div>
      </footer>
    </section>

    <div class="aj-modal" id="aj-modal" hidden>
      <div class="aj-modal__fondo"></div>
      <div class="aj-modal__caja" role="dialog" aria-modal="true" aria-labelledby="aj-modal-titulo">
        <header class="aj-modal__cabecera">
          <h2 id="aj-modal-titulo"></h2>
          <button type="button" class="aj-modal__cerrar" id="aj-modal-cerrar" aria-label="Cerrar">×</button>
        </header>
        <div class="aj-modal__cuerpo" id="aj-modal-cuerpo"></div>
        <footer class="aj-modal__acciones" id="aj-modal-acciones"></footer>
      </div>
    </div>

    <aside class="aj-auditoria" id="aj-auditoria" hidden>
      <header class="aj-auditoria__cabecera">
        <div>
          <p class="aj-sobre">Bitácora del mes</p>
          <h2 class="aj-auditoria__titulo">Todo lo que pasó</h2>
        </div>
        <div class="aj-auditoria__acciones">
          <button type="button" class="aj-boton aj-boton--fantasma aj-boton--chico" id="aj-auditoria-refrescar">Actualizar</button>
          <button type="button" class="aj-modal__cerrar" id="aj-auditoria-cerrar" aria-label="Cerrar">×</button>
        </div>
      </header>
      <div class="aj-auditoria__cuerpo" id="aj-auditoria-cuerpo"></div>
    </aside>

    <div class="aj-toasts" id="aj-toasts"></div>
    <div class="aj-tip" id="aj-tip" role="tooltip" aria-live="polite"></div>

    <div class="aj-cargando" id="aj-cargando"><span class="aj-spin"></span> Cargando el ajuste de inventario…</div>`;
  }
  async function arrancar() {
    var _a, _b;
    pintarEsqueleto();
    try {
      const [contexto, listado] = await Promise.all([api.contexto(), api.listar()]);
      estado = {
        ctx: contexto,
        filas: listado.filas,
        valores: /* @__PURE__ */ new Map(),
        sucios: /* @__PURE__ */ new Set(),
        filtro: "todos",
        busqueda: "",
        limite: TAMANO_LOTE,
        guardando: false,
        ocupado: false,
        temporizador: null,
        sello: "sin_cambios",
        selloHora: "",
        firmas: new Map(listado.filas.map((f) => [f.id, `${f.contado}|${f.contado_en}`])),
        auditoriaAbierta: false
      };
      $("#aj-cargando").remove();
      const app = $("#aj-app");
      (_a = app.querySelector(".aj-cargando")) == null ? void 0 : _a.remove();
      conectarEventos();
      pintarTodo();
      programarRefresco();
    } catch (error) {
      (_b = $("#aj-cargando")) == null ? void 0 : _b.remove();
      const app = $("#aj-app");
      app.innerHTML = `<section class="aj-panel aj-panel--error">
        <h1>No se pudo abrir el ajuste</h1>
        <p>${escapar(mensajeDeError(error))}</p>
        <button class="aj-boton aj-boton--principal" onclick="location.reload()">Reintentar</button>
      </section>`;
    }
  }
  void arrancar();
})();
//# sourceMappingURL=ajustes_inv_v2.js.map
