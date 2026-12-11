const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
var tabla_en=form.querySelector(".tabla_cuerpo_entrada");
var tabla_entrada=form.querySelector(".tabla_cuerpo_entrada_fecha");
var tabla_salidas=form.querySelector(".tabla_cuerpo_salidas");
var tabla_inicial=document.createElement("tbody");
tabla_inicial.className="tabla_cuerpo";
// Variable de las graficas
var miGrafico;
var miGrafico_pro;
var priv_busqueda;
const boton_añadir=form.querySelector(".añadirProduct");
// var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");
const input_rfq=form.querySelector(".input_rfq");
const id_element_rfq=form.querySelector("#adir_inputs");
var fecha_final=document.querySelector("#fecha_fin");
var fecha_inicio=document.querySelector("#fecha_in");
//Declarar arrays con los datos
 const miModal = new bootstrap.Modal(document.getElementById('spinner'));
const spinner = document.getElementById('spinner_d');

var inventario_bases=[];
var diccionario_nominas=[];
var usuarios=[];
var usuarios_base=[];
var total_salidas=0;
const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
var dia=fecha.getDay();
mes++
let dates=new Date
fecha_final.value=dates.toISOString().substring(0,10);
fecha_inicio.value=new Date(año,-1,1).toISOString().substring(0,10);
var almacen_propiedad=""
verificar_sesion_activa().then(async ({ID,almacen})=>{
    let id=ID
    Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
           SELECT ALMACEN FROM tb_admin where ID_ADMIN=${id}
 `}).then(respose=>{
    if(respose){
         almacen_propiedad=respose[0].ALMACEN;
    }
 })
})
// Funcion para obtener los numeros separados por comas

//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=piezas*costo;
return resultado.toFixed(2);
}
//Funcion agregar color a la tabla
function actu_puesto(puesto_c){
    let valor_puesto=puesto_c.textContent;
    puesto_c.parentElement.parentElement.children[0].textContent=valor_puesto
    let valor_id_user=puesto_c.parentElement.parentElement.parentElement.parentElement.children[0].id;
    // console.log(puesto_c.parentElement.parentElement.parentElement.parentElement.children[0].id)

    verificar_sesion_activa().then(async ({ID,almacen})=>{
        let id=ID
        // insertar el material nuevo
          Query_obtener_t("./php/query_general/pedir_privilegios.php").then(t=>{
        Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
              UPDATE tb_usuario SET PUESTO='${valor_puesto}' WHERE ID_USUARIO=${valor_id_user} ;
  `})
.then(respose=>{
            //Seleccionar el material nuevo
     console.log(respose)})
     alert("Puesto actualizado")
})
         })   
}

function actu_depa(puesto_c){
    let valor_puesto=puesto_c.textContent;
    puesto_c.parentElement.parentElement.children[0].textContent=valor_puesto
    let valor_id_user=puesto_c.parentElement.parentElement.parentElement.parentElement.children[0].id;
    // console.log(puesto_c.parentElement.parentElement.parentElement.parentElement.children[0].id)

    verificar_sesion_activa().then(async ({ID,almacen})=>{
        let id=ID
        // insertar el material nuevo
          Query_obtener_t("./php/query_general/pedir_privilegios.php").then(t=>{
        Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
              UPDATE tb_usuario SET DEPARTAMENTO='${valor_puesto}' WHERE ID_USUARIO=${valor_id_user} ;
  `})
.then(respose=>{
            //Seleccionar el material nuevo
     console.log(respose)})
     alert("Departamento actualizado")
})
         })   
}

function changePuesto(change){
    console.log(change)
}
function colorear_tabla(tabla,color_fila){
    for (let i = 0; i < tabla.children.length; i++) {
        let fila=  tabla.children[i];
        //Si true color blanco
  if (color_fila){
tabla.children[i].style.backgroundColor="#eee"
color_fila=false
  }
  //Color gris
  else{
tabla.children[i].style.backgroundColor="#9e9e9e"
color_fila=true
  }
     }
}
//agregar filas a los estantes
function crear_Tabla(tabla_in,privilegios=3){
    let propiedad=""
    let props2=""
    let valor_puestos="Otro";
    // console.log(almacen_propiedad,tabla_in.CREADOR,propiedad)
    if(almacen_propiedad!=tabla_in.CREADOR)
    {
        propiedad="disabled"
    }
    console.log(almacen_propiedad,tabla_in.CREADOR,propiedad)
    if(tabla_in.CREADOR!="MANTENIMIENTO"){
        if(propiedad!="disabled"){
            props2="disabled"
        }
    }else{
        valor_puestos=tabla_in.PUESTO
    }
   //Declarar la variable con los valores de la fila
       var fila_a=""
if(privilegios==1){
    fila_a=`
    <td style="max-width:50px">
<button class="btn btn-outline-success" data-bs-toggle="modal" onclick="generarQR(${tabla_in.N_NOMINA},'${tabla_in.NOMBRE_USUARIO}')" data-bs-target="#modal_codigo_qr" ${propiedad}>
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-qr-code" viewBox="0 0 16 16">
  <path d="M2 2h2v2H2z"/>
  <path d="M6 0v6H0V0zM5 1H1v4h4zM4 12H2v2h2z"/>
  <path d="M6 10v6H0v-6zm-5 1v4h4v-4zm11-9h2v2h-2z"/>
  <path d="M10 0v6h6V0zm5 1v4h-4V1zM8 1V0h1v2H8v2H7V1zm0 5V4h1v2zM6 8V7h1V6h1v2h1V7h5v1h-4v1H7V8zm0 0v1H2V8H1v1H0V7h3v1zm10 1h-1V7h1zm-1 0h-1v2h2v-1h-1zm-4 0h2v1h-1v1h-1zm2 3v-1h-1v1h-1v1H9v1h3v-2zm0 0h3v1h-2v1h-1zm-4-1v1h1v-2H7v1z"/>
  <path d="M7 12h1v3h4v1H7zm9 2v2h-3v-1h2v-1z"/>
</svg>
</button></td>
        <td id="${tabla_in.ID_USUARIO}" class="id_user dato_qr_user">${tabla_in.N_NOMINA}</td> 
       <td id="nombre_usuario">${tabla_in.NOMBRE_USUARIO}</td>
        <td>
         <div class="dropdown">
                        <button class="btn btn-secondary dropdown-toggle button_actu_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false" ${propiedad}${props2}>${valor_puestos}</button>
                                      <ul class="dropdown-menu lista_actu_puestos p-0">
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Tecnico</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Robotico</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Lider Tecnico</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Herramental</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Ayudante de mantenimiento</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Ingeniero de Facilities</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Vacaciones enfermedad</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Otro</li>
                                      </ul>
                                    </div>
        
            </td>
        <td>
              <div class="dropdown">
                        <button class="btn btn-secondary dropdown-toggle button_actu_depa" type="button" data-bs-toggle="dropdown" aria-expanded="false" ${propiedad}>${tabla_in.DEPARTAMENTO}</button>
                                      <ul class="dropdown-menu lista_actu_depa p-0">
                                        <li class="dropdown-item" onclick="actu_depa(this)">Ingenieria</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Recursos H.</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Mantenimiento</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Compras</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Finanzas</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Produccion</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">IT</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Gerencia</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Proyectos</li>

                                      </ul>
                                    </div>
             </td>
<td style="max-width:50p">
                 <button class="button_mas">Salidas</button></td>
                 </td>
                 <td style="max-width:50px" class="eliminar_P"> 
                 <button  class="button_eliminar" data-bs-toggle="modal" data-bs-target="#añadirDialog" ${propiedad} >
                 Borrar
                 </button>
    </td>
                 `
}else{
    fila_a=`
       <td style="max-width:50px">
                 <button class="btn btn-outline-secondary" onclick="generarQR(${tabla_in.N_NOMINA},'${tabla_in.NOMBRE_USUARIO}')" data-bs-toggle="modal" data-bs-target="#modal_codigo_qr" ${propiedad}>
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-qr-code" viewBox="0 0 16 16">
  <path d="M2 2h2v2H2z"/>
  <path d="M6 0v6H0V0zM5 1H1v4h4zM4 12H2v2h2z"/>
  <path d="M6 10v6H0v-6zm-5 1v4h4v-4zm11-9h2v2h-2z"/>
  <path d="M10 0v6h6V0zm5 1v4h-4V1zM8 1V0h1v2H8v2H7V1zm0 5V4h1v2zM6 8V7h1V6h1v2h1V7h5v1h-4v1H7V8zm0 0v1H2V8H1v1H0V7h3v1zm10 1h-1V7h1zm-1 0h-1v2h2v-1h-1zm-4 0h2v1h-1v1h-1zm2 3v-1h-1v1h-1v1H9v1h3v-2zm0 0h3v1h-2v1h-1zm-4-1v1h1v-2H7v1z"/>
  <path d="M7 12h1v3h4v1H7zm9 2v2h-3v-1h2v-1z"/>
</svg>
</button></td>
       <td id="${tabla_in.ID_USUARIO}" class="id_user dato_qr_user">${tabla_in.N_NOMINA}</td> 
       <td id="nombre_usuario">${tabla_in.NOMBRE_USUARIO}</td>
        <td hidden>
         <div class="dropdown">
                        <button class="btn btn-secondary dropdown-toggle button_actu_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false" ${propiedad}${props2}>${valor_puestos}</button>
                                      <ul class="dropdown-menu lista_actu_puestos p-0">
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Tecnico</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Robotico</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Lider Tecnico</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Herramental</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Ayudante de mantenimiento</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Ingeniero de Facilities</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Vacaciones enfermedad</li>
                                        <li class="dropdown-item" onclick="actu_puesto(this)">Otro</li>
                                      </ul>
                                    </div>
        
            </td>
        <td hidden>
              <div class="dropdown">
                        <button class="btn btn-secondary dropdown-toggle button_actu_depa" type="button" data-bs-toggle="dropdown" aria-expanded="false" ${propiedad}>${tabla_in.DEPARTAMENTO}</button>
                                      <ul class="dropdown-menu lista_actu_depa p-0">
                                        <li class="dropdown-item" onclick="actu_depa(this)">Ingenieria</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Recursos H.</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Mantenimiento</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Compras</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Finanzas</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Produccion</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">IT</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Gerencia</li>
                                        <li class="dropdown-item" onclick="actu_depa(this)">Proyectos</li>

                                      </ul>
                                    </div>
             </td>
<td style="max-width:50p">
                 <button class="button_mas">Salidas</button></td>
                 </td>
                 <td style="max-width:50px" class="eliminar_P" hidden> 
                 <button  class="button_eliminar" data-bs-toggle="modal" data-bs-target="#añadirDialog" ${propiedad} >
                 Borrar
                 </button>
    </td>
`
}
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            // if (parseInt(tabla_in.STOCK_ACTUAL)<=parseInt(tabla_in.PUNTO_REORDEN)){
            //     tabla.prepend(añadir);
            //     return;
            //         }
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
}
//verificar que hay sesion iniciada
verificar_sesion_activa().then(async ({ID,almacen,privilegios})=>{
    let id=ID
    Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
           SELECT * FROM tb_usuario WHERE ACTIVO=1 ORDER by N_NOMINA ASC;
 `}).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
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
// Si hay respuesta se crea la tabla y 
priv_busqueda=privilegios
if (respose.length){
    inventario_bases=respose
    for (let index = 0; index < respose.length; index++) {
        // Se llama la funcion para crear la tabla
       crear_Tabla(respose[index],privilegios=privilegios)
       // añadir la funcionalidad del boton y permitir que se muestren los datos
       sum_rest(tabla.children.length-1);
       diccionario_nominas.push(respose[index].N_NOMINA)
    }
 }else{
     // Se llama la funcion para crear la tabla
    crear_Tabla(respose,privilegios=privilegios)
       // añadir la funcionalidad del boton y permitir que se muestren los datos
    sum_rest(tabla.children.length-1);
    diccionario_nominas.push(respose.N_NOMINA)
 }
 // Guardar el estado inicial de la tabla de los usuarios
 tabla_inicial.innerHTML=tabla.innerHTML;
 // Funcionalidad para las graficas
 agregar_lista();
     })
 })

// salir de la ventana


// }
//Cuando se llega a la pagina mediante el retorno se regresa al index


const nuevo_user=document.querySelector(".nuevo_user");
var nuevo_p =document.querySelector(".nuevo_user");
var modal = document.getElementById("Entrada_form");

// span que cierra el modal
// var span = document.getElementsByClassName("close")[0];

// abrir el modal cuando se clickee
nuevo_p.onclick = function() {
   nuevo_p.blur()
modal.style.display = "block";
}

// cerrr el modal cuando se clickee el span

// }
let puesto=document.querySelector(".button_puesto")
let depa=document.querySelector(".button_depa")
var updateButton_nuevo = document.getElementById("anadir_nuevo");
   var cancelButton_nuevo = document.getElementById("cancel_nuevo");
   var form_sel=document.querySelector(".modal-content");
   //Obtener todos los campos que contengan el atributto required
   const campos_req=form.querySelectorAll('[required]')
   let valor_box_drop=document.querySelector(".lista_puestos");
   let valor_box_drop_depa=document.querySelector(".lista_depa");
   valor_box_drop.addEventListener("click",(event)=>{
    console.log(event)
    let valor_puesto=event.target.textContent;
    document.querySelector(".button_puesto").textContent=valor_puesto
   })

    valor_box_drop_depa.addEventListener("click",(event)=>{
    console.log(event)
    let valor_puesto=event.target.textContent;
    document.querySelector(".button_depa").textContent=valor_puesto
   })
// Boton que abre el modar
    updateButton_nuevo.addEventListener("click", async function (event) {
      // Se pierde el focus
      updateButton_nuevo.blur()
      let values_campos=[]
      for (let index = 0; index < campos_req.length; index++) {
         // Si algun campo no esta llenado salta una alerta
         if(!campos_req[index].value){
            alert("Rellene todos los campos")
            event.preventDefault();
            return;
         }
    console.log(puesto.textContent,almacen_propiedad)
         if(almacen_propiedad!="MANTENIMIENTO"){
            puesto.textContent="Otro"
         }
         if (puesto.textContent==="Puesto de trabajo"){
            alert("Puesto invalido")
            return;
         }
          if (depa.textContent==="Departamento"){
            alert("Departamento invalido")
            return;
         }
         // Cuando la clase sea esta se agrega su id
            values_campos.push(campos_req[index].value)

      }
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
     let id=ID
     Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
              SELECT * FROM tb_usuario where N_NOMINA=${values_campos[0]};
  `}).then(Response=>
    {
            //Seleccionar el material nuevo
    //  console.log(respose)})
    if (Response){
        alert("Este numero de nomina ya existe!");
    }else{
        //insertar el material nuevo
        console.log("pedir")
          Query_obtener_t("./php/query_general/pedir_privilegios.php",{consulta:"l"}).then(t=>{
            console.log("pprivilegios")
         Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
              INSERT INTO tb_usuario (N_NOMINA,NOMBRE_USUARIO,ACTIVO,PUESTO,LINK_INFO,DEPARTAMENTO,CREADOR)
            VALUES (${values_campos[0]},'${values_campos[1]}',1,'${puesto.textContent}','${values_campos[1]}','${depa.textContent}','${almacen_propiedad}');
  `}).then(respose=>{
            //Seleccionar el material nuevo
     console.log(respose)
     alert("Usuario subido correctamente");
    //  location.reload()
    //  
    })
})
    
}
          })    
    })
})


function agregar_lista(){
    //declarar la funcionalidad al cambiar texto
    input_busqueda.addEventListener("input",()=>{
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()===""){
        let t=document.createElement("tbody")
            tabla.innerHTML=tabla_inicial.innerHTML;
           console.log(tabla)
            for (let i = 0; i < tabla.children.length; i++) {
                // llamar la funcion para generar la lista de las salidas
             sum_rest(i);
         
          }
          return;
       }else{
       }

      
       let results=[]
       //Ciclo para añadir los elementos que incluyan lo que se escriba
       for (let index = 0; index < diccionario_nominas.length; index++) {
          if(diccionario_nominas[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
             results.push(inventario_bases[index])
          }
       }
       //eliminar datos de la lista
       tabla.innerHTML="";
       let color_fila=true;
    if(results.length>0){
    //    ciclo para añadir a la lista el contenido
       for (let i = 0; i < results.length; i++) {
             //Inicializar la tabla
          crear_Tabla(results[i],privilegios=priv_busqueda);
          // Funcion para obtener los datos de la salida
          sum_rest(tabla.children.length-1);
      
       }
       color_fila=true;
       //Colorear tabla blanco y gris
       colorear_tabla(tabla,color_fila)
    }
    })
    
 }  
    //Funcionalidad de cancelar la subida de usuarios
      cancelButton_nuevo.addEventListener("click", function () {
        let a=document.querySelectorAll(".Input_fomulario");
        a.forEach(element => {
            element.value=""
            
        });
        document.querySelector(".button_puesto").textContent="Puesto de trabajo";
        document.querySelector(".button_depa").textContent="Departamento";
      });

      //funcion para eliminar usuarios
      async function eliminar_usuario(numero){
     await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  await Query_obtener_t("./php/query_general/pedir_privilegios.php").then(async t=>{

//     console.log(`
//             UPDATE tb_usuario SET ACTIVO=0 WHERE ID_USUARIO=${numero};
//   `)
  await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
            UPDATE tb_usuario SET ACTIVO=0 WHERE ID_USUARIO=${numero};
  `}).then(respose=>{
                   //Seleccionar el material nuevo
            console.log(respose)})
  })

                })   
            }
       var filas_del;
       // Funcion para añadir los datos de las salidas 
const modal_imagen=document.querySelector(".contenedor_imagen")
       function colocar_imagen(props,id_salida) {
        let titu=document.querySelector(".titulo_salidas label").textContent
            document.querySelector(".imagen_titulo").textContent=`${titu} en la fecha de ${props.parentElement.parentElement.children[0].textContent} ` ;
            verificar_sesion_activa().then(async ({ID,almacen})=>{
            let id=ID
            fetch("./php/query_general/imagen.php",{
                 method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           }, body:JSON.stringify({ ID_ADMIN:id,consulta:`
                         SELECT * FROM tb_pedido_salida where ID_PEDIDO_SALIDA=${id_salida}
            `})
            }).then((data)=>{
                return data.blob()
            }).then((respose)=>{
            // Query_obtener_t("./php/query_general/.php",{ ID_ADMIN:id,consulta:`
            //              SELECT * FROM tb_pedido_salida where ID_PEDIDO_SALIDA=${id_salida}
            // `}).then(respose=>{
                console.log(respose)
                // if(){
                //     if(respose.IMAGEN_SALIDA!="1"){
                    // console.log(respose.ID_PEDIDO_SALIDA)
                    
                    modal_imagen.innerHTML="";

                      const img = document.createElement('img');
                      img.className="img-fluid"
                       let imagen_url = URL.createObjectURL(respose);
                       console.log(imagen_url)
                        img.src =imagen_url;
                       modal_imagen.appendChild(img)
                         img.onload = () => URL.revokeObjectURL(imagen_url);
                    //    img.setAttribute("onclick",`delete_url('${imagen_url}')`)     
                     
                // }

            // }  
            })
         })   
       }
       function delete_url(imagen_url){
        console.log("click")
            URL.revokeObjectURL(imagen_url);
       }
      function sum_rest(index){
      
        let fila=tabla.children[index];
        var btn_eliminar=fila.querySelector(".button_eliminar");
        //Cambiar el valor del input
        var btn_añadir=fila.querySelector(".button_mas");

        // Evento click de la salida

        btn_añadir.addEventListener("click",()=>{
            tabla_en.innerHTML="";
        let nombre=fila.children[1].textContent
        console.log(usuarios_base)
        // Filtrado de salidas, segun usuario seleccionado
        let salidas_users=usuarios_base.filter(user => user.ID_USUARIO === parseInt(fila.children[0].id))
        console.log(salidas_users)
        // Ciclo para añadir filas a la tabla
        for (let index = 0; index < salidas_users.length; index++) {

            let añadir=document.createElement("tr");
            let fila_a=`
            <td>${salidas_users[index].FECHA}</td> 
                    <td class="texto_con_espacios">${salidas_users[index].DESCRIPCION_MATERIAL}</td>
                               <td>${salidas_users[index].CANTIDAD_SOLICITADA} </td>
                            <td>${salidas_users[index].PRECIO_PEDIDO} </td>
                               <td> ${salidas_users[index].AREA_SOLICITANTE}</td>
                            <td>${salidas_users[index].LINEA} </td>
                               <td> ${salidas_users[index].PROYECTO}</td>
                               <td id="${salidas_users[index].ID_PEDIDO_SALIDA}">
                                <button class="btn btn-success" data-bs-toggle="modal" onclick="colocar_imagen(this,${salidas_users[index].ID_PEDIDO_SALIDA})" data-bs-target="#ImagenCargada"> 
                               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-eye-fill" viewBox="0 0 16 16">
  <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
  <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>
</svg></button></td>
           `
           try{
              añadir.innerHTML=fila_a;
           
           //Se coloca el valor al final de la tabla
                       tabla_en.append(añadir);
            }catch(error){
               console.log(error)
            }
            
        }
        document.querySelector(".titulo_salidas label").textContent="Salidas de: "+nombre;
       let color_fila=true;
        //Colorear tabla blanco y gris
        colorear_tabla(tabla_en,color_fila)
        // Moverse hast el final del documento 
        window.scrollTo(0,document.body.scrollHeight);
        
       
        })
        //eliminar producto
        btn_eliminar.addEventListener("click",()=>{
            btn_eliminar.blur();
            filas_del=tabla.children[index];
    //   añadirDialog.showModal();
        })
        let color_fila=true;
        // Colorear la tabla de blanco y de gris
        colorear_tabla(tabla,color_fila)
}

var cancelButton_añadir = document.getElementById("cancel_anadir");
   var añadirDialog = document.getElementById("añadirDialog");
   var reporteButton = document.getElementById("conf_Prod");
// evento para eliminar usuario
   reporteButton.addEventListener("click",()=>{
    //Quitar el focus
    reporteButton.blur()
  
            // Se transforma el valor segun la moneda elegida
          try{
                // Seleccion del id del usser por fila seleccionada
                let numero=filas_del.querySelector(".id_user").id;
                // Funcion para llamar eliminar al usuario
                eliminar_usuario(numero)
                alert("Usuario eliminado correctamente");
                //Recargar la pagina
                // location.reload()
                filas_del.remove() 
          }
          catch(error){
             console.log(error)
             alert(error)
         }
    
 })
 
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      cancelButton_añadir.blur();
    });

//Funcion para crear todas las tablas
      function inicializar_tablas(){
        tabla_en.innerHTML="";
    // Obtener los valores de los dos campos de fecha
        var fecha_fin_value=fecha_final.value.split("-");
      var fecha_inicio_value=fecha_inicio.value.split("-");
        verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  let separar_almacen=almacen.split(",");
  separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                  SELECT SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on 
                    tb_mes.ID_MES=tb_pedido_entrada.ID_MES  INNER JOIN tb_material on tb_material.ID_MATERIAL= tb_pedido_entrada.ID_MATERIAL WHERE str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=str_to_date("01-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') 
                    and ID_ALMACEN IN (${separar_almacen}) and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=str_to_date("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y');
        `}).then(respose=>{
                //Seleccionar el material nuevo
                if(respose.VALOR_UNITARIO_ENTRADA){
                    console.log("hola")
                    //Guardar el dato obtenido en una variabke
                    document.querySelector(".Valor_piezas").textContent="$ " + separar_info(parseInt(respose.VALOR_UNITARIO_ENTRADA).toString());             
                }else{
                    document.querySelector(".Valor_piezas").textContent="";
                }
        
             })
            
            })
            verificar_sesion_activa().then(async ({ID,almacen})=>{
            let id=ID
              let separar_almacen=almacen.split(",");
              separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
        //       console.log(`
        //              SELECT NOMBRE_ADMIN,tb_material.ID_MATERIAL,tb_material.DESCRIPCION_MATERIAL,tb_material.MARCA,tb_material.MODELO,CONCAT(tb_mes.YEAR, "-",tb_mes.MES,"-",tb_mes.DIA) AS FECHA,UNIDADES_NUEVAS,VALOR_UNITARIO_ENTRADA,PROVEEDOR,RFQ,CONCEPTO FROM tb_pedido_entrada 
        //              INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_entrada.ID_MATERIAL INNER JOIN tb_admin on tb_admin.ID_ADMIN=tb_pedido_entrada.ID_ADMIN
        //    WHERE str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=str_to_date("01-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') and ID_ALMACEN IN (${separar_almacen}) and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=str_to_date("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y')
        //    ORDER BY str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y') desc limit 100;
        //    ;
        
        //  `)
                
             Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
                     SELECT NOMBRE_ADMIN,tb_material.ID_MATERIAL,tb_material.DESCRIPCION_MATERIAL,tb_material.MARCA,tb_material.MODELO,CONCAT(tb_mes.YEAR, "-",tb_mes.MES,"-",tb_mes.DIA) AS FECHA,UNIDADES_NUEVAS,VALOR_UNITARIO_ENTRADA,PROVEEDOR,RFQ,CONCEPTO FROM tb_pedido_entrada 
                     INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_entrada.ID_MATERIAL INNER JOIN tb_admin on tb_admin.ID_ADMIN=tb_pedido_entrada.ID_ADMIN
           WHERE str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=str_to_date("01-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') and ID_ALMACEN IN (${separar_almacen}) and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=str_to_date("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y')
           ORDER BY str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y') desc limit 300;`}).then(respose=>{
                console.log(respose)
                if(respose){
                    tabla_entrada.innerHTML="";
                    if(respose.length){
                       console.log()
                        let titulos=["DESCRIPCION_MATERIAL","RFQ","MODELO"]
                     buscador_gral(input_rfq,id_element_rfq,tabla_entrada,respose,false,crear_entradas_display,titulos)
                    // Ciclo para añadir filas a la tabla
                    for (let index = 0; index < respose.length; index++) {
            
                       crear_entradas_display(respose[index])
                 
                    }
                   
                        
                    }

                }else{

                }
            })})
            
            verificar_sesion_activa().then(async ({ID,almacen})=>{
                let id=ID
              let separar_almacen=almacen.split(",");
              separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
              console.log(fecha_inicio_value,fecha_fin_value);

              Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
                     SELECT ID_PEDIDO_SALIDA,ID_USUARIO,tb_material.ID_MATERIAL,tb_material.DESCRIPCION_MATERIAL,CANTIDAD_SOLICITADA,PRECIO_PEDIDO,AREA_SOLICITANTE,LINEA,PROYECTO,CONCAT(tb_mes.YEAR, "-",tb_mes.MES,"-",tb_mes.DIA) AS FECHA 
                      from tb_pedido_salida INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_salida.ID_MES INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL 
           WHERE str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=str_to_date("01-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') and ID_ALMACEN IN (${separar_almacen}) and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=str_to_date("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y')
        
           ORDER BY str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')
           ;
        
         `}).then(respose=>
    {
                //insertar el material nuevo
                total_salidas=0;
                 if (respose.length){
                    // Si hay respose.legth
                     usuarios_base=respose
                     for (let index = 0; index < respose.length; index++) {
                        // por cada dato dentro de la respuesta se obtiene el precio del pedido. y se colococa el total de las salidas
                         total_salidas=total_salidas+parseFloat(respose[index].PRECIO_PEDIDO);
                        //  console.log(total_salidas)
                         document.querySelector(".Valor_valor").textContent= separar_info(parseInt(total_salidas).toString());
                    // console.log(`str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<str_to_date("26-1-2025",'%d-%m-%Y') and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>str_to_date("9-2-2023",'%d-%m-%Y')`)
                         // diccionario_entradas[respose[index].ID_PEDIDO_SALIDA]=respose[index]
                     }
                    
                  }else{
                    usuarios_base=[];
                     usuarios_base.push(respose)
                     // diccionario_entradas[respose.ID_PEDIDO_SALIDA]=respose
                     // Colocar que no hay valor dentro de las entradas
                     total_salidas=respose.PRECIO_PEDIDO;
                     document.querySelector(".Valor_valor").textContent="";
                  }
                 })
        Query_obtener_t("./php/peticiones/grafica_proyectos.php",{ ID_ADMIN:id,fechaIn:`'${fecha_inicio.value}'`,fechaFin:`'${fecha_final.value}'`,almacen:separar_almacen}).then(respose=>
                {
                    if ( miGrafico ) {
                        miGrafico.destroy();
                    
                }
                //Variales locales para guardar la subida de datos
                    console.log(respose)
                    let array_usuarios=[];
                    let array_usuarios_valor=[];
                    let array_proyectos=[];
                    let array_proyectos_valor=[];
                    let array_meses=[];
                    let diccionario_datos_encabezado={};
                    let precio_pedido_in=-1;
                    let precio_proyecto_in=-1;
                   
                    tabla_salidas.innerHTML="";
                    if (respose.length){
                        // usuarios_base=respose
                        // Por cada elemento dentro de la respuesta se obtienen los datos para cada array
                        for (let index = 0; index < respose.length; index++) {
                    array_usuarios.push(respose[index].NOMBRE_USUARIO);
                     array_usuarios_valor.push(respose[index].PRECIO_PEDIDO);
                     array_proyectos.push(respose[index].PROYECTO);
                     array_proyectos_valor.push(respose[index].PRECIO_PROYECTO);
                     array_meses.push(respose[index].FECHA);
                     //Si el precio del proyecto es mayor al anterior, ese va a ser el que se escriba
                     console.log(parseInt(precio_proyecto_in), parseInt(respose[index].PRECIO_PROYECTO))
                     if(parseInt(precio_proyecto_in)< parseInt(respose[index].PRECIO_PROYECTO)){
                        //Se guardan los datos del proyecto con mayor flujo
                        
                        diccionario_datos_encabezado["flujo_proyecto"]=respose[index].PROYECTO;
                        diccionario_datos_encabezado["valor_project"]=respose[index].PRECIO_PROYECTO;
                        diccionario_datos_encabezado["Fecha_flujo"]=respose[index].FECHA;
                        precio_proyecto_in= respose[index].PRECIO_PROYECTO;
                     }else{
        
                     }
                       //Si el precio del pedido es mayor al anterior, ese va a ser el que se escriba
                     if(parseInt(precio_pedido_in)< parseInt(respose[index].PRECIO_PEDIDO)){
                        // console.log(precio_pedido_in,respose[index].PRECIO_PROYECTO,respose[index].NOMBRE_USUARIO)
                        //Se guardan los datos del usuario con el mayor flujo
                        diccionario_datos_encabezado["flujo_user"]=respose[index].NOMBRE_USUARIO;
                        precio_pedido_in= respose[index].PRECIO_PEDIDO
                     }else{
        
                     }
                    // Se van añadiendo filas a la tabla 
                    identificar_Tabla(respose[index])
                            
                         }
                         // Se escriben los elementos en los lugares correspondientes
                         document.getElementById("flujo_user").textContent=diccionario_datos_encabezado["flujo_user"];
                         document.getElementById("flujo_proyecto").textContent=diccionario_datos_encabezado["flujo_proyecto"];
                         document.getElementById("salidas_flujo").textContent=diccionario_datos_encabezado["valor_project"];
                         document.querySelector(".Valor_material").textContent=diccionario_datos_encabezado["Fecha_flujo"] ;
                         //Se genera la grafica en base a los valores de salidas de usuario y proyecto
                         grafico(`${fecha_inicio.value}` ,array_proyectos_valor,array_meses,array_usuarios_valor);
                     }else{
                        // Si no hay datos en la respuesta se emite la alerta y se vacian los campos
                        alert("No hay proyectos que mostrar");
                        document.getElementById("flujo_user").textContent="";
                        document.getElementById("flujo_proyecto").textContent="";
                        document.getElementById("salidas_flujo").textContent="";
                        document.querySelector(".Valor_material").textContent="";
                      }
                     
                  })
                  //Fetch para obtener la grafica con todos los proyectos
                  Query_obtener_t("./php/peticiones/grafica_todos_proyect.php",{ ID_ADMIN:id,fechaIn:`'${fecha_inicio.value}'`,fechaFin:`'${fecha_final.value}'`,almacen:separar_almacen}).then(respose=>
                    { // Se borra el grafico en caso de existir
                        if (miGrafico_pro){
                            miGrafico_pro.destroy();
                        }
                        // Si hay una respuesta con mas de una fila no hace nada
                       if (respose.length){
                        }else{
                            console.log(respose);
                            // Si la respuesta es false
                            if (!respose){
                                alert("No hay proyectos en esta fecha");
                            }
                            else{
                            // Se declaran las variables con las que se trabajaran
                             let dataset=[];
                             let colores=["#1869bf","#d84b4b","#939393","#04305f","#d6b269","#98d166","#66d198","#a266d1","#d166ab","#8da8fe","#3c3c3c","#FFA07A","f800a0","#c0e81b","#e8661b"];
                             let diccionario_proyectos={};
                             // De el objeto que se retorna se obtienen fechas y nombres
                             let keys_fechas=Object.keys(respose);
                             let keys_proyectos= Object.keys(Object.values(respose)[0]);
                             // Por cada fecha
                             for (let i = 0; i < keys_fechas.length; i++) {
                                //Por cada proyecto
                                for (let index = 0; index < keys_proyectos.length; index++) {
                                    // console.log(index)
                                    // Si existe un resultado, se guarda
                                    if (diccionario_proyectos[keys_proyectos[index]]){
                                        let temp=diccionario_proyectos[keys_proyectos[index]];
                                        // console.log(respose[keys_fechas[i]][keys_proyectos[index]]["PRECIO_PEDIDO"]);
                                        // Si el precio pedido es null se carga un 1
                                        if (respose[keys_fechas[i]][keys_proyectos[index]]["PRECIO_PEDIDO"] == null){
                                            // console.log("hola")
                                            temp.push(0);
                                        }else
                                        {   // si no se guarda en la lista
                                            temp.push(parseFloat(respose[keys_fechas[i]][keys_proyectos[index]]["PRECIO_PEDIDO"]))
        
                                        }
                                        //Se pasa la lista a un diccionario, con llave por nombre de proyecto
                                        diccionario_proyectos[keys_proyectos[index]]=temp;
                                    }else{
                                            // Si el precio del pedido es null
                                        if (respose[keys_fechas[i]][keys_proyectos[index]]["PRECIO_PEDIDO"] == null){
                                            // Se guarda 0
                                            diccionario_proyectos[keys_proyectos[index]]=[0]
                                        }else{
                                            // Si no, se guarda el valor con key de preoyecti
                                            diccionario_proyectos[keys_proyectos[index]]=[parseFloat(respose[keys_fechas[i]][keys_proyectos[index]]["PRECIO_PEDIDO"])]
        
                                        }
                                    }
                                    
                                }
                             }
                             // Por cada nombre de proyecto, se realiza una tabla 
                             for (let index = 0; index <keys_proyectos.length; index++) {
                                if (index==14){
                                    alert("Error al mostrar la grafica");
                                    break;
                                }
                                   dataset.push({
                                    //Se cargan los labels y los valores de los proyectos
                                    label: keys_proyectos[index],
                                    data: Object.values(diccionario_proyectos)[index],
                                    // data:[1,2,2,3,4],
                                    // fill: false,
                                   
                                    // Colores de la tabla
                                    borderColor: colores[index],
                                     backgroundColor:colores[index],
        
                                })
                                     
                                }
                              
                                grafico_proyectos(keys_fechas,dataset);
                                // Audi, thunder mx, ford, volkswagen, Dpt. de ingenieria, metrologia, Gerencia, otros;
                            }
                           
                         }
                        
                     })
              
                })
      }
//Funcion para colocar la info en filas especificas
    function crear_tabla_info_salidas(tabla_in){

      var fila_a=`
    <td class="id_material_ob">${tabla_in.FECHA}</td>
    <td>${tabla_in.NOMBRE_USUARIO}</td>
     <td>$ ${parseInt(tabla_in.PRECIO_PEDIDO) }</td>
    <td>${tabla_in.PROYECTO}</td>
     <td>$ ${parseInt(tabla_in.PRECIO_PROYECTO) }</td>
`
//Guardar el valor de salidas, entradas y stock
return fila_a;

    }
    //Funcion que guarda las propiedades del grafico
    function grafico(valor_año_elegido,array_proyectos_valor,array_meses,array_usuarios_valor){
        let ctx = document.getElementById('grafica_entradas').getContext('2d');
        //Se declara el grafico y se cargan los valores de salidas de usuarios y proyectos
         miGrafico = new Chart(ctx, {
           // Tipo de grafico
           type: 'bar',//Datos a cargar
            data: 
           {
            // Se cargan los labels con los meses que se seleccionaron
               labels:array_meses,
               //Daset que crean su propio grafico, uno con los valores del usuario, definiendo
               //que no se rellene el espacio que ocupa pero si que se colores  
     datasets: [{
     label: 'Mayor salida de usuario',
     data: array_usuarios_valor,
     fill: false,
     borderColor: 'rgb(75, 192, 192)',
     backgroundColor: '#1F4675',
    //  backgroundColor:'rgb(215, 77, 77)' ,
     order: 1,
     tension: 0.1}
    ,{
     label: 'Mayor salida de proyecto',
     data: array_proyectos_valor,
     fill: false,
     borderColor: 'rgb(192, 167, 75)',
     backgroundColor: '#5779A3',
    //  backgroundColor:'rgb(121, 239, 239)' ,
     order:1,
     tension: 0.1}
     ]
            },
           options: {
               scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Fechas P/ mes'
                    }
                }, y: {
                    title: {
                        beginAtZero: true,
                        display: true,
                        text: 'Valor en pesos $',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 12,
                            weight:"bold",
                        }
                    }
                }
               },
               plugins: {
                 title: {
                   display: true,
                   text:("Salidas con mayor flujo desde: "+valor_año_elegido),
                 },
               }
           }
       });
     }
    

     //Funcion para el grafico, que recive las fechas y los datos del dataset, segun el numero de graficas que se pueden agregar
     function grafico_proyectos(labels_fecha,datas){
        let ctx = document.getElementById('grafica_salidas').getContext('2d');
        //Se declara el grafico y se cargan los valores de entradas, salidas y stock
         miGrafico_pro = new Chart(ctx, {
           // type: 'bar',
           type: 'line',
            data:  {  // console.log(Object.keys(Object.values(respose)[0])[0]);
                labels:labels_fecha,
                datasets:datas
            }
            ,
           options: {
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Fechas P/ mes',
                    }
                }, y: {
                    title: {
                        beginAtZero: true,
                        display: true,
                        text: 'Ventas en pesos $',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 12,
                            weight:"bold",
                        }
                    }
                }
               },


            responsive: true,
            //    scales: {
                 
            //    },
               plugins: {
                legend: {
                position: 'top'
                
                  },
                 title: {
                   display: true,
                   text:"Salidas de todos los proyectos:",
                   
                    font: {
                        size: 16 
                 },
               }}
           }
       });
     }
     // funcion para agregar la fila a la tabla correspondiente
 function identificar_Tabla(lista_datos){
       var añadir=document.createElement("tr");
       añadir.innerHTML=crear_tabla_info_salidas(lista_datos);
       tabla_salidas.append(añadir);
   }
   // Al cambiar el valor de fecha final, si el valor es menor a la inicial, sale una alerta
   fecha_final.addEventListener("change",(event=>{
   
    if (fecha_final.value<fecha_inicio.value){
       
        fecha_final.value=dates.toISOString().substring(0,10);
        alert("La fecha debe ser mayor a la inicial")
    }else

// Si no, se llama la siguiente funcion 
    {
        inicializar_tablas();
    }
 }))
 window.addEventListener('load', 
    function() { 
        inicializar_tablas();
    }, false);
 //Boton para mostrar el dialogo con la ayuda
    // var boton_ayuda=document.querySelector(".ayuda_button");
    // var ayudaDialog = document.getElementById("ayuda_dialog");
    // boton_ayuda.addEventListener("click",()=>{
    //   ayudaDialog.showModal();
//    })
const saludar = function(nombre) {
  return `Hola, ${nombre}`;
};

const crear_entradas_display =function(respose){
     let añadir=document.createElement("tr");
                        let fila_a=`
                        <td>${respose.FECHA}</td> 
                                <td class="texto_con_espacios">${respose.DESCRIPCION_MATERIAL}</td>
                                <td class="texto_con_espacios" >${respose.MARCA} </td>
                                        <td class="texto_con_espacios">${respose.MODELO} </td>
                                           <td>${respose.UNIDADES_NUEVAS}</td>
                                        <td>$ ${respose.VALOR_UNITARIO_ENTRADA} </td>
                                           <td>${respose.NOMBRE_ADMIN}</td>
                                            <td>${respose.RFQ}</td>
                                             <td>${respose.CONCEPTO}</td>
                       `
                       try{
                        añadir.innerHTML=fila_a;
                     
                     //Se coloca el valor al final de la tabla
                                 tabla_entrada.append(añadir);
                      }catch(error){
                         console.log(error)
                      }
}
const num_nomina_qr=document.querySelector(".num_nomina_qr");

function generarQR(n_nomina,nombre) {
console.log(n_nomina,nombre)
num_nomina_qr.textContent="Num. nomina: " + n_nomina;
const qr = new QRious({
  element: document.querySelector("#codigo"),
  value: nombre,   // contenido del QR
  size: 200,
  backgroundAlpha: 0,
  foreground: "#000",
  level: "H"
});

}
const imprimir_qr = document.querySelector("#imprimir_qr");

imprimir_qr.addEventListener("click", () => {
    generar_pdf();
});

// const { jsPDF } = window.jspdf;

async function generar_pdf() {

    const el = num_nomina_qr.parentElement;

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF('p', 'pt', 'a4');

    const margen = 10;
    const factor = 0.4;

    try {

        const canvas = await html2canvas(el, {
            scale: 2,
            backgroundColor: "#ffffff",
            useCORS: true
        });

        const ancho = (canvas.width / 2) * 0.75 * factor;
        const alto = (canvas.height / 2) * 0.75 * factor;

        const anchoPagina = doc.internal.pageSize.width;
        const altoPagina = doc.internal.pageSize.height;

        const anchoDisponible = anchoPagina - margen * 2;

        // Ajustar si supera el ancho de la hoja
        const escalaFinal = Math.min(1, anchoDisponible / ancho);

        const anchoFinal = ancho * escalaFinal;
        const altoFinal = alto * escalaFinal;

        // Centrar horizontalmente
        const x = (anchoPagina - anchoFinal) / 2;

        doc.addImage(
            canvas.toDataURL("image/png"),
            "PNG",
            x,
            margen,
            anchoFinal,
            altoFinal
        );

        doc.save(`QR_${num_nomina_qr.textContent.split(": ")[1]}.pdf`);

    } catch (error) {

        console.error("Error al generar PDF:", error);

    }

}
async function generar_pdf_multiple(elementos) {
    
    const { jsPDF } = window.jspdf;

    const doc = new jsPDF('p', 'pt', 'a4');

    // Configuración
    const factor = 0.4;
    const margen = 20;
    const separacion = 12;

    const anchoPagina = doc.internal.pageSize.width;
    const altoPagina = doc.internal.pageSize.height;

    const anchoDisponible = anchoPagina - margen * 2;
    const altoDisponible = altoPagina - margen * 2;

    // Contenedor temporal
    const contenedor = document.createElement("div");

    contenedor.style.position = "fixed";
    contenedor.style.left = "-10000px";
    contenedor.style.top = "0";
    contenedor.style.width = "240px";
    contenedor.style.background = "#ffffff";

    document.body.appendChild(contenedor);

    // Posición inicial
    let x = margen;
    let y = margen;

    let altoFila = 0;
    let pagina = 0;

    try {

        for (const el of elementos) {

            contenedor.innerHTML = "";
            contenedor.appendChild(el);

            // Esperar renderizado
            await new Promise(resolve =>
                requestAnimationFrame(resolve)
            );

            const canvas = await html2canvas(el, {
                scale: 2,
                backgroundColor: "#ffffff",
                useCORS: true
            });

            // Convertir dimensiones a puntos PDF
            const ancho = (canvas.width / 2) * 0.75 * factor;
            const alto = (canvas.height / 2) * 0.75 * factor;

            // Comprobar si cabe horizontalmente
            if (x + ancho > anchoPagina - margen) {

                x = margen;
                y += altoFila + separacion;
                altoFila = 0;

            }

            // Comprobar si cabe verticalmente
            if (y + alto > altoPagina - margen) {

                doc.addPage();

                pagina++;

                x = margen;
                y = margen;
                altoFila = 0;

            }

            // Insertar QR en PDF
            doc.addImage(
                canvas.toDataURL("image/png"),
                "PNG",
                x,
                y,
                ancho,
                alto
            );

            // Actualizar posiciones
            x += ancho + separacion;

            altoFila = Math.max(altoFila, alto);

        }
    setTimeout(async () => {
     spinner.style.animation = 'none';
                   miModal.hide()
    }, 1000);
        doc.save("QR_Multiples.pdf");

    } catch (error) {

        console.error("Error generando PDF:", error);

    } finally {

        contenedor.remove();

    }

}

const total_qr = document.querySelector(".total_qr");

total_qr.addEventListener("click", async () => {
    spinner.style.animation = 'spin 2s linear infinite';
    miModal.show();
    const elementos = document.querySelectorAll(".dato_qr_user");

    const nombre_elemento = [];

    elementos.forEach((el) => {

        const dato_html = document.createElement("div");
        const imagen_html = document.createElement("canvas");
        const texto_html = document.createElement("label");
        dato_html.className = "user_salida_d modal-header confirmacion_delete";
        texto_html.className = "num_nomina_qr style_texto";
        const nomina = el.textContent.trim();
        if(el.parentElement.children[0].children[0].disabled==true){
            return;
        }
        const valor_nombre = el.parentElement
            .querySelector("#nombre_usuario")
            .textContent.trim();

        texto_html.textContent = "Numero de nomina: " + nomina;

        // Configuración del QR
        new QRious({
            element: imagen_html,
            value: valor_nombre,
            size: 200,
            background: "#ffffff",
            backgroundAlpha: 1,
            foreground: "#000000",
            level: "H"
        });

        // Diseño del elemento
        dato_html.style.width = "220px";
        dato_html.style.padding = "10px";
        dato_html.style.boxSizing = "border-box";
        dato_html.style.display = "flex";
        dato_html.style.flexDirection = "column";
        dato_html.style.alignItems = "center";
        dato_html.style.justifyContent = "center";
        dato_html.style.backgroundColor = "#ffffff";
        dato_html.style.color = "#000000";
        dato_html.style.fontFamily = "Arial";
        dato_html.style.fontSize = "12px";

        imagen_html.style.width = "200px";
        imagen_html.style.height = "200px";

        texto_html.style.marginTop = "5px";
        texto_html.style.textAlign = "center";

        dato_html.append(imagen_html);
        dato_html.append(texto_html);

        nombre_elemento.push(dato_html);

    });

    await generar_pdf_multiple(nombre_elemento);

});