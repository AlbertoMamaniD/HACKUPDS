import type { RequestFilters, RequestRepository } from '../../ports/RequestRepository.js';
import type { ServiceRequest } from '../../../domain/entities/ServiceRequest.js';

/** Lists service requests matching optional category, zone, or status filters. */
export class ListRequests {
  constructor(private readonly requests: RequestRepository) {}

  async execute(filters?: RequestFilters): Promise<ServiceRequest[]> {
    return this.requests.list(filters);
  }
}
