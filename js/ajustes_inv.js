//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //Salir al inicio
       window.location.assign(data.url)
   }
   else
   {   
       return data.json()
   }
  

})
// salir de la ventana
function salir_ventana(){
   fetch("./php/salir_sesion.php"
).then(data=>{
   window.location.assign("./index.html");
})}
const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");



// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})
//Abrir el modal para aceptar el ajuste de los datos
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
    var boton_crear_reporte=document.querySelector(".btn_ajuste")

   boton_crear_reporte.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
   var reporteButton = document.getElementById("conf_Prod");
   //Recargar la pagina cuando se realiza el ajuste
   reporteButton.addEventListener("click",()=>{
      window.alert("Ajuste realizado exitosamente")
      location.reload()
   })


var imagen_menu=document.querySelector(".imagenMenu");
// Cuando el usuario presione en cualquier lugar se cierra el modal
window.onclick = function(event) {
   if (event.target == añadirDialog) {
   añadirDialog.close();
   }

 if (event.target!=imagen_menu){
      barra.style.display="none"
 }

}
window.addEventListener('pageshow', (event) => {
   if (event.persisted || localStorage.length === 0) {
       window.location.href = 'index.html';
   }})