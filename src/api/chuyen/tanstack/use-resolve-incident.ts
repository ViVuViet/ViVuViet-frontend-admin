"use client";

import { useMutation } from "@tanstack/react-query";

import {
  resolveIncidentAPI,
  type ResolveIncidentPayload,
} from "../api/resolve-incident";
import type { TripIncidentResponse } from "../api/types";
import { ApiError } from "../../types";

type Variables = {
  tripId: string;
  incidentId: string;
  payload: ResolveIncidentPayload;
};

export function useResolveIncident(companyId: string) {
  return useMutation<TripIncidentResponse, ApiError, Variables>({
    mutationFn: ({ tripId, incidentId, payload }) =>
      resolveIncidentAPI(companyId, tripId, incidentId, payload),
  });
}
