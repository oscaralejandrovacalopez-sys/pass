const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
// var tabla=form.querySelector(".tabla_cuerpo");
// const boton_añadir=form.querySelector(".añadirProduct");
// var descripciones=[];
// const input_busqueda=form.querySelector(".input_actualizar");

//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
     body: JSON.stringify({ url:'info_materiales' })// }).then(response=>{
// console.log(response)
// }).catch(error=>console.log(error))
}).then(data=>{
    if (data.redirected){
        //salir
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }})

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
// Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
  if (event.persisted || localStorage.length === 0) {
      window.location.href = 'index.html';
  }})
  // Boton para ayuda
 var boton_ayuda=document.querySelector(".ayuda_button");
  var ayudaDialog = document.getElementById("ayuda_dialog");
  boton_ayuda.addEventListener("click",()=>{
    //enseñar el modal de ayuda
    ayudaDialog.showModal();
 })

 //Cerrar el cuadro de ayuda
 window.onclick = function(event) {
    if (event.target == ayudaDialog) {
    // añadirDialog.close();
    ayudaDialog.close();
    }
    if (event.target!=imagen_menu){
         barra.style.display="none"
    }
 
 }
