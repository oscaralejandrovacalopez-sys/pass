fetch("./php/verificar_sesion.php").then(response=>{
console.log(response)
window.location.assign(response.url)
}).catch(error=>console.log(error))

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

//fila pre diseñada


for (let dato_tabla = 0; dato_tabla < 10; dato_tabla++) {
    var fila_a=`
    <td scope="row">None</th>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>${dato_tabla}</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
    <td>None</td>
`
    try{
        var añadir=document.createElement("tr");
        añadir.innerHTML=fila_a;
        tabla.append(añadir);
        //actualizar el numero de unidades segun el input
     }catch(error){
        console.log(error)
     }
    
}
//funcion que colorea las filas segun el stock
function color_aviso(fila,index){
    if (parseInt(fila.children[8].textContent)>9){
        tabla.children[index].style.backgroundColor="rgb(103, 229, 103)"
        return;
            }
            if (parseInt(fila.children[8].textContent)<3){
                tabla.children[index].style.backgroundColor="rgb(237, 109, 109)"
                return;
                    }
}
var color_fila=true;
// ciclo para colorear de blanco y negro las filas
for (let index = 0; index < tabla.children.length; index++) {
    let fila=  tabla.children[index];
   
   
    if (color_fila){
tabla.children[index].style.backgroundColor="#eee"
color_fila=false
    }
    else{
tabla.children[index].style.backgroundColor="#9e9e9e"
color_fila=true
    }
    // funcion verificar stock
    color_aviso(fila,index)

}


   
   

  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}