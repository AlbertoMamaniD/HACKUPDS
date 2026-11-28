import type { ServiceCategory } from '../value-objects/ServiceCategory.js';

export type AssignmentStatus = 'ACTIVE' | 'COMPLETED';

export interface JobAssignment {
  id: string;
  requestId: string;
  quoteId: string;
  providerId: string;
  clientId: string;
  taskIds: string[];
  totalBs: number;
  status: AssignmentStatus;
  createdAt: string;
  completedAt?: string;
}

export interface Review {
  id: string;
  assignmentId: string;
  requestId: string;
  providerId: string;
  clientId: string;
  clientName: string;
  category: ServiceCategory;
  rating: number;
  comment: string;
  createdAt: string;
}

export type PilotEventType =
  | 'REQUEST_CREATED'
  | 'QUOTE_SUBMITTED'
  | 'REQUEST_HIRED_INTEGRAL'
  | 'REQUEST_HIRED_COMBINED';

export interface PilotMetricEvent {
  id: string;
  eventType: PilotEventType;
  requestId: string;
  elapsedMinutes?: number;
  createdAt: string;
}

export interface PilotMetricsSummary {
  totalRequests: number;
  averageTimeToFirstQuoteMinutes: number | null;
  requestsWithTwoOrMoreQuotesPct: number;
  hiredRequestsPct: number;
  multiTaskIntegralHires: number;
  multiTaskCombinedHires: number;
}
