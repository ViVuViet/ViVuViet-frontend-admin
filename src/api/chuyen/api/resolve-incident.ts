import { authApi } from "../../method";
import { wrapRequest } from "../../types";

import type { TripIncidentResponse } from "./types";

export type ResolveIncidentPayload = {
  actualAction: string;
  resolutionNote: string;
};

/* Admin ghi nhận kết quả và đóng sự cố chuyến xe (IN_PROGRESS -> RESOLVED). */
export function resolveIncidentAPI(
  companyId: string,
  tripId: string,
  incidentId: string,
  payload: ResolveIncidentPayload
): Promise<TripIncidentResponse> {
  return authApi.patch<TripIncidentResponse>(
    `/bus-companies/${companyId}/trips/${tripId}/incidents/${incidentId}/resolve`,
    wrapRequest(payload)
  );
}
