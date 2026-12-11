async function convertidor_excel(diccionario_mod,titulo,diccionario_T) {
    if(diccionario_mod.length==0 || diccionario_T.length==0){
        alert("error")
        return;
    }
    titulo=titulo.toString()
    const workbook = new ExcelJS.Workbook();
    titulo=titulo.replaceAll(" ","_");
    titulo=titulo.replaceAll("-","_");
    workbook.title = `${titulo}`;
    // workbook.title = "hoka"
    let diccionario_pasos={};
    let actividades;
    // console.log(diccionario_mod.stringify())
    // let json = JSON.stringify(diccionario_mod, null, 2);
    console.log(diccionario_mod,titulo,diccionario_T)
    let json=dictToList(diccionario_mod)

    const worksheet = workbook.addWorksheet('Salidas');
    
    let lista_columns=[]
    diccionario_T.forEach(element => {
         lista_columns.push({header: element, key: element, width: 20 })
    });
     worksheet.columns=lista_columns
    // console.log(json)
    json.forEach(dato => {
        worksheet.addRow(dato);
        // console.log(dato)
        });
        // console.log(worksheet)
    // console.log(worksheet)
    // worksheet.addRow({ nombre: 'John Doe', edad: 25 })
    // console.log(worksheet)
    const buffer = await workbook.xlsx.writeBuffer();

    // Crear un Blob y descargar el archivo
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${titulo}`;
    a.click();
    URL.revokeObjectURL(url);


}

function dictToList(dict) {
    console.log(dict)
  const keys = Object.keys(dict);
  const length = dict[keys[0]].length;
  const result = [];
console.log(keys,length)
  for (let i = 0; i < length; i++) {
    const obj = {};
    for (const key of keys) {
      obj[key] = dict[key][i];
    }
    result.push(obj);
  }
console.log(result)
  return result;
}