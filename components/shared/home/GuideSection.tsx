import { HOME_FAQ } from "@/lib/homeContent";



export function GuideSection() {

  return (

    <section className="home-section-muted border-y border-outline-variant px-gutter py-xxl" id="huong-dan">

      <div className="mx-auto max-w-container-max">

        <div className="mb-xl max-w-2xl space-y-xs">

          <h2 className="font-headline-lg text-headline-lg text-on-surface">

            Câu hỏi thường gặp

          </h2>

          <p className="font-body-md text-body-md text-on-surface-variant">

            Một số câu hỏi thường gặp

          </p>

        </div>



        <div className="grid grid-cols-1 gap-md lg:grid-cols-3">

          {HOME_FAQ.map((item) => (

            <article

              key={item.question}

              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-lg"

            >

              <h3 className="flex items-start gap-sm font-headline-sm text-headline-sm text-on-surface">

                <span className="material-symbols-outlined shrink-0 text-[22px] text-primary">

                  help

                </span>

                {item.question}

              </h3>

              <p className="mt-sm font-body-md text-body-md text-on-surface-variant">

                {item.answer}

              </p>

            </article>

          ))}

        </div>

      </div>

    </section>

  );

}

