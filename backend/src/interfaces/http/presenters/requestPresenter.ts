import type { JobAssignment } from '../../../domain/entities/JobAssignment.js';
import type { ServiceRequest } from '../../../domain/entities/ServiceRequest.js';

export interface PresentedServiceRequest extends Omit<ServiceRequest, 'exactAddress'> {
  exactAddress?: string;
  addressVisible: boolean;
}

/** Exposes exactAddress only to the request owner or providers with an accepted assignment. */
export function presentServiceRequest(
  request: ServiceRequest,
  viewerId?: string,
  assignments: JobAssignment[] = []
): PresentedServiceRequest {
  const isOwner = Boolean(viewerId && viewerId === request.clientId);
  const isAcceptedProvider = Boolean(
    viewerId && assignments.some((a) => a.providerId === viewerId)
  );
  const canSeeAddress = isOwner || isAcceptedProvider;
  const { exactAddress, ...publicFields } = request;
  return {
    ...publicFields,
    exactAddress: canSeeAddress ? exactAddress : undefined,
    addressVisible: Boolean(canSeeAddress && exactAddress)
  };
}
