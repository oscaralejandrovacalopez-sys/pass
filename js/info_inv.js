
const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=piezas*costo;
return resultado.toFixed(2);
}
//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //separar json por celda
       var fila_a=`
    <td scope="row">Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</th>
    <td>${tabla_in.DESCRIPCION_MATERIAL}</td>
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
    tabla.append(añadir);
    //actualizar el numero de unidades segun el input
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
    tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION; `})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
    for (let index = 0; index < respose.length; index++) {
        console.log("hola")
        crear_Tabla(respose[index]
        )
        
    }
}else{
    crear_Tabla(respose)
}
      
     })
 })


var N_piezas=2;



// salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}
// salir.addEventListener("click",()=>{
    
// })

// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})      

//fila pre diseñada


// for (let dato_tabla = 0; dato_tabla < 10; dato_tabla++) {
//     var fila_a=`
//     <td scope="row">None</th>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>${dato_tabla}</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
//     <td>None</td>
// `
//     try{
//         var añadir=document.createElement("tr");
//         añadir.innerHTML=fila_a;
//         tabla.append(añadir);
//         //actualizar el numero de unidades segun el input
//      }catch(error){
//         console.log(error)
//      }
    
// }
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
    // color_aviso(fila,index)

}


   
   

  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}
window.addEventListener('pageshow', (event) => {
    if (event.persisted || localStorage.length === 0) {
        window.location.href = 'index.html';
    }})