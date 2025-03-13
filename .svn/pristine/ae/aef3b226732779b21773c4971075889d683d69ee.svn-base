const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
// const boton_añadir=form.querySelector(".añadirProduct");
// var descripciones=[];
// const input_busqueda=form.querySelector(".input_actualizar");

//verificar que hay sesion iniciada

function getWeekNumber(date) {
    const startDate = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));
    //  console.log(days)
    return [Math.ceil((days + startDate.getDay() + 1) / 7),date.getMonth()];
}


// Declarar la estructura de la tabla
function crear_Tabla(tabla_in){
    var fila_a=`
 <td 
 style="
 left: 0px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
               background-color: #eaeded;
 "
 id="${tabla_in.ID_MAQUINA}" class="id_maquina_ob">${tabla_in.NOMBRE_EQUIPO}</td>
 <td
 style="
 left: 140px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
                  background-color: #eaeded;
 "
 >${tabla_in.CODIGO}</td>
<td style="
left: 280px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
                   background-color: #eaeded;
">${tabla_in.PERIODICIDAD_SEM} Semanas</td>
 <td style="left: 420px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                   background-color: #eaeded;
                  position: sticky;" id="${tabla_in.ID_SEMANA}"><button>Q</button></td>
  <td id="01"></td>
  <td id="02"></td>
  <td id="03"></td>
  <td id="04"></td>
  <td id="05"></td>
  <td id="06"></td>
  <td id="07"></td>
  <td id="08"></td>
  <td id="09"></td>
  <td id="010"></td>
  <td id="011"></td>
  <td id="012"></td>
  <td id="013"></td>
  <td id="014"></td>
  <td id="015"></td>
  <td id="016"></td>
  <td id="017"></td>
  <td id="018"></td>
  <td id="019"></td>
  <td id="020"></td>
  <td id="021"></td>
  <td id="022"></td>
  <td id="023"></td>
  <td id="024"></td>
  <td id="025"></td>
  <td id="026"></td>
  <td id="027"></td>
  <td id="028"></td>
  <td id="029"></td>
  <td id="030"></td>
  <td id="031"></td>
  <td id="032"></td>
  <td id="033"></td>
  <td id="034"></td>
  <td id="035"></td>
  <td id="036"></td>
  <td id="037"></td>
   <td id="038"></td>
  <td id="039"></td>
  <td id="040"></td>
  <td id="041"></td>
  <td id="042"></td>
  <td id="043"></td>
  <td id="044"></td>
  <td id="045"></td>
     <td id="046"></td>
  <td id="047"></td>
  <td id="048"></td>
  <td id="049"></td>
  <td id="050"></td>
  <td id="051"></td>
  <td id="052"></td>
  <td id="053"></td>
  <td id="054"></td>
`
return fila_a;
}
let Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

// console.log(getWeekNumber(today));
var dias=1;

var año_actual=new Date().getFullYear()
var date=new Date(año_actual,0,1);
const dateSemana=date.getDay();
const dateMes=date.getMonth()
var extra=0;
let data=date.getDay();
var colspan_v={0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0,10:0,11:0}
for (let index = 0; index < 52; index++) {
    // // console.log(Meses_letras[index])
    // if (dateMes==0 && dateSemana>3 && date.getDate()<4){
     
    // }
    // console.log(dateSemana,dateMes,date.getDate(),extra);
   
    var today_C=new Date(date.getFullYear(), 0,dias);
    // console.log(today_C);
    var [dia_semana,id_mes_tabla]=getWeekNumber(today_C);

    colspan_v[id_mes_tabla]= colspan_v[id_mes_tabla]+1;
    // console.log(getWeekNumber(today_C));
    // console.log(c)
    // console.log(d)
    //     <td scope="row" colspan="4">
    //     Meses
    //   </td>
    // var fila=document.createElement("tr");
    // fila.innerHTML=`
    // <td scope="row" colspan="4">
    //                 ${Meses_letras[id_mes_tabla]}
    //                 </td>
    
    // `
    // tabla.append(fila)
    dias+=7;

    // console.log(getWeekNumber(today));
    // <td scope="row" colspan="${colspan_v[value]}">

    
}
console.log(colspan_v)
const fechas_fila=document.querySelector(".Titulos_fechas");
Object.keys(colspan_v).forEach(value=>{
    var fila=document.createElement("td");
    fila.colSpan=colspan_v[value]
    fila.style="writing-mode:horizontal-tb; border: 1.5px solid rgb(8, 8, 8);"
    fila.innerHTML=`
                    ${Meses_letras[value]}
    `
    fechas_fila.append(fila);
    // tabla.append(fila)
})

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

}).then(id=>{
    fetch("./php/visualizacion_mantenimiento.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
           SELECT tb_semana_mantenimiento.ID_SEMANA, REALIZADO,tb_usuario.NOMBRE_USUARIO,tb_usuario.ID_USUARIO,tb_maquina.ID_MAQUINA,tb_maquina.ID_MANTENIMIENTO,tb_maquina.ACTIVIDAD,tb_maquina.NOMBRE_EQUIPO,tb_maquina.CODIGO,tb_maquina.PERIODICIDAD_SEM,tb_semana_mantenimiento.SEMANA FROM tb_reporte_mantenimiento INNER JOIN 
tb_usuario ON tb_usuario.ID_USUARIO = tb_reporte_mantenimiento.ID_USUARIO INNER JOIN 
tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA = tb_reporte_mantenimiento.ID_SEMANA INNER JOIN 
tb_maquina ON tb_maquina.ID_MAQUINA = tb_reporte_mantenimiento.ID_MAQUINA WHERE tb_semana_mantenimiento.PERIODO= ${año_actual} ORDER BY tb_maquina.ID_MAQUINA ; 
            `})
    }).then(data=>{
        //descerealizar la promesa
        console.log(data)
       return data.json()
     }).then(respose=>{
        console.log(respose)
        if( respose.length){
            let id_maquinas=-1
            var añadir=document.createElement("tr");
            for (let index = 0; index < respose.length; index++) {
                if (respose[index].ID_MAQUINA!=id_maquinas){
                    id_maquinas=respose[index].ID_MAQUINA
                    if(añadir){
                        tabla.append(añadir)
                    }
                    añadir=document.createElement("tr");
                    añadir.className="border_celdas";
                    añadir.innerHTML=crear_Tabla(respose[index]);
                }
                let valor_dato=añadir.querySelector(`[id='0${respose[index].SEMANA}']`);
                valor_dato.style.padding="0px"
                        var div_Datos=document.createElement("div");
                        div_Datos.className="Datos_meses";
                        let nombre_response=respose[index].NOMBRE_USUARIO
                        div_Datos.innerHTML=`
                        <label class="Persona_encargado">
                        ${nombre_response.substring(0,4)}
                        </label>
                         <button class="Estatus_reporte">${respose[index].REALIZADO}</button>
                        `;
                        if(respose[index].REALIZADO>0){
                            div_Datos.children[1].style.backgroundColor="#4EA72E";
                        }else{
                            div_Datos.children[1].style.backgroundColor="#002855";
                        }
                        valor_dato.append(div_Datos)
                       let estatus = div_Datos.querySelector(".Estatus_reporte");
                       estatus.addEventListener("click",(event)=>{
                        console.log(event)
                        if(event.target.textContent=="0"){
                            estatus.textContent="1"
                            estatus.style.backgroundColor="#4EA72E";
                        }else{
                            estatus.textContent="0";
                            estatus.style.backgroundColor="#002855";
                        }
                       })
                // console.log(respose[index]
                // )
               
                // // console.log(añadir);
                // // console.log(`0${index+1}`)
                // let valor_dato=añadir.querySelector(`[id='0${respose[index].SEMANA}']`);
               
                // // valor_dato.textContent=respose[index]
                // valor_dato.style.backgroundColor="red"
                // tabla.append(añadir);
                
            }
        }else{
            alert("No hay mantenimientos para mostrar")
        }
    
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
var  imagen_menu=document.querySelector(".imagenMenu");
// Cuando el usuario presione en cualquier lugar se cierra el modal
window.onclick = function(event) {
 if (event.target!=imagen_menu){
      barra.style.display="none"
 }
}
// Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
  if (event.persisted ) {
      window.location.href = 'index.html';
  }})
  // Boton para ayuda
var boton_ayuda=document.querySelector(".ayuda_button");
var ayudaDialog = document.getElementById("ayuda_dialog");
  boton_ayuda.addEventListener("click",()=>{
    //enseñar el modal de ayuda
    ayudaDialog.showModal();
 })


 //Cerrar el cuadro de ayuda
 window.onclick = function(event) {
    if (event.target == ayudaDialog) {
    // añadirDialog.close();
    ayudaDialog.close();
    }
    if (event.target!=imagen_menu){
         barra.style.display="none"
    }
 
 }
