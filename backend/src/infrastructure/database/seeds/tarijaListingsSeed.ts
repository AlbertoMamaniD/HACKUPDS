export const SEED_REQUESTS = [
  {
    id: 'req-paquete-tarija',
    clientId: 'client-lucia',
    clientName: 'Lucía Fernández',
    title: 'Necesito que recojan un paquete esta tarde',
    description:
      'Recoger una caja mediana (documentos y muestra textil) en una oficina de zona Central y entregarla en mi domicilio cerca del Mercado Campesino antes de las 18:30.',
    category: 'errands',
    zone: 'Central',
    isRemote: false,
    exactAddress: 'Calle Sucre #412, puerta verde, entre Bolívar e Ingavi',
    preferredSchedule: 'Hoy entre 16:00 y 18:30',
    budgetBs: 30,
    photoUrls: [],
    status: 'OPEN',
    createdAt: '2026-11-28T10:15:00.000Z',
    tasks: [
      {
        id: 'task-paquete-1',
        title: 'Recoger paquete en Central y entregar en Mercado Campesino',
        category: 'errands',
        status: 'PENDING'
      }
    ]
  },
  {
    id: 'req-depto-sabado',
    clientId: 'client-lucia',
    clientName: 'Lucía Fernández',
    title: 'Entrego mi departamento el sábado',
    description:
      'Entrego mi departamento el sábado en la mañana. Necesito reparar una fuga en el lavamanos del baño, mover tres muebles pesados al primer piso y hacer una limpieza final para entregar llaves.',
    category: 'other',
    zone: 'Senac',
    isRemote: false,
    exactAddress: 'Av. Los Ceibos #218, Edificio Guadalquivir, Dpto 3B',
    preferredSchedule: 'Sábado de 08:30 a 14:00',
    budgetBs: 380,
    photoUrls: [],
    status: 'OPEN',
    createdAt: '2026-11-28T09:00:00.000Z',
    tasks: [
      {
        id: 'task-depto-fuga',
        title: 'Reparar una fuga en el lavamanos del baño',
        category: 'plumbing',
        status: 'PENDING'
      },
      {
        id: 'task-depto-muebles',
        title: 'Mover tres muebles pesados al primer piso',
        category: 'moving',
        status: 'PENDING'
      },
      {
        id: 'task-depto-limpieza',
        title: 'Hacer una limpieza final del departamento',
        category: 'cleaning',
        status: 'PENDING'
      }
    ]
  },
  {
    id: 'req-escritorio-remoto',
    clientId: 'client-lucia',
    clientName: 'Lucía Fernández',
    title: 'Armar escritorio en Las Panosas y soporte de catálogo digital',
    description:
      'Compré un escritorio en caja para armar en Las Panosas y necesito configurar mi catálogo en WhatsApp Business.',
    category: 'furniture_assembly',
    zone: 'Las Panosas',
    isRemote: false,
    exactAddress: 'Calle Alejandro del Carpio #78',
    preferredSchedule: 'Lunes por la tarde',
    budgetBs: 120,
    photoUrls: [],
    status: 'OPEN',
    createdAt: '2026-11-28T11:30:00.000Z',
    tasks: [
      {
        id: 'task-armado-1',
        title: 'Armar escritorio nuevo en Las Panosas',
        category: 'furniture_assembly',
        status: 'PENDING'
      }
    ]
  }
] as const;

export const SEED_QUOTES = [
  {
    id: 'quote-paquete-mateo',
    requestId: 'req-paquete-tarija',
    providerId: 'prov-mateo',
    taskIds: ['task-paquete-1'],
    scope: 'INTEGRAL',
    totalBs: 25,
    priceType: 'CONFIRMED',
    availabilityText: 'Hoy 16:15 – 17:00',
    includedSummary: 'Recojo en moto con baúl impermeable y envío de foto al entregar.',
    includedTags: ['Moto propia', 'Foto de entrega', 'Sin recargos'],
    breakdown: null,
    deliverableNote: 'Entrega directa en mano con confirmación inmediata.',
    status: 'PENDING',
    createdAt: '2026-11-28T10:24:00.000Z'
  },
  {
    id: 'quote-paquete-camila',
    requestId: 'req-paquete-tarija',
    providerId: 'prov-camila',
    taskIds: ['task-paquete-1'],
    scope: 'INTEGRAL',
    totalBs: 20,
    priceType: 'CONFIRMED',
    availabilityText: 'Hoy 17:40 – 18:15',
    includedSummary: 'Traslado en bicicleta cargo dentro del radio urbano y aviso al llegar.',
    includedTags: ['Tarifa económica', 'Aviso al llegar'],
    breakdown: null,
    deliverableNote: 'Recibo firmado por quien recibe el paquete.',
    status: 'PENDING',
    createdAt: '2026-11-28T10:31:00.000Z'
  },
  {
    id: 'quote-depto-integral',
    requestId: 'req-depto-sabado',
    providerId: 'prov-equipo-chapaco',
    taskIds: ['task-depto-fuga', 'task-depto-muebles', 'task-depto-limpieza'],
    scope: 'INTEGRAL',
    totalBs: 360,
    priceType: 'ESTIMATE',
    availabilityText: 'Sábado 08:30 – 13:30 (todo en una sola visita)',
    includedSummary:
      'Equipo de 3 personas: repara sifón/empaque del lavamanos, baja los 3 muebles con correas y realiza limpieza completa.',
    includedTags: ['Oferta integral', 'Insumos de limpieza', 'Una sola coordinación'],
    breakdown: { visitFeeBs: 0, laborBs: 290, materialsBs: 50, extraExpensesBs: 20 },
    deliverableNote: null,
    status: 'PENDING',
    createdAt: '2026-11-28T09:22:00.000Z'
  },
  {
    id: 'quote-depto-plomeria',
    requestId: 'req-depto-sabado',
    providerId: 'prov-rodrigo',
    taskIds: ['task-depto-fuga'],
    scope: 'PARTIAL',
    totalBs: 95,
    priceType: 'CONFIRMED',
    availabilityText: 'Sábado 08:30 – 09:30',
    includedSummary: 'Cambio de empaque, sellado de sifón y prueba de presión sin goteras.',
    includedTags: ['Incluye repuestos básicos', 'Garantía 30 días'],
    breakdown: { visitFeeBs: 20, laborBs: 55, materialsBs: 20, extraExpensesBs: 0 },
    deliverableNote: null,
    status: 'PENDING',
    createdAt: '2026-11-28T09:16:00.000Z'
  },
  {
    id: 'quote-depto-mudanza',
    requestId: 'req-depto-sabado',
    providerId: 'prov-lucas',
    taskIds: ['task-depto-muebles'],
    scope: 'PARTIAL',
    totalBs: 110,
    priceType: 'CONFIRMED',
    availabilityText: 'Sábado 09:45 – 11:00',
    includedSummary: 'Dos ayudantes con mantas y carretilla para bajar ropero, sofá y mesa al primer piso.',
    includedTags: ['2 personas', 'Mantas protectoras', 'Sin daño a paredes'],
    breakdown: { visitFeeBs: 0, laborBs: 95, materialsBs: 0, extraExpensesBs: 15 },
    deliverableNote: null,
    status: 'PENDING',
    createdAt: '2026-11-28T09:28:00.000Z'
  },
  {
    id: 'quote-depto-limpieza',
    requestId: 'req-depto-sabado',
    providerId: 'prov-valeria',
    taskIds: ['task-depto-limpieza'],
    scope: 'PARTIAL',
    totalBs: 115,
    priceType: 'CONFIRMED',
    availabilityText: 'Sábado 11:15 – 13:30',
    includedSummary: 'Limpieza profunda de baño, cocina, vidrios interiores, zócalos y trapeado final.',
    includedTags: ['Productos incluidos', 'Lista de entrega'],
    breakdown: { visitFeeBs: 0, laborBs: 95, materialsBs: 20, extraExpensesBs: 0 },
    deliverableNote: null,
    status: 'PENDING',
    createdAt: '2026-11-28T09:35:00.000Z'
  }
] as const;
