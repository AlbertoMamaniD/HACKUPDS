interface DemoProviderContact {
  photo: string;
  phone: string;
}

const contacts = new Map<string, DemoProviderContact>([
  ['prov-mateo', { photo: '/demo/mateo.jpg', phone: '+591 738 46 2XX' }],
  ['prov-camila', { photo: '/demo/camila.jpg', phone: '+591 621 95 7XX' }],
  ['prov-equipo-chapaco', { photo: '/demo/equipo-chapaco.jpg', phone: '+591 712 58 4XX' }],
  ['prov-rodrigo', { photo: '/demo/rodrigo.jpg', phone: '+591 689 31 6XX' }],
  ['prov-lucas', { photo: '/demo/lucas.jpg', phone: '+591 764 27 9XX' }],
  ['prov-valeria', { photo: '/demo/valeria.jpg', phone: '+591 673 82 3XX' }]
]);

export function demoProviderContact(userId: string): DemoProviderContact | undefined {
  return contacts.get(userId);
}
