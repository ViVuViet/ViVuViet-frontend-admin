import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, setItem, setJSON } from "@/config/storage";
import { useCompanyStore } from "../company-store";
import {
  hasStoredToken,
  useSessionStore,
} from "../session-store";

function resetStores() {
  useSessionStore.setState({ user: null, expiresAt: null, hydrated: false });
  useCompanyStore.setState({ companyId: null, hydrated: false });
}

describe("session-store (admin)", () => {
  beforeEach(() => {
    resetStores();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => vi.useRealTimers());

  it("hydrate đọc hồ sơ hợp lệ, bỏ hồ sơ hỏng", () => {
    useSessionStore.getState().hydrate();
    expect(useSessionStore.getState()).toMatchObject({
      user: null,
      expiresAt: null,
      hydrated: true,
    });

    setJSON(STORAGE_KEYS.AUTH_ADMIN, { name: "Quản trị" });
    useSessionStore.getState().hydrate();
    expect(useSessionStore.getState().user).toEqual({ name: "Quản trị" });

    setJSON(STORAGE_KEYS.AUTH_ADMIN, { name: 123 });
    useSessionStore.getState().hydrate();
    expect(useSessionStore.getState().user).toBeNull();

    setItem(STORAGE_KEYS.AUTH_ADMIN, "not-json");
    useSessionStore.getState().hydrate();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("hydrate bỏ expiresAt không hợp lệ", () => {
    setItem(STORAGE_KEYS.EXPIRES_AT, "abc");
    useSessionStore.getState().hydrate();
    expect(useSessionStore.getState().expiresAt).toBeNull();

    setItem(STORAGE_KEYS.EXPIRES_AT, "123456");
    useSessionStore.getState().hydrate();
    expect(useSessionStore.getState().expiresAt).toBe(123456);
  });

  it("login lưu user, token và mốc hết hạn", () => {
    useSessionStore.getState().login(
      { id: "u1", name: "Quản trị" },
      { accessToken: "a1", refreshToken: "r1", expiresIn: 3600 },
    );

    expect(useSessionStore.getState().user).toEqual({
      id: "u1",
      name: "Quản trị",
    });
    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("a1");
    expect(getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBe("r1");
    expect(getItem(STORAGE_KEYS.EXPIRES_AT)).toBe(
      String(Date.now() + 3600 * 1000),
    );
    expect(hasStoredToken()).toBe(true);
  });

  it("expiresIn thiếu/không hợp lệ thì xoá expiresAt, không đặt mốc sai", () => {
    setItem(STORAGE_KEYS.EXPIRES_AT, "999");
    useSessionStore.getState().login(
      { name: "A" },
      { accessToken: "a1", refreshToken: "r1", expiresIn: null },
    );
    expect(getItem(STORAGE_KEYS.EXPIRES_AT)).toBeNull();
    expect(useSessionStore.getState().expiresAt).toBeNull();

    for (const expiresIn of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      useSessionStore.getState().login(
        { name: "A" },
        { accessToken: "a1", refreshToken: "r1", expiresIn },
      );
      expect(useSessionStore.getState().expiresAt).toBeNull();
    }
  });

  it("applyTokens chỉ đổi token/mốc hết hạn, giữ user", () => {
    useSessionStore.setState({ user: { name: "A" } });
    useSessionStore.getState().applyTokens({
      accessToken: "a2",
      refreshToken: "r2",
      expiresIn: 60,
    });

    expect(useSessionStore.getState().user).toEqual({ name: "A" });
    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("a2");
    expect(useSessionStore.getState().expiresAt).toBe(Date.now() + 60_000);
  });

  it("setUser ghi hồ sơ mới xuống storage", () => {
    useSessionStore.getState().setUser({ id: "u2", name: "B" });
    expect(useSessionStore.getState().user).toEqual({ id: "u2", name: "B" });
    expect(JSON.parse(getItem(STORAGE_KEYS.AUTH_ADMIN) ?? "null")).toEqual({
      id: "u2",
      name: "B",
    });
  });

  it("logout xoá toàn bộ phiên + hãng đang chọn", () => {
    useSessionStore.getState().login(
      { name: "A" },
      { accessToken: "a1", refreshToken: "r1", expiresIn: 3600 },
    );
    useCompanyStore.getState().setCompanyId("company-1");

    useSessionStore.getState().logout();

    expect(useSessionStore.getState().user).toBeNull();
    expect(useSessionStore.getState().expiresAt).toBeNull();
    for (const key of Object.values(STORAGE_KEYS)) {
      if (key === STORAGE_KEYS.SELECTED_COMPANY) continue;
      expect(getItem(key)).toBeNull();
    }
    expect(useCompanyStore.getState().companyId).toBeNull();
    expect(hasStoredToken()).toBe(false);
  });
});