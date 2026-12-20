import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";

import {
  getQueryClient,
  registerQueryClient,
} from "@/api/query-client-registry";

describe("query-client-registry", () => {
  afterEach(() => registerQueryClient(null));

  it("mặc định chưa đăng ký → null", () => {
    registerQueryClient(null);
    expect(getQueryClient()).toBeNull();
  });

  it("đăng ký rồi đọc lại đúng instance", () => {
    const client = new QueryClient();
    registerQueryClient(client);
    expect(getQueryClient()).toBe(client);
  });

  it("đăng ký null để gỡ (cleanup của Provider)", () => {
    const client = new QueryClient();
    registerQueryClient(client);
    registerQueryClient(null);
    expect(getQueryClient()).toBeNull();
  });
});
