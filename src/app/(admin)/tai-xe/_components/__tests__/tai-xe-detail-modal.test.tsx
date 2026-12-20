import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { CompanyDriverTripResponse } from "@/api/tai-xe/api/types";

import type { TaiXe } from "../../_utils/tai-xe";
import { TaiXeDetailModal } from "../tai-xe-detail-modal";

const DAY = 24 * 60 * 60 * 1000;

function isoInDays(days: number): string {
  return new Date(Date.now() + days * DAY).toISOString().slice(0, 10);
}

function makeTaiXe(overrides: Partial<TaiXe> = {}): TaiXe {
  return {
    id: "tx-1",
    ten: "Nguyễn Văn Tài",
    soDienThoai: "0912345678",
    email: "tai@x.com",
    gplx: "0123 4567 8901",
    gplxRaw: "012345678901",
    hangGplx: "D1",
    hanGplx: isoInDays(200),
    trips30Days: 12,
    trangThai: "active",
    statusNote: "",
    ngayTao: "01/01/2026",
    ...overrides,
  };
}

function makeTrip(
  overrides: Partial<CompanyDriverTripResponse> = {},
): CompanyDriverTripResponse {
  return {
    tripId: "trip-1",
    tripCode: "VC-1001",
    routeName: "Hà Nội - Vinh",
    departureAt: "2026-01-15T08:00:00+07:00",
    expectedArrivalAt: "2026-01-15T14:00:00+07:00",
    status: "SCHEDULED",
    assignmentStatus: "ACCEPTED",
    assignedAt: "2026-01-10T10:00:00+07:00",
    ...overrides,
  };
}

function renderModal(props: Partial<Parameters<typeof TaiXeDetailModal>[0]> = {}) {
  return render(
    <TaiXeDetailModal
      taiXe={makeTaiXe()}
      loading={false}
      trips={[]}
      tripsLoading={false}
      tripsError={false}
      onClose={() => {}}
      onEditRequest={() => {}}
      onResetRequest={() => {}}
      onToggleStatus={() => {}}
      {...props}
    />,
  );
}

describe("TaiXeDetailModal — chi tiết tài xế", () => {
  it("không render hộp thoại khi chưa chọn tài xế", () => {
    renderModal({ taiXe: null });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hiển thị thông tin cơ bản và ghi chú trạng thái", () => {
    renderModal({ taiXe: makeTaiXe({ statusNote: "Tạm khóa theo điều phối" }) });

    expect(screen.getByText("0912345678")).toBeInTheDocument();
    expect(screen.getByText("D1 · 0123 4567 8901")).toBeInTheDocument();
    expect(screen.getByText("Tạm khóa theo điều phối")).toBeInTheDocument();
  });

  it("đang cập nhật thông tin mới nhất thì hiển thị dòng tải", () => {
    renderModal({ loading: true });
    expect(
      screen.getByText("Đang cập nhật thông tin mới nhất…"),
    ).toBeInTheDocument();
  });

  it("GPLX quá hạn hiển thị badge 'Đã hết hạn'", () => {
    renderModal({ taiXe: makeTaiXe({ hanGplx: isoInDays(-1) }) });
    expect(screen.getByText("Đã hết hạn")).toBeInTheDocument();
  });

  it("GPLX sắp hết hạn hiển thị số ngày còn lại", () => {
    renderModal({ taiXe: makeTaiXe({ hanGplx: isoInDays(10) }) });
    expect(screen.getByText(/Còn \d+ ngày/)).toBeInTheDocument();
  });

  it("chuyến đang tải hiển thị trạng thái tải", () => {
    renderModal({ tripsLoading: true });
    expect(
      screen.getByText("Đang tải chuyến được phân công..."),
    ).toBeInTheDocument();
  });

  it("lỗi tải chuyến hiển thị thông báo lỗi", () => {
    renderModal({ tripsError: true });
    expect(
      screen.getByText("Không tải được danh sách chuyến được phân công."),
    ).toBeInTheDocument();
  });

  it("chưa có chuyến hiển thị thông báo trống", () => {
    renderModal({ trips: [] });
    expect(
      screen.getByText("Tài xế chưa được phân công chuyến nào gần đây."),
    ).toBeInTheDocument();
  });

  it("hiển thị danh sách chuyến được phân công", () => {
    renderModal({ trips: [makeTrip()] });

    expect(screen.getByText("VC-1001")).toBeInTheDocument();
    expect(screen.getByText("Hà Nội - Vinh")).toBeInTheDocument();
    expect(screen.getByText("Sắp chạy")).toBeInTheDocument();
  });

  it("tài xế bị khóa hiển thị nút 'Mở khóa'", () => {
    renderModal({ taiXe: makeTaiXe({ trangThai: "locked" }) });
    expect(screen.getByRole("button", { name: /Mở khóa/ })).toBeInTheDocument();
  });

  it("các nút thao tác gọi đúng handler", async () => {
    const user = userEvent.setup();
    const onEditRequest = vi.fn();
    const onResetRequest = vi.fn();
    const onToggleStatus = vi.fn();
    render(
      <TaiXeDetailModal
        taiXe={makeTaiXe()}
        loading={false}
        trips={[]}
        tripsLoading={false}
        tripsError={false}
        onClose={() => {}}
        onEditRequest={onEditRequest}
        onResetRequest={onResetRequest}
        onToggleStatus={onToggleStatus}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Đặt lại mật khẩu/ }));
    await user.click(screen.getByRole("button", { name: /Khóa tài khoản/ }));
    await user.click(screen.getByRole("button", { name: /Sửa thông tin/ }));

    expect(onResetRequest).toHaveBeenCalledTimes(1);
    expect(onToggleStatus).toHaveBeenCalledTimes(1);
    expect(onEditRequest).toHaveBeenCalledTimes(1);
  });
});
