import { HOME_GUIDE_STEPS } from "@/lib/homeContent";

export function QuickStartSection() {
  return (
    <section className="border-b border-outline-variant bg-surface-container-low px-gutter py-xl" id="bat-dau">
      <div className="mx-auto max-w-container-max">
        <div className="mb-lg max-w-2xl space-y-xs">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Cách đăng nhập
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Tài khoản do nhà trường cấp, không cần chọn vai trò trước.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-md md:grid-cols-3">
          {HOME_GUIDE_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex gap-md rounded-xl border border-outline-variant bg-surface-container-lowest p-lg"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
                <span
                  className="material-symbols-outlined text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {item.icon}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-label-md text-label-md font-medium text-primary">
                  Bước {item.step}
                </p>
                <h3 className="mt-xs font-headline-sm text-headline-sm text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-xs font-body-sm text-body-sm text-on-surface-variant">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
