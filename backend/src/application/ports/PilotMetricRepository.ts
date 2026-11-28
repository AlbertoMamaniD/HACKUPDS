import type { PilotMetricEvent } from '../../domain/entities/JobAssignment.js';

export interface PilotMetricRepository {
  record(event: PilotMetricEvent): Promise<void>;
  listAll(): Promise<PilotMetricEvent[]>;
}
