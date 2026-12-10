import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { ChuyenRecord } from "../../_data/chuyen";
import { ChuyenSucoKetQuaModal } from "../chuyen-suco-ket-qua-modal";

function trip(overrides: Partial<ChuyenRecord> = {}): ChuyenRecord {
  return {
    id: "trip-1",
    ma: "VC-1001",
    ngayISO: "2026-01-15",
    gio: "08:00",
    tuyenId: "route-1",
    tuyen: "Hà Nội → Vinh",
    taixeId: null,
    taixe: null,
    xeId: null,
    xeBienSo: null,
    xeLoai: null,
    soChoMo: 0,
    sucChua: 16,
    daDat: 0,
    giaVe: 250000,
    trangThai: "dang-thuc-hien",
    trangThaiBackend: "IN_PROGRESS",
    salesStatus: "OPEN",
    daKhoiHanh: true,
    lenh: null,
    thoiLuong: 90,
    huyLuc: null,
    lyDoHuy: null,
    moTaHuy: null,
    suco: {
      id: "incident-1",
      moTa: "Xe hỏng giữa đường",
      loai: "vehicle",
      baoLuc: "cao",
      trangThai: "dang-xu-ly",
    },
    taoLuc: "10/01 · 09:30",
    ...overrides,
  };
}

function renderModal(
  props: Partial<Parameters<typeof ChuyenSucoKetQuaModal>[0]> = {},
) {
  const onConfirm = props.onConfirm ?? vi.fn();
  return {
    onConfirm,
    ...render(
      <ChuyenSucoKetQuaModal
        trip={trip()}
        onClose={() => {}}
        {...props}
        onConfirm={onConfirm}
      />,
    ),
  };
}

describe("ChuyenSucoKetQuaModal — ghi nhận kết quả sự cố", () => {
  it("thiếu biện pháp/kết quả thì báo lỗi và không gọi API", async () => {
    const user = userEvent.setup();
    const { onConfirm } = renderModal();

    await user.click(
      screen.getByRole("button", { name: "Ghi nhận và đóng sự cố" }),
    );

    expect(
      await screen.findByText("Chọn biện pháp thực tế và ghi kết quả xử lý."),
    ).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("đang xử lý thì khóa nút và đổi nhãn (BUG-ADM-10)", () => {
    renderModal({ submitting: true });

    const button = screen.getByRole("button", { name: /Đang xử lý/ });
    expect(button).toBeDisabled();
  });
});
