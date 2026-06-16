import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { injectFlowLinks, injectModalActions } from "./flow-links.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FE_STITCH = path.resolve(__dirname, "../../../fe_stitch");
const OUTPUT = path.resolve(__dirname, "../components/pages");
const PAGES_OUTPUT = path.resolve(__dirname, "../app");

const PAGES = [
  { route: "/admin", file: "admin_trang_chu.html", component: "AdminDashboard", role: "admin", layout: "dashboard", activeNav: "/admin" },
  { route: "/admin/tai-khoan", file: "admin_quan_li_tai_khoan.html", component: "AdminTaiKhoan", role: "admin", layout: "dashboard", activeNav: "/admin/tai-khoan" },
  { route: "/admin/hoc-phan", file: "admin_quan_li_hoc_phan.html", component: "AdminHocPhan", role: "admin", layout: "dashboard", activeNav: "/admin/hoc-phan" },
  { route: "/admin/ctdt", file: "admin_ctdt.html", component: "AdminCtdt", role: "admin", layout: "dashboard", activeNav: "/admin/ctdt", modalFile: "admin_modal_nhapcsv.html" },
  { route: "/admin/import-csv", file: "admin_import_csv.html", component: "AdminImportCsv", role: "admin", layout: "dashboard", activeNav: "/admin/import-csv" },
  { route: "/admin/bao-cao", file: "admin_bao_cao.html", component: "AdminBaoCao", role: "admin", layout: "dashboard", activeNav: "/admin/bao-cao" },
  { route: "/admin/phien-thi", file: "admin_chi_tiet_phien_thi.html", component: "AdminPhienThi", role: "admin", layout: "dashboard", activeNav: "/admin/bao-cao" },
  { route: "/giang-vien", file: "lecture_trang_chu.html", component: "LecturerDashboard", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien" },
  { route: "/giang-vien/lop-hp", file: "lecture_chi_tiet_lop_hp.html", component: "LecturerLopHp", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/lop-hp" },
  { route: "/giang-vien/hoc-lieu", file: "lecture_quan_li_hoc_lieu.html", component: "LecturerHocLieu", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/hoc-lieu" },
  { route: "/giang-vien/ngan-hang-cau-hoi", file: "lecture_ngan_hang_cau_hoi.html", component: "LecturerNganHangCauHoi", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/ngan-hang-cau-hoi", modalFile: "lecture_model_nhap_quiz.html" },
  { route: "/giang-vien/tien-do", file: "lecture_theo_doi_tien_do.html", component: "LecturerTienDo", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/tien-do" },
  { route: "/giang-vien/tien-do/sinh-vien", file: "lecture_chi_tiet_tien_do_sv.html", component: "LecturerTienDoSv", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/tien-do" },
  { route: "/giang-vien/bao-cao", file: "lecture_report_tu_sv.html", component: "LecturerBaoCao", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/bao-cao" },
  { route: "/giang-vien/nhat-ky", file: "lecture_nhat_ky_giam_sat.html", component: "LecturerNhatKy", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/nhat-ky", modalFile: "lecture_modal_nhat_ky_giam_sat.html" },
  { route: "/giang-vien/nhac-nho", file: "lecture_nhac_nho_ca_lop.html", component: "LecturerNhacNho", role: "lecturer", layout: "dashboard", activeNav: "/giang-vien/lop-hp", defaultModal: true },
  { route: "/hoc-vien", file: "student_trang_chu.html", component: "StudentDashboard", role: "student", layout: "dashboard", activeNav: "/hoc-vien" },
  { route: "/hoc-vien/khoa-hoc", file: "student_khoa_hoc_cua_toi.html", component: "StudentKhoaHoc", role: "student", layout: "dashboard", activeNav: "/hoc-vien/khoa-hoc", modalFile: "student_model_gop_y.html" },
  { route: "/hoc-vien/hoc", file: "student_hoc.html", component: "StudentHoc", role: "student", layout: "learning", activeNav: "/hoc-vien/khoa-hoc" },
  { route: "/hoc-vien/ai", file: "student_AI.html", component: "StudentAi", role: "student", layout: "dashboard", activeNav: "/hoc-vien/ai" },
  { route: "/hoc-vien/lich-thi", file: "student_lich_thi.html", component: "StudentLichThi", role: "student", layout: "dashboard", activeNav: "/hoc-vien/lich-thi" },
  { route: "/hoc-vien/ket-qua", file: "student_ket_qua_hoc_tap.html", component: "StudentKetQua", role: "student", layout: "dashboard", activeNav: "/hoc-vien/ket-qua" },
  { route: "/hoc-vien/chuan-bi-kiem-tra", file: "student_chuan_bi_kiem_tra.html", component: "StudentChuanBiKiemTra", role: "student", layout: "dashboard", activeNav: "/hoc-vien/chuan-bi-kiem-tra" },
  { route: "/hoc-vien/phong-thi", file: "student_phong_thi.html", component: "StudentPhongThi", role: "student", layout: "exam", activeNav: "/hoc-vien/chuan-bi-kiem-tra", modalFile: "student_model_xac_nhan_nop_bai.html" },
  { route: "/hoc-vien/phong-thi/canh-bao", file: "student_canh_bao_phong_thi.html", component: "StudentCanhBaoPhongThi", role: "student", layout: "exam", activeNav: "/hoc-vien/chuan-bi-kiem-tra", defaultModal: true },
];

function sanitizeHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/href="#"/g, 'href="#"');
}

function extractContent(html, layout) {
  let content = sanitizeHtml(html);

  if (layout === "learning") {
    const match = content.match(
      /<div class="learning-layout[\s\S]*?<header[\s\S]*?<\/header>([\s\S]*)<\/div>\s*<\/body>/i
    );
    if (match) return match[1].trim();
  }

  if (layout === "exam") {
    const mainMatch = content.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    if (mainMatch) return mainMatch[1].trim();
    const bodyMatch = content.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    if (bodyMatch) {
      return bodyMatch[1].replace(/<header[\s\S]*?<\/header>/i, "").trim();
    }
  }

  const mainMatch = content.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch) return mainMatch[1].trim();
  return "";
}

function extractBalancedDiv(html, startIndex) {
  let depth = 0;
  let i = startIndex;

  while (i < html.length) {
    const openIdx = html.indexOf("<div", i);
    const closeIdx = html.indexOf("</div>", i);

    if (closeIdx === -1) return null;

    if (openIdx !== -1 && openIdx < closeIdx) {
      depth += 1;
      i = openIdx + 4;
      continue;
    }

    depth -= 1;
    i = closeIdx + 6;
    if (depth === 0) {
      return html.slice(startIndex, i).trim();
    }
  }

  return null;
}

function extractModal(html) {
  const cleaned = sanitizeHtml(html);

  const idStart = cleaned.search(/<div[^>]*id="[^"]*modal[^"]*"/i);
  if (idStart !== -1) {
    const extracted = extractBalancedDiv(cleaned, idStart);
    if (extracted) return extracted;
  }

  const overlayStart = cleaned.search(/<div class="fixed inset-0/i);
  if (overlayStart !== -1) {
    const extracted = extractBalancedDiv(cleaned, overlayStart);
    if (extracted) return extracted;
  }

  return null;
}

function postProcessHtml(html) {
  let result = html
    .replace(/<header class="fixed[\s\S]*?<\/header>/gi, "")
    .replace(/<aside class="fixed[\s\S]*?<\/aside>/gi, "")
    .replace(/<nav class="md:hidden fixed[\s\S]*?<\/nav>/gi, "")
    .replace(/class="max-w-container-max mx-auto"/g, 'class="page-inner"')
    .replace(/bg-white/g, "bg-surface-container-lowest")
    .replace(/font-extrabold uppercase tracking-tight/g, "font-bold tracking-tight")
    .replace(/font-extrabold/g, "font-bold")
    .replace(/\bmt-16\b/g, "")
    .replace(/border-outline-variant\/30/g, "border-outline-variant/50")
    .replace(/style="height: calc\(100vh - 64px\);"/g, 'class="learning-container-inner"');

  return injectFlowLinks(result);
}

function escapeTemplate(str) {
  return str.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

function generateComponent(page, content, modalContent) {
  const hasExternalModal = !!page.modalFile && !!modalContent;
  const hasInlineModal = !!page.defaultModal && !!modalContent;
  const hasModal = hasExternalModal || hasInlineModal;
  const defaultOpen = page.defaultModal ? "true" : "false";
  const contentEscaped = escapeTemplate(content);
  const modalEscaped = modalContent ? escapeTemplate(modalContent) : "";

  if (!hasModal) {
    return `"use client";

const PAGE_HTML = \`${contentEscaped}\`;

export function ${page.component}Content() {
  return (
    <div
      className="page-content"
      dangerouslySetInnerHTML={{ __html: PAGE_HTML }}
    />
  );
}
`;
  }

  return `"use client";

import { usePageModal } from "@/hooks/usePageModal";

const PAGE_HTML = \`${contentEscaped}\`;
const MODAL_HTML = \`${modalEscaped}\`;

export function ${page.component}Content() {
  const { showModal, closeModal } = usePageModal(${defaultOpen});

  return (
    <>
      <div
        className="page-content"
        dangerouslySetInnerHTML={{ __html: PAGE_HTML }}
      />
      {showModal && (
        <div
          className="fixed inset-0 z-[200]"
          onClick={closeModal}
          onKeyDown={(e) => e.key === "Escape" && closeModal()}
          role="presentation"
        >
          <div onClick={(e) => e.stopPropagation()} role="dialog">
            <div dangerouslySetInnerHTML={{ __html: MODAL_HTML }} />
          </div>
        </div>
      )}
    </>
  );
}
`;
}

function generatePage(page) {
  return `import { ${page.component}Content } from "@/components/pages/${page.role}/${page.component}";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="${page.activeNav}"
      layout="${page.layout}"
      role="${page.role}"
    >
      <${page.component}Content />
    </PageWrapper>
  );
}
`;
}

function routeToAppPath(route) {
  if (route === "/admin") return "admin/page.tsx";
  const segments = route.split("/").filter(Boolean);
  if (segments.length === 1) return `${segments[0]}/page.tsx`;
  return `${segments.join("/")}/page.tsx`;
}

for (const role of ["admin", "lecturer", "student"]) {
  fs.mkdirSync(path.join(OUTPUT, role), { recursive: true });
}

let converted = 0;
for (const page of PAGES) {
  const htmlPath = path.join(FE_STITCH, page.file);
  const html = fs.readFileSync(htmlPath, "utf-8");
  let content = postProcessHtml(extractContent(html, page.layout));

  if (page.file === "lecture_nhat_ky_giam_sat.html") {
    content = content.replace(
      /data-route="\/giang-vien\/tien-do\/sinh-vien"/g,
      'data-route="/admin/phien-thi"'
    );
  }

  let modalContent = null;
  if (page.modalFile) {
    modalContent = injectModalActions(
      extractModal(fs.readFileSync(path.join(FE_STITCH, page.modalFile), "utf-8"))
    );
  }
  if (page.defaultModal) {
    modalContent = injectModalActions(extractModal(html));
  }

  fs.writeFileSync(
    path.join(OUTPUT, page.role, `${page.component}.tsx`),
    generateComponent(page, content, modalContent),
    "utf-8"
  );

  const appPath = path.join(PAGES_OUTPUT, routeToAppPath(page.route));
  fs.mkdirSync(path.dirname(appPath), { recursive: true });
  fs.writeFileSync(appPath, generatePage(page), "utf-8");

  converted++;
  console.log(`✓ ${page.route}`);
}

console.log(`\nConverted ${converted}/${PAGES.length} pages.`);
