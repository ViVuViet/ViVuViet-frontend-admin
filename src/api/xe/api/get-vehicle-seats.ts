import { authApi } from "../../method";

import type {
  VehicleDocumentResponse,
  VehicleDocumentStatus,
  VehicleDocumentType,
  VehicleResponse,
  VehicleSeatLayoutResponse,
} from "./types";

export type BackendVehicleDetailResponse = {
  vehicle: VehicleResponse;
  seatLayout: {
    id: string;
    vehicleId: string;
    name: string;
    totalSeats: number;
    seats: {
      id: string;
      seatCode: string;
      rowNo: number;
      columnNo: number;
    }[];
  } | null;
  documents: {
    id: string;
    documentType: VehicleDocumentType;
    documentNumber: string | null;
    issuer: string | null;
    description: string | null;
    issuedOn: string | null;
    expiresOn: string | null;
    status: VehicleDocumentStatus;
  }[];
};

export function getVehicleDetailAPI(
  companyId: string,
  vehicleId: string
): Promise<BackendVehicleDetailResponse> {
  return authApi.get<BackendVehicleDetailResponse>(
    `/bus-companies/${companyId}/vehicles/${vehicleId}`
  );
}

/* Gọi API chi tiết xe (1 API gộp) và trích xuất sơ đồ ghế. */
export async function getVehicleSeatsAPI(
  companyId: string,
  vehicleId: string
): Promise<VehicleSeatLayoutResponse> {
  const detail = await getVehicleDetailAPI(companyId, vehicleId);
  return {
    vehicleId,
    seatLayoutId: detail.seatLayout?.id ?? null,
    name: detail.seatLayout?.name ?? null,
    seats: detail.seatLayout?.seats ?? [],
  };
}

export function mapBackendDocument(
  d: BackendVehicleDetailResponse["documents"][number]
): VehicleDocumentResponse {
  return {
    id: d.id,
    type: d.documentType,
    documentNumber: d.documentNumber,
    issuer: d.issuer,
    description: d.description,
    issuedOn: d.issuedOn,
    expiresOn: d.expiresOn,
    status: d.status,
    updatedAt: "",
  };
}
