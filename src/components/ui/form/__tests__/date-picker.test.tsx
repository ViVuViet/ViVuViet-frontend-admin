import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DatePicker } from "../date-picker";

function todayISO() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function dayButton(id: string) {
  const el = document.getElementById(`d-day-${id}`);
  if (!el) throw new Error(`Không tìm thấy ô ngày ${id}`);
  return el as HTMLButtonElement;
}

describe("DatePicker (component)", () => {
  it("chọn một ngày phát onChange theo ISO", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker id="d" value="2026-01-15" onChange={onChange} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(dayButton("2026-01-20"));

    expect(onChange).toHaveBeenCalledWith("2026-01-20");
  });

  it("đánh dấu aria-pressed cho ngày đang chọn", async () => {
    const user = userEvent.setup();
    render(<DatePicker id="d" value="2026-01-15" onChange={() => {}} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    expect(dayButton("2026-01-15")).toHaveAttribute("aria-pressed", "true");
  });

  it("min/max vô hiệu hóa ngày ngoài khoảng", async () => {
    const user = userEvent.setup();
    render(
      <DatePicker
        id="d"
        value="2026-01-15"
        onChange={() => {}}
        min="2026-01-10"
        max="2026-01-20"
      />,
    );

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    expect(dayButton("2026-01-05")).toBeDisabled();
    expect(dayButton("2026-01-20")).not.toBeDisabled();
    expect(dayButton("2026-01-25")).toBeDisabled();
  });

  it("nút Hôm nay phát onChange với ngày hiện tại", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker id="d" value="" onChange={onChange} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Hôm nay" }));

    expect(onChange).toHaveBeenCalledWith(todayISO());
  });

  it("precision 'month' hiển thị lưới tháng và chọn được", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePicker id="d" value="2026-01" onChange={onChange} precision="month" />,
    );

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(
      screen.getByRole("button", { name: "Tháng 3 năm 2026" }),
    );

    expect(onChange).toHaveBeenCalledWith("2026-03");
  });

  it("precision 'year' hiển thị lưới năm và chọn được", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePicker id="d" value="2026" onChange={onChange} precision="year" />,
    );

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Năm 2027" }));

    expect(onChange).toHaveBeenCalledWith("2027");
  });

  it("invalid → aria-invalid true", () => {
    render(<DatePicker id="d" value="2026-01-15" onChange={() => {}} invalid />);
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
  });
});
