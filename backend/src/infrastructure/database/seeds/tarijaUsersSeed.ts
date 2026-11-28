import bcrypt from 'bcryptjs';

const DEMO_HASH = bcrypt.hashSync('primera-chamba-2026', 6);

export const SEED_USERS = [
  {
    id: 'client-lucia',
    name: 'Lucía Fernández',
    email: 'lucia@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'CLIENT',
    zone: 'Senac',
    avatarInitials: 'LF',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'client-carlos',
    name: 'Carlos Paredes',
    email: 'carlos@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'CLIENT',
    zone: 'San Roque',
    avatarInitials: 'CP',
    createdAt: '2026-11-28T08:05:00.000Z'
  },
  {
    id: 'client-andrea',
    name: 'Andrea Mendoza',
    email: 'andrea@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'CLIENT',
    zone: 'Las Panosas',
    avatarInitials: 'AM',
    createdAt: '2026-11-28T08:10:00.000Z'
  },
  {
    id: 'prov-mateo',
    name: 'Mateo Condori',
    email: 'mateo@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Central',
    avatarInitials: 'MC',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'prov-camila',
    name: 'Camila Vargas',
    email: 'camila@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Las Panosas',
    avatarInitials: 'CV',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'prov-equipo-chapaco',
    name: 'Equipo Chapaco Multioficios',
    email: 'equipo@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'El Molino',
    avatarInitials: 'EC',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'prov-rodrigo',
    name: 'Rodrigo Mamani',
    email: 'rodrigo@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'El Molino',
    avatarInitials: 'RM',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'prov-lucas',
    name: 'Lucas Arce',
    email: 'lucas@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'La Pampa',
    avatarInitials: 'LA',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'prov-valeria',
    name: 'Valeria Rojas',
    email: 'valeria@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Senac',
    avatarInitials: 'VR',
    createdAt: '2026-11-28T08:00:00.000Z'
  },
  {
    id: 'prov-andres',
    name: 'Ing. Andrés Tejerina',
    email: 'andres@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Tabladita',
    avatarInitials: 'AT',
    createdAt: '2026-11-28T08:15:00.000Z'
  },
  {
    id: 'prov-tito',
    name: 'Ernesto "Don Tito" Ruiz',
    email: 'tito@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'La Pampa',
    avatarInitials: 'ER',
    createdAt: '2026-11-28T08:20:00.000Z'
  },
  {
    id: 'prov-sofia',
    name: 'Sofía Quiroga',
    email: 'sofia@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Central',
    avatarInitials: 'SQ',
    createdAt: '2026-11-28T08:25:00.000Z'
  },
  {
    id: 'prov-mariela',
    name: 'Mariela Paz · Estudio Chapaco',
    email: 'mariela@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Central',
    avatarInitials: 'MP',
    createdAt: '2026-11-28T08:30:00.000Z'
  },
  {
    id: 'prov-nicolas',
    name: 'Nicolás Aramayo',
    email: 'nicolas@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Las Panosas',
    avatarInitials: 'NA',
    createdAt: '2026-11-28T08:35:00.000Z'
  },
  {
    id: 'prov-diego',
    name: 'Diego Zeballos',
    email: 'diego@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'San Roque',
    avatarInitials: 'DZ',
    createdAt: '2026-11-28T08:40:00.000Z'
  },
  {
    id: 'prov-carla',
    name: 'Carla & Luis · El Valle',
    email: 'elvalle@tarija.demo',
    passwordHash: DEMO_HASH,
    role: 'PROVIDER',
    zone: 'Tomatitas',
    avatarInitials: 'CL',
    createdAt: '2026-11-28T08:45:00.000Z'
  }
] as const;

export const SEED_PROFILES = [
  {
    userId: 'prov-mateo',
    displayName: 'Mateo Condori',
    headline: 'Mandados rápidos en moto y encomiendas urbanas',
    bio: 'Estudiante universitario en Tarija. Entregas puntuales con foto de respaldo en toda la ciudad.',
    zone: 'Central',
    categories: ['errands', 'furniture_assembly'],
    badgeLabel: 'Universitario verificado',
    responseTimeMinutes: 10
  },
  {
    userId: 'prov-camila',
    displayName: 'Camila Vargas',
    headline: 'Mensajería en bici y apoyo digital a negocios',
    bio: 'Entregas ágiles en zona Central, Las Panosas y Mercado Campesino. También configuro catálogos digitales.',
    zone: 'Las Panosas',
    categories: ['errands', 'design', 'digital_support'],
    badgeLabel: 'Respuesta rápida',
    responseTimeMinutes: 15
  },
  {
    userId: 'prov-equipo-chapaco',
    displayName: 'Equipo Chapaco Multioficios',
    headline: 'Soluciones integrales para entrega de departamentos',
    bio: 'Equipo de 3 personas en Tarija para plomería, electricidad básica, traslado ligero y limpieza final.',
    zone: 'El Molino',
    categories: ['plumbing', 'moving', 'cleaning', 'electricity'],
    badgeLabel: 'Equipo integral',
    responseTimeMinutes: 20
  },
  {
    userId: 'prov-rodrigo',
    displayName: 'Rodrigo Mamani',
    headline: 'Plomero y gasfitero matriculado',
    bio: 'Reparación de fugas, grifería, lavamanos y sanitarios en Tarija con garantía de 30 días.',
    zone: 'El Molino',
    categories: ['plumbing', 'electricity'],
    badgeLabel: 'Oficio especializado',
    responseTimeMinutes: 18
  },
  {
    userId: 'prov-lucas',
    displayName: 'Lucas Arce',
    headline: 'Mudanzas, fletes y movimiento de muebles',
    bio: 'Camioneta cerrada y equipo de carga con mantas protectoras para muebles delicados.',
    zone: 'La Pampa',
    categories: ['moving', 'furniture_assembly'],
    badgeLabel: 'Con movilidad propia',
    responseTimeMinutes: 25
  },
  {
    userId: 'prov-valeria',
    displayName: 'Valeria Rojas',
    headline: 'Limpieza profunda de departamentos y oficinas',
    bio: 'Limpieza integral de cocinas, baños, vidrios y pisos con productos ecológicos incluidos.',
    zone: 'Senac',
    categories: ['cleaning'],
    badgeLabel: 'Insumos incluidos',
    responseTimeMinutes: 12
  },
  {
    userId: 'prov-andres',
    displayName: 'Ing. Andrés Tejerina',
    headline: 'Electricista domiciliario, térmicos y duchas',
    bio: 'Instalación segura de duchas eléctricas, tableros térmicos, tomas con tierra y luminarias en Tarija.',
    zone: 'Tabladita',
    categories: ['electricity', 'digital_support'],
    badgeLabel: 'Técnico certificado',
    responseTimeMinutes: 14
  },
  {
    userId: 'prov-tito',
    displayName: 'Ernesto "Don Tito" Ruiz',
    headline: 'Armado de muebles modulares, escritorios y racks',
    bio: '18 años en carpintería fina y armado en domicilio con nivel láser y fijaciones reforzadas.',
    zone: 'La Pampa',
    categories: ['furniture_assembly', 'other'],
    badgeLabel: 'Herramienta propia',
    responseTimeMinutes: 20
  },
  {
    userId: 'prov-sofia',
    displayName: 'Sofía Quiroga',
    headline: 'Tutorías de Cálculo, Física, Química y Excel',
    bio: 'Estudiante avanzada de Ingeniería en Tarija. Clases presenciales o por videollamada con ejercicios guía.',
    zone: 'Central',
    categories: ['tutoring', 'digital_support'],
    badgeLabel: 'Talento universitario',
    responseTimeMinutes: 10
  },
  {
    userId: 'prov-mariela',
    displayName: 'Mariela Paz · Estudio Chapaco',
    headline: 'Diseño de menús QR, identidad y flyers para negocios',
    bio: 'Diseñadora gráfica en Tarija especializada en cafeterías, restaurantes y comercios locales.',
    zone: 'Central',
    categories: ['design', 'photography'],
    badgeLabel: 'Entrega 48h',
    responseTimeMinutes: 22
  },
  {
    userId: 'prov-nicolas',
    displayName: 'Nicolás Aramayo',
    headline: 'Fotografía de producto, gastronomía y eventos',
    bio: 'Sesiones con luz natural o flash portátil en tu local de Tarija. Entrega optimizada para redes y carta.',
    zone: 'Las Panosas',
    categories: ['photography', 'design'],
    badgeLabel: 'Equipo propio',
    responseTimeMinutes: 18
  },
  {
    userId: 'prov-diego',
    displayName: 'Diego Zeballos',
    headline: 'Soporte digital, WhatsApp Business y redes WiFi',
    bio: 'Ayudo a negocios y estudiantes con catálogos en WhatsApp, respaldo de equipos y clases prácticas.',
    zone: 'San Roque',
    categories: ['digital_support', 'tutoring'],
    badgeLabel: 'Soporte remoto/local',
    responseTimeMinutes: 12
  },
  {
    userId: 'prov-carla',
    displayName: 'Carla & Luis · El Valle',
    headline: 'Jardinería, pintura de rejas y mantenimiento del hogar',
    bio: 'Pequeño equipo familiar para mantenimiento integral de casas, patios, canaletas y pintura en Tarija.',
    zone: 'Tomatitas',
    categories: ['other', 'cleaning', 'plumbing'],
    badgeLabel: 'Pequeño equipo',
    responseTimeMinutes: 25
  }
] as const;
