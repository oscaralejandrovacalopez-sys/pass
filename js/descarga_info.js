const form = document.querySelector("body");
var fecha_final=document.querySelector("#fecha_fin");
var fecha_inicio=document.querySelector("#fecha_in");
var tabla=form.querySelector(".tabla_cuerpo");
const input_busqueda=form.querySelector(".input_actualizar");
var tabla_inicial=document.createElement("tbody");
tabla_inicial.className="tabla_cuerpo";
 const valor_dropdown=document.querySelector(".button_drop_busq");
// Obtener la fecha actual.
const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
var dia=fecha.getDay();
var tb_diccionario_tablas={};
var diccionario_salidas={};
// Calcular las fechas iniciales
mes++
let dates=new Date
fecha_final.value=dates.toISOString().substring(0,10);
fecha_inicio.value=new Date(año,mes-3,1).toISOString().substring(0,10);
var fecha_fin_value=fecha_final.value.split("-");
var fecha_inicio_value=fecha_inicio.value.split("-");
const dato_guardado_titulo=document.getElementsByClassName("titulo_salidas")[0]
dato_guardado_titulo.textContent=`Salidas ${fecha_inicio.value} a ${fecha_final.value}`
var Btn_descargar=document.querySelector(".Btn_descargar button")

var lista_drop_busq=document.querySelector(".lista_drop_busq");
var lista_drop_Col1 =document.querySelector(".lista_drop_Col1");
// lista_drop_Col1.
var button_drop_selector =document.querySelector(".button_drop_selector");
var select_query="";
var group_query="";
var filtro_activo="MATERIAL";
function busqueda(props){
//    console.log(tb_diccionario_tablas)
let valor_check=props.checked;
tb_diccionario_tablas[props.id][0]=valor_check
if(valor_check){
    filtro_activo=props.id
    document.getElementById("adir_input").value="";
}else{
  document.getElementById(props.id).parentElement.children[1].textContent="";
  filtro_activo="";
  let diccionario_keys=Object.keys(tb_diccionario_tablas)
  // console.log(tb_diccionario_tablas)
  tb_diccionario_tablas[props.id][1]="";
  
  diccionario_keys.forEach(data=>{
     
    if(tb_diccionario_tablas[data][0]){
      // console.log(tb_diccionario_tablas[data],data)
      filtro_activo=data
    }
  })
}
}



Btn_descargar.addEventListener("click",()=>{
    convertidor_excel(diccionario_mod,dato_guardado_titulo.textContent,Object.keys(tb_diccionario_tablas))
})


async function inicio_muestra(Select,where) {
   tabla.innerHTML="";

diccionario_mod={}
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
         let id=ID
         let separar_almacen=almacen.split(",");
        separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
        // console.log(where
        // )
     await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:1,consulta:`
                ${Select} ${where}
                `}).then(respose=>{

        if(respose.length){
            if(respose.length>10000){
                alert("Maximo de datos mostrados alcanzados, cambie el rango de fechas")
            }
           let valor_llaves = Object.keys(respose[0]);
        
         diccionario_salidas={};
         var total_cantidad=0;
         var total_precio=0;
        for (let index = 0; index < respose.length; index++) {
            let fila_a="";
            total_cantidad=total_cantidad+parseFloat(respose[index]["CANTIDAD"])
            total_precio=total_precio+parseFloat(respose[index]["PRECIO"])
            
            valor_llaves.forEach(element => {
            if(index==0){
                 diccionario_salidas[element]=[]
                diccionario_mod[element]=[]
            }
            // console.log(index,diccionario_salidas[element],diccionario_salidas,element)
            diccionario_salidas[element].push(respose[index][element]);
           diccionario_mod[element].push(respose[index][element]);
             if(element=="PRECIO")
                {
                  fila_a=fila_a+`<td >$${respose[index][element]}</td>`;
                }else{
                     fila_a=fila_a+`<td >${respose[index][element]}</td>`;
                }
             
            });
            
             var añadir=document.createElement("tr");
            añadir.innerHTML=fila_a;
            tabla.append(añadir);
        } 
        if(where==""){
          total_precio=parseFloat(respose[0]["PRECIO"]);
        }
 tabla_inicial.innerHTML=tabla.innerHTML;
        // agregar_lista();
            
        }
cantidad_fotter.textContent=total_cantidad;

precio_fotter.textContent="$ "+ separar_info(parseInt(total_precio).toString());
     })
}
)

}

let cantidad_fotter=document.querySelector(".total_cantidad");
let precio_fotter=document.querySelector(".total_precio")
 verificar_sesion_activa().then(async ({ID,almacen})=>{
    let id=ID
     await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
                SELECT * FROM tb_diccionario_tablas where NOMBRE_TABLA="SALIDAS";
                `}).then(respose=>
    {   
        //si es array se hace con ciclo y si no, solo se llama la primera
        if(respose[0])
        {
            
            respose[0].TABLAS_QUERY.split(",");
            let respuesta_dic=respose[0].TABLAS_QUERY.split(",");
            
            for (let index = 0; index < respuesta_dic.length; index++) {
                tb_diccionario_tablas[respuesta_dic[index]]=[false,""];
            }  tb_diccionario_tablas["MATERIAL"]=[true,""];

        }
     })

})
// const handler = (props) => {
//   Actualizar_tabla(props);
// };

const titulos_tabla=document.querySelector(".titulos_tabla");
const fotter_tabla=document.querySelector("tfoot tr");

 async function llamar_datos(nombre){
    tabla.innerHTML="";
    let titulo_tb=document.createElement("th");
    
    titulo_tb.innerHTML=
    `<div class="Titulo_mover">
        <label>${nombre}</label>
        <button class="triangulo-abajo"></button>
    </div>`
    titulo_tb.addEventListener("click",handler)
    titulos_tabla.append(titulo_tb);
    let fotter_tb=document.createElement("th");
    fotter_tb.innerHTML=
    `<div class="nueva_fila"></div>`
    
    fotter_tabla.append(fotter_tb)
 }

async function buscar_coincidencia(){
  await verificar_sesion_activa().then(async ({ID,almacen})=>{
         let id=ID
         let separar_almacen=almacen.split(",");
        separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
       let valores_dic=Object.keys(tb_diccionario_tablas)
       let having="HAVING "
       valores_dic.forEach(element=>{
        // console.log(tb_diccionario_tablas[element][0])
          if (tb_diccionario_tablas[element][0]){
            if(element=="CANTIDAD" || element=="PRECIO"){
              if(tb_diccionario_tablas[element][1]!=""){
                having=having+ `ROUND(${element},3) = ${parseFloat(tb_diccionario_tablas[element][1]).toFixed(3)} AND `
              }
              }else{
                having=having+ `${element} LIKE '%${tb_diccionario_tablas[element][1]}%' AND `
            }
              
          }
       })
       having=having.slice(0,-4)
       inicio_muestra(`
        SELECT tb_pedido_salida.CANTIDAD_SOLICITADA AS CANTIDAD,tb_pedido_salida.PRECIO_PEDIDO  AS PRECIO,
        NOMBRE_USUARIO AS USUARIO,DESCRIPCION_MATERIAL AS MATERIAL,MODELO AS MODELO,AREA_SOLICITANTE AS AREA,PROYECTO AS PROYECTO ,LINEA AS LINEA, STR_TO_DATE(CONCAT(tb_mes.YEAR,"-",tb_mes.MES,"-",tb_mes.DIA),'%Y-%m-%d') AS FECHA,NOMBRE_ADMIN AS ADMINISTRADOR
        FROM tb_pedido_salida INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO INNER JOIN 
                tb_admin ON tb_admin.ID_ADMIN=tb_pedido_salida.ID_ADMIN INNER JOIN tb_material ON 
                tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL INNER JOIN tb_mes ON tb_mes.ID_MES= tb_pedido_salida.ID_MES
                WHERE STR_TO_DATE(CONCAT(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=STR_TO_DATE("${fecha_inicio_value[2]}-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') 
                AND ID_ALMACEN IN (${separar_almacen}) AND STR_TO_DATE(CONCAT(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=STR_TO_DATE("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y')
        `,`${(having=="HAV")? "":having }ORDER BY ID_PEDIDO_SALIDA DESC LIMIT 20000;`);
    })
}
 document.querySelector(".Btn_Buscar").addEventListener("click", async()=>{
        buscar_coincidencia()
 })

  async function reiniciar_tabla(){

// NOMBRE_USUARIO,DESCRIPCION_MATERIAL,MODELO,AREA_SOLICITANTE,PROYECTO,LINEA, STR_TO_DATE(CONCAT(tb_mes.YEAR,"-",tb_mes.MES,"-",tb_mes.DIA),'%Y-%m-%d'),NOMBRE_ADMIN
// console.log()
fecha_fin_value=fecha_final.value.split("-");
fecha_inicio_value=fecha_inicio.value.split("-");
dato_guardado_titulo.textContent=`Salidas ${fecha_inicio.value} a ${fecha_final.value}`
verificar_sesion_activa().then(async ({ID,almacen})=>{
             let id=ID
         let separar_almacen=almacen.split(",");
         separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)});

       
    // inicio_muestra(`
    //     `,"");

    inicio_muestra(`
        SELECT SUM(tb_pedido_salida.CANTIDAD_SOLICITADA) AS CANTIDAD,SUM(tb_pedido_salida.PRECIO_PEDIDO)  AS PRECIO,
        "TOTAL_USUARIOS" AS USUARIO,"TOTAL_MATERIAL" AS MATERIAL,"TOTAL_MODELO" AS MODELO,"TOTAL_AREA" AS AREA,"TOTAL_PROYECTO" AS PROYECTO,"TOTAL_LINEA" AS LINEA,"TOTAL_FECHA" AS FECHA,"TOTAL_ADMIN" AS ADMINISTRADOR
        FROM tb_pedido_salida INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO INNER JOIN 
                tb_admin ON tb_admin.ID_ADMIN=tb_pedido_salida.ID_ADMIN INNER JOIN tb_material ON 
                tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL INNER JOIN tb_mes ON tb_mes.ID_MES= tb_pedido_salida.ID_MES
                WHERE STR_TO_DATE(CONCAT(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=STR_TO_DATE("${fecha_inicio_value[2]}-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') 
                AND ID_ALMACEN IN (${separar_almacen}) AND STR_TO_DATE(CONCAT(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=STR_TO_DATE("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y') 
                 ORDER BY ID_PEDIDO_SALIDA DESC;
        `,"");
        })
 }
//  const handler_lista_input = () => {
  input_busqueda.addEventListener("keyup",(e)=>(e.key==="Enter")?buscar_coincidencia():null)
    input_busqueda.addEventListener("input",(event)=>{

      if(filtro_activo==""){
        alert("Active un filtro para buscar");
        return;
      }
       let texto_filtro=document.getElementById(filtro_activo).parentElement.children[1];
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()==="" && texto_filtro.textContent==""){
          return;
       }else{
       }
      //  tb_diccionario_tablas[filtro_activo]
       tb_diccionario_tablas[filtro_activo][1]=busqueda
       texto_filtro.textContent=busqueda;
 
}
)

 var diccionario_mod={};
 function crear_Tabla(valor_indice,llaves){
     let fila_a="";
            llaves.forEach(element => {
            diccionario_mod[element].push(diccionario_salidas[element][valor_indice]);
               if(element=="PRECIO")
                {
                     fila_a=fila_a+`<td >$${diccionario_salidas[element][valor_indice]}</td>`;
                }else{
                      fila_a=fila_a+`<td >${diccionario_salidas[element][valor_indice]}</td>`;
                }
            
            });
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
  
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
 }
function esNumero(texto) {
  return /^[+-]?\d+(\.\d+)?$/.test(texto);
}
  function Actualizar_tabla(props){
    // console.log(props)
    // if(props.tagName=="BUTTON"){
    //   console.log(props.parentElement)
    // }
    if (props.currentTarget){
        // console.log("hola")
        props=props.currentTarget
    }
console.log(props)
      let clase_titulo=props.children[0].children[1].className;
if(clase_titulo=="triangulo-abajo"){
  let select_triangulos=document.querySelectorAll(".triangulo_arriba")
  select_triangulos.forEach((element)=>{
    element.className="triangulo-abajo";
  })
 props.children[0].children[1].className="triangulo_arriba"
}
// console.log(props.textContent.trim())
// console.log(diccionario_mod)
let palabra_filtro=props.textContent.trim()
console.log(diccionario_mod)
if(diccionario_mod[palabra_filtro]){

// Paso 1: Obtener los índices originales
let nombres_diccionario = diccionario_mod[palabra_filtro].map((_, i) => i);

// Paso 2: Ordenar los índices por la lista 'nombres'
nombres_diccionario.sort((a, b) => 
    {
  const valA = diccionario_mod[palabra_filtro][a];
  const valB = diccionario_mod[palabra_filtro][b];
  // Si ambos son números, usar resta directa
  if (esNumero(valA) && esNumero(valB)) {
    return parseFloat(valA) - parseFloat(valB);
  }

  // Comparar como texto por defecto (localeCompare es seguro para strings)
  return String(valA).localeCompare(String(valB));
}

);
// console.log(nombres_diccionario)
// Paso 3: Reordenar todas las listas según los índices ordenados
let datosOrdenados = {};
for (let key in diccionario_mod) {
  datosOrdenados[key] = nombres_diccionario.map(i => diccionario_mod[key][i]);
}
diccionario_mod=datosOrdenados
// console.log(datosOrdenados);


tabla.innerHTML="";
// inventario_bases.sort((a, b) => a.age - b.age);
let indices = Object.values(diccionario_mod)

 if(indices.length>0){
    indices_leng=indices[0].length
    //    ciclo para añadir a la lista el contenido
    let valor_llaves = Object.keys(diccionario_mod);
    for (let index = 0; index < indices_leng; index++) {
        let fila_a="";
            valor_llaves.forEach(element => {
                if(element=="PRECIO")
                {
                    fila_a=fila_a+`<td >$${diccionario_mod[element][index]}</td>`;
                }else{
                     fila_a=fila_a+`<td >${diccionario_mod[element][index]}</td>`;
                }
            
            });
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
  
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
        
    }
}

// }
 }
}
   fecha_final.addEventListener("change",(event=>{
   
    if (fecha_final.value<fecha_inicio.value){
       
        fecha_final.value=dates.toISOString().substring(0,10);
        alert("La fecha debe ser mayor a la inicial")
  
    }else
    {
      
    }
    reiniciar_tabla()
 }))


  fecha_inicio.addEventListener("change",(event=>{
   
    if (fecha_final.value<fecha_inicio.value){
       
        fecha_inicio.value=dates.toISOString().substring(0,10);
        alert("La fecha principal no debe ser mayor a la final")
      
    }else
    {
        
    }
    reiniciar_tabla()
 }))

var scrollBartabla =document.querySelector(".tabla");
   document.addEventListener('keydown', function(event) {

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