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
export type PriceType = 'CONFIRMED' | 'ESTIMATE' | 'DIAGNOSTIC_VISIT';

export const PRICE_TYPE_LABELS: Record<PriceType, string> = {
  CONFIRMED: 'Precio confirmado',
  ESTIMATE: 'Estimación',
  DIAGNOSTIC_VISIT: 'Visita de diagnóstico'
};

export interface QuoteBreakdown {
  visitFeeBs?: number;
  laborBs?: number;
  materialsBs?: number;
  extraExpensesBs?: number;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: 'CLIENT' | 'PROVIDER';
  zone: ServiceZone;
  avatarInitials: string;
  demo?: boolean;
  needsProfile?: boolean;
  phone?: string | null;
  photo?: string | null;
}

export interface RequestTask {
  id: string;
  requestId: string;
  title: string;
  category: ServiceCategory;
  status: 'PENDING' | 'ASSIGNED' | 'COMPLETED';
  assignedQuoteId?: string;
}

export interface ServiceRequest {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  description: string;
  category: ServiceCategory;
  zone: ServiceZone;
  isRemote: boolean;
  exactAddress?: string;
  addressVisible: boolean;
  preferredSchedule: string;
  budgetBs?: number;
  photoUrls: string[];
  status: 'OPEN' | 'PARTIALLY_ASSIGNED' | 'ASSIGNED' | 'COMPLETED';
  tasks: RequestTask[];
  createdAt: string;
}
