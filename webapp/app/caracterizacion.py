"""Caracterización de las familias (Excel «Categorías de análisis» del equipo).

Cada pregunta tiene categorías y una función que propone la categoría a partir de
lo que hay en la entrevista. Las del dibujo se resuelven con reglas fijas, sin IA:
el mismo dibujo da siempre la misma propuesta y se puede explicar por qué. Si el
dibujo no alcanza para decidir, no se adivina: queda «por revisar» con su alerta.

La propuesta no se guarda, se calcula cada vez. En la base solo queda la decisión
del equipo (tabla `caracterizaciones`).

Las de texto libre (preguntas_texto.py) las clasifica la IA; su propuesta sí se guarda
(tabla `caracterizaciones_ia`), porque cada consulta cuesta.
"""
from __future__ import annotations

import hashlib
import json
import re
import unicodedata

from . import caracterizador
from .preguntas_texto import PREGUNTAS_TEXTO

# --------------------------------- parentescos ---------------------------------

GRUPOS = {
    "padres": "mama papa madre padre mami papi mamita papito padrastro madrastra",
    "conyuge": "esposo esposa pareja conyuge marido companero companera novio novia",
    "hijos": "hijo hija hijos hijas hijastro hijastra hijastros hijastras",
    "hermanos": "hermano hermana hermanos hermanas hermanito hermanita hermanastro hermanastra",
    "otros": "abuelo abuela abuelos abuelas abuelito abuelita bisabuelo bisabuela nieto nieta nietos nietas "
             "tio tia tios tias primo prima primos primas sobrino sobrina sobrinos sobrinas sobrinito sobrinita "
             "suegro suegra suegros yerno nuera cunado cunada familiar familia",
    "vecinos": "vecino vecina vecinos vecinas",
    "amigos": "amigo amiga amigos amigas",
    "no_parientes": "inquilino inquilina empleada empleado huesped",
}
_GRUPO_DE = {p: g for g, ps in GRUPOS.items() for p in ps.split()}
_FAMILIA = {"padres", "conyuge", "hijos", "hermanos", "otros"}
_SIN_PESO = set("mi mis es la el los las su otro otra mayor menor mediano mediana mejor "
                "materno materna paterno paterna querido querida".split())
_RECONSTITUIDA = {"padrastro", "madrastra", "hijastro", "hijastra", "hijastros", "hijastras",
                  "hermanastro", "hermanastra"}


def _plano(texto) -> str:
    t = "".join(c for c in unicodedata.normalize("NFD", str(texto or "").lower())
                if unicodedata.category(c) != "Mn")
    return " ".join(re.sub(r"[^a-z ]", " ", t).split())


def _palabras(parentesco) -> list[str]:
    return [p for p in _plano(parentesco).split() if p not in _SIN_PESO]


def grupo(persona: dict) -> str:
    """A qué grupo pertenece: los de GRUPOS, «yo» (quien responde), «vacio» o «complejo»."""
    texto = _plano(persona.get("parentesco"))
    if _plano(persona.get("nombre")) in ("yo", "yo mismo", "yo misma") or texto == "yo" \
            or texto.startswith(("yo ", "soy ")):
        return "yo"
    if not texto:
        return "vacio"
    ps = _palabras(texto)
    # Solo se acepta un parentesco claro; «esposo de mi abuela» o «hermano y hijo» no lo son
    return _GRUPO_DE.get(ps[0], "complejo") if len(ps) == 1 else "complejo"


def _es_mascota(p: dict) -> bool:
    return p.get("tipo_integrante") == "mascota" or p.get("figura") in ("mascota", "perro", "gato")


def _figuras(datos: dict) -> tuple[list[dict], list[dict], list[dict]]:
    """(personas en la casa, personas cercanas, mascotas)"""
    todas = [p for p in ((datos or {}).get("dibujo") or {}).get("personas") or [] if isinstance(p, dict)]
    gente = [p for p in todas if not _es_mascota(p)]
    return ([p for p in gente if p.get("ubicacion") == "casa"],
            [p for p in gente if p.get("ubicacion") != "casa"],
            [p for p in todas if _es_mascota(p)])


def _propuesta(valores=(), razon="", alerta="", marcas=()) -> dict:
    return {"valores": list(valores), "marcas": list(marcas), "razon": razon, "alerta": alerta}


SIN_DIBUJO = "sin_dibujo"


def _sin_dibujo(datos: dict) -> bool:
    return not any(_figuras(datos))


# ------------------------------- 1. organización -------------------------------

def _organizacion(datos: dict) -> dict:
    casa, _, _ = _figuras(datos)
    if not casa:
        return _propuesta(alerta="No hay ninguna persona dibujada dentro de la casa: puede ser una familia "
                                 "unipersonal o un dibujo incompleto.")
    grupos = [grupo(p) for p in casa]
    if grupos.count("yo") > 1:
        return _propuesta(alerta="Hay más de una persona marcada como quien responde.")
    if "vacio" in grupos:
        n = grupos.count("vacio")
        quien = "" if "yo" in grupos else " Una puede ser quien responde: no se sabe cuál."
        return _propuesta(alerta=(f"Hay {n} personas sin parentesco en la casa." if n > 1 else
                                  "Hay una persona sin parentesco en la casa.") +
                                 (quien if n > 1 else "" if not quien else " Puede ser quien responde: hay que confirmarlo."))
    if "complejo" in grupos:
        textos = ", ".join(f"«{p.get('parentesco')}»" for p, g in zip(casa, grupos) if g == "complejo")
        return _propuesta(alerta=f"El parentesco {textos} no permite decidir solo.")

    g = {x for x in grupos if x != "yo"}
    if not g:
        return _propuesta(["unipersonal"], "Solo está dibujado quien responde.")

    no_parientes = bool(g & {"vecinos", "amigos", "no_parientes"})
    parientes = g & _FAMILIA
    nucleo = bool(g & {"padres", "conyuge", "hijos"})
    # «Mamá» e «Hija» en el mismo dibujo casi siempre son los papeles dentro de la familia
    # (la mamá y su hija), no la mamá y la hija de quien responde. Solo son dos núcleos
    # (quien responde con sus padres y con sus hijos) si eso se ve: quien responde está
    # marcada, hay hermanos, o se escribió «mi» en un padre y en un hijo.
    def con_mi(cual):
        return any(_plano(p.get("parentesco")).startswith("mi ") for p, x in zip(casa, grupos) if x == cual)
    dos_nucleos = "padres" in g and ("conyuge" in g or "hijos" in g and (
        "yo" in grupos or "hermanos" in g or (con_mi("padres") and con_mi("hijos"))))
    otros = "otros" in g or ("hermanos" in g and "padres" not in g) or dos_nucleos
    marcas = ["reconstituida"] if nucleo and any(
        set(_palabras(p.get("parentesco"))) & _RECONSTITUIDA for p in casa) else []

    if no_parientes and nucleo:
        return _propuesta(["compuesto"], "Hay un núcleo y además personas sin parentesco.", marcas=marcas)
    if no_parientes and parientes:
        return _propuesta(alerta="Hay parientes sin núcleo y personas sin parentesco: no cabe en ninguno de los seis tipos.")
    if no_parientes:
        return _propuesta(["no_familiar"], "Solo hay personas sin parentesco.")
    if not nucleo:
        return _propuesta(["sin_nucleo"], "Hay parientes, pero no hay pareja, hijos ni padres.")
    if otros:
        return _propuesta(["extenso"], "Hay dos núcleos en la misma casa." if dos_nucleos else
                          "Hay un núcleo y además otros parientes.", marcas=marcas)
    que = " y ".join(t for k, t in (("conyuge", "pareja"), ("hijos", "hijos"), ("padres", "padres"),
                                    ("hermanos", "hermanos")) if k in g)
    if "conyuge" in g:
        return _propuesta(["nuclear"], f"Solo hay {que}, sin otros parientes.", marcas=marcas)
    padres = [p for p, x in zip(casa, grupos) if x == "padres"]
    if len(padres) > 1:
        return _propuesta(["nuclear"], f"Ambos padres con {'sus hijos' if g - {'padres'} else 'quien responde'}, "
                                       "sin otros parientes.", marcas=marcas)
    # Un solo padre o madre: monoparental. Si no se dibujó, quien responde es quien tiene a los hijos.
    if padres:
        sexo, quien = _sexo(padres[0]), f"«{str(padres[0].get('parentesco')).strip()}»"
    else:
        identidad = str(((datos or {}).get("datos") or {}).get("identidad") or "")
        sexo, quien = {"Mujer": "f", "Hombre": "m"}.get(identidad), "quien responde"
    if not sexo:
        return _propuesta(alerta=f"Es monoparental ({que}, sin pareja), pero no se sabe si la jefatura es femenina "
                                 f"o masculina: {quien}" + (" no dijo si es mujer u hombre." if not padres else "."))
    razon = (f"Solo está {quien} con sus hijos, sin pareja ni otros parientes." if padres else
             f"Quien responde ({identidad.lower()}) vive con sus hijos, sin pareja ni otros parientes.")
    return _propuesta([f"monoparental_{sexo}"], razon, marcas=marcas)


_MUJER = {"mama", "madre", "mami", "mamita", "madrastra"}
_HOMBRE = {"papa", "padre", "papi", "papito", "padrastro"}


def _sexo(persona: dict) -> str | None:
    ps = set(_palabras(persona.get("parentesco")))
    if ps & _MUJER:
        return "f"
    if ps & _HOMBRE:
        return "m"
    return {"mujer": "f", "nina": "f", "hombre": "m", "nino": "m"}.get(persona.get("figura"))


# ------------------------------ 2. red de apoyo ------------------------------

def _red_apoyo(datos: dict) -> dict:
    _, fuera, _ = _figuras(datos)
    if not fuera:
        return _propuesta(["ninguna"], "No se dibujaron personas cercanas fuera de la casa.")
    valores, dudas = set(), []
    for p in fuera:
        g = grupo(p)
        if g == "complejo":
            # Fuera de la casa basta con saber de qué red viene: manda la primera palabra conocida
            g = next((_GRUPO_DE[x] for x in _palabras(p.get("parentesco")) if x in _GRUPO_DE), None)
            if g is None and set(_palabras(p.get("parentesco"))) & {"padrino", "madrina", "ahijado", "ahijada"}:
                g = "otra"
        if g == "conyuge":
            valores.add("pareja")
        elif g in _FAMILIA:
            valores.add("familia")
        elif g in ("vecinos", "amigos", "otra"):
            valores.add(g)
        elif g == "no_parientes":
            valores.add("otra")
        else:
            dudas.append(p.get("parentesco") or "sin parentesco")
    orden = [c["clave"] for c in _RED]
    if not valores:
        return _propuesta(alerta="No se sabe qué vínculo tienen las personas cercanas: " + ", ".join(dudas) + ".")
    razon = f"{len(fuera)} persona(s) cercana(s) dibujada(s)."
    if dudas:
        razon += f" {len(dudas)} sin vínculo claro, no se tuvieron en cuenta."
    return _propuesta([c for c in orden if c in valores], razon)


_RED = [
    {"clave": "familia", "nombre": "Familia", "definicion": "Parientes que no viven en la casa.",
     "frase": ["considera importante la red familiar como red de apoyo", "consideran importante la red familiar como red de apoyo"]},
    {"clave": "vecinos", "nombre": "Vecinos", "definicion": "Vecinas y vecinos.",
     "frase": ["considera importante la red vecinal como red de apoyo", "consideran importante la red vecinal como red de apoyo"]},
    {"clave": "amigos", "nombre": "Amistades", "definicion": "Amigas y amigos.",
     "frase": ["considera importantes las amistades como red de apoyo", "consideran importantes las amistades como red de apoyo"]},
    {"clave": "pareja", "nombre": "Pareja que vive aparte", "definicion": "Pareja o novio(a) que no vive en la casa.",
     "frase": ["tiene como persona cercana a una pareja que vive aparte", "tienen como persona cercana a una pareja que vive aparte"]},
    {"clave": "otra", "nombre": "Otra red", "definicion": "Padrinos, ahijados u otros vínculos.",
     "frase": ["tiene otra red de apoyo", "tienen otra red de apoyo"]},
    {"clave": "ninguna", "nombre": "Sin personas cercanas", "definicion": "No dibujó a nadie fuera de la casa.", "sola": True,
     "frase": ["no dibujó personas cercanas", "no dibujaron personas cercanas"]},
]


# -------------------------------- 3 y 4. mascotas --------------------------------

def _tiene_mascota(datos: dict) -> dict:
    *_, m = _figuras(datos)
    if m:
        return _propuesta(["si"], f"{len(m)} mascota(s) en el dibujo.")
    return _propuesta(["no"], "No hay mascotas en el dibujo.")


def _como_mascota(datos: dict) -> dict:
    *_, m = _figuras(datos)
    if not m:
        return _propuesta(["no_tiene"], "No hay mascotas en el dibujo.")
    valores, dudas = set(), []
    for p in m:
        t = _plano(p.get("parentesco"))
        hallado = set()
        if re.search(r"\b(hij[oa]s?|bebe|nin[oa] de la casa)\b", t):
            hallado.add("hijo")
        if re.search(r"\b(apoyo|soporte|medicina|emocional)\b", t):
            hallado.add("apoyo")
        if re.search(r"\b(com|con)pan", t):
            hallado.add("compania")
        if not hallado and t in ("mascota", "mascotas", "perro", "gato", "perra", "gata", "gata de la casa",
                                 "perro de la casa", "del nino", "llego solo", "heredado de la familia"):
            hallado.add("mascota")
        if hallado:
            valores |= hallado
        elif t:
            dudas.append(p.get("parentesco"))
    if valores:
        return _propuesta([c["clave"] for c in _MASCOTA if c["clave"] in valores],
                          "Según el vínculo escrito en el dibujo.")
    if dudas:
        return _propuesta(alerta="Se escribió " + ", ".join(f"«{d}»" for d in dudas) + " y no cabe claramente en una categoría.")
    return _propuesta(["sin_dato"], "No se escribió qué es la mascota para la familia.")


_MASCOTA = [
    {"clave": "hijo", "nombre": "Como un hijo", "definicion": "La consideran hijo, hija o bebé.",
     "frase": ["considera a su mascota como un hijo", "consideran a su mascota como un hijo"]},
    {"clave": "compania", "nombre": "Compañía", "definicion": "La consideran compañía o compañera.",
     "frase": ["considera a su mascota como compañía", "consideran a su mascota como compañía"]},
    {"clave": "apoyo", "nombre": "Apoyo emocional", "definicion": "La consideran apoyo o soporte emocional.",
     "frase": ["considera a su mascota como apoyo emocional", "consideran a su mascota como apoyo emocional"]},
    {"clave": "mascota", "nombre": "Mascota", "definicion": "La nombran solo como mascota.",
     "frase": ["la considera solo una mascota", "la consideran solo una mascota"]},
    {"clave": "sin_dato", "nombre": "No dice", "definicion": "Tiene mascota, pero no escribió qué es para la familia.", "sola": True,
     "frase": ["tiene mascota y no dijo cómo la considera", "tienen mascota y no dijeron cómo la consideran"]},
    {"clave": "no_tiene", "nombre": "Sin mascota", "definicion": "No hay mascotas en el dibujo.", "sola": True,
     "frase": ["no tiene mascotas en el dibujo", "no tienen mascotas en el dibujo"]},
]


# ---------------------------------- preguntas ----------------------------------

def _tipo(clave, nombre, definicion):
    return {"clave": clave, "nombre": nombre, "definicion": definicion,
            "frase": [f"tiene una organización de tipo {nombre.lower()}", f"tienen una organización de tipo {nombre.lower()}"]}


PREGUNTAS: list[dict] = [
    {"clave": "organizacion", "pregunta": "Dibujo de la familia", "nombre": "Organización familiar",
     "seccion": "Dibujo", "unidad": "familias", "multiple": False, "muestra": "casa", "proponer": _organizacion,
     "marcas": [{"clave": "reconstituida", "nombre": "Reconstituida",
                 "definicion": "Hay padrastro, madrastra, hijastros o hermanastros en la casa.",
                 "frase": ["es reconstituida", "son reconstituidas"]}],
     "categorias": [
         _tipo("nuclear", "Nuclear", "Pareja con o sin hijos, o ambos padres con sus hijos, sin otros parientes ni no-parientes."),
         _tipo("monoparental_f", "Monoparental con jefatura femenina",
               "Una madre sin pareja en la casa, con sus hijos, sin otros parientes ni no-parientes."),
         _tipo("monoparental_m", "Monoparental con jefatura masculina",
               "Un padre sin pareja en la casa, con sus hijos, sin otros parientes ni no-parientes."),
         _tipo("unipersonal", "Unipersonal", "Hogar de una sola persona."),
         _tipo("extenso", "Extenso", "Tiene núcleo conyugal/filial + otros parientes, sin no-parientes."),
         _tipo("sin_nucleo", "Familiar sin núcleo", "Sin cónyuge ni hijo, pero con parientes colaterales."),
         _tipo("compuesto", "Compuesto", "Tiene núcleo + personas no-parientes."),
         _tipo("no_familiar", "No familiar sin núcleo", "Sin parentesco entre los miembros."),
     ]},
    {"clave": "red_apoyo", "pregunta": "Personas cercanas que no viven con la familia", "nombre": "Red de apoyo",
     "seccion": "Dibujo", "unidad": "familias", "multiple": True, "muestra": "fuera", "proponer": _red_apoyo, "categorias": _RED},
    {"clave": "mascotas", "pregunta": "Mascota en la familia", "nombre": "Cuántas familias tienen mascotas",
     "seccion": "Dibujo", "unidad": "familias", "multiple": False, "muestra": "mascotas", "proponer": _tiene_mascota, "categorias": [
         {"clave": "si", "nombre": "Con mascota", "definicion": "Hay al menos una mascota en el dibujo.",
          "frase": ["tiene un animal como mascota", "tienen un animal como mascota"]},
         {"clave": "no", "nombre": "Sin mascota", "definicion": "No hay mascotas en el dibujo.",
          "frase": ["no tiene mascotas en el dibujo", "no tienen mascotas en el dibujo"]},
     ]},
    {"clave": "mascota_es", "pregunta": "Mascota en la familia", "nombre": "Cómo consideran a su mascota",
     "seccion": "Dibujo", "unidad": "familias", "multiple": True, "muestra": "mascotas", "proponer": _como_mascota, "categorias": _MASCOTA},
]

PREGUNTAS += PREGUNTAS_TEXTO
POR_CLAVE = {p["clave"]: p for p in PREGUNTAS}


SIN_RESPUESTA = "sin_respuesta"


def proponer(pregunta: dict, datos: dict, fila_ia=None) -> dict:
    """La propuesta automática. En las de IA puede faltar (`pendiente`) o ser de una
    respuesta que ya cambió: entonces también queda pendiente de volver a clasificar."""
    if not pregunta.get("ia"):
        if _sin_dibujo(datos):
            return _propuesta([SIN_DIBUJO], "La entrevista no tiene dibujo.")
        return pregunta["proponer"](datos)
    if not caracterizador.respuesta(pregunta, datos):
        return _propuesta([SIN_RESPUESTA], "No respondió esta pregunta.")
    if not caracterizador.vigente(pregunta, datos, fila_ia):
        return {**_propuesta(razon="La IA todavía no la ha clasificado."), "pendiente": True}
    alerta = ("" if fila_ia.valores and fila_ia.confianza != "baja" else
              "La IA no encontró una categoría clara." if not fila_ia.valores else "La IA tiene confianza baja en esta propuesta.")
    if alerta and fila_ia.justificacion:
        alerta += " " + fila_ia.justificacion
    return {**_propuesta(fila_ia.valores, fila_ia.justificacion, alerta, fila_ia.marcas),
            "confianza": fila_ia.confianza, "evidencias": list(fila_ia.evidencias or []), "modelo": fila_ia.modelo}


def detalle(datos: dict) -> dict:
    """Lo que se muestra en la ficha: parentescos, sin nombres."""
    casa, fuera, mascotas = _figuras(datos)

    def texto(p):
        if grupo(p) == "yo":
            return "Quien responde"
        return str(p.get("parentesco") or "").strip() or "Sin parentesco"
    return {"casa": [texto(p) for p in casa], "fuera": [texto(p) for p in fuera],
            "mascotas": [" · ".join(x for x in (str(p.get("especie") or p.get("figura") or "").strip(),
                                               str(p.get("parentesco") or "").strip()) if x) for p in mascotas]}


def huella(pregunta: dict, datos: dict) -> str:
    """Resume lo que se clasificó (el dibujo o la respuesta): si cambia, la decisión del
    equipo se tomó sobre otra cosa."""
    if pregunta.get("ia"):
        return caracterizador.huella(pregunta, datos)
    casa, fuera, mascotas = _figuras(datos)
    partes = [[k, sorted([grupo(p), _plano(p.get("parentesco")), _plano(p.get("especie"))] for p in l)]
              for k, l in (("casa", casa), ("fuera", fuera), ("mascotas", mascotas))]
    return hashlib.sha256(json.dumps(partes).encode()).hexdigest()[:24]


def validar(pregunta: dict, valores, marcas) -> tuple[list[str], list[str]]:
    """Devuelve la decisión ordenada y sin repetidos, o ValueError."""
    if not isinstance(valores, list) or not isinstance(marcas, list) \
            or not all(isinstance(x, str) for x in valores + marcas):
        raise ValueError("Datos no válidos")
    por_clave = {c["clave"]: c for c in pregunta["categorias"]}
    if not valores or any(v not in por_clave for v in valores):
        raise ValueError("Elija una categoría válida")
    valores = [c for c in por_clave if c in valores]
    if len(valores) > 1 and (not pregunta["multiple"] or any(por_clave[v].get("sola") for v in valores)):
        raise ValueError("Esas categorías no se pueden combinar")
    validas = [m["clave"] for m in pregunta.get("marcas", []) if not m.get("de") or m["de"] in valores]
    if any(m not in validas for m in marcas):
        raise ValueError("Marca no válida")
    return valores, [m for m in validas if m in marcas]
