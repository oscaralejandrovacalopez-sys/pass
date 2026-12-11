
const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
const titulo=form.querySelector(".nombre_titulo");
const boton_añadir=form.querySelector(".añadirProduct");
var tabla=form.querySelector(".tabla_cuerpo");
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
var Stock=[];
var Fechas_acomodadas=[];
let id_material;
var miGrafico;
var graficacion_obj="Totales";
const boton_totales=form.querySelector(".totales");
const boton_guardar_reporte=form.querySelector(".Guardar");
fecha_datos.value=new Date().toLocaleDateString('en-CA')

// Declarar la estructura de la tabla
function crear_Tabla(tabla_in,mes){

       var fila_a=`
    <td id="${tabla_in.ID_MES}" class="id_material_ob" style="
    background-color: #eee;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;
    ">${mes}</td>
     <td>${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.CLIENTE}</td>
   <td>${tabla_in.PIEZAS_T_ENTRADA}</td>
    <td>${tabla_in.PIEZAS_T_SALIDA}</td>
    <td>${parseInt(tabla_in.NUMERO_PIEZAS)}</td>
 
`
   // <td>$ ${parseInt(tabla_in.VALOR_T_ENTRADA) }</td>
   // <td>$ ${parseInt(tabla_in.VALOR_T_SALIDA) }</td>
   //  <td>$ ${parseInt(tabla_in.VALOR_TOTAL) }</td>
//Guardar el valor de salidas, entradas y stock
// console.log(tabla_in.VALOR_TOTAL)
salidas.push(tabla_in.VALOR_T_SALIDA)
entradas.push(tabla_in.VALOR_T_ENTRADA)
Stock.push(tabla_in.VALOR_TOTAL)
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
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
            document.getElementById("adir_input").value=results[i];
            modelo_elegido=modelos_t[i];
            document.getElementById("resultados").style.display="none";
            graficacion_obj= document.getElementById("adir_input").value
           // Se guarda el valor de el inventario seleccionado
            for (let i = 0; i < inventario_bases.length; i++) {
               if(inventario_bases[i].DESCRIPCION_MATERIAL==graficacion_obj && inventario_bases[i].MODELO==modelo_elegido ){
               // if(inventario_bases[i].DESCRIPCION_MATERIAL==graficacion_obj){
                  id_material=inventario_bases[i].ID_MATERIAL;
                  break;
               } 
               
            }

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
   // Seleccionan los materiales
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
               await fetch("./php/verificar_sesion.php").then(data=>{
                  if (data.redirected){
                     //salir
                      window.location.assign(data.url)
                  }
                  else
                  {   
                      return data.json()
                  }
                 
               
               }).then(async id=>{
                  // No importa el select aqui si no el archivo que se llama
                 await fetch("./php/reporte_mensual.php", {
                      method: "POST",
                      headers: {
                          'Accept': 'application/json',
                          'Content-Type': 'application/json'
                          //mandar la query con la que queremos obtener los datos de la tabla
                         },     
                       body: JSON.stringify({ ID_ADMIN:id,consulta:"l"})
                  }).then(data=>{
                      //descerealizar la promesa
                      console.log(data)
                     return data.json()
                   }).then(respose=>{
                     console.log(respose)
                     // Segun la respuesta se manda la alerta correspondiente
                     if(respose){
                        alert("Reporte semanal generado existosamente");
                     }else{
                        alert("Cree el reporte el dia viernes solo una vez");
                     }
           
                   })
                  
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
const numeroDeSemana = fecha => {
    const DIA_EN_MILISEGUNDOS = 1000 * 60 * 60 * 24,
        DIAS_QUE_TIENE_UNA_SEMANA = 7,
        JUEVES = 4;
    fecha = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
    let diaDeLaSemana = fecha.getUTCDay(); // Domingo es 0, sábado es 6
    if (diaDeLaSemana === 0) {
        diaDeLaSemana = 7;
    }
    fecha.setUTCDate(fecha.getUTCDate() - diaDeLaSemana + JUEVES);
    const inicioDelAño = new Date(Date.UTC(fecha.getUTCFullYear(), 0, 1));
    const diferenciaDeFechasEnMilisegundos = fecha - inicioDelAño;
    return Math.ceil(((diferenciaDeFechasEnMilisegundos / DIA_EN_MILISEGUNDOS) + 1) / DIAS_QUE_TIENE_UNA_SEMANA);
};
function fetch_datos_graficar(valor_meses,material){
   // se separa el valor del mes segun su diagonal
   let num_semana= numeroDeSemana(new Date(valor_meses))
   valor_meses=valor_meses.split("-");
   valor_mes_elegido=parseInt(valor_meses[1]);
   valor_año_elegido=parseInt(valor_meses[0]);
   valor_dia_elegido=parseInt(valor_meses[2]);
    
   let texto_consulta;
   //Segun el valor que se elija se selecciona la consulta
   // if (id_material && material!="Totales"){
   //    texto_consulta=`
   //    SELECT ID_MATERIAL,CONCAT( tb_mes.YEAR,'-', tb_mes.MES,'-', tb_mes.DIA) as fecha,tb_valor_men.ID_MES, tb_mes.MES,SUM(NUMERO_PIEZAS)AS NUMERO_PIEZAS,SUM(VALOR_TOTAL)AS VALOR_TOTAL, SUM(PIEZAS_T_ENTRADA)AS PIEZAS_T_ENTRADA, SUM(PIEZAS_T_SALIDA)AS PIEZAS_T_SALIDA, SUM(VALOR_T_ENTRADA)AS VALOR_T_ENTRADA, SUM(VALOR_T_SALIDA)AS VALOR_T_SALIDA  FROM 
   //     tb_valor_men 
   //  INNER JOIN 
   //     tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES where 
   //     ID_MATERIAL=${id_material} AND 
   //     STR_TO_DATE(CONCAT(tb_mes.DIA,'-',  tb_mes.MES,'-', tb_mes.YEAR), '%d-%m-%Y')
   //   BETWEEN STR_TO_DATE(CONCAT(${valor_dia_elegido}, '-', ${valor_mes_elegido}, '-', ${valor_año_elegido}), '%d-%m-%Y')
   //    AND DATE_ADD(STR_TO_DATE(CONCAT(${valor_dia_elegido}, '-', ${valor_mes_elegido}, '-', ${valor_año_elegido}), '%d-%m-%Y'),INTERVAL 84 DAY)
   //     GROUP BY tb_valor_men.ID_MES ORDER by CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA) ;
       
   //  `
   // }else{
   //    texto_consulta=`
   //    SELECT ID_MATERIAL,CONCAT( tb_mes.YEAR,'-', tb_mes.MES,'-', tb_mes.DIA) as fecha,tb_valor_men.ID_MES, tb_mes.MES, SUM(NUMERO_PIEZAS)AS NUMERO_PIEZAS,SUM(VALOR_TOTAL)AS VALOR_TOTAL, SUM(PIEZAS_T_ENTRADA)AS PIEZAS_T_ENTRADA, SUM(PIEZAS_T_SALIDA)AS PIEZAS_T_SALIDA, SUM(VALOR_T_ENTRADA)AS VALOR_T_ENTRADA, SUM(VALOR_T_SALIDA)AS VALOR_T_SALIDA  FROM 
   //     tb_valor_men
   //  INNER JOIN 
   //     tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES where 
   //    STR_TO_DATE(CONCAT(tb_mes.DIA,'-',  tb_mes.MES,'-', tb_mes.YEAR), '%d-%m-%Y')
   //   BETWEEN STR_TO_DATE(CONCAT(${valor_dia_elegido}, '-', ${valor_mes_elegido}, '-', ${valor_año_elegido}), '%d-%m-%Y')
   //    AND DATE_ADD(STR_TO_DATE(CONCAT(${valor_dia_elegido}, '-', ${valor_mes_elegido}, '-', ${valor_año_elegido}), '%d-%m-%Y'),INTERVAL 84 DAY)
   //      GROUP BY tb_valor_men.ID_MES ORDER by CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA);
   //  `;
   // }
   console.log(`
      SELECT tb_valor_men.ID_MATERIAL, DESCRIPCION_MATERIAL,MARCA,CONCAT( tb_mes.YEAR,'-', tb_mes.MES,'-', tb_mes.DIA) as fecha,tb_valor_men.ID_MES, tb_mes.MES, NUMERO_PIEZAS ,VALOR_TOTAL, PIEZAS_T_ENTRADA , PIEZAS_T_SALIDA , VALOR_T_ENTRADA , VALOR_T_SALIDA  FROM 
       tb_valor_men
    INNER JOIN 
       tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES INNER JOIN tb_material on tb_material.ID_MATERIAL=tb_valor_men.ID_MATERIAL 
         where tb_mes.YEAR=${valor_año_elegido} and tb_mes.MES=${valor_mes_elegido} and tb_mes.DIA=${valor_dia_elegido}
        ORDER by CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA);
   `)
   texto_consulta=`
      SELECT tb_valor_men.ID_MATERIAL, DESCRIPCION_MATERIAL,MARCA,CLIENTE,CONCAT( tb_mes.YEAR,'-', tb_mes.MES,'-', tb_mes.DIA) as fecha,tb_valor_men.ID_MES, tb_mes.MES, NUMERO_PIEZAS ,VALOR_TOTAL, PIEZAS_T_ENTRADA , PIEZAS_T_SALIDA , VALOR_T_ENTRADA , VALOR_T_SALIDA  FROM 
       tb_valor_men
    INNER JOIN 
       tb_mes ON tb_valor_men.ID_MES = tb_mes.ID_MES INNER JOIN tb_material on tb_material.ID_MATERIAL=tb_valor_men.ID_MATERIAL 
         where tb_mes.YEAR=${valor_año_elegido} and tb_mes.MES=${valor_mes_elegido} and tb_mes.DIA=${valor_dia_elegido}
        ORDER by CONCAT( tb_mes.YEAR,  tb_mes.MES, tb_mes.DIA);
   `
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
      // Se manda la consulta
      fetch("./php/obtener_tabla.php", {
          method: "POST",
          headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
              //mandar la query con la que queremos obtener los datos de la tabla
             },     
           body: JSON.stringify({ ID_ADMIN:id,consulta:texto_consulta})
      }).then(data=>{
          //descerealizar la promesa
         return data.json()
       }).then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose)
//Se verifica si hay grafico
   if ( miGrafico ) {
      miGrafico.destroy();
  }
  
   fechas_base=[];
   Fechas_acomodadas=[];
   salidas=[];
   entradas=[];
   Stock=[];
   tabla.innerHTML="";
   //Diccionario por defecto y array de meses
let diccionario_defecto={ID_MES:0,PIEZAS_T_SALIDA:0,PIEZAS_T_ENTRADA:0,NUMERO_PIEZAS:0,VALOR_T_ENTRADA:0,VALOR_T_SALIDA:0,VALOR_TOTAL:0}
   // let Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
   
   if (respose.length){
      if (num_semana==1){
         num_semana=52
      }
      fechas_base=respose;
      for (let index = 0; index < respose.length; index++) {
          identificar_Tabla(respose[index],respose[index].fecha)
            // Fechas_acomodadas.push("Semana "+num_semana)
            Fechas_acomodadas.push(respose[index].DESCRIPCION_MATERIAL.substring(0,20))


      }
      // if(respose.length<12){
      //    // Si hay menos de 12 meses cargados
      //    let meses_año=0;
      //    num_semana
      //    for (let index = num_semana; index <num_semana+12; index++) {
      //       //Si el index es mayor a 11
          
      //     if(index>51){   
            
      //       if (respose[meses_año]){
      //             console.log(index-52)
      //             //Si el mes existente es igual al index
      //            if (numeroDeSemana(new Date(respose[meses_año].fecha))==index-52){
      //             // LLamar funcion
      //             identificar_Tabla(respose[meses_año],"Semana "+(index-52))
      //             meses_año++;
      //            }
      //            else{
      //             //llamar funcion
      //             identificar_Tabla(diccionario_defecto,"Semana "+(index-52))
      //            }
      //          }
      //          else{
      //             identificar_Tabla(diccionario_defecto,"Semana "+(index-52))  
      //          }
      //           Fechas_acomodadas.push("Semana "+(index-52))
            

      //       }else{
                
      //          if (respose[meses_año]){
      //             // console.log(respose[meses_año].MES,index)
      //             //Si el mes existente es igual al index
      //             if (numeroDeSemana(new Date(respose[meses_año].fecha))==index){
      //             // llamar funcion
      //              identificar_Tabla(respose[meses_año],"Semana "+index)
      //              meses_año++;
      //             }
      //             else{
      //                //llamar funcion
      //              identificar_Tabla(diccionario_defecto,"Semana "+index)
      //             }
      //           }
      //           else{
      //             //llamar funcion
      //              identificar_Tabla(diccionario_defecto,"Semana "+index)
 
      //           }
      //             Fechas_acomodadas.push("Semana "+index)
      //       }
                
          
      //    }
      // }

   }else{
      alert("Fechas no encontradas")
   }
   //Si el valor del mes es igual a 0 se escribe que pertenecen al mismo año
   let texto="";
   if (material!="Totales"){
      texto= " Marca: "+modelo_elegido.substring(0,10) ;
   }
   titulo.children[0].textContent="Reportes de "+ material.substring(0,15)+texto + " de la "+ Fechas_acomodadas[0]+ " a la "+ Fechas_acomodadas[Fechas_acomodadas.length-1];

  
   //llamar la funcionalidad del grafico
        grafico(valor_año_elegido,material);
       })
      
      })
}
// salir de la ventana
function salir_ventana(){
   fetch("./php/salir_sesion.php"
).then(data=>{
   window.location.assign("./index.html");
})}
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
window.addEventListener('pageshow', (event) => {
   if (event.persisted ) {
       window.location.href = 'index.html';
   }})

//Funcion que segun el valor cargado de meses añade esa tabla
   function identificar_Tabla(lista_datos, mes){
       var añadir=document.createElement("tr");
         añadir.innerHTML=crear_Tabla(lista_datos,mes);
         tabla.append(añadir);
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
function grafico(valor_año_elegido,material){
   let ctx = document.getElementById('grafica_entradas').getContext('2d');
   //Se declara el grafico y se cargan los valores de entradas, salidas y stock
    miGrafico = new Chart(ctx, {
      // type: 'bar',
      type: 'bar',
       data: 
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
,{
  label: 'Stock',
//   backgroundColor:'rgb(52, 216, 49)' ,
  data: Stock,
  fill: true,
  borderColor: 'rgb(52, 216, 49)',
  borderDash: [5, 5],
  type: 'line',
  order: 0,
  tension: 0.1}
]
       },
      options: {
          scales: {
             x: {
                    title: {
                        display: true,
                        text: 'Fechas P/ mes'
                    }
                },
              y: {
                    title: {
                        beginAtZero: true,
                        display: true,
                        text: 'Valor en pesos $',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 12,
                            weight:"bold",
                        }
                    }
                }
          },
          plugins: {
            title: {
              display: true,
              text:("Entradas/Salidas desde: "+ valor_año_elegido+"-"+valor_mes_elegido +" de "+ material.substring(0,15)),
            }
          }
      

      }
  });
}
var Btn_descargar=document.querySelector(".Btn_descargar button")
Btn_descargar.addEventListener("click",()=>{
   let num_semana= numeroDeSemana(new Date(fecha_datos.value))
   console.log(tabla.children)
   if(tabla.children.length>0){
      let diccionario_mod = {};

fechas_base.forEach(obj => {
  Object.entries(obj).forEach(([clave, valor]) => {
    if (!diccionario_mod[clave]) {
      diccionario_mod[clave] = [];
    }
    diccionario_mod[clave].push(valor);
  });
});
    convertidor_excel(diccionario_mod,"RESORTES Semana "+num_semana+ " " + fecha_datos.value,Object.keys(fechas_base[0]))
   }
})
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