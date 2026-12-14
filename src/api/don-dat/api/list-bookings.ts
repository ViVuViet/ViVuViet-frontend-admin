import type { BookingStatus, TicketResponse } from "@/api/booking/types";
import type { TripResponse } from "@/api/chuyen/api/types";
import { dateInTimeZone } from "@/utils/vn-date";

import { authApi } from "../../method";
import type { PageResponse } from "../../types";

import type {
  BookingViewStatus,
  CompanyBookingStatisticsResponse,
  CompanyBookingStatusCountsResponse,
  CompanyBookingSummaryResponse,
  ListBookingsQuery,
} from "./types";

export type BackendBookingItem = {
  id: string;
  bookingCode: string;
  tripId: string;
  customerId: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string | null;
  status: BookingStatus;
  viewStatus: BookingViewStatus;
  quotedTotalAmount: number;
  currency: string;
  holdExpiresAt: string | null;
  confirmedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancellationReason: string | null;
  createdAt: string;
  trip: TripResponse;
  tickets: TicketResponse[];
};

export type BackendCompanyBookingListResponse = {
  page: PageResponse<BackendBookingItem>;
  statusCounts: Partial<Record<BookingViewStatus, number>>;
  statistics: {
    totalBookingsToday: number;
    confirmedBookingsToday: number;
    cancelledBookingsToday: number;
    totalTicketsToday: number;
    quotedRevenueToday: number;
    collectedRevenueToday: number;
  };
};

/* Gọi 1 API gộp trả về page + statusCounts + statistics. */
export function getCompanyBookingsOverviewAPI(
  companyId: string,
  query?: ListBookingsQuery
): Promise<BackendCompanyBookingListResponse> {
  return authApi.get<BackendCompanyBookingListResponse>(
    `/bus-companies/${companyId}/bookings`,
    {
      params: {
        viewStatus: query?.viewStatus,
        routeId: query?.routeId,
        tripId: query?.tripId,
        customerId: query?.customerId,
        fromDate: query?.createdFrom?.slice(0, 10),
        toDate: query?.createdTo?.slice(0, 10),
        departureFrom: query?.departureFrom?.slice(0, 10),
        departureTo: query?.departureTo?.slice(0, 10),
        q: query?.q,
        page: query?.page ?? 0,
        size: query?.size ?? 20,
      },
    }
  );
}

export function mapBookingSummary(
  b: BackendBookingItem
): CompanyBookingSummaryResponse {
  const tickets = b.tickets ?? [];
  const firstStatus = tickets[0]?.passengerTripStatus ?? null;
  return {
    id: b.id,
    bookingCode: b.bookingCode,
    companyId: b.trip.companyId,
    customerId: b.customerId,
    contactName: b.contactName,
    contactPhone: b.contactPhone,
    contactEmail: b.contactEmail ?? "",
    tripId: b.tripId,
    tripCode: b.trip.tripCode,
    tripStatus: b.trip.status,
    departureAt: b.trip.departureAt,
    expectedArrivalAt: b.trip.expectedArrivalAt,
    timezone: "Asia/Ho_Chi_Minh",
    routeId: b.trip.routeId,
    routeName: b.trip.routeName,
    originAreaName: b.trip.originAreaName,
    destinationAreaName: b.trip.destinationAreaName,
    ticketCount: tickets.length,
    seatCodes: tickets.map((t) => t.seatCode),
    quotedTotalAmount: b.quotedTotalAmount,
    currency: b.currency ?? "VND",
    status: b.status,
    viewStatus: b.viewStatus,
    passengerTripStatus: b.status === "CONFIRMED" ? firstStatus : null,
    holdExpiresAt: b.holdExpiresAt,
    createdAt: b.createdAt,
    confirmedAt: b.confirmedAt,
    cancelledAt: b.cancelledAt,
    updatedAt: b.createdAt,
  };
}

export function mapStatusCounts(
  counts: Partial<Record<BookingViewStatus, number>>
): CompanyBookingStatusCountsResponse {
  const booked = counts.BOOKED ?? 0;
  const pickedUp = counts.PICKED_UP ?? 0;
  const completed = counts.COMPLETED ?? 0;
  const noShow = counts.NO_SHOW ?? 0;
  const cancelled = counts.CANCELLED ?? 0;
  const holding = counts.HOLDING ?? 0;
  const expired = counts.EXPIRED ?? 0;
  return {
    all: booked + pickedUp + completed + noShow + cancelled + holding + expired,
    booked,
    pickedUp,
    completed,
    noShow,
    cancelled,
    holding,
    expired,
  };
}

export function mapStatistics(
  stats: BackendCompanyBookingListResponse["statistics"]
): CompanyBookingStatisticsResponse {
  return {
    /* Nhãn "hôm nay" theo giờ VN, khớp `timezone` bên dưới (không dùng UTC). */
    date: dateInTimeZone(new Date(), "Asia/Ho_Chi_Minh"),
    timezone: "Asia/Ho_Chi_Minh",
    todayBookings: stats?.totalBookingsToday ?? 0,
    bookedTickets: stats?.totalTicketsToday ?? 0,
    totalTicketAmount: stats?.quotedRevenueToday ?? 0,
    currency: "VND",
  };
}

/* Gọi API danh sách đơn đặt vé toàn hãng (tìm kiếm, lọc, phân trang). */
export async function listBookingsAPI(
  companyId: string,
  query?: ListBookingsQuery
): Promise<PageResponse<CompanyBookingSummaryResponse>> {
  const res = await getCompanyBookingsOverviewAPI(companyId, query);
  return {
    ...res.page,
    content: (res.page.content ?? []).map(mapBookingSummary),
  };
}
