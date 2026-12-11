class classMenuPersonalizado extends HTMLElement {
  static get observedAttributes() { return ["ruta"]; }

    attributeChangedCallback(name, oldVal, newVal) {
        if (name === "ruta") this.cargar(newVal);
    }

    async cargar(ruta) {
        const html = await fetch(ruta).then(r => r.text());
          this.innerHTML = html;
        const img = this.querySelector(".imagenPrincipal");
        const ROOT = location.origin + "/SIAM";

        if (img) {
            img.src = new URL("images/Logo_pass_bueno.svg", ROOT + "/").href;
        }
         const tooltipTriggerLis = document.querySelectorAll('[data-bs-toggle="tooltip"]');
        tooltipTriggerLis.forEach(el => {
        new bootstrap.Tooltip(el);
});
        await this.pintar_usuario();
    }

    /**
     * Inserta una segunda fila DEBAJO del encabezado (logo SIAM + logo Pass):
     *   Sesión  Hola, <Nombre>  [ROL]        Almacén activo  [selector]
     * Los estilos se inyectan desde aquí para que la barra se vea igual en
     * todas las pantallas, aunque no carguen styles/style_menu.css.
     */
    async pintar_usuario() {
        const encabezado = this.querySelector(".encabezado");
        if (!encabezado) return;
        if (this.querySelector(".barra_sesion")) return;

        let datos;
        try {
            const respuesta = await fetch(`${location.origin}/SIAM/php/query_general/sesion_resumen.php`, {
                credentials: "same-origin"
            });
            if (!respuesta.ok) return;
            datos = await respuesta.json();
        } catch (error) {
            return; // sin sesión o sin red: la barra se queda como estaba
        }
        if (!datos || !datos.nombre) return;

        this.injectar_estilos();

        const barra = document.createElement("div");
        barra.className = "barra_sesion";
        barra.title = `Usuario: ${datos.nombre} | Rol: ${datos.rol} | Almacenes: ${datos.almacenes}`;

        // --- izquierda: sesión + rol ---
        const grupoSesion = document.createElement("div");
        grupoSesion.className = "bs_grupo";

        const etiquetaSesion = document.createElement("span");
        etiquetaSesion.className = "bs_label";
        etiquetaSesion.textContent = "Sesión";

        const saludo = document.createElement("span");
        saludo.className = "header_saludo";
        saludo.innerHTML = `Hola, <strong class="header_nombre"></strong>`;
        saludo.querySelector(".header_nombre").textContent = datos.nombre;

        const rol = document.createElement("span");
        rol.className = "header_rol";
        rol.textContent = datos.rol || "";
        rol.dataset.nivel = datos.nivel;

        grupoSesion.appendChild(etiquetaSesion);
        grupoSesion.appendChild(saludo);
        grupoSesion.appendChild(rol);

        // --- derecha: almacén activo ---
        const grupoAlmacen = document.createElement("div");
        grupoAlmacen.className = "bs_grupo bs_grupo_almacen";

        const etiquetaAlmacen = document.createElement("span");
        etiquetaAlmacen.className = "bs_label";
        etiquetaAlmacen.textContent = "Almacén activo";

        grupoAlmacen.appendChild(etiquetaAlmacen);
        grupoAlmacen.appendChild(this.crear_selector_almacen(datos));

        barra.appendChild(grupoSesion);
        barra.appendChild(grupoAlmacen);
        encabezado.insertAdjacentElement("afterend", barra);
    }

    /**
     * Selector del almacén de trabajo. Necesario porque las pantallas de
     * conteo, entradas, salidas, gráficas y reportes semanales exigen UN solo
     * almacén en sesión; quien tiene varios veía "Seleccione solo un almacen".
     */
    crear_selector_almacen(datos) {
        const lista = Array.isArray(datos.lista) ? datos.lista : [];
        const activo = String(datos.activo || "");

        if (lista.length <= 1) {
            const fijo = document.createElement("span");
            fijo.className = "header_almacen";
            fijo.textContent = lista.length ? lista[0].nombre : (datos.almacen || "");
            return fijo;
        }

        const select = document.createElement("select");
        select.className = "header_almacen_sel";
        select.title = "Almacén con el que estás trabajando";

        const vacio = document.createElement("option");
        vacio.value = "";
        vacio.textContent = "Elegir almacén…";
        select.appendChild(vacio);

        lista.forEach((a) => {
            const opcion = document.createElement("option");
            opcion.value = String(a.id);
            opcion.textContent = a.nombre;
            if (String(a.id) === activo) opcion.selected = true;
            select.appendChild(opcion);
        });

        const todos = document.createElement("option");
        todos.value = "TODOS";
        todos.textContent = "Todos (solo consulta)";
        if (activo.indexOf(",") > -1) todos.selected = true;
        select.appendChild(todos);

        select.addEventListener("change", async () => {
            const valor = select.value;
            if (!valor) return;
            select.disabled = true;
            try {
                const respuesta = await fetch(`${location.origin}/SIAM/php/sesion/seleccionar_almacen.php`, {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ almacen: valor })
                });
                if (!respuesta.ok) throw new Error("No se pudo cambiar el almacén");
                location.reload();
            } catch (error) {
                select.disabled = false;
                alert("No se pudo cambiar el almacén, intenta de nuevo.");
            }
        });

        return select;
    }

    injectar_estilos() {
        if (document.getElementById("header-usuario-estilos")) return;
        const estilos = document.createElement("style");
        estilos.id = "header-usuario-estilos";
        estilos.textContent = `
            .barra_sesion{
                display:flex; align-items:center; justify-content:space-between;
                gap:14px 20px; flex-wrap:wrap;
                margin:0 0 8px 0;
                padding:7px 18px;
                background:#eef3f9;
                border-top:1px solid #dce3eb;
                border-bottom:1px solid #dce3eb;
                font-family:"Eurostar","Segoe UI",Tahoma,sans-serif;
                font-size:13px; color:#1c2430;
                box-sizing:border-box;
            }
            .barra_sesion .bs_grupo{
                display:flex; align-items:center; gap:10px;
                min-width:0; white-space:nowrap;
            }
            .barra_sesion .bs_label{
                font-size:11px; font-weight:600;
                text-transform:uppercase; letter-spacing:.1em;
                color:#5f6b7a;
            }
            .barra_sesion .header_saludo{ color:#5f6b7a; }
            .barra_sesion .header_saludo strong{ color:#1c2430; font-weight:600; }
            .barra_sesion .header_rol{
                display:inline-block; padding:2px 8px;
                font-size:10.5px; font-weight:700; letter-spacing:.1em;
                text-transform:uppercase;
                background:#eaf1fa; color:#1f4675;
                border:1px solid #cfe0f5;
            }
            .barra_sesion .header_rol[data-nivel="1"]{
                background:#1f4675; color:#fff; border-color:#1f4675;
            }
            .barra_sesion .header_rol[data-nivel="2"]{
                background:#eaf1fa; color:#1f4675; border-color:#1f4675;
            }
            .barra_sesion .header_almacen{
                color:#1c2430; font-weight:600; font-size:13px;
            }
            .barra_sesion .header_almacen_sel{
                height:30px; max-width:270px; padding:0 8px;
                border:1px solid #dce3eb; border-radius:0;
                background:#fff; color:#1c2430;
                font-family:inherit; font-size:13px;
                cursor:pointer;
            }
            .barra_sesion .header_almacen_sel:hover{ border-color:#1f4675; }
            .barra_sesion .header_almacen_sel:focus{ outline:2px solid #3b82d9; outline-offset:0; }
            @media (max-width: 768px){
                .barra_sesion{ padding:6px 10px; gap:8px; font-size:12px; }
                .barra_sesion .bs_label{ display:none; }
                .barra_sesion .header_saludo{ font-size:12px; }
                .barra_sesion .header_almacen_sel{ max-width:170px; }
            }
        `;
        document.head.appendChild(estilos);
    }
}
