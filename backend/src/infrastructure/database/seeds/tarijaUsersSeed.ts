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
  }
] as const;

export const SEED_PROFILES = [
  {
    userId: 'prov-mateo',
    displayName: 'Mateo Condori',
    headline: 'Mandados rápidos en moto y armado de muebles',
    bio: 'Estudiante universitario en Tarija. Entregas puntuales con foto de respaldo en toda la ciudad.',
    zone: 'Central',
    categories: ['errands', 'furniture_assembly'],
    badgeLabel: 'Universitario verificado',
    responseTimeMinutes: 10
  },
  {
    userId: 'prov-camila',
    displayName: 'Camila Vargas',
    headline: 'Mensajería en bici y soporte digital remoto',
    bio: 'Entregas ágiles en zona Central, Las Panosas y Mercado Campesino. También realizo diseño básico y soporte.',
    zone: 'Las Panosas',
    categories: ['errands', 'design', 'digital_support'],
    badgeLabel: 'Respuesta rápida',
    responseTimeMinutes: 15
  },
  {
    userId: 'prov-equipo-chapaco',
    displayName: 'Equipo Chapaco Multioficios',
    headline: 'Soluciones integrales para entrega de departamentos',
    bio: 'Equipo de 3 personas en Tarija para plomería, arreglos generales, traslado ligero y limpieza final.',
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
  }
] as const;
