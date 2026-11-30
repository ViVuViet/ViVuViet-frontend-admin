import { authApi } from "../../method";

import type { ListVehiclesQuery, VehicleResponse } from "./types";

type BackendVehicleListResponse = {
  items: VehicleResponse[];
  summary: {
    total: number;
    active: number;
    maintenance: number;
    retired: number;
    capacities: number[];
  };
};

/* Gọi API lấy danh sách xe của hãng (bóc mảng items từ VehicleListResponse). */
export async function listVehiclesAPI(
  companyId: string,
  query?: ListVehiclesQuery
): Promise<VehicleResponse[]> {
  const res = await authApi.get<BackendVehicleListResponse>(
    `/bus-companies/${companyId}/vehicles`,
    {
      params: {
        q: query?.q,
        status: query?.status,
      },
    }
  );
  return res.items ?? [];
}
