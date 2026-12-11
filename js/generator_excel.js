function fill_color(fondo_color){
    let celda={
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: fondo_color } // Color de fondo azul
    };
    return celda
}
function guardar_estilos(worksheet,celda,size,bold,fondo_color,fuente_color){
    worksheet.getCell(celda).fill = fill_color(fondo_color);
    worksheet.getCell(celda).font = { bold: bold, color: { argb: fuente_color }, name: 'Aptos Narrow', // Cambiar la fuente
    size: size,  }; 
    // worksheet.getCell(celda).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
}
const MAXIMO_TAMANIO_BYTES = 2000000; // 1MB = 1 millón de bytes
// async function guardar_formato(event){
    document.getElementById('Aceptar_actu').addEventListener('click', async (event) => {
    //     console.log(`
                
    //             UPDATE tb_nombres_formatos SET POSICION_CODIGO=${select_codigo.selectedOptions[0].id},POSICION_REALIZADOR=${select_encargado.selectedOptions[0].id},POSICION_PERIODICIDAD=${select_periodo.selectedOptions[0].id},POSICION_EQUIPO_SEGURIDAD=${select_seguridad.selectedOptions[0].id},
    //             POSICION_SEMANA=${select_semana.selectedOptions[0].id},POSICION_FECHA=${select_fecha.selectedOptions[0].id},POSICION_PROYECTO=${select_proyecto.selectedOptions[0].id},
    //             POSICION_LINEA=${select_linea.selectedOptions[0].id},POSICION_ESTACION=${select_estacion.selectedOptions[0].id},POSICION_TITULO=${select_titulo.selectedOptions[0].id},
    //             POSICION_INSPECCION=${select_inspeccion.selectedOptions[0].id},POSICION_PASOS=${select_pasos.selectedOptions[0].id},POSICION_INFO_EXTRA=${select_informacion.selectedOptions[0].id}
    //             WHERE ID_NOMBRES_FORMATOS=${id_reporte_m};
    //   `)
        // event.preventDefault();
        // console.log(select_inspeccion.selectedOptions[0].id)
     verificar_sesion_activa().then(async ({ID,almacen})=>{
        let id=ID

        await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                
                UPDATE tb_posicion_info SET POSICION_CODIGO=${select_codigo.selectedOptions[0].id},POSICION_REALIZADOR=${select_encargado.selectedOptions[0].id},POSICION_PERIODICIDAD=${select_periodo.selectedOptions[0].id},POSICION_EQUIPO_SEGURIDAD=${select_seguridad.selectedOptions[0].id},
                POSICION_SEMANA=${select_semana.selectedOptions[0].id},POSICION_FECHA=${select_fecha.selectedOptions[0].id},POSICION_PROYECTO=${select_proyecto.selectedOptions[0].id},
                POSICION_LINEA=${select_linea.selectedOptions[0].id},POSICION_ESTACION=${select_estacion.selectedOptions[0].id},POSICION_TITULO=${select_titulo.selectedOptions[0].id},
                POSICION_INSPECCION=${select_inspeccion.selectedOptions[0].id},POSICION_PASOS=${select_pasos.selectedOptions[0].id},POSICION_INFO_EXTRA=${select_informacion.selectedOptions[0].id},
                POSICION_IMAGEN=${select_imagen.selectedOptions[0].id}
                WHERE ID_POSICION_INFO=${id_posicion_inf};
      `})
        .then(()=>
    {
         alert("Reporte actualizado correctamente");
         const fileInput = document.getElementById('customFileLang');
        // console.log(fileInput.files[0])
        const file = fileInput.files[0];
        if (!file)location.reload();
        if (file.length <= 0) location.reload();
       

	// Validamos el primer archivo únicamente
	
	if (file.size > MAXIMO_TAMANIO_BYTES) {
		const tamanioEnMb = MAXIMO_TAMANIO_BYTES / 1000000;
		alert(`El tamaño máximo es ${tamanioEnMb} MB`);
		// Limpiar
		$miInput.value = "";
        location.reload();
	} else {
		// Validación pasada. Envía el formulario o haz lo que tengas que hacer
	
        let dato_guardado_titulo=document.getElementsByClassName("tipo_mantenimiento")[0].textContent
        dato_guardado_titulo=dato_guardado_titulo.toString().replaceAll(" ","_");
        let revision_mantenimiento = 2;
        // console.log(document.getElementsByClassName("tipo_mantenimiento")[0].textContent)
       
        const reader = new FileReader();

        reader.onload = async (e) => {
            const arrayBuffer = e.target.result;
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(arrayBuffer);

            const jsonData = {};

            workbook.eachSheet((worksheet, sheetId) => {
                const sheetData = [];
                worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
                    const rowData = [];
                    for (let colNumber = 1; colNumber <= worksheet.columnCount; colNumber++) {
                        const cell = row.getCell(colNumber);
                        // console.log(cell)
                        const cellData = {
                            border:cell.border,
                            value: cell.value,
                            width: worksheet.getColumn(colNumber).width,
                            height: row.height,
                            font: cell.font,
                            fill: cell.fill,
                            alignment: cell.alignment,
                            isMerged: cell.isMerged,
                            mergeRange: cell.isMerged ? cell.master.address: null,
                            address:cell.address
                        };
                        rowData.push(cellData);
                    }
                    sheetData.push(rowData);
                });
                jsonData[`Sheet${sheetId}`] = sheetData;
            });   
            // Enviar el JSON al servidor
            console.log(jsonData,dato_guardado_titulo)
            const response = await 
            Query_obtener_t("./php/query_general/save_json.php",{JSON_ENVIADO:jsonData,NOMBRE_REPORTE:dato_guardado_titulo}).then(respose=>
    {
                // console.log(respose)
                if (respose===true) {
                    alert('Archivo subido y guardado!');
                    location.reload(true);
                } else {
                    alert('Error al guardar el archivo. \n'+respose);
                    location.reload();
                }
                
            }) 
        };
        reader.readAsArrayBuffer(file);
    }
            // if(respose){
             
    
         }).catch((error)=>{
            console.log(error)
         })
        })
        // console.log(document.getElementById('customFileLang'))
       
    // console.log("reload")
  
    });
// }
function aplicar_bordes(worksheet,celda,posicion){
    switch (posicion) {
        case 0:
          worksheet.getCell(celda).border = {
                top: { style: 'thin', color: { argb: 'FF000000' } },
            };
            break;
            case 1:
              worksheet.getCell(celda).border = {
                bottom: { style: 'thin', color: { argb: 'FF000000' } },
            };
            break;
            case 2:
                //Izquierda
              worksheet.getCell(celda).border = {
                left: { style: 'thin', color: { argb: 'FF000000' } },
            };
            break;
            case 3://Derecha
              worksheet.getCell(celda).border = {
                right: { style: 'thin', color: { argb: 'FF000000' } }
            };
            break;
            case 4:
              worksheet.getCell(celda).border = {
                top: { style: 'thin', color: { argb: 'FF000000' } },
                left: { style: 'thin', color: { argb: 'FF000000' } },
                bottom: { style: 'thin', color: { argb: 'FF000000' } },
                right: { style: 'thin', color: { argb: 'FF000000' } }
            };
            break;
        default:
            break;
    }
}
function recursivo_pasos(json_inicial,inicio,lista,index,actividades,ins_anter="",unido=false){
    // console.log("hola",json_inicial,inicio,lista,index,actividades,ins_anter,unido,"first")
    // alert("Vr")
    // console.log(lista[index])
   
if(lista[index] || index==0)
    {
        // console.log(actividades[lista[index]].NOMBRE_INSPECCION,"Unido",ins_anter)
        if(actividades[lista[index]].NOMBRE_INSPECCION!=ins_anter){
            // console.log("unido_bro")
            ins_anter=actividades[lista[index]].NOMBRE_INSPECCION;
            unido=false
        }
      
        let valor_fila=[];
        let json_anterior=json_inicial[inicio-1];
        // console.log(json_anterior)
        let leght_json=json_anterior.length;
        let merge_derecha=json_anterior[0].mergeRange;
        merge_derecha=separarCelda(merge_derecha)
        let numero_dato_tabla=1;
        for (let contador_excel = 0; contador_excel < leght_json; contador_excel++) {
            let valor_mergeado_anterior=(json_anterior[contador_excel].mergeRange)?(json_anterior[contador_excel].mergeRange):json_inicial[inicio][contador_excel].address
            valor_mergeado_anterior=separarCelda(valor_mergeado_anterior)
            var inspecciones={};
            // console.log(merge_derecha.letra,valor_mergeado_anterior.letra, numero_dato_tabla )
            if(merge_derecha.letra==valor_mergeado_anterior.letra && numero_dato_tabla==1 ){
                inspecciones["border"]={"left":{"style":"thin","color":{"indexed":64}},"right":{"style":"thin",
                    "color":{"indexed":64}},"top":{"style":"thin","color":{"indexed":64}},"bottom":{"style":"thin",
                        "color":{"indexed":64}}};
                inspecciones["value"]=actividades[lista[index]].NOMBRE_INSPECCION;
                inspecciones["width"]=json_anterior[contador_excel].width;
                inspecciones["font"]={"bold":true,"size":json_anterior[contador_excel].font.size,"color":{"theme":1},"name":json_anterior[contador_excel].font.name,"family":json_anterior[contador_excel].font.family,"scheme":json_anterior[contador_excel].font.scheme};
                inspecciones["fill"]={"type":"pattern","pattern":"solid","fgColor":{"argb":"FFFFFF"},"bgColor":{"indexed":64}};
                inspecciones["alignment"]={"horizontal":"center","vertical":"middle","wrapText":true,"textRotation": 90 }
                inspecciones["isMerged"]=true;
                inspecciones["height"]=80;
                // if(unido){`${valor_mergeado_anterior.letra}${valor_mergeado_anterior.numero}`}
                // else{`${valor_mergeado_anterior.letra}${inicio+1}`

                inspecciones["mergeRange"]=(unido)?`${valor_mergeado_anterior.letra}${valor_mergeado_anterior.numero}`:`${valor_mergeado_anterior.letra}${inicio+1}`;
                inspecciones["address"]=`${valor_mergeado_anterior.letra}0`;
                // console.log(inspecciones)
                unido=true
                // console.log(unido,`${valor_mergeado_anterior.letra}${valor_mergeado_anterior.numero}`,`${valor_mergeado_anterior.letra}${inicio+1}`,inspecciones.mergeRange)
                // inspecciones={
                //     "border":{"left":{"style":"thin","color":{"indexed":64}},"right":{"style":"thin",
                //     "color":{"indexed":64}},"top":{"style":"thin","color":{"indexed":64}},"bottom":{"style":"thin",
                //         "color":{"indexed":64}}},"value":actividades[lista[index]].NOMBRE_INSPECCION
                //     ,"width":21.7109375,"font":{"bold":true,"size":16,"name":"Aptos Narrow","family":2,"scheme":"minor"}
                //     ,"fill":{"type":"pattern","pattern":"solid","fgColor":{"argb":"FFFFFF"},"bgColor":{"indexed":64}}
                //     ,"alignment":{"horizontal":"center","vertical":"middle","wrapText":true,"textRotation": 90 }
                //     ,"isMerged":false,"mergeRange":null,"address":"A0"
                // };
            }else{

                // console.log(merge_derecha.letra,valor_mergeado_anterior.letra, numero_dato_tabla )
                
                if(numero_dato_tabla==1){
                    merge_derecha.letra=valor_mergeado_anterior.letra;
                    numero_dato_tabla++;
                  
                }
                
            }


            if(merge_derecha.letra==valor_mergeado_anterior.letra && numero_dato_tabla==2 ){
            // inspecciones={
            //     "border":{"left":{"style":"thin","color":{"indexed":64}},"right":{"style":"thin",
            //     "color":{"indexed":64}},"top":{"style":"thin","color":{"indexed":64}},"bottom":{"style":"thin",
            //         "color":{"indexed":64}}},"value":actividades[lista[index]].PASOS
            //     ,"width":21.7109375,"font":{"bold":true,"size":14,"name":"Aptos Narrow","family":2,"scheme":"minor"}
            //     ,"fill":{"type":"pattern","pattern":"solid","fgColor":{"argb":"FFFFFF"},"bgColor":{"indexed":64}}
            //     ,"alignment":{"horizontal":"center","vertical":"middle","wrapText":true,}
            //     ,"isMerged":false,"mergeRange":null,"address":"D6"
            // };


            inspecciones["border"]={"left":{"style":"thin","color":{"indexed":64}},"right":{"style":"thin",
                "color":{"indexed":64}},"top":{"style":"thin","color":{"indexed":64}},"bottom":{"style":"thin",
                    "color":{"indexed":64}}};
            inspecciones["value"]=actividades[lista[index]].PASOS;
            inspecciones["width"]=json_anterior[contador_excel].width;
            inspecciones["height"]=80;
            inspecciones["font"]={"bold":false,"size":json_anterior[contador_excel].font.size,"color":{"theme":1},"name":json_anterior[contador_excel].font.name,"family":json_anterior[contador_excel].font.family,"scheme":json_anterior[contador_excel].font.scheme};
            inspecciones["fill"]={"type":"pattern","pattern":"solid","fgColor":{"argb":"FFFFFF"},"bgColor":{"indexed":64}};
            inspecciones["alignment"]={"horizontal":"center","vertical":"middle","wrapText":true}
            inspecciones["isMerged"]=true;
            
            inspecciones["mergeRange"]=`${valor_mergeado_anterior.letra}${inicio+1}`;
            inspecciones["address"]=`${valor_mergeado_anterior.letra}0`;
            // unido=true
        }else{
            if(numero_dato_tabla==2){
                merge_derecha.letra=valor_mergeado_anterior.letra;
              
                numero_dato_tabla++;
            }
            
        }
        // console.log(json_anterior[contador_excel])
        // console.log(merge_derecha,valor_mergeado_anterior.letra)
        // console.log(leght_json)
        // if(valor_mergeado_anterior.letra.toString()=='Z'){
        //     // alert("Reduzca el numero de letras")
        //     // break;
        //     return json_inicial
        // } && valor_mergeado_anterior.letra.toString()!='Z'
        if((merge_derecha.letra==valor_mergeado_anterior.letra && numero_dato_tabla>=3)|| numero_dato_tabla>=3 ){
            // inspecciones={
            //     "border":{"left":{"style":"thin","color":{"indexed":64}},"right":{"style":"thin",
            //     "color":{"indexed":64}},"top":{"style":"thin","color":{"indexed":64}},"bottom":{"style":"thin",
            //         "color":{"indexed":64}}},"value":""
            //     ,"width":21.7109375,"font":{"bold":true,"size":14,"name":"Aptos Narrow","family":2,"scheme":"minor"}
            //     ,"fill":{"type":"pattern","pattern":"solid","fgColor":{"argb":"FFFFFF"},"bgColor":{"indexed":64}}
            //     ,"alignment":{"horizontal":"center","vertical":"middle","wrapText":true}
            //     ,"isMerged":false,"mergeRange":null,"address":"D6"
            // };   
            inspecciones["border"]={"left":{"style":"thin","color":{"indexed":64}},"right":{"style":"thin",
                "color":{"indexed":64}},"top":{"style":"thin","color":{"indexed":64}},"bottom":{"style":"thin",
                    "color":{"indexed":64}}};
            inspecciones["value"]="";
            inspecciones["width"]=json_anterior[contador_excel].width;
            inspecciones["font"]={"bold":false,"size":json_anterior[contador_excel].font.size,"name":json_anterior[contador_excel].font.name,"family":json_anterior[contador_excel].font.family,"scheme":json_anterior[contador_excel].font.scheme};
            inspecciones["fill"]={"type":"pattern","pattern":"solid","fgColor":{"argb":"FFFFFF"},"bgColor":{"indexed":64}};
            inspecciones["alignment"]={"horizontal":"center","vertical":"middle","wrapText":true}
            inspecciones["isMerged"]=true;
            inspecciones["height"]=80;
            inspecciones["mergeRange"]=`${valor_mergeado_anterior.letra}${inicio+1}`;
            // inspecciones["mergeRange"]=(unido)?`${valor_mergeado_anterior.letra}${valor_mergeado_anterior.numero}`:`${valor_mergeado_anterior.letra}${inicio+1}`;
            inspecciones["address"]=`${valor_mergeado_anterior.letra}0`;
            // ,"mergeRange":"A1","address":"P9"
            // unido=true
        }else{
            if(numero_dato_tabla==3){
                merge_derecha.letra=valor_mergeado_anterior.letra;
                numero_dato_tabla++;
                
                
            }
            
        }
       
            valor_fila.push(inspecciones)
        }
        // json_inicial[inicio]={"field1":actividades[lista[index]].NOMBRE_INSPECCION,"field2":actividades[lista[index]].PASOS,"field3":"","field4":"","field5":"",
        // "field6":"","field7":"","field8":"","field9":"","field10":"","field11":"","field12":""}
        // console.log(valor_fila)
        json_inicial.splice(inicio,0,valor_fila)
        // valor_fila=[];
        // array.splice(index, 0, newItem);
        // console.log(json_inicial);
        return recursivo_pasos(json_inicial,inicio+1,lista,index+1,actividades,ins_anter,unido);
}else{
    // console.log("adios",json_inicial,inicio+1,lista,index+1,actividades,ins_anter,unido)
    return json_inicial;
}
// console.log("adios",inicio,lista,index,"ulti")
// return json_inicial;
}
async function createAndDownloadExcel(reportes_seleccionados,titulo,fecha,title) {
    let dato_guardado_titulo=title;
    dato_guardado_titulo=dato_guardado_titulo.toString().replaceAll(" ","_");
    console.log(dato_guardado_titulo)
   await fetch('reportes/reportes_'+dato_guardado_titulo+'.json')
.then(response => response.json())
.then( async datas => {
    
    console.log(reportes_seleccionados)
    let crear_sheet=[];
    const workbook = new ExcelJS.Workbook();
    let tb_mantenimientos=titulo;
    titulo=titulo.NOMBRE_TABLA;
    titulo=titulo.replaceAll(" ","_");
    fecha=fecha.replaceAll("-","_");
    // console.log(fecha);
    workbook.title = `Formatos_${titulo}_${fecha}`;
    // workbook.title = "hoka"
    let diccionario_pasos={};
    let actividades;
    console.log(datas);
    //  AND ID_SEMANA=${reportes_seleccionados[0].ID_SEMANA} modificado
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
    let id=ID
    console.log(`
  SELECT ID_ACTIVIDAD,tb_actividades.ID_MAQUINA,tb_pasos_actividades.ID_PASOS_ACTIVIDADES,PASOS,N_PASO,
  tb_inspeccion.NOMBRE_INSPECCION,tb_pasos_actividades.ID_INSPECCION FROM tb_actividades INNER JOIN tb_pasos_actividades 
  on tb_actividades.ID_PASOS_ACTIVIDADES= tb_pasos_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion ON 
  tb_inspeccion.ID_INSPECCION= tb_pasos_actividades.ID_INSPECCION INNER JOIN tb_maquina ON 
  tb_maquina.ID_MAQUINA = tb_actividades.ID_MAQUINA INNER JOIN tb_reporte_mantenimiento ON 
  tb_reporte_mantenimiento.ID_MAQUINA=tb_actividades.ID_MAQUINA WHERE ID_MANTENIMIENTO=${reportes_seleccionados[0].ID_MANTENIMIENTO} 
 and tb_reporte_mantenimiento.REPROGRAMADO=0 GROUP BY tb_actividades.ID_MAQUINA,ID_ACTIVIDAD ORDER BY tb_actividades.ID_MAQUINA,ID_ACTIVIDAD;
            `)
    
        await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
  SELECT ID_ACTIVIDAD,tb_actividades.ID_MAQUINA,tb_pasos_actividades.ID_PASOS_ACTIVIDADES,PASOS,N_PASO,
  tb_inspeccion.NOMBRE_INSPECCION,tb_pasos_actividades.ID_INSPECCION FROM tb_actividades INNER JOIN tb_pasos_actividades 
  on tb_actividades.ID_PASOS_ACTIVIDADES= tb_pasos_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion ON 
  tb_inspeccion.ID_INSPECCION= tb_pasos_actividades.ID_INSPECCION INNER JOIN tb_maquina ON 
  tb_maquina.ID_MAQUINA = tb_actividades.ID_MAQUINA INNER JOIN tb_reporte_mantenimiento ON 
  tb_reporte_mantenimiento.ID_MAQUINA=tb_actividades.ID_MAQUINA WHERE ID_MANTENIMIENTO=${reportes_seleccionados[0].ID_MANTENIMIENTO} 
 and tb_reporte_mantenimiento.REPROGRAMADO=0 GROUP BY tb_actividades.ID_MAQUINA,ID_ACTIVIDAD ORDER BY tb_actividades.ID_MAQUINA,ID_ACTIVIDAD;
            `
                })
        .then((respose)=>
    {
            console.log(respose)
            if(respose.length>0){
                actividades=respose;
                let primer_value=respose[0].ID_MAQUINA;
                diccionario_pasos[primer_value]=[];
                for (let index = 0; index < respose.length; index++) {
                    if(primer_value==respose[index].ID_MAQUINA){
                        diccionario_pasos[primer_value].push(index)
                    }else{
                        primer_value=respose[index].ID_MAQUINA
                        diccionario_pasos[primer_value]=[index];
                    }
                }
                // console.log(diccionario_pasos)
                // respose.forEach(row=>{
                //     if(primer_value==row.ID_MAQUINA){
                //         diccionario_pasos[primer_value].push(row.ID_ACTIVIDAD)
                //     }
                // })
            }
                else{
                    alert("Agregue los pasos de las maquinas")
            }
        })
    })
// // A1, I3
// //     Crear un nuevo libro de trabajo

//     // const worksheet = workbook.addWorksheet('Datos');
//     // console.log(Object.values(reportes_seleccionados[0]))
//     // console.log(reportes_seleccionados.map(diccionario => diccionario.ID_MANTENIMIENTO))
    
//     // let keys_json=Object.keys(data[0])
//     // worksheet.addRow();

let diccionario_reporte;
let reporte_list;
let diccionario_s
let valor_list;
console.log(tb_mantenimientos.ID_POSICION_INFO)
formatos_base.forEach(formato=>{
    if(formato.FORMATO_ID==tb_mantenimientos.ID_POSICION_INFO){
        diccionario_reporte=formato;
      
    }
   
})


reporte_list= Object.values(diccionario_reporte);
valor_list=["ID_NOMBRES_FORMATOS","CODIGO","NOMBRE_USUARIO","PERIODICIDAD_SEM",
    "EQUIPO_SEGURIDAD","SEMANA","FECHA","NOMBRE_PROYECTO","NOMBRE_LINEA","NOMBRE_ESTACION","NOMBRE_EQUIPO",
    "INSPECCION","PASOS","INFO_EXTRA","IMAGEN"];
let count=0;

diccionario_s={};

var base64;

   
reporte_list.forEach(valor=>{

if (valor=="0"){
    diccionario_s[`DEFAULT${count}`]=valor_list[count];
}else{
diccionario_s[valor]=valor_list[count];
}
count++;
})
// if(valor_list.length==count){

// }
        console.log(diccionario_s)
        // console.log(reportes_seleccionados)
        let codigo_anterior;
    var inspecciones_correctas=true;
// var imagenes={}
if(diccionario_reporte["POSICION_IMAGEN"]!="0"){
    for (const element of reportes_seleccionados) {
        const response = await fetch(element.IMAGEN_URL);
        const blob = await response.blob();
        const base64uf = await convertBlobToBase64(blob);
        element.IMAGEN_URL = base64uf;
    }
    
}
// console.log(imagenes)
    reportes_seleccionados.forEach(reporte => {
 
        let jsonData = datas;
        

        console.log(jsonData);
        let nombre_sheets;
        let list_mergeadas={}
        let sheetName =Object.keys(jsonData);
            // for (const sheetName in jsonData) {
                // console.log(sheetName,nombre_sheets)
                // if(!sheetName) {
                //     console.log("me rompi")
                //     break;
                // }
                   
                sheetName=sheetName[0];
                 let data_añadir=[];

                var sheetDatas = [];
                jsonData[sheetName].forEach(sheet=>{
                        sheetDatas.push(sheet)
                    }
                )
                sheetDatas.forEach(dato=>{
                    data_añadir.push(dato)
                })
                // console.log(sheetDatas,jsonData[sheetName],data_añadir);
                 let inicio_inspeccion;
                if(parseInt(diccionario_reporte["POSICION_INSPECCION"])==0){
                    
                    // inspecciones_correctas=false
                    // return;
                }else{
                    inicio_inspeccion=separarCelda(diccionario_reporte["POSICION_INSPECCION"])
                sheetDatas=recursivo_pasos(data_añadir,parseInt(inicio_inspeccion.numero),diccionario_pasos[reporte.ID_MAQUINA],0,actividades)

                }
               
                // console.log(data_añadir,parseInt(inicio_inspeccion.numero),diccionario_pasos[reporte.ID_MAQUINA],0,actividades)
                if(!diccionario_pasos[reporte.ID_MAQUINA]){
                    inspecciones_correctas=false
                    return;
                }
            //    console.log(data_añadir,jsonData)
            //    console.log(sheetDatas)
                
                // sheetDatas.forEach(p=>{
                //     console.log(p)
                // })
              
                //  console.log(sheetData.splice[])
              
                    // Object.keys(reporte).forEach(element=>{
                    //     console.log(diccionario_s,element);
                    //     if(diccionario_s[element]){
                    //         console.log(diccionario_s[element,element])
                    //         let [n_celda,n_letra]=buscador(diccionario_s[element]);
                    //         sheetData[n_celda-1][n_letra-1].value=reporte[element];
                    //         console.log(sheetData[n_celda-1][n_letra-1])
                    //     }
                    // })
                
                // let worksheet = workbook.addWorksheet(`${reporte.CODIGO}`);
                // codigo_anterior=reporte.CODIGO;

                const worksheet = workbook.addWorksheet(`${(codigo_anterior!=reporte.CODIGO)?reporte.CODIGO:(reporte.CODIGO+" "+reporte.NOMBRE_EQUIPO)}`);
                var datosimage={};
              
                // worksheet.headerFooter.oddFooter = "Page &P of &N";
              
                // console.log(`${(codigo_anterior,reporte.CODIGO),reporte.CODIGO,(reporte.CODIGO+" "+reporte.NOMBRE_EQUIPO)}`)
                codigo_anterior=reporte.CODIGO;
                // console.log(reporte);
                var inspecciones_inicio=false;
                var complemento=false;
                let contador_complemento=-1;
                let res={numero:0,letra:"A"};
                    
                sheetDatas.forEach((rowData, rowIndex) => {
                    const row = worksheet.getRow(rowIndex + 1);
                    rowData.map( async (cellData, colIndex)=>{
                    // rowData.forEach( async (cellData, colIndex) => {

                        let cellDataCopia = JSON.parse(JSON.stringify(cellData));
                        let cell = row.getCell(colIndex + 1);
                        // console.log(cell)

                        // console.log([cell.address])
                        if([cell.address]){
                            // console.log(res)
                            if(reporte[diccionario_s[cell.address]]){
                                // console.log(diccionario_s[cell.address])
                                if(diccionario_s[cell.address]=="PERIODICIDAD_SEM"){
                                    cellDataCopia.value=`Cada ${reporte[diccionario_s[cell.address]]} semanas`
                                }else{
                                    cellDataCopia.value=reporte[diccionario_s[cell.address]]
                                }
                                
                                
                                // console.log(diccionario_s[cell.address],cell.address)
                              
                                
                                // console.log(cellDataCopia.value)
                            }
                           
                            if(diccionario_s[cell.address]=="INSPECCION"){
                                inspecciones_inicio=true;
                                res=separarCelda(cell.address);
                            }
                           
                        }
                        // console.log(inspecciones_inicio,rowIndex)
                        // console.log("formato de celda",cell.address,cellData.mergeRange,res.numero,rowIndex);
                        
                        let valor_if=res.numero;
                        // console.log("valores if",inspecciones_inicio ,rowIndex,valor_if)
                        if(inspecciones_inicio && rowIndex>=valor_if){
                            // console.log(cellData.mergeRange,cellData.address)
                            let resultado = separarCelda(cellDataCopia.address);
                            // cell.address=`${resultado.letra}${rowIndex+1}`;
                            let resultado2 = separarCelda(cellDataCopia.mergeRange);
                            // console.log(resultado2)
                            valor_if=parseInt(valor_if)+1;
                            // console.log(valor_if,resultado.numero, complemento, resultado2.numero)
                            if(valor_if==resultado.numero|| complemento){
                                complemento=true;
                                let valor_nuevo=parseInt(resultado2.numero)+contador_complemento
                                // console.log(contador_complemento,valor_nuevo,resultado.numero,resultado.numero,valor_nuevo,cellData.mergeRange);
                                // variable_prueba.push(`${(resultado2.letra!=null)?(resultado2.letra+valor_nuevo):cell.address}`)
                                // console.log(variable_prueba)
                                cellDataCopia.mergeRange=`${(resultado2.letra!=null)?(resultado2.letra+valor_nuevo):cell.address}`;
                            // cellData.isMerged=false
                        //    cell.mergeRange=`${(resultado2.letra!=null)?(resultado2.letra+valor_nuevo):cell.address}`;  
                        //    cellData.mergeRange=cell.mergeRange   
                            }else{
                                cellDataCopia.mergeRange=`${(resultado2.letra!=null)?(resultado2.letra+resultado2.numero):cell.address}`;

                            }
                            // if(resultado2.letra!=null){
                            //     console.log("no es nulo")}else{console.log("Absolutamente es nulo")}
                            // console.log(resultado.letra)
                            // if(resultado.letra){
                            //     console.log(resultado.letra);
                            // }
                            //  console.log(resultado2)
                        }
                        // console.log(cell.address,cellData.mergeRange,cellData,rowIndex);
                        cell.value = cellDataCopia.value;
                        worksheet.getColumn(colIndex + 1).width = cellDataCopia.width;
                        row.height = cellDataCopia.height;
                        
                            // cell.border = {
                            //     top: { style: 'thin' },
                            //     left: { style: 'thin' },
                            //     bottom: { style: 'thin' },
                            //     right: { style: 'thin' }
                            //     };

                        if (cellDataCopia.font) cell.font = cellDataCopia.font;
                        if (cellDataCopia.fill) cell.fill = cellDataCopia.fill;
                        if (cellDataCopia.alignment) cell.alignment = cellDataCopia.alignment;
                        if (cellDataCopia.border) cell.border = cellDataCopia.border;
                        if (cellDataCopia.isMerged) {

                            // Manejar celdas combinadas si es necesario
                            // console.log(cellData)
                            const mergeRange = cellDataCopia.mergeRange;
                            // console.log(cellData.mergeRange,list_mergeadas,cell.address)
                            // if (mergeRange && !list_mergeadas.includes(mergeRange)) {

                            if(list_mergeadas[mergeRange]){
                                // console.log("Se añadio")
                                if (compararCadenas(list_mergeadas[mergeRange],cell.address)>0) {
                                    
                                }else{
                                    list_mergeadas[mergeRange]=cell.address
                                }
                                // if(list_mergeadas[mergeRange]<cell.address){
                                //     list_mergeadas[mergeRange]=cell.address
                                // }
                            }else
                            {
                                list_mergeadas[mergeRange]=cell.address;
                            }
                                // list_mergeadas[mer]
                                // (mergeRange);
                                // console.log(`${mergeRange}:${cellData.address}`)
                                // worksheet.mergeCells(`${mergeRange}:${cellData.address}`);
                                // worksheet.mergeCells(address,mergeRange);
                            // }
                        }
                        // cell.pageSetup().footer("center","Aloja")
                        // console.log(cellData.address,cellData.mergeRange);
                        //   console.log(colIndex,rowIndex,)
                        // console.log(cell.address)
                         if(diccionario_s[cell.address]=="IMAGEN"){
                            console.log(colIndex,rowIndex)
                                datosimage["col"]=colIndex;
                                datosimage["row"]=rowIndex;
                                datosimage["base64"]=reporte.IMAGEN_URL;
                                datosimage["celda"]=cell.address;
                         }
                    });
                    if(inspecciones_inicio && !complemento){
                        contador_complemento++;
                    }
                });
                console.log(list_mergeadas);
                console.log(worksheet);
            let keys_merge=Object.keys(list_mergeadas)
            keys_merge.forEach(element => {
                // console.log(`${element}:${list_mergeadas[element]}, valor complemento`,contador_complemento)
                worksheet.mergeCells(`${element}:${list_mergeadas[element]}`);
                
          
            //  headerFooter: {
            //     oddFooter:"&R FO-M-02 \n Rev.2\n&R &D",
            //     evenFooter:	"&R FO-M-02 \n Rev.2\n&R &D",
            // }
            // }

            });
            let revision=tb_mantenimientos.REVISION.toString().split(" ")
              worksheet.headerFooter.oddFooter=`&R ${tb_mantenimientos.CODIGO_TABLA} \n ${revision[0]}\n&R ${revision[1]}`;
             worksheet.headerFooter.evenFooter=`&R ${tb_mantenimientos.CODIGO_TABLA} \n ${revision[0]}\n&R ${revision[1]}`;

             worksheet.firstHeader="Buajajaja"
                // console.log(worksheet)
                let [n_celda,n_letra]=buscador(diccionario_reporte.POSICION_INSPECCION);
                // POSICION_PASOS,POSICION_INFO_EXTRA
                // console.log(sheetData[n_celda-1])
                // worksheet.spliceRows(10, 0, sheetData[n_celda-1]);
            // worksheet.addRow(); 
         
            // }
            //Posicion, eliminar, lista
            



 

  // Insertar la imagen en la hoja




        // let worksheet = workbook.addWorksheet(`${reporte.CODIGO}`);

        // let nombre=reporte.NOMBRE_USUARIO
        // nombre=nombre.split(" ");
        
        // let data_añadir=[];
        // data.forEach(dato=>{
        //     data_añadir.push(dato)
        // })
        
        // data_añadir[0].field1=reporte.NOMBRE_EQUIPO
        // data_añadir[1].field10=reporte.CODIGO;
        // data_añadir[3].field3=nombre[0]+" "+nombre[1];
        // // data_añadir[4].field8=(reporte.SEMANA).toString()
        // data_añadir[4].field8=reporte.SEMANA
        // // data_añadir[4].field10=(reporte.PERIODICIDAD_SEM).toString()+" / Semana";
        // data_añadir[4].field10="Cada "+reporte.PERIODICIDAD_SEM+" semanas";
        // diccionario_pasos[reporte.ID_MAQUINA].forEach(paso=>{
        //     data_añadir[7].
        // })
        // console.log(diccionario_pasos[reporte.ID_MAQUINA],actividades,reporte.ID_MAQUINA)
// {"field1":"","field2":"","field3":"","field4":"","field5":"","field6":"","field7":"","field8":"","field9":"","field10":"","field11":"","field12":""},

    //    console.log(recursivo_pasos(data_añadir,7,diccionario_pasos[reporte.ID_MAQUINA],0,actividades))
    //  data_añadir=recursivo_pasos(data_añadir,7,diccionario_pasos[reporte.ID_MAQUINA],0,actividades)
       
    //     data_añadir.forEach(element => {
    //         // console.log(Object.values(element))
    //         worksheet.addRow(Object.values(element));
    //     });

//         let conteo_datos=worksheet.actualRowCount
    
//         // worksheet.spliceRows(8, 0, ["","","kl","l","l","p","","","kl","l","l","p"]);
//       // worksheet.getCell('A4').font = { bold: true };
//       // combinar y centrar celdas
//       worksheet.mergeCells('A1:I3');
//       worksheet.mergeCells('J1:L1');
//       worksheet.mergeCells('J3:L3');
//       worksheet.mergeCells('J2:K2');
//       worksheet.mergeCells('A4:B4');
//       worksheet.mergeCells('A5:B5');
//       worksheet.mergeCells('C4:E4');
//       worksheet.mergeCells('C5:E5');
//       worksheet.mergeCells('F5:G5');
//       worksheet.mergeCells('F4:L4');
//       worksheet.mergeCells('J5:L5');
//       worksheet.mergeCells('A6:A7');
//       worksheet.mergeCells('B6:D7');
//       worksheet.mergeCells('E6:F6');
//       worksheet.mergeCells('G6:H6');
//       worksheet.mergeCells('I6:I7');
//       worksheet.mergeCells('J6:L7');
  
  
//       worksheet.mergeCells(`A${conteo_datos-6}:L${conteo_datos-6}`);
//       worksheet.mergeCells(`A${conteo_datos-5}:L${conteo_datos-5}`);
//       worksheet.mergeCells(`A${conteo_datos-4}:F${conteo_datos-1}`);
//       worksheet.mergeCells(`A${conteo_datos}:F${conteo_datos}`);
//       worksheet.mergeCells(`G${conteo_datos-4}:L${conteo_datos-1}`);
//       worksheet.mergeCells(`G${conteo_datos}:L${conteo_datos}`);
     
      
//       //Titulo central colorear, color de texto, tamaño de fuente y celda
//       guardar_estilos(worksheet,'A1',22,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'A6',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'B6',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'E6',10,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'E7',14,true,'153D64','FFFFFF');  
//       guardar_estilos(worksheet,'F7',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'G6',14,true,'153D64','FFFFFF');  
//       guardar_estilos(worksheet,'G7',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'H7',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'I6',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,'J6',14,true,'153D64','FFFFFF');
//       guardar_estilos(worksheet,`A${conteo_datos-5}`,18,true,'0B3040','FFFFFF');
      
  
  
//        //Fondo gris colorear, color de texto, tamaño de fuente y celda
//       guardar_estilos(worksheet,'A4',18,true,'808080','FFFFFF');
//       guardar_estilos(worksheet,'A5',18,true,'808080','FFFFFF');
//       guardar_estilos(worksheet,'I5',18,true,'808080','FFFFFF');
//       guardar_estilos(worksheet,'F5',18,true,'808080','FFFFFF');
  
//       guardar_estilos(worksheet,`A${conteo_datos}`,16,true,'BFBFBF','0000000');
//       guardar_estilos(worksheet,`G${conteo_datos}`,16,true,'BFBFBF','0000000');
  
//       //Fondo blanco y texto negro colorear, color de texto, tamaño de fuente y celda
//       guardar_estilos(worksheet,'C4',22,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,'C5',18,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,'F4',15,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,'H5',18,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,'J5',22,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,'J2',24,false,'FFFFFF','000000');
//       guardar_estilos(worksheet,`A${conteo_datos-6}`,14,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,`A${conteo_datos-4}`,11,true,'FFFFFF','000000');
//       guardar_estilos(worksheet,`G${conteo_datos-4}`,11,true,'FFFFFF','000000');
  
  
//       //Colorear nadamas
//       worksheet.getCell('J1').fill = fill_color('153D64');
//       worksheet.getCell('J3').fill = fill_color('153D64');
//       worksheet.getCell('L2').fill = fill_color('153D64');
  
  
  
//       //Bordes
//       aplicar_bordes(worksheet,'J2',4)
//       aplicar_bordes(worksheet,'A4',4)
//       aplicar_bordes(worksheet,'A5',4)
//       aplicar_bordes(worksheet,'C4',4)
//       aplicar_bordes(worksheet,'C5',4)
//       aplicar_bordes(worksheet,'F4',4)
//       aplicar_bordes(worksheet,'I5',3)
//       aplicar_bordes(worksheet,'A6',4)
//       // aplicar_bordes(worksheet,'A8',4)
//       aplicar_bordes(worksheet,`A${conteo_datos-6}`,4)
//       aplicar_bordes(worksheet,`A${conteo_datos-5}`,4)
//       aplicar_bordes(worksheet,`A${conteo_datos-4}`,4)
//       aplicar_bordes(worksheet,`A${conteo_datos}`,4)
//       aplicar_bordes(worksheet,`G${conteo_datos-4}`,4)
//       aplicar_bordes(worksheet,`G${conteo_datos}`,4)
//       aplicar_bordes(worksheet,'J6',4) 
//       aplicar_bordes(worksheet,'J4',4)
//       aplicar_bordes(worksheet,'J5',4)
  
//       worksheet.eachRow((row, rowNumber) => {
//           row.eachCell((cell, colNumber) => {
//             //   console.log(rowNumber)
//               if(rowNumber==1){
//                   worksheet.getColumn(colNumber).width = 15;
//                 //   console.log(worksheet.getColumn(colNumber))
//               }
//               cell.alignment = { vertical: 'middle', horizontal: 'center',wrapText: true};
//           });
//       });
//       //Anchos especificos de columna
//       worksheet.getColumn(conteo_datos-6).width = 30;
//       worksheet.getColumn(3).width = 20;
//       worksheet.getColumn(4).width = 30;
  
//       // // Ajustar el alto de las filas
//        worksheet.getRow(1).height = 42;
//        worksheet.getRow(1).height = 42;
//        worksheet.getRow(3).height = 33;
//        worksheet.getRow(4).height = 33;
//        worksheet.getRow(6).height =115;
//        worksheet.getRow(7).height =40;
  

        // crear_sheet.push(worksheet)
          console.log(worksheet.rowCount)
          if (worksheet.rowCount>28){
                worksheet.pageSetup.orientation = 'portrait'
          }else{
                worksheet.pageSetup.orientation = 'landscape'; // o 'portrait'
          }
          if (length>80){
             worksheet.pageSetup.fitToPage = false;
          }else{
             worksheet.pageSetup.fitToPage = true;
          }
        //  worksheet.pageSetup.fitToPage = true;
            worksheet.pageSetup.fitToWidth = 1;
            worksheet.pageSetup.fitToHeight = 1;
       worksheet.pageSetup.margins = {
  left: 0.25,
  right: 0.25,
  top: 0.25,
  bottom: 0.25,
  header: 0.2,
  footer: 0.2
};
//  const response = await fetch("images/pass-logo.png");
                                    // const blob = await response.blob();
                                    // const base64 = await convertBlobToBase64(blob);
                                   console.log(datosimage)
    if(datosimage["celda"]){
        console.log(datosimage)
                                const rango = worksheet.getCell(datosimage["celda"]).master.address; // Esto te da la celda "maestra"
                                // console.log(rango,worksheet)
                                const mergedRange = worksheet._merges[rango].model; // Obtenemos el rango combinado como objeto
                                // console.log(worksheet._merges,worksheet._merges["A4"].bottom)
                                // 2. Extraemos coordenadas del rango
                                // const [bottom, left,right,shet,top] = mergedRange;

                                // const startCol = worksheet.getColumn(startCell.replace(/[0-9]/g, '')).number;
                                // const endCol = worksheet.getColumn(endCell.replace(/[0-9]/g, '')).number;
                                // const startRow = parseInt(startCell.replace(/[A-Z]/gi, ''));
                                // const endRow = parseInt(endCell.replace(/[A-Z]/gi, ''));

                                // 3. Sumamos el ancho de todas las columnas involucradas
                                let totalWidth = 0;
                                for (let col = mergedRange.left; col <= mergedRange.right; col++) {
                                    totalWidth += worksheet.getColumn(col).width || 8.43; // 8.43 es el valor por defecto en Excel
                                }

                                // 4. Sumamos la altura de todas las filas involucradas
                                let totalHeight = 0;
                                for (let row = mergedRange.bottom; row <=mergedRange.top; row++) {
                                    totalHeight += worksheet.getRow(row).height || 15; // 15 es la altura por defecto
                                }

                                // console.log(`Tamaño combinado: ancho=${totalWidth} unidades, alto=${totalHeight} puntos`);
                                const ancho_px = totalWidth * 7;
                                const alto_px = totalHeight * 1.33;
                                    // console.log();
                                        const imageId = workbook.addImage({
                                    base64: datosimage["base64"],
                                    extension: 'png', // o 'jpeg'
                                    });
                                        console.log(alto_px,ancho_px,datosimage.col,datosimage.row)
                                      worksheet.addImage(imageId, {
                                        tl: { col: datosimage.col, row:datosimage.row },
                                        ext: { width: ancho_px, height:alto_px }, // Ajusta tamaño según necesidad
                                        
                                    });
                                }
//         // crear_sheet.push()
    });
//     // console.log(crear_sheet)
//     // console.log(workbook)
   
    if(inspecciones_correctas){
        

        const buffer = await workbook.xlsx.writeBuffer();

    // Crear un Blob y descargar el archivo
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Formatos_${titulo}_${fecha}`;
    a.click();
    URL.revokeObjectURL(url);
    }else{  
alert("Verifique el valor de las inspecciones")
    }
    
})
.catch((error)=>{ console.log(error); alert("Error en: "+title+ " Favor de verificar")})
}
// formatos_base
function buscador(posicion){
let letra=posicion.substring(0,1);
// console.log(posicion.substring(1,posicion.length))
let numero=parseInt(posicion.substring(1,posicion.length));
letra =letterToNumber(letra);
return [numero,letra];
}

function letterToNumber(letter) {
    return letter.toUpperCase().charCodeAt(0) - 64;
}
    
function separarCelda(celda) {
    if(celda){
     // Expresión regular para capturar letras y números
    const regex = /^([A-Z]+)(\d+)$/;
    const match = celda.match(regex);
    
    if (match) {
        const letra = match[1];
        const numero = match[2];
        return { letra, numero };
    } else {
        console.log(celda,"s")
        throw new Error('Formato de celda inválido'
        );
    }
    }else{
        let letra=null;
        let numero=null;
        return { letra,numero  };
    }
}
    