export type ArticleBlock = { type: "p"; text: string } | { type: "ul"; items: string[] };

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

/** Entirely fictional content about taking part in a fashion week as a brand or designer. */
const ARTICLES: Article[] = [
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
    readMinutes: 3,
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
        id: "montaje-del-showroom",
        heading: "Montaje del showroom",
        blocks: [
          p("El montaje se realiza en los dos días previos a la apertura. Recibirás tu franja horaria por correo con al menos dos semanas de anticipación."),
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
    ],
    sources: [],
  },
  {
    slug: "logistica-de-colecciones",
    title: "Logística y transporte de tus colecciones",
    excerpt: "Cómo coordinar el traslado, el empaque y el seguro de tus prendas y muestras hacia el recinto.",
    intro:
      "Llevar una colección completa al evento exige orden. Estas recomendaciones te ayudarán a organizar el transporte, proteger tus prendas y saber en todo momento dónde está cada referencia.",
    date: "2026-08-21",
    category: "Logística",
    readMinutes: 4,
    cover: {
      src: "/covers/logistica-de-colecciones.svg",
      alt: "Ilustración de un camión de reparto junto a un perchero rodante con fundas de ropa y cajas marcadas con un gancho, con una ruta punteada y pines de ubicación en tonos verde azulado",
    },
    sections: [
      {
        id: "planeacion",
        heading: "Planeación del traslado",
        blocks: [
          p("Empieza por un inventario de todo lo que viajará: prendas de pasarela, muestras para el showroom, accesorios, percheros y material de exhibición. Con esos datos podrás pedir cotizaciones comparables."),
          p("Reserva el transporte con al menos cuatro semanas de anticipación. Durante la semana del evento, los vehículos con percheros internos se agotan rápido."),
          ul("Inventario por referencia, talla y color", "Fecha de salida y de llegada al recinto", "Separación entre looks de pasarela y muestras de venta"),
        ],
      },
      {
        id: "empaque",
        heading: "Empaque adecuado",
        blocks: [
          p("Transporta las prendas colgadas, en fundas transpirables y con el gancho definitivo. Así llegan sin arrugas y se reduce el tiempo de vaporizado."),
          p("Los accesorios, el calzado y las piezas con aplicaciones viajan en cajas rígidas con separadores. Marca cada caja con el nombre de la marca, su contenido y un código que coincida con tu inventario."),
        ],
      },
      {
        id: "seguros-y-documentos",
        heading: "Seguros y documentación de viaje",
        blocks: [
          p("Verifica que tu póliza cubra las prendas durante el traslado y la permanencia en el recinto. Declara valores con base en tus costos de producción o en tu lista de precios."),
          p("Cada envío debe llevar una lista de empaque, una copia del inventario y el contacto de la persona responsable. Si la colección llega desde otra ciudad o del exterior, confirma con anticipación los tiempos de transporte y los trámites aduaneros."),
          ul("Lista de empaque por caja o perchero", "Copia de la póliza de seguro", "Acta de salida firmada con fotografías"),
        ],
      },
      {
        id: "recepcion",
        heading: "Recepción y bodega en el recinto",
        blocks: [
          p("A la llegada, un coordinador verificará contigo el estado de cada caja y perchero. Anota cualquier novedad en el acta de recepción."),
          p("Las prendas de pasarela pasan directo a backstage y las muestras al showroom. Si usas la bodega común, rotula todo con el nombre de la marca y el número de espacio; el personal solo entrega materiales a quien figure en la autorización."),
        ],
      },
      {
        id: "retorno",
        heading: "Retorno de la colección",
        blocks: [
          p("Programa el transporte de regreso desde antes del evento. Los muelles se saturan al final, y quienes llegan sin cita pueden esperar varias horas para cargar."),
          p("Antes de cerrar cada caja, cuenta las prendas contra el inventario de ingreso. Si dejaste muestras con compradores o con prensa, registra quién las tiene y la fecha acordada de devolución."),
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
          p("Usa las etiquetas oficiales de BFW y menciona a tu equipo creativo. Programa publicaciones para los días previos y comparte backstage, fittings y detalles de las prendas en vivo."),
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
