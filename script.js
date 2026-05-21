import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"

import {
    getFirestore,
    collection,
    addDoc,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"


// ========================
// TU CONFIG FIREBASE
// ========================

const firebaseConfig = {

    apiKey: "PEGA_AQUI",
    authDomain: "PEGA_AQUI",
    projectId: "PEGA_AQUI",
    storageBucket: "PEGA_AQUI",
    messagingSenderId: "PEGA_AQUI",
    appId: "PEGA_AQUI"

}


// ========================
// INICIALIZAR FIREBASE
// ========================

const app = initializeApp(firebaseConfig)

const db = getFirestore(app)


// ========================
// VARIABLES GLOBALES
// ========================

let chartAreas
let chartConversion


// ========================
// REGISTRAR CLIENTE
// ========================

window.registrar = async function(area, compra){

const turno = obtenerTurno()

const registro = {
    turno: turno,
    hora: new Date().toLocaleTimeString(),
    fecha: new Date().toLocaleDateString(),
    area: area,
    compra: compra
}

try{

await addDoc(collection(db, "clientes"), registro)

document.getElementById("mensaje").textContent =
"Registro guardado ✔"

setTimeout(() => {
document.getElementById("mensaje").textContent = ""
}, 1000)

}catch(error){

console.error(error)

}

}


// ========================
// TURNO ACTIVO
// ========================

function obtenerTurno(){

let turno = localStorage.getItem("turnoActivo")

if(!turno){
    turno = new Date().getTime()
    localStorage.setItem("turnoActivo", turno)
}

return turno

}


// ========================
// ACTUALIZAR UI
// ========================

import {
onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"

function escucharCambios(){

const turno = obtenerTurno()

onSnapshot(collection(db, "clientes"), (snapshot) => {

let datos = []

snapshot.forEach((doc) => {

    datos.push(doc.data())

})

let turnoDatos = datos.filter(d => d.turno == turno)

let total = turnoDatos.length

let compras =
turnoDatos.filter(d => d.compra === "Si").length

let conversion =
total ? ((compras / total) * 100).toFixed(1) : 0


document.getElementById("total").textContent = total

document.getElementById("compras").textContent = compras

document.getElementById("conversion").textContent =
conversion + "%"


let lista = document.getElementById("lista")

lista.innerHTML = ""

turnoDatos
.slice(-10)
.reverse()
.forEach(d => {

let li = document.createElement("li")

li.textContent =
`${d.hora} - ${d.area} - ${d.compra}`

lista.appendChild(li)

})

actualizarGraficos(turnoDatos)

})

}


// ========================
// GRAFICOS
// ========================

function actualizarGraficos(datos){

let areas = {

"Piso de Ventas": {
si: 0,
no: 0
},

"Farmacia": {
si: 0,
no: 0
},

"Laboratorio": {
si: 0,
no: 0
}

}

let si = 0
let no = 0


datos.forEach(d => {

if(d.compra === "Si"){

areas[d.area].si++
si++

}else{

areas[d.area].no++
no++

}

})


let comprasAreas = [
areas["Piso de Ventas"].si,
areas["Farmacia"].si,
areas["Laboratorio"].si
]

let noComprasAreas = [
areas["Piso de Ventas"].no,
areas["Farmacia"].no,
areas["Laboratorio"].no
]

let dataConversion = [si, no]


if(chartAreas) chartAreas.destroy()

if(chartConversion) chartConversion.destroy()


const ctx1 =
document.getElementById("graficoAreas")

const ctx2 =
document.getElementById("graficoConversion")


chartAreas = new Chart(ctx1, {

type: "bar",

data: {

labels: [
"Piso de Ventas",
"Farmacia",
"Laboratorio"
],

datasets: [

{
label: "Compraron",

data: comprasAreas,

backgroundColor: "#22c55e"
},

{
label: "No compraron",

data: noComprasAreas,

backgroundColor: "#ef4444"
}

]

}

})


chartConversion = new Chart(ctx2, {

type: "doughnut",

data: {

labels: [
"Compraron",
"No compraron"
],

datasets: [{

data: dataConversion,

backgroundColor: [
"#22c55e",
"#ef4444"
]

}]

}

})

}


// ========================
// NUEVO TURNO
// ========================

window.reiniciar = function(){

if(confirm("¿Finalizar turno actual y comenzar uno nuevo?")){

localStorage.setItem(
"turnoActivo",
new Date().getTime()
)

actualizarUI()

}

}


// ========================
// EXPORTAR CSV
// ========================

window.exportarCSV = async function(){

const querySnapshot =
await getDocs(collection(db, "clientes"))

let datos = []

querySnapshot.forEach((doc) => {

datos.push(doc.data())

})


if(datos.length === 0){

alert("No hay datos para exportar")

return

}


let csv = "Turno,Fecha,Hora,Area,Compra\n"


datos.forEach(d => {

csv +=
`${d.turno},${d.fecha},${d.hora},${d.area},${d.compra}\n`

})


let blob =
new Blob([csv], { type: "text/csv" })

let url = URL.createObjectURL(blob)

let a = document.createElement("a")

a.href = url

a.download = "registro_clientes.csv"

a.click()

URL.revokeObjectURL(url)

}


// ========================
// INICIO
// ========================

escucharCambios()