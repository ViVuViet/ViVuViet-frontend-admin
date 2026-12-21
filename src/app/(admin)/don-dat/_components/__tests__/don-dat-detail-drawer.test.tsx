import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { DonDatDetail } from "../../_utils/map-booking";
import { DonDatDetailDrawer } from "../don-dat-detail-drawer";

function makeDetail(overrides: Partial<DonDatDetail> = {}): DonDatDetail {
  return {
    id: "bk-1",
    ma: "BK-1001",
    trangThai: "BOOKED",
    passengerTripStatus: "WAITING_PICKUP",
    khach: "Trần Thị B",
    sdt: "0987654321",
    email: "b@x.com",
    pickupAddress: "12 Lê Lợi, Hà Nội",
    dropoffAddress: "45 Quang Trung, Vinh",
    tien: 500000,
    currency: "VND",
    chuyen: {
      ma: "VC-1001",
      tuyen: "Hà Nội - Vinh",
      khoiHanh: "15/01 · 08:00",
      denDuKien: "15/01 · 14:00",
      trangThai: "SCHEDULED",
      hotline: "1900 1234",
    },
    phanCong: {
      taiXe: "Nguyễn Văn Tài",
      sdtTaiXe: "0912345678",
      bienSo: "29B-12345",
      loaiXe: "Ford Transit · 16 chỗ",
    },
    tickets: [
      {
        id: "tk-1",
        maVe: "TK-1",
        khach: "Trần Thị B",
        sdt: "0987654321",
        ghe: "A01",
        diemDon: "12 Lê Lợi",
        diemTra: "45 Quang Trung",
        tien: 250000,
        trangThai: "CONFIRMED",
        passengerTripStatus: "WAITING_PICKUP",
      },
    ],
    history: [
      {
        eventType: "BOOKING_CREATED",
        title: "Tạo đơn",
        occurredAt: "10/01 · 08:00",
        description: null,
        done: true,
      },
    ],
    lyDoHuy: null,
    huyLuc: null,
    taoLuc: "10/01 · 08:00",
    ...overrides,
  };
}

function renderDrawer(
  props: Partial<Parameters<typeof DonDatDetailDrawer>[0]> = {},
) {
  const onClose = props.onClose ?? vi.fn();
  const onCancel = props.onCancel ?? vi.fn();
  return {
    onClose,
    onCancel,
    ...render(
      <DonDatDetailDrawer
        detail={makeDetail()}
        open
        loading={false}
        error={null}
        {...props}
        onClose={onClose}
        onCancel={onCancel}
      />,
    ),
  };
}

describe("DonDatDetailDrawer — ngăn kéo chi tiết đơn đặt", () => {
  it("không render khi open=false", () => {
    const { container } = renderDrawer({ open: false });
    expect(container).toBeEmptyDOMElement();
  });

  it("đang tải và chưa có chi tiết thì hiển thị trạng thái tải", () => {
    renderDrawer({ detail: null, loading: true });

    expect(screen.getByText("Đang tải chi tiết đơn...")).toBeInTheDocument();
  });

  it("lỗi tải chi tiết thì hiển thị thông điệp lỗi", () => {
    renderDrawer({ detail: null, error: "Mất kết nối máy chủ" });

    expect(screen.getByText("Không tải được chi tiết đơn")).toBeInTheDocument();
    expect(screen.getByText("Mất kết nối máy chủ")).toBeInTheDocument();
  });

  it("hiển thị thông tin chuyến, phân công và vé", () => {
    renderDrawer();

    expect(screen.getByText("VC-1001")).toBeInTheDocument();
    expect(screen.getByText("29B-12345 · Ford Transit · 16 chỗ")).toBeInTheDocument();
    expect(screen.getByText("Vé (1)")).toBeInTheDocument();
    expect(screen.getByText("Ghế A01")).toBeInTheDocument();
  });

  it("chuyến chưa phân công hiển thị thông báo riêng", () => {
    renderDrawer({ detail: makeDetail({ phanCong: null }) });

    expect(
      screen.getByText("Chuyến chưa có phân công hợp lệ."),
    ).toBeInTheDocument();
  });

  it("đơn đã hủy có lý do hiển thị khối lý do hủy", () => {
    renderDrawer({
      detail: makeDetail({ lyDoHuy: "Khách đổi kế hoạch", huyLuc: "10/01 · 09:00" }),
    });

    expect(screen.getByText(/Khách đổi kế hoạch/)).toBeInTheDocument();
  });

  it("đơn đã hoàn thành KHÔNG hiển thị nút Hủy đơn", () => {
    renderDrawer({ detail: makeDetail({ trangThai: "COMPLETED" }) });

    expect(screen.queryByRole("button", { name: /Hủy đơn/ })).toBeNull();
  });

  it("đơn đang đặt hiển thị nút Hủy đơn gọi onCancel", async () => {
    const user = userEvent.setup();
    const { onCancel } = renderDrawer({ detail: makeDetail({ trangThai: "BOOKED" }) });

    await user.click(screen.getByRole("button", { name: /Hủy đơn/ }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
