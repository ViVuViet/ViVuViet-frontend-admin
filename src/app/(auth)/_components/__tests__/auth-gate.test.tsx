import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { setItem, setJSON } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { replace } from "@/test/mocks/next-navigation";

import { AuthGate } from "../auth-gate";

describe("AuthGate — chặn form đăng nhập khi đã có phiên", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, expiresAt: null, hydrated: false });
    replace.mockClear();
  });

  it("chưa có phiên thì render form con sau khi hydrate", async () => {
    render(
      <AuthGate>
        <p>Nội dung form đăng nhập</p>
      </AuthGate>,
    );

    expect(await screen.findByText("Nội dung form đăng nhập")).toBeInTheDocument();
    expect(screen.queryByText("Đang tải phiên đăng nhập...")).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it("đã có phiên hợp lệ (user + token) thì điều hướng về /tong-quan", async () => {
    setJSON(STORAGE_KEYS.AUTH_ADMIN, { name: "Quản trị viên", id: "u1" });
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "token-abc");

    render(
      <AuthGate>
        <p>Nội dung form đăng nhập</p>
      </AuthGate>,
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/tong-quan"));
    expect(screen.queryByText("Nội dung form đăng nhập")).toBeInTheDocument();
  });

  it("user có nhưng thiếu token thì vẫn hiển thị form", async () => {
    setJSON(STORAGE_KEYS.AUTH_ADMIN, { name: "Quản trị viên", id: "u1" });

    render(
      <AuthGate>
        <p>Nội dung form đăng nhập</p>
      </AuthGate>,
    );

    expect(await screen.findByText("Nội dung form đăng nhập")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
