let botonConvertir = document.getElementById("convertir")
let textoResultado = document.getElementById("resultado")
let botonAbrir = document.getElementById("abrirOffcanvas")
let botonCerrar = document.getElementById("cerrarOffcanvas")
let panel = document.getElementById("offcanvas")
let cuerpoTabla = document.querySelector("#tabla tbody")

let simbolos = {
  "USD": "$",
  "EUR": "€",
  "ARS": "$",
  "JPY": "¥",
  "GBP": "£",
  "BRL": "R$"
}

let tasasFijas = {
  "USD": { "ARS": 950, "EUR": 0.92, "JPY": 147, "GBP": 0.79, "BRL": 5.2 },
  "EUR": { "ARS": 1030, "USD": 1.09, "JPY": 160, "GBP": 0.86, "BRL": 5.6 },
  "ARS": { "USD": 0.00105, "EUR": 0.00097, "JPY": 0.16, "GBP": 0.00082, "BRL": 0.0055 },
  "JPY": { "USD": 0.0068, "EUR": 0.0063, "ARS": 6.2, "GBP": 0.0054, "BRL": 0.035 },
  "GBP": { "USD": 1.26, "EUR": 1.16, "ARS": 1220, "JPY": 185, "BRL": 6.5 },
  "BRL": { "USD": 0.19, "EUR": 0.18, "ARS": 180, "JPY": 28, "GBP": 0.15 }
}

botonConvertir.addEventListener("click", async () => {
  let cantidad = document.getElementById("cantidad").value
  let desde = document.getElementById("desde").value
  let hacia = document.getElementById("hacia").value

  textoResultado.textContent = ""

  if (cantidad === "" || cantidad <= 0) {
    textoResultado.textContent = "⚠️ Escribe un número válido"
    return
  }

  if (desde === hacia) {
    textoResultado.textContent = "⚠️ No se puede convertir la misma moneda"
    return
  }

  try {
    let respuesta = await fetch(`https://open.er-api.com/v6/latest/${desde}`)
    let datos = await respuesta.json()
    if (!datos.rates[hacia]) throw new Error()
    let tasa = datos.rates[hacia]
    let conversion = (cantidad * tasa).toFixed(2)
    textoResultado.textContent = ` ${simbolos[desde]}${cantidad} = ${simbolos[hacia]}${conversion} `
  } catch {
    if (tasasFijas[desde] && tasasFijas[desde][hacia]) {
      let tasa = tasasFijas[desde][hacia]
      let conversion = (cantidad * tasa).toFixed(2)
      textoResultado.textContent = ` ${simbolos[desde]}${cantidad} = ${simbolos[hacia]}${conversion}  (offline)`
    } else {
      textoResultado.textContent = "❌ No se pudo convertir"
    }
  }
})

botonAbrir.addEventListener("click", async () => {
  panel.style.right = "0"
  cuerpoTabla.innerHTML = ""
  try {
    let respuesta = await fetch("https://open.er-api.com/v6/latest/USD")
    let datos = await respuesta.json()
    let monedas = ["ARS", "USD", "EUR", "JPY", "GBP", "BRL"]
    monedas.forEach(m => {
      let compra = (datos.rates[m] * 0.98).toFixed(2)
      let venta = (datos.rates[m] * 1.02).toFixed(2)
      cuerpoTabla.innerHTML += `<tr><td>${simbolos[m]} (${m})</td><td>${compra}</td><td>${venta}</td></tr>`
    })
  } catch {
    cuerpoTabla.innerHTML = ""
    Object.keys(tasasFijas).forEach(moneda => {
      Object.keys(tasasFijas[moneda]).forEach(m => {
        let compra = (tasasFijas[moneda][m] * 0.98).toFixed(2)
        let venta = (tasasFijas[moneda][m] * 1.02).toFixed(2)
        cuerpoTabla.innerHTML += `<tr><td>${simbolos[moneda]}-${simbolos[m]} (${moneda}-${m})</td><td>${compra}</td><td>${venta}</td></tr>`
      })
    })
  }
})

botonCerrar.addEventListener("click", () => {
  panel.style.right = "-100%"
})
