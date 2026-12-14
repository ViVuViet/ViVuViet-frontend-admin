import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { OpenIncidentRow } from "../../_utils/map-dashboard";
import { OpenIncidentsPanel } from "../open-incidents-panel";

function makeIncident(overrides: Partial<OpenIncidentRow> = {}): OpenIncidentRow {
  return {
    id: "inc-1",
    code: "SC-1001",
    typeLabel: "Hỏng xe",
    tripCode: "VC-1001",
    driver: "Nguyễn Văn Tài",
    description: "Xe hỏng dọc đường",
    ageLabel: "2 giờ",
    statusLabel: "Đang xử lý",
    statusClass: "badge--orange",
    ...overrides,
  };
}

describe("OpenIncidentsPanel — sự cố đang mở", () => {
  it("không có sự cố thì hiển thị trạng thái rỗng", () => {
    render(<OpenIncidentsPanel rows={[]} />);

    expect(screen.getByText("Không có sự cố")).toBeInTheDocument();
    expect(
      screen.getByText("Tất cả chuyến đang vận hành bình thường."),
    ).toBeInTheDocument();
  });

  it("hiển thị số lượng sự cố và chi tiết từng sự cố", () => {
    render(<OpenIncidentsPanel rows={[makeIncident()]} />);

    expect(screen.getByText("1 sự cố cần xử lý")).toBeInTheDocument();
    expect(screen.getByText("Hỏng xe")).toBeInTheDocument();
    expect(screen.getByText("Đang xử lý")).toBeInTheDocument();
    expect(screen.getByText(/SC-1001 · VC-1001/)).toBeInTheDocument();
    expect(screen.getByText("Xe hỏng dọc đường")).toBeInTheDocument();
  });
});
