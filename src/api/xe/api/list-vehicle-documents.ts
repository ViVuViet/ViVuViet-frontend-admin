import { getVehicleDetailAPI, mapBackendDocument } from "./get-vehicle-seats";
import type { VehicleDocumentResponse } from "./types";

/* Gọi API chi tiết xe (1 API gộp) và trích xuất danh sách giấy tờ. */
export async function listVehicleDocumentsAPI(
  companyId: string,
  vehicleId: string
): Promise<VehicleDocumentResponse[]> {
  const detail = await getVehicleDetailAPI(companyId, vehicleId);
  return (detail.documents ?? []).map(mapBackendDocument);
}
