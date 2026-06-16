export function HeroVisual() {
  return (
    <div className="home-hero-visual relative mx-auto aspect-[4/3] w-full max-w-[520px]">
      <div className="home-hero-glow absolute -inset-8 -z-10 rounded-full blur-3xl" />
      <div className="home-hero-frame flex h-full items-center justify-center overflow-hidden rounded-3xl border border-outline-variant p-md shadow-2xl">
        <svg
          aria-hidden="true"
          className="h-full w-full"
          viewBox="0 0 800 600"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            className="home-hero-panel"
            height="360"
            rx="24"
            width="640"
            x="80"
            y="120"
          />
          <rect
            className="home-hero-accent-soft"
            height="16"
            rx="8"
            width="220"
            x="120"
            y="170"
          />
          <rect
            className="home-hero-accent"
            height="24"
            rx="12"
            width="360"
            x="120"
            y="210"
          />
          <rect
            className="home-hero-accent-soft"
            height="16"
            rx="8"
            width="300"
            x="120"
            y="260"
          />
          <rect
            className="home-hero-accent-strong"
            height="44"
            rx="22"
            width="140"
            x="120"
            y="320"
          />
          <circle
            className="home-hero-accent-soft"
            cx="560"
            cy="300"
            opacity="0.35"
            r="90"
          />
          <circle
            className="home-hero-accent"
            cx="560"
            cy="300"
            opacity="0.55"
            r="60"
          />
        </svg>
      </div>
    </div>
  );
}
