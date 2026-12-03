/* ============================================================================
   Caracterización → imágenes. Cada imagen lleva, de arriba abajo: a qué pregunta
   se refiere, el municipio y los filtros, la frase, el gráfico y qué significa
   cada categoría. «Guardar imagen» baja la vista actual; «Imágenes por municipio»
   arma un ZIP con todas las preguntas para cada municipio.
   Usa $, aviso y Caracterizacion.
   ========================================================================== */

const CaImagen = (() => {
  const W = 1200, M = 56;
  const C = {fondo:"#ffffff", texto:"#221e19", suave:"#6d6559", acento:"#2f7d5f", caja:"#f1f7f4", pista:"#eeeae3",
             cat:"#2a78d6", accion:"#8db6e8", marca:"#1baf7a", revisar:"#c07d1e", neutro:"#a39d92", linea:"#e2ddd4"};
  let fuente = "system-ui, sans-serif", parar = false;

  /* ------------------------------- texto ------------------------------- */

  const f = (px, peso = 400) => `${peso} ${px}px ${fuente}`;

  // Párrafo con tramos de distinto peso: [[texto, font, color], …]. Devuelve la y final.
  function parrafo(ctx, tramos, x, y, ancho, alto, pinta){
    const palabras = tramos.flatMap(([t, font, color]) =>
      t.split(/(\s+)/).filter(Boolean).map(w => ({w, font, color})));
    let cx = x, lineas = 1;
    for(const p of palabras){
      ctx.font = p.font;
      const a = ctx.measureText(p.w).width;
      if(/^\s+$/.test(p.w)){ if(cx > x) cx += a; continue; }
      if(cx + a > x + ancho && cx > x){ cx = x; lineas++; y += alto; }
      if(pinta){ ctx.fillStyle = p.color; ctx.fillText(p.w, cx, y); }
      cx += a;
    }
    return y + alto;
  }
  const texto = (ctx, t, font, color, x, y, ancho, alto, pinta) => parrafo(ctx, [[t, font, color]], x, y, ancho, alto, pinta);

  /* ------------------------------- dibujo ------------------------------- */

  // Se recorre dos veces: la primera solo mide el alto, la segunda pinta.
  function componer(ctx, r, pinta){
    const ancho = W - 2 * M;
    let y = M + 14;
    ctx.textBaseline = "alphabetic";

    // 1. A qué pregunta se refiere
    y = texto(ctx, `PREGUNTA ${r.numero} DE ${r.total} · ${r.seccion.toUpperCase()}`, f(15, 700), C.acento, M, y, ancho, 22, pinta) + 12;
    y = texto(ctx, r.nombre, f(34, 700), C.texto, M, y, ancho, 42, pinta) + 2;
    y = texto(ctx, `«${r.pregunta.replace(/[.]$/, "")}»`, f(19), C.suave, M, y, ancho, 27, pinta) + 16;

    // 2. Municipio y filtros
    y = parrafo(ctx, [[r.municipio, f(21, 700), C.texto],
                      [`   ${[...r.filtros, `${r.entrevistas} ${r.entrevistas === 1 ? "entrevista" : "entrevistas"}`].join(" · ")}`, f(16), C.suave]],
                M, y, ancho, 28, pinta) + 12;

    // 3. La frase
    const alto = texto(ctx, r.frase, f(21), C.texto, 0, 0, ancho - 50, 30, false);
    if(pinta){
      ctx.fillStyle = C.caja; ctx.fillRect(M, y - 6, ancho, alto + 26);
      ctx.fillStyle = C.acento; ctx.fillRect(M, y - 6, 5, alto + 26);
    }
    texto(ctx, r.frase, f(21), C.texto, M + 26, y + 26, ancho - 50, 30, pinta);
    y += alto + 50;

    // 4. El gráfico
    const barras = r.barras.filter(([k, , c, n]) => n || c === "cat");
    const mayor = Math.max(1, ...barras.map(b => b[3]));
    const etq = 380, x0 = M + etq + 16, xNum = W - M - 108, largo = xNum - x0 - 14;
    const hayGrupos = barras.some(b => b[4]);
    let grupo = "";
    for(const [k, l, c, n, g] of barras){
      if(hayGrupos && (g || "Estado") !== grupo){
        grupo = g || "Estado";
        y = texto(ctx, grupo.toUpperCase(), f(14, 700), C.suave, M, y + 10, ancho, 22, pinta) + 2;
      }
      const sub = c === "ca-accion";
      const font = sub ? f(15) : f(17, c === "cat" ? 600 : 400);
      const fin = texto(ctx, sub ? `· ${l}` : l, font, sub ? C.suave : C.texto, M + (sub ? 22 : 0), y + 18, etq - (sub ? 22 : 0), 22, pinta);
      const h = sub ? 12 : 22, fila = Math.max(fin - y - 18, sub ? 24 : 32);
      if(pinta){
        const by = y + 3;
        ctx.fillStyle = C.pista; ctx.fillRect(x0, by, largo, h);
        ctx.fillStyle = {cat:C.cat, "ca-accion":C.accion, "ca-marca":C.marca, revisar:C.revisar}[c] || C.neutro;
        ctx.fillRect(x0, by, Math.max(n ? 3 : 0, largo * n / mayor), h);
        const pct = k.startsWith("sin_") || !r.con ? "" : ` ${Math.round(n / r.con * 100)} %`;
        ctx.font = f(sub ? 15 : 18, 700); ctx.fillStyle = C.texto; ctx.fillText(String(n), xNum, by + h - (sub ? 0 : 4));
        const a = ctx.measureText(String(n)).width;
        ctx.font = f(sub ? 13 : 15); ctx.fillStyle = C.suave; ctx.fillText(pct, xNum + a, by + h - (sub ? 0 : 4));
      }
      y += fila + (sub ? 4 : 8);
    }
    if(r.multiple)
      y = texto(ctx, "Una respuesta puede estar en varias categorías: los porcentajes pueden sumar más de 100 %.",
                f(14), C.suave, M, y + 14, ancho, 20, pinta);
    y += 18;

    // 5. Qué significa cada categoría
    if(pinta){ ctx.fillStyle = C.linea; ctx.fillRect(M, y, ancho, 1); }
    y = texto(ctx, "Qué significa cada categoría", f(19, 700), C.texto, M, y + 36, ancho, 26, pinta) + 6;
    for(const [n, d] of r.definiciones)
      y = parrafo(ctx, [[`${n}: `, f(16, 700), C.texto], [d, f(16), C.suave]], M, y, ancho, 23, pinta) + 6;

    // 6. Pie
    y += 14;
    if(pinta){ ctx.fillStyle = C.linea; ctx.fillRect(M, y, ancho, 1); }
    const hoy = new Date().toLocaleDateString("es-CO", {day:"numeric", month:"long", year:"numeric"});
    y = texto(ctx, `Universidad de Caldas · Familia, diversidad y territorio · Caracterización · ${hoy}. ` +
              "Cuenta la clasificación vigente: la del equipo o, si no ha revisado, la propuesta automática.",
              f(13), C.suave, M, y + 28, ancho, 19, pinta);
    return y + M - 20;
  }

  function lienzo(r, escala){
    const c = document.createElement("canvas"), ctx = c.getContext("2d");
    const alto = Math.ceil(componer(ctx, r, false));
    c.width = W * escala; c.height = alto * escala;
    ctx.scale(escala, escala);
    ctx.fillStyle = C.fondo; ctx.fillRect(0, 0, W, alto);
    componer(ctx, r, true);
    return c;
  }
  const png = (r, escala) => new Promise((ok, mal) =>
    lienzo(r, escala).toBlob(b => b ? ok(b) : mal(new Error("No se pudo crear la imagen")), "image/png"));

  const limpio = t => String(t).replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 90);
  const nombreDe = r => `${String(r.numero).padStart(2, "0")} ${limpio(r.nombre)}`;

  function bajar(blob, nombre){
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function preparar(){
    fuente = getComputedStyle(document.body).fontFamily || fuente;
    try{ await document.fonts.ready; }catch(e){}
  }

  /* ------------------------------- ZIP ------------------------------- */
  // Sin compresión: los PNG ya vienen comprimidos.

  const TABLA = Array.from({length:256}, (_, n) => { let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = b => { let c = 0xFFFFFFFF; for(let i = 0; i < b.length; i++) c = TABLA[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

  function zip(archivos){
    const partes = [], central = [], enc = new TextEncoder(), d = new Date();
    const hora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const fecha = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    let pos = 0;
    for(const {nombre, datos} of archivos){
      const n = enc.encode(nombre), crc = crc32(datos);
      const cab = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, hora, 2], [12, fecha, 2], [14, crc, 4],
       [18, datos.length, 4], [22, datos.length, 4], [26, n.length, 2], [28, 0, 2]]
        .forEach(([o, v, t]) => t === 4 ? cab.setUint32(o, v, true) : cab.setUint16(o, v, true));
      const cen = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, hora, 2], [14, fecha, 2], [16, crc, 4],
       [20, datos.length, 4], [24, datos.length, 4], [28, n.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2],
       [38, 0, 4], [42, pos, 4]]
        .forEach(([o, v, t]) => t === 4 ? cen.setUint32(o, v, true) : cen.setUint16(o, v, true));
      partes.push(cab, n, datos); central.push(cen, n);
      pos += 30 + n.length + datos.length;
    }
    const tam = central.reduce((s, x) => s + x.byteLength, 0);
    const fin = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [8, archivos.length, 2], [10, archivos.length, 2], [12, tam, 4], [16, pos, 4]]
      .forEach(([o, v, t]) => t === 4 ? fin.setUint32(o, v, true) : fin.setUint16(o, v, true));
    return new Blob([...partes, ...central, fin], {type:"application/zip"});
  }

  /* ------------------------------- acciones ------------------------------- */

  async function guardarActual(){
    const b = $("#ca-img"); b.disabled = true;
    try{
      await preparar();
      const r = Caracterizacion.resumen();
      bajar(await png(r, 2), `Pregunta ${nombreDe(r)} - ${limpio(r.municipio)}.png`);
      aviso("Imagen guardada");
    }catch(e){ aviso(e.message); }
    b.disabled = false;
  }

  function abrirLote(){
    const n = Caracterizacion.municipios().length, q = Caracterizacion.preguntas().length;
    $("#ca-lote-todas").nextElementSibling.textContent = `Las ${q} preguntas`;
    $("#ca-lote-cada").nextElementSibling.textContent = `Una por cada municipio (${n})`;
    $("#ca-lote-filtros").textContent = [["zona", "zona"], ["identidad", "participantes"]]
      .filter(([k]) => $("#ca-" + k).value).map(([k, l]) => `${l}: ${$("#ca-" + k).selectedOptions[0].textContent}`)
      .concat($("#ca-borradores").checked ? ["incluye borradores"] : []).join(" · ") || "ninguno";
    $("#ca-lote-estado").textContent = "";
    $("#ca-lote-si").disabled = false; $("#ca-lote-si").textContent = "Generar ZIP";
    $("#ca-lote").showModal();
  }

  async function generar(){
    const todas = $("#ca-lote-todas").checked, cada = $("#ca-lote-cada").checked, general = $("#ca-lote-general").checked;
    const porMunicipio = $("#ca-lote-carpeta").value === "municipio";
    const claves = todas ? Caracterizacion.preguntas().map(p => p.clave) : [Caracterizacion.actual()];
    const lugares = [...(general ? [""] : []), ...(cada ? Caracterizacion.municipios() : [])];
    if(!lugares.length){ $("#ca-lote-estado").textContent = "Elija al menos «todos los municipios juntos» o «uno por cada municipio»."; return; }
    const base = {zona:$("#ca-zona").value, identidad:$("#ca-identidad").value, tipo:"", revision:"", confianza:""};
    const total = claves.length * lugares.length, archivos = [];
    const b = $("#ca-lote-si"), estado = $("#ca-lote-estado");
    b.disabled = true; parar = false;
    try{
      await preparar();
      for(const m of lugares) for(const k of claves){
        if(parar) throw new Error("Se canceló");
        const r = Caracterizacion.resumen(k, {...base, municipio:m});
        if(!r.entrevistas) continue;                 // sin entrevistas con esos filtros no hay nada que mostrar
        const datos = new Uint8Array(await (await png(r, 1.5)).arrayBuffer());
        const lugar = limpio(r.municipio), preg = nombreDe(r);
        archivos.push({nombre:`Caracterizacion/${porMunicipio ? `${lugar}/${preg}` : `${preg}/${lugar}`}.png`, datos});
        estado.textContent = `Generando ${archivos.length} de ${total} imágenes…`;
        await new Promise(r => setTimeout(r));      // deja respirar la página
      }
      if(!archivos.length) throw new Error("No hay entrevistas con esos filtros");
      estado.textContent = "Armando el ZIP…";
      bajar(zip(archivos), `caracterizacion-${new Date().toISOString().slice(0, 10)}.zip`);
      $("#ca-lote").close();
      aviso(`${archivos.length} imágenes descargadas en un ZIP`);
    }catch(e){ estado.textContent = e.message; }
    b.disabled = false;
  }

  function conectar(){
    $("#ca-img").onclick = guardarActual;
    $("#ca-img-lote").onclick = abrirLote;
    $("#ca-lote-si").onclick = generar;
    $("#ca-lote-no").onclick = () => { parar = true; $("#ca-lote").close(); };
  }
  conectar();
  return {lienzo, zip};
})();
