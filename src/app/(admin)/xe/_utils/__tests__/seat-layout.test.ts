import { describe, expect, it } from "vitest";

import { makeSeatLayout } from "@/test/fixtures/vehicles";
import {
  SEAT_EMPTY,
  SEAT_FILLED,
  SEAT_LIMITS,
  type XeSeatEditorState,
} from "../../_data/seats";
import {
  countSeats,
  emptyEditorState,
  fillCells,
  seatCellKey,
  seatCodeFor,
  seatGridCells,
  seatLayoutFromResponse,
  toSeatPayload,
  validateSeatEditor,
} from "../seat-layout";

function state(
  rows: number,
  cols: number,
  cells: Record<string, string> = {},
): XeSeatEditorState {
  return { name: "Sơ đồ test", rows, cols, cells };
}

function fillAll(rows: number, cols: number, value = SEAT_FILLED) {
  const cells: Record<string, string> = {};
  for (let r = 1; r <= rows; r += 1) {
    for (let c = 1; c <= cols; c += 1) {
      cells[seatCellKey(r, c)] = value;
    }
  }
  return cells;
}

describe("seatCodeFor / seatCellKey", () => {
  it("sinh mã ghế hàng chữ + cột 2 chữ số", () => {
    expect(seatCodeFor(1, 1)).toBe("A01");
    expect(seatCodeFor(2, 10)).toBe("B10");
    expect(seatCodeFor(20, 5)).toBe("T05");
    expect(seatCellKey(3, 4)).toBe("3-4");
  });
});

describe("fillCells / emptyEditorState / countSeats", () => {
  it("giữ ô đã có và điền fallback cho ô thiếu", () => {
    const next = fillCells(
      state(2, 2, { "1-1": SEAT_EMPTY }),
      SEAT_FILLED,
    );
    expect(next.cells).toEqual({
      "1-1": SEAT_EMPTY,
      "1-2": SEAT_FILLED,
      "2-1": SEAT_FILLED,
      "2-2": SEAT_FILLED,
    });
  });

  it("sơ đồ gợi ý 5×3 có cột giữa là lối đi", () => {
    const editor = emptyEditorState();
    expect(editor.rows).toBe(5);
    expect(editor.cols).toBe(3);
    expect(editor.cells["1-2"]).toBe(SEAT_EMPTY);
    expect(countSeats(editor)).toBe(10);
  });

  it("countSeats bỏ ô trống", () => {
    expect(countSeats(state(2, 2, { "1-1": SEAT_FILLED }))).toBe(1);
    expect(countSeats(state(2, 2, fillAll(2, 2, SEAT_EMPTY)))).toBe(0);
  });
});

describe("seatGridCells / toSeatPayload", () => {
  it("duyệt lưới theo hàng rồi cột", () => {
    const cells = seatGridCells(state(2, 2, fillAll(2, 2)));
    expect(cells.map((cell) => cell.seatCode)).toEqual([
      "A01",
      "A02",
      "B01",
      "B02",
    ]);
    expect(cells.every((cell) => cell.filled)).toBe(true);
  });

  it("payload chỉ gồm ô có ghế, tên được trim", () => {
    const payload = toSeatPayload(
      state(2, 2, { "1-1": SEAT_FILLED, "2-2": SEAT_FILLED }),
    );
    expect(payload).toEqual({
      name: "Sơ đồ test",
      seats: [
        { seatCode: "A01", rowNo: 1, columnNo: 1 },
        { seatCode: "B02", rowNo: 2, columnNo: 2 },
      ],
    });

    expect(
      toSeatPayload({ ...state(1, 1, { "1-1": SEAT_FILLED }), name: "  X  " })
        .name,
    ).toBe("X");
  });
});

describe("seatLayoutFromResponse", () => {
  it("map toạ độ API sang state và đánh dấu ô có ghế", () => {
    const editor = seatLayoutFromResponse(makeSeatLayout());
    expect(editor.rows).toBe(2);
    expect(editor.cols).toBe(2);
    expect(editor.name).toBe("Sơ đồ 16 chỗ");
    expect(countSeats(editor)).toBe(4);
  });

  it("xe chưa cấu hình (seats rỗng) dùng sơ đồ gợi ý, giữ tên nếu có", () => {
    const editor = seatLayoutFromResponse({
      vehicleId: "vehicle-1",
      seatLayoutId: null,
      name: null,
      seats: [],
    });
    expect(editor.rows).toBe(5);
    expect(editor.cols).toBe(3);
    expect(editor.name).toBe("Sơ đồ ghế mặc định");
  });

  it("kẹp số hàng/cột vào giới hạn cho phép", () => {
    const editor = seatLayoutFromResponse({
      vehicleId: "vehicle-1",
      seatLayoutId: "layout-1",
      name: "Lớn",
      seats: [
        { id: "s1", seatCode: "A01", rowNo: 25, columnNo: 8 },
        { id: "s2", seatCode: "B02", rowNo: 2, columnNo: 2 },
      ],
    });
    expect(editor.rows).toBe(SEAT_LIMITS.rows.max);
    expect(editor.cols).toBe(SEAT_LIMITS.columns.max);
  });

  it("tên toàn khoảng trắng dùng tên mặc định", () => {
    const editor = seatLayoutFromResponse({
      ...makeSeatLayout(),
      name: "   ",
    });
    expect(editor.name).toBe("Sơ đồ ghế mặc định");
  });
});

describe("validateSeatEditor", () => {
  it("báo lỗi tên rỗng và tên quá dài", () => {
    expect(
      validateSeatEditor({ ...state(1, 1, fillAll(1, 1)), name: "   " }),
    ).toEqual({ ok: false, error: "Nhập tên sơ đồ ghế.", nameInvalid: true });

    expect(
      validateSeatEditor({
        ...state(1, 1, fillAll(1, 1)),
        name: "x".repeat(SEAT_LIMITS.nameMax + 1),
      }),
    ).toMatchObject({ ok: false, nameInvalid: true });
  });

  it("chặn sơ đồ không có ghế", () => {
    expect(validateSeatEditor(state(1, 1, fillAll(1, 1, SEAT_EMPTY)))).toEqual({
      ok: false,
      error: "Sơ đồ cần ít nhất một ghế.",
      nameInvalid: false,
    });
  });

  it("chặn sơ đồ vượt quá số ghế tối đa", () => {
    const editor = state(20, 6, fillAll(20, 6));
    const result = validateSeatEditor(editor);
    expect(result.ok).toBe(false);
    expect(result.error).toContain(`tối đa ${SEAT_LIMITS.seatsMax} ghế`);
  });

  it("chặn mã ghế sai quy ước (hàng vượt Z)", () => {
    const editor = state(27, 1, fillAll(27, 1));
    const result = validateSeatEditor(editor);
    expect(result.ok).toBe(false);
    expect(result.error).toContain("không hợp lệ");
  });

  it("chấp nhận sơ đồ hợp lệ", () => {
    expect(validateSeatEditor(state(2, 2, fillAll(2, 2)))).toEqual({
      ok: true,
      error: null,
      nameInvalid: false,
    });
  });
});