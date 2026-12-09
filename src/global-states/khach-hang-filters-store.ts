import { create } from "zustand";

export type KhachHangSortKey = "ten" | "datGanNhat" | "veDaDat";
export type KhachHangSortDir = "asc" | "desc";

type KhachHangFiltersState = {
  search: string;
  page: number;
  sortKey: KhachHangSortKey | null;
  sortDir: KhachHangSortDir;
  setSearch: (search: string) => void;
  setPage: (page: number) => void;
  toggleSort: (key: KhachHangSortKey) => void;
  reset: () => void;
};

const FIRST_PAGE = 1;

export const useKhachHangFiltersStore = create<KhachHangFiltersState>((set) => ({
  search: "",
  page: FIRST_PAGE,
  sortKey: null,
  sortDir: "asc",

  setSearch: (search) => set({ search, page: FIRST_PAGE }),
  setPage: (page) => set({ page }),

  toggleSort: (key) =>
    set((state) =>
      state.sortKey === key
        ? { sortDir: state.sortDir === "asc" ? "desc" : "asc" }
        : { sortKey: key, sortDir: "asc" }
    ),

  reset: () =>
    set({
      search: "",
      page: FIRST_PAGE,
      sortKey: null,
      sortDir: "asc",
    }),
}));
