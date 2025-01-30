//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //inicio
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
var tabla=form.querySelector(".tabla_cuerpo");
var N_piezas=2;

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
//Funcion para añadir la funcionalidad de los botones de sumar y restar
function sum_rest(index){
   
    const filas = tabla.children[index];
    form.querySelector(".valorp").innerHTML=N_piezas;
    var btn_disminuir=filas.querySelector(".button_menos");
    var btn_añadir=filas.querySelector(".button_mas");
    var btn_eliminar=filas.querySelector(".button_eliminar");
    input_unidad=filas.querySelector(".numero_unidad");
    //Cambiar el valor del input
      var valor_input=parseInt(input_unidad.value)
      input_unidad.addEventListener("change",(events )=>{
         if (parseInt(filas.querySelector(".numero_unidad").value)>0){
            N_piezas=N_piezas-valor_input+parseInt(filas.querySelector(".numero_unidad").value);
            form.querySelector(".valorp").innerHTML=N_piezas;
            valor_input=parseInt(filas.querySelector(".numero_unidad").value);
         }
         else{
            filas.querySelector(".numero_unidad").value=valor_input;
         }})
    //eliminar producto
    btn_eliminar.addEventListener("click",()=>{
      
       let numero=filas.querySelector(".numero_unidad").value;
       N_piezas=N_piezas-numero;
       form.querySelector(".valorp").innerHTML=N_piezas;
       filas.remove()
    })
    //sumar producto
    btn_añadir.addEventListener("click",()=>{
       filas.querySelector(".numero_unidad").value++;
       N_piezas++;
       valor_input++;
       form.querySelector(".valorp").innerHTML=N_piezas;
     })
    //disminuir producto
    btn_disminuir.addEventListener("click",()=>{
       if (filas.querySelector(".numero_unidad").value>1){
          filas.querySelector(".numero_unidad").value--;
          N_piezas--;
          valor_input--;
          form.querySelector(".valorp").innerHTML=N_piezas;
       }

       else {} 
     })

    }
//inicializar las filas por defecto
    for (let index = 0; index < tabla.children.length; index++) {
      sum_rest(index)
      }
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
    var boton_crear_reporte=document.getElementById("Entrada")
//modal para generar ajuste
   boton_crear_reporte.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
    //recargar la pagina al realizar el cambio del modal
   var reporteButton = document.getElementById("conf_Prod");
   reporteButton.addEventListener("click",()=>{
      window.alert("Ajuste realizado exitosamente")
      location.reload()
   })

   var añadirButton = document.getElementById("Agregar");

   
   //diseño de la fila para cargar
   const fila_a=`
                  <th scope="row">None</th>
                  <td>None</td>
                  <td>None</td>
                  <td>None</td>
                  <td>None</td>
                  <td> <input type="text" value="N/A" min="1" class="inputs_datos" placeholder="Ingrese Proveedor"></td>
                  <td> <input type="number" value="20" min="1" class="inputs_datos" placeholder="Ingrese Costo Unitario"></td>
                  <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese RFQ"></td>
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

   //funcionalidad del boton para añadir mas filas
   añadirButton.addEventListener("click",()=>{
   
      try{
         var añadir=document.createElement("tr");
         añadir.innerHTML=fila_a;
         tabla.append(añadir);
         //try para identificar si es un numero el que se agrega en el input
         try{
         var numero_s=parseInt(form.querySelector(".numero_ajus").value);
         if (numero_s.toString()=="NaN" || numero_s<1){
            window.reload()
         }
         }catch(error){
            location.reload()
         }
         //actualizar el numero de unidades segun el input
         tabla.children[tabla.children.length-1].querySelector(".numero_unidad").value=numero_s;
         N_piezas=N_piezas+numero_s;
         sum_rest(tabla.children.length-1);
      }catch(error){
         console.log(error)
      }
      
    
   })


   

var modal = document.getElementById("Entrada_form");

// Boton que abre el modar
var nuevo_p =document.getElementById("Nuevo_producto");

// span que cierra el modal
var span = document.getElementsByClassName("close")[0];

// abrir el modal cuando se clickee
nuevo_p.onclick = function() {
modal.style.display = "block";
}

// cerrr el modal cuando se clickee el span
span.onclick = function() {
modal.style.display = "none";
console.log("hola")
}

// Cuando el usuario presione en cualquier lugar se cierra el modal
window.onclick = function(event) {
   var imagen_menu=document.querySelector(".imagenMenu");
   
if (event.target == modal) {
modal.style.display = "none";
}
if (event.target!=imagen_menu){
   barra.style.display="none"
}
}




