import { Armchair, BrickWall, Camera, Clapperboard, GraduationCap, HandHelping, Laptop, Paintbrush, ShoppingBag, Sparkles, Truck, Wrench, Zap } from 'lucide-react';
import type { ServiceCategory } from '@/core/domain/types';

export const categoryIcons = {
  electricity: Zap, masonry: BrickWall, cleaning: Sparkles, video_editing: Clapperboard,
  plumbing: Wrench, moving: Truck, errands: ShoppingBag, furniture_assembly: Armchair,
  tutoring: GraduationCap, design: Paintbrush, photography: Camera, digital_support: Laptop,
  other: HandHelping
};

export const categoryGroups: { title: string; categories: ServiceCategory[] }[] = [
  { title: 'Hogar y oficios', categories: ['electricity', 'masonry', 'cleaning', 'plumbing', 'furniture_assembly'] },
  { title: 'Digital y creativo', categories: ['video_editing', 'design', 'photography', 'digital_support'] },
  { title: 'Ayuda y clases', categories: ['moving', 'errands', 'tutoring', 'other'] }
];
