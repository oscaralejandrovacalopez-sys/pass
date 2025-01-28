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
    
   
// ciclo para la funcionalidad de las filas pre cargadas
for (let index = 0; index < tabla.children.length; index++) {
    console.log(tabla.children[index])
tabla.children[index].style.backgroundColor="red"
}


   
   //fila pre diseñada
   const fila_a=`
   <th scope="row">None</th>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td>None</td>
                <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese la linea"></td>
                <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el proyecto"></td>
                <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el area"></td>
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
   

  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}