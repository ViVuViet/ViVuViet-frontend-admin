import type { ApiEnvelope } from "@/api/types";

/* Envelope chuẩn backend: { code, message, wsResponse }. */
export function makeEnvelope<T>(
  wsResponse: T,
  code = 0,
  message = "OK"
): ApiEnvelope<T> {
  return { code, message, wsResponse };
}
