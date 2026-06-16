const EXAM_WINDOW_FEATURES = [
  "popup=yes",
  "width=1360",
  "height=860",
  "left=80",
  "top=40",
  "menubar=no",
  "toolbar=no",
  "location=no",
  "status=no",
  "scrollbars=yes",
  "resizable=yes",
].join(",");

export function buildExamRoomUrl(attemptId: number): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/hoc-vien/phong-thi?attempt_id=${attemptId}&popup=1`;
}

export function openExamRoomWindow(attemptId: number): Window | null {
  if (typeof window === "undefined") return null;
  return window.open(
    buildExamRoomUrl(attemptId),
    `lms-exam-${attemptId}`,
    EXAM_WINDOW_FEATURES,
  );
}

export function isExamPopupWindow(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.get("popup") === "1" || window.name.startsWith("lms-exam-");
}
