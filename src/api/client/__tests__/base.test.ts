import { afterEach, describe, expect, it, vi } from "vitest";

const ORIGINAL_PUBLIC = process.env.NEXT_PUBLIC_API_BASE_URL;
const ORIGINAL_API = process.env.API_BASE_URL;

async function loadBase() {
  vi.resetModules();
  return import("@/api/client/base");
}

describe("API_BASE_URL — thứ tự đọc biến môi trường", () => {
  afterEach(() => {
    if (ORIGINAL_PUBLIC === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = ORIGINAL_PUBLIC;
    if (ORIGINAL_API === undefined) delete process.env.API_BASE_URL;
    else process.env.API_BASE_URL = ORIGINAL_API;
    vi.resetModules();
  });

  it("ưu tiên NEXT_PUBLIC_API_BASE_URL", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://public";
    process.env.API_BASE_URL = "http://api";
    const mod = await loadBase();
    expect(mod.API_BASE_URL).toBe("http://public");
  });

  it("fallback sang API_BASE_URL khi thiếu NEXT_PUBLIC", async () => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
    process.env.API_BASE_URL = "http://api";
    const mod = await loadBase();
    expect(mod.API_BASE_URL).toBe("http://api");
  });

  it("fallback cuối cùng là http://localhost:8080", async () => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
    delete process.env.API_BASE_URL;
    const mod = await loadBase();
    expect(mod.API_BASE_URL).toBe("http://localhost:8080");
  });

  it("CLIENT_CONFIG dùng chung baseURL/timeout/Content-Type", async () => {
    const mod = await loadBase();
    expect(mod.CLIENT_CONFIG).toMatchObject({
      baseURL: mod.API_BASE_URL,
      timeout: 15000,
      headers: { "Content-Type": "application/json" },
    });
  });
});
