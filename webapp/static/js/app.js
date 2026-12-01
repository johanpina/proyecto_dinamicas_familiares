/* ============================================================================
   Familia, diversidad y territorio: dinámicas familiares en el Eje Cafetero
   Universidad de Caldas — Colectivo Estudios de Familia · GESEXREC · GITIR

   App de la entrevista. Es abierta: cualquiera puede responderla con el enlace,
   sin cuenta ni contraseña. El inicio de sesión vive en /panel y sirve solo para
   que el equipo vea, revise y exporte los resultados.

   Funciona sin señal: todo se guarda primero en el teléfono y se envía al
   servidor apenas hay conexión.
   ========================================================================== */

/* ---------------------------- La guía de entrevista ---------------------------- */

const BLOQUES = [
  { clave:"p1", gorro:"Su familia", titulo:"Cambios en su familia",
    campos:[
      {k:"r1a", q:"¿Cuáles han sido las situaciones más importantes que ha vivido su familia y cómo esos cambios transformaron la manera de vivir juntos?"},
      {k:"r1b", q:"Si en los últimos 5 años llegaron o salieron personas, ¿qué ha pasado en su familia?"}
    ]},

  { clave:"p2", gorro:"Una situación que los cambió",
    titulo:"Una situación vivida por un integrante que transformó la vida de todos",
    intro:"Comparta una situación vivida por un integrante de la familia que haya transformado la vida de todos ustedes.",
    campos:[
      {k:"r2a", q:"¿Qué ocurrió?"},
      {k:"r2b", q:"¿Cómo reaccionó la familia?"},
      {k:"r2c", q:"¿Quiénes asumieron nuevas responsabilidades?"},
      {k:"r2d", q:"¿Qué aprendizajes dejó esa experiencia?"}
    ]},

  { clave:"p3", gorro:"El cuidado", titulo:"En su familia…",
    campos:[
      {k:"r3a", q:"¿A quién cuido?"},
      {k:"r3b", q:"¿Cómo cuido?"},
      {k:"r3c", q:"¿Quién me cuida?"},
      {k:"r3d", q:"¿Cómo me cuido?"}
    ]},

  { clave:"p4", gorro:"El cuidado", titulo:"¿Quién cuida a…?",
    intro:"Escriba quién se encarga en cada caso. Si en la familia no hay alguien de ese grupo, puede dejarlo vacío.",
    campos:[
      {k:"r4a", q:"Los niños y las niñas", corto:true},
      {k:"r4b", q:"Los jóvenes", corto:true},
      {k:"r4c", q:"Los adultos mayores", corto:true},
      {k:"r4d", q:"Los integrantes con discapacidad", corto:true},
      {k:"r4e", q:"Las personas enfermas", corto:true}
    ]},

  { clave:"p5", gorro:"El cuidado", titulo:"Acuerdos y apoyos para cuidar",
    campos:[
      {k:"r5a", q:"¿Cómo acuerdan quién cuida?"},
      {k:"r5b", q:"¿Quién suele asumir mayores responsabilidades en las tareas de cuidado?"},
      {k:"r5c", q:"¿Reciben apoyo de familiares, instituciones o comunidad para el cuidado de algún integrante de la familia?"}
    ]},

  { clave:"p6", gorro:"Las decisiones", titulo:"¿Cómo toman las decisiones en su familia?",
    intro:"Cuéntenos quién decide y cómo se ponen de acuerdo en cada caso.",
    campos:[
      {k:"r6a", q:"Las vacaciones", corto:true},
      {k:"r6b", q:"La compra del mercado", corto:true},
      {k:"r6c", q:"Los permisos", corto:true},
      {k:"r6d", q:"La distribución del dinero", corto:true},
      {k:"r6e", q:"Las tareas domésticas", corto:true},
      {k:"r6f", q:"Las inversiones: electrodomésticos, vivienda, medios de transporte, entre otros", corto:true}
    ]},

  { clave:"p7", gorro:"Apoyos y territorio", titulo:"Quiénes y qué espacios los han apoyado",
    campos:[
      {k:"r7a", q:"Además de las personas que viven en este hogar, ¿quiénes o qué espacios han sido fundamentales para que su familia salga adelante?"},
      {k:"r7b", q:"¿De qué manera el lugar donde viven ha influido en la forma como organizan su vida familiar?"}
    ]},

  { clave:"p8", gorro:"El futuro", titulo:"Su familia dentro de 5 años",
    campos:[
      {k:"r8a", q:"Pensando en el futuro, ¿cómo imagina a su familia en 5 años?"},
      {k:"r8b", q:"¿Cuáles cree que serán sus principales desafíos?"}
    ]},

  { clave:"p9", gorro:"Para terminar", titulo:"Algo más que quiera contar",
    campos:[
      {k:"r9", q:"¿Hay algo importante sobre su familia o sobre su experiencia que no le haya preguntado y que considere importante compartir?"}
    ]}
];

const DEPARTAMENTOS = ["Caldas","Risaralda","Quindío","Antioquia","Tolima","Valle del Cauca"];

/* Los 27 municipios de Caldas. Se eligen de una lista para que el municipio
   quede siempre escrito igual y las estadísticas no se partan en tres. */
const MUNICIPIOS_CALDAS = [
  "Aguadas","Anserma","Aranzazu","Belalcázar","Chinchiná","Filadelfia","La Dorada",
  "La Merced","Manizales","Manzanares","Marmato","Marquetalia","Marulanda","Neira",
  "Norcasia","Pácora","Palestina","Pensilvania","Riosucio","Risaralda","Salamina",
  "Samaná","San José","Supía","Victoria","Villamaría","Viterbo"
];
const OTRO_MUNICIPIO = "__otro__";

/* Paso 0 = ficha de datos, 1 = dibujo, 2..N = bloques, último = cierre */
const TOTAL = 2 + BLOQUES.length + 1;

/* --------------------------------- Utilidades --------------------------------- */

const $  = (s,r=document) => r.querySelector(s);
const $$ = (s,r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = p => p + Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));

function aviso(m){
  const t = $("#aviso"); t.textContent = m; t.classList.add("on");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2400);
}
function ajustar(t){
  if(!t || !t.value){ t.style.height = ""; return; }
  t.style.height = "auto";
  const h = t.scrollHeight;
  t.style.height = (h && t.offsetParent) ? (h+2)+"px" : "";
}

/* ------------------------------- Almacenamiento ------------------------------- */

const LS_ENTREVISTAS = "uc_entrevistas", LS_ACTUAL = "uc_actual", LS_PENDIENTES = "uc_pendientes";
const LS_CONFIRMADAS = "uc_confirmadas";
const LS_CODIGO = "uc_codigo_acceso";

const leerJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e){ return d; } };
const guardarJSON = (k, v) => localStorage.setItem(k, JSON.stringify(v));

/* Código de acceso: llega en el enlace (…/?c=elcodigo) y queda guardado en el
   teléfono para que la app siga sirviendo sin señal y sin volver a pedirlo. */
let codigoAcceso = (new URLSearchParams(location.search).get("c") || "").trim()
                   || localStorage.getItem(LS_CODIGO) || "";

/* ---------------------------------- Servidor ---------------------------------- */

const ESPERA_MS = 40000;     // con mala señal una petición puede quedarse colgada

async function api(ruta, opciones = {}){
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), ESPERA_MS);
  try {
    const r = await fetch("/api" + ruta, {
      ...opciones,
      signal: corte.signal,
      headers: {
        "Content-Type": "application/json",
        ...(codigoAcceso ? {"X-Codigo-Acceso": codigoAcceso} : {}),
        ...(opciones.headers || {})
      }
    });
    if(!r.ok){
      let msg = "No se pudo conectar";
      try { const d = (await r.json()).detail; if(typeof d === "string") msg = d; } catch(e){}
      const err = new Error(msg);
      err.estado = r.status;
      throw err;
    }
    return r.status === 204 ? null : await r.json();
  } finally { clearTimeout(reloj); }
}

/* ------------------------------ Estado en memoria ------------------------------ */

/* Código legible de la entrevista: fecha, hora y cuatro caracteres al azar. Sin
   el sufijo, dos personas que empiezan en el mismo minuto (un taller) quedaban
   con el mismo código. Se evitan letras que se confunden (0/O, 1/I/L). */
function codigoNuevo(d){
  const pad = n => String(n).padStart(2,"0"), letras = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const azar = [...crypto.getRandomValues(new Uint8Array(4))].map(n => letras[n % letras.length]).join("");
  return `ENT-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}-${azar}`;
}

function nueva(){
  const respuestas = {};
  BLOQUES.forEach(b => b.campos.forEach(c => respuestas[c.k] = ""));
  const d = new Date(), pad = n => String(n).padStart(2,"0");
  return {
    id: uid("e"),
    codigo: codigoNuevo(d),
    creada: d.toISOString(),
    actualizada: d.toISOString(),
    paso: 0,
    terminada: false,
    consentimiento: { acepta:false, aceptado_en:null },
    datos: { departamento:"Caldas", municipio:"", lugar:"", zona:"",
             fecha:d.toISOString().slice(0,10), identidad:"", edad:"" },
    dibujo: { personas:[] },
    respuestas
  };
}

function reparar(e){
  const base = nueva();
  e.consentimiento = Object.assign(base.consentimiento, e.consentimiento || {});
  e.datos = Object.assign(base.datos, e.datos || {});
  e.dibujo = Object.assign({personas:[]}, e.dibujo || {});
  e.dibujo.personas = (e.dibujo.personas || []).map(p => ({
    id: p.id || uid("m"), tipo: p.tipo || p.figura || "mujer",
    nombre: p.nombre || "", parentesco: p.parentesco || "",
    // Las mascotas de versiones anteriores eran "perro" o "gato": esa era su especie
    especie: p.especie || ({perro:"Perro", gato:"Gato"}[p.tipo || p.figura] || ""),
    x: p.x ?? Dibujo.CX, y: p.y ?? Dibujo.CY,
    zona: p.zona || (p.ubicacion === "fuera" || p.ubicacion === "cerca" ? "fuera" : "casa")
  }));
  // si la guía cambió, conserva lo que exista y agrega las claves nuevas vacías
  e.respuestas = Object.assign(base.respuestas, e.respuestas || {});
  e.codigo = e.codigo || base.codigo;
  e.paso = e.paso || 0;
  return e;
}

let S = nueva();
let sel = null;        // muñeco seleccionado
let arrastre = null;

/* --------------------------- Guardar y sincronizar --------------------------- */

function paquete(e){
  e = e || S;
  const respuestas = [];
  BLOQUES.forEach(b => b.campos.forEach(c => respuestas.push({
    bloque: b.clave, bloque_titulo: b.titulo, campo: c.k,
    pregunta: c.q, respuesta: e.respuestas[c.k] || ""
  })));
  const personas = e.dibujo.personas.map(p => {
    const mascota = Dibujo.esMascota(p.tipo);
    return {
      id: p.id, nombre: p.nombre, parentesco: p.parentesco, figura: p.tipo,
      tipo_integrante: mascota ? "mascota" : "persona",
      especie: mascota ? (p.especie || "") : "",
      ubicacion: p.zona,
      ubicacion_texto: p.zona === "casa"
        ? (mascota ? "Mascota que vive en la casa" : "Vive en la misma casa")
        : (mascota ? "Mascota que no vive en la casa" : "Persona cercana importante que no vive ahí"),
      x: p.x, y: p.y
    };
  });
  const soloPersonas = personas.filter(p => p.tipo_integrante === "persona");
  const soloMascotas = personas.filter(p => p.tipo_integrante === "mascota");
  return {
    formato: "uc.familia.entrevista/4",
    proyecto: "Familia, diversidad y territorio: dinámicas familiares en el Eje Cafetero",
    id: e.id, codigo: e.codigo, creada: e.creada, actualizada: e.actualizada, version: e.version || 0,
    terminada: !!e.terminada,
    consentimiento: e.consentimiento,
    datos: e.datos,
    dibujo: {
      personas,
      resumen: {
        total: personas.length,
        personas: soloPersonas.length,
        mascotas: soloMascotas.length,
        en_la_casa: soloPersonas.filter(p => p.ubicacion === "casa").length,
        cercanas: soloPersonas.filter(p => p.ubicacion === "fuera").length,
        mascotas_en_la_casa: soloMascotas.filter(p => p.ubicacion === "casa").length
      }
    },
    respuestas
  };
}

let tGuardar = null;

/* Deja la entrevista en el teléfono y en la cola de envío. `version` sube en cada
   guardado: con ella el servidor descarta un envío viejo que llegue tarde. */
function guardarEnTelefono(){
  clearTimeout(tGuardar);
  const t = leerJSON(LS_ENTREVISTAS, {});
  S.actualizada = new Date().toISOString();
  S.version = Math.max(S.version || 0, t[S.id]?.version || 0) + 1;
  t[S.id] = S;
  guardarJSON(LS_ENTREVISTAS, t);
  localStorage.setItem(LS_ACTUAL, S.id);
  encolar(S.id);
}

function guardar(ya){
  clearTimeout(tGuardar);
  const hacer = () => { guardarEnTelefono(); sincronizar(); };
  ya ? hacer() : (tGuardar = setTimeout(hacer, 600));
}

function adoptarCodigo(id, codigo){
  const todas = leerJSON(LS_ENTREVISTAS, {});
  if(todas[id]){ todas[id].codigo = codigo; guardarJSON(LS_ENTREVISTAS, todas); }
  if(S.id === id){
    S.codigo = codigo;
    const f = document.getElementById("cod-final"); if(f) f.textContent = codigo;
  }
}

function encolar(id){
  const p = new Set(leerJSON(LS_PENDIENTES, []));
  p.add(id);
  guardarJSON(LS_PENDIENTES, [...p]);
  pintarSincro();
}

function desencolar(id){
  guardarJSON(LS_PENDIENTES, leerJSON(LS_PENDIENTES, []).filter(x => x !== id));
}

/* ---- Comprobación: lo que quedó en la base contra lo que hay en el teléfono ---- */

/* Qué contenido se comprobó de cada entrevista: {id: {guardada, enviada, hora}}.
   Se guarda una huella del contenido; si algo cambia, la huella deja de coincidir. */
const confirmadas = () => leerJSON(LS_CONFIRMADAS, {});

function huella(e){
  const p = paquete(e);
  const texto = JSON.stringify([p.datos, p.dibujo.personas, p.respuestas.map(r => [r.campo, r.respuesta])]);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for(let i = 0; i < texto.length; i++){
    const c = texto.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
  }
  return (a >>> 0).toString(36) + "-" + (b >>> 0).toString(36) + "-" + texto.length;
}

/* Compara campo por campo. Devuelve la lista de lo que no quedó igual. */
function diferencias(enviado, guardado){
  if(!guardado) return ["la entrevista completa"];
  const faltan = [];
  const tx = v => String(v ?? "");
  const resp = Object.fromEntries((guardado.respuestas || []).map(r => [r.campo, tx(r.respuesta)]));
  enviado.respuestas.forEach(r => { if(resp[r.campo] !== tx(r.respuesta)) faltan.push(`«${r.pregunta}»`); });
  const ficha = guardado.datos || {};
  Object.entries(enviado.datos).forEach(([k, v]) => {
    // El servidor corrige la escritura del municipio: basta con que no se haya perdido
    const igual = k === "municipio" ? !!tx(v).trim() === !!tx(ficha[k]).trim() : tx(ficha[k]) === tx(v);
    if(!igual) faltan.push(`datos de la entrevista (${k})`);
  });
  const figura = q => JSON.stringify([q.id, q.nombre, q.parentesco, q.figura, q.especie, q.ubicacion, q.x, q.y]);
  const dibujo = l => (l || []).map(figura).join("|");
  if(dibujo(enviado.dibujo.personas) !== dibujo(guardado.dibujo?.personas)) faltan.push("el dibujo de la familia");
  if(enviado.consentimiento.acepta !== !!guardado.consentimiento?.acepta) faltan.push("el consentimiento");
  return faltan;
}

/* Los envíos van de a uno: así nunca se cruzan dos versiones de una entrevista */
let turno = Promise.resolve();
function enTurno(fn){
  const r = turno.then(fn);
  turno = r.catch(() => {});
  return r;
}

/* Sube una entrevista. Sale de la cola solo cuando el servidor confirma: si se va
   la señal o se cierra la página a mitad del envío, sigue pendiente.
   Con `verificar` (y siempre que ya se tocó Enviar) el servidor devuelve lo que
   quedó en la base y se compara con lo que se envió. */
function subir(id, verificar){
  return enTurno(async () => {
    const e = leerJSON(LS_ENTREVISTAS, {})[id];
    if(!e){ desencolar(id); return {faltan:[]}; }
    const env = paquete(e), revisa = verificar || !!e.terminada;
    let r;
    try {
      r = await api(`/entrevistas/${id}${revisa ? "?verificar=1" : ""}`, {method:"PUT", body: JSON.stringify(env)});
    } catch(err){
      if(err.estado === 409) desencolar(id);   // ya la revisó el equipo; reintentar no sirve
      throw err;
    }
    if(r?.codigo && r.codigo !== e.codigo) adoptarCodigo(id, r.codigo);

    let faltan = [], enviada = false;
    if(revisa){
      faltan = diferencias(env, r?.guardado);
      enviada = env.terminada && r?.estado === "enviada";
      if(env.terminada && !enviada) faltan.push("la marca de enviada");
      if(faltan.length) return {faltan, enviada:false};       // sigue en la cola
      const c = confirmadas(), h = huella(e);
      c[id] = {guardada:h, enviada: enviada ? h : null, hora: new Date().toISOString()};
      guardarJSON(LS_CONFIRMADAS, c);
    }
    // Si mientras tanto se escribió algo más, hay una versión nueva por enviar
    if(leerJSON(LS_ENTREVISTAS, {})[id]?.version === e.version) desencolar(id);
    if(S.id === id) pintarEstado();
    return {faltan, enviada};
  });
}

let sincroEnCurso = null;
let repetirSincro = false;

function sincronizar(){
  // Si ya hay un envío en curso, se marca para repetirlo al terminar: así no se
  // pierde lo que se escriba mientras se está enviando.
  if(sincroEnCurso){ repetirSincro = true; return sincroEnCurso; }
  if(!navigator.onLine || !leerJSON(LS_PENDIENTES, []).length){ pintarSincro(); return Promise.resolve(); }

  sincroEnCurso = (async () => {
    do {
      repetirSincro = false;
      for(const id of leerJSON(LS_PENDIENTES, [])){
        try { await subir(id); }
        catch(err){
          // Sin señal o servidor saturado: se reintenta más tarde. Si el problema
          // es de una sola entrevista, no frena a las demás.
          if(!err.estado || err.estado === 429) return;
        }
      }
    } while(repetirSincro && navigator.onLine);
  })().finally(() => { sincroEnCurso = null; pintarSincro(); });
  pintarSincro();
  return sincroEnCurso;
}

function pintarSincro(){
  const el = $("#sincro"); if(!el) return;
  const n = leerJSON(LS_PENDIENTES, []).length;
  let clase = "ok", texto = "Guardado en el servidor";
  if(sincroEnCurso){ clase = "espera"; texto = "Guardando…"; }
  else if(!navigator.onLine){ clase = "espera"; texto = n ? `Sin señal · ${n} por guardar` : "Sin señal"; }
  else if(n){ clase = "espera"; texto = `${n} por guardar en el servidor`; }
  el.innerHTML = `<i class="punto ${clase}"></i><span>${texto}</span>`;
}

window.addEventListener("online", sincronizar);
window.addEventListener("offline", pintarSincro);
setInterval(sincronizar, 45000);

/* --------------------------------- Pantallas --------------------------------- */

function mostrar(cual){
  ["codigo","consent","gracias","form"].forEach(p =>
    $("#pantalla-"+p).classList.toggle("oculto", p !== cual));
  document.body.classList.toggle("con-nav", cual === "form");
  window.scrollTo({top:0});
}

/* ------------------------------ Código de acceso ------------------------------ */

async function codigoSirve(codigo){
  const previo = codigoAcceso;
  codigoAcceso = codigo;
  try { await api("/verificar-codigo", {method:"POST", body:"{}"}); return true; }
  catch(e){
    if(e.estado === 403){ codigoAcceso = previo; return false; }
    return true;      // sin señal no se puede comprobar: se deja pasar
  }
}

/* Aviso grande cuando el servidor todavía no tiene base de datos permanente:
   sirve para demostrar la app, pero no para recoger entrevistas de verdad. */
function avisarBaseTemporal(){
  if($("#aviso-temporal")) return;
  const d = document.createElement("div");
  d.id = "aviso-temporal";
  d.style.cssText = "background:#a83232;color:#fff;padding:10px 16px;font-size:14px;" +
    "text-align:center;position:sticky;top:0;z-index:60;line-height:1.4";
  d.innerHTML = "<b>Modo de prueba.</b> Este servidor aún no tiene base de datos " +
    "permanente: lo que se responda aquí <b>se pierde</b>. No lo use en campo todavía.";
  document.body.prepend(d);
}

/* Devuelve true si se puede seguir a la entrevista */
async function revisarAcceso(){
  let cfg;
  try { cfg = await api("/config"); }
  catch(e){ return true; }                 // sin señal: se confía en lo guardado
  if(cfg.almacenamiento_efimero) avisarBaseTemporal();
  if(!cfg.requiere_codigo) return true;
  if(codigoAcceso && await codigoSirve(codigoAcceso)){
    localStorage.setItem(LS_CODIGO, codigoAcceso);
    return true;
  }
  return false;
}

function pedirCodigo(){
  mostrar("codigo");
  const err = $("#codigo-error");
  $("#in-codigo").value = "";
  $("#btn-codigo").onclick = async () => {
    const valor = $("#in-codigo").value.trim();
    err.classList.add("oculto");
    if(!valor){ err.textContent = "Escriba el código."; err.classList.remove("oculto"); return; }
    if(await codigoSirve(valor)){
      localStorage.setItem(LS_CODIGO, valor);
      arrancarEntrevista();
    } else {
      err.textContent = "Ese código no es válido. Verifíquelo con el equipo de investigación.";
      err.classList.remove("oculto");
    }
  };
  $("#in-codigo").addEventListener("keydown", e => { if(e.key === "Enter") $("#btn-codigo").click(); });
}

/* Empieza una entrevista nueva en la pantalla del consentimiento */
function arrancarEntrevista(){
  S = nueva(); sel = null;
  mostrar("consent");
}

function aceptarConsentimiento(){
  S.consentimiento.acepta = true;
  S.consentimiento.aceptado_en = new Date().toISOString();
  guardar(true);
  pintarValores();
  mostrar("form");
  irA(0);
}

async function rechazarConsentimiento(){
  mostrar("gracias");
  try { await api("/rechazos", {method:"POST", body: JSON.stringify({municipio:"", zona:""})}); } catch(e){}
}

/* ------------------------------ Armado de pasos ------------------------------ */

function pintarPasos(){
  let h = "";

  /* Paso 0 — ficha */
  h += `<div class="paso oculto" data-paso="0"><div class="tarjeta">
    <div class="gorro">Paso 1</div>
    <h2 class="titulo">Datos de la entrevista</h2>
    <p class="bajada">Los diligencia la persona que acompaña la entrevista.</p>

    <div class="fila" style="margin-top:18px">
      <div><label class="mini" for="d-dep">Departamento</label>
        <input type="text" id="d-dep" data-d="departamento" list="dl-dep" autocomplete="off">
        <datalist id="dl-dep">${DEPARTAMENTOS.map(d=>`<option value="${d}">`).join("")}</datalist></div>
      <div><label class="mini" for="d-mun">Municipio</label>
        <select id="d-mun">
          <option value="">Elija el municipio…</option>
          ${MUNICIPIOS_CALDAS.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join("")}
          <option value="${OTRO_MUNICIPIO}">Otro municipio…</option>
        </select>
        <input type="text" id="d-mun-otro" class="oculto" style="margin-top:8px"
          placeholder="Escriba el municipio" autocomplete="off"></div>
    </div>

    <div class="campo"><label class="mini" for="d-lugar">Vereda o barrio</label>
      <input type="text" id="d-lugar" data-d="lugar" autocomplete="off"></div>

    <div class="campo"><label class="q">Zona</label>
      <div class="ops">${["Urbana","Rural","Centro poblado"].map(z=>
        `<label><input type="radio" name="zona" value="${z}"> <span>${z}</span></label>`).join("")}</div></div>

    <div class="campo" style="max-width:260px"><label class="mini" for="d-fecha">Fecha</label>
      <input type="date" id="d-fecha" data-d="fecha"></div>

    <div class="campo"><label class="q">Participante</label>
      <div class="ops">${["Mujer","Hombre","Otra identidad de género"].map(g=>
        `<label><input type="radio" name="ident" value="${g}"> <span>${g}</span></label>`).join("")}</div></div>

    <div class="campo" style="max-width:200px"><label class="mini" for="d-edad">Edad</label>
      <input type="number" id="d-edad" data-d="edad" min="0" max="120" inputmode="numeric"></div>
  </div></div>`;

  /* Paso 1 — el dibujo */
  h += `<div class="paso oculto" data-paso="1" id="paso-dibujo"><div class="tarjeta">
    <div class="gorro">Paso 2</div>
    <h2 class="titulo">El dibujo de su familia</h2>
    <p class="bajada"><b>Arrastre</b> un muñeco por cada integrante, incluidas las mascotas:
    <b>adentro del círculo</b> quienes viven juntos, <b>afuera</b> los cercanos importantes.</p>

    <div class="paleta" id="paleta">
      ${Dibujo.MUNECOS.map(m=>`<button type="button" class="pieza" data-tipo="${m.v}">
        <svg width="40" height="46" viewBox="-28 -34 56 62" aria-hidden="true">
          <g fill="#2f7d5f" transform="scale(${Dibujo.escala(m.v)})">${Dibujo.glifo(m.v)}</g></svg>
        <span>${m.l}</span></button>`).join("")}
    </div>

    <div class="lienzo-caja" id="lienzo-caja">
      <div class="lienzo"><svg id="dibujo" viewBox="0 0 ${Dibujo.W} ${Dibujo.H}"
        role="img" aria-label="Dibujo de la familia"></svg></div>

      <!-- Ficha flotante: aparece sobre el muñeco para no mover la pantalla -->
      <div class="globo oculto" id="globo">
        <i class="pico"></i>
        <input type="text" id="g-nombre" placeholder="Nombre. Ej. María" autocomplete="off">
        <input type="text" id="g-esp" class="oculto" placeholder="Tipo de mascota. Ej. Perro, gato, conejo, pez" autocomplete="off">
        <input type="text" id="g-par" list="dl-par" placeholder="¿Qué es de usted? Ej. Mamá" autocomplete="off">
        <datalist id="dl-par">${Dibujo.PARENTESCOS.map(v=>`<option value="${esc(v)}">`).join("")}</datalist>
        <div class="donde">
          <button type="button" id="g-casa">🏠 Vive aquí</button>
          <button type="button" id="g-fuera" class="fuera">💛 No vive aquí</button>
        </div>
        <div class="globo-pie">
          <button type="button" class="btn chico peligro" id="g-quitar">Quitar</button>
          <span style="flex:1"></span>
          <button type="button" class="btn chico pri" id="g-listo">Listo</button>
        </div>
      </div>
    </div>

    <div class="listas">
      <div class="lista casa"><h4>🏠 Viven en la misma casa</h4><div id="lista-casa"></div></div>
      <div class="lista fuera"><h4>💛 Personas cercanas importantes</h4><div id="lista-fuera"></div></div>
    </div>
  </div></div>`;

  /* Pasos 2..N — bloques de preguntas */
  BLOQUES.forEach((b,i)=>{
    h += `<div class="paso oculto" data-paso="${2+i}"><div class="tarjeta">
      <div class="gorro">${esc(b.gorro)}</div>
      <h2 class="titulo">${esc(b.titulo)}</h2>
      ${b.intro ? `<p class="bajada">${esc(b.intro)}</p>` : ""}
      ${b.campos.map(c=>`<div class="campo">
          <label class="q" for="i-${c.k}">${esc(c.q)}</label>
          <textarea id="i-${c.k}" data-r="${c.k}" class="${c.corto?"corto":""}"
            placeholder="Escriba aquí la respuesta…"></textarea>
        </div>`).join("")}
    </div></div>`;
  });

  /* Último — cierre */
  h += `<div class="paso oculto" data-paso="${TOTAL-1}"><div class="tarjeta">
    <div class="gorro">Listo</div>
    <h2 class="titulo">Gracias por compartir su historia</h2>
    <p class="bajada">Código de la entrevista: <b id="cod-final"></b>. Primero guarde las respuestas;
      cuando se compruebe que todas quedaron guardadas, podrá enviarla.</p>
    <div class="nota" id="resumen-final"></div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">
      <button class="btn ancho" id="f-guardar">1. Guardar respuestas</button>
      <button class="btn ancho" id="f-enviar" disabled>2. Enviar</button>
      <div class="estado-final" id="estado-final" role="status" aria-live="polite"></div>
      <button class="btn ancho" id="f-nueva">＋ Empezar otra entrevista</button>
    </div>
  </div></div>`;

  $("#pasos").innerHTML = h;
}

function irA(n){
  S.paso = clamp(n, 0, TOTAL-1);
  $$(".paso").forEach(d => d.classList.toggle("oculto", +d.dataset.paso !== S.paso));
  $("#barra").style.width = ((S.paso+1)/TOTAL*100) + "%";
  $("#paso-num").textContent = S.paso === TOTAL-1 ? "" : `Paso ${S.paso+1} de ${TOTAL-1}`;
  $("#btn-atras").style.visibility = S.paso === 0 ? "hidden" : "visible";
  $("#btn-sig").classList.toggle("oculto", S.paso === TOTAL-1);

  if(S.paso === 1){ conectarDibujo(); pintarDibujo(); }
  if(S.paso === TOTAL-1) pintarFinal();
  window.scrollTo({top:0, behavior:"smooth"});
  guardar();
}

function pintarFinal(){
  $("#cod-final").textContent = S.codigo;
  const P = S.dibujo.personas.filter(p => !Dibujo.esMascota(p.tipo));
  const M = S.dibujo.personas.filter(p => Dibujo.esMascota(p.tipo));
  const total = Object.keys(S.respuestas).length;
  const hechas = Object.values(S.respuestas).filter(v => String(v).trim()).length;
  $("#resumen-final").innerHTML =
    `<b>Resumen.</b> ${P.filter(p=>p.zona==="casa").length} persona(s) viven en la casa ·
     ${P.filter(p=>p.zona==="fuera").length} persona(s) cercanas` +
    (M.length ? ` · ${M.length} mascota(s)` : "") +
    ` · ${hechas} de ${total} preguntas respondidas.`;
  fallo = null;
  pintarEstado();
}

/* ------------------------- Guardar y enviar (última página) ------------------------- */

let ocupado = null;      // "guardando" | "enviando"
let fallo = null;        // {id, texto} del último intento

/* Los botones salen siempre de lo comprobado con el servidor, no de lo que se tocó */
function pintarEstado(){
  const g = $("#f-guardar"), v = $("#f-enviar"), caja = $("#estado-final");
  if(!g) return;
  const c = confirmadas()[S.id] || {}, h = huella(S);
  const enviada = c.enviada === h, guardada = enviada || c.guardada === h;

  g.disabled = !!ocupado || guardada;
  v.disabled = !!ocupado || !guardada || enviada;
  g.classList.toggle("pri", !guardada);
  v.classList.toggle("pri", guardada);
  g.textContent = ocupado === "guardando" ? "Guardando…" : guardada ? "✓ Respuestas guardadas" : "1. Guardar respuestas";
  v.textContent = ocupado === "enviando" ? "Enviando…" : enviada ? "✓ Entrevista enviada" : "2. Enviar";
  $("#f-nueva").disabled = !!ocupado;

  const n = Object.values(S.respuestas).filter(x => String(x).trim()).length;
  const hora = c.hora ? new Date(c.hora).toLocaleTimeString("es-CO", {hour:"numeric", minute:"2-digit"}) : "";
  let clase = "", texto = "Las respuestas aún no se han comprobado. Toque «Guardar respuestas».";
  if(ocupado){ clase = "espera"; texto = ocupado === "guardando"
    ? "Guardando y comprobando cada respuesta. No cierre esta página."
    : "Enviando y comprobando que haya llegado. No cierre esta página."; }
  else if(enviada){ clase = "ok"; texto = `Se comprobó que la entrevista llegó completa (${n} ${n === 1 ? "respuesta" : "respuestas"}, ${hora}). Ya puede cerrar.`; }
  else if(fallo?.id === S.id){ clase = "error"; texto = fallo.texto; }
  else if(guardada){ clase = "ok"; texto = `Se comprobó que todo quedó guardado: ${n} ${n === 1 ? "respuesta" : "respuestas"}, los datos y el dibujo (${hora}). Ahora toque «Enviar».`; }
  caja.className = "estado-final " + clase;
  caja.textContent = texto;
}

/* Toma lo que hay escrito en pantalla, por si algún teclado no avisó del cambio */
function recogerCampos(){
  $$("[data-r]").forEach(el => S.respuestas[el.dataset.r] = el.value);
  $$("[data-d]").forEach(el => S.datos[el.dataset.d] = el.value);
}

async function guardarOEnviar(accion){
  if(ocupado) return;
  const id = S.id, enviando = accion === "enviando";
  ocupado = accion; fallo = null; pintarEstado();
  const enTel = "Las respuestas siguen en este teléfono: no borre los datos del navegador. ";
  const otra = enviando ? "Se volverá a intentar sola cuando haya señal, o toque «Enviar» otra vez."
                        : "Busque señal y toque «Guardar respuestas» otra vez.";
  try {
    recogerCampos();
    if(enviando) S.terminada = true;
    guardarEnTelefono();
    const r = await subir(id, true);
    if(r.faltan.length){
      const lista = r.faltan.slice(0, 4).join(", ") + (r.faltan.length > 4 ? ` y ${r.faltan.length - 4} más` : "");
      fallo = {id, texto: `No quedó bien guardado: ${lista}. ${enTel}${otra}`};
    }
  } catch(err){
    let por = "No hay conexión con el servidor. ";
    if(err.name === "QuotaExceededError"){ fallo = {id, texto: "El teléfono no tiene espacio para guardar. Libere espacio y vuelva a intentar, sin cerrar esta página."}; }
    else {
      if(err.estado === 409) fallo = {id, texto: err.message + ". Ya no admite cambios."};
      else {
        if(err.estado) por = `El servidor no la recibió: ${err.message}. `;
        fallo = {id, texto: por + enTel + otra};
      }
    }
  }
  ocupado = null;
  pintarSincro(); pintarEstado();
}

/* -------------------------------- El dibujo -------------------------------- */

function pintarDibujo(){
  const svg = $("#dibujo"); if(!svg) return;
  svg.innerHTML = Dibujo.svg(S.dibujo.personas, sel, false);
  pintarGlobo();
  pintarListas();
}
function repintarLienzo(){
  const svg = $("#dibujo"); if(!svg) return;
  svg.innerHTML = Dibujo.svg(S.dibujo.personas, sel, false);
  pintarListas();
}

/* ------------------------ Ficha flotante sobre el muñeco ------------------------
   Se muestra pegada al muñeco seleccionado, dentro del lienzo, para que la
   persona no tenga que bajar la pantalla ni perder de vista el dibujo.        */

function cerrarGlobo(){
  const g = $("#globo"); if(g) g.classList.add("oculto");
}

function pintarGlobo(){
  const g = $("#globo"); if(!g) return;
  const p = S.dibujo.personas.find(x => x.id === sel);
  if(!p){ cerrarGlobo(); return; }

  const mascota = Dibujo.esMascota(p.tipo);
  $("#g-nombre").value = p.nombre;
  $("#g-nombre").placeholder = mascota ? "Nombre. Ej. Firulais" : "Nombre. Ej. María";
  $("#g-esp").value = p.especie || "";
  $("#g-esp").classList.toggle("oculto", !mascota);
  $("#g-par").value = p.parentesco;
  $("#g-par").placeholder = mascota ? "¿Qué es de usted? Ej. Compañía" : "¿Qué es de usted? Ej. Mamá";
  $("#dl-par").innerHTML = (mascota ? Dibujo.VINCULOS_MASCOTA : Dibujo.PARENTESCOS)
    .map(v => `<option value="${esc(v)}">`).join("");
  $("#g-casa").classList.toggle("on", p.zona === "casa");
  $("#g-fuera").classList.toggle("on", p.zona === "fuera");
  g.classList.remove("oculto");
  ubicarGlobo(p);
  // Si el globo quedó fuera de la vista, se acerca lo mínimo necesario
  const r = g.getBoundingClientRect();
  if(r.top < 60 || r.bottom > window.innerHeight - 90)
    g.scrollIntoView({behavior:"smooth", block:"nearest"});
}

function ubicarGlobo(p){
  const g = $("#globo"), svg = $("#dibujo"), caja = $("#lienzo-caja");
  if(!g || !svg || !caja) return;
  const rs = svg.getBoundingClientRect(), rc = caja.getBoundingClientRect();
  if(!rs.width) return;
  const k = rs.width / Dibujo.W;                    // píxeles por unidad del dibujo
  const cx = (rs.left - rc.left) + p.x * k;
  const cy = (rs.top  - rc.top ) + p.y * k;
  const alto = g.offsetHeight, ancho = g.offsetWidth;
  const margenMuneco = 42 * k;

  const izq = clamp(cx - ancho/2, 8, Math.max(8, rc.width - ancho - 8));
  let arriba = true;
  let top = cy - margenMuneco - alto - 10;
  if(top < 6){ arriba = false; top = cy + margenMuneco + 10; }
  top = clamp(top, 6, Math.max(6, rc.height - alto - 6));

  g.style.left = izq + "px";
  g.style.top  = top + "px";

  const pico = $(".pico", g);
  pico.style.left = clamp(cx - izq - 7, 14, Math.max(14, ancho - 28)) + "px";
  if(arriba){ pico.style.top = (alto - 8) + "px"; pico.style.transform = "rotate(45deg)"; }
  else      { pico.style.top = "-8px";            pico.style.transform = "rotate(225deg)"; }
}

function conectarGlobo(){
  const g = $("#globo"); if(!g || g._listo) return;
  g._listo = true;
  const actual = () => S.dibujo.personas.find(x => x.id === sel);

  $("#g-nombre").oninput = e => { const p = actual(); if(!p) return;
    p.nombre = e.target.value; guardar(); repintarLienzo(); };
  $("#g-esp").oninput = e => { const p = actual(); if(!p) return;
    p.especie = e.target.value; guardar(); repintarLienzo(); };
  $("#g-par").oninput = e => { const p = actual(); if(!p) return;
    p.parentesco = e.target.value; guardar(); repintarLienzo(); };

  const mover = z => {
    const p = actual(); if(!p || p.zona === z) return;
    p.zona = z;
    const otros = S.dibujo.personas.filter(x => x.id !== p.id);
    Object.assign(p, Dibujo.puntoLibre(otros, z));
    guardar(); pintarDibujo();
  };
  $("#g-casa").onclick  = () => mover("casa");
  $("#g-fuera").onclick = () => mover("fuera");

  $("#g-quitar").onclick = () => {
    S.dibujo.personas = S.dibujo.personas.filter(x => x.id !== sel);
    sel = null; guardar(); pintarDibujo();
  };
  $("#g-listo").onclick = () => { sel = null; guardar(); pintarDibujo(); };
  $("#g-par").addEventListener("keydown", e => { if(e.key === "Enter") $("#g-listo").click(); });
}

function pintarListas(){
  const c = $("#lista-casa"), f = $("#lista-fuera"); if(!c) return;
  const html = arr => arr.length
    ? `<ul>${arr.map(p=>`<li>${Dibujo.esMascota(p.tipo) ? "🐾 " : ""}${esc(p.nombre||"(sin nombre)")}${Dibujo.esMascota(p.tipo) && p.especie ? ` (${esc(p.especie)})` : ""}${p.parentesco?` — ${esc(p.parentesco)}`:""}</li>`).join("")}</ul>`
    : `<p class="nada">Todavía no hay nadie aquí.</p>`;
  c.innerHTML = html(S.dibujo.personas.filter(p=>p.zona==="casa"));
  f.innerHTML = html(S.dibujo.personas.filter(p=>p.zona==="fuera"));
}

function aSvg(ev){
  const svg = $("#dibujo"), pt = svg.createSVGPoint();
  pt.x = ev.clientX; pt.y = ev.clientY;
  const m = svg.getScreenCTM();
  if(!m) return {x:Dibujo.CX, y:Dibujo.CY};
  const q = pt.matrixTransform(m.inverse());
  return {x:q.x, y:q.y};
}

function moverse(ev){
  if(!arrastre) return;
  const p = S.dibujo.personas.find(z => z.id === arrastre.id); if(!p) return;
  const q = aSvg(ev);
  p.x = clamp(Math.round(q.x - arrastre.dx), 44, Dibujo.W-44);
  p.y = clamp(Math.round(q.y - arrastre.dy), 46, Dibujo.H-80);
  p.zona = Dibujo.zonaDe(p.x, p.y);
  arrastre.movio = true;
  if(!moverse._raf) moverse._raf = requestAnimationFrame(() => { moverse._raf = null; repintarLienzo(); });
}

function soltar(){
  window.removeEventListener("pointermove", moverse);
  if(arrastre){
    // Si el muñeco se soltó fuera del lienzo, se lleva a un lugar válido
    const p = S.dibujo.personas.find(z => z.id === arrastre.id);
    if(p && arrastre.desdePaleta && !arrastre.entroAlLienzo){
      Object.assign(p, Dibujo.puntoLibre(S.dibujo.personas.filter(x => x.id !== p.id), "casa"));
      p.zona = "casa";
    }
    guardar();
    sel = arrastre.id;
    pintarDibujo();
    if(arrastre.desdePaleta) setTimeout(() => $("#g-nombre")?.focus(), 60);
  }
  arrastre = null;
}

function conectarDibujo(){
  const svg = $("#dibujo"), paleta = $("#paleta");
  if(!svg || !paleta || svg._listo) return;
  svg._listo = true;
  conectarGlobo();

  /* Arrastrar desde la paleta: el muñeco nace bajo el dedo y se suelta donde
     corresponda. Un toque simple también sirve: queda en un lugar libre. */
  paleta.addEventListener("pointerdown", ev => {
    const b = ev.target.closest(".pieza"); if(!b) return;
    ev.preventDefault();
    const p = { id:uid("m"), tipo:b.dataset.tipo, nombre:"", parentesco:"", especie:"", zona:"casa",
                ...Dibujo.puntoLibre(S.dibujo.personas, "casa") };
    S.dibujo.personas.push(p);
    sel = p.id;
    cerrarGlobo();
    repintarLienzo();
    arrastre = { id:p.id, dx:0, dy:0, desdePaleta:true, entroAlLienzo:false };
    window.addEventListener("pointermove", seguirDesdePaleta);
    window.addEventListener("pointerup", soltarDesdePaleta, {once:true});
  });

  /* Seleccionar y arrastrar los que ya están en el dibujo */
  svg.addEventListener("pointerdown", ev => {
    const g = ev.target.closest("[data-id]");
    if(!g){ if(sel){ sel = null; pintarDibujo(); } return; }
    const p = S.dibujo.personas.find(z => z.id === g.dataset.id); if(!p) return;
    const q = aSvg(ev);
    arrastre = { id:p.id, dx:q.x-p.x, dy:q.y-p.y };
    sel = p.id;
    cerrarGlobo();                       // la ficha reaparece al soltar
    repintarLienzo();
    ev.preventDefault();
    window.addEventListener("pointermove", moverse);
    window.addEventListener("pointerup", soltar, {once:true});
  });

  window.addEventListener("resize", () => {
    const p = S.dibujo.personas.find(x => x.id === sel);
    if(p && !$("#globo").classList.contains("oculto")) ubicarGlobo(p);
  });
}

/* Mientras se arrastra desde la paleta el dedo va por fuera del SVG, así que
   solo se empieza a seguir cuando entra al lienzo. */
function seguirDesdePaleta(ev){
  if(!arrastre) return;
  const r = $("#dibujo").getBoundingClientRect();
  const dentro = ev.clientX >= r.left && ev.clientX <= r.right &&
                 ev.clientY >= r.top  && ev.clientY <= r.bottom;
  if(!dentro) return;
  arrastre.entroAlLienzo = true;
  moverse(ev);
}
function soltarDesdePaleta(){
  window.removeEventListener("pointermove", seguirDesdePaleta);
  soltar();
}

/* --------------------------------- Valores --------------------------------- */

function pintarMunicipio(){
  const sel = $("#d-mun"), otro = $("#d-mun-otro");
  if(!sel) return;
  const valor = S.datos.municipio || "";
  const enLista = MUNICIPIOS_CALDAS.includes(valor);
  sel.value = valor ? (enLista ? valor : OTRO_MUNICIPIO) : "";
  otro.value = enLista ? "" : valor;
  otro.classList.toggle("oculto", sel.value !== OTRO_MUNICIPIO);
}

function pintarValores(){
  $$("[data-d]").forEach(el => el.value = S.datos[el.dataset.d] ?? "");
  pintarMunicipio();
  $$('input[name=zona]').forEach(r => r.checked = (r.value === S.datos.zona));
  $$('input[name=ident]').forEach(r => r.checked = (r.value === S.datos.identidad));
  $$("[data-r]").forEach(el => { el.value = S.respuestas[el.dataset.r] ?? ""; ajustar(el); });
}

function conectarCampos(){
  $$("[data-d]").forEach(el => el.oninput = () => { S.datos[el.dataset.d] = el.value; guardar(); });

  $("#d-mun").onchange = e => {
    const otro = $("#d-mun-otro");
    const esOtro = e.target.value === OTRO_MUNICIPIO;
    otro.classList.toggle("oculto", !esOtro);
    S.datos.municipio = esOtro ? otro.value.trim() : e.target.value;
    if(esOtro) otro.focus();
    guardar();
  };
  $("#d-mun-otro").oninput = e => { S.datos.municipio = e.target.value.trim(); guardar(); };
  $$('input[name=zona]').forEach(r => r.onchange = () => { S.datos.zona = r.value; guardar(); });
  $$('input[name=ident]').forEach(r => r.onchange = () => { S.datos.identidad = r.value; guardar(); });
  $$("[data-r]").forEach(el => el.oninput = () => { S.respuestas[el.dataset.r] = el.value; ajustar(el); guardar(); });

  $("#f-guardar").onclick = () => guardarOEnviar("guardando");
  $("#f-enviar").onclick = () => guardarOEnviar("enviando");
  $("#f-nueva").onclick = () => { guardar(true); arrancarEntrevista(); };
}

/* ----------------------------------- Menú ----------------------------------- */

function abrirMenu(){
  const locales = leerJSON(LS_ENTREVISTAS, {});
  const pendientes = new Set(leerJSON(LS_PENDIENTES, []));
  const comprobadas = confirmadas();
  const lista = Object.values(locales).sort((a,b) => (b.actualizada||"").localeCompare(a.actualizada||""));
  $("#lista-locales").innerHTML = lista.length ? lista.map(e=>{
    const hechas = Object.values(e.respuestas||{}).filter(v => String(v).trim()).length;
    return `<div class="lista" style="display:flex;gap:10px;align-items:center;padding:10px 12px">
      <div style="flex:1;min-width:0">
        <b style="font-size:14.5px">${esc(e.codigo)}</b>
        <div style="font-size:12.5px;color:var(--suave)">
          ${esc(e.datos?.municipio || "sin municipio")} · ${hechas} respuestas ·
          ${(e.dibujo?.personas||[]).length} personas ${e.terminada
            ? (pendientes.has(e.id) ? "· <b>por enviar</b>" : comprobadas[e.id]?.enviada ? "· enviada ✓" : "· <b>envío sin comprobar</b>")
            : "· <b>sin enviar</b>"}
        </div>
      </div>
      <button class="btn chico" data-abrir="${e.id}">Abrir</button>
    </div>`;
  }).join("") : `<p class="bajada" style="font-size:14.5px">Todavía no hay entrevistas en este teléfono.</p>`;

  $$("#lista-locales [data-abrir]").forEach(b => b.onclick = () => {
    guardar(true);
    const t = leerJSON(LS_ENTREVISTAS, {});
    if(t[b.dataset.abrir]){
      S = reparar(t[b.dataset.abrir]); sel = null;
      pintarValores(); mostrar("form"); irA(S.paso || 0);
      $("#dlg-menu").close(); aviso("Entrevista abierta");
    }
  });
  $("#dlg-menu").showModal();
}

/* ---------------------------------- Arranque ---------------------------------- */

async function init(){
  pintarPasos();
  conectarCampos();

  $("#btn-acepto").onclick = aceptarConsentimiento;
  $("#btn-no-acepto").onclick = rechazarConsentimiento;
  $("#btn-otra-persona").onclick = arrancarEntrevista;

  $("#btn-sig").onclick   = () => irA(S.paso+1);
  $("#btn-atras").onclick = () => irA(S.paso-1);
  $("#btn-menu").onclick  = abrirMenu;
  $("#btn-menu-c").onclick = abrirMenu;
  $("#m-cerrar").onclick  = () => $("#dlg-menu").close();
  $("#m-nueva").onclick   = () => { guardar(true); $("#dlg-menu").close(); arrancarEntrevista(); };
  $("#m-sincronizar").onclick = async () => { await sincronizar(); aviso(leerJSON(LS_PENDIENTES,[]).length ? "Aún faltan por enviar" : "Todo enviado"); };
  $("#m-panel").onclick   = () => window.open("/panel", "_blank");

  window.addEventListener("beforeunload", () => guardar(true));

  pintarSincro();
  if(!await revisarAcceso()){ pedirCodigo(); return; }

  const t = leerJSON(LS_ENTREVISTAS, {});
  const ultima = localStorage.getItem(LS_ACTUAL);
  // También vuelve a abrir la que se tocó Enviar pero todavía no ha llegado
  const sinLlegar = leerJSON(LS_PENDIENTES, []).includes(ultima);
  if(ultima && t[ultima] && (!t[ultima].terminada || sinLlegar) && t[ultima].consentimiento?.acepta){
    S = reparar(t[ultima]);
    pintarValores(); mostrar("form"); irA(S.paso || 0);
  } else {
    arrancarEntrevista();
  }
  sincronizar();
  requestAnimationFrame(() => $$("textarea").forEach(ajustar));
}

if("serviceWorker" in navigator){
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(()=>{}));
}

init();
