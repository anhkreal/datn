import { HOME_ROLES } from "@/lib/homeContent";



export function RolePortalSection() {

  return (

    <section className="bg-surface px-gutter py-xxl" id="vai-tro">

      <div className="mx-auto max-w-container-max">

        <div className="mb-xl max-w-2xl space-y-xs">

          <h2 className="font-headline-lg text-headline-lg text-on-surface">

            Ai dùng LMS?

          </h2>

          <p className="font-body-md text-body-md text-on-surface-variant">

            Đăng nhập xong sẽ vào đúng trang theo vai trò tài khoản.

          </p>

        </div>



        <div className="grid grid-cols-1 gap-lg md:grid-cols-3">

          {HOME_ROLES.map((role) => (

            <article

              key={role.id}

              className="home-feature-card flex h-full flex-col rounded-xl border border-outline-variant bg-surface-container-lowest p-xl"

            >

              <div className="mb-md flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-fixed text-primary">

                <span

                  className="material-symbols-outlined text-[28px]"

                  style={{ fontVariationSettings: "'FILL' 1" }}

                >

                  {role.icon}

                </span>

              </div>

              <h3 className="font-headline-sm text-headline-sm text-on-surface">

                {role.title}

              </h3>

              <p className="mt-sm font-body-md text-body-md text-on-surface-variant">

                {role.description}

              </p>

              <ul className="mt-md grow space-y-xs">

                {role.features.map((feature) => (

                  <li

                    key={feature}

                    className="flex items-start gap-xs text-body-sm text-on-surface-variant"

                  >

                    <span className="material-symbols-outlined mt-px text-[16px] text-primary">

                      check_circle

                    </span>

                    {feature}

                  </li>

                ))}

              </ul>

              <p className="mt-lg flex items-start gap-xs rounded-lg bg-surface-container-low px-md py-sm text-body-sm text-on-surface-variant">

                <span className="material-symbols-outlined shrink-0 text-[18px] text-primary">

                  arrow_forward

                </span>

                <span>

                  <span className="font-medium text-on-surface">

                    Sau khi đăng nhập:{" "}

                  </span>

                  {role.afterLogin}

                </span>

              </p>

            </article>

          ))}

        </div>

      </div>

    </section>

  );

}

