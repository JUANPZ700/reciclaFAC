// Constantes y Variables Globales
const video = document.getElementById('video-feed');
const canvas = document.getElementById('canvas-capture');
const captureBtn = document.getElementById('capture-btn');
const resultArea = document.getElementById('result-area');
const cameraStatus = document.getElementById('camera-status');
const ctx = canvas.getContext('2d');
const ADMIN_KEY = "FAC2025"; // Clave de acceso de administración simple
let model; // Para el futuro modelo TensorFlow.js

// ----------------------------------------------------------------------
// I. GESTIÓN DE LA CÁMARA (Activación al Cargar)
// ----------------------------------------------------------------------

async function startCamera() {
    cameraStatus.textContent = "Solicitando acceso a la cámara...";
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } // Prioriza la cámara trasera en móvil
        });
        video.srcObject = stream;
        
        video.onloadedmetadata = () => {
            video.play();
            cameraStatus.textContent = "Cámara lista.";
            captureBtn.disabled = false;
        };
    } catch (err) {
        console.error("Error al acceder a la cámara:", err);
        cameraStatus.textContent = "ERROR: No se pudo acceder a la cámara. Asegúrate de dar los permisos.";
        captureBtn.disabled = true;
    }
}

// ----------------------------------------------------------------------
// II. FUNCIONES AUXILIARES DE INTERFAZ
// ----------------------------------------------------------------------

/** Muestra un mensaje en el área de resultados con un estilo de tipo. */
function displayResult(msg, type) {
    resultArea.innerHTML = `<p>${msg}</p>`;
    resultArea.className = `message ${type}`; // Aplica la clase CSS para el estilo
}

// ----------------------------------------------------------------------
// III. LÓGICA DE CAPTURA E IA
// ----------------------------------------------------------------------

/**
 * Simulación de verificación de calidad. 
 * Una implementación real usaría algoritmos de nitidez/brillo (ej. varianza de Laplacian).
 */
function checkImageQuality() {
    // Simulación: 15% de probabilidad de ser mala calidad
    if (Math.random() < 0.15) {
        return false; // Mala calidad
    }
    return true; // Calidad aceptable
}

/**
 * Simulación de la clasificación de la IA.
 * En una versión real, esto usaría model.predict(tensor).
 */
async function simulateClassification() {
    // Clasificación: 50/50 Plástico/No Plástico
    const isPlastico = Math.random() < 0.5; 
    // Confianza: Entre 50% y 99%
    const confidence = Math.random() * 0.5 + 0.5; 
    const score = parseFloat(confidence.toFixed(2));

    // Simulamos un pequeño retraso para la predicción
    await new Promise(resolve => setTimeout(resolve, 500)); 

    return { 
        isPlastico: isPlastico,
        score: score 
    };
}

/**
 * Flujo principal: Captura, verificación y clasificación.
 */
async function captureAndClassify() {
    displayResult("Procesando imagen...", "info");
    captureBtn.disabled = true;

    // 1. Captura de la imagen (Dibuja el frame del video en el canvas)
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // 2. VERIFICACIÓN DE CALIDAD
    if (!checkImageQuality()) {
        displayResult("La imagen es de **mala calidad o borrosa**. Por favor, vuelve a tomar otra foto.", "error");
        captureBtn.disabled = false;
        return; 
    }

    // 3. CLASIFICACIÓN (Simulada)
    const result = await simulateClassification();
    const isHighConfidence = result.score >= 0.80; // Criterio de confiabilidad

    // 4. LÓGICA DE SALIDA Y RECOMENDACIÓN
    let resultMessage = "";
    
    if (!isHighConfidence) {
        resultMessage = `Resultado poco confiable (Confianza: ${result.score * 100}%). Por favor, intenta tomar otra foto más clara o desde otro ángulo.`;
        displayResult(resultMessage, "warning");
    } else if (result.isPlastico) {
        resultMessage = `¡**Residuo de Plástico**! Ingrésalo al Contenedor de Plásticos. (Confianza: ${result.score * 100}%)`;
        displayResult(resultMessage, "success");
        logPlasticRecycling(); // Registrar si es Plástico y Alta Confianza
    } else {
        resultMessage = `**Residuo No Plástico**. Debe ir a los contenedores de Papel, Vidrio u Orgánico. (Confianza: ${result.score * 100}%)`;
        displayResult(resultMessage, "info");
    }

    captureBtn.disabled = false;
}

// ----------------------------------------------------------------------
// IV. REQUISITOS DE ADMINISTRACIÓN Y REPORTING (LocalStorage)
// ----------------------------------------------------------------------

/** Registra una clasificación exitosa de plástico en LocalStorage. */
function logPlasticRecycling() {
    // Obtener registros existentes o inicializar un array vacío
    const records = JSON.parse(localStorage.getItem('fac_plastic_logs') || '[]');
    const now = new Date();
    
    const newRecord = {
        type: "Plástico",
        timestamp: now.toISOString(),
        date: now.toLocaleDateString('es-ES'),
        hour: now.getHours(), // Hora (0-23) para el rango
    };
    
    records.push(newRecord);
    localStorage.setItem('fac_plastic_logs', JSON.stringify(records));
}

/** Accede y muestra el reporte de administración. */
function showAdminReport() {
    const password = prompt("Ingrese la clave de Administrador:");
    const reportArea = document.getElementById('admin-report-area');
    
    if (password !== ADMIN_KEY) {
        reportArea.innerHTML = `<p class="error">Acceso denegado. Clave incorrecta.</p>`;
        return;
    }

    const records = JSON.parse(localStorage.getItem('fac_plastic_logs') || '[]');
    const reportData = {};

    // 1. Contabilizar por Rango de Día y Hora
    records.forEach(record => {
        // Formato: 'DD/MM/YYYY - Rango: Xh a Yh'
        const dayHourRange = record.date + " - Rango: " + record.hour + "h a " + (record.hour + 1) + "h";
        reportData[dayHourRange] = (reportData[dayHourRange] || 0) + 1;
    });

    // 2. Generar Tabla HTML (Hoja de Cálculo simulada)
    let htmlTable = `
        <h2>📋 Reporte de Plásticos Registrados</h2>
        <p>Total de Plásticos registrados: **${records.length}**</p>
        <table>
            <thead>
                <tr><th>Rango de Día y Hora</th><th>Total de Plásticos Ingresados</th></tr>
            </thead>
            <tbody>
    `;

    // Ordenar los rangos de tiempo (opcional, pero ayuda a la visualización)
    const sortedRanges = Object.keys(reportData).sort().reverse(); 

    sortedRanges.forEach(range => {
        htmlTable += `<tr><td>${range}</td><td>${reportData[range]}</td></tr>`;
    });

    htmlTable += `</tbody></table>`;
    
    reportArea.innerHTML = htmlTable;
}

// ----------------------------------------------------------------------
// V. INICIALIZACIÓN Y EVENT LISTENERS
// ----------------------------------------------------------------------

// Inicia la cámara al cargar la página
window.addEventListener('load', startCamera);

// Asigna la función de captura al botón
captureBtn.addEventListener('click', captureAndClassify);

// NOTA: Para una implementación real con TF.js, aquí iría la función de carga del modelo.
/* async function loadModel() {
    model = await tf.loadLayersModel('./model/model.json');
    console.log("Modelo de IA cargado exitosamente.");
}
loadModel(); 
*/