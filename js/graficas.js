const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
const titulo=form.querySelector(".nombre_titulo");

// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})
const params = new URLSearchParams(window.location.search);
const fecha_fin = params.get("fechaf");
const fecha_in= params.get("fechai");

titulo.children[0].textContent="Reportes de fecha: "+ fecha_in+"  a la fecha: "+fecha_fin
