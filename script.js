document.getElementById('btnCalcular').addEventListener('click', function() {
    
    // --- SECCIÓN 1: LECTURA DE DATOS ---
    let tfw = parseFloat(document.getElementById('tfw').value);
    let tft = parseFloat(document.getElementById('tft').value);
    let wh = parseFloat(document.getElementById('wh').value);
    let wt = parseFloat(document.getElementById('wt').value);
    let bfw = parseFloat(document.getElementById('bfw').value);
    let bft = parseFloat(document.getElementById('bft').value);

    // --- SECCIÓN 2: CÁLCULOS ELÁSTICOS ---
    let areaAlaSup = tfw * tft;
    let areaAlma = wt * wh;
    let areaAlaInf = bfw * bft;
    let areaTotal = areaAlaSup + areaAlma + areaAlaInf;

    let yAlaInf = bft / 2;
    let yAlma = bft + (wh / 2);
    let yAlaSup = bft + wh + (tft / 2);

    let centroideY = ((areaAlaInf * yAlaInf) + (areaAlma * yAlma) + (areaAlaSup * yAlaSup)) / areaTotal;
    let maxAnchoParaCalculo = Math.max(tfw, bfw);
    let centroideX = maxAnchoParaCalculo / 2;

    let ixAlaInf = (bfw * Math.pow(bft, 3) / 12) + (areaAlaInf * Math.pow(yAlaInf - centroideY, 2));
    let ixAlma = (wt * Math.pow(wh, 3) / 12) + (areaAlma * Math.pow(yAlma - centroideY, 2));
    let ixAlaSup = (tfw * Math.pow(tft, 3) / 12) + (areaAlaSup * Math.pow(yAlaSup - centroideY, 2));
    let ixTotal = ixAlaInf + ixAlma + ixAlaSup;

    let iyAlaInf = (bft * Math.pow(bfw, 3)) / 12;
    let iyAlma = (wh * Math.pow(wt, 3)) / 12;
    let iyAlaSup = (tft * Math.pow(tfw, 3)) / 12;
    let iyTotal = iyAlaInf + iyAlma + iyAlaSup;

    // --- SECCIÓN 3: MÓDULOS DE SECCIÓN (Sx y Zx) ---
    
    // 3.1 Módulo Elástico (Sx = I / c)
    let cSuperior = (bft + wh + tft) - centroideY; // Distancia del centroide a la fibra superior
    let cInferior = centroideY;                    // Distancia del centroide a la fibra inferior
    
    let sxSuperior = ixTotal / cSuperior;
    let sxInferior = ixTotal / cInferior;

    // 3.2 Módulo Plástico (Zx)
    let areaMitad = areaTotal / 2;
    let yPNA = 0; // Eje Neutro Plástico (medido desde abajo)
    let zxTotal = 0;

    // A. Encontrar la altura del Eje Neutro Plástico (PNA)
    if (areaAlaInf >= areaMitad) {
        // El PNA está en el patín inferior
        yPNA = areaMitad / bfw;
        
        let altoInf1 = yPNA;
        let altoInf2 = bft - yPNA;
        zxTotal += (bfw * altoInf1) * (altoInf1 / 2); // Parte inferior del patín inf.
        zxTotal += (bfw * altoInf2) * (altoInf2 / 2); // Parte superior del patín inf.
        zxTotal += areaAlma * ((wh / 2) + bft - yPNA); // Alma completa
        zxTotal += areaAlaSup * ((tft / 2) + wh + bft - yPNA); // Patín sup. completo

    } else if ((areaAlaInf + areaAlma) >= areaMitad) {
        // El PNA está en el alma
        let areaFaltante = areaMitad - areaAlaInf;
        yPNA = bft + (areaFaltante / wt);
        
        let altoAlmaInf = yPNA - bft;
        let altoAlmaSup = (bft + wh) - yPNA;
        
        zxTotal += areaAlaInf * (yPNA - (bft / 2)); // Patín inf. completo
        zxTotal += (wt * altoAlmaInf) * (altoAlmaInf / 2); // Parte inferior del alma
        zxTotal += (wt * altoAlmaSup) * (altoAlmaSup / 2); // Parte superior del alma
        zxTotal += areaAlaSup * ((tft / 2) + wh + bft - yPNA); // Patín sup. completo

    } else {
        // El PNA está en el patín superior
        let areaFaltante = areaMitad - areaAlaInf - areaAlma;
        yPNA = bft + wh + (areaFaltante / tfw);
        
        let altoSup1 = yPNA - (bft + wh);
        let altoSup2 = (bft + wh + tft) - yPNA;
        
        zxTotal += areaAlaInf * (yPNA - (bft / 2)); // Patín inf. completo
        zxTotal += areaAlma * (yPNA - (bft + wh / 2)); // Alma completa
        zxTotal += (tfw * altoSup1) * (altoSup1 / 2); // Parte inferior patín sup.
        zxTotal += (tfw * altoSup2) * (altoSup2 / 2); // Parte superior patín sup.
    }

    // --- SECCIÓN 4: MOSTRAR NÚMEROS EN PANTALLA ---
    document.getElementById('resultadoArea').innerText = areaTotal.toFixed(2);
    document.getElementById('resultadoCentroide').innerText = centroideY.toFixed(2);
    document.getElementById('resultadoIx').innerText = ixTotal.toFixed(2);
    document.getElementById('resultadoIy').innerText = iyTotal.toFixed(2);
    
    // Mostramos los nuevos valores
    document.getElementById('resultadoSxSup').innerText = sxSuperior.toFixed(2);
    document.getElementById('resultadoSxInf').innerText = sxInferior.toFixed(2);
    document.getElementById('resultadoZx').innerText = zxTotal.toFixed(2);

    // --- SECCIÓN 5: DIBUJAR LA GRÁFICA ---
    dibujarGrafica(tfw, tft, wh, wt, bfw, bft, centroideX, centroideY);
});

// --- SECCIÓN 6: EL DIBUJANTE GRÁFICO (Sin cambios) ---
function dibujarGrafica(tfw, tft, wh, wt, bfw, bft, centroideX, centroideY) {
    const canvas = document.getElementById('graficaCentroide');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const margen = 55; 
    const maxAncho = Math.max(tfw, bfw);
    const alturaTotal = bft + wh + tft;
    const escala = Math.min((canvas.width - 2 * margen) / maxAncho, (canvas.height - 2 * margen) / alturaTotal);
    const origenX = margen + (canvas.width - 2 * margen - maxAncho * escala) / 2;
    const origenY = canvas.height - margen;

    ctx.beginPath();
    ctx.setLineDash([5, 5]); 
    ctx.strokeStyle = '#000000'; 
    ctx.lineWidth = 1;
    ctx.moveTo(origenX - 20, origenY); 
    ctx.lineTo(canvas.width - 10, origenY);
    ctx.moveTo(origenX, origenY + 20); 
    ctx.lineTo(origenX, 10);
    ctx.stroke();
    ctx.setLineDash([]); 

    ctx.fillStyle = '#333';
    ctx.font = '11px sans-serif';
    
    let paso = 50; 
    if (Math.max(maxAncho, alturaTotal) > 400) paso = 100;
    if (Math.max(maxAncho, alturaTotal) > 800) paso = 200;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for(let x = 0; x <= maxAncho; x += paso) {
        let px = origenX + x * escala;
        ctx.beginPath(); ctx.moveTo(px, origenY); ctx.lineTo(px, origenY + 5); ctx.stroke();
        ctx.fillText(x, px, origenY + 8);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for(let y = paso; y <= alturaTotal; y += paso) { 
        let py = origenY - y * escala;
        ctx.beginPath(); ctx.moveTo(origenX, py); ctx.lineTo(origenX - 5, py); ctx.stroke();
        ctx.fillText(y, origenX - 8, py);
    }

    function dibujarRectangulo(x, y, ancho, alto) {
        ctx.fillStyle = 'rgba(156, 163, 175, 0.7)'; 
        ctx.fillRect(origenX + x * escala, origenY - y * escala - alto * escala, ancho * escala, alto * escala);
        ctx.strokeStyle = '#374151'; 
        ctx.strokeRect(origenX + x * escala, origenY - y * escala - alto * escala, ancho * escala, alto * escala);
    }

    dibujarRectangulo((maxAncho - bfw) / 2, 0, bfw, bft); 
    dibujarRectangulo((maxAncho - wt) / 2, bft, wt, wh);  
    dibujarRectangulo((maxAncho - tfw) / 2, bft + wh, tfw, tft); 

    const cxCanvas = origenX + centroideX * escala;
    const cyCanvas = origenY - centroideY * escala;

    ctx.beginPath();
    ctx.arc(cxCanvas, cyCanvas, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#dc2626'; 
    ctx.fill();

    ctx.fillStyle = '#991b1b'; 
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`C.G. (${centroideX.toFixed(1)}, ${centroideY.toFixed(1)})`, cxCanvas + 10, cyCanvas - 10);
}