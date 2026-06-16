export const HOME_NAV = [
  { href: "#bat-dau", label: "Bắt đầu" },
  { href: "#lop-hoc-phan", label: "Lớp học phần" },
  { href: "#huong-dan", label: "Hỗ trợ" },
] as const;

export const HOME_SUPPORT_EMAIL = "support@dutlms.edu.vn";
export const HOME_SUPPORT_PHONE = "(0236) 3739 999";

export const HOME_ROLES = [
  {
    id: "student",
    icon: "school",
    title: "Sinh viên",
    description: "Xem lớp được gán, học liệu, lịch thi và điểm.",
    features: [
      "Học liệu và bài tập theo lớp",
      "Lịch thi và kết quả",
      "Làm bài kiểm tra online",
      "Hỏi đáp nội dung file PDF/DOCX",
    ],
    afterLogin: "Vào Lớp học phần của tôi",
  },
  {
    id: "lecturer",
    icon: "co_present",
    title: "Giảng viên",
    description: "Quản lý lớp phụ trách, học liệu, kiểm tra và tiến độ sinh viên.",
    features: [
      "Danh sách lớp và sinh viên",
      "Ngân hàng câu hỏi, đề kiểm tra",
      "Theo dõi tiến độ, điểm danh",
      "Nhật ký giảng dạy",
    ],
    afterLogin: "Vào Lớp giảng dạy được phân công",
  },
  {
    id: "admin",
    icon: "admin_panel_settings",
    title: "Quản trị",
    description: "Vận hành CTĐT, học phần, tài khoản, phân công giảng dạy và lịch thi.",
    features: [
      "CTĐT, khoa, học phần",
      "Phân quyền tài khoản",
      "Lịch thi, phòng thi",
      "Import CSV, báo cáo",
    ],
    afterLogin: "Vào trang quản trị",
  },
] as const;

export const HOME_MODULES = [
  {
    id: "materials",
    icon: "menu_book",
    title: "Học liệu",
    description: "Slide, video, bài đọc do giảng viên đăng theo lớp học phần.",
    audience: "Sinh viên, Giảng viên",
  },
  {
    id: "schedule",
    icon: "calendar_month",
    title: "Lịch học & lịch thi",
    description: "Xem thời khóa biểu và lịch thi theo học kỳ.",
    audience: "Sinh viên, Giảng viên",
  },
  {
    id: "exam",
    icon: "quiz",
    title: "Thi trực tuyến",
    description: "Làm bài trắc nghiệm online, nộp bài và xem điểm.",
    audience: "Sinh viên, Giảng viên",
  },
  {
    id: "grades",
    icon: "grade",
    title: "Kết quả học tập",
    description: "Điểm quá trình, điểm thi và tiến độ theo CTĐT.",
    audience: "Sinh viên",
  },
  {
    id: "curriculum",
    icon: "account_tree",
    title: "Chương trình đào tạo",
    description: "Lộ trình học, học phần tiên quyết và tiến độ CTĐT.",
    audience: "Sinh viên, Quản trị",
  },
  {
    id: "ai",
    icon: "smart_toy",
    title: "Hỏi đáp tài liệu",
    description: "Đặt câu hỏi về nội dung file PDF/DOCX đang học.",
    audience: "Sinh viên",
  },
] as const;

export const HOME_GUIDE_STEPS = [
  {
    step: "1",
    title: "Nhận tài khoản",
    description:
      "Tài khoản do Phòng Đào tạo hoặc Khoa cấp. Không có đăng ký công khai.",
    icon: "badge",
  },
  {
    step: "2",
    title: "Đăng nhập",
    description: "Nhập mã số và mật khẩu. Hệ thống chuyển đến trang đúng vai trò.",
    icon: "login",
  },
  {
    step: "3",
    title: "Vào lớp / quản trị",
    description:
      "Sinh viên vào lớp đã gán; giảng viên quản lý lớp phụ trách; quản trị vận hành dữ liệu học vụ.",
    icon: "school",
  },
] as const;

export const HOME_FAQ = [
  {
    question: "Quên mật khẩu thì làm sao?",
    answer:
      "Liên hệ Phòng Đào tạo hoặc quản trị viên khoa để được cấp lại. Không tự khôi phục qua trang công khai.",
  },
  {
    question: "Sinh viên mới chưa thấy lớp học phần?",
    answer:
      "Lớp được mở và gán sau khi hoàn tất đăng ký học phần trên hệ thống học vụ.",
  },
  {
    question: "Giảng viên cần hỗ trợ kỹ thuật?",
    answer: `Gửi email ${HOME_SUPPORT_EMAIL} hoặc liên hệ IT khoa. Ghi rõ mã lớp và mô tả sự cố.`,
  },
] as const;
