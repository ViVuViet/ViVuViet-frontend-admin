import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useReveal } from "../use-reveal";

function RevealTarget() {
  const ref = useReveal();
  return <div ref={ref} data-testid="reveal" />;
}

describe("useReveal — hiệu ứng xuất hiện dần", () => {
  it("giảm chuyển động → thêm ngay class is-in", async () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: true,
    } as MediaQueryList);

    const { getByTestId } = render(<RevealTarget />);
    await waitFor(() =>
      expect(getByTestId("reveal")).toHaveClass("is-in"),
    );
  });

  it("bình thường → tạo observer, chưa thêm is-in khi chưa giao nhau", async () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: false,
    } as MediaQueryList);

    const { getByTestId } = render(<RevealTarget />);
    await waitFor(() => expect(getByTestId("reveal")).toBeInTheDocument());
    expect(getByTestId("reveal")).not.toHaveClass("is-in");
  });
});
