export type Role = "admin" | "lecturer" | "student";

export type LayoutType = "dashboard" | "learning" | "exam";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
}

export interface PageConfig {
  route: string;
  file: string;
  title: string;
  role: Role;
  layout: LayoutType;
  activeNav: string;
  modalFile?: string;
}

import { APP_LOGO, AVATARS } from "@/lib/brand";
import { STUDENT_SECTIONS_NAV_LABEL, STUDENT_SECTIONS_PAGE_TITLE } from "@/lib/uiCopy";

export const MOBILE_NAV_SHORT_LABELS: Record<string, string> = {
  "/hoc-vien/khoa-hoc": "Lớp của tôi",
  "/giang-vien/lop-hp": "Lớp dạy",
  "/giang-vien/ngan-hang-cau-hoi": "Ngân hàng CH",
  "/giang-vien/chuan-bi-kiem-tra": "Kiểm tra",
  "/hoc-vien/chuan-bi-kiem-tra": "Kiểm tra",
  "/hoc-vien/ket-qua": "Kết quả",
  "/admin/import-csv": "Import",
  "/admin/ctdt": "CTĐT",
};

export function getSettingsRoute(role: Role): string {
  switch (role) {
    case "admin":
      return "/admin/cai-dat";
    case "lecturer":
      return "/giang-vien/cai-dat";
    case "student":
      return "/hoc-vien/cai-dat";
  }
}

export const ROLE_CONFIG = {
  admin: {
    title: "DUT LMS",
    portalLabel: "Cổng quản trị",
    roleLabel: "Quản trị viên",
    userName: "—",
    logo: APP_LOGO,
    avatar: AVATARS.admin,
    homeRoute: "/admin",
    loginRedirect: "/admin",
  },
  lecturer: {
    title: "DUT LMS",
    portalLabel: "Cổng giảng viên",
    roleLabel: "Giảng viên",
    userName: "—",
    logo: APP_LOGO,
    avatar: AVATARS.lecturer,
    homeRoute: "/giang-vien",
    loginRedirect: "/giang-vien",
  },
  student: {
    title: "DUT LMS",
    portalLabel: "Cổng sinh viên",
    roleLabel: "Sinh viên",
    userName: "—",
    logo: APP_LOGO,
    avatar: AVATARS.student,
    homeRoute: "/hoc-vien",
    loginRedirect: "/hoc-vien",
  },
} as const;

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Tổng quan", icon: "dashboard" },
  { href: "/admin/tai-khoan", label: "Tài khoản", icon: "group" },
  { href: "/admin/khoa", label: "Khoa", icon: "domain" },
  { href: "/admin/hoc-phan", label: "Học phần", icon: "school" },
  { href: "/admin/ctdt", label: "Chương trình đào tạo", icon: "account_tree" },
  { href: "/admin/import-csv", label: "Import CSV", icon: "upload_file" },
  { href: "/admin/bao-cao", label: "Báo cáo", icon: "analytics" },
];

export const LECTURER_NAV: NavItem[] = [
  { href: "/giang-vien", label: "Tổng quan", icon: "dashboard" },
  { href: "/giang-vien/lop-hp", label: "Lớp học phần", icon: "class" },
  { href: "/giang-vien/hoc-lieu", label: "Học liệu", icon: "folder_open" },
  { href: "/giang-vien/ngan-hang-cau-hoi", label: "Ngân hàng câu hỏi", icon: "quiz" },
  { href: "/giang-vien/tien-do", label: "Theo dõi tiến độ", icon: "monitoring" },
  { href: "/giang-vien/bao-cao", label: "Báo cáo từ SV", icon: "feedback" },
  { href: "/giang-vien/nhat-ky", label: "Nhật ký giám sát", icon: "history" },
];

export const STUDENT_NAV: NavItem[] = [
  { href: "/hoc-vien", label: "Tổng quan", icon: "dashboard" },
  { href: "/hoc-vien/khoa-hoc", label: STUDENT_SECTIONS_NAV_LABEL, icon: "menu_book" },
  { href: "/hoc-vien/ai", label: "Lộ trình học tập", icon: "account_tree" },
  { href: "/hoc-vien/lich-thi", label: "Lịch thi", icon: "calendar_month" },
  { href: "/hoc-vien/ket-qua", label: "Kết quả học tập", icon: "grade" },
  { href: "/hoc-vien/chuan-bi-kiem-tra", label: "Làm kiểm tra", icon: "assignment" },
];

export const ALL_PAGES: PageConfig[] = [
  {
    route: "/admin",
    file: "admin_trang_chu.html",
    title: "Bảng điều khiển Admin",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin",
  },
  {
    route: "/admin/tai-khoan",
    file: "admin_quan_li_tai_khoan.html",
    title: "Quản lý tài khoản",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/tai-khoan",
  },
  {
    route: "/admin/khoa",
    file: "admin_quan_li_khoa.html",
    title: "Quản lý khoa",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/khoa",
  },
  {
    route: "/admin/hoc-phan",
    file: "admin_quan_li_hoc_phan.html",
    title: "Quản lý học phần",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/hoc-phan",
  },
  {
    route: "/admin/ctdt",
    file: "admin_ctdt.html",
    title: "Chương trình đào tạo",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/ctdt",
    modalFile: "admin_modal_nhapcsv.html",
  },
  {
    route: "/admin/import-csv",
    file: "admin_import_csv.html",
    title: "Import CSV",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/import-csv",
  },
  {
    route: "/admin/bao-cao",
    file: "admin_bao_cao.html",
    title: "Báo cáo thống kê",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/bao-cao",
  },
  {
    route: "/admin/phien-thi",
    file: "admin_chi_tiet_phien_thi.html",
    title: "Chi tiết phiên thi",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/bao-cao",
  },
  {
    route: "/admin/cai-dat",
    file: "admin_cai_dat.html",
    title: "Cài đặt tài khoản",
    role: "admin",
    layout: "dashboard",
    activeNav: "/admin/cai-dat",
  },
  {
    route: "/giang-vien",
    file: "lecture_trang_chu.html",
    title: "Bảng điều khiển Giảng viên",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien",
  },
  {
    route: "/giang-vien/lop-hp",
    file: "lecture_chi_tiet_lop_hp.html",
    title: "Quản lý lớp học phần",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/lop-hp",
  },
  {
    route: "/giang-vien/lop-hp/[sectionId]",
    file: "lecture_chi_tiet_lop_hp.html",
    title: "Chi tiết lớp học phần",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/lop-hp",
  },
  {
    route: "/giang-vien/hoc-lieu",
    file: "lecture_quan_li_hoc_lieu.html",
    title: "Quản lý học liệu",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/hoc-lieu",
  },
  {
    route: "/giang-vien/hoc-lieu/[courseId]",
    file: "lecture_quan_li_hoc_lieu.html",
    title: "Chi tiết học liệu",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/hoc-lieu",
  },
  {
    route: "/giang-vien/ngan-hang-cau-hoi",
    file: "lecture_ngan_hang_cau_hoi.html",
    title: "Ngân hàng câu hỏi",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/ngan-hang-cau-hoi",
    modalFile: "lecture_model_nhap_quiz.html",
  },
  {
    route: "/giang-vien/tien-do",
    file: "lecture_theo_doi_tien_do.html",
    title: "Theo dõi tiến độ",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/tien-do",
  },
  {
    route: "/giang-vien/tien-do/sinh-vien",
    file: "lecture_chi_tiet_tien_do_sv.html",
    title: "Chi tiết tiến độ sinh viên",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/tien-do",
  },
  {
    route: "/giang-vien/bao-cao",
    file: "lecture_report_tu_sv.html",
    title: "Báo cáo từ sinh viên",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/bao-cao",
  },
  {
    route: "/giang-vien/nhat-ky",
    file: "lecture_nhat_ky_giam_sat.html",
    title: "Nhật ký giám sát",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/nhat-ky",
    modalFile: "lecture_modal_nhat_ky_giam_sat.html",
  },
  {
    route: "/giang-vien/nhac-nho",
    file: "lecture_nhac_nho_ca_lop.html",
    title: "Nhắc nhở cả lớp",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/lop-hp",
  },
  {
    route: "/giang-vien/cai-dat",
    file: "lecture_cai_dat.html",
    title: "Cài đặt tài khoản",
    role: "lecturer",
    layout: "dashboard",
    activeNav: "/giang-vien/cai-dat",
  },
  {
    route: "/hoc-vien",
    file: "student_trang_chu.html",
    title: "Tổng quan học tập",
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien",
  },
  {
    route: "/hoc-vien/khoa-hoc",
    file: "student_khoa_hoc_cua_toi.html",
    title: STUDENT_SECTIONS_PAGE_TITLE,
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien/khoa-hoc",
    modalFile: "student_model_gop_y.html",
  },
  {
    route: "/hoc-vien/hoc",
    file: "student_hoc.html",
    title: "Học tập",
    role: "student",
    layout: "learning",
    activeNav: "/hoc-vien/khoa-hoc",
  },
  {
    route: "/hoc-vien/ai",
    file: "student_AI.html",
    title: "Lộ trình học tập",
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien/ai",
  },
  {
    route: "/hoc-vien/lich-thi",
    file: "student_lich_thi.html",
    title: "Lịch thi",
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien/lich-thi",
  },
  {
    route: "/hoc-vien/ket-qua",
    file: "student_ket_qua_hoc_tap.html",
    title: "Kết quả học tập",
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien/ket-qua",
  },
  {
    route: "/hoc-vien/chuan-bi-kiem-tra",
    file: "student_chuan_bi_kiem_tra.html",
    title: "Chuẩn bị kiểm tra",
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien/chuan-bi-kiem-tra",
  },
  {
    route: "/hoc-vien/phong-thi",
    file: "student_phong_thi.html",
    title: "Phòng thi",
    role: "student",
    layout: "exam",
    activeNav: "/hoc-vien/chuan-bi-kiem-tra",
    modalFile: "student_model_xac_nhan_nop_bai.html",
  },
  {
    route: "/hoc-vien/phong-thi/canh-bao",
    file: "student_canh_bao_phong_thi.html",
    title: "Cảnh báo vi phạm",
    role: "student",
    layout: "exam",
    activeNav: "/hoc-vien/chuan-bi-kiem-tra",
  },
  {
    route: "/hoc-vien/cai-dat",
    file: "student_cai_dat.html",
    title: "Cài đặt tài khoản",
    role: "student",
    layout: "dashboard",
    activeNav: "/hoc-vien/cai-dat",
  },
];

export function getNavForRole(role: Role): NavItem[] {
  switch (role) {
    case "admin":
      return ADMIN_NAV;
    case "lecturer":
      return LECTURER_NAV;
    case "student":
      return STUDENT_NAV;
  }
}

export function getPageByRoute(route: string): PageConfig | undefined {
  return ALL_PAGES.find((page) => page.route === route);
}
