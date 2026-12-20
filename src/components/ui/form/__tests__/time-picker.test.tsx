import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TimePicker } from "../time-picker";

describe("TimePicker (component)", () => {
  it("hiển thị placeholder khi chưa có giá trị", () => {
    render(<TimePicker value="" onChange={() => {}} />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Chọn giờ");
  });

  it("chọn giờ khi chưa có phút → ghép phút 00", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker id="t" value="" onChange={onChange} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "08" }));

    expect(onChange).toHaveBeenCalledWith("08:00");
  });

  it("chọn phút giữ nguyên giờ hiện có", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker id="t" value="08:00" onChange={onChange} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "30" }));

    expect(onChange).toHaveBeenCalledWith("08:30");
  });

  it("nút Xóa phát onChange('') khi clearable", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker id="t" value="08:00" onChange={onChange} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Xóa" }));

    expect(onChange).toHaveBeenCalledWith("");
  });

  it("clearable=false → không có nút Xóa", async () => {
    const user = userEvent.setup();
    render(<TimePicker id="t" value="08:00" onChange={() => {}} clearable={false} />);

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Xóa" })).toBeNull();
  });

  it("invalid → aria-invalid true", () => {
    render(<TimePicker value="08:00" onChange={() => {}} invalid />);
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
  });
});
