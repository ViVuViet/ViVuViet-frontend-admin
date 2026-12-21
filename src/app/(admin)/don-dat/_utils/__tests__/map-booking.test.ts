import { describe, expect, it } from "vitest";

import { makeBookingDetail, makeBookingSummary } from "@/test/fixtures/bookings";
import { makeTicket } from "@/test/fixtures/tickets";
import {
  mapBookingDetail,
  mapBookingRow,
  mocThoiGian,
} from "../map-booking";

describe("mocThoiGian", () => {
  it("định dạng dd/mm · HH:mm theo giờ local", () => {
    expect(mocThoiGian("2026-01-15T08:05:00+07:00")).toBe("15/01 · 08:05");
  });

  it("thiếu/không hợp lệ trả —", () => {
    expect(mocThoiGian(null)).toBe("—");
    expect(mocThoiGian("abc")).toBe("—");
  });
});

describe("mapBookingRow", () => {
  it("map dòng đơn và nhãn tuyến suy ra từ khu vực", () => {
    expect(mapBookingRow(makeBookingSummary())).toEqual({
      id: "booking-1",
      ma: "BK-1001",
      khach: "Trần Thị B",
      sdt: "0987654321",
      chuyen: "VC-1001",
      tuyen: "Hà Nội → Vinh",
      khoiHanh: "15/01 · 08:00",
      soVe: 2,
      ghe: "A01, A02",
      tien: 500000,
      currency: "VND",
      trangThai: "BOOKED",
      passengerTripStatus: "WAITING_PICKUP",
      holdExpiresAt: null,
    });
  });

  it("không có ghế hiển thị chuỗi rỗng", () => {
    expect(mapBookingRow(makeBookingSummary({ seatCodes: [] })).ghe).toBe("");
  });
});

describe("mapBookingDetail", () => {
  it("map đầy đủ chuyến, phân công, vé và lịch sử", () => {
    const detail = mapBookingDetail(makeBookingDetail());

    expect(detail).toMatchObject({
      ma: "BK-1001",
      trangThai: "BOOKED",
      khach: "Trần Thị B",
      sdt: "0987654321",
      email: "b@x.com",
      pickupAddress: "12 Lê Lợi, Hà Nội",
      dropoffAddress: "45 Quang Trung, Vinh",
      tien: 500000,
    });

    expect(detail.chuyen).toEqual({
      ma: "VC-1001",
      tuyen: "Hà Nội → Vinh",
      khoiHanh: "15/01 · 08:00",
      denDuKien: "15/01 · 14:00",
      trangThai: "SCHEDULED",
      hotline: "1900 1234",
    });

    expect(detail.phanCong).toEqual({
      taiXe: "Nguyễn Văn Tài",
      sdtTaiXe: "0912345678",
      bienSo: "29B-12345",
      loaiXe: "Ford Transit · 16 chỗ",
    });

    expect(detail.tickets[0]).toMatchObject({
      maVe: "TK-1",
      ghe: "A01",
      tien: 250000,
      trangThai: "CONFIRMED",
      passengerTripStatus: "DROPPED_OFF",
    });

    expect(detail.history).toEqual([
      {
        eventType: "BOOKING_CREATED",
        title: "Tạo đơn",
        occurredAt: "10/01 · 08:00",
        description: null,
        done: true,
      },
      {
        eventType: "BOOKING_CONFIRMED",
        title: "Xác nhận",
        occurredAt: "—",
        description: null,
        done: false,
      },
    ]);
  });

  it("fallback — khi thiếu email/địa chỉ và chưa phân công", () => {
    const detail = mapBookingDetail(
      makeBookingDetail({
        contactEmail: "",
        pickupAddress: "",
        dropoffAddress: "",
        assignment: null,
        tickets: [
          makeTicket({
            passengerPhone: "",
            pickupAddress: "",
            dropoffAddress: "",
          }),
        ],
      }),
    );

    expect(detail).toMatchObject({
      email: "—",
      pickupAddress: "—",
      dropoffAddress: "—",
      phanCong: null,
    });
    expect(detail.tickets[0]).toMatchObject({
      sdt: "0987654321",
      diemDon: "—",
      diemTra: "—",
    });
  });

  it("đơn đã hủy có lý do/thời điểm hủy", () => {
    const detail = mapBookingDetail(
      makeBookingDetail({
        status: "CANCELLED",
        viewStatus: "CANCELLED",
        cancelledAt: "2026-01-11T09:00:00+07:00",
        cancellationReason: "Khách yêu cầu",
      }),
    );
    expect(detail).toMatchObject({
      trangThai: "CANCELLED",
      lyDoHuy: "Khách yêu cầu",
      huyLuc: "11/01 · 09:00",
    });
  });
});