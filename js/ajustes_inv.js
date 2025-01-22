const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");



// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})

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
   reporteButton.addEventListener("click",()=>{
      window.alert("Ajuste realizado exitosamente")
      location.reload()
   })
