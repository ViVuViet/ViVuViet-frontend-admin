import { authApi } from "../../method";
import { wrapRequest } from "../../types";

import {
  mapBackendDocument,
  type BackendVehicleDetailResponse,
} from "./get-vehicle-seats";
import type {
  VehicleDocumentPayload,
  VehicleDocumentResponse,
  VehicleDocumentType,
} from "./types";

/* Gọi API thêm hoặc cập nhật giấy tờ xe theo loại (map documentType -> type). */
export async function putVehicleDocumentAPI(
  companyId: string,
  vehicleId: string,
  type: VehicleDocumentType,
  payload: VehicleDocumentPayload
): Promise<VehicleDocumentResponse> {
  const res = await authApi.put<
    BackendVehicleDetailResponse["documents"][number]
  >(
    `/bus-companies/${companyId}/vehicles/${vehicleId}/documents/${type}`,
    wrapRequest(payload)
  );
  return mapBackendDocument(res);
}
