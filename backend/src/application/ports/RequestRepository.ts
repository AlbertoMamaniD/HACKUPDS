import type { RequestStatus, ServiceRequest, TaskStatus } from '../../domain/entities/ServiceRequest.js';
import type { ServiceCategory, ServiceZone } from '../../domain/value-objects/ServiceCategory.js';

export interface RequestFilters {
  category?: ServiceCategory;
  zone?: ServiceZone;
  status?: RequestStatus;
}

export interface RequestRepository {
  create(request: ServiceRequest): Promise<ServiceRequest>;
  findById(id: string): Promise<ServiceRequest | null>;
  list(filters?: RequestFilters): Promise<ServiceRequest[]>;
  updateStatus(
    requestId: string,
    status: RequestStatus,
    taskUpdates: Array<{ taskId: string; status: TaskStatus; assignedQuoteId?: string }>
  ): Promise<void>;
}
