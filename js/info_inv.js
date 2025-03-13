const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");
console.log(document.documentElement.scrollHeight);

//Declarar arrays con los datos
var modelos=[];
var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];
var total_piezas=0;
var total_valor=0;
var total_material=0;
var info_temp=[];
// Funcion para obtener los numeros separados por comas
function separar_info(numero){
   
    let multiplo=0;
    let nueva_cadena="";
    contador=1;
    //Por cada 3 digitos en la cadena se coloca una coma 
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
//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=piezas*costo;
return resultado.toFixed(2);
}
//Funcion agregar color a la tabla
function colorear_tabla(color_fila){
    for (let i = 0; i < tabla.children.length; i++) {
        let fila=  tabla.children[i];
        //Si true color blanco
  if (color_fila){
tabla.children[i].style.backgroundColor="#eee"
color_fila=false
  }
  //Color gris
  else{
tabla.children[i].style.backgroundColor="#9e9e9e"
color_fila=true
  }
  // funcion verificar stock
   color_aviso(fila,i)
     }
}
function agregar_lista(){
    //declarar la funcionalidad al cambiar texto
    input_busqueda.addEventListener("input",()=>{
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()===""){
         tabla.innerHTML=info_temp;
         let color_fila=true;
            color_fila=true;
       //Colorear tabla blanco y gris
            colorear_tabla(color_fila);
          return;
       }else{
       }
      
       let results=[]
       //Ciclo para añadir los elementos que incluyan lo que se escriba
       for (let index = 0; index < descripciones.length; index++) {
          if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) ||  modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
             results.push(inventario_bases[index])
          }
       }
       //eliminar datos de la lista
       tabla.innerHTML="";
       let color_fila=true;
    if(results.length>0){
    //    ciclo para añadir a la lista el contenido
       for (let i = 0; i < results.length; i++) {
             //Inicializar la tabla
          crear_Tabla(results[i]);
      
       }
       color_fila=true;
       //Colorear tabla blanco y gris
       colorear_tabla(color_fila)
    }
    })
    
 }
//agregar filas a los estantes

function crear_Tabla(tabla_in){
 
   //Declarar la variable con los valores de la fila
       var fila_a=`
    <td scope="row">Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</th>
    <td style="background-color: #eee;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>${tabla_in.TIPO_REFACCION}</td>
    <td>${tabla_in.CLIENTE}</td>
    <td>${tabla_in.TIEMPO_ENTREGA}</td>
    <td>${tabla_in.CRICTICIDAD}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td>${tabla_in.STOCK_MINIMO}</td>
    <td>${tabla_in.PUNTO_REORDEN}</td>
    <td>${tabla_in.STOCK_OPTIMO}</td>
    <td>${tabla_in.STOCK_MAXIMO}</td>
    <td>${tabla_in.UNIDAD_MATERIAL}</td>
    <td>$${tabla_in.COSTO_UNITARIO}</td>
    <td>$${calculo_total(tabla_in.COSTO_UNITARIO,tabla_in.STOCK_ACTUAL)}</td>
    <td>${tabla_in.CONSUMO_MES}</td>
     <td>${tabla_in.TIEMPO_CONSUMO}</td>
`
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            if (parseInt(tabla_in.STOCK_ACTUAL)<=parseInt(tabla_in.PUNTO_REORDEN)){
                tabla.prepend(añadir);
                return;
                    }
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
}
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
    }
   
// si hay sesion, obtener los datos para llenar la tabla de materiales
 }).then(id=>{
    fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT 
   *
FROM 
    tb_material
INNER JOIN 
    tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION ORDER BY ID_MATERIAL; `})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
let color_fila=true;
if (respose.length){
    inventario_bases=respose;
    
    for (let index = 0; index < respose.length; index++) {
       //meter todos los datos de los materiales dentro de un array
       descripciones.push(respose[index].DESCRIPCION_MATERIAL);
       modelos.push(respose[index].MODELO);
       //Ir sumando segun el numero de piezas y su precio

       total_material++;
       total_piezas+=parseInt(respose[index].STOCK_ACTUAL);
       total_valor+=parseFloat(calculo_total(respose[index].COSTO_UNITARIO,respose[index].STOCK_ACTUAL));
       crear_Tabla(respose[index])
       
    }
 }else{
     //meter el resultado en un array
    descripciones.push(respose.DESCRIPCION_MATERIAL);
    modelos.push(respose.MODELO);
   
    info_temp.push(respose)
      //Ir sumando segun el numero de piezas y su precio
    total_material++;
    total_piezas+=parseInt(respose.STOCK_ACTUAL);
    total_valor+=parseFloat(calculo_total(respose.COSTO_UNITARIO,respose.STOCK_ACTUAL));
    crear_Tabla(respose)
 }
 info_temp=tabla.innerHTML;
 // LLamar la funcion para colar los valores separados por comas en la vista
 document.querySelector(".Valor_material").textContent= separar_info(total_material.toString());
//  console.log(parseInt)
 document.querySelector(".Valor_piezas").textContent= separar_info(total_piezas.toString());
 document.querySelector(".Valor_valor").textContent= separar_info(parseInt(total_valor).toString());
 
 
 //funcinalidad de elegir datos segun lo que se escriba
 agregar_lista();
 color_fila=true;
 //Agregar color a la tabla
colorear_tabla(color_fila);
     })
 })

// salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}

// Evento que revela el menu desplegable de pestañas
// menu.addEventListener("click",()=>{
//    if (barra.style.display=="block")
//       barra.style.display="none"
//    else (barra.style.display="block")

// })      

//funcion que colorea las filas segun el stock
function color_aviso(fila,index){
    if (parseInt(fila.children[8].textContent)>fila.children[12].textContent){
      //   tabla.children[index].style.backgroundColor="rgb(103, 229, 103)"
        tabla.children[index].className="table-info";
        return;
            }
            if (parseInt(fila.children[8].textContent)<=fila.children[10].textContent){
               //  tabla.children[index].style.backgroundColor="rgb(237, 109, 109)"
               tabla.children[index].className="table-danger";
                return;
                    }
}

  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
//   window.onclick = function(event) {
//    if (event.target!=imagen_menu){
//         barra.style.display="none"
//    }
// }
// Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
   console.log(localStorage)
    if (event.persisted) {
      alert("me meti en pageshow");
        window.location.href = 'index.html';
    }})
    // Boton para ayuda
   // var boton_ayuda=document.querySelector(".ayuda_button");
    var ayudaDialog = document.getElementById("ayuda_dialog");
   //  boton_ayuda.addEventListener("click",()=>{
   //    //enseñar el modal de ayuda
   //    // ayudaDialog.showModal();
   // })
  
   //Cerrar el cuadro de ayuda
   // window.onclick = function(event) {
   //    if (event.target == ayudaDialog) {
   //    // añadirDialog.close();
   
   //    // document.querySelector('.modal').modal('toggle');
   //    // console.log(ayudaDialog.modal('hidden'))
   //    // ayudaDialog.modal('toggle');
   //    }
   //    if (event.target!=imagen_menu){
   //         barra.style.display="none"
   //    }
   
   // }
   var scrollBartabla =document.querySelector(".tabla");
   document.addEventListener('keydown', function(event) {
      console.log(scrollBartabla);
      switch(event.key) {
          case 'ArrowUp':
            scrollBartabla.scrollBy(0, -50); // Mueve el scroll hacia arriba
              break;
          case 'ArrowDown':
            scrollBartabla.scrollBy(0, 50); // Mueve el scroll hacia abajo
              break;
          case 'ArrowLeft':
            scrollBartabla.scrollBy(-50, 0); // Mueve el scroll hacia la izquierda
              break;
          case 'ArrowRight':
            scrollBartabla.scrollBy(50, 0); // Mueve el scroll hacia la derecha
              break;
      }
  });
    // UPDATE tb_material SET STOCK_MINIMO=ROUND(((TIEMPO_ENTREGA/TIEMPO_CONSUMO)*CONSUMO_MES) ,0) ;

    // UPDATE tb_material SET PUNTO_REORDEN=ROUND((CONSUMO_MES/2)+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_OPTIMO=ROUND(CONSUMO_MES+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_MAXIMO=ROUND(STOCK_OPTIMO*1.2 ,0) ;