
verificar_sesion_activa().then(async ({ID,almacen})=>{
   let id=ID
  await Query_obtener_t("./php/query_general/privilegios_almacen.php").then((dato)=>{
    console.log(dato)
    if(dato){
    let header_personalizado = document.querySelector("menu-personalizado");
      let propiedad=dato["ALMACEN"]
        if(propiedad=="MANTENIMIENTO"){
          header_personalizado.setAttribute("ruta","componentes/headers/header_mantenimiento.html")
        }else if(propiedad=="LOGISTICA"){
            header_personalizado.setAttribute("ruta","componentes/headers/header_logistica.html")
        }else{
           header_personalizado.setAttribute("ruta","componentes/headers/header_mantenimiento.html")
        }
        customElements.define("menu-personalizado", classMenuPersonalizado)
        
    }
  }
    
  )
})

// Salir de la ventana
function salir_ventana(){
//     fetch("./php/salir_sesion.php"
//  ).then(data=>{
//     window.location.assign("./index.html");
//  })
// if(propiedad_global=="MANTENIMIENTO"){
  location.assign("./php/sesion/salir_sesion.php");
// }
location.assign("./php/sesion/salir_sesion.php");
}

 function Menu_principal(){
    window.location.assign("./menu_principal.html");
 }

 // Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
    
 


    if ((event.persisted && window.location.pathname!=="/SIAM/menu_principal.html")) {
    salir_ventana()
}})
// Obtener digitos con comas
function separar_info(numero){
 
    let multiplo=0;
    let nueva_cadena="";
    contador=1;
    //Por cada 3 digitos en la cadena se coloca una coma 
    // console.log(numero.length)
    for (let index = numero.length; index > 0; index--) {
    
       if (multiplo==contador*3){
          contador++;
          nueva_cadena=","+nueva_cadena;
       }
       nueva_cadena=numero[index-1]+nueva_cadena;
       multiplo++;
       }
       return nueva_cadena;
 }

 async function verificar_sesion_activa() {
    let valor_return;
   await fetch("./php/sesion/verificar_sesion.php").then(data=>{
    if (data.redirected){
       //inicio
        window.location.assign(data.url)
    }
    else
    {   
        // return data.json()
        // console.log(data.json())
        valor_return=data.json()
        
    }
    })
    return valor_return;
 }
 async function Query_obtener_t(Direccion,Query) {
    let result;
// console.log(Direccion,Query)
    await verificar_sesion_activa().then(async p=>{
    await fetch(Direccion, {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify(Query)
    }).then( data=>{
        if(data.redirected){
            // console.log(data.json())
            alert("Permiso denegado")
            location.assign(data.url)
        }
        // console.log(data.body)
        //descerealizar la promesa
      result=data.json();
     })
    })
    
     return result;
 }
// const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
// const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl))
function valor_indefinido(valor){
   if(!valor || valor.toString()=="undefined"){
  alert("Valor inexistente");
  return false;
}
return true
}
function label_checbox(data,id,valor){
    let checbox=document.createElement("label")
    checbox.className="p-2 rounded checkbox-form";
    checbox.innerHTML=`<input class="form-check-input" type="checkbox" value="" id=${id} ${valor}>
                        ${data}`;
    return checbox;               
                                       
}
function obtener_almacenes(){
     let lista_almacenes=document.querySelector(".lista_almacenes")
    let boton_modal=document.querySelector("#actualizar_almacen")
    boton_modal.addEventListener("click",()=>{
        let valor_childrens=lista_almacenes.children;
        console.log()
        let almacenes="";
        console.log(valor_childrens.length)
        for (let index = 0; index < valor_childrens.length; index++) {
            if(valor_childrens[index].children[0].checked){
            if(almacenes==""){
                almacenes=valor_childrens[index].children[0].id
            }else{
                    almacenes=almacenes+","+valor_childrens[index].children[0].id
            }
            // console.log(almacenes)
            
        }
    }
        // console.log(lista_almacenes.children)
        // console.log(almacenes)
        if(almacenes==""){
            alert("Seleccione almenos un almacen");
            return
        }else{
            verificar_sesion_activa().then(async ({ID,almacen})=>{
                let id=ID
                console.log(almacenes);
                Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:ID,consulta:false,actualizar:`
                     UPDATE tb_admin SET ALMACENES_VISTA="${almacenes}" WHERE ID_ADMIN=${id} ;
                    `}).then(()=>{
                         alert("Almacenes actualizados")
                         location.assign(`./php/sesion/modificar_almacen.php`);
                        
                    })})
        }
    })

   
verificar_sesion_activa().then(async ({ID,almacen,privilegios})=>{
  let id=ID
  console.log(almacen)
  let separar_almacen=almacen.split(",");
  if(privilegios==2 ){
    privilegios_2.forEach(data=>{
    data.hidden=true
  })
}
  if(privilegios==3){
    privilegios_3.forEach(data=>{
    data.hidden=true
  })
}
// console.log(almacenes())
Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
        SELECT 
        PROPIETARIO_VISUAL
        FROM 
        tb_admin WHERE ID_ADMIN=${id} `}).then(Response=>
    {
        if(Response.length){
             let separar_visual = Response[0].PROPIETARIO_VISUAL.split(","); 
             console.log(separar_visual)
             separar_visual= separar_visual.map((dato)=> {return '"'+dato+'"'})
             console.log(separar_visual)
             console.log(`
        SELECT 
        *
        FROM 
        tb_almacen WHERE ( SELECT USUARIO_ADMIN FROM tb_admin where ID_ADMIN=${id})="Administrador" or (PROPIETARIO =(SELECT ALMACEN FROM tb_admin where ID_ADMIN=${id}) or PROPIETARIO IN (${separar_visual})) `)
            Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
        SELECT 
        *
        FROM 
        tb_almacen WHERE ( SELECT USUARIO_ADMIN FROM tb_admin where ID_ADMIN=${id})="Administrador" or (PROPIETARIO =(SELECT ALMACEN FROM tb_admin where ID_ADMIN=${id}) or PROPIETARIO IN (${separar_visual})) `}).then(Response=>
    {
        if(Response.length){
            for (let index = 0; index < Response.length; index++) {
                console.log(separar_almacen,Response[index].ID_ALMACEN.toString())
                if(separar_almacen.includes(Response[index].ID_ALMACEN.toString())){
                    lista_almacenes.append(label_checbox(Response[index].NOMBRE_ALMACEN,Response[index].ID_ALMACEN,"checked"))
                }else{
                    lista_almacenes.append(label_checbox(Response[index].NOMBRE_ALMACEN,Response[index].ID_ALMACEN,""))
                }
                
            }
        }
    })
        }
    })


Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
     SELECT ALMACEN FROM tb_admin where ID_ADMIN=${id} `}).then(Response=>
    {
        if(Response.length){
            if(Response[0].ALMACEN=="MANTENIMIENTO"){
                
            }else{
                dato_mantenimientos.forEach(data=>{
                    // console.log(data)
                    data.hidden=true
                })
                // dato_mantenimientos.innerHTML="";
            }

            if(Response[0].ALMACEN=="MANTENIMIENTO" || Response[0].ALMACEN=="ARMANDO"){

            }else{
                ventana_log_mant.hidden=true;
            }
        }
    })

})



}
function getDateOfISOWeek(week, year) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dayOfWeek = simple.getDay();
  const ISOweekStart = simple;

  if (dayOfWeek <= 4) {
    // ISO week starts on Monday, shift backwards if needed
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  } else {
    // Otherwise, shift forward to next Monday
    ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  }

  return ISOweekStart;
}
function formatDateToInput(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0'); // meses desde 0 a 11
  const day = date.getDate().toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}

async function almacenes(){
    var ALMACEN_ADMIN;
await verificar_sesion_activa().then(async ({ID,almacen})=>{
    
    let id=ID
  console.log(almacen)
  let separar_almacen=almacen.split(",");
  separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
  console.log(separar_almacen)
//   console.log(`
// SELECT 
//    *
// FROM 
//     tb_almacen where ID_ALMACEN IN (${separar_almacen})`)
 await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT 
   *
FROM 
    tb_almacen where ID_ALMACEN IN (${separar_almacen})`}).then(Response=>
    {
    ALMACEN_ADMIN=Response;
    console.log(Response)
    })
})
return ALMACEN_ADMIN;
}

function buscador_gral(buscador_clase,buscador_id,tabla,diccionario_busquedas,numero_adido,crear_Tabla_general,titulos){
   //declarar la funcionalidad al cambiar texto
  
   var  handler_busqueda_input =buscador_gral_handler(buscador_id,tabla,diccionario_busquedas,numero_adido,crear_Tabla_general,titulos)

    buscador_clase.removeEventListener("input",handler_busqueda_input)
   
    buscador_clase.addEventListener("input",handler_busqueda_input)
}
// buscador_id,tabla,diccionario_busquedas,numero_adido,crear_Tabla_general,titulos
function buscador_gral_handler(buscador_id,tabla,diccionario_busquedas,numero_adido,crear_Tabla_general,titulos) {
return function (event) {
    console.log(buscador_id,tabla,diccionario_busquedas,numero_adido,crear_Tabla_general,titulos)

let busqueda= buscador_id.value
      //elminar de la vista la lista cuando es vacio
      if (busqueda.trim()===""){
         return;
      }else{

      }
     
      let results=[];
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < diccionario_busquedas.length; index++) {
        for (let i = 0; i < titulos.length; i++) {
            
            if(numero_adido && /^\d+$/.test(busqueda)){
                if(parseInt(diccionario_busquedas[index][titulos[i]])==parseInt(busqueda)){
                    results.push(diccionario_busquedas[index])
                    break;
                }
            }else{
                if(diccionario_busquedas[index][titulos[i]].toLowerCase().includes(busqueda.toLowerCase())){
                    results.push(diccionario_busquedas[index])
                    break;
                }
            }


        }
    }
    tabla.innerHTML="";
    if(results.length>0){
    //    ciclo para añadir a la lista el contenido
       for (let i = 0; i < results.length; i++) {
             //Inicializar la tabla
          crear_Tabla_general(results[i]);
      
       }
    }
}
}
function convertBlobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]); // solo el base64 sin el header
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }


  function separarCadena(cadena) {
  const match = cadena.match(/^([a-zA-Z]+)(\d+)$/);
  if (!match) return null; // No cumple con el formato esperado

  return {
    letras: match[1],
    numeros: parseInt(match[2], 10)
  };
}

// Ejemplo de comparación
function compararCadenas(a, b) {
  const parteA = separarCadena(a);
  const parteB = separarCadena(b);

  if (!parteA || !parteB) {
    throw new Error("Las cadenas no tienen el formato esperado");
  }

  // Comparar letras
  if (parteA.letras < parteB.letras) return -1;
  if (parteA.letras > parteB.letras) return 1;

  // Si las letras son iguales, comparar números
  return parteA.numeros - parteB.numeros;
}

// Prueba
// const lista = ["abc123", "abc122", "abc124", "abd1", "aaa999"];
// lista.sort(compararCadenas);
// console.log(lista); // ["aaa999", "abc122", "abc123", "abc124", "abd1"]
var altura_prin=25;
function tabla_responsiva(table,altura_max,button_mod){
    let altura_tabla=table.children.length
    let div_contenedor=table.parentElement.parentElement
    
    // console.log(altura_tabla,table)
        // height: 70vh;

}
var dato_mantenimientos=document.querySelectorAll(".MANTENIMIENTO_ADMIN")
var ventana_log_mant=document.querySelector(".VENTANA_LOG_MANT")
var privilegios_2=document.querySelectorAll(".priv_2");
var privilegios_3=document.querySelectorAll(".priv_3")

async function canva_blob(document_canva) {
return new Promise((resolve, reject) => {
const canvas = document_canva;
 exportCanvasToBlob(canvas,(blob)=>{
    // canvas.toBlob((blob) => {
        console.log(blob)
     if (blob) {

            console.log('Imagen convertida a nuevo Blob:', blob);
            resolve(blob); //  devolvemos el blob
          } else {
            reject(new Error('No se pudo convertir a Blob'));
          }
   const newImg = document.createElement("img");
   const url = URL.createObjectURL(blob);
   respuesta_blob=blob
   newImg.onload = () => {
       URL.revokeObjectURL(url); // Release the object URL
   };
   newImg.src = url;
// });
 })

})
}

function exportCanvasToBlob(canvas, callback) {
  const exportWidth = 320;
  const exportHeight = 200;

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = exportWidth;
  tempCanvas.height = exportHeight;
  const ctx = tempCanvas.getContext('2d');

  ctx.drawImage(canvas, 0, 0, exportWidth, exportHeight);
console.log(tempCanvas)
  tempCanvas.toBlob((blob) => {
    console.log(blob)
    callback(blob);
  }, 'image/jpeg',1);
}


function getFromWD(w,d,y) {
    var totalDays = ((w-1) * 7) + d + 1; 
    return new Date(y, 0, totalDays);
}
// Funcion que calcula los dias habiles en el mes
function calcularDiasHabiles(year, month,primerDia,ultimoDia) {
    const festivos = [new Date(year, 0, 1).toISOString().split("T")[0],   // 01/01
    new Date(year, 1, 2).toISOString().split("T")[0],   // 02/02
    new Date(year, 2, 16).toISOString().split("T")[0],  // 16/03
    new Date(year, 4, 1).toISOString().split("T")[0],   // 01/05
    new Date(year, 8, 16).toISOString().split("T")[0],  // 16/09
    new Date(year, 10, 16).toISOString().split("T")[0], // 16/11
    new Date(year, 11, 25).toISOString().split("T")[0]  // 25/12
    ]; // Ejemplo: Día del Trabajo y Día del Maestro
    // if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    //     throw new Error("Parámetros inválidos: año y mes deben ser enteros válidos.");
    // }

    // Convertir festivos a Set para búsqueda rápida
    const festivosSet = new Set(festivos);

    // Obtener el primer y último día del mes
    // const primerDia = new Date(year, month - 1, 1);
    // const ultimoDia = new Date(year, month, 0);
    console.log(primerDia,ultimoDia)
    let diasHabiles = 0;
    console.log(festivosSet)
    for (let fecha = new Date(primerDia); fecha <= ultimoDia; fecha.setDate(fecha.getDate() + 1)) {
        const diaSemana = fecha.getDay(); // 0=Domingo, 6=Sábado
        const fechaISO = fecha.toISOString().split("T")[0];
        console.log(festivosSet.has(fechaISO),fechaISO);
        // Contar solo lunes a viernes y que no sean festivos
        if (diaSemana >= 1 && diaSemana <= 5 && !festivosSet.has(fechaISO)) {
            diasHabiles++;
        }
    }

    return diasHabiles;
}


function esNumero(value) {
    // Verifica que sea de tipo "number" y que sea finito
    return typeof value === 'number' && Number.isFinite(value);
}

/* --------------------------------------------------------------------------
   Tarjeta del buzón de mejoras (sección Administración del menú)
   La tarjeta existe oculta en menu_principal.html: aquí se pregunta al
   servidor quién es el usuario y solo las personas con la capacidad
   buzon_admin (php/query_general/permisos.php) la ven. El contador
   rojo muestra los mensajes que todavía nadie ha atendido.
   -------------------------------------------------------------------------- */
(function () {
    "use strict";

    function pintar_tarjeta_buzon() {
        var tarjeta = document.getElementById("card_feedback_admin");
        if (!tarjeta) return;

        // Se resuelve desde este mismo archivo para que funcione igual en
        // /SIAM/ (producción) y en cualquier carpeta local de pruebas.
        var base = document.currentScript ? document.currentScript.src : location.href;

        fetch(new URL("../php/query_general/sesion_resumen.php", base), { credentials: "same-origin" })
            .then(function (respuesta) { return respuesta.ok ? respuesta.json() : null; })
            .then(function (sesion) {
                if (!sesion || sesion.buzon_admin !== true) return;
                tarjeta.hidden = false;

                return fetch(new URL("../php/feedback/api.php?accion=listar&alcance=todos&desde=1970-01-01%2000:00:00", base), { credentials: "same-origin" })
                    .then(function (respuesta) { return respuesta.ok ? respuesta.json() : null; })
                    .then(function (buzon) {
                        var aviso = document.getElementById("card_feedback_badge");
                        if (!aviso || !buzon || !buzon.totales) return;
                        // Mismo criterio que la página del buzón: hilos raíz sin atender.
                        var pendientes = (Number(buzon.totales.nuevo) || 0) + (Number(buzon.totales.leido) || 0);
                        if (!pendientes) return;
                        aviso.textContent = pendientes;
                        aviso.hidden = false;
                    });
            })
            .catch(function () { /* sin sesión o sin red, la tarjeta se queda oculta */ });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", pintar_tarjeta_buzon);
    } else {
        pintar_tarjeta_buzon();
    }
})();
