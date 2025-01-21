const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
const tabla=form.querySelector(".tabla_cuerpo");
var valor_in=0;
var N_piezas=2;


// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})
// ciclo para declarar los botones que disminuiran o 
function sum_rest(){
    for (let index = valor_in; index < tabla.children.length; index++) {
      const filas = tabla.children[index];
      form.querySelector(".valorp").innerHTML=N_piezas;
      var btn_disminuir=filas.querySelector(".button_menos");
      var btn_añadir=filas.querySelector(".button_mas");;
      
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
      valor_in=tabla.children.length
   
}
sum_rest()
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   var favDialog = document.getElementById("favDialog");

   // Update button opens a modal dialog
   updateButton.addEventListener("click", function () {
     favDialog.showModal();
   });

   // Form cancel button closes the dialog box
   cancelButton.addEventListener("click", function () {
     favDialog.close();
   });
 



// for (let index = 0; index < array.length; index++) {
//    const element = array[index];
//    var btn_añadir=form
//    var btn_disminuir=;
   
// }