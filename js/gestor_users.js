const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");

//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];
var total_piezas=0;
var total_valor=0;
var total_material=0;
const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
var dia=fecha.getDay();
mes++
document.querySelector(".Valor_material").textContent=`${año}-${mes}` ;

// Funcion para obtener los numeros separados por comas
function separar_info(numero){
   
    let multiplo=0;
    let nueva_cadena="";
    contador=1
    //Por cada 3 digitos en la cadena se coloca una coma 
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
//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=piezas*costo;
return resultado.toFixed(2);
}
//Funcion agregar color a la tabla


//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //Declarar la variable con los valores de la fila
       var fila_a=`
        <td id="${tabla_in.ID_USUARIO}" class="id_user">${tabla_in.N_NOMINA}</td> 
         <td>${tabla_in.NOMBRE_USUARIO}</td>
    <td> <label>${parseInt(tabla_in.CANTIDAD_SOLICITADA)}</label>
                 <button class="button_mas">
                     <p>v</p>
                 </button></td>
                 </td>
    <td class="eliminar_P"> 
                 <button class="button_eliminar">
                     <p>Borrar</p>
                 </button>
    </td>
`
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            if (parseInt(tabla_in.STOCK_ACTUAL)<=parseInt(tabla_in.PUNTO_REORDEN)){
                tabla.prepend(añadir);
                return;
                    }
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
}
//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
     body: JSON.stringify({ url:'info_materiales' })
}).then(data=>{
    if (data.redirected){
        //salir
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }
   
// si hay sesion, obtener los datos para llenar la tabla de materiales
 }).then(id=>{
    fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
            SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,tb_usuario.ID_USUARIO,tb_usuario.N_NOMINA,tb_usuario.NOMBRE_USUARIO FROM tb_pedido_salida INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO INNER JOIN tb_mes on 
            tb_mes.ID_MES=tb_pedido_salida.ID_MES WHERE tb_mes.YEAR=${año} and tb_mes.MES=${mes} GROUP BY tb_pedido_salida.ID_USUARIO;
 `})
//  SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,tb_usuario.ID_USUARIO,tb_usuario.N_NOMINA,tb_usuario.NOMBRE_USUARIO FROM tb_pedido_salida INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO GROUP BY tb_pedido_salida.ID_USUARIO;
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
    inventario_bases=respose
    for (let index = 0; index < respose.length; index++) {
       crear_Tabla(respose[index])
       sum_rest(tabla.children.length-1);
    }
 }else{
    crear_Tabla(respose)
    sum_rest(tabla.children.length-1);
 }
 
     })
 })

// salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}

// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})      


  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}
window.addEventListener('pageshow', (event) => {
    if (event.persisted || localStorage.length === 0) {
        window.location.href = 'index.html';
    }})

const nuevo_user=document.querySelector(".nuevo_user");


var nuevo_p =document.querySelector(".nuevo_user");
var modal = document.getElementById("Entrada_form");


// span que cierra el modal
var span = document.getElementsByClassName("close")[0];

// abrir el modal cuando se clickee
nuevo_p.onclick = function() {
   nuevo_p.blur()
modal.style.display = "block";
}

// cerrr el modal cuando se clickee el span
span.onclick = function() {
modal.style.display = "none";
console.log("hola")
}

// Cuando el usuario presione en cualquier lugar se cierra el modal
window.onclick = function(event) {
   var imagen_menu=document.querySelector(".imagenMenu");
   
if (event.target == modal) {
modal.style.display = "none";
}
if (event.target!=imagen_menu){
   barra.style.display="none"
}
}


var updateButton_nuevo = document.getElementById("anadir_nuevo");
   var cancelButton_nuevo = document.getElementById("cancel_nuevo");
   var form_sel=document.querySelector(".modal-content");
   const campos_req=form.querySelectorAll('[required]')
   
// Boton que abre el modar

  
    updateButton_nuevo.addEventListener("click", function (event) {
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
         // Cuando la clase sea esta se agrega su id
            values_campos.push(campos_req[index].value)

      }
      fetch("./php/verificar_sesion.php").then(data=>{
        if (data.redirected){
           //inicio
            window.location.assign(data.url)
        }
        else
        {   
            return data.json()
        }
       
     
     }).then(id=>{
        //insertar el material nuevo
        fetch("./php/subir_datos.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
               },     
             body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
              INSERT INTO tb_usuario (N_NOMINA,NOMBRE_USUARIO)
            VALUES (${values_campos[0]},'${values_campos[1]}');
  `})
        }).then(data=>{
            //descerealizar la promesa
           return data.json()
         }).then(respose=>{
            //Seleccionar el material nuevo
     console.log(respose)})
     alert("Usuario subido correctamente");
         })    
    })

      cancelButton_nuevo.addEventListener("click", function () {
        document.querySelector(".modal-content").reset();
        modal.style.display = "none";
      });

      function sum_rest(index){
        const filas = tabla.children[index];
        var btn_eliminar=filas.querySelector(".button_eliminar");
        //Cambiar el valor del input

        async function eliminar_usuario(numero){
         await fetch("./php/verificar_sesion.php").then(data=>{
                if (data.redirected){
                   //inicio
                    window.location.assign(data.url)
                }
                else
                {   
                    return data.json()
                }
               
             
             }).then(id=>{
                //insertar el material nuevo
                fetch("./php/subir_datos.php", {
                    method: "POST",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                        //mandar la query con la que queremos obtener los datos de la tabla
                       },     
                     body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                      DELETE FROM tb_usuario WHERE ID_USUARIO=${numero} ;
          `})
                }).then(data=>{
                    //descerealizar la promesa
                   return data.json()
                 }).then(respose=>{
                    //Seleccionar el material nuevo
             console.log(respose)})
           
                 })   


        }
        //eliminar producto
        btn_eliminar.addEventListener("click",()=>{
           let numero=filas.querySelector(".id_user").id;
            eliminar_usuario(numero)
           alert("Usuario eliminado correctamente");
           location.reload()
            filas.remove() 
        })
}



fetch("./php/verificar_sesion.php").then(data=>{
    if (data.redirected){
       //inicio
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }
   
 
 }).then(id=>{
    //insertar el material nuevo
    fetch("./php/subir_datos.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
          SELECT SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada
`})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //Seleccionar el material nuevo
 console.log(respose)})

     })    
