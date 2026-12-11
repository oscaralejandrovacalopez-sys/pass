
const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
const titulo=form.querySelector(".nombre_titulo");
const boton_añadir=form.querySelector(".añadirProduct");
var tabla=form.querySelector(".tabla_cuerpo");
const spinner = document.getElementById('spinner_d');
spinner.style.animation = 'none';
//Se declaran las variables necesarias
var nombres=[];
var modelo_elegido;
var Nomina=[];
var fechas_base=[];
const input_busqueda=form.querySelector(".input_actualizar");
var fecha_datos=document.getElementById("fecha_in");
var Correctivos=[];
var Preventivos=[];
var Ratio=[];
var ocupacion_maxima=[];
var porcentaje_ocupacion=[];
var Stock=[];
var Fechas_acomodadas=[];
let id_persona;
let id_sos;
var miGrafico;
var grafico_ocu;
var graficacion_obj="Totales";
const boton_totales=form.querySelector(".totales");
const tiempo_empleados =form.querySelector(".tiempo_empleados")
const button_diario=document.querySelector(".Boton_mostrar_diario .Guardar");
const button_semanal=document.querySelector(".Boton_mostrar_semanal .Guardar");
const button_mensual=document.querySelector(".Boton_mostrar_mensual .Guardar");
fecha_datos.value=new Date().toLocaleDateString('en-CA')
const fechaActual = new Date()
function getWeekNumber(date) {
    const startDate = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));
    //  console.log(days)
    return [Math.ceil((days + startDate.getDay() + 1) / 7),date.getMonth()];
}
var valor_fechas_elegidas="Diario";
button_diario.addEventListener("click",()=>{
   let valor_meses=fecha_datos.value
   valor_fechas_elegidas="Diario"
   tipo_grafico(valor_meses,graficacion_obj,"Diario")
})
button_mensual.addEventListener("click",()=>{
 let valor_meses=fecha_datos.value
    valor_fechas_elegidas="Mensual"
   tipo_grafico(valor_meses,graficacion_obj,"Mensual")
})
button_semanal.addEventListener("click",()=>{
 let valor_meses=fecha_datos.value
   valor_fechas_elegidas="Semanal"
   tipo_grafico(valor_meses,graficacion_obj,"Semanal")
})
// fechaActual.setDate(fechaActual.getDate() - 7);

// const fechaFormateada = fechaActual.toISOString().substring(0, 10);
// Declarar la estructura de la tabla
function crear_Tabla(tabla_in,mes){
   let valor_ratio=(parseInt(tabla_in.DURACION)*100)/((parseInt(tabla_in.DURACION)+parseInt(tabla_in.DURACION_CORRECTIVOS)));
// let diccionario_defecto={DURACION:0,PERIODO:0,FECHA_REALIZACION:"----",PERSONA:""}
       var fila_a=`
    <td id="${tabla_in.ID_MES}" class="id_material_ob" style="
    background-color: #eee;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;
    ">${mes}</td>
   <td>${tabla_in.PERSONA}</td>
    <td>${tabla_in.FECHA_REALIZACION}</td>
    <td>${parseInt(tabla_in.DURACION)}</td>
    <td>${parseInt(tabla_in.DURACION_CORRECTIVOS)}</td>
    <td>${parseInt(valor_ratio)}</td>
`
//Guardar el valor de salidas, entradas y stock
// console.log(tabla_in.VALOR_TOTAL)
fechas_base.push({Posicion:mes, Persona:tabla_in.PERSONA,Periodo:tabla_in.FECHA_REALIZACION,Duracion_Preventivos:tabla_in.DURACION,Duracion_Correctivos:tabla_in.DURACION_CORRECTIVOS })
Preventivos.push(tabla_in.DURACION)
Correctivos.push(tabla_in.DURACION_CORRECTIVOS)
Ratio.push(valor_ratio)
// Stock.push(tabla_in.DURACION)
return fila_a;
}

//Declarar arrays con los datos

var nombres_trabajadores=[];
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
      for (let index = 0; index < nombres.length; index++) {
         if(nombres[index].toLowerCase().includes(busqueda.toLowerCase())||Nomina[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
            results.push(nombres[index])
            modelos_t.push(Nomina[index])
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
                  console.log(modelo_elegido)
                  document.getElementById("resultados").style.display="none";
                  graficacion_obj= document.getElementById("adir_input").value
                  for (let i = 0; i < nombres_trabajadores.length; i++) {
               if(nombres_trabajadores[i].NOMBRE_USUARIO==graficacion_obj && nombres_trabajadores[i].N_NOMINA==modelo_elegido ){
               // if(inventario_bases[i].DESCRIPCION_MATERIAL==graficacion_obj){
                  id_persona=nombres_trabajadores[i].ID_USUARIO;
                  id_sos=nombres_trabajadores[i].N_NOMINA;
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
   SELECT * FROM tb_usuario where PUESTO="Herramental" OR PUESTO="Tecnico" or PUESTO="Lider Tecnico";
   `}).then(respose=>
    {
       //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
nombres_trabajadores=respose
if (respose.length){
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
    
      nombres.push(respose[index].NOMBRE_USUARIO);
      Nomina.push(respose[index].N_NOMINA);
   }
}else{
   nombres.push(respose.NOMBRE_USUARIO);
   nombres_trabajadores.push(respose);
   Nomina.push(respose.N_NOMINA);
}
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
     
    })
   
   })
   
   //Funcion para graficar los datos
// const dic_tipo_grafica="Diario"
//haCER UN GRAFICA SUMADA QUE RESTE A 8 HORAS

async function tipo_grafico(valor_meses,material,dic_tipo_grafica) {
   ocupacion_maxima=[]
   porcentaje_ocupacion=[]
    let longitud=7;
    let diccionario="";
    console.log(valor_meses)
    let query;
    let groupby;
    let date_fin;
    let date_temp;
    let year ;
    let month;
   let resultado;
   let min_totales;
       let valor_elegido=new Date(valor_meses);
      //  Lunes 0 Martes 1 Miercoles 2 Jueves 3 Viernes 4 Sabado 5 Domingo 6  Javascript
      switch (dic_tipo_grafica) {
         case "Diario":
            query=`SELECT SUM(MNNT.DURACION) AS DURACION,(DAYOFWEEK(MNNT.FECHA_REALIZACION))AS PERIODO,count( DISTINCT NOMBRE_USUARIO) AS usuarios_dia, MNNT.FECHA_REALIZACION,US.NOMBRE_USUARIO AS PERSONA FROM tb_reporte_mantenimiento AS MNNT INNER JOIN tb_usuario AS US ON US.ID_USUARIO=MNNT.ID_USUARIO 
             WHERE MNNT.reprogramado=0 AND (MNNT.FECHA_REALIZACION
             BETWEEN "${valor_meses}"
            AND DATE_ADD("${valor_meses}", INTERVAL 6 DAY) )`
            groupby=" GROUP BY MNNT.FECHA_REALIZACION ORDER BY MNNT.FECHA_REALIZACION;"
            diccionario=["Domingo","Lunes","Martes","Miercoles","Jueves","Viernes","Sabado"];

            query_sos=`
            SELECT SUM(TIMESTAMPDIFF(
         MINUTE,
         STR_TO_DATE(CONCAT(fechaOrden, ' ', horaOrden), '%Y-%m-%d %H:%i:%s'),
         STR_TO_DATE(CONCAT(fechaTermino, ' ', horaTermino), '%Y-%m-%d %H:%i:%s')
       )) AS DURACION_CORRECTIVOS, fechaOrden as FECHA_REALIZACION,asignado , COUNT(DISTINCT asignado) AS sos_asignated , (DAYOFWEEK(fechaOrden))as PERIODO
            FROM ordenes
            WHERE (fechaOrden BETWEEN "${valor_meses}" AND DATE_ADD( "${valor_meses}", INTERVAL 6 DAY)) AND tipo="Mantenimiento" AND servicio="Paro de Linea" and NOT mensajeCerrado like "(NA)%" 
            `
            groupby_sos="GROUP BY fechaOrden ORDER BY fechaOrden;"
            // console.log(query)
            // Lunes 2 Martes 3 Miercoles 4 Jueves 5 Viernes 6 Sabado 7 Domingo 1 Mysql
            valor_iteracion=valor_elegido.getDay()
            if(valor_iteracion==6){
               valor_iteracion=1;
            }else{
               valor_iteracion+=2
            }
            
            ocupacion_maxima=[480,480,480,480,480,480,480]
            fetch_datos_graficar(valor_meses,material,diccionario,query,groupby,valor_iteracion,groupby_sos,query_sos);
            
            break;
            case "Semanal":
            query=` SELECT SUM(MNNT.DURACION) AS DURACION , (WEEK(MNNT.FECHA_REALIZACION,1)) AS PERIODO,count( DISTINCT NOMBRE_USUARIO) AS usuarios_dia,MNNT.FECHA_REALIZACION,US.NOMBRE_USUARIO AS PERSONA FROM tb_reporte_mantenimiento AS MNNT INNER JOIN tb_usuario AS US ON US.ID_USUARIO=MNNT.ID_USUARIO 
             WHERE MNNT.reprogramado=0 AND (MNNT.FECHA_REALIZACION
             BETWEEN "${valor_meses}"
            AND DATE_ADD("${valor_meses}", INTERVAL 51 WEEK) )`
            groupby="GROUP BY WEEK(MNNT.FECHA_REALIZACION, 1) ORDER BY MNNT.FECHA_REALIZACION; "
            diccionario=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52]
            // console.log(query)
             query_sos=`
            SELECT SUM(TIMESTAMPDIFF(
         MINUTE,
         STR_TO_DATE(CONCAT(fechaOrden, ' ', horaOrden), '%Y-%m-%d %H:%i:%s'),
         STR_TO_DATE(CONCAT(fechaTermino, ' ', horaTermino), '%Y-%m-%d %H:%i:%s')
       )) AS DURACION_CORRECTIVOS, fechaOrden as FECHA_REALIZACION,asignado,  COUNT(DISTINCT asignado) AS sos_asignated, (WEEK(fechaOrden,1)) as PERIODO
            FROM ordenes
            WHERE (fechaOrden BETWEEN "${valor_meses}" AND DATE_ADD( "${valor_meses}", INTERVAL 51 WEEK)) AND tipo="Mantenimiento" AND servicio="Paro de Linea" and NOT mensajeCerrado like "(NA)%"  
            `
            groupby_sos="GROUP BY WEEK(FECHA_REALIZACION, 1) ORDER BY fechaOrden;"
            valor_iteracion=getWeekNumber(new Date(valor_meses))[0]

             
              
            
             date_fin = new Date(valor_elegido); 
            date_temp=new Date(valor_elegido);
            console.log(date_temp)
            for (let index = 0; index < 52; index++) {
            year = parseInt(date_temp.getFullYear());
             month = parseInt( date_temp.getMonth()); // Mayo
            date_fin.setDate(date_temp.getDate() + 7); 
            // console.log(year, month,date_temp,date_fin)
             resultado = calcularDiasHabiles(year, month,date_temp,date_fin);
             min_totales=resultado*8*60
            console.log(min_totales)
            date_temp=new Date(date_fin);
            ocupacion_maxima.push(min_totales)
            }
           
              fetch_datos_graficar(valor_meses,material,diccionario,query,groupby,valor_iteracion,groupby_sos,query_sos);
            break;
            case "Mensual":
            query=` SELECT SUM(MNNT.DURACION) AS DURACION , (MONTH(MNNT.FECHA_REALIZACION))as PERIODO,count( DISTINCT NOMBRE_USUARIO) AS usuarios_dia, MNNT.FECHA_REALIZACION, US.NOMBRE_USUARIO AS PERSONA FROM tb_reporte_mantenimiento  AS MNNT INNER JOIN tb_usuario AS US ON US.ID_USUARIO=MNNT.ID_USUARIO 
            WHERE MNNT.reprogramado=0 AND (MNNT.FECHA_REALIZACION
            BETWEEN "${valor_meses}"
            AND DATE_ADD("${valor_meses}", INTERVAL 11 MONTH) )`
            groupby=" GROUP BY MONTH(MNNT.FECHA_REALIZACION) ORDER BY MNNT.FECHA_REALIZACION;"
            diccionario=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

             query_sos=`
            SELECT SUM(TIMESTAMPDIFF(
         MINUTE,
         STR_TO_DATE(CONCAT(fechaOrden, ' ', horaOrden), '%Y-%m-%d %H:%i:%s'),
         STR_TO_DATE(CONCAT(fechaTermino, ' ', horaTermino), '%Y-%m-%d %H:%i:%s')
       )) AS DURACION_CORRECTIVOS, fechaOrden as FECHA_REALIZACION,asignado,  COUNT(DISTINCT asignado) AS sos_asignated, (MONTH(fechaOrden)) as PERIODO
            FROM ordenes
            WHERE (fechaOrden BETWEEN "${valor_meses}" AND DATE_ADD( "${valor_meses}", INTERVAL 11 MONTH)) AND tipo="Mantenimiento" AND servicio="Paro de Linea" and NOT mensajeCerrado like "(NA)%"  
            `
            groupby_sos="GROUP BY MONTH(FECHA_REALIZACION) ORDER BY fechaOrden;"
            // console.log(query)
            console.log(valor_elegido,valor_elegido.getMonth())
            valor_iteracion=valor_elegido.getMonth()+1
            
            
             date_fin = new Date(valor_elegido); 
             date_temp = new Date(valor_elegido);
            for (let index = 0; index < 12; index++) {
            // let year_month= valor_meses.split("-")
            year = parseInt(date_temp.getFullYear());
            month = parseInt( date_temp.getMonth()); // Mayo
            // date_fin.setDate(date_fin.getDate() + 7); 
            date_fin.setMonth(date_temp.getMonth() + 1);
            resultado = calcularDiasHabiles(year, month,date_temp,date_fin);
            min_totales=resultado*8*60
            console.log(min_totales)
            date_temp=new Date(date_fin);
            ocupacion_maxima.push(min_totales);
            }
            
            fetch_datos_graficar(valor_meses,material,diccionario,query,groupby,valor_iteracion,groupby_sos,query_sos);
            break;
      
         default:
            break;
      }
}
var Btn_descargar=document.querySelector(".Btn_descargar button")
Btn_descargar.addEventListener("click",()=>{
   // let num_semana= numeroDeSemana(new Date(fecha_datos.value))
   // console.log(tabla.children)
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
    convertidor_excel(diccionario_mod,"Preventivos_Correctivos_"+ fecha_datos.value,Object.keys(fechas_base[0]))
   }
})

async function fetch_datos_graficar(valor_meses,material,diccionario,query,groupby,valor_iteracion,groupby_sos,query_sos){
   // se separa el valor del mes segun su diagonal

        console.log(query)
      // console.log(diccionario[fechaActual.getDay()])
      await verificar_sesion_activa().then(async ({ID,almacen})=>{
//     let id=ID
  
   valor_meses=valor_meses.split("-");
   // valor_dia_elegido
   valor_mes_elegido=parseInt(valor_meses[1]);
   valor_año_elegido=parseInt(valor_meses[0]);
   let texto_consulta;
   let texto_sos;
//    //Segun el valor que se elija se selecciona la consulta
   if (id_persona && material!="Totales"){
      texto_consulta=`
   ${query} AND MNNT.ID_USUARIO=${id_persona} ${groupby}`
   texto_sos=`
   ${query_sos} AND asignado=(SELECT id FROM empleado WHERE num_nomina=${id_sos}) ${groupby_sos}`

   }else{
      texto_sos=query_sos+groupby_sos;
      texto_consulta=query + groupby
      // texto_consulta=`   `;
   }
  await verificar_sesion_activa().then(async ({ID,almacen})=>{
    
    let id=ID

//   console.log(almacen)
//   let separar_almacen=almacen.split(",");
//    separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
console.log(texto_consulta)
console.log(texto_sos)
await Query_obtener_t("./php/peticiones_sos/obtener_tabla_s.php",{ ID_ADMIN:id,consulta:texto_sos  }).then(async respuesta=>{
let lista_diccionario={}
console.log(respuesta)
  await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:texto_consulta
  }).then( async respose=>
    {
      let lista_ocupacion=[];
           
      respuesta.forEach(valor=>{
         // console.log(valor)
         if(valor.PERIODO==53){
            valor.PERIODO=1
         }
         if(!lista_diccionario[valor.PERIODO])
            {
               lista_diccionario[valor.PERIODO]= Object.assign({},valor ,{DURACION:0})
            }
      })

      respose.forEach(data=>{
            if(data.PERIODO==53){
            data.PERIODO=1
         }
         // console.log(data)
          if(!lista_diccionario[data.PERIODO])
            {
               // console.log(data)
               lista_diccionario[data.PERIODO]=Object.assign({},data,{DURACION_CORRECTIVOS:0})
            }else{
               lista_diccionario[data.PERIODO]=Object.assign({},lista_diccionario[data.PERIODO],data)
            }
      })
     
      // const merged=Object.assign({},respose,respuesta)
      // console.log(merged)
      // 
//  
//       // Se manda la consulta
//           //si es array se hace con ciclo y si no, solo se llama la primera
   
// //Se verifica si hay grafico
   if ( miGrafico ) {
      miGrafico.destroy();
  }
  
  if ( grafico_ocu ) {
      grafico_ocu.destroy();
  }
  lista_iteracion=Object.values(lista_diccionario)
   fechas_base=[];
   Fechas_acomodadas=[];
   Preventivos=[];
   Correctivos=[];
   Ratio=[];
   
 
    lista_iteracion.sort((a, b) => a.FECHA_REALIZACION.localeCompare(b.FECHA_REALIZACION));
    console.log(lista_iteracion)
//    Stock=[];
   tabla.innerHTML="";
//    //Diccionario por defecto y array de meses
let diccionario_defecto={DURACION:0,PERIODO:0,FECHA_REALIZACION:"----",PERSONA:"-----",DURACION_CORRECTIVOS:0,asignado:0}
//    let Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
   if (lista_iteracion.length){
      // fechas_base=lista_iteracion
//       console.log(lista_iteracion.length,diccionario.length)
//   console.log(lista_iteracion)
      // <=diccionario.length
      if(lista_iteracion.length){
         let length_dic=diccionario.length
//          // Si hay menos de 12 meses cargados
         let meses_año=0;
         //Lee esto si las fechas se acomodaron en distintos lugares
console.log(valor_meses,material,diccionario,query,groupby,valor_iteracion)
// if(length_dic==12){
//    valor_iteracion++
// }
// 1-1=0 0<0+7-1
         for (let index = valor_iteracion-1; index <valor_iteracion+length_dic-1; index++) {
            // console.log(index,length_dic-1);
          
//             //Si el index es mayor a 11
            if(index>length_dic-1){
               if (lista_iteracion[meses_año]){
                  // console.log(index-12)
                  //Si el mes existente es igual al index
                  console.log(lista_iteracion[meses_año].PERIODO,(index-length_dic))
                 if (lista_iteracion[meses_año].PERIODO-1==index-length_dic){
                  // LLamar funcion
                     if (id_persona && material!="Totales"){
                        // lista_iteracion[meses_año].PERSONA="Total"
                        lista_iteracion[meses_año].PERSONA=material
                         identificar_Tabla(lista_iteracion[meses_año],diccionario[index-length_dic])
                        //  fechas_base.push(lista_iteracion[meses_año])
                        //  fechas_base[meses_año].DATO=diccionario[index-length_dic]
                           
                     }else{
                        lista_iteracion[meses_año].PERSONA="Total"
                         identificar_Tabla(lista_iteracion[meses_año],diccionario[index-length_dic])
                        //   fechas_base.push(lista_iteracion[meses_año])
                        //  fechas_base[meses_año].DATO=diccionario[index-length_dic]
                     }
                     // console.log(lista_iteracion[meses_año])
                     let dato_1=0;
                     let dato_2=0;
                     if(lista_iteracion[meses_año]["usuarios_dia"]){
                        dato_1=parseInt(lista_iteracion[meses_año]["usuarios_dia"])
                     }
                     if(lista_iteracion[meses_año]["sos_asignated"]){
                        dato_2=parseInt(lista_iteracion[meses_año]["sos_asignated"])
                     }
                     if(dato_1>=dato_2){
                        lista_ocupacion.push(dato_1)
                     }else{
                        lista_ocupacion.push(dato_2)
                     }
                     
                  // identificar_Tabla(lista_iteracion[meses_año],diccionario[index-length_dic])
                  meses_año++;
                 }
                 else{
                  console.log("A")
                  lista_ocupacion.push(0)
                  //llamar funcion
                  identificar_Tabla(diccionario_defecto,diccionario[index-length_dic])
                  //  fechas_base.push(diccionario_defecto)
                  //        fechas_base[meses_año].DATO=diccionario[index-length_dic]
                 }
               }
               else{
                  console.log("B")
                  lista_ocupacion.push(0)
                  identificar_Tabla(diccionario_defecto,diccionario[index-length_dic]) 
                  //  fechas_base.push(diccionario_defecto)
                  //        fechas_base[meses_año].DATO=diccionario[index-length_dic]
               }

               Fechas_acomodadas.push(diccionario[index-length_dic])
               }else{
                
               if (lista_iteracion[meses_año]){
                  // console.log(lista_iteracion[meses_año].MES,index)
                  //Si el mes existente es igual al index
       
                      console.log(lista_iteracion[meses_año].PERIODO-1,(index))
                  if (lista_iteracion[meses_año].PERIODO-1==index){
                  // llamar funcion
                   if (id_persona && material!="Totales"){
                        lista_iteracion[meses_año].PERSONA=material
                         identificar_Tabla(lista_iteracion[meses_año],diccionario[index])
                        //   fechas_base.push(lista_iteracion[meses_año])
                        //  fechas_base[meses_año].DATO=diccionario[index]
                     }else{
                        lista_iteracion[meses_año].PERSONA="Total"
                         identificar_Tabla(lista_iteracion[meses_año],diccionario[index])
                        //    fechas_base.push(lista_iteracion[meses_año])
                        //  fechas_base[meses_año].DATO=diccionario[index]
                     }
                  //  identificar_Tabla(lista_iteracion[meses_año],diccionario[index])
                  // console.log(lista_iteracion[meses_año]["usuarios_dia"])
                     // console.log(lista_iteracion[meses_año])
                     let dato_1=0;
                     let dato_2=0;
                     if(lista_iteracion[meses_año]["usuarios_dia"]){
                        dato_1=parseInt(lista_iteracion[meses_año]["usuarios_dia"])
                     }
                     if(lista_iteracion[meses_año]["sos_asignated"]){
                        dato_2=parseInt(lista_iteracion[meses_año]["sos_asignated"])
                     }
                     if(dato_1>=dato_2){
                        lista_ocupacion.push(dato_1)
                     }else{
                        lista_ocupacion.push(dato_2)
                     }
                   meses_año++;
                  }
                  else{
                     //llamar funcion
                     console.log("C")
                     lista_ocupacion.push(0)
                   identificar_Tabla(diccionario_defecto,diccionario[index])
                     // fechas_base.push(diccionario_defecto)
                     //     fechas_base[meses_año].DATO=diccionario[index]
                  }
                }
                else{
                  //llamar funcion
                  console.log("D")
                     lista_ocupacion.push(0)

                   identificar_Tabla(diccionario_defecto,diccionario[index])
                  //  fechas_base.push(diccionario_defecto)
                  //        fechas_base[meses_año].DATO=diccionario[index]
 
                }
              
                Fechas_acomodadas.push(diccionario[index])
            }
            // console.log(fechas_base)
         }
      }

   }else{
      alert("Fechas no encontradas")
   }
   // Si el valor del mes es igual a 0 se escribe que pertenecen al mismo año
   // let texto="";
   // if (material!="Totales"){
   //    texto= " Persona: "+material.substring(0,10) ;
   // }
   // if (valor_mes_elegido-1==0){
   titulo.children[0].textContent="Reportes de "+ material.substring(0,15) + " desde "+(valor_año_elegido)+"-"+(valor_mes_elegido)+"-"+valor_meses[2];

   // }else{
   //    titulo.children[0].textContent="Reportes de "+material.substring(0,15) + texto +  " del "+(valor_año_elegido)+"-"+(valor_mes_elegido)+ " a "+((valor_año_elegido+1))+"-"+(valor_mes_elegido-1);
   // }
   //llamar la funcionalidad del grafico
        grafico(valor_meses,material);
       let lista_temp_ocu=[]
         for (let index = 0; index <  lista_ocupacion.length; index++) {
            // console.log(lista_ocupacion[index])
            // console.log(ocupacion_maxima[index])
            console.log(lista_ocupacion[index],ocupacion_maxima[index])
            let mult_ocupa=parseInt(lista_ocupacion[index])*ocupacion_maxima[index]
            lista_temp_ocu.push(mult_ocupa)
            let suma_prev_corr= Preventivos[index] + Correctivos[index]
            porcentaje_ocupacion.push(mult_ocupa * .8)
         }
         ocupacion_maxima=lista_temp_ocu
      //   ocupacion_maxima=ocupacion_maxima.map((element)=>{return element* dato_multiplo;})
      //   console.log(ocupacion_maxima)
        grafico_ocupacion(valor_meses,material)
       })
      })
      }
      
   )
   }
)
}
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
       var añadir=document.createElement("tr");
         añadir.innerHTML=crear_Tabla(lista_datos,mes);
         tabla.append(añadir);
   }
   //Al clickear totales se grafica 
boton_totales.addEventListener("click",()=>{
   graficacion_obj="Totales";
   let valor_meses=fecha_datos.value
   document.getElementById("adir_input").value=""
   
    tipo_grafico(valor_meses,graficacion_obj,valor_fechas_elegidas)
   // fetch_datos_graficar(fecha_datos.value,graficacion_obj)
})

tiempo_empleados.addEventListener("click",async ()=>{
  let valor_meses=fecha_datos.value
   await verificar_sesion_activa().then(async ({ID,almacen})=>{
          let id=ID
   await Query_obtener_t("./php/query_general/obtener_tabla.php",{ID_ADMIN:id,consulta:`
      SELECT COUNT(*) AS numero_preventivos , SUM(DURACION) AS DURACION , tb_semana_mantenimiento.PERIODO AS PERIODO,tb_semana_mantenimiento.SEMANA ,FECHA_REALIZACION, NOMBRE_USUARIO AS PERSONA FROM tb_reporte_mantenimiento INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_reporte_mantenimiento.ID_USUARIO INNER JOIN 
      tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA WHERE reprogramado=0 AND 
      (tb_semana_mantenimiento.SEMANA<WEEK(DATE_ADD("${valor_meses}", INTERVAL 11 MONTH),1) AND tb_semana_mantenimiento.PERIODO = YEAR(DATE_ADD("${valor_meses}", INTERVAL 11 MONTH) )) OR (tb_semana_mantenimiento.SEMANA >= WEEK("${valor_meses}",1) AND tb_semana_mantenimiento.PERIODO = YEAR("${valor_meses}")) and REALIZADO=1 GROUP BY tb_semana_mantenimiento.SEMANA,tb_semana_mantenimiento.PERIODO,NOMBRE_USUARIO ORDER BY tb_semana_mantenimiento.SEMANA,tb_semana_mantenimiento.PERIODO;`}).then(response=>{
         if(response.length){
         let diccionario_mod = {};
         response.forEach(obj => {
            Object.entries(obj).forEach(([clave, valor]) => {
               if (!diccionario_mod[clave]) {
                  diccionario_mod[clave] = [];
               }
               diccionario_mod[clave].push(valor);
            });
         });
         convertidor_excel(diccionario_mod,"Mantto_p_persona"+ valor_meses,Object.keys(response[0]))
         }
      })
   })
//   if(tabla.children.length>0){
//       let diccionario_mod = {};

// fechas_base.forEach(obj => {
//   Object.entries(obj).forEach(([clave, valor]) => {
//     if (!diccionario_mod[clave]) {
//       diccionario_mod[clave] = [];
//     }
//     diccionario_mod[clave].push(valor);
//   });
// });
//     convertidor_excel(diccionario_mod,"Preventivos_Correctivos_"+ fecha_datos.value,Object.keys(fechas_base[0]))
//    }
})
//Al cambiar el valor de las fechas se grafica segun el objeto
fecha_datos.addEventListener("change",(event=>{
  
   let valor_meses=event.target.value;

    tipo_grafico(valor_meses,graficacion_obj,valor_fechas_elegidas)
 
      // fetch_datos_graficar(valor_meses,graficacion_obj);

}))
//Funcion que recive el año y el material a greaficar
function grafico(valor_meses,material){
   console.log(Correctivos)
   let ctx = document.getElementById('grafica_entradas').getContext('2d');
   //Se declara el grafico y se cargan los valores de entradas, salidas y stock
    miGrafico = new Chart(ctx, {
      // type: 'bar',
      type: 'bar',
       data: 
      {
          labels: Fechas_acomodadas,
datasets: [{
label: 'Correctivos',
data: Correctivos,
fill: false,
borderColor: 'rgb(75, 192, 192)',
// backgroundColor:'rgb(215, 77, 77)' ,
 yAxisID: 'y',
backgroundColor: '#1F4675',
order: 1,
stack:'bar1',
tension: 0.1},{
label: 'Preventivos',
data: Preventivos,
 yAxisID: 'y',
fill: false,
borderColor: 'rgb(192, 167, 75)',
// backgroundColor:'rgb(121, 239, 239)' ,
backgroundColor: '#5779A3',
order:1,
stack:'bar1',
tension: 0.1}
,{
   type: 'line',
    label: 'Proporcion%',
//   backgroundColor:'rgb(52, 216, 49)' ,
  data: Ratio,
  fill: false,
  borderColor: 'rgb(52, 216, 49)',
  yAxisID: 'y1'
}
]
       },
      options: {
           responsive: true,
             interaction: {
      mode: 'index',
      intersect: false,
    }, stacked: false,
          scales: {
             x: {
                    title: {
                        display: true,
                        text: 'Fechas calculadas'
                    }
                },
              y: {
                    title: {
                        beginAtZero: true,
                            type: 'linear',

                        display: true,
                        position: 'left',
                        text: 'Minutos',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 12,
                            weight:"bold",
                        }
                    }
                },
                 y1: {
        type: 'linear',
        display: true,
        position: 'right',

        // grid line settings
        grid: {
          drawOnChartArea: false, // only want the grid lines for one axis to show up
        },
      }
          },
          plugins: {
            title: {
              display: true,
              text:("Preventivos / Correctivos del: "+ valor_meses[2]+"-"+valor_meses[1] +"-"+valor_meses[0]+" de "+ material.substring(0,15)),
            }
          }
      

      }
  });
}

function grafico_ocupacion(valor_meses,material){
   console.log("grafico_ocupacion")
   console.log(ocupacion_maxima)
   let ctx = document.getElementById('ocupacion_canva').getContext('2d');
   //Se declara el grafico y se cargan los valores de entradas, salidas y stock
    grafico_ocu= new Chart(ctx, {
      // type: 'bar',
      type: 'bar',
       data: 
      {
          labels: Fechas_acomodadas,
datasets: [
   {
label: 'Correctivos',
data: Correctivos,
fill: false,
borderColor: 'rgb(75, 192, 192)',
// backgroundColor:'rgb(215, 77, 77)' ,
 yAxisID: 'y',
backgroundColor: '#1F4675',
order: 1,
tension: 0.1,
stack: 'stack1'},
{
label: 'Preventivos',
data: Preventivos,
yAxisID: 'y',
fill: false,
borderColor: 'rgb(192, 167, 75)',
// backgroundColor:'rgb(121, 239, 239)' ,
backgroundColor: '#5779A3',
order:1,
tension: 0.1,
stack: 'stack1'
},
{
   type: 'line',
    label: 'Total ocupacion',
//   backgroundColor:'rgb(52, 216, 49)' ,
  data: ocupacion_maxima,
  fill: false,
  borderColor: 'rgb(52, 216, 49)',
  yAxisID: 'y'
}
,
{
   type: 'line',
    label: '%80',
//   backgroundColor:'rgb(52, 216, 49)' ,
  data: porcentaje_ocupacion,
  fill: false,
  borderColor: 'rgb(216, 110, 49)',
  yAxisID: 'y',
  stack:'stack2'
}
]
       },
      options: {
           responsive: true,
             interaction: {
      mode: 'index',
      intersect: false,
    }, stacked: false,
          scales: {
             x: {
                    title: {
                        display: true,
                        text: 'Fechas calculadas'
                    },
                    stacked: true, // Apilar en eje Y
                    
                },
              y: {
                    title: {
                        beginAtZero: true,
                            type: 'linear',

                        display: true,
                        position: 'left',
                        text: 'Minutos',
                        padding: {
                            bottom: 20
                        },
                        font: {
                            size: 12,
                            weight:"bold",
                        }
                    },
                    stacked: true, // Apilar en eje Y
                    beginAtZero: true
                },
                 y1: {
        type: 'linear',
        display: true,
        position: 'right',

        // grid line settings
        grid: {
          drawOnChartArea: false, // only want the grid lines for one axis to show up
        },
      }
          },
          plugins: {
            title: {
              display: true,
              text:("Preventivos / Correctivos del: "+ valor_meses[2]+"-"+valor_meses[1] +"-"+valor_meses[0]+" de "+ material.substring(0,15)),
            }
          }
      

      }
  });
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