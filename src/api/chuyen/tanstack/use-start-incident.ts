"use client";

import { useMutation } from "@tanstack/react-query";

import {
  startIncidentAPI,
  type StartIncidentPayload,
} from "../api/start-incident";
import type { TripIncidentResponse } from "../api/types";
import { ApiError } from "../../types";

type Variables = {
  tripId: string;
  incidentId: string;
  payload: StartIncidentPayload;
};

export function useStartIncident(companyId: string) {
  return useMutation<TripIncidentResponse, ApiError, Variables>({
    mutationFn: ({ tripId, incidentId, payload }) =>
      startIncidentAPI(companyId, tripId, incidentId, payload),
  });
}
