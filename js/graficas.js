
const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
const titulo=form.querySelector(".nombre_titulo");
const boton_añadir=form.querySelector(".añadirProduct");
var tabla=form.querySelector(".tabla_cuerpo");
var tabla_entradas_salidas=form.querySelector(".tabla_entradas_salidas");
var tabla_criticos=form.querySelector(".tabla_criticos");
const spinner = document.getElementById('spinner_d');
spinner.style.animation = 'none';
//Se declaran las variables necesarias
var descripciones=[];
var modelo_elegido;
var modelos=[];
var fechas_base=[];
const input_busqueda=form.querySelector(".input_actualizar");
var fecha_datos=document.getElementById("fecha_in");
var entradas=[];
var salidas=[];
var porcentaje_criticos=[];
var Stock=[];
var Fechas_acomodadas=[];
let id_material;
var miGrafico;
var grafica_entradas;
var grafica_criticos;
var graficacion_obj="Totales";
const boton_totales=form.querySelector(".totales");
const boton_guardar_reporte=form.querySelector(".Guardar");
fecha_datos.value=new Date().toLocaleDateString('en-CA')

// Declarar la estructura de la tabla
function crear_Tabla(tabla_in,mes){
       var fila_a=`
    <td id="${tabla_in.ID_MES}" class="id_material_ob" style="
    background-color: #ffffff;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;
    ">${mes}</td>
    <td>$ ${separar_info(parseInt(tabla_in.VALOR_TOTAL).toString()) }</td>
`
//Guardar el valor de salidas, entradas y stock
   // <td>${tabla_in.PIEZAS_T_ENTRADA}</td>
   //  <td>${tabla_in.PIEZAS_T_SALIDA}</td>
   //  <td>${parseInt(tabla_in.NUMERO_PIEZAS)}</td>
// console.log(tabla_in.VALOR_TOTAL)
Stock.push(parseInt(tabla_in.VALOR_TOTAL))
return fila_a;
}
function entradas_salidas(tabla_in,mes){
       var fila_a=`
    <td id="${tabla_in.ID_MES}" class="id_material_ob" style="
    background-color: #ffffff;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;
    ">${mes}</td>
   <td>$ ${separar_info(parseInt(tabla_in.VALOR_T_ENTRADA).toString())}</td>
   <td>$ ${separar_info(parseInt(tabla_in.VALOR_T_SALIDA).toString()) }</td>
`
salidas.push(parseInt(tabla_in.VALOR_T_SALIDA))
entradas.push(parseInt(tabla_in.VALOR_T_ENTRADA))
return fila_a;
}
function criticos(tabla_in,mes){
       var fila_a=`
    <td id="${tabla_in.ID_MES}" class="id_material_ob" style="
    background-color: #ffffff;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;
    ">${mes}</td>
   <td>${parseInt(tabla_in.NUM_CRITICOS)}</td>
   <td>${parseInt(tabla_in.BAJO_REORDEN)}</td>
   <td>${parseInt(tabla_in.OPTIMO)}</td>
   <td>${parseInt(tabla_in.PORCENTAJE)}   %</td>
         
`
porcentaje_criticos.push(tabla_in.PORCENTAJE)
return fila_a;
}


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
      let modelos_t=[];
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase())||modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
            results.push(descripciones[index])
            modelos_t.push(modelos[index])
         }
      }
      //eliminar datos de la lista
      document.getElementById("resultados").innerHTML='';
      
   if(results.length>0){
      //ciclo para añadir a la lista el contenido

       for (let i = 0; i < results.length; i++) {
    let li=document.createElement("li");
         li.textContent=results[i];
          li.id=i;

         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados").appendChild(li)
          li.onclick = function(i) {
                  // alert(`¡Click detectado! ${i.target.id}`);
                  document.getElementById("adir_input").value=results[i.target.id];
                  // console.log(results[i.target.id],modelos_t[i.target.id])
                  modelo_elegido=modelos_t[i.target.id];
                  document.getElementById("resultados").style.display="none";
                  graficacion_obj= document.getElementById("adir_input").value
                  for (let i = 0; i < inventario_bases.length; i++) {
               if(inventario_bases[i].DESCRIPCION_MATERIAL==graficacion_obj && inventario_bases[i].MODELO==modelo_elegido ){
               // if(inventario_bases[i].DESCRIPCION_MATERIAL==graficacion_obj){
                  id_material=inventario_bases[i].ID_MATERIAL;
                  break;
               } 
               
            }
         };        
         
      }
   }
   })
}
//verificar que hay sesion iniciada
verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  console.log(almacen)
  let separar_almacen=almacen.split(",");
   // Seleccionan los materiales
   separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
//   console.log(separar_almacen)
 await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION where ID_ALMACEN IN (${separar_almacen}) ORDER BY ID_MATERIAL; `}).then(respose=>
    {
       //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
inventario_bases=respose
if (respose.length){
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
    
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
      modelos.push(respose[index].MODELO);
   }
}else{
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_bases.push(respose);
   modelos.push(respose.MODELO);
}
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
     
    })
   
   })
   boton_guardar_reporte.addEventListener("click",async ()=>{
      spinner.style.animation = 'spin 2s linear infinite';
      // boton_guardar_reporte.disabled = true;
      //    //    await fetchData()
         
             setTimeout(async () => {
         await verificar_sesion_activa().then(async ({ID,almacen})=>{
    let id=ID
                 let separar_almacen=almacen.split(",");
              separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
              console.log(separar_almacen)
              if(separar_almacen.length>5){
               alert("Seleccione solo un almacen");
              }else{
               await Query_obtener_t("./php/peticiones/reporte_mensual.php",{ ID_ADMIN:id,consulta:`
               SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
               FROM 
                  tb_material
               INNER JOIN 
                  tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION ORDER BY ID_MATERIAL; `,almacen:separar_almacen}).then(respose=>{
                     console.log(respose)
                     // Segun la respuesta se manda la alerta correspondiente
                     if(respose){
                        alert("Reporte del mes generado existosamente");
                     }else{
                        alert("Ya ha creado el reporte de esta fecha");
                     }
           
                   })
              }
               
                  // No importa el select aqui si no el archivo que se llama
                   
                  
                  })
                 // console.log("This message is delayed by 2 seconds");
                 spinner.style.animation = 'none';
                 $('#spinner').modal('hide');
             }, 1000);
           
             
             // cerrar_modal();

            //  setTimeout(() => {
            //      // console.log("This message is delayed by 2 seconds");
            //      spinner.style.animation = 'none';
            //      $('#spinner').modal('hide');
            //      alert("No hay reportes en esta fecha")
            //  }, 1000);
// let tabla_seleccionada= carousel_contenedor.querySelector(".active");
      // Al dar click al bton guardar reporte
     
     
   })
   //Funcion para graficar los datos

async function fetch_datos_graficar(valor_meses,material){
   // se separa el valor del mes segun su diagonal

      //   console.log(event.target)
      await verificar_sesion_activa().then(async ({ID,almacen})=>{
    
    let id=ID
  console.log(almacen)
  let separar_almacen=almacen.split(",");
 
  separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
  
   valor_meses=valor_meses.split("-");
   
   valor_mes_elegido=parseInt(valor_meses[1]);
   valor_año_elegido=parseInt(valor_meses[0]);
   let texto_consulta;
   console.log(`
a
      `)
      
   //Segun el valor que se elija se selecciona la consulta
   if (id_material && material!="Totales"){
      texto_consulta=`
      SELECT tb_material.ID_MATERIAL,tb_valor_men.ID_MES, tb_mes.MES, SUM(NUMERO_PIEZAS)AS NUMERO_PIEZAS,SUM(VALOR_TOTAL)AS VALOR_TOTAL, SUM(PIEZAS_T_ENTRADA)AS PIEZAS_T_ENTRADA, SUM(PIEZAS_T_SALIDA)AS PIEZAS_T_SALIDA, SUM(VALOR_T_ENTRADA)AS VALOR_T_ENTRADA, SUM(VALOR_T_SALIDA)AS VALOR_T_SALIDA FROM 
       tb_valor_men
       INNER JOIN tb_material ON tb_valor_men.ID_MATERIAL=tb_material.ID_MATERIAL
    INNER JOIN tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES where PERIODO_REALIZACION='Mensual' AND tb_material.ID_ALMACEN IN (${separar_almacen}) AND (tb_material.ID_MATERIAL=${id_material} AND (concat(tb_mes.YEAR=${valor_año_elegido} and tb_mes.MES>=${valor_mes_elegido}) OR concat(tb_mes.YEAR=${valor_año_elegido+1} and tb_mes.MES<${valor_mes_elegido}))) GROUP BY tb_valor_men.ID_MES ORDER by tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA       
    `
   }else{
      texto_consulta=`
      SELECT tb_material.ID_MATERIAL,tb_valor_men.ID_MES, tb_mes.MES, SUM(NUMERO_PIEZAS)AS NUMERO_PIEZAS,SUM(VALOR_TOTAL)AS VALOR_TOTAL, SUM(PIEZAS_T_ENTRADA)AS PIEZAS_T_ENTRADA, SUM(PIEZAS_T_SALIDA)AS PIEZAS_T_SALIDA, SUM(VALOR_T_ENTRADA)AS VALOR_T_ENTRADA, SUM(VALOR_T_SALIDA)AS VALOR_T_SALIDA FROM 
       tb_valor_men
       INNER JOIN tb_material ON tb_valor_men.ID_MATERIAL=tb_material.ID_MATERIAL
    INNER JOIN tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES where PERIODO_REALIZACION='Mensual' AND tb_material.ID_ALMACEN IN (${separar_almacen}) AND (concat(tb_mes.YEAR=${valor_año_elegido} and tb_mes.MES>=${valor_mes_elegido}) OR concat(tb_mes.YEAR=${valor_año_elegido+1} and tb_mes.MES<${valor_mes_elegido})) GROUP BY tb_valor_men.ID_MES ORDER by tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA
  `;
   }
   let texto_criticos=`SELECT tb_mes.ID_MES, SUM(tb_criticos.NUM_CRITICOS) AS NUM_CRITICOS,SUM(tb_criticos.BAJO_REORDEN) AS BAJO_REORDEN, SUM(tb_criticos.OPTIMO) AS OPTIMO,ROUND((SUM(tb_criticos.OPTIMO)*100)/SUM(tb_criticos.NUM_CRITICOS),0) AS PORCENTAJE FROM 
      tb_criticos INNER JOIN 
       tb_mes ON tb_criticos.ID_MES = tb_mes.ID_MES where tb_criticos.ID_ALMACEN IN (${separar_almacen}) AND (concat(tb_mes.YEAR=${valor_año_elegido} and tb_mes.MES>=${valor_mes_elegido}) OR concat(tb_mes.YEAR=${valor_año_elegido+1} and tb_mes.MES<${valor_mes_elegido})) GROUP BY tb_criticos.ID_MES ORDER by tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA;
      `
   console.log(texto_consulta)
   console.log(texto_criticos)
  await verificar_sesion_activa().then(async ({ID,almacen})=>{
    
    let id=ID
  console.log(almacen)
  let separar_almacen=almacen.split(",");
   separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})

  await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:texto_criticos
  }).then( async resposes=>
    {

  await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:texto_consulta
  }).then( async respose=>
    {
      // Se manda la consulta
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose)
//Se verifica si hay grafico
   if ( miGrafico ) {
      miGrafico.destroy();
      grafica_entradas.destroy();
      grafica_criticos.destroy();
  }
  
   fechas_base=[];
   Fechas_acomodadas=[];
   salidas=[];
   entradas=[];
   Stock=[];
   porcentaje_criticos=[];
   tabla.innerHTML="";
   tabla_entradas_salidas.innerHTML="";
   tabla_criticos.innerHTML="";
   //Diccionario por defecto y array de meses tb_criticos.NUM_CRITICOS AS NUM_CRITICOS,tb_criticos.BAJO_REORDEN AS BAJO_REORDEN,tb_criticos.OPTIMO AS OPTIMO,tb_criticos.PORCENTAJE AS PORCENTAJE FROM 
let diccionario_defecto={ID_MES:0,PIEZAS_T_SALIDA:0,PIEZAS_T_ENTRADA:0,NUMERO_PIEZAS:0,VALOR_T_ENTRADA:0,VALOR_T_SALIDA:0,VALOR_TOTAL:0,NUM_CRITICOS:0,BAJO_REORDEN:0,OPTIMO:0,PORCENTAJE:0}
   let Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
   if (respose.length){
      for (let index = 0; index < respose.length; index++) {
         for (let count = 0; count < resposes.length; count++) {
            if(respose[index].ID_MES==resposes[count].ID_MES){
            respose[index]={...respose[index],...resposes[count]}
            break
            }
         }
         
      }
      fechas_base=respose
      if(respose.length<12){
         // Si hay menos de 12 meses cargados
         let meses_año=0;

         for (let index = valor_mes_elegido-1; index <valor_mes_elegido+11; index++) {
            //Si el index es mayor a 11
            if(index>11){
               if (respose[meses_año]){
                  console.log(index-12)
                  //Si el mes existente es igual al index
                 if (respose[meses_año].MES-1==index-12){
                  // LLamar funcion
                  identificar_Tabla(respose[meses_año],Meses_letras[index-12])
                  meses_año++;
                 }
                 else{
                  //llamar funcion
                  identificar_Tabla(diccionario_defecto,Meses_letras[index-12])
                 }
               }
               else{
                  identificar_Tabla(diccionario_defecto,Meses_letras[index-12])  
               }
               Fechas_acomodadas.push(Meses_letras[index-12])
               }else{
                
               if (respose[meses_año]){
                  // console.log(respose[meses_año].MES,index)
                  //Si el mes existente es igual al index
                  if (respose[meses_año].MES-1==index){
                  // llamar funcion
                   identificar_Tabla(respose[meses_año],Meses_letras[index])
                   meses_año++;
                  }
                  else{
                     //llamar funcion
                   identificar_Tabla(diccionario_defecto,Meses_letras[index])
                  }
                }
                else{
                  //llamar funcion
                   identificar_Tabla(diccionario_defecto,Meses_letras[index])
 
                }
                Fechas_acomodadas.push(Meses_letras[index])
            }
         }
      }

   }else{
      alert("Fechas no encontradas")
   }
   //Si el valor del mes es igual a 0 se escribe que pertenecen al mismo año
   let texto="";
   if (material!="Totales"){
      texto= " Marca: "+modelo_elegido.substring(0,10) ;
   }
   if (valor_mes_elegido-1==0){
      titulo.children[0].textContent="Reportes de "+ material.substring(0,15)+texto + " del "+(valor_año_elegido)+"-"+(valor_mes_elegido)+ " a "+((valor_año_elegido))+"-"+(12);

   }else{
      titulo.children[0].textContent="Reportes de "+material.substring(0,15) + texto +  " del "+(valor_año_elegido)+"-"+(valor_mes_elegido)+ " a "+((valor_año_elegido+1))+"-"+(valor_mes_elegido-1);
   }
   //llamar la funcionalidad del grafico
   let almacen = await almacenes()
    let almacenes_bol ="";
    console.log(almacen)
  if(almacen.length>1){
      // Colocar la comparativa con el valor de los almacenes despues.
    almacenes_bol="TOTAL "+ almacen[0]["PROPIETARIO"]+ " " 
  }else{
   almacenes_bol=almacen[0]["NOMBRE_ALMACEN"]+ " "
  }
         
        grafico(valor_año_elegido,material,almacenes_bol);
        grafico_entradas_salidas(valor_año_elegido,material,almacenes_bol)
        grafico_criticos(valor_año_elegido,material,almacenes_bol)
       })
    })
      })
   }
)}
// salir de la ventana

// Evento que revela el menu desplegable de pestañas

//obtener los datos de la fecha de la url
// const params = new URLSearchParams(window.location.search);
// const fecha_fin = params.get("fechaf");
// const fecha_in= params.get("fechai");

// //colocar en el titulo la fecha
// titulo.children[0].textContent="Reportes de fecha: "+ fecha_in+"  a la fecha: "+fecha_fin

// console.log(fecha_in+Date(2025,1,22))

// var imagen_menu=document.querySelector(".imagenMenu");
// Cuando el usuario presione en cualquier lugar se cierra el modal
// window.onclick = function(event) {
//    if(event.target==  ayudaDialog){
//       ayudaDialog.close();
//    }
//  if (event.target!=imagen_menu){
//       barra.style.display="none"
//  }

// }
//Regresar al index cuando se regrese desde otra pagina

//Funcion que segun el valor cargado de meses añade esa tabla
   function identificar_Tabla(lista_datos, mes){
       let añadir=document.createElement("tr");
         añadir.innerHTML=crear_Tabla(lista_datos,mes);
         tabla.append(añadir);
       let añadir2=document.createElement("tr");
         añadir2.innerHTML=entradas_salidas(lista_datos,mes);
         tabla_entradas_salidas.append(añadir2);
        let añadir3=document.createElement("tr");
         añadir3.innerHTML=criticos(lista_datos,mes);
         tabla_criticos.append(añadir3);
   }
   //Al clickear totales se grafica 
boton_totales.addEventListener("click",()=>{
   graficacion_obj="Totales";
   fetch_datos_graficar(fecha_datos.value,graficacion_obj)
})
//Al cambiar el valor de las fechas se grafica segun el objeto
fecha_datos.addEventListener("change",(event=>{
  
   let valor_meses=event.target.value;

   if (graficacion_obj=="Totales"){

      fetch_datos_graficar(valor_meses,graficacion_obj);
   }
   else{

      fetch_datos_graficar(valor_meses,graficacion_obj);
   }
}))
//Funcion que recive el año y el material a greaficar
function grafico(valor_año_elegido,material,almacen){
   let ctx = document.getElementById('grafica_total').getContext('2d');
  var data=
{
          labels: Fechas_acomodadas,
datasets: [{
  label: 'Inventario',
  backgroundColor:'rgb(29, 110, 28)' ,
  data: Stock,
  fill: false,
  borderColor: 'rgb(29, 110, 28)',
//   borderDash: [5, 5],
//   type: 'line',
  order: 0,
  tension: 0.1

}
]
       }
   
   //Se declara el grafico y se cargan los valores de entradas, salidas y stock
    miGrafico = new Chart(ctx, {
      // type: 'bar',
      type: 'bar',
       data: data
      ,
      options: {
          scales: {
             x: {
                    title: {
                        display: true,
                        text: 'MES',   // Tamaño del recuadro de color
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                    }
                },
              y: {
                    title: {
                        beginAtZero: true,
                        display: true,
                        text: 'Valor en pesos MXN',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 16,
                            weight:"bold",
                        }
                    }
                }
          },
          plugins: {
            title: {
              display: true,
              text:("VALOR DEL INVENTARIO "+ almacen+valor_año_elegido),
              font: {
            size: 18,      // Tamaño del título
            weight: 'bold'
        },
              padding:{
               bottom:40   
                  
              }
            },
            tooltip: {
            enabled: false
            },
               legend: {
                        display: true,      // Mostrar leyenda
                        position: 'bottom', // Colocar la leyenda debajo de la gráfica
                        labels: {
                            padding: 20,    // Espacio entre la leyenda y el gráfico
                            boxWidth: 20,   // Tamaño del recuadro de color
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                     },
           animation: false,
        responsive: true,
                     
          },

          

      },
      plugins: [{
        // Plugin para renderizar todos los tooltips permanentemente
        id: 'permanentTooltips',
        afterDraw: (chart) => {
            const { ctx } = chart;
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                chart.getDatasetMeta(datasetIndex).data.forEach((datapoint, index) => {
                  // console.log(separar_info(Number(dataset.data[index])))
                    const tooltipText =dataset.data[index];
                    let valor="$ "+((tooltipText)?separar_info(tooltipText.toString()):0)
                  //   console.log(valor)
                    // Calcula la posición del tooltip encima de la barra
                    const x = datapoint.x;
                    const y = datapoint.y - 10; // Ajusta la altura arriba de la barra

                    ctx.save();
                    ctx.font = '11px Arial';
                    ctx.fillStyle = '#2e2e2e';
                    ctx.textAlign = 'center';
                    ctx.fillText(valor, x, y);
                    ctx.restore();
                });
            });
        }
    }]
  });
 
// miGrafico.update();
}

function grafico_entradas_salidas(valor_año_elegido,material,almacen){
   let ctx = document.getElementById('grafica_entradas').getContext('2d');
  var data=
{
          labels: Fechas_acomodadas,
datasets: [{
label: 'Entradas',
data: entradas,
fill: false,
borderColor: 'rgb(75, 192, 192)',
// backgroundColor:'rgb(215, 77, 77)' ,

backgroundColor: '#1F4675',
order: 1,
tension: 0.1},{
label: 'Salidas',
data: salidas,
fill: false,
borderColor: 'rgb(192, 167, 75)',
// backgroundColor:'rgb(121, 239, 239)' ,
backgroundColor: '#5779A3',
order:1,
tension: 0.1}
]
       }
   
   //Se declara el grafico y se cargan los valores de entradas, salidas y stock
    grafica_entradas = new Chart(ctx, {
      // type: 'bar',
      type: 'bar',
       data: data
      ,
      options: {
          scales: {
             x: {
                    title: {
                        display: true,
                        text: 'MES',   // Tamaño del recuadro de color
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                    }
                },
              y: {
                    title: {
                        beginAtZero: true,
                        display: true,
                        text: 'Valor en pesos MXN',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 16,
                            weight:"bold",
                        }
                    }
                }
          },
          plugins: {
            title: {
              display: true,
              text:("VALOR DE ENTRADAS Y SALIDAS "+ almacen + valor_año_elegido),
              font: {
            size: 18,      // Tamaño del título
            weight: 'bold'
        },
              padding:{
               bottom:40   
                  
              }
            },
            tooltip: {
            enabled: false
            },
               legend: {
                        display: true,      // Mostrar leyenda
                        position: 'bottom', // Colocar la leyenda debajo de la gráfica
                        labels: {
                            padding: 20,    // Espacio entre la leyenda y el gráfico
                            boxWidth: 20,   // Tamaño del recuadro de color
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                     },
           animation: false,
        responsive: true,
                     
          },

          

      },
      plugins: [{
        // Plugin para renderizar todos los tooltips permanentemente
        id: 'permanentTooltips',
        afterDraw: (chart) => {
            const { ctx } = chart;
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                chart.getDatasetMeta(datasetIndex).data.forEach((datapoint, index) => {
                  // console.log(separar_info(Number(dataset.data[index])))
                    const tooltipText =dataset.data[index];
                    let valor="$ "+((tooltipText)?separar_info(tooltipText.toString()):0)
                  //   console.log(valor)
                    // Calcula la posición del tooltip encima de la barra
                    const x = datapoint.x;
                    const y = datapoint.y - 10; // Ajusta la altura arriba de la barra

                    ctx.save();


                    ctx.font = '11px Arial';
                  //   ctx.fillStyle = '#2e2e2e';
                    ctx.textAlign = 'center';
                  //   console.log(ctx)
                     const  textColor= 'rgba(209, 208, 208, 0.85)';
                   const bgColor = '#252525';
                     const paddingX = 6;
                     const paddingY = 4;
                     const textWidth = ctx.measureText(valor).width;
                     const boxWidth = textWidth + paddingX * 2;
                     const boxHeight = 15;
                     ctx.fillStyle = textColor;
                     ctx.beginPath();
                     ctx.roundRect(
                        x - boxWidth / 2,
                        y - boxHeight / 2,
                        boxWidth,
                        boxHeight,
                        4 // radio de esquinas
                     );
                     ctx.fill();

                     // ==== TEXTO ====
                     ctx.fillStyle = bgColor;
                  //   ctx.fillStyle="#c4c4c4"
                    ctx.fillText(valor, x, y);
                    ctx.restore();
                });
            });
        }
    }]
  });
 
// miGrafico.update();
}
function grafico_criticos(valor_año_elegido,material,almacen){
   let ctx = document.getElementById('grafica_criticos').getContext('2d');
  var data=
{
          labels: Fechas_acomodadas,
datasets: [{
label: 'Criticos',
data: porcentaje_criticos,
fill: false,
borderColor: 'rgb(75, 192, 192)',
backgroundColor: '#5a356b',
order: 1,
tension: 0.1}
]
       }
   
   //Se declara el grafico y se cargan los valores de entradas, salidas y stock
    grafica_criticos = new Chart(ctx, {
      // type: 'bar',
      type: 'bar',
       data: data
      ,
      options: {
          scales: {
             x: {
                    title: {
                        display: true,
                        text: 'MES'
                        ,
                     font: {
                            size: 16,
                            weight:"bold",
                        }
                    }
                },
              y: {
                    title: {
                        beginAtZero: true,
                        display: true,
                        text: 'Porcentaje %',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 16,
                            weight:"bold",
                        }
                    }
                }
          },
          plugins: {
            title: {
              display: true,
              text:("Cobertura de criticos "+almacen+ valor_año_elegido),
              font: {
            size: 18,      // Tamaño del título
            weight: 'bold'
        },
              padding:{
               bottom:40   
                  
              }
            },
            tooltip: {
            enabled: false
            },
               legend: {
                        display: true,      // Mostrar leyenda
                        position: 'bottom', // Colocar la leyenda debajo de la gráfica
                        labels: {
                            padding: 20,    // Espacio entre la leyenda y el gráfico
                            boxWidth: 20,   // Tamaño del recuadro de color
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                     },
           animation: false,
        responsive: true,
                     
          },

          

      },
      plugins: [{
        // Plugin para renderizar todos los tooltips permanentemente
        id: 'permanentTooltips',
        afterDraw: (chart) => {
            const { ctx } = chart;
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                chart.getDatasetMeta(datasetIndex).data.forEach((datapoint, index) => {
                  // console.log(separar_info(Number(dataset.data[index])))
                    const tooltipText =dataset.data[index];
                    let valor=((tooltipText)?separar_info(tooltipText.toString()):0)+"%"
                  //   console.log(valor)
                    // Calcula la posición del tooltip encima de la barra
                    const x = datapoint.x;
                    const y = datapoint.y - 10; // Ajusta la altura arriba de la barra

                    ctx.save();


                    ctx.font = '12px Arial';
                  //   ctx.fillStyle = '#2e2e2e';
                    ctx.textAlign = 'center';
                  //   console.log(ctx)
                     const  textColor= 'rgba(209, 208, 208, 0.85)';
                   const bgColor = '#252525';
                     const paddingX = 6;
                     const paddingY = 4;
                     const textWidth = ctx.measureText(valor).width;
                     const boxWidth = textWidth + paddingX * 2;
                     const boxHeight = 15;
                     ctx.fillStyle = textColor;
                     ctx.beginPath();
                     ctx.roundRect(
                        x - boxWidth / 2,
                        y - boxHeight / 2,
                        boxWidth,
                        boxHeight,
                        4 // radio de esquinas
                     );
                     ctx.fill();

                     // ==== TEXTO ====
                     ctx.fillStyle = bgColor;
                  //   ctx.fillStyle="#c4c4c4"
                    ctx.fillText(valor, x, y);
                    ctx.restore();
                });
            });
        }
    }]
  });
 
// miGrafico.update();
}

// var boton_ayuda=document.querySelector(".ayuda_button");
//     var ayudaDialog = document.getElementById("ayuda_dialog");
//     boton_ayuda.addEventListener("click",()=>{
//       ayudaDialog.showModal();
//    })


//    SELECT CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA) as meses,tb_usuario.NOMBRE_USUARIO,sum( tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PEDIDO, tb_pedido_salida.PROYECTO,COUNT(tb_pedido_salida.PROYECTO) as PROYECTO FROM 
//    tb_pedido_salida 
// INNER JOIN 
//    tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES INNER JOIN 
//    tb_usuario ON tb_usuario.ID_USUARIO = tb_pedido_salida.ID_USUARIO  where concat(tb_mes.YEAR=2024 and tb_mes.MES>=6) OR 2025 and tb_mes.MES<6 GROUP BY tb_pedido_salida.ID_MES ORDER by CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA);