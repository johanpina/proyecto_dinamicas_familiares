/* ============================================================================
   Caracterización — una pregunta del Excel a la vez: cuántas familias hay en cada
   categoría según los filtros, la frase lista para copiar y las fichas para
   confirmar o cambiar la clasificación.
   Usa $, $$, esc, api, aviso y verDetalle de panel.js.
   ========================================================================== */

const Caracterizacion = (() => {
  const REVISAR = "por_revisar", PEND = "por_clasificar", TANDA = 30;
  let preguntas = [], filas = [], ia = {};
  let lote = null;        // clasificación con IA en curso: {total, hechas, fallas, parar}
  let clave = "organizacion", cuantas = TANDA, conectada = false, editando = null;

  const P = () => preguntas.find(p => p.clave === clave);
  const R = f => f.resultados[clave];
  const SIN = () => P().ia ? "sin_respuesta" : "sin_dibujo";
  const nombreDe = v => ({[REVISAR]:"Por revisar", [PEND]:"Por clasificar con IA", sin_dibujo:"Sin dibujo", sin_respuesta:"Sin respuesta"})[v]
    || P().categorias.find(c => c.clave === v)?.nombre || v;
  // Lo que vale hoy: la decisión del equipo o, si no hay, la propuesta
  const vale = r => r.valores.length ? r.valores : [r.pendiente ? PEND : REVISAR];
  const urge = r => r.desactualizada || (!r.equipo && !r.pendiente && (!r.valores.length || !!r.alerta));
  const porIA = f => preguntas.filter(p => p.ia && f.resultados[p.clave].pendiente).map(p => p.clave);
  // «Quien responde» se separa según quien respondió la entrevista
  const SEXOS = [["Mujer", "Mujer", ["mujer", "mujeres"]], ["Hombre", "Hombre", ["hombre", "hombres"]],
                 ["Otra", "Otra identidad o sin dato", ["persona de otra identidad o sin dato", "personas de otra identidad o sin dato"]]];
  const sexoDe = f => ["Mujer", "Hombre"].includes(f.identidad) ? f.identidad : "Otra";
  const porSexo = k => !!P().categorias.find(c => c.clave === k)?.por_sexo;
  const nombreEn = (v, f) => nombreDe(v) + (porSexo(v) ? ` (${SEXOS.find(x => x[0] === sexoDe(f))[1].toLowerCase()})` : "");
  // «sexo:yo:Mujer» → la categoría y el sexo de quien respondió
  const enSexo = (f, t) => { const [, k, x] = t.split(":"); return vale(R(f)).includes(k) && sexoDe(f) === x; };

  /* --------------------------------- filtros --------------------------------- */

  // Los filtros salen de la pantalla, salvo cuando se arma una imagen con otros (`fijos`)
  let fijos = null;
  const fv = k => fijos ? (fijos[k] ?? "") : k === "borradores" ? $("#ca-borradores").checked : $("#ca-" + k).value;

  function enCampo(sinTipo){
    const m = fv("municipio"), z = fv("zona"), i = fv("identidad");
    const t = sinTipo ? "" : fv("tipo"), rv = sinTipo ? "" : fv("revision");
    const b = fv("borradores"), cf = sinTipo ? "" : fv("confianza");
    return filas.filter(f => {
      const r = R(f);
      if(!b && f.estado === "borrador") return false;
      if(m && (f.municipio || "—") !== m) return false;
      if(z && (f.zona || "—") !== z) return false;
      if(i && (f.identidad || "—") !== i) return false;
      if(t && !(vale(r).includes(t) || (t.startsWith("marca:") && r.marcas.includes(t.slice(6)))
                || (t.startsWith("sexo:") && enSexo(f, t)))) return false;
      if(cf && r.confianza !== cf) return false;
      if(rv === "revisar" && !urge(r)) return false;
      if(rv === "propuesta" && (r.equipo || !r.valores.length || r.valores.includes(SIN()))) return false;
      if(rv === "equipo" && !r.equipo) return false;
      if(rv === "cambiada" && !r.cambiada) return false;
      return true;
    });
  }

  function opciones(id, valores, todas, sinDato){
    const el = $(id), antes = el.value;
    el.innerHTML = `<option value="">${todas}</option>` + valores.map(v =>
      `<option value="${esc(v)}">${esc(v === "—" ? sinDato : v)}</option>`).join("");
    if([...el.options].some(o => o.value === antes)) el.value = antes;
  }

  function llenarFiltros(){
    const unicos = k => [...new Set(filas.map(f => f[k] || "—"))]
      .sort((a, b) => (a === "—") - (b === "—") || a.localeCompare(b, "es"));
    opciones("#ca-municipio", unicos("municipio"), "Todos los municipios", "Sin municipio");
    opciones("#ca-zona", unicos("zona"), "Todas las zonas", "Sin zona");
    opciones("#ca-identidad", unicos("identidad"), "Todas las personas", "Sin dato");
  }

  function llenarTipos(){
    const p = P(), el = $("#ca-tipo"), antes = el.value;
    el.innerHTML = `<option value="">Todas las categorías</option>` +
      p.categorias.map(c => `<option value="${c.clave}">${esc(c.nombre)}</option>` + (c.por_sexo ? SEXOS.map(([x, l]) =>
        `<option value="sexo:${c.clave}:${x}">· ${esc(c.nombre)}: ${esc(l.toLowerCase())}</option>`).join("") : "")).join("") +
      (p.ia ? `<option value="${PEND}">Por clasificar con IA</option>` : "") +
      (p.marcas || []).map(m => `<option value="marca:${m.clave}">${m.de ? "· " : "★ "}${esc(m.nombre)}</option>`).join("") +
      `<option value="${REVISAR}">Por revisar</option><option value="${SIN()}">${nombreDe(SIN())}</option>`;
    $("#ca-confianza").classList.toggle("oculto", !p.ia);
    if(!p.ia) $("#ca-confianza").value = "";
    el.value = [...el.options].some(o => o.value === antes) ? antes : "";
    $("#ca-titulo").textContent = p.nombre;
    $("#ca-pregunta-texto").textContent = p.pregunta +
      (p.multiple ? (/[.?]$/.test(p.pregunta) ? " " : ". ") + "Una respuesta puede estar en varias categorías, así que los porcentajes pueden sumar más de 100 %." : ".");
    $("#ca-definiciones").innerHTML = [...p.categorias, ...(p.marcas || []).filter(m => !m.de)].map(c =>
      `<li><b>${esc(c.nombre)}:</b> ${esc(c.definicion)}</li>`).join("");
  }

  /* ---------------------------------- frase ---------------------------------- */

  // «5 familias», «12 mujeres», «1 persona»: según la pregunta y el filtro
  function sujeto(n){
    const i = P().unidad === "personas" ? fv("identidad") : null;
    const [uno, varios] = i === null ? ["familia", "familias"]
      : ({Mujer:["mujer", "mujeres"], Hombre:["hombre", "hombres"]})[i] || ["persona", "personas"];
    return `${n} ${n === 1 ? uno : varios}`;
  }

  function frase(lista, con){
    const m = fv("municipio"), z = fv("zona"), i = fv("identidad"), t = fv("tipo");
    const porPersona = P().unidad === "personas" && ["Mujer", "Hombre"].includes(i);
    let s = !m ? "En todos los municipios" : m === "—" ? "Sin municipio registrado" : `En ${m}`;
    if(z) s += z === "—" ? ", sin zona registrada" : `, zona ${z.toLowerCase()}`;
    if(i && !porPersona) s += i === "—" ? ", sin dato del participante"
      : `, según ${({Mujer:"las mujeres entrevistadas", Hombre:"los hombres entrevistados"})[i] || `participantes: ${i.toLowerCase()}`}`;
    s += ", ";
    const n = v => lista.filter(f => vale(R(f)).includes(v)).length;
    const v = (k, uno, varios) => `${sujeto(k)} ${k === 1 ? uno : varios}`;
    if(t === REVISAR) return s + v(n(t), "está", "están") + " por revisar.";
    if(t === PEND) return s + v(n(t), "está", "están") + " por clasificar con IA.";
    if(t === SIN()) return s + (P().ia ? v(n(t), "no respondió", "no respondieron") + " esta pregunta." : v(n(t), "no tiene", "no tienen") + " dibujo.");
    const de = P().ia ? ` (de ${con} que respondieron).` : ` (de ${con} con dibujo).`;
    if(t.startsWith("sexo:")){
      const [, kc, x] = t.split(":"), c = P().categorias.find(y => y.clave === kc), k = lista.filter(f => enSexo(f, t)).length;
      const [uno, varios] = SEXOS.find(y => y[0] === x)[2];
      return s + `${k} ${k === 1 ? uno : varios} ${k === 1 ? c.frase[0] : c.frase[1]}` + de;
    }
    if(t.startsWith("marca:")){
      const c = P().marcas.find(x => x.clave === t.slice(6)), k = lista.filter(f => R(f).marcas.includes(c.clave)).length;
      const madre = c.de && P().categorias.find(x => x.clave === c.de);
      // «8 mujeres cuidan de forma indirecta: lo hacen cocinando»
      return s + (madre ? v(k, madre.frase[0], madre.frase[1]) + ": " + c.frase[k === 1 ? 0 : 1] : v(k, c.frase[0], c.frase[1])) + de;
    }
    if(t){
      const c = P().categorias.find(x => x.clave === t), k = n(t);
      return s + v(k, c.frase[0], c.frase[1]) + de;
    }
    const partes = P().categorias.map(c => [n(c.clave), c.nombre]).filter(x => x[0]).sort((a, b) => b[0] - a[0])
      .map(x => `${x[0]} ${x[1][0].toLowerCase() + x[1].slice(1)}`);
    if(n(REVISAR)) partes.push(`${n(REVISAR)} por revisar`);
    if(n(PEND)) partes.push(`${n(PEND)} por clasificar con IA`);
    const cola = P().ia ? (con === 1 ? "respondió" : "respondieron") : "con dibujo";
    return s + (con ? `${sujeto(con)} ${cola}: ${partes.join(", ")}.` : P().ia ? "nadie respondió esta pregunta." : "no hay familias con dibujo.");
  }

  /* ---------------------------------- pintar ---------------------------------- */

  // [clave, etiqueta, clase, n, grupo] de cada barra
  function contar(base){
    const p = P();
    // Las subfilas van en el mismo grupo que su categoría
    const accionesDe = c => (p.marcas || []).filter(m => m.de === c.clave).map(m => ["marca:" + m.clave, m.nombre, "ca-accion", c.grupo]);
    const sexos = c => c.por_sexo ? SEXOS.map(([x, l]) => [`sexo:${c.clave}:${x}`, l, "ca-accion", c.grupo]) : [];
    return [...p.categorias.flatMap(c => [[c.clave, c.nombre, "cat", c.grupo], ...sexos(c), ...accionesDe(c)]),
            ...(p.marcas || []).filter(m => !m.de).map(m => ["marca:" + m.clave, "★ " + m.nombre, "ca-marca"]),
            ...(p.ia ? [[PEND, nombreDe(PEND), "neutro"]] : []),
            [REVISAR, "Por revisar", "revisar"], [SIN(), nombreDe(SIN()), "neutro"]]
      .map(([k, l, c, g]) => [k, l, c, base.filter(f => k.startsWith("marca:") ? R(f).marcas.includes(k.slice(6))
                                                     : k.startsWith("sexo:") ? enSexo(f, k) : vale(R(f)).includes(k)).length, g])
      .filter(b => b[3] || b[2] !== "ca-accion");        // las acciones sin casos no ocupan lugar
  }

  /* Todo lo que va en una imagen: la pregunta, los filtros, la frase, las barras y qué
     significa cada categoría. Con `filtros` (y `cual`) se arma sin tocar la pantalla. */
  function resumen(cual, filtros){
    const antes = [clave, fijos];
    if(cual) clave = cual;
    if(filtros) fijos = {borradores:$("#ca-borradores").checked, ...filtros};
    try{
      const p = P(), base = enCampo(true), con = base.filter(f => !R(f).valores.includes(SIN())).length;
      const etiqueta = (k, todas, sin) => { const v = fv(k); return !v ? todas : v === "—" ? sin : v; };
      return {
        numero: preguntas.indexOf(p) + 1, total: preguntas.length, seccion: p.seccion, nombre: p.nombre,
        pregunta: p.pregunta, multiple: p.multiple, ia: p.ia,
        municipio: etiqueta("municipio", "Todos los municipios", "Sin municipio"),
        filtros: [fv("zona") && `Zona: ${etiqueta("zona", "", "sin zona")}`,
                  fv("identidad") && `Participantes: ${etiqueta("identidad", "", "sin dato")}`,
                  fv("tipo") && `Categoría: ${$("#ca-tipo").selectedOptions[0]?.textContent || fv("tipo")}`,
                  fv("borradores") ? "Incluye borradores" : "Sin borradores"].filter(Boolean),
        entrevistas: base.length, con, frase: frase(base, con), barras: contar(base),
        definiciones: [...p.categorias, ...(p.marcas || []).filter(m => !m.de)].map(c => [c.nombre, c.definicion]),
      };
    }finally{ [clave, fijos] = antes; }
  }
  const municipios = () => [...new Set(filas.filter(f => $("#ca-borradores").checked || f.estado !== "borrador")
    .map(f => f.municipio || "—"))].sort((a, b) => (a === "—") - (b === "—") || a.localeCompare(b, "es"));

  function pintar(){
    const base = enCampo(true), lista = enCampo(false), t = $("#ca-tipo").value;
    const con = base.filter(f => !R(f).valores.includes(SIN())).length;
    $("#ca-frase").textContent = frase(base, con);

    // Aviso llamativo de lo que hay que revisar a mano
    const u = base.filter(f => urge(R(f)));
    const caja = $("#ca-alerta");
    caja.classList.toggle("oculto", !u.length);
    $("#ca-alerta-n").textContent = u.length;
    $("#ca-alerta-texto").textContent = u.length === 1 ? "entrevista por revisar a mano" : "entrevistas por revisar a mano";
    $("#ca-alerta-btn").textContent = $("#ca-revision").value === "revisar" ? "Ver todas" : "Revisar ahora";

    // Barras
    const p = P(), barras = contar(base);
    const mayor = Math.max(1, ...barras.map(b => b[3]));
    let grupo = "";
    $("#ca-barras").innerHTML = barras.map(([k, l, c, n, g]) => `${p.categorias.some(x => x.grupo) && (g || "Estado") !== grupo
        ? `<h4 class="ca-grupo">${esc(grupo = g || "Estado")}</h4>` : ""}
      <button type="button" class="ca-barra ${c}" data-tipo="${k}" aria-pressed="${t === k}">
        <span class="ca-nom">${esc(l)}</span>
        <span class="ca-pista"><i style="width:${n / mayor * 100}%"></i></span>
        <span class="ca-num"><b>${n}</b>${k === SIN() || !con ? "" : ` <small>${Math.round(n / con * 100)} %</small>`}</span>
      </button>`).join("");
    $$("#ca-barras [data-tipo]").forEach(b => b.onclick = () => {
      $("#ca-tipo").value = $("#ca-tipo").value === b.dataset.tipo ? "" : b.dataset.tipo;
      // La barra cuenta sin los filtros de revisión y confianza: la lista tiene que mostrar lo mismo
      $("#ca-revision").value = ""; $("#ca-confianza").value = "";
      cuantas = TANDA; pintar();
      $(`#ca-barras [data-tipo="${CSS.escape(b.dataset.tipo)}"]`)?.focus();
    });

    // Fichas: primero lo que hay que revisar
    const orden = [...lista].sort((a, b) => urge(R(b)) - urge(R(a)) || a.codigo.localeCompare(b.codigo));
    $("#ca-cuantas").textContent = `${lista.length} ${lista.length === 1 ? "entrevista" : "entrevistas"}`;
    $("#ca-fichas").innerHTML = orden.slice(0, cuantas).map(ficha).join("") ||
      `<p class="cl-ayuda">No hay entrevistas con esos filtros.</p>`;
    $("#ca-mas").classList.toggle("oculto", orden.length <= cuantas);
    $$("#ca-fichas [data-ver]").forEach(b => b.onclick = () => verDetalle(b.dataset.ver).catch(e => aviso(e.message)));
    $$("#ca-fichas [data-cambiar]").forEach(b => b.onclick = () => abrirCambio(b.dataset.cambiar));
    $$("#ca-fichas [data-confirmar]").forEach(b => b.onclick = () => {
      const r = R(filas.find(f => f.id === b.dataset.confirmar));
      b.disabled = true;
      guardar(b.dataset.confirmar, {valores:r.valores, marcas:r.marcas, motivo:r.motivo || ""}, "Clasificación confirmada")
        .then(ok => { if(!ok) b.disabled = false; });
    });
    pintarGlobo();
    pintarIA();
  }

  function ficha(f){
    const p = P(), r = R(f), al = urge(r);
    const texto = r.desactualizada ? `${p.ia ? "La respuesta" : "El dibujo"} cambió después de que el equipo clasificó esta entrevista. Hay que confirmarla o cambiarla.`
      : r.alerta;
    const nodibujo = r.valores.includes(SIN());
    const d = p.ia ? [] : f.detalle[p.muestra];
    const rot = {casa:"En la casa", fuera:"Cercanas", mascotas:"Mascotas"}[p.muestra];
    const dato = p.ia ? (nodibujo ? "" : `<blockquote class="ca-resp">${resaltar(f.respuestas[clave], r.evidencias)}</blockquote>`)
      : `<div class="ca-chips"><small>${rot}:</small> ${d.length ? d.map(x => `<span>${esc(x)}</span>`).join("") : "<small>nadie</small>"}</div>`;
    const marca = k => { const m = (p.marcas || []).find(x => x.clave === k); return m ? `${m.de ? "" : "★ "}${m.nombre}` : k; };
    const propuso = r.propuesta.length ? r.propuesta.map(nombreDe).join(" + ") : "";
    return `<article class="ca-ficha${al ? " urge" : ""}">
      ${al ? `<div class="ca-urge"><b>⚠ Revisar a mano.</b> ${esc(texto)}</div>` : ""}
      <div class="ca-cab"><b>${esc(f.codigo)}</b>
        <span>${esc([f.municipio || "sin municipio", f.zona, f.identidad].filter(Boolean).join(" · "))}</span>
        ${f.estado === "borrador" ? `<span class="etiqueta et-borrador">borrador</span>` : ""}</div>
      ${dato}
      <div class="ca-pie">
        <div class="ca-tipo">${vale(r).map(v => `<strong>${esc(nombreEn(v, f))}</strong>`).join(" + ")}
          ${r.marcas.map(m => `<em>${esc(marca(m))}</em>`).join("")}
          <small>${r.equipo
            ? `${r.cambiada ? "Cambiada" : "Confirmada"} por ${esc(r.revisada_por)}${r.motivo ? `: ${esc(r.motivo)}` : ""}${r.cambiada && propuso ? ` · antes: ${esc(propuso)}` : ""}`
            : r.pendiente ? "La IA todavía no la ha clasificado" : al && !r.valores.length ? "Sin clasificar"
            : p.ia ? (nodibujo ? "" : `IA, confianza ${esc(r.confianza)}: ${esc(r.razon)}`) : `Propuesta: ${esc(r.razon)}`}</small></div>
        <button class="btn chico" data-ver="${esc(f.id)}">Ver entrevista</button>
        ${nodibujo ? "" : `${(!r.equipo || r.desactualizada) && r.valores.length ? `<button class="btn chico" data-confirmar="${esc(f.id)}">✓ Confirmar</button>` : ""}
        <button class="btn chico${al ? " pri" : ""}" data-cambiar="${esc(f.id)}">${r.valores.length ? "Cambiar" : "Clasificar"}</button>`}
      </div></article>`;
  }

  // Marca en la respuesta las frases en que se apoyó la IA
  function resaltar(texto, citas){
    const tramos = [], bajo = texto.toLowerCase();
    for(const c of citas || []){
      const t = c.toLowerCase().replace(/^[«»"'. ]+|[«»"'. ]+$/g, ""), i = t ? bajo.indexOf(t) : -1;
      if(i >= 0 && !tramos.some(([a, b]) => i < b && i + t.length > a)) tramos.push([i, i + t.length]);
    }
    if(bajo.length !== texto.length) return esc(texto);
    let s = "", k = 0;
    for(const [a, b] of tramos.sort((x, y) => x[0] - y[0])){ s += esc(texto.slice(k, a)) + `<mark>${esc(texto.slice(a, b))}</mark>`; k = b; }
    return s + esc(texto.slice(k));
  }

  // Número naranja en la pestaña: lo que falta por revisar en todas las preguntas
  function pintarGlobo(){
    const n = filas.filter(f => f.estado !== "borrador")
      .reduce((a, f) => a + Object.values(f.resultados).filter(urge).length, 0);
    const g = $("#ca-globo");
    g.textContent = n; g.classList.toggle("oculto", !n);
    g.title = `${n} por revisar a mano entre todas las preguntas`;
  }

  /* ------------------------------ clasificar con IA ------------------------------ */

  const visibles = () => filas.filter(f => $("#ca-borradores").checked || f.estado !== "borrador");

  function pintarIA(){
    const caja = $("#ca-ia"), faltan = visibles().filter(f => porIA(f).length);
    caja.classList.toggle("oculto", !lote && (!P().ia || !faltan.length));
    if(lote){
      $("#ca-ia-texto").textContent = `Clasificando con IA: ${lote.hechas} de ${lote.total} entrevistas${lote.fallas ? ` · ${lote.fallas} con error` : ""}. Deje esta página abierta.`;
      $("#ca-ia-btn").textContent = lote.parar ? "Deteniendo…" : "Detener";
      $("#ca-ia-btn").disabled = lote.parar;
      return;
    }
    $("#ca-ia-btn").disabled = !ia.disponible;
    $("#ca-ia-btn").textContent = "Clasificar con IA";
    $("#ca-ia-texto").textContent = !ia.disponible ? "Falta configurar la clave de OpenAI en el servidor; se puede clasificar a mano."
      : `${faltan.length} ${faltan.length === 1 ? "entrevista tiene" : "entrevistas tienen"} respuestas por clasificar en las preguntas de texto.`;
  }

  async function pedirIA(f, cuerpo){
    const desde = Date.now();
    const r = await api(`/caracterizacion-ia/${encodeURIComponent(f.id)}`, {method:"POST", body:JSON.stringify(cuerpo || {})});
    // Lo que el equipo guardó mientras respondía la IA es más nuevo que esta respuesta
    for(const [k, v] of Object.entries(r.resultados)) if(!((f.tocada || {})[k] > desde)) f.resultados[k] = v;
    return r.errores;
  }

  async function clasificarTodo(){
    if(lote){ lote.parar = true; pintarIA(); return; }
    const cola = visibles().filter(f => porIA(f).length);
    if(!cola.length) return;
    lote = {total:cola.length, hechas:0, fallas:0, parar:false};
    let ultimo = "", seguidas = 0;
    pintarIA();
    const obrero = async () => {
      while(cola.length && !lote.parar){
        const f = cola.shift();
        try{
          const errores = await pedirIA(f);
          if(errores.length){ lote.fallas++; seguidas++; ultimo = errores[0]; } else seguidas = 0;
        }catch(e){ lote.fallas++; seguidas++; ultimo = e.message; }
        lote.hechas++;
        if(seguidas >= 4) lote.parar = true;       // clave, saldo o red: no insistir
        if(!$("#ca-dlg").open) pintar(); else pintarIA();
      }
    };
    await Promise.all([obrero(), obrero(), obrero()]);
    const {hechas, fallas} = lote;
    lote = null; pintar();
    aviso(fallas ? `Terminó con ${fallas} errores: ${ultimo}` : `${hechas} entrevistas clasificadas`);
  }

  async function otraVezIA(){
    const f = filas.find(x => x.id === editando), b = $("#ca-dlg-ia");
    b.disabled = true; b.textContent = "Clasificando…";
    try{
      const errores = await pedirIA(f, {preguntas:[clave], forzar:true});
      if(errores.length) throw new Error(errores[0]);
      $("#ca-dlg").close(); aviso("La IA la clasificó de nuevo"); pintar();
    }catch(e){ $("#ca-dlg-error").textContent = e.message; $("#ca-dlg-error").classList.remove("oculto"); }
    b.disabled = false; b.textContent = "Pedir otra vez a la IA";
  }

  /* ---------------------------------- cambiar ---------------------------------- */

  function abrirCambio(id){
    const f = filas.find(x => x.id === id), p = P(), r = R(f);
    editando = id;
    $("#ca-dlg-titulo").textContent = `${p.nombre} · ${f.codigo}`;
    $("#ca-dlg-resp").classList.toggle("oculto", !p.ia);
    $("#ca-dlg-resp").textContent = p.ia ? f.respuestas[clave] : "";
    $("#ca-dlg-ia").classList.toggle("oculto", !p.ia || !ia.disponible);
    $("#ca-dlg-texto").textContent = [r.propuesta.length
      ? `Propuesta ${p.ia ? "de la IA" : "automática"}: ${r.propuesta.map(nombreDe).join(" + ")}.` : "", r.alerta || r.razon].join(" ");
    const tipo = p.multiple ? "checkbox" : "radio";
    let grupo = "";
    const marcaHtml = m => `
      <label class="ca-op ${m.de ? "ca-accion" : "ca-marca"}"><input type="checkbox" name="ca-marca" value="${m.clave}" data-de="${m.de || ""}" ${r.marcas.includes(m.clave) ? "checked" : ""}>
        <span><b>${m.de ? "" : "★ "}${esc(m.nombre)}</b>${m.de ? "" : `<small>${esc(m.definicion)} Se marca además ${p.ia ? "de una categoría" : "del tipo de familia"}${p.ia ? "" : " (por ejemplo, Nuclear + Reconstituida)"}.</small>`}</span></label>`;
    $("#ca-dlg-opciones").innerHTML = p.categorias.map(c => `${c.grupo && c.grupo !== grupo ? `<h4 class="ca-grupo">${esc(grupo = c.grupo)}</h4>` : ""}
      <label class="ca-op"><input type="${tipo}" name="ca-op" value="${c.clave}" ${r.valores.includes(c.clave) ? "checked" : ""}>
        <span><b>${esc(c.nombre)}</b><small>${esc(c.definicion)}${c.por_sexo
          ? ` En el panel se cuenta como ${esc(SEXOS.find(x => x[0] === sexoDe(f))[1].toLowerCase())}, según quien respondió.` : ""}</small></span></label>` +
      (p.marcas || []).filter(m => m.de === c.clave).map(marcaHtml).join("")).join("") +
      (p.marcas || []).filter(m => !m.de).map(marcaHtml).join("");
    // Una acción marca su categoría; quitar la categoría quita sus acciones
    const op = k => $(`#ca-dlg-opciones [name=ca-op][value="${k}"]`);
    $$("#ca-dlg-opciones [data-de]").forEach(el => { if(el.dataset.de) el.onchange = () => {
      const c = op(el.dataset.de);
      if(el.checked && !c.checked){ c.checked = true; c.onchange?.(); }
    }; });
    // «Sin personas cercanas» o «Sin mascota» no se combinan con otras
    if(p.multiple) $$("#ca-dlg-opciones [name=ca-op]").forEach(el => el.onchange = () => {
      if(!el.checked){ $$(`#ca-dlg-opciones [data-de="${el.value}"]`).forEach(m => m.checked = false); return; }
      const sola = k => !!p.categorias.find(c => c.clave === k).sola;
      $$("#ca-dlg-opciones [name=ca-op]").forEach(o => { if(o !== el && (sola(el.value) || sola(o.value))){
        o.checked = false; $$(`#ca-dlg-opciones [data-de="${o.value}"]`).forEach(m => m.checked = false); } });
    });
    $("#ca-dlg-motivo").value = r.motivo || "";
    $("#ca-dlg-error").classList.add("oculto");
    $("#ca-dlg-volver").classList.toggle("oculto", !r.equipo);
    $("#ca-dlg").showModal();
  }

  async function guardarCambio(){
    const de = n => $$(`#ca-dlg-opciones [name=${n}]:checked`).map(x => x.value);
    const valores = de("ca-op");
    if(!valores.length){
      const m = $$(`#ca-dlg-opciones [name=ca-marca]:checked`).find(x => !x.dataset.de);
      $("#ca-dlg-error").textContent = m
        ? `«${m.closest("label").querySelector("b").textContent.replace("★ ", "")}» va junto a ${P().ia ? "una categoría" : "un tipo de familia"}: elija también ${P().ia ? "la categoría" : "el tipo (por ejemplo, Nuclear + Reconstituida)"}.`
        : `Elija ${P().ia ? "una categoría" : "un tipo de familia"}.`;
      $("#ca-dlg-error").classList.remove("oculto"); $("#ca-dlg-error").scrollIntoView({block:"nearest"}); return;
    }
    const b = $("#ca-dlg-si"); b.disabled = true; b.textContent = "Guardando…";
    const ok = await guardar(editando, {valores, marcas:de("ca-marca"), motivo:$("#ca-dlg-motivo").value}, "Clasificación guardada");
    b.disabled = false; b.textContent = "Guardar";
    if(ok) $("#ca-dlg").close();
  }

  let enVuelo = Promise.resolve();      // abrir() espera a que terminen los guardados
  function guardar(id, cuerpo, mensaje){
    const hecho = guardarYa(id, cuerpo, mensaje);
    enVuelo = enVuelo.then(() => hecho);
    return hecho;
  }
  async function guardarYa(id, cuerpo, mensaje){
    const k = clave;
    try{
      const r = await api(`/caracterizacion/${k}/${encodeURIComponent(id)}`, {method:"POST", body:JSON.stringify(cuerpo)});
      // Se comprueba que quedó lo que se pidió, no solo que el servidor respondió
      if(cuerpo.valores ? !r.equipo || [...r.valores].sort().join() !== [...cuerpo.valores].sort().join() : r.equipo)
        throw new Error("El servidor no confirmó el cambio. Intente de nuevo.");
      const f = filas.find(x => x.id === id);
      if(f){ f.resultados[k] = r; (f.tocada ||= {})[k] = Date.now(); }
      aviso(mensaje); pintar();
      return true;
    }catch(e){
      if($("#ca-dlg").open){ $("#ca-dlg-error").textContent = e.message; $("#ca-dlg-error").classList.remove("oculto"); }
      else aviso(`No se guardó: ${e.message}`);
      return false;
    }
  }

  // Una entrevista eliminada desde el detalle sale de la lista sin recargar
  function quitar(id){
    const i = filas.findIndex(f => f.id === id);
    if(i < 0) return;
    filas.splice(i, 1);
    if($("#ca-dlg").open && editando === id) $("#ca-dlg").close();
    if(preguntas.length) pintar();
  }

  /* ---------------------------------- abrir ---------------------------------- */

  function conectar(){
    $("#ca-pregunta").onchange = e => { clave = e.target.value; $("#ca-tipo").value = ""; cuantas = TANDA; llenarTipos(); pintar();
      try{ localStorage.setItem("uc_caracterizacion", clave); }catch(x){} };
    ["municipio","zona","identidad","tipo","revision","confianza","borradores"].forEach(k =>
      $("#ca-" + k).onchange = () => { cuantas = TANDA; pintar(); });
    $("#ca-limpiar").onclick = () => {
      ["municipio","zona","identidad","tipo","revision","confianza"].forEach(k => $("#ca-" + k).value = "");
      cuantas = TANDA; pintar();
    };
    $("#ca-alerta-btn").onclick = () => {
      const s = $("#ca-revision"); s.value = s.value === "revisar" ? "" : "revisar";
      $("#ca-tipo").value = ""; cuantas = TANDA; pintar();
      if(s.value) $("#ca-fichas").scrollIntoView({behavior:"smooth", block:"start"});
    };
    $("#ca-copiar").onclick = async () => {
      try{ await navigator.clipboard.writeText($("#ca-frase").textContent); aviso("Frase copiada"); }
      catch(e){ aviso("No se pudo copiar"); }
    };
    $("#ca-mas").onclick = () => { cuantas += TANDA; pintar(); };
    $("#ca-csv").onclick = () => descargar("ca-csv");
    $("#ca-ia-btn").onclick = clasificarTodo;
    $("#ca-dlg-ia").onclick = otraVezIA;
    $("#ca-dlg-no").onclick = () => $("#ca-dlg").close();
    $("#ca-dlg-si").onclick = guardarCambio;
    $("#ca-dlg-volver").onclick = async () => {
      if(!confirm("Se borra lo que decidió el equipo en esta pregunta y vuelve a valer la propuesta automática. ¿Seguir?")) return;
      if(await guardar(editando, {valores:null}, "Se quitó la decisión del equipo")) $("#ca-dlg").close();
    };
  }

  async function abrir(){
    if(!conectada){ conectar(); conectada = true; }
    try{
      await enVuelo;
      const r = await api("/caracterizacion");
      if(lote) return;                  // no reemplazar las filas a mitad de una clasificación
      preguntas = r.preguntas; filas = r.entrevistas; ia = r.ia;
      try{ clave = localStorage.getItem("uc_caracterizacion") || clave; }catch(e){}
      if(!preguntas.some(p => p.clave === clave)) clave = preguntas[0].clave;
      const secciones = [...new Set(preguntas.map(p => p.seccion))];
      $("#ca-pregunta").innerHTML = secciones.map(x => `<optgroup label="${esc(x)}">${preguntas.map((p, i) =>
        p.seccion === x ? `<option value="${p.clave}">${i + 1}. ${esc(p.nombre)}</option>` : "").join("")}</optgroup>`).join("");
      $("#ca-pregunta").value = clave;
      llenarFiltros(); llenarTipos(); pintar();
    }catch(e){ aviso(e.message); }
  }

  return { abrir, quitar, resumen, municipios, preguntas: () => preguntas, actual: () => clave };
})();
