import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Select } from "../select";

const OPTIONS = [
  { value: "a", label: "Táo" },
  { value: "b", label: "Bưởi" },
];

function renderSelect(props: Partial<ComponentProps<typeof Select>> = {}) {
  const onChange = props.onChange ?? vi.fn();
  return {
    onChange,
    ...render(
      <Select id="s" value="" options={OPTIONS} {...props} onChange={onChange} />,
    ),
  };
}

describe("Select (component)", () => {
  it("hiển thị placeholder khi chưa chọn", () => {
    renderSelect();
    expect(screen.getByRole("combobox")).toHaveTextContent("— Chọn —");
  });

  it("mở danh sách và chọn một tùy chọn phát onChange", async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelect();

    await user.click(screen.getByRole("combobox"));
    const option = await screen.findByRole("option", { name: "Bưởi" });
    await user.click(option);

    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("danh sách rỗng hiển thị thông báo", async () => {
    const user = userEvent.setup();
    renderSelect({ options: [] });

    await user.click(screen.getByRole("combobox"));
    expect(await screen.findByText("Không có lựa chọn")).toBeInTheDocument();
  });

  it("tùy chọn disabled không phát onChange", async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelect({
      options: [{ value: "x", label: "Khóa", disabled: true }],
    });

    await user.click(screen.getByRole("combobox"));
    const option = await screen.findByRole("option", { name: "Khóa" });
    await user.click(option);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("invalid → aria-invalid true; disabled → nút không mở", async () => {
    const user = userEvent.setup();
    const { rerender } = renderSelect({ invalid: true });
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");

    rerender(
      <Select id="s" value="" options={OPTIONS} disabled onChange={vi.fn()} />,
    );
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("điều hướng bàn phím: ArrowDown mở, Enter chọn tùy chọn active", async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelect();

    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("a");
  });
});
