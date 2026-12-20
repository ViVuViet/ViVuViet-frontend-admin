import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mapStatistics } from "../list-bookings";

const STATS: Parameters<typeof mapStatistics>[0] = {
  totalBookingsToday: 0,
  confirmedBookingsToday: 0,
  cancelledBookingsToday: 0,
  totalTicketsToday: 0,
  quotedRevenueToday: 0,
  collectedRevenueToday: 0,
};

describe("mapStatistics — nhãn ngày theo giờ VN", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("00:30 giờ VN vẫn là ngày hôm nay theo VN, không lùi theo UTC (BUG-ADM-11)", () => {
    /* 2026-03-01T00:30 giờ VN = 2026-02-28T17:30Z → UTC là 28/02. */
    vi.setSystemTime(new Date("2026-02-28T17:30:00Z"));

    const stats = mapStatistics(STATS);

    expect(stats.date).toBe("2026-03-01");
    expect(stats.timezone).toBe("Asia/Ho_Chi_Minh");
  });
});
