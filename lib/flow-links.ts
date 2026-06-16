/**
 * Giai đoạn 1: gắn data-route / data-action vào HTML mockup (chưa có BE).
 * Chạy lại scripts/convert-fe-stitch.mjs sau khi sửa file này.
 */

function addAttrToTag(
  html: string,
  tag: "button" | "a",
  matcher: RegExp,
  attr: string
): string {
  return html.replace(matcher, (match, before = "", after = "") => {
    if (match.includes("data-route") || match.includes("data-action")) {
      return match;
    }
    return `<${tag}${before}${attr}${after}`;
  });
}

function linkButtonByText(html: string, text: string, route: string): string {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(<button(?![^>]*data-route)(?![^>]*data-action)[^>]*)(>[\\s\\S]*?${escaped}[\\s\\S]*?</button>)`,
    "gi"
  );
  return html.replace(re, `$1 data-route="${route}"$2`);
}

function actionButtonByText(html: string, text: string, action: string): string {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(<button(?![^>]*data-action)[^>]*)(>[\\s\\S]*?${escaped}[\\s\\S]*?</button>)`,
    "gi"
  );
  return html.replace(re, `$1 data-action="${action}"$2`);
}

function linkAnchorByText(html: string, text: string, route: string): string {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(<a(?![^>]*data-route)[^>]*href="#"[^>]*)(>\\s*${escaped}\\s*</a>)`,
    "gi"
  );
  return html.replace(re, `$1 data-route="${route}"$2`);
}

export function injectFlowLinks(html: string): string {
  let result = html;

  // ── Sinh viên ──
  result = linkButtonByText(result, "Tiếp tục học", "/hoc-vien/hoc");
  result = linkButtonByText(result, "Vào học ngay", "/hoc-vien/hoc");
  result = linkButtonByText(result, "V o học ngay", "/hoc-vien/hoc");
  result = linkButtonByText(result, "Quay lại", "/hoc-vien/khoa-hoc");
  result = actionButtonByText(result, "NỘP BÀI KIỂM TRA", "open-modal");
  result = actionButtonByText(result, "Góp ý", "open-modal");

  result = linkAnchorByText(result, "Khóa học của tôi", "/hoc-vien/khoa-hoc");
  result = linkAnchorByText(result, "Hệ điều hành nhúng", "/hoc-vien/khoa-hoc");

  // Breadcrumb học tập (span clickable trong nav)
  result = result.replace(
    /<span class="hover:text-primary cursor-pointer transition-colors">Khóa học của tôi<\/span>/g,
    '<a class="hover:text-primary cursor-pointer transition-colors" data-route="/hoc-vien/khoa-hoc" href="#">Khóa học của tôi</a>'
  );
  result = result.replace(
    /<span class="hover:text-primary cursor-pointer transition-colors text-primary font-semibold">Hệ điều hành nhúng<\/span>/g,
    '<a class="hover:text-primary cursor-pointer transition-colors text-primary font-semibold" data-route="/hoc-vien/khoa-hoc" href="#">Hệ điều hành nhúng</a>'
  );

  // ── Giảng viên ──
  result = linkButtonByText(result, "Nhắc nhở cả lớp", "/giang-vien/nhac-nho");
  result = linkButtonByText(result, "Chi tiết", "/giang-vien/tien-do/sinh-vien");
  result = linkButtonByText(result, "Xem chi tiết để sửa lỗi", "/giang-vien/bao-cao");
  result = linkButtonByText(result, "Xem chi tiết lớp", "/giang-vien/lop-hp");

  result = linkAnchorByText(result, "Theo dõi tiến độ", "/giang-vien/tien-do");
  result = linkAnchorByText(result, "Quản lý học liệu", "/giang-vien/hoc-lieu");
  result = linkAnchorByText(result, "Quản lý lớp học phần", "/giang-vien/lop-hp");

  result = result.replace(
    /(<button[^>]*title="Vào lớp"[^>]*)(>)/g,
    '$1 data-route="/giang-vien/lop-hp"$2'
  );
  result = result.replace(
    /(<button[^>]*title="Xem chi tiết"[^>]*)(>)/g,
    '$1 data-route="/giang-vien/bao-cao"$2'
  );

  // Nút nhập CSV / quiz
  result = actionButtonByText(result, "Nhập CSV", "open-modal");
  result = actionButtonByText(result, "Nhập dữ liệu Quiz từ file CSV", "open-modal");

  // ── Admin ──
  result = linkButtonByText(
    result,
    "Nhập danh sách bằng file CSV",
    "/admin/import-csv"
  );
  result = linkButtonByText(result, "Nhập danh sách (CSV)", "/admin/import-csv");
  result = linkButtonByText(
    result,
    "Xem chi tiết phiên thi",
    "/admin/phien-thi"
  );

  return result;
}

export function injectModalActions(html: string): string {
  let result = html;

  result = actionButtonByText(result, "Tiếp tục làm bài", "close-modal");
  result = actionButtonByText(result, "Hủy", "close-modal");
  result = actionButtonByText(result, "Tôi đã hiểu và quay lại bài thi", "close-modal");

  // Xác nhận nộp bài → kết quả
  result = result.replace(
    /(<button(?![^>]*data-action)[^>]*)(>[\s\S]*?Xác nhận nộp bài[\s\S]*?<\/button>)/gi,
    '$1 data-action="confirm-modal" data-route="/hoc-vien/ket-qua"$2'
  );

  result = result.replace(
    /(<button(?![^>]*data-action)[^>]*)(>[\s\S]*?Gửi góp ý[\s\S]*?<\/button>)/gi,
    '$1 data-action="close-modal"$2'
  );
  result = actionButtonByText(result, "Xác nhận Xuất file", "close-modal");

  return result;
}
