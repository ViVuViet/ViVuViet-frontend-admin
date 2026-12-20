import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CONTROL_INVALID } from "../utils";
import { TextArea } from "../text-area";

describe("TextArea", () => {
  it("render textarea với giá trị và placeholder", () => {
    render(<TextArea value="ghi chú" placeholder="Nhập" onChange={() => {}} />);
    const el = screen.getByRole("textbox");
    expect(el).toHaveValue("ghi chú");
    expect(el).toHaveAttribute("placeholder", "Nhập");
  });

  it("thêm class lỗi khi invalid", () => {
    render(<TextArea invalid onChange={() => {}} />);
    const el = screen.getByRole("textbox");
    for (const token of CONTROL_INVALID.split(" ")) {
      expect(el.className).toContain(token);
    }
  });

  it("không có class lỗi khi hợp lệ, và forwardRef hoạt động", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<TextArea ref={ref} onChange={() => {}} />);
    expect(screen.getByRole("textbox").className).not.toContain(
      "border-[#fca5a5]!",
    );
    expect(ref.current).toBe(screen.getByRole("textbox"));
  });

  it("gộp className truyền vào", () => {
    render(<TextArea className="custom-x" onChange={() => {}} />);
    expect(screen.getByRole("textbox").className).toContain("custom-x");
  });
});
