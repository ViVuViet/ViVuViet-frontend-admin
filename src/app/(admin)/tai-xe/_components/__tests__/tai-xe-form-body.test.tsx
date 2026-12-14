import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  EMPTY_TAI_XE_FORM,
  type TaiXeFormState,
} from "../../_utils/tai-xe-form";
import { TaiXeFormBody } from "../tai-xe-form-body";

const VALID_FORM: TaiXeFormState = {
  fullName: "Nguyễn Văn An",
  phone: "0912345001",
  email: "an@x.com",
  licenseNumber: "012345678901",
  licenseClass: "B2",
  licenseExpiresOn: "2099-12-31",
};

describe("TaiXeFormBody — form tạo/sửa tài xế", () => {
  it("submit form trống báo lỗi và KHÔNG gọi onSave", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <TaiXeFormBody
        initial={EMPTY_TAI_XE_FORM}
        isEdit={false}
        saving={false}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(screen.getByRole("status")).toHaveTextContent(/Chưa lưu được/);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("GPLX sai định dạng (không đủ 12 số) bị từ chối", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <TaiXeFormBody
        initial={{ ...VALID_FORM, licenseNumber: "123" }}
        isEdit={false}
        saving={false}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(screen.getByRole("status")).toHaveTextContent(/12 chữ số/);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("dữ liệu hợp lệ gọi onSave với giá trị đã chuẩn hóa", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <TaiXeFormBody
        initial={VALID_FORM}
        isEdit={false}
        saving={false}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(onSave).toHaveBeenCalledWith({
      fullName: "Nguyễn Văn An",
      phone: "0912345001",
      email: "an@x.com",
      licenseNumber: "012345678901",
      licenseClass: "B2",
      licenseExpiresOn: "2099-12-31",
    });
  });

  it("chế độ sửa không có thay đổi thì không gửi request rỗng", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <TaiXeFormBody
        initial={VALID_FORM}
        isEdit
        saving={false}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Chưa có thay đổi nào để lưu.",
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it("đang lưu thì khóa nút hủy và nút submit", () => {
    render(
      <TaiXeFormBody
        initial={VALID_FORM}
        isEdit={false}
        saving
        onClose={() => {}}
        onSave={() => {}}
      />,
    );

    expect(screen.getByRole("button", { name: "Hủy" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tạo tài khoản" })).toBeDisabled();
  });

  it("nút 'Hủy' gọi onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <TaiXeFormBody
        initial={EMPTY_TAI_XE_FORM}
        isEdit={false}
        saving={false}
        onClose={onClose}
        onSave={() => {}}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Hủy" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
