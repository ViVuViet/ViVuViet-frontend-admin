export type XeTrangThai = "Đang hoạt động" | "Đang bảo trì" | "Ngưng sử dụng";

export type Xe = {
  id: string;
  bienSo: string;
  loaiXe: string;
  soCho: number;
  /* Xe đã cấu hình sơ đồ ghế hay chưa (backend trả cờ hasSeatLayout). */
  hasSeatLayout: boolean;
  trangThai: XeTrangThai;
};

export type XeFormValues = {
  bienSo: string;
  loaiXe: string;
  soCho: number;
  trangThai: XeTrangThai;
};

export const XE_TRANG_THAI_OPTIONS: XeTrangThai[] = [
  "Đang hoạt động",
  "Đang bảo trì",
  "Ngưng sử dụng",
];
