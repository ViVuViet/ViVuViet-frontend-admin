import { describe, expect, it } from "vitest";

import type { CompanyCustomerDetailResponse } from "@/api/khach-hang/api/types";
import { makeCustomer, makeCustomerDetail } from "@/test/fixtures/customers";
import { makeTicket } from "@/test/fixtures/tickets";
import { mapCustomer, mapCustomerDetail } from "../map-customer";
import { tachEmail } from "../tach-email";

describe("mapCustomer — danh sách khách hàng", () => {
  it("map trường cơ bản và mốc đặt gần nhất", () => {
    expect(mapCustomer(makeCustomer())).toMatchObject({
      id: "customer-1",
      ten: "Trần Thị B",
      soDienThoai: "0987654321",
      email: "b@x.com",
      datGanNhat: "10/01/2026",
      ngayTaoTaiKhoan: null,
      veDaDat: 3,
      tongChiTieu: 0,
      lichSuVe: [],
    });
  });

  it("mốc đặt gần nhất thiếu/không hợp lệ hiển thị —", () => {
    expect(mapCustomer(makeCustomer({ lastBookingAt: null })).datGanNhat).toBe(
      "—",
    );
    expect(
      mapCustomer(makeCustomer({ lastBookingAt: "abc" })).datGanNhat,
    ).toBe("—");
  });

  it("không gán trạng thái tài khoản vì backend không cung cấp (BUG-ADM-07)", () => {
    expect(mapCustomer(makeCustomer())).not.toHaveProperty("trangThai");
  });
});

describe("mapCustomerDetail — chi tiết khách", () => {
  it("map tổng chi tiêu, số đơn, ngày tạo và lịch sử vé", () => {
    const detail = mapCustomerDetail(makeCustomerDetail());

    expect(detail.ngayTaoTaiKhoan).toBe("01/12/2025");
    expect(detail.veDaDat).toBe(1);
    expect(detail.tongChiTieu).toBe(500000);
    expect(detail.lichSuVe).toEqual([
      {
        maVe: "TK-1",
        tuyen: "Hà Nội → Vinh",
        thoiGian: "15/01/2026",
        daThuTien: true,
        ghe: "A01",
        trangThai: "Hoàn thành",
      },
    ]);
  });

  it("chỉ cộng tiền các đơn CONFIRMED", () => {
    const base = makeCustomerDetail();
    const detail = mapCustomerDetail({
      ...base,
      bookings: [
        ...base.bookings,
        { ...base.bookings[0], id: "b2", status: "CANCELLED", quotedTotalAmount: 999 },
        { ...base.bookings[0], id: "b3", status: "HOLDING", quotedTotalAmount: 111 },
      ],
    });

    expect(detail.tongChiTieu).toBe(500000);
    expect(detail.veDaDat).toBe(3);
  });

  it("sắp xếp lịch sử vé mới nhất lên đầu, mốc xấu xuống cuối", () => {
    const base = makeCustomerDetail();
    const booking = base.bookings[0];
    const detail = mapCustomerDetail({
      ...base,
      bookings: [
        {
          ...booking,
          id: "old",
          trip: { ...booking.trip, departureAt: "2026-01-01T08:00:00+07:00" },
          tickets: [makeTicket({ ticketCode: "OLD" })],
        },
        {
          ...booking,
          id: "new",
          trip: { ...booking.trip, departureAt: "2026-03-01T08:00:00+07:00" },
          tickets: [makeTicket({ ticketCode: "NEW" })],
        },
        {
          ...booking,
          id: "bad",
          trip: { ...booking.trip, departureAt: "abc" },
          tickets: [makeTicket({ ticketCode: "BAD" })],
        },
      ],
    });

    expect(detail.lichSuVe.map((ve) => ve.maVe)).toEqual([
      "NEW",
      "OLD",
      "BAD",
    ]);
  });

  it("suy ra nhãn trạng thái vé theo trạng thái vé và hành khách", () => {
    const base = makeCustomerDetail();
    const booking = base.bookings[0];
    const statuses = [
      { ticket: makeTicket({ status: "CANCELLED", passengerTripStatus: "DROPPED_OFF" }), label: "Đã hủy" },
      { ticket: makeTicket({ status: "EXPIRED" }), label: "Đã hủy" },
      { ticket: makeTicket({ passengerTripStatus: "NO_SHOW" }), label: "Không lên xe" },
      { ticket: makeTicket({ passengerTripStatus: "PICKED_UP" }), label: "Đã đón" },
      { ticket: makeTicket({ passengerTripStatus: "WAITING_PICKUP" }), label: "Đã đặt" },
    ] as const;

    for (const item of statuses) {
      const detail = mapCustomerDetail({
        ...base,
        bookings: [
          {
            ...booking,
            tickets: [item.ticket as CompanyCustomerDetailResponse["bookings"][0]["tickets"][0]],
          },
        ],
      });
      expect(detail.lichSuVe[0].trangThai).toBe(item.label);
    }
  });
});

describe("tachEmail", () => {
  it("tách phần trước/sau @ cuối cùng", () => {
    expect(tachEmail("a.b@x.com")).toEqual({ local: "a.b", domain: "x.com" });
    expect(tachEmail("a@b@c.com")).toEqual({ local: "a@b", domain: "c.com" });
  });

  it("email không hợp lệ trả nguyên phần local, domain rỗng", () => {
    expect(tachEmail("abc")).toEqual({ local: "abc", domain: "" });
    expect(tachEmail("@x.com")).toEqual({ local: "@x.com", domain: "" });
    expect(tachEmail("a@")).toEqual({ local: "a", domain: "" });
  });
});