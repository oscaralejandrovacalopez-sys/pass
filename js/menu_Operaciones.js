const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];

//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //separar json por celda
       var fila_a=`
    <td scope="row">Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</th>
    <td>${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>${tabla_in.TIPO_REFACCION}</td>
    <td>${tabla_in.CLIENTE}</td>
    <td>${tabla_in.TIEMPO_ENTREGA}</td>
    <td>${tabla_in.CRICTICIDAD}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td>${tabla_in.STOCK_MINIMO}</td>
    <td>${tabla_in.PUNTO_REORDEN}</td>
    <td>${tabla_in.STOCK_OPTIMO}</td>
    <td>${tabla_in.STOCK_MAXIMO}</td>
    <td>${tabla_in.UNIDAD_MATERIAL}</td>
    <td>$${tabla_in.COSTO_UNITARIO/100}</td>
    <td>$${calculo_total(tabla_in.COSTO_UNITARIO,tabla_in.STOCK_ACTUAL)}</td>
    <td>${tabla_in.CONSUMO_MES}</td>
     <td>${tabla_in.TIEMPO_CONSUMO}</td>
`
try{
    //añadir fila
    var añadir=document.createElement("tr");
    añadir.innerHTML=fila_a;
    tabla.append(añadir);
    //actualizar el numero de unidades segun el input
 }catch(error){
    console.log(error)
 }
}
function agregar_lista(){
   for (let index = 0; index < descripciones.length; index++) {
      //fila pre diseñada
// var fila_a=`
// <th scope="row">None</th>
//              <td>None</td>
//              <td>None</td>
//              <td>None</td>
//              <td>None</td>
//              <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese la linea"></td>
//              <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el proyecto"></td>
//              <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el area"></td>
//              <td class="Unidades" id="1">
//                  <button class="button_menos">
//                      <p>-</p>
//                  </button>
//                  <input type="number" value="1" min="1" class="numero_unidad">
//                  <button class="button_mas">
//                      <p>+</p>
//                  </button>
//              </td>
//              <td class="eliminar_P"> 
//                  <button class="button_eliminar">
//                      <p>X</p>
//                  </button>
//              </td>`
    var nuevaOpcion = document.createElement('option');
    nuevaOpcion.value =  descripciones[index];
    datalist.appendChild(nuevaOpcion);
    
  }
}

//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //salir
       window.location.assign(data.url)
   }
   else
   {   
       return data.json()
   }
  

}).then(id=>{
   fetch("./php/obtener_tabla.php", {
       method: "POST",
       headers: {
           'Accept': 'application/json',
           'Content-Type': 'application/json'
          },     
        body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT DESCRIPCION_MATERIAL,MARCA,MODELO,STOCK_ACTUAL,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION; `})
   }).then(data=>{
       //descerealizar la promesa
      return data.json()
    }).then(respose=>{
       //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
   for (let index = 0; index < respose.length; index++) {
      
      //  crear_Tabla(respose[index]
      //  )
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
       
   }
}else{
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   agregar_lista()
   // crear_Tabla(respose)
}
     
    })
})


var N_piezas=2;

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
// ciclo para declarar los botones que disminuiran o aumentaran los productos
function sum_rest(index){
      
      const filas = tabla.children[index];
      //Definir el numero de el input
      input_unidad=filas.querySelector(".numero_unidad");
      var valor_input=parseInt(input_unidad.value)
      
      input_unidad.addEventListener("change",(events )=>{
         
         if (parseInt(filas.querySelector(".numero_unidad").value)>0){
            N_piezas=N_piezas-valor_input+parseInt(filas.querySelector(".numero_unidad").value);
            form.querySelector(".valorp").innerHTML=N_piezas;
            valor_input=parseInt(filas.querySelector(".numero_unidad").value);
         }
         else{
            filas.querySelector(".numero_unidad").value=valor_input;
         }
     
      })

      form.querySelector(".valorp").innerHTML=N_piezas;
      var btn_disminuir=filas.querySelector(".button_menos");
      var btn_añadir=filas.querySelector(".button_mas");
      var btn_eliminar=filas.querySelector(".button_eliminar");
      //eliminar producto
      btn_eliminar.addEventListener("click",()=>{
        
         let numero=filas.querySelector(".numero_unidad").value;
         N_piezas=N_piezas-numero;
         //colocar el valor final de las piezas
         form.querySelector(".valorp").innerHTML=N_piezas;
         filas.remove()
      })
      //añadir 1 pieza con el boton con el mas
      btn_añadir.addEventListener("click",()=>{
         filas.querySelector(".numero_unidad").value++;
         N_piezas++;
         valor_input++;
         //colocar el valor final de las piezas
         form.querySelector(".valorp").innerHTML=N_piezas;
       })
       //añadir 1 pieza con el boton con el menos
      btn_disminuir.addEventListener("click",()=>{
         if (filas.querySelector(".numero_unidad").value>1){
            filas.querySelector(".numero_unidad").value--;
            N_piezas--;
            valor_input--;
            //colocar el valor final de las piezas
            form.querySelector(".valorp").innerHTML=N_piezas;
         }

         else {} 
       })

      }
      
    
   
// ciclo para la funcionalidad de las filas pre cargadas
// for (let index = 0; index < tabla.children.length; index++) {
// sum_rest(index)
// }
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");
    var datalist = document.getElementById('lista_adir');
          
        
          console.log(datalist,descripciones)
      
   //añadir fila al dar click en añadir
   añadirButton.addEventListener("click",()=>{
          
         
      try{
         var añadir=document.createElement("tr");
         añadir.innerHTML=fila_a;
         tabla.append(añadir);
         
         N_piezas++;
         //inicializar la funcionalidad de los botones
         sum_rest(tabla.children.length-1)
      }catch(error){
         console.log(error)
      }
      
    
   })
   
   //mostrar el modal de el boton añadir
   boton_añadir.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //modal para ingresar usuario
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   var favDialog = document.getElementById("favDialog");

   // modal de los usuarios
   updateButton.addEventListener("click", function () {
     favDialog.showModal();
   });
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
   // Cerrar el modal
   cancelButton.addEventListener("click", function () {
     favDialog.close();
     añadirDialog.close();
   });
   //Recargar pantalla cuando se realice la salida
   var salidaButton = document.getElementById("conf_S");
   salidaButton.addEventListener("click",()=>{
      
      window.alert("Salida registrada correctamente")
      location.reload()


   })
  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
  
   if (event.target == añadirDialog||event.target==favDialog) {
   añadirDialog.close();
   favDialog.close();
   }
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}