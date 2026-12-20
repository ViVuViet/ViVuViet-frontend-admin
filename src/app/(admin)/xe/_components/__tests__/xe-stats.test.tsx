import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { XeStats } from "../xe-stats";

beforeEach(() => {
  vi.mocked(window.matchMedia).mockReturnValue({
    matches: false,
  } as MediaQueryList);
});

describe("XeStats — thống kê đội xe", () => {
  it("hiển thị đúng giá trị cho từng thẻ trạng thái", () => {
    render(
      <XeStats stats={{ total: 10, hoatDong: 6, baoTri: 3, ngungSuDung: 1 }} />,
    );

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(4);

    expect(within(cards[0]).getByText("Tổng số xe")).toBeInTheDocument();
    expect(within(cards[0]).getByText("10")).toBeInTheDocument();
    expect(within(cards[1]).getByText("Đang hoạt động")).toBeInTheDocument();
    expect(within(cards[1]).getByText("6")).toBeInTheDocument();
    expect(within(cards[2]).getByText("Đang bảo trì")).toBeInTheDocument();
    expect(within(cards[2]).getByText("3")).toBeInTheDocument();
    expect(within(cards[3]).getByText("Ngưng sử dụng")).toBeInTheDocument();
    expect(within(cards[3]).getByText("1")).toBeInTheDocument();
  });

  it("đội xe rỗng vẫn render 4 thẻ với giá trị 0", () => {
    render(
      <XeStats stats={{ total: 0, hoatDong: 0, baoTri: 0, ngungSuDung: 0 }} />,
    );

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(4);
    expect(within(cards[0]).getByText("0")).toBeInTheDocument();
  });
});
