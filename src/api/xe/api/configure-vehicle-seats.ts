import { authApi } from "../../method";
import { wrapRequest } from "../../types";

import type {
  ConfigureVehicleSeatsPayload,
  VehicleSeatLayoutResponse,
} from "./types";

type BackendSeatLayoutResponse = {
  id: string;
  vehicleId: string;
  name: string;
  seats: VehicleSeatLayoutResponse["seats"];
};

/* Gọi API cấu hình sơ đồ ghế (map name -> layoutName). */
export async function configureVehicleSeatsAPI(
  companyId: string,
  vehicleId: string,
  payload: ConfigureVehicleSeatsPayload
): Promise<VehicleSeatLayoutResponse> {
  const res = await authApi.put<BackendSeatLayoutResponse>(
    `/bus-companies/${companyId}/vehicles/${vehicleId}/seats`,
    wrapRequest({
      layoutName: payload.name,
      seats: payload.seats,
    })
  );
  return {
    vehicleId: res.vehicleId,
    seatLayoutId: res.id,
    name: res.name,
    seats: res.seats ?? [],
  };
}
