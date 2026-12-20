import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, removeItem, setItem } from "@/config/storage";
import { useCompanyStore } from "../company-store";

function reset() {
  useCompanyStore.setState({ companyId: null, hydrated: false });
  removeItem(STORAGE_KEYS.SELECTED_COMPANY);
}

describe("company-store — biên bổ sung", () => {
  beforeEach(reset);

  it("mặc định null và chưa hydrate", () => {
    expect(useCompanyStore.getState()).toMatchObject({
      companyId: null,
      hydrated: false,
    });
  });

  it("hydrate đọc giá trị đã lưu và đánh dấu hydrated", () => {
    setItem(STORAGE_KEYS.SELECTED_COMPANY, "company-7");
    useCompanyStore.getState().hydrate();
    expect(useCompanyStore.getState()).toMatchObject({
      companyId: "company-7",
      hydrated: true,
    });
  });

  it("hydrate chuỗi rỗng → null", () => {
    setItem(STORAGE_KEYS.SELECTED_COMPANY, "");
    useCompanyStore.getState().hydrate();
    expect(useCompanyStore.getState().companyId).toBeNull();
  });

  it("setCompanyId lưu xuống storage", () => {
    useCompanyStore.getState().setCompanyId("c9");
    expect(getItem(STORAGE_KEYS.SELECTED_COMPANY)).toBe("c9");
    expect(useCompanyStore.getState().companyId).toBe("c9");
  });

  it("setCompanyId('') hoặc null → xoá lựa chọn + storage", () => {
    useCompanyStore.getState().setCompanyId("c9");
    useCompanyStore.getState().setCompanyId("");
    expect(useCompanyStore.getState().companyId).toBeNull();
    expect(getItem(STORAGE_KEYS.SELECTED_COMPANY)).toBeNull();

    useCompanyStore.getState().setCompanyId("c1");
    useCompanyStore.getState().setCompanyId(null);
    expect(useCompanyStore.getState().companyId).toBeNull();
    expect(getItem(STORAGE_KEYS.SELECTED_COMPANY)).toBeNull();
  });

  it("clear xoá lựa chọn nhưng giữ nguyên trạng thái hydrated", () => {
    useCompanyStore.getState().setCompanyId("c1");
    useCompanyStore.setState({ hydrated: true });
    useCompanyStore.getState().clear();
    expect(useCompanyStore.getState()).toMatchObject({
      companyId: null,
      hydrated: true,
    });
  });
});
