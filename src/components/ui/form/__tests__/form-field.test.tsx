import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FormField } from "../form-field";
import { TextInput } from "../text-input";

describe("FormField / TextInput — ô nhập biểu mẫu", () => {
  it("gắn label, dấu bắt buộc và hint", () => {
    render(
      <FormField id="phone" label="Số điện thoại" required hint="Bắt đầu bằng 0">
        <TextInput id="phone" value="" onChange={() => {}} />
      </FormField>,
    );

    expect(screen.getByLabelText(/Số điện thoại/)).toBeInTheDocument();
    expect(screen.getByText("Bắt đầu bằng 0")).toBeInTheDocument();
  });

  it("đánh dấu data-invalid và aria-invalid khi lỗi", () => {
    const { container } = render(
      <FormField id="phone" label="SĐT" invalid>
        <TextInput
          id="phone"
          invalid
          aria-invalid
          value=""
          onChange={() => {}}
        />
      </FormField>,
    );

    expect(container.firstElementChild).toHaveAttribute("data-invalid", "true");
    expect(screen.getByLabelText("SĐT")).toHaveAttribute("aria-invalid", "true");
  });

  it("gõ chữ gọi onChange và forward ref tới input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = { current: null as HTMLInputElement | null };

    render(
      <FormField id="name" label="Tên">
        <TextInput
          id="name"
          ref={(element) => {
            ref.current = element;
          }}
          value=""
          onChange={onChange}
        />
      </FormField>,
    );

    expect(ref.current).toBe(screen.getByLabelText("Tên"));
    await user.type(screen.getByLabelText("Tên"), "AB");
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});