import { authApi } from "../../method";
import { wrapRequest } from "../../types";

import type { TripIncidentResponse } from "./types";

export type StartIncidentPayload = {
  assignedToUserId: string;
  plannedAction: string;
  handlingNote?: string;
};

/* Admin nhận xử lý sự cố chuyến xe (OPEN -> IN_PROGRESS). */
export function startIncidentAPI(
  companyId: string,
  tripId: string,
  incidentId: string,
  payload: StartIncidentPayload
): Promise<TripIncidentResponse> {
  return authApi.patch<TripIncidentResponse>(
    `/bus-companies/${companyId}/trips/${tripId}/incidents/${incidentId}/start`,
    wrapRequest(payload)
  );
}
