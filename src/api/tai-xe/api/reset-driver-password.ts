import { authApi } from "../../method";
import { wrapRequest } from "../../types";

import type { BackendDriverResponse } from "./get-driver";
import type {
  CompanyDriverCredentialResponse,
  ResetDriverPasswordPayload,
} from "./types";

type BackendCredentialResponse = {
  driver: BackendDriverResponse;
  temporaryPassword: string;
};

/* Gọi API đặt lại mật khẩu tài xế và map thông tin đăng nhập tạm. */
export async function resetDriverPasswordAPI(
  companyId: string,
  driverId: string,
  payload?: ResetDriverPasswordPayload
): Promise<CompanyDriverCredentialResponse> {
  const res = await authApi.post<BackendCredentialResponse>(
    `/bus-companies/${companyId}/drivers/${driverId}/reset-password`,
    wrapRequest(payload ?? {})
  );
  return {
    driverId: res.driver.driverId,
    fullName: res.driver.fullName,
    login: res.driver.phone ?? res.driver.email ?? "",
    temporaryPassword: res.temporaryPassword,
  };
}
