import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { ChuyenRecord, NguoiXuLyOption } from "../../_data/chuyen";
import { ChuyenSucoXuLyModal } from "../chuyen-suco-xu-ly-modal";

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
      trangThai: "mo",
    },
    taoLuc: "10/01 · 09:30",
    ...overrides,
  };
}

const OPTIONS: NguoiXuLyOption[] = [
  { value: "admin-1", label: "Nguyễn Văn A" },
];

function renderModal(
  props: Partial<Parameters<typeof ChuyenSucoXuLyModal>[0]> = {},
) {
  const onConfirm = props.onConfirm ?? vi.fn();
  return {
    onConfirm,
    ...render(
      <ChuyenSucoXuLyModal
        trip={trip()}
        nguoiOptions={OPTIONS}
        onClose={() => {}}
        {...props}
        onConfirm={onConfirm}
      />,
    ),
  };
}

describe("ChuyenSucoXuLyModal — nhận xử lý sự cố", () => {
  it("thiếu người xử lý/biện pháp thì báo lỗi và không gọi API", async () => {
    const user = userEvent.setup();
    const { onConfirm } = renderModal();

    await user.click(screen.getByRole("button", { name: "Nhận xử lý" }));

    expect(
      await screen.findByText("Chọn người xử lý và biện pháp dự kiến."),
    ).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("đang xử lý thì khóa nút và đổi nhãn (BUG-ADM-10)", () => {
    renderModal({ submitting: true });

    const button = screen.getByRole("button", { name: /Đang xử lý/ });
    expect(button).toBeDisabled();
  });
});
