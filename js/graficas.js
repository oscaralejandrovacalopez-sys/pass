
const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
const titulo=form.querySelector(".nombre_titulo");
const boton_añadir=form.querySelector(".añadirProduct");
var tabla=form.querySelector(".tabla_cuerpo");
var descripciones=[];
var fechas_base=[];
const input_busqueda=form.querySelector(".input_actualizar");
var fecha_datos=document.getElementById("fecha_in");

function crear_Tabla(tabla_in,mes){
   //separar json por celda
       var fila_a=`
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob">${mes}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
`
return fila_a;
}

const ctx = document.getElementById('grafica_entradas').getContext('2d');
        const miGrafico = new Chart(ctx, {
            // type: 'bar',
            type: 'line',
             data: 
            {
                labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo'],
  datasets: [{
    label: 'Entradas',
    data: [65, 59, 80, 81, 56, 55, 40],
    fill: false,
    borderColor: 'rgb(75, 192, 192)',
    tension: 0.1},{
      label: 'Salidas',
      data: [65, 5, 8, 1, 5, 5, 4],
      fill: false,
      borderColor: 'rgb(192, 167, 75)',
      tension: 0.1}]



            //     labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo'],
            //     datasets: [{
            //         label: 'Ventas',
            //         data: [10, 20, 30, 40, 50],
            //         backgroundColor: 'rgba(75, 192, 192, 0.2)',
            //         borderColor: 'rgba(75, 192, 192, 1)',
            //         borderWidth: 1
            //     }]
             },
            options: {
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });








//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];

function agregar_lista(){
   //declarar la funcionalidad al cambiar texto
   input_busqueda.addEventListener("input",()=>{
      let busqueda= document.getElementById("adir_input").value
      //elminar de la vista la lista cuando es vacio
      if (busqueda.trim()===""){
         document.getElementById("resultados").style.display="none";
         return;
      }else{
         document.getElementById("resultados").style.display="block";
      }
     
      let results=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase())){
            results.push(descripciones[index])
            
         }
      }
      //eliminar datos de la lista
      document.getElementById("resultados").innerHTML='';
   if(results.length>0){
      //ciclo para añadir a la lista el contenido
      for (let i = 0; i < results.length; i++) {
         let li=document.createElement("li");
         li.textContent=results[i];
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
            document.getElementById("adir_input").value=results[i];
            document.getElementById("resultados").style.display="none";

         })
         
      }
   }
   })
}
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
  

}).then(id=>{
   fetch("./php/obtener_tabla.php", {
       method: "POST",
       headers: {
           'Accept': 'application/json',
           'Content-Type': 'application/json'
           //mandar la query con la que queremos obtener los datos de la tabla
          },     
        body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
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
if (respose.length){
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
      inventario_bases=respose
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
   }
}else{
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_bases.push(respose)
}
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
     
    })
   
   })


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
//obtener los datos de la fecha de la url
const params = new URLSearchParams(window.location.search);
const fecha_fin = params.get("fechaf");
const fecha_in= params.get("fechai");

//colocar en el titulo la fecha
titulo.children[0].textContent="Reportes de fecha: "+ fecha_in+"  a la fecha: "+fecha_fin

console.log(fecha_in+Date(2025,1,22))

var imagen_menu=document.querySelector(".imagenMenu");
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


fecha_datos.addEventListener("change",(event=>{
  
   let valor_meses=event.target.value;
   valor_meses=valor_meses.split("-")
   valor_mes_elegido=parseInt(valor_meses[1]);
   valor_año_elegido=parseInt(valor_meses[0]);

   fetch("./php/verificar_sesion.php").then(data=>{
      if (data.redirected){
         //salir
          window.location.assign(data.url)
      }
      else
      {   
          return data.json()
      }
     
   
   }).then(id=>{
      fetch("./php/obtener_tabla.php", {
          method: "POST",
          headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
              //mandar la query con la que queremos obtener los datos de la tabla
             },     
           body: JSON.stringify({ ID_ADMIN:id,consulta:`
               SELECT ID_MATERIAL,tb_valor_men.ID_MES, SUM(NUMERO_PIEZAS)AS NUMERO_PIEZAS,SUM(VALOR_TOTAL)AS VALOR_TOTAL, SUM(PIEZAS_T_ENTRADA)AS PIEZAS_T_ENTRADA, SUM(PIEZAS_T_SALIDA)AS PIEZAS_T_SALIDA, SUM(VALOR_T_ENTRADA)AS VALOR_T_ENTRADA, SUM(VALOR_T_SALIDA)AS VALOR_T_SALIDA  FROM 
      tb_valor_men
   INNER JOIN 
      tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES where tb_mes.YEAR=${valor_año_elegido} OR tb_mes.YEAR=${valor_año_elegido-1} GROUP BY tb_valor_men.ID_MES ORDER by CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA); `})
      }).then(data=>{
          //descerealizar la promesa
         return data.json()
       }).then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose)
   fechas_base=[];
   let Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
   if (respose.length){
      for (let index = 0; index < respose.length; index++) {
         // meter todos los datos de los materiales dentro de un array
         fechas_base=respose
         // descripciones.push(respose[index].DESCRIPCION_MATERIAL);
      }
   }else{
      // descripciones.push(respose.DESCRIPCION_MATERIAL);
      fechas_base.push(respose)
   }
   //funcinalidad de elegir datos segun lo que se escriba
   // agregar_lista()
   // for (let i = 0; i < 12; i++) {
   //    var añadir=document.createElement("tr");
   //    añadir.innerHTML=crear_Tabla(fechas_base[i],Meses_letras[]);
   //    tabla.append(añadir);
      
   // }
   console.log(fechas_base)
   
        
       })
      
      })
}))