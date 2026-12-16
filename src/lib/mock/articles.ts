export type ArticleDocument = { title: string; href: string };

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "docs"; items: ArticleDocument[] };

export type ArticleSection = {
  id: string;
  heading: string;
  blocks: ArticleBlock[];
};

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  intro: string;
  /** ISO date. */
  date: string;
  category: string;
  readMinutes: number;
  cover: { src: string; alt: string };
  sections: ArticleSection[];
  sources: { title: string; href: string }[];
};

const p = (text: string): ArticleBlock => ({ type: "p", text });
const ul = (...items: string[]): ArticleBlock => ({ type: "ul", items });
const docs = (...items: ArticleDocument[]): ArticleBlock => ({ type: "docs", items });

/** Sample PDFs in `public/lineamientos`: replace each file with the official one, keeping its name. */
const EXHIBITOR_MANUAL: ArticleDocument = {
  title: "Manual del expositor",
  href: "/lineamientos/manual-del-expositor.pdf",
};

/** Entirely fictional content about taking part in a fashion week as a brand or designer. */
const ARTICLES: Article[] = [
  {
    slug: "concept-store",
    title: "Concept Store: todo lo que necesitas saber para tu participación",
    excerpt: "Cómo funciona la tienda de BFW, qué productos recibe y qué pasos seguir para que tu marca llegue a sus percheros y vitrinas.",
    intro:
      "El Concept Store es la tienda de BFW: un espacio de venta al público donde una selección de marcas participantes exhibe y vende sus productos durante todo el evento. Es la oportunidad de que asistentes, prensa y compradores se lleven tu marca a casa, y de ver en tiempo real cómo responde el público a tu colección.",
    date: "2026-10-06",
    category: "Concept Store",
    readMinutes: 5,
    cover: {
      src: "/covers/concept-store.svg",
      alt: "Ilustración de una tienda conceptual con un perchero de prendas, una estantería con bolsos, prendas dobladas y zapatos, un mostrador con una bolsa de compras y una etiqueta de precio en tonos verde esmeralda",
    },
    sections: [
      {
        id: "que-es",
        heading: "Qué es el Concept Store",
        blocks: [
          p("El Concept Store reúne en un solo espacio prendas, accesorios y objetos de las marcas participantes, con una curaduría que cuida la coherencia visual y la variedad de precios. Está abierto al público durante todas las jornadas de BFW y lo atiende un equipo de ventas de la organización."),
          p("Para tu marca es una vitrina complementaria al showroom: mientras el showroom se enfoca en compradores mayoristas, el Concept Store vende al detal y te muestra de primera mano qué piezas despiertan más interés en el público final."),
        ],
      },
      {
        id: "como-participar",
        heading: "Cómo participar",
        blocks: [
          p("La participación es opcional y se solicita desde tu espacio privado hasta seis semanas antes del evento. Indica qué líneas de producto te interesa vender y adjunta un listado preliminar de referencias con fotografías."),
          p("Un comité de curaduría revisa las solicitudes y define con cada marca la selección final. Busca un equilibrio entre las piezas protagonistas de la temporada y productos de entrada que roten con facilidad."),
          ul("Listado preliminar de referencias con foto, tallas y precio", "Breve descripción de la marca y de la colección", "Cantidad disponible por referencia", "Persona de contacto para inventario y ventas"),
        ],
      },
      {
        id: "consignacion",
        heading: "Modelo de consignación",
        blocks: [
          p("El Concept Store funciona bajo consignación: tu marca entrega el producto, la organización lo exhibe y lo vende, y al cierre se liquidan las unidades vendidas. Las unidades que no se vendan regresan a tu marca."),
          p("Las condiciones comerciales, incluido el porcentaje de comisión, se detallan en el acuerdo de consignación que firmarás antes de entregar el inventario. Léelo con calma y resuelve tus dudas con el equipo del Concept Store antes de firmarlo."),
        ],
      },
      {
        id: "precios-y-etiquetado",
        heading: "Precios y etiquetado",
        blocks: [
          p("Cada unidad debe llegar etiquetada con el nombre de la marca, la referencia, la talla, el color y el precio de venta al público con impuestos incluidos. Mantén el mismo precio que manejas en tus demás canales de venta."),
          p("Usa un código de referencia único que coincida con el listado aprobado. Así el equipo de ventas registra cada venta sin errores y tus reportes cuadran con tu inventario."),
          ul("Etiqueta colgante con referencia, talla y precio", "Precio final con impuestos incluidos", "Código igual al del listado aprobado", "Empaque o bolsa de marca, si cuentas con uno"),
        ],
      },
      {
        id: "entrega-de-inventario",
        heading: "Entrega del inventario",
        blocks: [
          p("El inventario se entrega durante los días de montaje, en la franja horaria que te asignemos. El equipo del Concept Store cuenta las unidades contigo y ambos firman un acta de recepción."),
          p("Lleva las prendas colgadas, con sus ganchos, y los accesorios en cajas rotuladas con el nombre de la marca. Si una referencia llega con defectos o sin etiqueta, quedará fuera de la exhibición hasta que se corrija."),
        ],
      },
      {
        id: "ventas-y-liquidacion",
        heading: "Reportes de venta y liquidación",
        blocks: [
          p("Al cierre de cada jornada recibirás en tu espacio privado un reporte con las unidades vendidas por referencia. Si una pieza se agota, puedes reponerla antes de la apertura del día siguiente, previa coordinación con el equipo."),
          p("Tras el desmontaje se hace el conteo final, se devuelven las unidades no vendidas y se emite la liquidación. El pago se realiza en las semanas siguientes al cierre, según los plazos del acuerdo de consignación."),
          ul("Reporte diario de ventas por referencia", "Reposición antes de la apertura de cada jornada", "Conteo final y devolución del inventario no vendido", "Liquidación según el acuerdo firmado"),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos de participación",
        blocks: [
          p("Estos lineamientos aplican a todas las marcas que venden en el Concept Store. Al firmar el acuerdo de consignación, tu marca acepta cumplirlos durante todo el evento."),
          ul(
            "Vender solo las referencias aprobadas por el comité de curaduría",
            "Mantener el precio acordado durante todas las jornadas",
            "Coordinar con el equipo de la tienda cualquier cambio en la exhibición",
            "Retirar el inventario no vendido en la franja de desmontaje asignada",
          ),
          p("El documento completo detalla cada punto, junto con las condiciones de exhibición y devolución."),
          docs({ title: "Lineamientos del Concept Store", href: "/lineamientos/concept-store.pdf" }),
        ],
      },
      {
        id: "manual-del-expositor",
        heading: "Manual del expositor",
        blocks: [
          p("El manual reúne las normas generales del recinto: accesos, acreditaciones, montaje y desmontaje. Compártelo con la persona que entregará el inventario y con quien esté de contacto durante el evento."),
          ul(
            "Accesos y acreditación del equipo",
            "Horarios de carga y descarga",
            "Entrega y retiro de mercancía",
          ),
          docs(EXHIBITOR_MANUAL),
        ],
      },
    ],
    sources: [],
  },
  {
    slug: "inmersion",
    title: "Inmersión: postula tu marca en el espacio conceptual de BFW",
    excerpt: "Qué es Inmersión, qué busca el comité curatorial y cómo preparar una postulación sólida para el espacio conceptual de BFW.",
    intro:
      "Inmersión es el espacio conceptual de BFW: un recorrido en el que un grupo reducido de marcas presenta su universo creativo a través de instalaciones, objetos, sonido y luz. Más que exhibir prendas, se trata de contar la idea que hay detrás de ellas.",
    date: "2026-09-29",
    category: "Convocatoria",
    readMinutes: 5,
    cover: {
      src: "/covers/inmersion.svg",
      alt: "Ilustración de un espacio inmersivo con arcos de luz que se pierden en perspectiva, un vestido suspendido sobre un pedestal bajo un haz de luz, proyecciones de formas orgánicas y la silueta de una visitante en tonos cian",
    },
    sections: [
      {
        id: "que-es-inmersion",
        heading: "Qué es Inmersión",
        blocks: [
          p("Inmersión ocupa un área independiente dentro del recinto, diseñada como una secuencia de ambientes. Cada marca seleccionada recibe un módulo para desarrollar una instalación que dialogue con su colección y con el concepto general de la edición."),
          p("El público recorre el espacio a su ritmo. Por eso, cada propuesta debe comunicarse sola, sin depender de un vendedor ni de textos extensos."),
        ],
      },
      {
        id: "quien-puede-postularse",
        heading: "Quién puede postularse",
        blocks: [
          p("Pueden postularse las marcas y los diseñadores inscritos en BFW que tengan una propuesta con un concepto claro: una colección de la temporada, una cápsula especial o una investigación en curso sobre materiales y procesos."),
          ul("Marcas y diseñadores con participación confirmada en BFW", "Propuestas individuales o colaboraciones entre dos marcas", "Proyectos que puedan montarse y desmontarse en los tiempos del evento"),
        ],
      },
      {
        id: "que-busca-el-comite",
        heading: "Qué busca el comité curatorial",
        blocks: [
          p("El comité evalúa cada propuesta por su coherencia conceptual, su capacidad de generar una experiencia para el visitante y su viabilidad técnica. También valora el trabajo con oficios, materiales locales y procesos responsables."),
          p("No se buscan montajes costosos, sino ideas claras y bien ejecutadas. Una instalación sencilla, con una narrativa precisa, puede tener más fuerza que una de gran escala."),
          ul("Concepto: una idea central que se entienda durante el recorrido", "Experiencia: cómo vive el visitante tu propuesta", "Viabilidad: montaje, materiales y presupuesto realistas", "Coherencia con la colección y con la identidad de la marca"),
        ],
      },
      {
        id: "pasos-para-postularte",
        heading: "Pasos para postularte",
        blocks: [
          p("La postulación se hace desde tu espacio privado, en la sección de convocatorias. Puedes guardar un borrador y completarlo por partes antes de la fecha de cierre."),
          ul(
            "Completa el formulario con los datos de la marca y de la persona responsable del proyecto",
            "Escribe una memoria conceptual de máximo una página",
            "Adjunta bocetos, renders o referencias visuales del montaje",
            "Describe materiales y necesidades eléctricas y de iluminación",
            "Incluye un presupuesto estimado y el cronograma de producción",
          ),
          p("Revisa que los archivos estén en PDF o en formatos de imagen comunes y que cada uno lleve el nombre de tu marca."),
        ],
      },
      {
        id: "seleccion-y-resultados",
        heading: "Selección y resultados",
        blocks: [
          p("Las postulaciones cierran ocho semanas antes del evento. En las dos semanas siguientes, el comité revisa las propuestas y puede pedir una conversación breve con algunas marcas para aclarar detalles."),
          p("Los resultados se comunican por correo y en tu espacio privado unas seis semanas antes de BFW. Las marcas seleccionadas reciben las especificaciones técnicas del módulo y el acompañamiento del equipo de producción para ajustar su proyecto."),
          ul("Cierre de postulaciones: ocho semanas antes del evento", "Publicación de resultados: seis semanas antes", "Montaje del espacio: tres días antes de la apertura"),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos de participación",
        blocks: [
          p("Si tu propuesta es seleccionada, estos lineamientos te ayudarán a desarrollarla sin sorpresas. Tenlos en cuenta desde el boceto: varios influyen en los materiales, el presupuesto y los tiempos de producción."),
          ul(
            "Respetar los límites y la altura del módulo asignado",
            "Usar materiales estables, seguros para el público y de baja combustión",
            "Mantener el sonido en un nivel que no interfiera con los módulos vecinos",
            "Dejar libres las rutas de circulación y las salidas de emergencia",
            "Designar a una persona responsable de la instalación en cada jornada",
          ),
          p("Cualquier cambio al proyecto aprobado debe consultarse con el equipo de producción antes del montaje."),
          docs({ title: "Lineamientos de Inmersión", href: "/lineamientos/inmersion.pdf" }),
        ],
      },
      {
        id: "manual-del-expositor",
        heading: "Manual del expositor",
        blocks: [
          p("Además de los lineamientos del espacio conceptual, tu equipo debe cumplir las normas generales del recinto. Recuerda que el montaje de Inmersión empieza un día antes que el de los showrooms."),
          ul(
            "Acreditación del equipo de montaje",
            "Ingreso de materiales y herramientas",
            "Conexiones eléctricas y seguridad",
            "Desmontaje y entrega del espacio",
          ),
          docs(EXHIBITOR_MANUAL),
        ],
      },
    ],
    sources: [],
  },
  {
    slug: "dialogos-de-industria",
    title: "Diálogos de industria: conoce los pasos que debes seguir para postularte",
    excerpt: "Formatos, perfiles y materiales para proponer un panel, una conversación o un taller en el programa de charlas de BFW.",
    intro:
      "Diálogos de industria es el programa de conversaciones de BFW. Durante el evento, diseñadores, marcas, compradores, periodistas y especialistas comparten su experiencia sobre creación, negocio y futuro de la moda. Si tienes algo valioso que contar, puedes postularte como ponente.",
    date: "2026-09-22",
    category: "Convocatoria",
    readMinutes: 4,
    cover: {
      src: "/covers/dialogos-de-industria.svg",
      alt: "Ilustración de un escenario con dos sillones, una mesa baja, micrófonos de pie, un atril y una pantalla con un globo de diálogo, frente a filas de público vistas de espaldas, en tonos naranja",
    },
    sections: [
      {
        id: "el-programa",
        heading: "El programa",
        blocks: [
          p("Las sesiones se realizan en una sala dedicada dentro del recinto, en franjas de mañana y de tarde que no se cruzan con los desfiles principales. El público incluye marcas participantes, compradores, prensa, estudiantes y profesionales del sector."),
          p("Cada edición propone algunos ejes temáticos, como sostenibilidad y materiales, negocio y comercialización, comunicación digital, y oficio y diseño local. Las propuestas que se conectan con esos ejes tienen más posibilidades de ser seleccionadas."),
        ],
      },
      {
        id: "formatos",
        heading: "Formatos",
        blocks: [
          ul(
            "Panel: tres o cuatro participantes y una persona que modera, 45 minutos",
            "Conversación: dos voces en diálogo, 30 minutos",
            "Taller: sesión práctica con cupo limitado, hasta 90 minutos",
            "Charla breve: una persona presenta un caso o una idea, 20 minutos",
          ),
          p("Indica en tu postulación el formato que prefieres. El equipo de programación puede sugerirte otro si encaja mejor con la agenda o con tu tema."),
        ],
      },
      {
        id: "quien-puede-postularse",
        heading: "Quién puede postularse",
        blocks: [
          p("La convocatoria está abierta a los diseñadores y las marcas participantes, y a profesionales que ellos propongan, como su director creativo, un proveedor de materiales o un aliado comercial. Valoramos la diversidad de perfiles, regiones y trayectorias."),
          p("Si propones un panel, puedes sugerir a las demás personas participantes, pero su asistencia debe estar confirmada antes de enviar la postulación."),
        ],
      },
      {
        id: "pasos-para-postularte",
        heading: "Pasos para postularte",
        blocks: [
          ul(
            "Ingresa a la sección de convocatorias de tu espacio privado",
            "Elige el formato y el eje temático de tu propuesta",
            "Escribe un título y un resumen de máximo 200 palabras",
            "Agrega una semblanza breve y una foto de cada ponente",
            "Indica las necesidades técnicas: proyección, sonido o materiales para el taller",
          ),
          p("Puedes enviar hasta dos propuestas por marca. Si envías dos, indica cuál es tu prioridad."),
        ],
      },
      {
        id: "fechas-y-seleccion",
        heading: "Fechas y selección",
        blocks: [
          p("Las postulaciones cierran siete semanas antes del evento. El equipo de programación revisa la pertinencia del tema, la claridad del resumen y el equilibrio de la agenda, y confirma a los ponentes seleccionados unas cinco semanas antes."),
          p("Las personas seleccionadas envían su presentación final dos semanas antes de BFW y asisten a una prueba técnica en la sala el día previo a su sesión."),
          ul("Cierre de postulaciones: siete semanas antes del evento", "Confirmación de ponentes: cinco semanas antes", "Entrega de presentaciones: dos semanas antes", "Prueba técnica: el día anterior a la sesión"),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos de participación",
        blocks: [
          p("Diálogos de industria es un espacio para compartir conocimiento, no para hacer publicidad. Estos lineamientos cuidan la calidad de las sesiones y el tiempo del público."),
          ul(
            "Centrar el contenido en la experiencia y no en la venta de productos",
            "Respetar la duración del formato asignado",
            "Citar las fuentes de los datos y contar con permiso para usar las imágenes",
            "Tratar con respeto al público y a las demás personas ponentes",
          ),
          p("Si una persona confirmada no puede asistir, avisa cuanto antes para buscar un reemplazo con el equipo de programación."),
          docs({ title: "Lineamientos de Diálogos de industria", href: "/lineamientos/dialogos-de-industria.pdf" }),
        ],
      },
      {
        id: "guia-para-ponentes",
        heading: "Guía para ponentes",
        blocks: [
          p("La guía te acompaña desde la confirmación hasta el día de tu sesión. Incluye recomendaciones para preparar la presentación y lo que debes tener listo para la prueba técnica."),
          ul(
            "Presentación en formato horizontal, con textos breves y legibles",
            "Copia de respaldo en PDF y videos guardados en el equipo",
            "Llegada a la sala al menos treinta minutos antes de la sesión",
            "Espacio final para preguntas del público",
          ),
          docs({ title: "Guía para ponentes", href: "/lineamientos/guia-para-ponentes.pdf" }),
        ],
      },
    ],
    sources: [],
  },
  {
    slug: "montaje-del-showroom",
    title: "Montaje de tu showroom: qué esperar y cómo prepararte",
    excerpt: "Horarios, accesos y recomendaciones para que el montaje de tu showroom salga sin contratiempos.",
    intro:
      "El montaje es la etapa más intensa antes de BFW. Con un plan claro, tu equipo puede dejar el showroom listo, con cada prenda en su lugar, antes de que lleguen los primeros compradores.",
    date: "2026-09-14",
    category: "Montaje",
    readMinutes: 4,
    cover: {
      src: "/covers/montaje-del-showroom.svg",
      alt: "Ilustración de un showroom en montaje: dos percheros con prendas en ganchos, un maniquí de costura, focos de riel, una vaporizadora de ropa y un espejo de cuerpo entero en tonos azules",
    },
    sections: [
      {
        id: "antes-de-llegar",
        heading: "Antes de llegar al recinto",
        blocks: [
          p("Confirma con tu equipo quién será la persona responsable del montaje y comparte sus datos con la organización. Solo podrán ingresar personas acreditadas."),
          p("Revisa las medidas finales de tu espacio y los puntos de conexión eléctrica disponibles. Cualquier cambio en el mobiliario o en la iluminación debe notificarse con al menos una semana de anticipación."),
          p("Define un plan de trabajo por horas. Saber quién arma los percheros, quién vaporiza y quién organiza el inventario evita que el equipo se estorbe en un espacio reducido."),
        ],
      },
      {
        id: "layout-del-showroom",
        heading: "Layout y exhibición de la colección",
        blocks: [
          p("Dibuja un plano sencillo con la ubicación de percheros, maniquíes, probador, mesa de pedidos y zona de almacenamiento. Organiza las prendas por historia o por cápsula, de modo que el comprador recorra la colección en el mismo orden en que la presentaste en pasarela."),
          p("Deja pasillos de al menos ochenta centímetros entre percheros. Así los visitantes pueden tocar las telas y revisar acabados con comodidad."),
          ul("Plano con cotas en centímetros", "Ubicación de enchufes para luces y vaporizadora", "Orden de las prendas por look o por cápsula", "Zona de atención, probador y bodega"),
        ],
      },
      {
        id: "dia-de-montaje",
        heading: "El día de montaje",
        blocks: [
          p("Los accesos de carga abren desde las seis de la mañana. Cada marca tiene una franja horaria asignada para evitar congestión en los muelles."),
          p("Ten a mano los siguientes elementos:"),
          ul("Acreditaciones del equipo", "Inventario de prendas por referencia y talla", "Ganchos, fundas, etiquetas y kit de costura", "Vaporizadora y extensiones eléctricas certificadas", "Contacto de la persona de producción"),
          p("Desempaca las prendas apenas llegues y cuélgalas para que se aireen. Vaporiza por tandas y deja para el final las piezas más delicadas, como sedas, tules y bordados."),
        ],
      },
      {
        id: "iluminacion-y-espejos",
        heading: "Iluminación, espejos y detalles finales",
        blocks: [
          p("La iluminación general del pabellón es neutra. Si tus colores o texturas necesitan luz adicional, solicita el servicio con anticipación y verifica que los focos no alteren el tono real de las telas."),
          p("Ubica un espejo de cuerpo entero cerca del probador y revisa que cada prenda tenga su etiqueta con referencia, tallas disponibles y precio mayorista."),
          ul("Orientar los focos hacia los percheros principales", "Probar pantallas o equipos de sonido", "Tomar fotografías del espacio terminado"),
        ],
      },
      {
        id: "desmontaje",
        heading: "Revisión final y desmontaje",
        blocks: [
          p("En la mañana de apertura, una persona de producción recorrerá cada showroom para verificar las normas básicas. Aprovecha esa visita para resolver dudas sobre iluminación, rotulación o electricidad."),
          p("El desmontaje comienza al cierre de la última jornada. Cuenta las prendas contra tu inventario antes de empacarlas, separa las muestras comprometidas con compradores y entrega el espacio limpio y sin residuos."),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos de montaje",
        blocks: [
          p("Estos lineamientos buscan que todas las marcas monten de forma segura y ordenada. El equipo de producción los verifica durante el montaje y en el recorrido de la mañana de apertura."),
          ul(
            "Montar solo dentro del área asignada, sin ocupar pasillos",
            "No perforar, pintar ni pegar elementos en muros y pisos del recinto",
            "Usar extensiones certificadas y no sobrecargar los puntos eléctricos",
            "Mantener despejados extintores, tableros y salidas de emergencia",
            "Retirar empaques y residuos antes de la apertura",
          ),
          p("Si necesitas una excepción, solicítala por escrito con al menos una semana de anticipación."),
          docs({ title: "Lineamientos de montaje del showroom", href: "/lineamientos/montaje-del-showroom.pdf" }),
        ],
      },
      {
        id: "manual-del-expositor",
        heading: "Manual del expositor",
        blocks: [
          p("Es el documento de consulta para todo tu equipo. Léelo antes de definir el plano del showroom y lleva una copia, impresa o en el celular, durante el montaje."),
          ul(
            "Accesos, muelles y franjas horarias",
            "Acreditación del personal",
            "Normas de montaje, iluminación y electricidad",
            "Desmontaje y entrega del espacio",
          ),
          docs(EXHIBITOR_MANUAL),
        ],
      },
    ],
    sources: [],
  },
  {
    slug: "fechas-clave",
    title: "Fechas clave de tu participación",
    excerpt: "Los hitos que no te puedes perder, desde la acreditación hasta el cierre de BFW.",
    intro:
      "Organizar tu participación es más fácil con un calendario a la vista. Aquí reunimos los hitos principales y lo que se espera de cada marca en cada etapa. Las fechas exactas se confirman por correo y en tu espacio privado.",
    date: "2026-09-02",
    category: "Información",
    readMinutes: 4,
    cover: { src: "/covers/fechas-clave.svg", alt: "Ilustración de un calendario con días resaltados, un reloj despertador y una línea de tiempo con hitos y una bandera" },
    sections: [
      {
        id: "documentos-y-acreditacion",
        heading: "Documentos y acreditación",
        blocks: [
          p("Completa la información de tu marca desde tu espacio privado y sube los archivos solicitados antes de la fecha límite: descripción de la marca, logos en alta resolución y el lookbook de la colección."),
          p("Las acreditaciones del equipo se cargan a más tardar tres semanas antes del evento. Incluye diseñadores, estilistas, vendedores y el personal de backstage que vaya a ingresar."),
          ul("Descripción de la marca y de la colección", "Logos y lookbook en alta resolución", "Listado del equipo para acreditar"),
        ],
      },
      {
        id: "convocatorias",
        heading: "Convocatorias: Inmersión, Diálogos de industria y Concept Store",
        blocks: [
          p("Si quieres participar en los programas especiales de BFW, ten en cuenta sus cierres. Las postulaciones se hacen desde tu espacio privado y cada programa tiene su propio proceso de selección."),
          ul(
            "Inmersión: postulaciones hasta ocho semanas antes del evento",
            "Diálogos de industria: postulaciones hasta siete semanas antes",
            "Concept Store: solicitud de participación hasta seis semanas antes",
            "Concept Store: entrega del inventario durante los días de montaje",
          ),
        ],
      },
      {
        id: "montaje-del-showroom",
        heading: "Montaje del showroom",
        blocks: [
          p("El montaje se realiza en los dos días previos a la apertura. Recibirás tu franja horaria por correo con al menos dos semanas de anticipación. Las marcas seleccionadas para Inmersión empiezan un día antes, con su propio cronograma."),
          p("El día anterior a la apertura se hacen pruebas de iluminación y de conexión eléctrica. Si usas pantallas o equipos especiales, avísanos para programar tu revisión."),
        ],
      },
      {
        id: "fittings-y-ensayos",
        heading: "Fittings y ensayos de pasarela",
        blocks: [
          p("Si tu marca desfila, el casting y los fittings con modelos se programan durante la semana previa. Lleva cada look completo, con accesorios y calzado, y una ficha con el orden de salida."),
          p("El ensayo general se hace el mismo día del desfile, unas horas antes. Allí se ajustan tiempos, música, luces y marcas en la pasarela con el equipo de producción."),
          ul("Fittings: semana previa al evento", "Entrega del orden de salida y la música: cinco días antes", "Ensayo general: el día del desfile"),
        ],
      },
      {
        id: "semana-de-desfiles",
        heading: "Desfiles y ruedas de negocio",
        blocks: [
          p("Durante BFW conviven los desfiles, el showroom y las ruedas de negocio con compradores nacionales e internacionales. Cada jornada tiene horarios y aforos distintos."),
          p("Las citas de las ruedas de negocio se agendan desde tu espacio privado y se confirman dos días antes. Te enviaremos el cronograma detallado unos días antes del inicio."),
        ],
      },
      {
        id: "cierre-y-balance",
        heading: "Desmontaje, cierre y balance",
        blocks: [
          p("Al terminar la última jornada comienza el desmontaje. Los horarios de salida se asignan por marca para mantener el orden en los muelles."),
          p("En las dos semanas siguientes recibirás una encuesta de satisfacción y un resumen con cifras generales de asistencia, prensa y citas comerciales. Tus respuestas nos ayudan a mejorar la siguiente edición."),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos generales de participación",
        blocks: [
          p("Cumplir los plazos permite que la organización prepare bien tu espacio, tus acreditaciones y tu agenda. Estos lineamientos aplican a todas las marcas y los diseñadores de BFW."),
          ul(
            "Enviar los documentos desde tu espacio privado antes de cada cierre",
            "Mantener actualizados los datos de la persona de contacto",
            "Informar a tiempo cualquier cambio en el equipo acreditado",
            "Respetar las franjas asignadas de montaje, ensayo y desmontaje",
          ),
          p("Los programas especiales tienen, además, sus propios lineamientos. Consúltalos antes de postularte."),
          docs(
            { title: "Lineamientos generales de participación", href: "/lineamientos/lineamientos-generales.pdf" },
            { title: "Lineamientos de Inmersión", href: "/lineamientos/inmersion.pdf" },
            { title: "Lineamientos de Diálogos de industria", href: "/lineamientos/dialogos-de-industria.pdf" },
            { title: "Lineamientos del Concept Store", href: "/lineamientos/concept-store.pdf" },
          ),
        ],
      },
      {
        id: "cronograma",
        heading: "Cronograma y manual del expositor",
        blocks: [
          p("Descarga el cronograma para compartirlo con tu equipo y consúltalo junto con el manual del expositor, que explica qué debes tener listo en cada etapa."),
          ul(
            "Cierres de convocatorias y entrega de documentos",
            "Montaje, pruebas y ensayos",
            "Jornadas de BFW, desmontaje y balance",
          ),
          docs({ title: "Cronograma de participación", href: "/lineamientos/cronograma-de-participacion.pdf" }, EXHIBITOR_MANUAL),
        ],
      },
    ],
    sources: [],
  },
  {
    slug: "pasarela-y-prensa",
    title: "Pasarela y prensa: cómo contar tu colección",
    excerpt: "Recursos y buenas prácticas para que tu desfile y tu colección lleguen a medios, creadores de contenido y compradores.",
    intro:
      "Tu colección también se comunica fuera de la pasarela. Con algunos recursos preparados a tiempo, tu desfile puede llegar a más medios, creadores de contenido y compradores.",
    date: "2026-08-05",
    category: "Comunicación",
    readMinutes: 4,
    cover: {
      src: "/covers/pasarela-y-prensa.svg",
      alt: "Ilustración de una pasarela en perspectiva con reflectores, la silueta de una modelo caminando, destellos de cámaras desde la zona de fotógrafos y una credencial de prensa en tonos morados",
    },
    sections: [
      {
        id: "concepto-de-coleccion",
        heading: "Define el concepto de tu colección",
        blocks: [
          p("Antes de producir contenido, resume en dos o tres ideas la inspiración, los materiales y la propuesta de tu colección. Repítelas con coherencia en la nota de prensa, el lookbook y las redes."),
          p("Aclara también qué quieres lograr con tu participación: visibilidad para la marca, nuevos puntos de venta o pedidos directos. Cada objetivo pide mensajes y canales distintos."),
        ],
      },
      {
        id: "kit-de-prensa",
        heading: "Kit de prensa y lookbook",
        blocks: [
          p("Prepara un documento breve con la historia de la marca, la descripción de la colección y una selección de looks en alta resolución. Los periodistas valoran material que puedan publicar sin reescribirlo."),
          ul("Nota de prensa de unas ciento cincuenta palabras", "Lookbook con créditos de fotografía, estilismo y modelos", "Ficha de cada look con materiales", "Datos de contacto de prensa"),
          p("Verifica que tienes autorización para difundir las imágenes y deja por escrito los usos permitidos con fotógrafos y modelos."),
        ],
      },
      {
        id: "dia-del-desfile",
        heading: "El día del desfile",
        blocks: [
          p("Designa a una persona de tu equipo para recibir a la prensa y otra para coordinar el backstage. Tener contactos fijos agiliza las entrevistas y evita contradicciones."),
          p("Al finalizar el desfile, ten listas las imágenes oficiales y una nota corta para enviar en las siguientes horas. Los medios publican rápido y priorizan a quien entrega material a tiempo."),
          ul("Lista de invitados y ubicación en primera fila", "Entrevistas breves en backstage", "Envío de fotografías oficiales el mismo día"),
        ],
      },
      {
        id: "redes-e-influenciadores",
        heading: "Redes sociales e influenciadores",
        blocks: [
          p("Usa las etiquetas oficiales de BFW y menciona a tu equipo creativo. Programa publicaciones para los días previos y comparte backstage, fittings y detalles de las prendas en vivo. Si participas en Inmersión o en Diálogos de industria, inclúyelos en tu plan: son contenidos que los medios buscan más allá del desfile."),
          p("Si invitas creadores de contenido, define con ellos de antemano qué esperas: asistencia al desfile, visita al showroom o una publicación específica. Acuerdos claros evitan malentendidos."),
        ],
      },
      {
        id: "medicion-de-resultados",
        heading: "Medición de resultados",
        blocks: [
          p("Define pocos indicadores sencillos, como alcance de las publicaciones, menciones en medios y contactos comerciales nuevos. Medir pocas cosas bien es mejor que registrar muchas sin criterio."),
          p("Una semana después del evento, reúne los datos en un documento breve y compáralos con tus objetivos. Esa lectura te servirá para planificar tu próxima temporada."),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos de pasarela",
        blocks: [
          p("Un desfile involucra a muchas personas en muy poco tiempo. Estos lineamientos ordenan el trabajo entre tu equipo, producción, modelos y prensa."),
          ul(
            "Entregar el orden de salida y la música cinco días antes",
            "Llegar al ensayo general con todos los looks completos",
            "Limitar el acceso a backstage al personal acreditado",
            "Contar con los derechos de uso de la música y de las imágenes",
            "Cuidar el bienestar y la privacidad de las modelos en los cambios",
          ),
          p("Las personas sin acreditación de backstage no podrán ingresar, aunque formen parte del equipo de la marca."),
          docs({ title: "Lineamientos de pasarela", href: "/lineamientos/pasarela.pdf" }),
        ],
      },
      {
        id: "guia-de-prensa",
        heading: "Guía de prensa e imagen",
        blocks: [
          p("La guía resume cómo presentar tu marca ante los medios y cómo usar el nombre y el logo de BFW en tus piezas de comunicación."),
          ul(
            "Estructura sugerida para la nota de prensa",
            "Formatos y créditos de las fotografías",
            "Menciones y etiquetas en redes sociales",
            "Uso correcto del logo de BFW",
          ),
          docs({ title: "Guía de prensa e imagen", href: "/lineamientos/guia-de-prensa.pdf" }),
        ],
      },
    ],
    sources: [],
  },
  {
    slug: "vender-en-bfw",
    title: "Vender en BFW: compradores, pedidos y seguimiento",
    excerpt: "Consejos para preparar tu lista de precios, tomar pedidos mayoristas y dar seguimiento a los compradores.",
    intro:
      "BFW es una vitrina comercial intensa. Llegar con precios claros, condiciones de pedido definidas y un proceso de seguimiento marca la diferencia entre un buen contacto y una venta.",
    date: "2026-07-18",
    category: "Ventas",
    readMinutes: 4,
    cover: {
      src: "/covers/vender-en-bfw.svg",
      alt: "Ilustración de un comprador frente a un perchero con prendas etiquetadas, una tableta con una hoja de pedido, un datáfono y una bolsa de compras en tonos vino",
    },
    sections: [
      {
        id: "propuesta-comercial",
        heading: "Prepara tu propuesta comercial",
        blocks: [
          p("Organiza el showroom con una lógica clara: por cápsula, por ocasión de uso o por línea de precio. Un recorrido ordenado ayuda al comprador a imaginar la colección en su tienda."),
          p("Incluye referencias de entrada, más fáciles de vender, junto a las piezas protagonistas del desfile. Suelen abrir la puerta a tiendas que aún no conocen tu marca."),
          p("Si tu marca está en el Concept Store, revisa sus reportes diarios de venta: muestran qué piezas atraen al público final y te dan argumentos concretos frente a los compradores."),
        ],
      },
      {
        id: "lista-de-precios",
        heading: "Lista de precios y condiciones",
        blocks: [
          p("Prepara una lista con precio mayorista y precio sugerido de venta al público para cada referencia. Indica si los valores incluyen impuestos y envío."),
          ul("Pedido mínimo por referencia o por monto", "Curva de tallas disponible", "Tiempos de producción y fechas de entrega", "Condiciones de pago y anticipo"),
        ],
      },
      {
        id: "citas-con-compradores",
        heading: "Citas con compradores",
        blocks: [
          p("Agenda tus citas de las ruedas de negocio con anticipación y revisa el perfil de cada comprador: tipo de tienda, ciudad y rango de precios. Así puedes mostrar primero lo que mejor encaja."),
          p("Ten muestras en varias tallas para que el comprador vea el calce en el probador o en una modelo de showroom. Anota sus comentarios sobre telas, colores y precios; esa información orienta tu siguiente temporada."),
        ],
      },
      {
        id: "pedidos-y-pagos",
        heading: "Toma de pedidos y pagos",
        blocks: [
          p("Registra cada pedido en una hoja de pedido con referencias, tallas, colores, cantidades y fecha de entrega. Envía una copia al comprador el mismo día para confirmar los datos."),
          p("Define los medios de pago que aceptarás para ventas directas en el showroom, como transferencia o tarjeta, y ten a mano tus datos de facturación."),
          ul("Hoja de pedido con firma del comprador", "Anticipo y saldo acordados por escrito", "Política de cambios y devoluciones"),
        ],
      },
      {
        id: "seguimiento",
        heading: "Seguimiento y balance comercial",
        blocks: [
          p("Escribe a tus contactos en la semana siguiente al evento. Un mensaje personalizado, con fotos de las referencias que les interesaron, suele funcionar mejor que un envío masivo."),
          p("Reúne pedidos, citas y contactos en un solo informe y compáralo con tus metas iniciales. Comparte los resultados con tu equipo de diseño y producción para planear la siguiente colección."),
        ],
      },
      {
        id: "lineamientos",
        heading: "Lineamientos comerciales",
        blocks: [
          p("Las relaciones comerciales en BFW se basan en información clara y en el cumplimiento de lo acordado. Estos lineamientos protegen tanto a tu marca como a los compradores."),
          ul(
            "Presentar precios y condiciones iguales para compradores del mismo perfil",
            "Asistir puntualmente a las citas confirmadas o cancelarlas con anticipación",
            "Dejar por escrito cantidades, plazos de entrega y formas de pago",
            "Proteger los datos personales de compradores y contactos",
          ),
          p("BFW facilita el encuentro, pero cada pedido es un acuerdo directo entre la marca y el comprador."),
          docs({ title: "Lineamientos comerciales", href: "/lineamientos/lineamientos-comerciales.pdf" }),
        ],
      },
      {
        id: "manual-del-expositor",
        heading: "Manual del expositor",
        blocks: [
          p("Consulta el manual para conocer las normas del showroom durante las jornadas de venta y planear la atención de tu equipo."),
          ul(
            "Acreditación del equipo de ventas",
            "Normas de uso del showroom",
            "Retiro de muestras y desmontaje",
          ),
          docs(EXHIBITOR_MANUAL),
        ],
      },
    ],
    sources: [],
  },
];

export function listArticles(): readonly Article[] {
  return ARTICLES;
}

export function listArticleSlugs(): string[] {
  return ARTICLES.map((a) => a.slug);
}

export function getArticleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatArticleDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}
