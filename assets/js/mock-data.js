/* ============================================================
   NEXUS — mock-data.js
   Datos ficticios: 24 noticias en 8 categorías
   ============================================================ */

const NOTICIAS = [
  {
    id: 1,
    slug: 'ia-generativa-revoluciona-educacion',
    titulo: 'La IA generativa revoluciona la educación superior en América Latina',
    categoria: 'Tecnología',
    autor: 'Carolina Mendoza',
    fecha: '2026-05-01',
    tiempoLectura: '6 min',
    descripcion: 'Universidades de la región implementan modelos de inteligencia artificial para personalizar el aprendizaje y reducir la deserción estudiantil en carreras STEM.',
    imagen: 'https://picsum.photos/seed/tech1/800/600',
    tag: 'Innovación',
    esPremium: false
  },
  {
    id: 2,
    slug: 'cumbre-climatica-resultados',
    titulo: 'Cumbre climática en Bogotá cierra con acuerdos históricos para la Amazonía',
    categoria: 'Nacional',
    autor: 'Andrés Gutiérrez',
    fecha: '2026-05-01',
    tiempoLectura: '8 min',
    descripcion: 'Representantes de 12 países firmaron un pacto vinculante para frenar la deforestación y financiar proyectos de energía limpia en comunidades ribereñas.',
    imagen: 'https://picsum.photos/seed/nacional1/800/600',
    tag: 'Medio ambiente',
    esPremium: true
  },
  {
    id: 3,
    slug: 'telescopio-james-webb-nuevo-descubrimiento',
    titulo: 'James Webb detecta atmósfera con vapor de agua en exoplaneta cercano',
    categoria: 'Ciencia',
    autor: 'Lucía Fernández',
    fecha: '2026-04-30',
    tiempoLectura: '5 min',
    descripcion: 'El telescopio espacial confirma la presencia de vapor de agua y dióxido de carbono en un planeta a 40 años luz, reavivando el debate sobre la habitabilidad.',
    imagen: 'https://picsum.photos/seed/sci1/800/600',
    tag: 'Espacio',
    esPremium: false
  },
  {
    id: 4,
    slug: 'seleccion-colombia-eliminatorias',
    titulo: 'Colombia vence a Brasil y lidera las eliminatorias sudamericanas',
    categoria: 'Deportes',
    autor: 'Miguel Ángel Romero',
    fecha: '2026-04-30',
    tiempoLectura: '4 min',
    descripcion: 'Con un gol de último minuto en el Metropolitano de Barranquilla, la selección cafetera se consolida como favorita para el Mundial 2030.',
    imagen: 'https://picsum.photos/seed/sport1/800/600',
    tag: 'Fútbol',
    esPremium: false
  },
  {
    id: 5,
    slug: 'reforma-tributaria-congreso',
    titulo: 'El Congreso aprueba la reforma tributaria con cambios clave para pymes',
    categoria: 'Política',
    autor: 'Patricia Vargas',
    fecha: '2026-04-29',
    tiempoLectura: '7 min',
    descripcion: 'La nueva legislación reduce impuestos a pequeñas empresas tecnológicas y crea incentivos para la contratación juvenil en zonas rurales.',
    imagen: 'https://picsum.photos/seed/politica1/800/600',
    tag: 'Legislación',
    esPremium: true
  },
  {
    id: 6,
    slug: 'festival-cine-cartagena',
    titulo: 'El Festival de Cine de Cartagena celebra 70 años con retrospectiva digital',
    categoria: 'Cultura',
    autor: 'Valentina Ruiz',
    fecha: '2026-04-29',
    tiempoLectura: '5 min',
    descripcion: 'El FICCI presenta una plataforma de streaming gratuita con las 70 películas más emblemáticas de su historia, accesible desde cualquier país.',
    imagen: 'https://picsum.photos/seed/culture1/800/600',
    tag: 'Cine',
    esPremium: false
  },
  {
    id: 7,
    slug: 'union-europea-aranceles-digitales',
    titulo: 'La Unión Europea impone aranceles a servicios digitales de EE.UU. y China',
    categoria: 'Internacional',
    autor: 'Roberto Salazar',
    fecha: '2026-04-28',
    tiempoLectura: '6 min',
    descripcion: 'La medida busca proteger la industria tecnológica local y genera tensiones diplomáticas con Washington y Pekín.',
    imagen: 'https://picsum.photos/seed/inter1/800/600',
    tag: 'Economía',
    esPremium: false
  },
  {
    id: 8,
    slug: 'opinion-futuro-periodismo-digital',
    titulo: 'El periodismo digital no morirá, pero necesita reinventarse',
    categoria: 'Opinión',
    autor: 'Diana Castaño',
    fecha: '2026-04-28',
    tiempoLectura: '4 min',
    descripcion: 'Columna de opinión sobre los retos de monetización, la lucha contra la desinformación y el papel de la IA en las redacciones.',
    imagen: 'https://picsum.photos/seed/opinion1/800/600',
    tag: 'Editorial',
    esPremium: false
  },
  {
    id: 9,
    slug: 'computacion-cuantica-google',
    titulo: 'Google presenta procesador cuántico capaz de resolver problemas en minutos',
    categoria: 'Tecnología',
    autor: 'Felipe Martínez',
    fecha: '2026-04-27',
    tiempoLectura: '7 min',
    descripcion: 'El nuevo chip "Willow II" supera los 1000 qubits y demuestra ventaja cuántica en simulaciones moleculares para farmacéutica.',
    imagen: 'https://picsum.photos/seed/tech2/800/600',
    tag: 'Hardware',
    esPremium: true
  },
  {
    id: 10,
    slug: 'descubrimiento-fosil-boyaca',
    titulo: 'Descubren fósil de reptil marino de 130 millones de años en Boyacá',
    categoria: 'Ciencia',
    autor: 'Camila Herrera',
    fecha: '2026-04-27',
    tiempoLectura: '5 min',
    descripcion: 'El hallazgo paleontológico revela una especie desconocida de ictiosaurio que habitó el mar interior colombiano durante el Cretácico.',
    imagen: 'https://picsum.photos/seed/sci2/800/600',
    tag: 'Paleontología',
    esPremium: false
  },
  {
    id: 11,
    slug: 'liga-betplay-final',
    titulo: 'Atlético Nacional y Millonarios definirán la final de la Liga BetPlay',
    categoria: 'Deportes',
    autor: 'Sebastián Londoño',
    fecha: '2026-04-26',
    tiempoLectura: '4 min',
    descripcion: 'Ambos equipos clasificaron tras emocionantes semifinales y prometen una final histórica en el fútbol colombiano.',
    imagen: 'https://picsum.photos/seed/sport2/800/600',
    tag: 'Fútbol',
    esPremium: false
  },
  {
    id: 12,
    slug: 'bienal-arte-medellin',
    titulo: 'La Bienal de Arte de Medellín reúne a 200 artistas de 30 países',
    categoria: 'Cultura',
    autor: 'Alejandra Ospina',
    fecha: '2026-04-26',
    tiempoLectura: '6 min',
    descripcion: 'La edición 2026 explora la relación entre arte digital y memoria histórica, con instalaciones inmersivas en espacios públicos.',
    imagen: 'https://picsum.photos/seed/culture2/800/600',
    tag: 'Arte',
    esPremium: false
  },
  {
    id: 13,
    slug: 'vacuna-universal-gripe',
    titulo: 'Científicos colombianos avanzan en vacuna universal contra la gripe',
    categoria: 'Ciencia',
    autor: 'Lucía Fernández',
    fecha: '2026-04-25',
    tiempoLectura: '6 min',
    descripcion: 'Investigadores de la Universidad de Antioquia logran resultados prometedores en fase II de ensayos clínicos.',
    imagen: 'https://picsum.photos/seed/sci3/800/600',
    tag: 'Salud',
    esPremium: true
  },
  {
    id: 14,
    slug: 'startups-colombianas-record',
    titulo: 'Startups colombianas recaudan USD 800 millones en primer trimestre',
    categoria: 'Tecnología',
    autor: 'Carolina Mendoza',
    fecha: '2026-04-25',
    tiempoLectura: '5 min',
    descripcion: 'El ecosistema emprendedor del país marca un récord histórico impulsado por fintechs y edtechs con expansión regional.',
    imagen: 'https://picsum.photos/seed/tech3/800/600',
    tag: 'Startups',
    esPremium: false
  },
  {
    id: 15,
    slug: 'crisis-humanitaria-sudan',
    titulo: 'ONU alerta sobre crisis humanitaria sin precedentes en Sudán',
    categoria: 'Internacional',
    autor: 'Roberto Salazar',
    fecha: '2026-04-24',
    tiempoLectura: '7 min',
    descripcion: 'Más de 10 millones de desplazados y escasez crítica de alimentos en el país africano que completa un año de conflicto armado.',
    imagen: 'https://picsum.photos/seed/inter2/800/600',
    tag: 'Conflicto',
    esPremium: false
  },
  {
    id: 16,
    slug: 'elecciones-regionales-resultados',
    titulo: 'Resultados preliminares de elecciones regionales sorprenden al país',
    categoria: 'Política',
    autor: 'Patricia Vargas',
    fecha: '2026-04-24',
    tiempoLectura: '8 min',
    descripcion: 'Candidatos independientes obtienen alcaldías en tres capitales de departamento, marcando un cambio generacional en la política local.',
    imagen: 'https://picsum.photos/seed/politica2/800/600',
    tag: 'Elecciones',
    esPremium: false
  },
  {
    id: 17,
    slug: 'maraton-bogota-record',
    titulo: 'Maratón de Bogotá rompe récord con 45.000 participantes',
    categoria: 'Deportes',
    autor: 'Miguel Ángel Romero',
    fecha: '2026-04-23',
    tiempoLectura: '4 min',
    descripcion: 'La edición 2026 del evento deportivo más importante de la capital se convierte en la maratón más concurrida de Latinoamérica.',
    imagen: 'https://picsum.photos/seed/sport3/800/600',
    tag: 'Atletismo',
    esPremium: false
  },
  {
    id: 18,
    slug: 'premio-nobel-literatura-latinoamerica',
    titulo: 'Escritora argentina gana el Premio Nobel de Literatura 2026',
    categoria: 'Cultura',
    autor: 'Valentina Ruiz',
    fecha: '2026-04-23',
    tiempoLectura: '5 min',
    descripcion: 'La Academia Sueca reconoce la obra de una autora que ha explorado la identidad y la memoria colectiva latinoamericana.',
    imagen: 'https://picsum.photos/seed/culture3/800/600',
    tag: 'Literatura',
    esPremium: false
  },
  {
    id: 19,
    slug: 'terremoto-japon-alerta',
    titulo: 'Terremoto de magnitud 7.2 sacude la costa de Japón sin víctimas',
    categoria: 'Internacional',
    autor: 'Roberto Salazar',
    fecha: '2026-04-22',
    tiempoLectura: '3 min',
    descripcion: 'El sistema de alerta temprana nipón funcionó eficazmente evacuando zonas costeras antes de la llegada de un tsunami menor.',
    imagen: 'https://picsum.photos/seed/inter3/800/600',
    tag: 'Desastres',
    esPremium: false
  },
  {
    id: 20,
    slug: 'opinion-educacion-publica',
    titulo: 'La educación pública merece más que promesas electorales',
    categoria: 'Opinión',
    autor: 'Diana Castaño',
    fecha: '2026-04-22',
    tiempoLectura: '5 min',
    descripcion: 'Reflexión sobre la brecha entre el discurso político y la inversión real en infraestructura y calidad educativa.',
    imagen: 'https://picsum.photos/seed/opinion2/800/600',
    tag: 'Editorial',
    esPremium: false
  },
  {
    id: 21,
    slug: 'inundaciones-cauca',
    titulo: 'Inundaciones en el Cauca dejan más de 5.000 familias damnificadas',
    categoria: 'Nacional',
    autor: 'Andrés Gutiérrez',
    fecha: '2026-04-21',
    tiempoLectura: '5 min',
    descripcion: 'Las lluvias intensas del último mes han provocado el desbordamiento de ríos en tres municipios del departamento.',
    imagen: 'https://picsum.photos/seed/nacional2/800/600',
    tag: 'Emergencia',
    esPremium: false
  },
  {
    id: 22,
    slug: 'app-salud-mental-jovenes',
    titulo: 'Nueva app colombiana de salud mental alcanza un millón de usuarios',
    categoria: 'Tecnología',
    autor: 'Felipe Martínez',
    fecha: '2026-04-21',
    tiempoLectura: '4 min',
    descripcion: 'La plataforma ofrece terapia accesible con IA y acompañamiento profesional a jóvenes universitarios de escasos recursos.',
    imagen: 'https://picsum.photos/seed/tech4/800/600',
    tag: 'Salud digital',
    esPremium: false
  },
  {
    id: 23,
    slug: 'energia-solar-santander',
    titulo: 'Santander inaugura el parque solar más grande de Colombia',
    categoria: 'Nacional',
    autor: 'Andrés Gutiérrez',
    fecha: '2026-04-20',
    tiempoLectura: '5 min',
    descripcion: 'El proyecto generará energía limpia para 200.000 hogares y posiciona al departamento como líder en transición energética.',
    imagen: 'https://picsum.photos/seed/nacional3/800/600',
    tag: 'Energía',
    esPremium: false
  },
  {
    id: 24,
    slug: 'ciclismo-colombiano-giro',
    titulo: 'Egan Bernal anuncia su regreso al Giro de Italia 2026',
    categoria: 'Deportes',
    autor: 'Sebastián Londoño',
    fecha: '2026-04-20',
    tiempoLectura: '3 min',
    descripcion: 'El ciclista colombiano confirma su participación tras una recuperación completa y busca su segundo título en la carrera italiana.',
    imagen: 'https://picsum.photos/seed/sport4/800/600',
    tag: 'Ciclismo',
    esPremium: false
  }
];

/* Helpers */
function getNoticiasPorCategoria(categoria) {
  return NOTICIAS.filter(n => n.categoria === categoria);
}

function getNoticiasPorSlug(slug) {
  return NOTICIAS.find(n => n.slug === slug);
}

function getNoticiasDestacadas(cantidad = 5) {
  return NOTICIAS.slice(0, cantidad);
}

function buscarNoticias(termino) {
  const q = termino.toLowerCase();
  return NOTICIAS.filter(n =>
    n.titulo.toLowerCase().includes(q) ||
    n.descripcion.toLowerCase().includes(q) ||
    n.categoria.toLowerCase().includes(q) ||
    n.tag.toLowerCase().includes(q) ||
    n.autor.toLowerCase().includes(q)
  );
}

function formatearFecha(fechaStr) {
  const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(fechaStr + 'T00:00:00').toLocaleDateString('es-CO', opciones);
}
