const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var N_piezas=2;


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
for (let index = 0; index < tabla.children.length; index++) {
sum_rest(index)
}
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");

   
   //fila pre diseñada
   const fila_a=`
   <th scope="row">None</th>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese la linea"></td>
                <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el proyecto"></td>
                <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el area"></td>
                <td class="Unidades" id="1">
                    <button class="button_menos">
                        <p>-</p>
                    </button>
                    <input type="number" value="1" min="1" class="numero_unidad">
                    <button class="button_mas">
                        <p>+</p>
                    </button>
                </td>
                <td class="eliminar_P"> 
                    <button class="button_eliminar">
                        <p>X</p>
                    </button>
                </td>`
   //añadir fila al dar click en añadir
   añadirButton.addEventListener("click",()=>{
      try{
         var añadir=document.createElement("tr");
         añadir.innerHTML=fila_a;
         tabla.append(añadir)
         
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