import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { makeEnvelope } from "@/test/fixtures/envelope";
import { server } from "@/test/msw/server";

import { getCustomerAPI } from "../get-customer";
import { listCustomersAPI } from "../list-customers";

const base = API_BASE_URL;

describe("listCustomersAPI — danh sách khách hàng", () => {
  it("map đúng trường và KHÔNG bịa accountStatus (BUG-ADM-07)", async () => {
    server.use(
      http.get(`${base}/bus-companies/c1/customers`, () =>
        HttpResponse.json(
          makeEnvelope([
            {
              customerId: "cu-1",
              fullName: "Trần Thị B",
              phone: "0987654321",
              email: "b@x.com",
              bookingCount: 3,
              confirmedBookingCount: 2,
              totalSpentAmount: 500000,
              lastBookingAt: "2026-01-10T08:00:00+07:00",
            },
          ]),
        ),
      ),
    );

    const rows = await listCustomersAPI("c1");

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: "cu-1",
      fullName: "Trần Thị B",
      phone: "0987654321",
      email: "b@x.com",
      bookingCount: 3,
      lastBookingAt: "2026-01-10T08:00:00+07:00",
    });
    /* Backend không trả trạng thái tài khoản → không được tự gán. */
    expect(rows[0]).not.toHaveProperty("accountStatus");
  });
});

describe("getCustomerAPI — chi tiết khách hàng", () => {
  it("KHÔNG gán ngày đặt vé gần nhất vào ngày tạo tài khoản (BUG-ADM-06)", async () => {
    server.use(
      http.get(`${base}/bus-companies/c1/customers/cu-1`, () =>
        HttpResponse.json(
          makeEnvelope({
            customer: {
              customerId: "cu-1",
              fullName: "Trần Thị B",
              phone: "0987654321",
              email: "b@x.com",
              bookingCount: 1,
              confirmedBookingCount: 1,
              totalSpentAmount: 250000,
              lastBookingAt: "2026-01-10T08:00:00+07:00",
            },
            bookings: [],
          }),
        ),
      ),
    );

    const detail = await getCustomerAPI("c1", "cu-1");

    /* Backend chưa trả ngày tạo tài khoản → để rỗng, UI hiển thị "—". */
    expect(detail.createdAt).toBe("");
    expect(detail.updatedAt).toBe("");
    expect(detail).not.toHaveProperty("accountStatus");
  });
});
