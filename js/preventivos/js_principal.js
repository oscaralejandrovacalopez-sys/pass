

    let header_personalizado = document.querySelector("menu-personalizado");
          header_personalizado.setAttribute("ruta","../componentes/headers/header_actualizado.html")
        customElements.define("menu-personalizado", classMenuPersonalizado)
        

// Salir de la ventana
function salir_ventana(){
//     fetch("./php/salir_sesion.php"
//  ).then(data=>{
//     window.location.assign("./index.html");
//  })
// if(propiedad_global=="MANTENIMIENTO"){
  location.assign("./php/sesion/salir_sesion.php");
// }
location.assign("./php/sesion/salir_sesion.php");
}

 function Menu_principal(){
    window.location.assign("./menu_principal.html");
 }

 // Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
    
 


    if ((event.persisted && window.location.pathname!=="/SIAM/menu_principal.html")) {
    salir_ventana()
}})
// Obtener digitos con comas
function separar_info(numero){
 
    let multiplo=0;
    let nueva_cadena="";
    contador=1;
    //Por cada 3 digitos en la cadena se coloca una coma 
    // console.log(numero.length)
    for (let index = numero.length; index > 0; index--) {
    
       if (multiplo==contador*3){
          contador++;
          nueva_cadena=","+nueva_cadena;
       }
       nueva_cadena=numero[index-1]+nueva_cadena;
       multiplo++;
       }
       return nueva_cadena;
 }

 async function verificar_sesion_activa() {
    let valor_return;
   await fetch("../php/preventivos/verificar_sesion.php").then(data=>{
    if (data.redirected){
       //inicio
        window.location.assign(data.url)
    }
    else
    {   
        // return data.json()
        // console.log(data.json())
        valor_return=data.json()
        
    }
    })
    return valor_return;
 }
 async function Query_obtener_t(Direccion,Query) {
    let result;
// console.log(Direccion,Query)
    await verificar_sesion_activa().then(async p=>{
    await fetch(Direccion, {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify(Query)
    }).then( data=>{
        if(data.redirected){
            // console.log(data.json())
            alert("Permiso denegado")
            location.assign(data.url)
        }
        // console.log(data.body)
        //descerealizar la promesa
      result=data.json();
     })
    })
    
     return result;
 }
// const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
// const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl))
function valor_indefinido(valor){
   if(!valor || valor.toString()=="undefined"){
  alert("Valor inexistente");
  return false;
}
return true
}
function getWeekNumber(date) {
    const startDate = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));
    //  console.log(days)
    return [Math.ceil((days + startDate.getDay() + 1) / 7),date.getMonth()];
}