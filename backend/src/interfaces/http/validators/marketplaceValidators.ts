import { z } from 'zod';
import { PRICE_TYPES } from '../../../domain/value-objects/PriceType.js';
import { SERVICE_CATEGORIES, TARIJA_ZONES } from '../../../domain/value-objects/ServiceCategory.js';

export const createRequestSchema = z.object({
  title: z.string().trim().min(5, 'Describe brevemente qué necesitas (mín. 5 caracteres).').max(140),
  description: z.string().trim().min(10, 'Agrega algo más de detalle (mín. 10 caracteres).').max(1500),
  category: z.enum(SERVICE_CATEGORIES),
  zone: z.enum(TARIJA_ZONES),
  isRemote: z.boolean().default(false),
  exactAddress: z.string().trim().max(240).optional(),
  preferredSchedule: z.string().trim().min(2, 'Indica cuándo lo necesitas.').max(120),
  budgetBs: z.number().positive().optional(),
  photoUrls: z.array(z.string().max(500)).max(4).optional(),
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(3).max(140),
        category: z.enum(SERVICE_CATEGORIES)
      })
    )
    .max(10)
    .optional()
});

export const submitQuoteSchema = z.object({
  taskIds: z.array(z.string().min(1)).min(1, 'Elige al menos una tarea para cotizar.'),
  totalBs: z.number().positive('El precio en Bs debe ser mayor a cero.'),
  priceType: z.enum(PRICE_TYPES),
  availabilityText: z.string().trim().min(3, 'Indica cuándo puedes atender.').max(120),
  includedSummary: z.string().trim().min(5, 'Explica qué incluye tu oferta.').max(500),
  includedTags: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
  breakdown: z
    .object({
      visitFeeBs: z.number().min(0).optional(),
      laborBs: z.number().min(0).optional(),
      materialsBs: z.number().min(0).optional(),
      extraExpensesBs: z.number().min(0).optional()
    })
    .optional(),
  deliverableNote: z.string().trim().max(240).optional()
});

export const acceptQuotesSchema = z.object({
  quoteIds: z.array(z.string().min(1)).min(1)
});

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Cuéntanos brevemente cómo fue el servicio.').max(500),
  category: z.enum(SERVICE_CATEGORIES).optional()
});
