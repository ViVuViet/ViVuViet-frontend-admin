import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { useSessionStore } from "@/global-states/session-store";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { makeMe } from "@/test/fixtures/me";
import { server } from "@/test/msw/server";
import { replace } from "@/test/mocks/next-navigation";

import { LoginForm } from "../login-form";

const base = API_BASE_URL;

function renderForm() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  useSessionStore.setState({ user: null, expiresAt: null, hydrated: true });
  replace.mockClear();
  return render(<LoginForm />, { wrapper: Wrapper });
}

function loginHandler(code = 0, message = "OK") {
  return http.post(`${base}/auth/login`, () =>
    HttpResponse.json(
      code === 0
        ? makeEnvelope({
            tokenType: "Bearer",
            accessToken: "access-1",
            refreshToken: "refresh-1",
            expiresIn: 3600,
          })
        : makeEnvelope(null, code, message),
    ),
  );
}

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(
    screen.getByLabelText("Số điện thoại hoặc email"),
    "admin@x.com",
  );
  await user.type(screen.getByLabelText("Mật khẩu"), "secret123");
}

describe("LoginForm — đăng nhập quản trị", () => {
  it("bỏ trống thông tin thì báo lỗi, không gọi API", async () => {
    const user = userEvent.setup();
    let calls = 0;
    server.use(
      http.post(`${base}/auth/login`, () => {
        calls += 1;
        return HttpResponse.json(makeEnvelope(null, 0, "OK"));
      }),
    );
    renderForm();

    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Vui lòng kiểm tra lại thông tin đã nhập.",
    );
    expect(calls).toBe(0);
  });

  it("sai thông tin đăng nhập thì hiển thị thông điệp lỗi từ backend", async () => {
    const user = userEvent.setup();
    server.use(loginHandler(1, "Sai thông tin đăng nhập"));
    renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Sai thông tin đăng nhập"),
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("đăng nhập thành công với quyền admin thì chuyển hướng /tong-quan", async () => {
    const user = userEvent.setup();
    server.use(loginHandler(), http.get(`${base}/me`, () => HttpResponse.json(makeEnvelope(makeMe()))));
    renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(
      () => expect(replace).toHaveBeenCalledWith("/tong-quan"),
      { timeout: 3000 },
    );
  });

  it("tài khoản chưa kích hoạt thì bị chặn ngay tại form", async () => {
    const user = userEvent.setup();
    server.use(
      loginHandler(),
      http.get(`${base}/me`, () =>
        HttpResponse.json(makeEnvelope(makeMe({ accountStatus: "PENDING" }))),
      ),
    );
    renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "chưa được kích hoạt",
      ),
    );
    expect(replace).not.toHaveBeenCalled();
  });
});
