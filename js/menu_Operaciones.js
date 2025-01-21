const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones")

menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})
