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
   

 })
const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
const seleccion_inputs =form.querySelectorAll(".checkbox_list input");
const seleccion_in =form.querySelector(".checkbox_list");
const button_reporte=form.querySelector(".btn_ajuste");
var fecha_fin=document.getElementById("fecha_fn");
var fecha_in=document.getElementById("fecha_in");
//obtener la fecha de hoy
const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
var dia=fecha.getDay();
mes++

// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})
//asignar una fecha
var fecha_lugar=año+"-"+mes+"-"+dia
fecha_fin.value==fecha_lugar;
año--;

fecha_in.value=año+"-01-21"
// Saber el numero de reportes seleccionados
var n_reportes=6;
    seleccion_in.addEventListener("click",(event)=>{
        if (event.target.tagName=="INPUT")
        {
            if (seleccion_inputs[event.target.value].checked){
                            n_reportes++;
                        }
                        else{
                            n_reportes--;
                        }
                    }
        
    })
//Validar numero de reportes
button_reporte.addEventListener("click",()=>{
    console.log(n_reportes)
    if (n_reportes<1){
       window.alert("Seleccione minimo un reporte")
    }else{
        let valuei=fecha_in.value;
        let valuef=fecha_fin.value;
        
        window.location.assign("./graficas.html?fechai="+valuei+"&fechaf="+valuef)
    }
})
// salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}
var imagen_menu=document.querySelector(".imagenMenu");
// Cuando el usuario presione en cualquier lugar se cierra el modal
window.onclick = function(event) {

 if (event.target!=imagen_menu){
      barra.style.display="none"
 }

}



// function n_checks(){
    
//     // var array_rep=[];
//     for (let index = 0; index < seleccion_inputs.length; index++) {
//         if (seleccion_inputs[index].checked){
//             n_reportes++;
//         }
//         else{
//             n_reportes--;
//         }
//         // array_rep.push(seleccion_inputs[index].checked)
//     }
   
// }

// seleccion_inputs.addEventListener("click",(event)=>{
//     console.log(event.target)

// })

window.addEventListener('pageshow', (event) => {
    if (event.persisted || localStorage.length === 0) {
        window.location.href = 'index.html';
    }})