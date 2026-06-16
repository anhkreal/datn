"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchStudentLearningPath } from "@/lib/api/studentLearningPath";
import type {
  LearningPathGraph,
  LearningPathGraphEdge,
  LearningPathGraphNode,
  LearningPathNodeStatus,
  StudentLearningPathResponse,
} from "@/lib/api/studentLearningPath.types";

const STATUS_STYLES: Record<
  LearningPathNodeStatus,
  { ring: string; bg: string; text: string; dot: string }
> = {
  completed: {
    ring: "ring-emerald-500/40",
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-800",
    dot: "bg-emerald-500",
  },
  in_progress: {
    ring: "ring-amber-500/40",
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-900",
    dot: "bg-amber-500",
  },
  available: {
    ring: "ring-primary/30",
    bg: "bg-primary-container/20 border-primary/30",
    text: "text-primary",
    dot: "bg-primary",
  },
  locked: {
    ring: "ring-outline-variant",
    bg: "bg-surface-container-low border-outline-variant/60",
    text: "text-on-surface-variant",
    dot: "bg-outline-variant",
  },
  planned: {
    ring: "ring-secondary/30",
    bg: "bg-surface-container-lowest border-outline-variant/50",
    text: "text-on-surface-variant",
    dot: "bg-secondary",
  },
};

const EDGE_COLORS: Record<string, string> = {
  prior_study: "#64748b",
  strict_prerequisite: "#dc2626",
  corequisite: "#2563eb",
};

function statusLegendItems() {
  return (Object.keys(STATUS_STYLES) as LearningPathNodeStatus[]).map((status) => ({
    status,
    label:
      status === "completed"
        ? "Đã hoàn thành"
        : status === "in_progress"
          ? "Đang học"
          : status === "available"
            ? "Có thể đăng ký"
            : status === "locked"
              ? "Chưa đủ điều kiện"
              : "Chưa đến lượt",
  }));
}

function computeEdgePaths(
  container: HTMLDivElement,
  nodeRefs: Map<string, HTMLButtonElement>,
  edges: LearningPathGraphEdge[],
): Array<{ id: string; d: string; color: string; label: string }> {
  const containerRect = container.getBoundingClientRect();
  const paths: Array<{ id: string; d: string; color: string; label: string }> = [];

  edges.forEach((edge) => {
    const sourceEl = nodeRefs.get(edge.source);
    const targetEl = nodeRefs.get(edge.target);
    if (!sourceEl || !targetEl) return;

    const sourceRect = sourceEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    const x1 = sourceRect.right - containerRect.left;
    const y1 = sourceRect.top + sourceRect.height / 2 - containerRect.top;
    const x2 = targetRect.left - containerRect.left;
    const y2 = targetRect.top + targetRect.height / 2 - containerRect.top;

    const sameColumn = Math.abs(x2 - x1) < 40;
    let d: string;
    if (sameColumn) {
      const top = Math.min(y1, y2) + Math.abs(y2 - y1) * 0.2;
      const bottom = Math.max(y1, y2) - Math.abs(y2 - y1) * 0.2;
      const midX = (sourceRect.left + sourceRect.width / 2 - containerRect.left) + 28;
      d = `M ${sourceRect.left + sourceRect.width / 2 - containerRect.left} ${top} C ${midX} ${top}, ${midX} ${bottom}, ${targetRect.left + targetRect.width / 2 - containerRect.left} ${bottom}`;
    } else {
      const cx = x1 + (x2 - x1) * 0.45;
      d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
    }

    paths.push({
      id: edge.id,
      d,
      color: EDGE_COLORS[edge.relation_type] ?? "#94a3b8",
      label: edge.relation_label,
    });
  });

  return paths;
}

function CurriculumGraphView({
  graph,
  selectedId,
  onSelect,
}: {
  graph: LearningPathGraph;
  selectedId: string | null;
  onSelect: (node: LearningPathGraphNode) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [edgePaths, setEdgePaths] = useState<
    Array<{ id: string; d: string; color: string; label: string }>
  >([]);

  const nodesBySemester = useMemo(() => {
    const map = new Map<number, LearningPathGraphNode[]>();
    graph.semesters.forEach((semester) => map.set(semester, []));
    graph.nodes.forEach((node) => {
      const bucket = map.get(node.semester_number) ?? [];
      bucket.push(node);
      map.set(node.semester_number, bucket);
    });
    return map;
  }, [graph]);

  const redrawEdges = useCallback(() => {
    if (!containerRef.current) return;
    setEdgePaths(computeEdgePaths(containerRef.current, nodeRefs.current, graph.edges));
  }, [graph.edges]);

  useLayoutEffect(() => {
    redrawEdges();
    window.addEventListener("resize", redrawEdges);
    return () => window.removeEventListener("resize", redrawEdges);
  }, [graph, redrawEdges]);

  return (
    <div
      ref={containerRef}
      className="relative min-h-[420px] overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container-lowest"
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full">
        {edgePaths.map((path) => (
          <path
            key={path.id}
            d={path.d}
            fill="none"
            stroke={path.color}
            strokeWidth={2}
            strokeOpacity={0.65}
            markerEnd="url(#arrowhead)"
          />
        ))}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
          </marker>
        </defs>
      </svg>

      <div className="relative flex min-w-max gap-lg p-lg">
        {graph.semesters.map((semester) => (
          <div key={semester} className="w-60 shrink-0">
            <div className="mb-md rounded-lg bg-surface-container px-3 py-2 text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                Học kỳ
              </p>
              <p className="font-headline-sm text-headline-sm text-primary">{semester}</p>
            </div>
            <div className="space-y-md">
              {(nodesBySemester.get(semester) ?? []).map((node) => {
                const styles = STATUS_STYLES[node.status];
                const isSelected = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    ref={(element) => {
                      if (element) nodeRefs.current.set(node.id, element);
                      else nodeRefs.current.delete(node.id);
                    }}
                    type="button"
                    onClick={() => onSelect(node)}
                    className={`w-full rounded-xl border p-md text-left transition-all hover:shadow-md ${styles.bg} ${
                      isSelected ? `ring-2 ${styles.ring} shadow-md` : ""
                    }`}
                  >
                    <div className="mb-xs flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold uppercase ${styles.text}`}>
                        {node.label}
                      </span>
                      <span className={`h-2.5 w-2.5 rounded-full ${styles.dot}`} />
                    </div>
                    <p className="line-clamp-2 text-sm font-semibold text-on-surface">
                      {node.title}
                    </p>
                    <p className="mt-xs text-xs text-on-surface-variant">
                      {node.credits} tín chỉ · {node.status_label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NodeDetailPanel({ node }: { node: LearningPathGraphNode | null }) {
  if (!node) {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant/60 bg-surface-container-low p-lg text-sm text-on-surface-variant">
        Chọn một học phần trên đồ thị để xem chi tiết quan hệ tiên quyết và tiến độ.
      </div>
    );
  }

  const styles = STATUS_STYLES[node.status];

  return (
    <div className={`rounded-xl border p-lg ${styles.bg}`}>
      <div className="mb-md flex items-start justify-between gap-md">
        <div>
          <p className={`text-xs font-bold uppercase ${styles.text}`}>{node.label}</p>
          <h3 className="mt-xs font-headline-sm text-headline-sm text-on-surface">{node.title}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${styles.text} ${styles.bg}`}>
          {node.status_label}
        </span>
      </div>

      <dl className="space-y-sm text-sm">
        <div className="flex justify-between gap-md">
          <dt className="text-on-surface-variant">Học kỳ</dt>
          <dd className="font-medium text-on-surface">{node.semester_number}</dd>
        </div>
        <div className="flex justify-between gap-md">
          <dt className="text-on-surface-variant">Số tín chỉ</dt>
          <dd className="font-medium text-on-surface">{node.credits}</dd>
        </div>
        {node.final_grade && (
          <div className="flex justify-between gap-md">
            <dt className="text-on-surface-variant">Điểm tổng kết</dt>
            <dd className="font-medium text-on-surface">{node.final_grade}</dd>
          </div>
        )}
      </dl>

      <div className="mt-lg space-y-md">
        <RelationBlock title="Học trước" codes={node.prior_study_ids} />
        <RelationBlock title="Tiên quyết bắt buộc" codes={node.strict_prerequisite_ids} />
        <RelationBlock title="Học song song" codes={node.corequisite_ids} />
      </div>

      {node.enrollment_id && (
        <Link
          href={`/hoc-vien/hoc?enrollment_id=${node.enrollment_id}`}
          className="mt-lg inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
        >
          Mở khóa học
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </Link>
      )}
    </div>
  );
}

function RelationBlock({ title, codes }: { title: string; codes: string[] }) {
  return (
    <div>
      <p className="mb-xs text-xs font-bold uppercase tracking-wide text-on-surface-variant">
        {title}
      </p>
      {codes.length === 0 ? (
        <p className="text-sm text-on-surface-variant">Không có học phần liên quan.</p>
      ) : (
        <div className="flex flex-wrap gap-xs">
          {codes.map((code) => (
            <span
              key={code}
              className="rounded-md bg-surface-container-high px-2 py-1 text-xs font-semibold text-on-surface"
            >
              {code}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentAiContent() {
  const { toasts, showError, dismiss } = useToast();
  const [data, setData] = useState<StudentLearningPathResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"graph" | "table">("graph");
  const [semesterFilter, setSemesterFilter] = useState<number | "all">("all");

  const loadPath = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetchStudentLearningPath();
      setData(response);
      setSelectedId((current) => current ?? response.graph.nodes[0]?.id ?? null);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải lộ trình học tập.");
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    void loadPath();
  }, [loadPath]);

  const selectedNode = useMemo(
    () => data?.graph.nodes.find((node) => node.id === selectedId) ?? null,
    [data, selectedId],
  );

  const filteredNodes = useMemo(() => {
    if (!data) return [];
    if (semesterFilter === "all") return data.graph.nodes;
    return data.graph.nodes.filter((node) => node.semester_number === semesterFilter);
  }, [data, semesterFilter]);

  return (
    <div className="page-content">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="page-inner">
        <div className="mb-xl flex flex-col gap-md lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">
              Lộ trình học tập
            </h1>
            <p className="mt-xs max-w-3xl font-body-md text-on-surface-variant">
              Xem CTĐT, học phần tiên quyết và tiến độ của bạn.
            </p>
          </div>
          <div className="flex gap-sm">
            <Button
              type="button"
              className={
                viewMode === "graph"
                  ? "rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary"
                  : "rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-on-surface-variant"
              }
              onClick={() => setViewMode("graph")}
            >
              Đồ thị CTĐT
            </Button>
            <Button
              type="button"
              className={
                viewMode === "table"
                  ? "rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary"
                  : "rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-on-surface-variant"
              }
              onClick={() => setViewMode("table")}
            >
              Bảng học phần
            </Button>
          </div>
        </div>

        {isLoading ? (
          <p className="text-on-surface-variant">Đang tải lộ trình học tập...</p>
        ) : !data ? (
          <p className="text-on-surface-variant">Không có dữ liệu lộ trình.</p>
        ) : (
          <>
            <div className="mb-xl grid grid-cols-2 gap-md lg:grid-cols-5">
              <SummaryCard label="Tổng HP" value={data.summary.total_subjects} />
              <SummaryCard label="Đã hoàn thành" value={data.summary.completed_count} tone="success" />
              <SummaryCard label="Đang học" value={data.summary.in_progress_count} tone="warning" />
              <SummaryCard label="Có thể đăng ký" value={data.summary.available_count} tone="primary" />
              <SummaryCard label="Tiến độ CTĐT" value={`${data.summary.progress_percent}%`} />
            </div>

            <div className="mb-lg rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg">
              <div className="flex flex-col gap-md lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-primary">
                    {data.curriculum.framework_code}
                  </p>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    {data.curriculum.program_name}
                    {data.curriculum.specialization ? ` · ${data.curriculum.specialization}` : ""}
                  </h2>
                  <p className="mt-xs text-sm text-on-surface-variant">
                    {data.student.major_name}
                    {data.student.cohort_label ? ` · ${data.student.cohort_label}` : ""}
                    {" · "}
                    {data.summary.earned_credits}/{data.summary.total_credits} tín chỉ CTĐT
                  </p>
                </div>
                <div className="flex flex-wrap gap-sm">
                  {statusLegendItems().map((item) => (
                    <span
                      key={item.status}
                      className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2 py-1 text-xs text-on-surface-variant"
                    >
                      <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[item.status].dot}`} />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {viewMode === "graph" ? (
              <div className="grid grid-cols-1 gap-xl xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <CurriculumGraphView
                    graph={data.graph}
                    selectedId={selectedId}
                    onSelect={(node) => setSelectedId(node.id)}
                  />
                  <div className="mt-md flex flex-wrap gap-md text-xs text-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-4 bg-slate-500" /> Học trước
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-4 bg-red-600" /> Tiên quyết
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-4 bg-blue-600" /> Học song song
                    </span>
                  </div>
                </div>
                <NodeDetailPanel node={selectedNode} />
              </div>
            ) : (
              <div className="space-y-md">
                <div className="flex flex-wrap gap-sm">
                  <FilterChip
                    active={semesterFilter === "all"}
                    onClick={() => setSemesterFilter("all")}
                    label="Tất cả học kỳ"
                  />
                  {data.graph.semesters.map((semester) => (
                    <FilterChip
                      key={semester}
                      active={semesterFilter === semester}
                      onClick={() => setSemesterFilter(semester)}
                      label={`HK ${semester}`}
                    />
                  ))}
                </div>
                <div className="overflow-x-auto rounded-xl border border-outline-variant/50">
                  <table className="min-w-full text-sm">
                    <thead className="bg-surface-container-low text-left text-on-surface-variant">
                      <tr>
                        <th className="px-md py-sm">Mã HP</th>
                        <th className="px-md py-sm">Tên học phần</th>
                        <th className="px-md py-sm">HK</th>
                        <th className="px-md py-sm">TC</th>
                        <th className="px-md py-sm">Trạng thái</th>
                        <th className="px-md py-sm">Tiên quyết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredNodes.map((node) => (
                        <tr key={node.id} className="border-t border-outline-variant/30">
                          <td className="px-md py-sm font-semibold text-primary">{node.label}</td>
                          <td className="px-md py-sm">{node.title}</td>
                          <td className="px-md py-sm">{node.semester_number}</td>
                          <td className="px-md py-sm">{node.credits}</td>
                          <td className="px-md py-sm">{node.status_label}</td>
                          <td className="px-md py-sm text-on-surface-variant">
                            {[...node.strict_prerequisite_ids, ...node.prior_study_ids].join(", ") ||
                              "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number | string;
  tone?: "default" | "success" | "warning" | "primary";
}) {
  const toneClass =
    tone === "success"
      ? "text-emerald-700"
      : tone === "warning"
        ? "text-amber-700"
        : tone === "primary"
          ? "text-primary"
          : "text-on-surface";
  return (
    <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md">
      <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</p>
      <p className={`mt-xs text-2xl font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-on-primary"
          : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
      }`}
    >
      {label}
    </button>
  );
}
