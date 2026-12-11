// $(function () {
//     // $('#modal').modal('hidden');
//  });
//  let mymodal=new bootstrap.Modal(document.querySelector('.modal'),{
//     backdrop:true
//  }) 

// $("#ayuda_dialog").on('hide.bs.modal', function () {
//     console.log("s")
//     boton_añadir.focus();
//   });
  $( ".ayuda_button" ).on( "focus", function() {
   $(".ayuda_button").blur();
  } );
  $( ".añadirProduct" ).on( "focus", function() {
    $(".añadirProduct").blur();
   } );
   $( ".confirmarSalida" ).on( "focus", function() {
    $(".confirmarSalida").blur();
   } );

   $( "#Agregar" ).on( "focus", function() {
    $("#Agregar").blur();
   } );
   $( "#Nuevo_producto" ).on( "focus", function() {
    $("#Nuevo_producto").blur();
   } );
   $( "#Entrada" ).on( "focus", function() {
    $("#Entrada").blur();
   } );
function cerrar_modal(){
  $('#spinner').modal('hide');
}
function cerrar_dropdown(){
  console.log("hola")
  $('#mod_tabla_form').modal('hide');
}
async function agregar_input(){
  // let intput_s="<input></input>"
  

  await fetch("./php/verificar_sesion.php", {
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

}).then(async id=>{
    fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
            SELECT tb_actividades.ID_ACTIVIDAD, tb_actividades.ID_MAQUINA,tb_pasos_actividades.ID_PASOS_ACTIVIDADES, 
            tb_pasos_actividades.PASOS,N_PASO,tb_inspeccion.ID_INSPECCION,tb_inspeccion.NOMBRE_INSPECCION from 
            tb_actividades INNER JOIN tb_pasos_actividades on tb_pasos_actividades.ID_PASOS_ACTIVIDADES=tb_actividades.ID_PASOS_ACTIVIDADES 
            INNER JOIN tb_inspeccion on tb_inspeccion.ID_INSPECCION=tb_pasos_actividades.ID_INSPECCION 
            where ID_MAQUINA=${id_modificacion_maquina} order by tb_actividades.ID_ACTIVIDAD;
            `
            })
    }).then( data=>{
        //descerealizar la promesa
        console.log(data)
       return data.json()
     }).then( respose=>{
        
        if(respose.length){
          $(".Inspeccion").empty();
          let button_visualizar=`
          <button class="Ver_insp btn btn-default" onclick="agregar_input()">Ver inspeccion</button>
          `;
          $(".Inspeccion").append(button_visualizar);
        
            // console.log($(".Inspeccion"));
            // const inspeccion=document.querySelector(".Inspeccion");
            // inspeccion.innerHTML=
           
            for (let index = 0; index < respose.length; index++) {
                tratar_response_n_insp(respose[index])
                // respose[index];
                
                // console.log(inspeccion);
            }
            let agregar_nueva_i=`
            <div class="Contenedor_eliminar_i">
              <div class="nueva_fila"> 
                <button class="btn Delete_insp" onclick="eliminar_inspeccion()">X</button>
                  <label>Eliminar fila</label>
                    </div>
                    <div class="nueva_fila">
                  <label>Añadir nueva fila</label>
                  <button class="btn nueva_insp" onclick="agregar_inspeccion()">+</button>
              </div>
            </div>
            `
            $(".Inspeccion").append(agregar_nueva_i);

        }else{
            alert("No hay inspecciones")
        }

     })
})

}
async function agregar_inspeccion(){
  // let div_boton_inspe=$(".nueva_fila")
  // $(".Inspeccion").removeChild(div_boton_inspe);

  let isBoss = confirm("Esta seguro de generar una nueva fila?");
  if(!isBoss){
    return;
  }
  await fetch("./php/subir_datos.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
      //  INSERT INTO tb_inspeccion (NOMBRE_INSPECCION) VALUES("");
     body: JSON.stringify({ ID_ADMIN:1,consulta:false,actualizar:`
     INSERT INTO tb_inspeccion (NOMBRE_INSPECCION) VALUES("");
INSERT INTO tb_pasos_actividades (ID_INSPECCION,PASOS,N_PASO) VALUES(
(SELECT ID_INSPECCION from tb_inspeccion ORDER BY ID_INSPECCION DESC LIMIT 1),"",1);
INSERT INTO tb_actividades (ID_MAQUINA,ID_PASOS_ACTIVIDADES) 
VALUES(${id_modificacion_maquina},(SELECT ID_PASOS_ACTIVIDADES from tb_pasos_actividades ORDER BY ID_PASOS_ACTIVIDADES DESC LIMIT 1));

`})
    }).then(respuesta=>{
agregar_input();
    })

}
 function eliminar_datos(){
  $(".Inspeccion").empty();
  let button_visualizar=`
  <button class="Ver_insp btn btn-default" onclick="agregar_input()">Ver inspeccion</button>
  <div class="nueva_fila">
      <label>Añadir nueva fila</label>
  <button class="btn nueva_insp" onclick="agregar_inspeccion()">+</button>

  </div>
  `;
  $(".Inspeccion").append(button_visualizar);
 }
  async function eliminar_inspeccion(){
 await fetch("./php/verificar_sesion.php", {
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

}).then(async id=>{

 fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
            SELECT * FROM tb_actividades WHERE ID_MAQUINA=${id_modificacion_maquina} ORDER BY ID_ACTIVIDAD ASC;
            `
            })
    }).then( data=>{
        //descerealizar la promesa
        console.log(data)
       return data.json()
     }).then( async respose=>{
  let isBoss = confirm("Esta seguro eliminar de forma permanente la fila?");
  if(!isBoss){
    return;
  }
      if(respose.length){
        // console.log(respose[respose.length-1].ID_ACTIVIDAD);
 
  await fetch("./php/subir_datos.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
      //  INSERT INTO tb_inspeccion (NOMBRE_INSPECCION) VALUES("");
     body: JSON.stringify({ ID_ADMIN:1,consulta:false,actualizar:`
      DELETE FROM tb_actividades WHERE ID_ACTIVIDAD=${respose[respose.length-1].ID_ACTIVIDAD};
`})
    }).then(respuesta=>{
agregar_input();
    })
      }

     })


})

   }
   function tratar_response_n_insp(response){
    let crear_insp=document.createElement("div");
    let fila_insp=document.createElement("div");
    
    // crear_insp.className="";
    let crear_insp_label= document.createElement("label");
    let crear_insp_input= document.createElement("input");

    crear_insp_label.className="form-label";
    crear_insp_label.textContent="Inspeccion";
    crear_insp_input.className="Input_fomulario form-control";
    crear_insp_input.value=response.NOMBRE_INSPECCION;
    crear_insp_input.id=response.ID_INSPECCION;
    crear_insp_input.addEventListener("change",()=>{
      Modificar_valor(3);
    })
    fila_insp.className="fila_insp";

    fila_insp.append(crear_insp_label);
    fila_insp.append(crear_insp_input);
    
    crear_insp.className="Contenedor_inspecciones";
    crear_insp.id=response.ID_ACTIVIDAD;

    crear_insp.append(fila_insp);
    fila_insp=document.createElement("div");

    crear_insp_label= document.createElement("label");
    crear_insp_input= document.createElement("input");

    crear_insp_label.className="form-label";
    crear_insp_label.textContent="Pasos";
    crear_insp_input.className="Input_fomulario form-control";
    crear_insp_input.value=response.PASOS;
    crear_insp_input.id=response.ID_PASOS_ACTIVIDADES;
    crear_insp_input.addEventListener("change",()=>{
      Modificar_valor(3);
    })
    fila_insp.className="fila_pasos";
    // $(".Inspeccion").append(crear_insp);
    fila_insp.append(crear_insp_label);
    fila_insp.append(crear_insp_input);
    crear_insp.append(fila_insp);
  

    fila_insp=document.createElement("div");

    crear_insp_label= document.createElement("label");
    crear_insp_input= document.createElement("input");

    crear_insp_label.className="form-label";
    crear_insp_label.textContent="N_PASO";
    crear_insp_input.className="Input_fomulario form-control";
    crear_insp_input.type="number";
    crear_insp_input.min="1";
    crear_insp_input.value=response.N_PASO;
    crear_insp_input.textContent=response.N_PASO;
    // type="number" value="1" min="1" 
    // crear_insp_input.id=respose[index].ID_PASOS_ACTIVIDADES;
    crear_insp_input.addEventListener("change",()=>{
      Modificar_valor(3);
    })
    fila_insp.className="fila_n_pasos";
    fila_insp.append(crear_insp_label);
    fila_insp.append(crear_insp_input);
    crear_insp.append(fila_insp);
    
    // inspeccion.innerHTML=;
    $(".Inspeccion").append(crear_insp);
   }