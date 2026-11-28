import type { ServiceCategory, ServiceZone } from '../value-objects/ServiceCategory.js';

export type TaskStatus = 'PENDING' | 'ASSIGNED' | 'COMPLETED';
export type RequestStatus = 'OPEN' | 'PARTIALLY_ASSIGNED' | 'ASSIGNED' | 'COMPLETED';

export interface RequestTask {
  id: string;
  requestId: string;
  title: string;
  category: ServiceCategory;
  status: TaskStatus;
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
  preferredSchedule: string;
  budgetBs?: number;
  photoUrls: string[];
  status: RequestStatus;
  tasks: RequestTask[];
  createdAt: string;
}
