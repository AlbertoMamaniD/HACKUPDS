export const SERVICE_CATEGORIES = [
  'plumbing',
  'electricity',
  'masonry',
  'video_editing',
  'cleaning',
  'moving',
  'errands',
  'furniture_assembly',
  'tutoring',
  'design',
  'photography',
  'digital_support',
  'other'
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  plumbing: 'Plomería',
  electricity: 'Electricidad',
  masonry: 'Albañilería',
  video_editing: 'Edición de video',
  cleaning: 'Limpieza',
  moving: 'Mudanzas',
  errands: 'Mandados',
  furniture_assembly: 'Armado de muebles',
  tutoring: 'Tutorías',
  design: 'Diseño',
  photography: 'Fotografía',
  digital_support: 'Soporte digital',
  other: 'Otros'
};

export const TARIJA_ZONES = [
  'Central',
  'Senac',
  'Las Panosas',
  'El Molino',
  'Juan XXIII',
  'San Roque',
  'La Pampa',
  'Tabladita',
  'Mercado Campesino',
  'Tomatitas',
  'Remoto'
] as const;

export type ServiceZone = (typeof TARIJA_ZONES)[number];
