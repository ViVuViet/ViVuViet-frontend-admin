import type {
  CompanyCustomerDetailResponse,
  CompanyCustomerResponse,
} from "@/api/khach-hang/api/types";
import { makeTicket } from "./tickets";

export function makeCustomer(
  overrides: Partial<CompanyCustomerResponse> = {}
): CompanyCustomerResponse {
  return {
    id: "customer-1",
    fullName: "Trần Thị B",
    email: "b@x.com",
    phone: "0987654321",
    accountStatus: "ACTIVE",
    bookingCount: 3,
    lastBookingAt: "2026-01-10T08:00:00+07:00",
    ...overrides,
  };
}

export function makeCustomerDetail(
  overrides: Partial<CompanyCustomerDetailResponse> = {}
): CompanyCustomerDetailResponse {
  return {
    id: "customer-1",
    fullName: "Trần Thị B",
    email: "b@x.com",
    phone: "0987654321",
    accountStatus: "ACTIVE",
    phoneVerifiedAt: "2025-12-01T00:00:00+07:00",
    createdAt: "2025-12-01T00:00:00+07:00",
    updatedAt: "2026-01-10T08:00:00+07:00",
    bookings: [
      {
        id: "booking-1",
        bookingCode: "BK-1001",
        status: "CONFIRMED",
        contactName: "Trần Thị B",
        contactPhone: "0987654321",
        contactEmail: "b@x.com",
        quotedTotalAmount: 500000,
        currency: "VND",
        holdExpiresAt: null,
        confirmedAt: "2026-01-10T08:05:00+07:00",
        cancelledAt: null,
        createdAt: "2026-01-10T08:00:00+07:00",
        trip: {
          id: "trip-1",
          tripCode: "VC-1001",
          status: "SCHEDULED",
          departureAt: "2026-01-15T08:00:00+07:00",
          expectedArrivalAt: "2026-01-15T14:00:00+07:00",
          companyId: "company-1",
          companyName: "Nhà xe Phương Nam",
          companyHotline: "1900",
          timezone: "Asia/Ho_Chi_Minh",
          routeId: "route-1",
          routeCode: "HN-VINH",
          routeName: "Hà Nội - Vinh",
          originAreaId: "area-hn",
          originAreaName: "Hà Nội",
          destinationAreaId: "area-vinh",
          destinationAreaName: "Vinh",
        },
        tickets: [makeTicket()],
      },
    ],
    ...overrides,
  };
}