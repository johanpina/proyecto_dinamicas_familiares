"""Las preguntas de texto libre del Excel «Categorías de análisis», que clasifica la IA.

Categorías aprobadas por el equipo (diciembre de 2026). Si cambian las categorías o
las reglas de una pregunta, hay que subir su `version`: lo que la IA clasificó con la
anterior queda «por clasificar» otra vez. Lo que decidió el equipo no se toca.

    frase    cómo se dice en el panel, en singular y plural («[12 mujeres] cuidan…»)
    sola     no se combina con otras categorías
    por_sexo en el panel se separa según quien respondió la entrevista (mujer / hombre)
    grupo    preguntas con dos partes (quién decide / cómo)
    marcas   detalle aparte; con `de` solo vale dentro de esa categoría
    lote     las preguntas del mismo lote van en una sola consulta
"""
from __future__ import annotations


def cat(clave, nombre, definicion, uno, varios, **extra):
    return {"clave": clave, "nombre": nombre, "definicion": definicion, "frase": [uno, varios], **extra}


def accion(clave, nombre, de, gerundio):
    return {"clave": clave, "nombre": nombre, "de": de, "definicion": nombre,
            "frase": [f"lo hace {gerundio}", f"lo hacen {gerundio}"]}


def pregunta(clave, campo, texto, nombre, seccion, lote, categorias, *, unidad="personas", reglas=(), marcas=(),
             version="v1"):
    return {"clave": clave, "campo": campo, "pregunta": texto, "nombre": nombre, "seccion": seccion, "lote": lote,
            "categorias": categorias, "unidad": unidad, "reglas": list(reglas), "marcas": list(marcas),
            "version": version, "ia": True, "multiple": True, "muestra": "respuesta"}


# --------------------------------- movilidad ---------------------------------

_VIDAS = {"clave": "vidas_vinculadas", "nombre": "Vidas vinculadas",
          "definicion": "Alguien que vive o se fue a otra ciudad o país conserva el vínculo con la familia a la "
                        "distancia (comunicación, remesas, pagar estudios, apoyo).",
          "frase": ["muestra vidas vinculadas a la distancia", "muestran vidas vinculadas a la distancia"]}

_MOVILIDAD = [
    cat("salio", "Alguien salió", "Se fueron integrantes (a otra ciudad, país u hogar), por cualquier motivo.",
        "manifestó que salieron integrantes de la familia", "manifestaron que salieron integrantes de la familia"),
    cat("llego", "Alguien llegó", "Llegaron integrantes nuevos: nacimientos, parejas, parientes u otras personas.",
        "manifestó que llegaron integrantes a la familia", "manifestaron que llegaron integrantes a la familia"),
    cat("regreso", "Alguien regresó", "Volvió alguien que se había ido.",
        "manifestó que regresaron integrantes de la familia", "manifestaron que regresaron integrantes de la familia"),
    cat("fallecio", "Alguien falleció", "Murió un integrante de la familia.",
        "manifestó que falleció un integrante", "manifestaron que falleció un integrante"),
    cat("sin_cambios", "Sin cambios", "Dice que nadie llegó ni salió.",
        "manifestó que no hubo llegadas ni salidas", "manifestaron que no hubo llegadas ni salidas", sola=True),
    cat("otra", "Otra", "Cuenta otra cosa que no cabe en las anteriores.",
        "dio otra respuesta", "dieron otra respuesta"),
]

# ----------------------------------- cuidado -----------------------------------

_A_QUIEN = [
    cat("hijos", "Hijos e hijas", "Hijos, hijas o hijastros.", "cuida a sus hijos", "cuidan a sus hijos"),
    cat("pareja", "Pareja", "Esposo, esposa, novio(a) o compañero(a).", "cuida a su pareja", "cuidan a su pareja"),
    cat("padres", "Mamá y papá", "Madre, padre o quien cumple ese papel.", "cuida a su mamá o papá", "cuidan a su mamá o papá"),
    cat("abuelos", "Abuelos y abuelas", "Abuelos, abuelas o bisabuelos.", "cuida a sus abuelos", "cuidan a sus abuelos"),
    cat("otros_familiares", "Otros familiares", "Hermanos, nietos, sobrinos, tíos, suegros u otros parientes, "
        "o «mi familia» sin decir quién.", "cuida a otros familiares", "cuidan a otros familiares"),
    cat("no_familiares", "Personas no familiares", "Amistades, vecinos o personas que cuida por trabajo.",
        "cuida a personas que no son de la familia", "cuidan a personas que no son de la familia"),
    cat("mascotas", "Mascotas", "Animales.", "cuida a sus mascotas", "cuidan a sus mascotas"),
    cat("si_misma", "A sí misma(o)", "Dice que se cuida a sí misma(o).", "se cuida a sí misma", "se cuidan a sí mismas"),
    cat("nadie", "A nadie", "Dice que no cuida a nadie.", "no cuida a nadie", "no cuidan a nadie", sola=True),
    cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
]

_COMO = [
    cat("directo", "Cuidado directo", "Interacción cara a cara con quien recibe el cuidado: alimentar, bañar, dar "
        "medicinas, acompañar, ayudar con tareas, estar pendiente, dar afecto, escuchar o aconsejar.",
        "cuida de forma directa", "cuidan de forma directa"),
    cat("indirecto", "Cuidado indirecto", "Trabajo doméstico y de gestión que hace posible el cuidado: cocinar, "
        "limpiar, lavar ropa, hacer mercado, trámites.", "cuida de forma indirecta", "cuidan de forma indirecta"),
    cat("economico", "Aporte económico", "Cuida con dinero: trabajar para sostener, pagar gastos, comprar lo necesario.",
        "cuida desde sus aportes económicos", "cuidan desde sus aportes económicos"),
    cat("otra", "Otra", "No cabe en las anteriores.", "cuida de otra forma", "cuidan de otra forma"),
]
_COMO_ACCIONES = [
    accion("alimentar", "Dar de comer", "directo", "dando de comer"),
    accion("higiene", "Bañar, vestir, asear", "directo", "bañando o vistiendo"),
    accion("salud", "Medicinas y salud", "directo", "dando medicinas o cuidando la salud"),
    accion("acompanar", "Acompañar", "directo", "acompañando"),
    accion("tareas", "Apoyo escolar y crianza", "directo", "ayudando con tareas o crianza"),
    accion("pendiente", "Estar pendiente, vigilar", "directo", "estando pendiente"),
    accion("afecto", "Afecto, escucha y consejo", "directo", "dando afecto, escuchando o aconsejando"),
    accion("cocinar", "Cocinar", "indirecto", "cocinando"),
    accion("limpiar", "Limpiar la casa", "indirecto", "limpiando la casa"),
    accion("ropa", "Lavar o arreglar ropa", "indirecto", "lavando o arreglando ropa"),
    accion("mercado", "Mercado y trámites", "indirecto", "haciendo mercado o trámites"),
]

_QUIEN_ME = [
    cat("pareja", "Pareja", "Esposo, esposa, novio(a) o compañero(a).", "es cuidada por su pareja", "son cuidadas por su pareja"),
    cat("hijos", "Hijos e hijas", "Hijos o hijas.", "es cuidada por sus hijos", "son cuidadas por sus hijos"),
    cat("padres", "Mamá y papá", "Madre, padre o quien cumple ese papel.", "es cuidada por su mamá o papá", "son cuidadas por su mamá o papá"),
    cat("abuelos", "Abuelos y abuelas", "Abuelos o abuelas.", "es cuidada por sus abuelos", "son cuidadas por sus abuelos"),
    cat("otros_familiares", "Otros familiares", "Hermanos, tíos, sobrinos u otros parientes, o «mi familia» sin decir quién.",
        "es cuidada por otros familiares", "son cuidadas por otros familiares"),
    cat("no_familiares", "Personas no familiares", "Amistades, vecinos o instituciones.",
        "es cuidada por personas que no son de la familia", "son cuidadas por personas que no son de la familia"),
    cat("si_misma", "Yo misma(o)", "Se cuida a sí misma(o).", "se cuida a sí misma", "se cuidan a sí mismas"),
    cat("dios", "Dios (espiritual)", "Dios, la Virgen u otra figura espiritual.", "manifiesta que la cuida Dios", "manifiestan que las cuida Dios"),
    cat("nadie", "Nadie", "Dice que nadie le cuida.", "manifiesta que nadie la cuida", "manifiestan que nadie las cuida", sola=True),
    cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
]

_COMO_ME = [
    cat("fisico", "Físico", "Cuerpo y salud: alimentación, ejercicio, descanso, médico, higiene, evitar riesgos.",
        "se cuida a nivel físico", "se cuidan a nivel físico"),
    cat("mental", "Mental", "Mente: leer, aprender, distraerse, terapia psicológica, manejar el estrés.",
        "se cuida a nivel mental", "se cuidan a nivel mental"),
    cat("emocional", "Emocional", "Emociones y vínculos: quererse, hablar con alguien, tiempo para sí, poner límites.",
        "se cuida a nivel emocional", "se cuidan a nivel emocional"),
    cat("espiritual", "Espiritual", "Fe: orar, ir a misa o a la iglesia, meditar.",
        "se cuida a nivel espiritual", "se cuidan a nivel espiritual"),
    cat("no_se_cuida", "No se cuida", "Dice que no se cuida.", "manifiesta que no se cuida", "manifiestan que no se cuidan", sola=True),
    cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
]
_COMO_ME_ACCIONES = [
    accion("comer", "Alimentación", "fisico", "con la alimentación"),
    accion("ejercicio", "Ejercicio", "fisico", "haciendo ejercicio"),
    accion("descanso", "Descanso y sueño", "fisico", "descansando"),
    accion("medico", "Médico y medicinas", "fisico", "yendo al médico o tomando medicinas"),
    accion("higiene_propia", "Higiene y presentación", "fisico", "con la higiene y la presentación personal"),
    accion("riesgos", "Evitar riesgos y vicios", "fisico", "evitando riesgos o vicios"),
    accion("leer", "Leer y aprender", "mental", "leyendo o aprendiendo"),
    accion("terapia", "Terapia", "mental", "con terapia"),
    accion("distraerse", "Distraerse", "mental", "distrayéndose"),
    accion("tiempo", "Tiempo para sí", "emocional", "sacando tiempo para sí"),
    accion("hablar", "Hablar y compartir", "emocional", "hablando y compartiendo con otras personas"),
    accion("quererse", "Quererse y poner límites", "emocional", "queriéndose y poniendo límites"),
    accion("orar", "Orar e ir a la iglesia", "espiritual", "orando o yendo a la iglesia"),
]


def _cuidadores(objeto):
    o = f"cuida{{}} a {objeto}"

    def c(clave, nombre, definicion, sujeto, plural=False, **extra):
        t = f"{sujeto} {o.format('n' if plural else '')}"
        return cat(clave, nombre, definicion, f"manifestó que {t}", f"manifestaron que {t}", **extra)
    return [
        c("mama", "Mamá", "La mamá (o madrastra).", "la mamá"),
        c("papa", "Papá", "El papá (o padrastro).", "el papá"),
        c("ambos", "Ambos padres", "Mamá y papá, o «los padres».", "ambos padres", True),
        cat("yo", "Quien responde", "Dice «yo» sin aclarar si es la mamá, el papá u otro.",
            f"manifestó que cuida a {objeto}", f"manifestaron que cuidan a {objeto}", por_sexo=True),
        c("pareja", "Pareja de quien responde", "Esposo(a) o pareja, sin aclarar si es mamá o papá.", "su pareja"),
        c("abuelos", "Abuelos y abuelas", "Abuelos o abuelas.", "los abuelos", True),
        c("otros_familiares", "Otros familiares", "Hijos, hermanos, tíos u otros parientes.", "otros familiares", True),
        cat("todos", "Toda la familia", "Todos o entre todos.", f"manifestó que entre todos cuidan a {objeto}",
            f"manifestaron que entre todos cuidan a {objeto}"),
        c("institucion", "Institución o persona contratada", "Jardín, colegio, hogar, empleada u otra persona no familiar.",
          "una institución o persona contratada"),
        cat("ellos_mismos", "Se cuidan solos", "Esas personas se cuidan a sí mismas, o nadie las cuida.",
            f"manifestó que {objeto} se cuidan solos", f"manifestaron que {objeto} se cuidan solos"),
        cat("no_aplica", "No aplica", "No hay personas de ese grupo en la familia.",
            "manifestó que en su familia no hay", "manifestaron que en su familia no hay", sola=True),
        cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
    ]


_R_CUIDADORES = [
    "«Mamá» y «papá» son quienes la respuesta nombra así. Si dice «yo», use «yo»: no suponga si es mamá o papá.",
    "Si nombra a mamá y papá juntos, use solo «ambos».",
    "«Mi hermano», «mi tía», «la hija» van en «otros_familiares». «Nadie» o «no hay» porque no existe ese grupo va en «no_aplica».",
]

_ACUERDAN = [
    cat("dialogo", "Se dialoga o se acuerda", "Hablan, se ponen de acuerdo o deciden en conjunto.",
        "manifestó que se dialoga o se acuerda", "manifestaron que se dialoga o se acuerda"),
    cat("asumio", "Se asumió", "Alguien lo tomó por su cuenta, por amor, costumbre o porque «así es».",
        "manifestó que se asumió", "manifestaron que se asumió"),
    cat("toco", "Le tocó", "Alguien lo hace por obligación o porque no había nadie más.",
        "manifestó que le tocó a alguien", "manifestaron que le tocó a alguien"),
    cat("turnos", "Se turnan o según el tiempo", "Se reparten, se turnan o cuida quien tenga tiempo.",
        "manifestó que se turnan o según el tiempo", "manifestaron que se turnan o según el tiempo"),
    cat("sin_acuerdo", "No hay acuerdo", "Dice que no acuerdan o no lo hablan, sin explicar más.",
        "manifestó que no hay acuerdo", "manifestaron que no hay acuerdo"),
    cat("no_aplica", "No aplica", "Dice que no hay a quién cuidar o vive sola(o).",
        "manifestó que no aplica en su familia", "manifestaron que no aplica en su familia", sola=True),
    cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
]


def _responsable():
    def c(clave, nombre, definicion, quien, **extra):
        return cat(clave, nombre, definicion, f"manifestó que la mayor responsabilidad la asume {quien}",
                   f"manifestaron que la mayor responsabilidad la asume {quien}", **extra)
    return [
        c("mama", "Mamá", "La mamá (o madrastra).", "la mamá"),
        c("papa", "Papá", "El papá (o padrastro).", "el papá"),
        cat("ambos", "Ambos padres", "Mamá y papá por igual.", "manifestó que la asumen ambos padres", "manifestaron que la asumen ambos padres"),
        cat("yo", "Quien responde", "Dice «yo».", "manifestó que es quien asume la mayor responsabilidad",
            "manifestaron que son quienes asumen la mayor responsabilidad", por_sexo=True),
        c("pareja", "Pareja de quien responde", "Esposo(a) o pareja, sin aclarar si es mamá o papá.", "su pareja"),
        cat("abuelos", "Abuelos y abuelas", "Abuelos o abuelas.", "manifestó que la asumen los abuelos", "manifestaron que la asumen los abuelos"),
        cat("otros_familiares", "Otros familiares", "Hijos, hermanos, tíos u otros parientes.",
            "manifestó que la asumen otros familiares", "manifestaron que la asumen otros familiares"),
        c("mujeres", "Las mujeres", "Dice «las mujeres» sin nombrar a una en particular.", "las mujeres de la familia"),
        cat("compartido", "Compartido", "Todos o por igual.", "manifestó que es compartida", "manifestaron que es compartida", sola=True),
        c("institucion", "Institución o persona contratada", "Institución u otra persona no familiar.", "una institución o persona contratada"),
        cat("no_aplica", "No aplica", "No hay tareas de cuidado o nadie.", "manifestó que no aplica", "manifestaron que no aplica", sola=True),
        cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
    ]


def _apoyos(verbo_uno, verbo_varios, ninguno):
    def c(clave, nombre, definicion, de):
        return cat(clave, nombre, definicion, f"{verbo_uno} {de}", f"{verbo_varios} {de}")
    return [
        c("familia", "Familia", "Familiares, vivan o no en la casa.", "de familiares"),
        c("vecinos", "Vecinos y comunidad", "Vecinos, amistades o la comunidad.", "de vecinos, amistades o comunidad"),
        c("instituciones", "Instituciones", "Colegio, universidad, salud, trabajo, alcaldía, ICBF u otras entidades.", "de instituciones"),
        c("programas", "Programas sociales", "Familias en Acción, Renta Ciudadana, Colombia Mayor, subsidios.", "de programas sociales"),
        c("iglesia", "Iglesia y fe", "Iglesia, grupo religioso o Dios.", "de la iglesia o la fe"),
        cat("ninguno", "Ninguno", "Dice que no o que nadie.", ninguno[0], ninguno[1], sola=True),
        cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
    ]


# ---------------------------------- decisiones ----------------------------------

def _decisiones(tema, no_aplica=None):
    def q(clave, nombre, definicion, quien, plural=False, **extra):
        v = "deciden" if plural else "decide"
        t = f"{v} {quien} sobre {tema}"
        return cat(clave, nombre, definicion, f"manifestó que {t}", f"manifestaron que {t}", grupo="Quién decide", **extra)
    # (nombre, definición, frase en singular, en plural)
    no_aplica = no_aplica or ("No aplica", "Dice que eso no se hace o no existe en su familia.",
                              "manifestó que no aplica en su familia", "manifestaron que no aplica en su familia")
    return [
        q("mujer", "Una mujer", "Una mujer: mamá, esposa, abuela, hija…", "una mujer"),
        q("hombre", "Un hombre", "Un hombre: papá, esposo, abuelo, hijo…", "un hombre"),
        q("yo", "Quien responde", "Dice «yo» o «decido yo».", "quien responde", por_sexo=True),
        q("pareja", "La pareja", "Los dos: mamá y papá, o la pareja.", "la pareja"),
        q("toda", "Toda la familia", "Todos, entre todos o en familia.", "toda la familia"),
        q("otra_persona", "Otra persona", "Otra persona, o «quien…» sin saber si es hombre o mujer.", "otra persona"),
        cat("dialoga", "Se dialoga", "Se habla, se acuerda o se consulta.", f"manifestó que se dialoga sobre {tema}",
            f"manifestaron que se dialoga sobre {tema}", grupo="Cómo se decide"),
        cat("una_sola", "Decide una sola persona", "Una persona decide sin consultar, o se nombra solo a una y no se habla de acuerdo.",
            f"manifestó que decide una sola persona sobre {tema}", f"manifestaron que decide una sola persona sobre {tema}", grupo="Cómo se decide"),
        cat("no_aplica", *no_aplica, grupo="Otras", sola=True),
        cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta", grupo="Otras"),
    ]


_R_DECISIONES = [
    "Elija al menos una de «quién decide» (mujer, hombre, yo, pareja, toda, otra_persona) y, si se sabe, una de «cómo» "
    "(dialoga o una_sola). Puede combinar varias de «quién».",
    "«Lo decide el esposo, pero lo dialogan» va en «hombre» y «dialoga».",
    "«Mi mamá» va en «mujer»; «mi papá» en «hombre»; «mis papás», «los dos» o «mi esposo y yo» solo en «pareja». «Yo» siempre va en «yo»: no suponga si es hombre o mujer.",
    "Si nombra a una sola persona (también «yo») y no dice que lo hablan, ponga además «una_sola».",
    "«dialoga» y «una_sola» no van juntas. Si deciden varios sin decir cómo, no ponga ninguna de las dos.",
]

_D = "Cuéntenos quién decide y cómo se ponen de acuerdo en "

# ---------------------------------- prospectiva ----------------------------------
# Categorías armadas a partir de lo que respondieron las familias (diciembre de 2026).

def _imagina(clave, nombre, definicion, como, **extra):
    return cat(clave, nombre, definicion, f"se imagina a su familia {como}", f"se imaginan a su familia {como}", **extra)


_FUTURO = [
    _imagina("unida", "Unida", "Más unida, junta, con mejores relaciones o más tiempo compartido.", "unida"),
    _imagina("economia", "Estabilidad económica", "Con mejor economía, sin depender de otros, sin pasar necesidades.",
             "con estabilidad económica"),
    _imagina("vivienda", "Vivienda propia", "Con casa o apartamento propio, o con la casa terminada.", "con vivienda propia"),
    _imagina("estudios", "Estudios y profesión", "Integrantes graduados, estudiando, profesionales o terminando el colegio.",
             "con integrantes estudiando o graduados"),
    _imagina("trabajo", "Trabajo o negocio propio", "Con empleo, mejor trabajo, empresa, tienda u otro negocio.",
             "con trabajo o negocio propio"),
    _imagina("salud", "Con salud y con vida", "Que todos tengan salud, que sigan vivos, que nadie falte.", "con salud y con vida"),
    _imagina("bienestar", "Feliz y tranquila", "Felicidad, tranquilidad, amor, calma, menos preocupaciones.", "feliz y tranquila"),
    _imagina("progreso", "Saliendo adelante", "Progresando, prosperando, saliendo adelante o con metas cumplidas, sin más detalle.",
             "saliendo adelante"),
    _imagina("independencia", "Integrantes independientes", "Alguien se independiza, se va de la casa o forma su propio hogar.",
             "con integrantes que se independizan"),
    _imagina("crece", "Más integrantes", "Llegan hijos, nietos, parejas u otras personas; la familia crece.", "con más integrantes"),
    _imagina("cuidado", "Cuidándose entre sí", "Apoyando o cuidando a padres, mayores, hermanos u otros integrantes.",
             "cuidándose entre sí"),
    _imagina("otro_lugar", "Viviendo en otro lugar", "En otro barrio, municipio, ciudad o país.", "viviendo en otro lugar"),
    _imagina("igual", "Igual que ahora", "Seguir como están, sin cambios.", "igual que ahora", sola=True),
    _imagina("distanciada", "Distanciada o dividida", "Más separada, dividida o distante.", "distanciada o dividida"),
    cat("no_proyecta", "No se proyecta", "Dice que no se imagina el futuro o que vive el presente.",
        "no se proyecta a futuro", "no se proyectan a futuro", sola=True),
    cat("otra", "Otra", "No cabe en las anteriores.", "dio otra respuesta", "dieron otra respuesta"),
]
_R_FUTURO = [
    "Lo que la persona desea («ojalá», «quisiera», «espero») cuenta igual que lo que predice.",
    "Ponga todas las que nombre: «unidos, con casa propia y yo graduada» va en «unida», «vivienda» y «estudios».",
    "«Salir adelante», «progresar» o «cumplir metas» van en «progreso» solo si no dice en qué; si lo dice, use esas categorías.",
    "«Igual que ahora» es solo cuando dice que seguirán como están; «seguir unidos como ahora» va en «unida».",
]

PREGUNTAS_TEXTO: list[dict] = [
    pregunta("movilidad", "r1b", "Si en los últimos 5 años llegaron o salieron personas, ¿qué ha pasado en su familia?",
             "Movilidad y vidas vinculadas", "Movilidad", "apoyos", _MOVILIDAD, marcas=[_VIDAS],
             reglas=["Marque «vidas_vinculadas» solo si el vínculo a la distancia está dicho (hablan, envían dinero, apoyan)."]),

    pregunta("a_quien_cuido", "r3a", "¿A quién cuido?", "A quién cuidan", "Cuidado", "cuidado", _A_QUIEN),
    pregunta("como_cuido", "r3b", "¿Cómo cuido?", "Cómo cuidan: directo e indirecto", "Cuidado", "cuidado", _COMO,
             marcas=_COMO_ACCIONES, reglas=["Marque cada acción nombrada en la respuesta; ninguna si no nombra acciones."]),
    pregunta("quien_me_cuida", "r3c", "¿Quién me cuida?", "Quién cuida a las personas entrevistadas", "Cuidado", "cuidado", _QUIEN_ME),
    pregunta("como_me_cuido", "r3d", "¿Cómo me cuido?", "Prácticas de autocuidado", "Cuidado", "cuidado", _COMO_ME,
             marcas=_COMO_ME_ACCIONES, reglas=["Marque cada acción nombrada en la respuesta; ninguna si no nombra acciones."]),

    pregunta("cuida_ninos", "r4a", "¿Quién cuida a los niños y las niñas?", "Quién cuida a los niños y las niñas",
             "Cuidado", "cuidadores", _cuidadores("los niños y niñas"), reglas=_R_CUIDADORES),
    pregunta("cuida_jovenes", "r4b", "¿Quién cuida a los jóvenes?", "Quién cuida a los jóvenes",
             "Cuidado", "cuidadores", _cuidadores("los jóvenes"), reglas=_R_CUIDADORES),
    pregunta("cuida_mayores", "r4c", "¿Quién cuida a los adultos mayores?", "Quién cuida a los adultos mayores",
             "Cuidado", "cuidadores", _cuidadores("los adultos mayores"), reglas=_R_CUIDADORES),
    pregunta("cuida_discapacidad", "r4d", "¿Quién cuida a los integrantes con discapacidad?",
             "Quién cuida a los integrantes con discapacidad", "Cuidado", "cuidadores",
             _cuidadores("los integrantes con discapacidad"), reglas=_R_CUIDADORES),
    pregunta("acuerdan", "r5a", "¿Cómo acuerdan quién cuida?", "Cómo acuerdan quién cuida", "Cuidado", "cuidadores", _ACUERDAN),
    pregunta("responsable", "r5b", "¿Quién suele asumir mayores responsabilidades en las tareas de cuidado?",
             "Quién asume mayores responsabilidades", "Cuidado", "cuidadores", _responsable(),
             reglas=["Si dice «yo», use «yo»: no suponga si es mamá o papá.",
                     "Si nombra a varias personas y no dice que sea por igual, ponga cada una; no use «compartido»."]),
    pregunta("apoyo_cuidado", "r5c", "¿Reciben apoyo de familiares, instituciones o comunidad para el cuidado de algún "
             "integrante de la familia?", "Apoyos para el cuidado", "Cuidado", "apoyos",
             _apoyos("recibe apoyo", "reciben apoyo", ("no recibe apoyo", "no reciben apoyo")), marcas=[_VIDAS],
             reglas=["Si dice solo «sí» sin decir de quién, use «otra»."]),

    pregunta("dec_vacaciones", "r6a", _D + "las vacaciones.", "Las vacaciones", "Decisiones", "decisiones",
             _decisiones("las vacaciones", ("No pueden sacar vacaciones",
                                            "Dice que en su familia no salen, no pueden salir o no tienen vacaciones.",
                                            "manifestó que no pueden sacar vacaciones",
                                            "manifestaron que no pueden sacar vacaciones")),
             unidad="familias", reglas=_R_DECISIONES),
    *[pregunta(k, c, _D + t + ".", n, "Decisiones", "decisiones", _decisiones(t), unidad="familias", reglas=_R_DECISIONES)
      for k, c, t, n in (
          ("dec_mercado", "r6b", "la compra del mercado", "La compra del mercado"),
          ("dec_permisos", "r6c", "los permisos", "Los permisos"),
          ("dec_dinero", "r6d", "la distribución del dinero", "La distribución del dinero"),
          ("dec_tareas", "r6e", "las tareas domésticas", "Las tareas domésticas"),
          ("dec_inversiones", "r6f", "las inversiones", "Las inversiones"))],

    pregunta("fundamentales", "r7a", "Además de las personas que viven en este hogar, ¿quiénes o qué espacios han sido "
             "fundamentales para que su familia salga adelante?", "Personas y espacios fundamentales", "Apoyos", "apoyos",
             _apoyos("manifestó que ha sido fundamental el apoyo", "manifestaron que ha sido fundamental el apoyo",
                     ("no nombró apoyos fundamentales", "no nombraron apoyos fundamentales")), marcas=[_VIDAS]),

    pregunta("futuro", "r8a", "Pensando en el futuro, ¿cómo imagina a su familia en 5 años?",
             "Prospectiva: cómo se ven las familias en el futuro", "Prospectiva", "futuro", _FUTURO, reglas=_R_FUTURO),
]
LOTES = list(dict.fromkeys(p["lote"] for p in PREGUNTAS_TEXTO))
