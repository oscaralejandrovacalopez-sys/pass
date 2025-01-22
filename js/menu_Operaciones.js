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
// ciclo para declarar los botones que disminuiran o 
function sum_rest(index){
   
      // if (arr.includes(index)){
      //    continue
      // }
      const filas = tabla.children[index];
      form.querySelector(".valorp").innerHTML=N_piezas;
      var btn_disminuir=filas.querySelector(".button_menos");
      var btn_añadir=filas.querySelector(".button_mas");
      var btn_eliminar=filas.querySelector(".button_eliminar");
      //eliminar producto
      btn_eliminar.addEventListener("click",()=>{
        
         let numero=filas.querySelector(".numero_unidad").value;
         N_piezas=N_piezas-numero;
         form.querySelector(".valorp").innerHTML=N_piezas;
         filas.remove()
      })
      
      btn_añadir.addEventListener("click",()=>{
         filas.querySelector(".numero_unidad").value++;
         N_piezas++;
         form.querySelector(".valorp").innerHTML=N_piezas;
       })
      
      btn_disminuir.addEventListener("click",()=>{
         if (filas.querySelector(".numero_unidad").value>1){
            filas.querySelector(".numero_unidad").value--;
            N_piezas--;
            form.querySelector(".valorp").innerHTML=N_piezas;
         }

         else {} 
       })

      }
      
    
   

for (let index = 0; index < tabla.children.length; index++) {
sum_rest(index)
}
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");

   

   const fila_a=`
   <th scope="row">None</th>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td>None</td>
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
   añadirButton.addEventListener("click",()=>{
     
      // fila_añadir.id=tabla.children.length
      try{
         var añadir=document.createElement("tr");
         añadir.innerHTML=fila_a;
         tabla.append(añadir)
         
         N_piezas++;
         sum_rest(tabla.children.length-1)
      }catch(error){
         console.log(error)
      }
      
    
   })
   

   boton_añadir.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //modal para ingresar usuario
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   var favDialog = document.getElementById("favDialog");

   // Update button opens a modal dialog
   updateButton.addEventListener("click", function () {
     favDialog.showModal();
   });
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
   // Form cancel button closes the dialog box
   cancelButton.addEventListener("click", function () {
     favDialog.close();
     añadirDialog.close();
   });
   var salidaButton = document.getElementById("conf_S");
   salidaButton.addEventListener("click",()=>{
      
      window.alert("Salida registrada correctamente")
      location.reload()


   })
