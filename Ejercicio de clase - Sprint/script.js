// Variables globales
let intervals = []
let totalFrequency = 0

// Elementos del DOM
const numIntervalsInput = document.getElementById("numIntervals")
const amplitudeInput = document.getElementById("amplitude")
const lowerLimitInput = document.getElementById("lowerLimit")
const upperLimitInput = document.getElementById("upperLimit")
const generateBtn = document.getElementById("generateBtn")
const resetBtn = document.getElementById("resetBtn")
const summaryCard = document.getElementById("summaryCard")
const tableCard = document.getElementById("tableCard")
const placeholderCard = document.getElementById("placeholderCard")
const tableBody = document.getElementById("tableBody")
const tableFooter = document.getElementById("tableFooter")
const intervalCount = document.getElementById("intervalCount")
const totalFrequencyDisplay = document.getElementById("totalFrequency")
const totalAbsolute = document.getElementById("totalAbsolute")
const totalCumulative = document.getElementById("totalCumulative")
const statisticsCard = document.getElementById("statisticsCard")

const quartileInput = document.getElementById("quartileInput")
const calculateQuartileBtn = document.getElementById("calculateQuartileBtn")
const quartileResult = document.getElementById("quartileResult")
const decileInput = document.getElementById("decileInput")
const calculateDecileBtn = document.getElementById("calculateDecileBtn")
const decileResult = document.getElementById("decileResult")
const percentileInput = document.getElementById("percentileInput")
const calculatePercentileBtn = document.getElementById("calculatePercentileBtn")
const percentileResult = document.getElementById("percentileResult")

// Event listeners
generateBtn.addEventListener("click", handleGenerate)
resetBtn.addEventListener("click", resetForm)

calculateQuartileBtn.addEventListener("click", calculateCustomQuartile)
calculateDecileBtn.addEventListener("click", calculateCustomDecile)
calculatePercentileBtn.addEventListener("click", calculateCustomPercentile)

function handleGenerate() {
  const numIntervals = Number.parseInt(numIntervalsInput.value)
  const amplitude = Number.parseFloat(amplitudeInput.value)
  const lowerLimit = Number.parseFloat(lowerLimitInput.value)
  const upperLimit = Number.parseFloat(upperLimitInput.value)

  // Validaciones básicas
  if (!numIntervals || !amplitude || isNaN(lowerLimit) || isNaN(upperLimit)) {
    alert("Por favor, complete todos los campos requeridos.")
    return
  }

  if (numIntervals <= 0 || numIntervals > 20) {
    alert("El número de intervalos debe estar entre 1 y 20.")
    return
  }

  if (lowerLimit >= upperLimit) {
    alert("El límite inferior debe ser menor que el límite superior.")
    return
  }

  // Validar que el rango sea compatible con la amplitud y número de intervalos
  const totalRange = upperLimit - lowerLimit
  const expectedRange = amplitude * numIntervals

  if (Math.abs(totalRange - expectedRange) > 0.1) {
    alert(
      `El rango total (${totalRange.toFixed(1)}) no coincide con amplitud × intervalos (${expectedRange.toFixed(1)}). Ajuste los valores.`,
    )
    return
  }

  generateIntervals(numIntervals, amplitude, lowerLimit)
}

function generateIntervals(numIntervals, amplitude, lowerLimit) {
  intervals = []

  // Generar intervalos automáticamente basado en límite inferior y amplitud
  for (let i = 0; i < numIntervals; i++) {
    const lower = lowerLimit + i * amplitude
    const upper = lower + amplitude

    intervals.push({
      lowerLimit: lower,
      upperLimit: upper,
      absoluteFrequency: 0,
      cumulativeFrequency: 0,
      midpoint: (lower + upper) / 2,
    })
  }

  // Mostrar tabla y resumen
  showTable()
  updateSummary()
}

// Función para mostrar la tabla
function showTable() {
  // Ocultar placeholder y mostrar tabla
  placeholderCard.style.display = "none"
  tableCard.style.display = "block"
  summaryCard.style.display = "block"

  // Limpiar tabla
  tableBody.innerHTML = ""

  // Generar filas
  intervals.forEach((interval, index) => {
    const row = document.createElement("div")
    row.className = "table-row"

    row.innerHTML = `
            <div>
                <span class="interval-badge">[${interval.lowerLimit.toFixed(1)}, ${interval.upperLimit.toFixed(1)})</span>
            </div>
            <div class="midpoint">${interval.midpoint.toFixed(1)}</div>
            <div>
                <input type="number" 
                       class="frequency-input" 
                       min="0" 
                       value="${interval.absoluteFrequency || ""}" 
                       placeholder="0"
                       data-index="${index}">
            </div>
            <div class="cumulative-freq" data-cumulative="${index}">${interval.cumulativeFrequency}</div>
            <div class="percentage" data-percentage="${index}">0.0%</div>
        `

    tableBody.appendChild(row)
  })

  // Agregar event listeners a los inputs de frecuencia
  const frequencyInputs = document.querySelectorAll(".frequency-input")
  frequencyInputs.forEach((input) => {
    input.addEventListener("input", (e) => {
      const index = Number.parseInt(e.target.dataset.index)
      const frequency = Number.parseInt(e.target.value) || 0
      updateFrequency(index, frequency)
    })
  })
}

// Función para actualizar frecuencias
function updateFrequency(index, frequency) {
  intervals[index].absoluteFrequency = frequency

  // Recalcular frecuencias acumuladas
  let cumulative = 0
  for (let i = 0; i < intervals.length; i++) {
    cumulative += intervals[i].absoluteFrequency
    intervals[i].cumulativeFrequency = cumulative
  }

  // Calcular frecuencia total
  totalFrequency = intervals.reduce((sum, interval) => sum + interval.absoluteFrequency, 0)

  // Actualizar display
  updateTableDisplay()
  updateSummary()
  updateFooter()

  if (totalFrequency > 0) {
    statisticsCard.style.display = "block"
  } else {
    statisticsCard.style.display = "none"
  }
}

function calculateCustomQuartile() {
  const quartile = quartileInput.value

  if (!quartile) {
    alert("Por favor, seleccione un cuartil.")
    return
  }

  if (totalFrequency === 0) {
    alert("Primero debe ingresar las frecuencias absolutas.")
    return
  }

  const percentile = Number.parseInt(quartile) * 25
  const result = calculatePercentile(percentile)
  quartileResult.textContent = `Q${quartile} = ${result.toFixed(2)}`
}

function calculateCustomDecile() {
  const decile = decileInput.value

  if (!decile) {
    alert("Por favor, seleccione un decil.")
    return
  }

  if (totalFrequency === 0) {
    alert("Primero debe ingresar las frecuencias absolutas.")
    return
  }

  const percentile = Number.parseInt(decile) * 10
  const result = calculatePercentile(percentile)
  decileResult.textContent = `D${decile} = ${result.toFixed(2)}`
}

function calculatePercentile(percentile) {
  if (totalFrequency === 0) return 0

  const position = (percentile / 100) * totalFrequency
  let cumulativeFreq = 0

  for (let i = 0; i < intervals.length; i++) {
    const interval = intervals[i]
    const prevCumulative = cumulativeFreq
    cumulativeFreq += interval.absoluteFrequency

    if (position <= cumulativeFreq) {
      // Fórmula de interpolación lineal
      const L = interval.lowerLimit // Límite inferior del intervalo
      const F = prevCumulative // Frecuencia acumulada anterior
      const f = interval.absoluteFrequency // Frecuencia del intervalo
      const h = interval.upperLimit - interval.lowerLimit // Amplitud del intervalo

      return L + ((position - F) / f) * h
    }
  }

  return intervals[intervals.length - 1].upperLimit
}

function calculateCustomPercentile() {
  const percentile = Number.parseFloat(percentileInput.value)

  if (isNaN(percentile) || percentile < 1 || percentile > 99) {
    alert("Por favor, ingrese un percentil válido entre 1 y 99.")
    return
  }

  if (totalFrequency === 0) {
    alert("Primero debe ingresar las frecuencias absolutas.")
    return
  }

  const result = calculatePercentile(percentile)
  percentileResult.textContent = `P${percentile} = ${result.toFixed(2)}`
}

function resetForm() {
  // Limpiar inputs
  numIntervalsInput.value = ""
  amplitudeInput.value = ""
  lowerLimitInput.value = ""
  upperLimitInput.value = ""
  percentileInput.value = ""
  quartileInput.value = ""
  decileInput.value = ""

  // Ocultar secciones
  statisticsCard.style.display = "none"

  // Resetear variables
  intervals = []
  totalFrequency = 0

  // Ocultar tabla y mostrar placeholder
  tableCard.style.display = "none"
  summaryCard.style.display = "none"
  placeholderCard.style.display = "block"

  // Limpiar tabla
  tableBody.innerHTML = ""
  tableFooter.style.display = "none"

  quartileResult.textContent = "-"
  decileResult.textContent = "-"
  percentileResult.textContent = "-"
}

// Función para actualizar el display de la tabla
function updateTableDisplay() {
  intervals.forEach((interval, index) => {
    const cumulativeElement = document.querySelector(`[data-cumulative="${index}"]`)
    const percentageElement = document.querySelector(`[data-percentage="${index}"]`)

    if (cumulativeElement) {
      cumulativeElement.textContent = interval.cumulativeFrequency
    }

    if (percentageElement) {
      const percentage = totalFrequency > 0 ? ((interval.absoluteFrequency / totalFrequency) * 100).toFixed(1) : "0.0"
      percentageElement.textContent = `${percentage}%`
    }
  })
}

// Función para actualizar el resumen
function updateSummary() {
  intervalCount.textContent = intervals.length
  totalFrequencyDisplay.textContent = totalFrequency
}

// Función para actualizar el footer
function updateFooter() {
  if (totalFrequency > 0) {
    tableFooter.style.display = "grid"
    totalAbsolute.textContent = totalFrequency
    totalCumulative.textContent = totalFrequency
  } else {
    tableFooter.style.display = "none"
  }
}

// Validación en tiempo real para inputs numéricos
document.querySelectorAll('input[type="number"]').forEach((input) => {
  input.addEventListener("input", function () {
    if (this.value < 0) {
      this.value = 0
    }
  })
})
