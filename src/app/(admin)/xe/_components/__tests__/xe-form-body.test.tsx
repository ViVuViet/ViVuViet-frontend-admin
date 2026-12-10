import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { Xe } from "../../_data/vehicles";
import type { XeFormState } from "../../_utils/xe-form";
import { XeFormBody } from "../xe-form-body";

const VALID_FORM: XeFormState = {
  bienSo: "29B-12345",
  loaiXe: "Ford Transit",
  soCho: "16",
  trangThai: "Đang hoạt động",
};

function renderForm(props: Partial<Parameters<typeof XeFormBody>[0]> = {}) {
  const onSave = props.onSave ?? vi.fn();
  return {
    onSave,
    ...render(
      <XeFormBody
        initial={VALID_FORM}
        isEdit={false}
        capacityLocked={false}
        vehicles={[]}
        saving={false}
        onClose={() => {}}
        {...props}
        onSave={onSave}
      />,
    ),
  };
}

describe("XeFormBody — form thêm/sửa xe", () => {
  it("submit dữ liệu hợp lệ gọi onSave với giá trị đã trim", async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm();

    await user.click(screen.getByRole("button", { name: "Lưu xe" }));

    expect(onSave).toHaveBeenCalledWith({
      bienSo: "29B-12345",
      loaiXe: "Ford Transit",
      soCho: 16,
      trangThai: "Đang hoạt động",
    });
  });

  it("bỏ trống biển số thì báo lỗi và không lưu", async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm({
      initial: { ...VALID_FORM, bienSo: "" },
    });

    await user.click(screen.getByRole("button", { name: "Lưu xe" }));

    expect(screen.getByRole("status")).toHaveTextContent("Nhập biển số xe.");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("sức chứa 0 bị từ chối", async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm({
      initial: { ...VALID_FORM, soCho: "0" },
    });

    await user.click(screen.getByRole("button", { name: "Lưu xe" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Sức chứa phải từ 1 đến 50 chỗ.",
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it("biển số trùng trong đội xe bị từ chối", async () => {
    const user = userEvent.setup();
    const existing: Xe = {
      id: "v1",
      bienSo: "29B-12345",
      loaiXe: "X",
      soCho: 16,
      hasSeatLayout: false,
      trangThai: "Đang hoạt động",
    };
    const { onSave } = renderForm({
      initial: { ...VALID_FORM, bienSo: " 29b-12345 " },
      vehicles: [existing],
    });

    await user.click(screen.getByRole("button", { name: "Lưu xe" }));

    expect(screen.getByRole("status")).toHaveTextContent(/đã tồn tại trong đội xe/);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("sức chứa bị khóa theo sơ đồ ghế thì input disabled và có gợi ý", () => {
    renderForm({ capacityLocked: true });

    expect(screen.getByLabelText(/Sức chứa/)).toBeDisabled();
    expect(
      screen.getByText(/Sức chứa lấy theo sơ đồ ghế đã cấu hình/),
    ).toBeInTheDocument();
  });

  it("đang lưu thì khóa nút Lưu/Hủy và không gọi onSave (BUG-ADM-08)", async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm({ saving: true });

    const saveButton = screen.getByRole("button", { name: /Lưu/ });
    expect(saveButton).toBeDisabled();
    expect(screen.getByRole("button", { name: "Hủy" })).toBeDisabled();

    await user.click(saveButton);
    expect(onSave).not.toHaveBeenCalled();
  });
});
