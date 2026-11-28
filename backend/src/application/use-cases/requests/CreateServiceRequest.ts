import crypto from 'node:crypto';
import type { CreateRequestInput } from '../../dtos/MarketplaceDtos.js';
import type { PilotMetricRepository } from '../../ports/PilotMetricRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { RequestTask, ServiceRequest } from '../../../domain/entities/ServiceRequest.js';
import { assertValidBsAmount } from '../../../domain/value-objects/PriceType.js';

/** Creates a new service request with one or multiple tasks and tracks pilot metric. */
export class CreateServiceRequest {
  constructor(
    private readonly requests: RequestRepository,
    private readonly metrics: PilotMetricRepository
  ) {}

  async execute(input: CreateRequestInput): Promise<ServiceRequest> {
    const requestId = crypto.randomUUID();
    const now = new Date().toISOString();
    const budgetBs = input.budgetBs !== undefined ? assertValidBsAmount(input.budgetBs, 'presupuesto') : undefined;
    const rawTasks = input.tasks?.length ? input.tasks : [{ title: input.title, category: input.category }];
    const tasks: RequestTask[] = rawTasks.map((task) => ({
      id: crypto.randomUUID(),
      requestId,
      title: task.title.trim(),
      category: task.category,
      status: 'PENDING'
    }));
    const created = await this.requests.create({
      id: requestId,
      clientId: input.clientId,
      clientName: input.clientName,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      zone: input.isRemote ? 'Remoto' : input.zone,
      isRemote: input.isRemote,
      exactAddress: input.exactAddress?.trim() || undefined,
      preferredSchedule: input.preferredSchedule.trim(),
      budgetBs,
      photoUrls: input.photoUrls ?? [],
      status: 'OPEN',
      tasks,
      createdAt: now
    });
    await this.metrics.record({
      id: crypto.randomUUID(),
      eventType: 'REQUEST_CREATED',
      requestId: created.id,
      createdAt: now
    });
    return created;
  }
}
