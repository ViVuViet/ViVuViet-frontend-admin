import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, setItem } from "@/config/storage";
import { useCompanyStore } from "../company-store";

function resetStore() {
  useCompanyStore.setState({ companyId: null, hydrated: false });
}

describe("company-store", () => {
  beforeEach(resetStore);

  it("hydrate đọc companyId đã lưu", () => {
    useCompanyStore.getState().hydrate();
    expect(useCompanyStore.getState()).toMatchObject({
      companyId: null,
      hydrated: true,
    });

    setItem(STORAGE_KEYS.SELECTED_COMPANY, "company-9");
    useCompanyStore.getState().hydrate();
    expect(useCompanyStore.getState().companyId).toBe("company-9");
  });

  it("chuỗi rỗng coi như chưa chọn hãng", () => {
    setItem(STORAGE_KEYS.SELECTED_COMPANY, "");
    useCompanyStore.getState().hydrate();
    expect(useCompanyStore.getState().companyId).toBeNull();
  });

  it("setCompanyId lưu/xoá theo giá trị", () => {
    useCompanyStore.getState().setCompanyId("company-1");
    expect(useCompanyStore.getState().companyId).toBe("company-1");
    expect(getItem(STORAGE_KEYS.SELECTED_COMPANY)).toBe("company-1");

    useCompanyStore.getState().setCompanyId("");
    expect(useCompanyStore.getState().companyId).toBeNull();
    expect(getItem(STORAGE_KEYS.SELECTED_COMPANY)).toBeNull();
  });

  it("clear xoá lựa chọn hãng", () => {
    useCompanyStore.getState().setCompanyId("company-1");
    useCompanyStore.getState().clear();
    expect(useCompanyStore.getState().companyId).toBeNull();
    expect(getItem(STORAGE_KEYS.SELECTED_COMPANY)).toBeNull();
  });
});