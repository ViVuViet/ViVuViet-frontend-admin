import { authApi } from "../../method";
import { wrapRequest } from "../../types";

import type { BackendDriverResponse } from "./get-driver";
import type {
  CompanyDriverCredentialResponse,
  CreateDriverPayload,
} from "./types";

type BackendCredentialResponse = {
  driver: BackendDriverResponse;
  temporaryPassword: string;
};

/* Gọi API tạo tài khoản tài xế mới và map thông tin đăng nhập tạm. */
export async function createDriverAPI(
  companyId: string,
  payload: CreateDriverPayload
): Promise<CompanyDriverCredentialResponse> {
  const res = await authApi.post<BackendCredentialResponse>(
    `/bus-companies/${companyId}/drivers`,
    wrapRequest(payload)
  );
  return {
    driverId: res.driver.driverId,
    fullName: res.driver.fullName,
    login: res.driver.phone ?? res.driver.email ?? "",
    temporaryPassword: res.temporaryPassword,
  };
}
