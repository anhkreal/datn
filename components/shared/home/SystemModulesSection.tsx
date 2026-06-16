import { HOME_MODULES } from "@/lib/homeContent";



export function SystemModulesSection() {

  return (

    <section className="bg-surface px-gutter py-xxl" id="chuc-nang">

      <div className="mx-auto max-w-container-max">

        <div className="mb-xl max-w-2xl space-y-xs">

          <h2 className="font-headline-lg text-headline-lg text-on-surface">

            Chức năng hệ thống

          </h2>

          <p className="font-body-md text-body-md text-on-surface-variant">

            Các chức năng chính (cần đăng nhập).

          </p>

        </div>



        <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-3">

          {HOME_MODULES.map((module) => (

            <article

              key={module.id}

              className="home-feature-card rounded-xl border border-outline-variant bg-surface-container-lowest p-lg"

            >

              <div className="mb-md flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container-low text-primary">

                <span

                  className="material-symbols-outlined text-[24px]"

                  style={{ fontVariationSettings: "'FILL' 1" }}

                >

                  {module.icon}

                </span>

              </div>

              <h3 className="font-headline-sm text-headline-sm text-on-surface">

                {module.title}

              </h3>

              <p className="mt-xs font-body-md text-body-md text-on-surface-variant">

                {module.description}

              </p>

              <p className="mt-md text-body-sm text-on-surface-variant">

                {module.audience}

              </p>

            </article>

          ))}

        </div>

      </div>

    </section>

  );

}

