import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CompanyDriverCredentialResponse } from "@/api/tai-xe/api/types";

import { TaiXeCredentialModal } from "../tai-xe-credential-modal";

const CREDENTIAL: CompanyDriverCredentialResponse = {
  driverId: "tx-1",
  fullName: "Nguyễn Văn Tài",
  login: "0912345678",
  temporaryPassword: "Vvv@123456",
};

function mockClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: vi.fn(writeText) },
  });
}

describe("TaiXeCredentialModal — thông tin đăng nhập cấp một lần", () => {
  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    });
  });

  it("không render hộp thoại khi credential null", () => {
    render(
      <TaiXeCredentialModal
        credential={null}
        subtitle="Tạo xong"
        onClose={() => {}}
        onCopied={() => {}}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hiển thị tên đăng nhập và mật khẩu tạm", () => {
    render(
      <TaiXeCredentialModal
        credential={CREDENTIAL}
        subtitle="Đã tạo tài khoản tài xế."
        onClose={() => {}}
        onCopied={() => {}}
      />,
    );

    expect(screen.getByText("Nguyễn Văn Tài")).toBeInTheDocument();
    expect(screen.getByText("0912345678")).toBeInTheDocument();
    expect(screen.getByText("Vvv@123456")).toBeInTheDocument();
  });

  it("sao chép thành công gọi onCopied(true) với nội dung đầy đủ", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const onCopied = vi.fn();
    render(
      <TaiXeCredentialModal
        credential={CREDENTIAL}
        subtitle="x"
        onClose={() => {}}
        onCopied={onCopied}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Sao chép thông tin/ }));

    await waitFor(() => expect(onCopied).toHaveBeenCalledWith(true));
    expect(writeText.mock.calls[0][0]).toContain("0912345678");
    expect(writeText.mock.calls[0][0]).toContain("Vvv@123456");
  });

  it("sao chép thất bại gọi onCopied(false)", async () => {
    const user = userEvent.setup();
    mockClipboard(() => Promise.reject(new Error("không cho phép")));
    const onCopied = vi.fn();
    render(
      <TaiXeCredentialModal
        credential={CREDENTIAL}
        subtitle="x"
        onClose={() => {}}
        onCopied={onCopied}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Sao chép thông tin/ }));

    await waitFor(() => expect(onCopied).toHaveBeenCalledWith(false));
  });

  it("nút 'Xong' gọi onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <TaiXeCredentialModal
        credential={CREDENTIAL}
        subtitle="x"
        onClose={onClose}
        onCopied={() => {}}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Xong" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
