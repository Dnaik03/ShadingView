import type {
  DesignType,
  CombinationShade,
} from '../../services/colour-intelligence/colourCombinationEngine';

type Props = {
  designType: DesignType;
  primaryColour: CombinationShade;
  secondaryColour: CombinationShade;
  accentColour: CombinationShade;
  supportingColour: CombinationShade;
  additionalColour: CombinationShade;
  text: { hex: string };
};

function getTextColour(hex: string) {
  const value = hex.replace('#', '');

  if (value.length !== 6) return '#FFFFFF';

  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 155 ? '#1E293B' : '#FFFFFF';
}

export default function MarketingStudio({
  designType,
  primaryColour,
  secondaryColour,
  accentColour,
  supportingColour,
  text,
}: Props) {

  function renderMarketingPreview() {
    switch (designType) {

      case 'social-media-post':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Social Media Campaign
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Three creative directions for your brand's social media presence
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
              {/* POST 1 — PRODUCT SHOWCASE */}
              <div className="mx-auto w-full max-w-[420px]">
                <p className="mb-3 text-sm font-semibold text-slate-600">
                  01 · Product Showcase
                </p>

                <div
                  className="relative aspect-square overflow-hidden rounded-2xl p-6"
                  style={{ backgroundColor: primaryColour.hex }}
                >
                  <div className="absolute inset-0">
                    <img
                      src="https://images.unsplash.com/photo-1541643600914-78b084683601?w=900"
                      alt="Luxury perfume bottle"
                      className="h-full w-full object-cover opacity-75"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          `linear-gradient(180deg, ${primaryColour.hex}55 0%, transparent 35%, ${primaryColour.hex}EE 100%)`,
                      }}
                    />
                  </div>

                  <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                        YOUR BRAND
                      </span>
                      <span className="rounded-full border border-white/70 px-3 py-1 text-[10px] font-medium text-white">
                        NEW ARRIVAL
                      </span>
                    </div>

                    <div className="max-w-[85%]">
                      <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-white/80">
                        Made to be remembered
                      </p>
                      <h2 className="text-4xl font-bold leading-[1.05] text-white">
                        A scent that stays.
                      </h2>
                      <p className="mt-3 max-w-[230px] text-sm leading-relaxed text-white/90">
                        Discover a fragrance that makes every moment feel special.
                      </p>

                      <div className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
                        style={{
                          backgroundColor: accentColour.hex,
                          color: getTextColour(accentColour.hex),
                        }}
                      >
                        EXPLORE NOW <span>→</span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-white/80">
                      @yourbrand · 01
                    </p>
                  </div>
                </div>
              </div>

              {/* POST 2 — BRAND STORY */}
              <div className="mx-auto w-full max-w-[420px]">
                <p className="mb-3 text-sm font-semibold text-slate-600">
                  02 · Brand Story
                </p>

                <div
                  className="relative aspect-square overflow-hidden rounded-2xl p-6"
                  style={{ backgroundColor: secondaryColour.hex }}
                >
                  <div className="absolute inset-0">
                    <img
                      src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900"
                      alt="Minimal fashion and lifestyle editorial"
                      className="h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          `linear-gradient(90deg, ${secondaryColour.hex}F2 0%, ${secondaryColour.hex}B8 48%, transparent 100%)`,
                      }}
                    />
                  </div>

                  <div className="relative flex h-full flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.25em]"
                        style={{ color: getTextColour(secondaryColour.hex) }}
                      >
                        THE BRAND JOURNAL
                      </p>
                      <div
                        className="mt-8 h-1 w-12 rounded-full"
                        style={{ backgroundColor: accentColour.hex }}
                      />
                    </div>

                    <div className="max-w-[75%]">
                      <h2
                        className="text-4xl font-bold leading-[1.08]"
                        style={{ color: getTextColour(secondaryColour.hex) }}
                      >
                        Less, but better.
                      </h2>
                      <p
                        className="mt-4 text-sm leading-relaxed"
                        style={{ color: getTextColour(secondaryColour.hex) }}
                      >
                        We believe in thoughtful details, timeless design and
                        choosing what truly matters.
                      </p>
                      <p
                        className="mt-5 text-xs font-bold uppercase tracking-widest"
                        style={{ color: getTextColour(secondaryColour.hex) }}
                      >
                        OUR PHILOSOPHY ↗
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-semibold"
                        style={{ color: getTextColour(secondaryColour.hex) }}
                      >
                        YOUR BRAND
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: getTextColour(secondaryColour.hex) }}
                      >
                        02 / 03
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* POST 3 — PROMOTIONAL OFFER */}
              <div className="mx-auto w-full max-w-[420px]">
                <p className="mb-3 text-sm font-semibold text-slate-600">
                  03 · Promotional Offer
                </p>

                <div
                  className="relative aspect-square overflow-hidden rounded-2xl p-6"
                  style={{ backgroundColor: supportingColour.hex }}
                >
                  <div className="absolute right-[-35px] top-[-35px] h-52 w-52 rounded-full opacity-30"
                    style={{ backgroundColor: accentColour.hex }}
                  />
                  <div className="absolute bottom-[-55px] left-[-35px] h-56 w-56 rounded-full opacity-30"
                    style={{ backgroundColor: primaryColour.hex }}
                  />

                  <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-bold uppercase tracking-[0.2em]"
                        style={{ color: getTextColour(supportingColour.hex) }}
                      >
                        YOUR BRAND
                      </span>
                      <span
                        className="rounded-full px-3 py-1 text-[10px] font-bold"
                        style={{
                          backgroundColor: accentColour.hex,
                          color: getTextColour(accentColour.hex),
                        }}
                      >
                        LIMITED TIME
                      </span>
                    </div>

                    <div className="grid grid-cols-2 items-center gap-2">
                      <div>
                        <p
                          className="text-xs font-bold uppercase tracking-widest"
                          style={{ color: getTextColour(supportingColour.hex) }}
                        >
                          A LITTLE SOMETHING FOR YOU
                        </p>
                        <h2
                          className="mt-2 text-5xl font-black leading-none"
                          style={{ color: getTextColour(supportingColour.hex) }}
                        >
                          25%
                        </h2>
                        <p
                          className="mt-1 text-xl font-bold"
                          style={{ color: getTextColour(supportingColour.hex) }}
                        >
                          OFF
                        </p>
                        <p
                          className="mt-3 text-xs leading-relaxed"
                          style={{ color: getTextColour(supportingColour.hex) }}
                        >
                          Your favourites are now a little more special.
                        </p>
                      </div>

                      <div className="relative flex h-48 items-center justify-center">
                        <div
                          className="absolute h-36 w-36 rotate-12 rounded-full"
                          style={{ backgroundColor: accentColour.hex }}
                        />
                        <img
                          src="https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700"
                          alt="Minimal product bottle"
                          className="relative z-10 h-44 w-full rounded-xl object-cover shadow-xl"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: getTextColour(supportingColour.hex) }}
                      >
                        USE CODE: WELCOME25
                      </span>
                      <span
                        className="rounded-full px-4 py-2 text-xs font-bold"
                        style={{
                          backgroundColor: primaryColour.hex,
                          color: getTextColour(primaryColour.hex),
                        }}
                      >
                        SHOP NOW →
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-slate-400">
              Sample campaign concepts · Square social media format · 1080 × 1080
            </p>
          </div>
        );

      case 'two-fold-flyer':
        return (
          <div className="space-y-10">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Two-Fold Flyer
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                A professional four-panel flyer with a front cover, back cover
                and two information-rich inside panels
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {/* OUTSIDE SPREAD */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">
                      Outside Spread
                    </h4>
                    <p className="text-xs text-slate-400">
                      Back cover · Front cover
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-500">
                    SIDE A
                  </span>
                </div>

                <div className="grid grid-cols-1 overflow-hidden rounded-xl shadow-lg md:grid-cols-2">
                  {/* BACK COVER */}
                  <div className="relative flex min-h-[340px] flex-col justify-between p-5 sm:p-6" style={{
                    backgroundColor:
                      supportingColour.hex
                  }}>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{
                        color:
                          getTextColour(supportingColour.hex)
                      }}>
                        LET'S CONNECT
                      </p>

                      <h2 className="mt-5 max-w-xs text-3xl font-bold leading-tight" style={{
                        color:
                          getTextColour(supportingColour.hex)
                      }}>
                        We'd love to hear from you.
                      </h2>

                      <p className="mt-3 max-w-xs text-sm leading-relaxed opacity-80" style={{
                        color:
                          getTextColour(supportingColour.hex)
                      }}>
                        Have a question, an idea or a project in mind?
                        Let's make something meaningful together.
                      </p>

                      <div className="mt-7 space-y-4">
                        {[
                          ['✉', 'hello@yourbrand.com'],
                          ['⌖', 'Your City, Your Country'],
                          ['◎', '@yourbrand'],
                          ['↗', 'www.yourbrand.com'],
                        ].map(([symbol, detail]) => (
                          <div key={detail} className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm" style={{
                              backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex),
                            }}>
                              {symbol}
                            </span>
                            <span className="text-xs font-medium" style={{ color: getTextColour(supportingColour.hex) }}>
                              {detail}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-lg font-bold" style={{ color: getTextColour(supportingColour.hex) }}>
                          YOUR BRAND
                        </p>
                        <p className="mt-1 text-[10px] opacity-70" style={{ color: getTextColour(supportingColour.hex) }}>
                          Thoughtfully made. Meaningfully yours.
                        </p>
                      </div>

                      <div
                        className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed text-center text-[9px] font-medium"
                        style={{ borderColor: getTextColour(supportingColour.hex), color: getTextColour(supportingColour.hex), }}>
                        QR CODE
                        <br />
                        PLACEHOLDER
                      </div>
                    </div>
                  </div>

                  {/* FRONT COVER */}
                  <div className="relative flex min-h-[460px] flex-col justify-between overflow-hidden p-7 sm:p-9" style={{
                    backgroundColor: primaryColour.hex
                  }}>
                    <div className="absolute inset-0">
                      <img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000"
                        alt="Modern creative workspace" className="h-full w-full object-cover opacity-45" />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(180deg, ${primaryColour.hex}80 0%,
              ${primaryColour.hex}55 35%, ${primaryColour.hex}F5 100%)`,
                      }} />
                    </div>

                    <div className="relative">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-black" style={{
                          backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex),
                        }}>
                          Y
                        </div>
                        <div>
                          <p className="text-sm font-bold tracking-wide text-white">
                            YOUR BRAND
                          </p>
                          <p className="text-[10px] text-white/75">
                            DESIGN · QUALITY · EXPERIENCE
                          </p>
                        </div>
                      </div>

                      <span className="mt-16 inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
                        style={{ backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex), }}>
                        INTRODUCING OUR WORLD
                      </span>

                      <h2 className="mt-5 max-w-sm text-3xl font-black leading-[1.08] text-white sm:text-4xl">
                        Make your
                        <br />
                        next move
                        <br />
                        <span style={{ color: accentColour.hex }}>remarkable.</span>
                      </h2>

                      <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/90">
                        Thoughtful solutions, exceptional experiences and
                        ideas designed around you.
                      </p>
                    </div>

                    <div className="relative flex items-center justify-between border-t border-white/30 pt-5">
                      <p className="text-[10px] font-medium uppercase tracking-widest text-white/80">
                        DISCOVER WHAT'S POSSIBLE
                      </p>
                      <span className="text-xl text-white">↗</span>
                    </div>
                  </div>
                </div>

                <p className="text-center text-[10px] text-slate-400">
                  Back cover on the left · Front cover on the right
                </p>
              </div>

              {/* INSIDE SPREAD */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">
                      Inside Spread
                    </h4>
                    <p className="text-xs text-slate-400">
                      Brand introduction · Services · Benefits · Featured experience
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-500">
                    SIDE B
                  </span>
                </div>

                <div className="grid grid-cols-1 overflow-hidden rounded-xl shadow-lg md:grid-cols-2">
                  {/* INSIDE LEFT */}
                  <div className="flex min-h-[460px] flex-col" style={{ backgroundColor: '#FFFFFF' }}>
                    <div className="relative h-36 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1000" alt="Bright modern workspace"
                        className="h-full w-full object-cover" />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(0deg, ${primaryColour.hex}CC,
              transparent 75%)`,
                      }} />
                      <p className="absolute bottom-5 left-6 text-xs font-bold uppercase tracking-widest text-white">
                        OUR STORY
                      </p>
                    </div>

                    <div className="flex flex-1 flex-col p-7">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                        WHO WE ARE
                      </p>

                      <h2 className="mt-3 text-3xl font-bold leading-tight text-slate-800">
                        Built around what matters.
                      </h2>

                      <p className="mt-4 text-sm leading-relaxed text-slate-600">
                        We started with a simple belief: great work begins
                        with understanding people. Today, we bring together
                        creativity, expertise and thoughtful execution to
                        create experiences that make a difference.
                      </p>

                      <div className="mt-auto border-l-4 py-3 pl-4" style={{ borderColor: accentColour.hex }}>
                        <p className="text-sm font-semibold italic leading-relaxed text-slate-700">
                          "Good ideas deserve thoughtful execution."
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* INSIDE RIGHT */}
                  <div className="flex min-h-[460px] flex-col p-7" style={{ backgroundColor: supportingColour.hex }}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                      WHAT WE OFFER
                    </p>

                    <h2 className="mt-3 text-3xl font-bold leading-tight" style={{ color: getTextColour(supportingColour.hex) }}>
                      Everything you need to move forward.
                    </h2>

                    <div className="mt-6 space-y-5">
                      {[
                        {
                          number: '01',
                          title: 'Creative Solutions',
                          description:
                            'Fresh ideas and meaningful concepts tailored to your needs.',
                        },
                        {
                          number: '02',
                          title: 'Expert Execution',
                          description:
                            'Carefully planned work with quality at every step.',
                        },
                        {
                          number: '03',
                          title: 'Personalised Support',
                          description:
                            'A collaborative approach that keeps you involved.',
                        },
                      ].map((service) => (
                        <div key={service.number} className="flex gap-4">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                            style={{ backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex), }}>
                            {service.number}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold" style={{ color: getTextColour(supportingColour.hex) }}>
                              {service.title}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed opacity-75" style={{
                              color:
                                getTextColour(supportingColour.hex)
                            }}>
                              {service.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto rounded-xl p-4" style={{ backgroundColor: primaryColour.hex }}>
                      <p className="text-xs font-bold text-white">
                        READY TO GET STARTED?
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-white/80">
                        Let's turn your next idea into something extraordinary.
                      </p>
                      <div className="mt-3 inline-flex rounded-full px-4 py-2 text-[10px] font-bold" style={{
                        backgroundColor:
                          accentColour.hex, color: getTextColour(accentColour.hex),
                      }}>
                        GET IN TOUCH →
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-center text-[10px] text-slate-400">
                  Inside left panel · Inside right panel
                </p>
              </div>
            </div>

            {/* PRINT LAYOUT NOTE */}
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-lg">ⓘ</span>
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Print layout preview
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  This is a visual concept preview of a four-panel, two-fold
                  flyer. Final print artwork should include the correct page
                  dimensions, fold allowance, bleed and safe margins.
                </p>
              </div>
            </div>
          </div>
        );

      case 'bi-fold-flyer':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Bi-Fold Flyer
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                A compact four-panel promotional flyer with a bold cover and
                beautifully organised inside content
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">

              {/* OUTSIDE SPREAD */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">
                      Outside Spread
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Front cover · Back cover
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-500">
                    SIDE A
                  </span>
                </div>

                <div className="grid grid-cols-2 overflow-hidden rounded-xl shadow-md">

                  {/* FRONT COVER */}
                  <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden p-4" style={{
                    backgroundColor: primaryColour.hex
                  }}>
                    <div className="absolute inset-0">
                      <img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800"
                        alt="Modern creative workspace" className="h-full w-full object-cover opacity-40" />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(180deg, ${primaryColour.hex}70 0%,
              ${primaryColour.hex}F5 100%)`,
                      }} />
                    </div>

                    <div className="relative">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black" style={{
                          backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex),
                        }}>
                          Y
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white">
                            YOUR BRAND
                          </p>
                          <p className="text-[8px] tracking-widest text-white/70">
                            YOUR TAGLINE
                          </p>
                        </div>
                      </div>

                      <p className="mt-9 text-[9px] font-bold uppercase tracking-[0.2em] text-white/80">
                        SOMETHING BETTER STARTS HERE
                      </p>

                      <h2 className="mt-3 text-3xl font-black leading-[1.05] text-white">
                        Ideas into
                        <br />
                        <span style={{ color: accentColour.hex }}>
                          impact.
                        </span>
                      </h2>

                      <p className="mt-3 max-w-[190px] text-[10px] leading-relaxed text-white/85">
                        Thoughtful solutions designed to help you grow,
                        create and move forward.
                      </p>
                    </div>

                    <div className="relative flex items-center justify-between border-t border-white/30 pt-3">
                      <span className="text-[8px] font-semibold tracking-widest text-white">
                        DISCOVER MORE
                      </span>
                      <span className="text-sm text-white">↗</span>
                    </div>
                  </div>

                  {/* BACK COVER */}
                  <div className="flex min-h-[280px] flex-col justify-between p-4" style={{
                    backgroundColor: supportingColour.hex
                  }}>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                        LET'S TALK
                      </p>

                      <h2 className="mt-3 text-2xl font-bold leading-tight" style={{
                        color: getTextColour(supportingColour.hex)
                      }}>
                        Your next chapter starts here.
                      </h2>

                      <p className="mt-2 text-[10px] leading-relaxed opacity-75" style={{
                        color:
                          getTextColour(supportingColour.hex)
                      }}>
                        We'd love to understand your ideas and
                        explore what's possible together.
                      </p>

                      <div className="mt-5 space-y-3">
                        {[
                          ['✉', 'hello@yourbrand.com'],
                          ['◎', '@yourbrand'],
                          ['↗', 'www.yourbrand.com'],
                        ].map(([icon, value]) => (
                          <div key={value} className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-md text-xs" style={{
                              backgroundColor:
                                primaryColour.hex, color: getTextColour(primaryColour.hex),
                            }}>
                              {icon}
                            </span>
                            <span className="break-all text-[9px] font-medium" style={{
                              color: getTextColour(supportingColour.hex)
                            }}>
                              {value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-end justify-between border-t border-current/20 pt-3">
                      <div>
                        <p className="text-xs font-bold" style={{ color: getTextColour(supportingColour.hex) }}>
                          YOUR BRAND
                        </p>
                        <p className="mt-1 text-[8px] opacity-65" style={{ color: getTextColour(supportingColour.hex) }}>
                          Made with purpose.
                        </p>
                      </div>
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed text-[8px] font-bold"
                        style={{ borderColor: getTextColour(supportingColour.hex), color: getTextColour(supportingColour.hex), }}>
                        QR CODE
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* INSIDE SPREAD */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">
                      Inside Spread
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Main offering · Benefits and action
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-500">
                    SIDE B
                  </span>
                </div>

                <div className="grid grid-cols-2 overflow-hidden rounded-xl shadow-md">

                  {/* INSIDE LEFT */}
                  <div className="flex min-h-[280px] flex-col bg-white">
                    <div className="relative h-28 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800"
                        alt="Bright collaborative workspace" className="h-full w-full object-cover" />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(0deg, ${primaryColour.hex}CC,
              transparent 85%)`,
                      }} />
                      <span className="absolute bottom-3 left-4 text-[9px] font-bold tracking-widest text-white">
                        WHAT WE DO
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                        OUR APPROACH
                      </p>

                      <h2 className="mt-2 text-xl font-bold leading-tight text-slate-800">
                        Designed around your needs.
                      </h2>

                      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                        We combine creative thinking, expertise and
                        attention to detail to deliver solutions
                        that make a difference.
                      </p>

                      <div className="mt-auto space-y-2 pt-4">
                        {[
                          'Thoughtful planning',
                          'Creative execution',
                          'Quality at every step',
                        ].map((item, index) => (
                          <div key={item} className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold" style={{
                              backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex),
                            }}>
                              {index + 1}
                            </span>
                            <span className="text-[9px] font-medium text-slate-600">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* INSIDE RIGHT */}
                  <div className="flex min-h-[280px] flex-col p-4" style={{ backgroundColor: supportingColour.hex }}>
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                      WHY CHOOSE US
                    </p>

                    <h2 className="mt-2 text-xl font-bold leading-tight" style={{ color: getTextColour(supportingColour.hex) }}>
                      More than just a service.
                    </h2>

                    <div className="mt-4 space-y-3">
                      {[
                        {
                          title: 'Made for you',
                          detail: 'Solutions shaped around your goals.',
                          icon: '✦',
                        },
                        {
                          title: 'Built with care',
                          detail: 'Quality and detail in every decision.',
                          icon: '◈',
                        },
                        {
                          title: 'Here for the journey',
                          detail: 'Support from start to finish.',
                          icon: '↗',
                        },
                      ].map((item) => (
                        <div key={item.title} className="flex gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs" style={{
                            backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex),
                          }}>
                            {item.icon}
                          </span>
                          <div>
                            <p className="text-[10px] font-bold" style={{ color: getTextColour(supportingColour.hex) }}>
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[9px] leading-relaxed opacity-70" style={{
                              color:
                                getTextColour(supportingColour.hex)
                            }}>
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto rounded-lg p-3" style={{ backgroundColor: primaryColour.hex }}>
                      <p className="text-[10px] font-bold text-white">
                        LET'S MAKE IT HAPPEN.
                      </p>
                      <p className="mt-1 text-[9px] text-white/75">
                        Start your journey with us today.
                      </p>
                      <span className="mt-2 inline-flex rounded-full px-3 py-1.5 text-[9px] font-bold" style={{
                        backgroundColor:
                          accentColour.hex, color: getTextColour(accentColour.hex),
                      }}>
                        GET STARTED →
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <p className="text-center text-[10px] text-slate-400">
              Four-panel bi-fold concept · Compact landscape spreads ·
              Sample marketing content
            </p>
          </div>
        );

      case 'tri-fold-flyer':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Tri-Fold Flyer
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                A six-panel brochure with a clear story, visual sections
                and a strong call to action
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {/* OUTSIDE SPREAD */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">Outside Spread</h4>
                    <p className="text-[10px] text-slate-400">Fold-in flap · Back cover · Front cover</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-500">
                    SIDE A
                  </span>
                </div>

                <div className="grid grid-cols-3 overflow-hidden rounded-xl shadow-md">

                  {/* FOLD-IN FLAP */}
                  <div className="flex min-h-[290px] flex-col p-3" style={{ backgroundColor: supportingColour.hex }}>
                    <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: primaryColour.hex }}>
                      A CLOSER LOOK
                    </p>

                    <img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=500" alt="Creative workspace"
                      className="mt-3 h-24 w-full rounded-lg object-cover" />

                    <h3 className="mt-3 text-lg font-bold leading-tight" style={{ color: getTextColour(supportingColour.hex) }}>
                      Thoughtfully made for you.
                    </h3>

                    <p className="mt-2 text-[9px] leading-relaxed opacity-75" style={{
                      color: getTextColour(supportingColour.hex)
                    }}>
                      Discover an approach that brings your ideas
                      to life through creativity and purpose.
                    </p>

                    <div className="mt-auto pt-3">
                      <span className="text-[9px] font-bold" style={{ color: primaryColour.hex }}>
                        EXPLORE MORE →
                      </span>
                    </div>
                  </div>

                  {/* BACK COVER */}
                  <div className="flex min-h-[290px] flex-col justify-between p-3" style={{
                    backgroundColor: secondaryColour.hex
                  }}>
                    <div>
                      <p className="text-[8px] font-bold uppercase tracking-widest" style={{
                        color:
                          getTextColour(secondaryColour.hex)
                      }}>
                        GET IN TOUCH
                      </p>

                      <h3 className="mt-3 text-xl font-bold leading-tight" style={{ color: getTextColour(secondaryColour.hex) }}>
                        Let's create something together.
                      </h3>

                      <div className="mt-4 space-y-3">
                        {[
                          ['✉', 'hello@yourbrand.com'],
                          ['◎', '@yourbrand'],
                          ['↗', 'yourbrand.com'],
                        ].map(([icon, detail]) => (
                          <div key={detail} className="flex items-start gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px]" style={{
                              backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex),
                            }}>
                              {icon}
                            </span>
                            <span className="break-all pt-1 text-[8px]" style={{ color: getTextColour(secondaryColour.hex) }}>
                              {detail}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed text-[8px] font-bold"
                        style={{ borderColor: getTextColour(secondaryColour.hex), color: getTextColour(secondaryColour.hex), }}>
                        QR CODE
                      </div>
                      <p className="mt-3 text-[10px] font-bold" style={{ color: getTextColour(secondaryColour.hex) }}>
                        YOUR BRAND
                      </p>
                      <p className="mt-1 text-[8px] opacity-70" style={{ color: getTextColour(secondaryColour.hex) }}>
                        Your tagline goes here.
                      </p>
                    </div>
                  </div>

                  {/* FRONT COVER */}
                  <div className="relative flex min-h-[290px] flex-col justify-between overflow-hidden p-3" style={{
                    backgroundColor: primaryColour.hex
                  }}>
                    <div className="absolute inset-0">
                      <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=700" alt="Modern interior"
                        className="h-full w-full object-cover opacity-45" />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(180deg, ${primaryColour.hex}70,
              ${primaryColour.hex}F5)`,
                      }} />
                    </div>

                    <div className="relative">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black" style={{
                        backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex),
                      }}>
                        Y
                      </div>
                      <p className="mt-2 text-[9px] font-bold text-white">YOUR BRAND</p>

                      <p className="mt-8 text-[8px] font-bold uppercase tracking-widest text-white/80">
                        THE NEXT BIG IDEA
                      </p>
                      <h2 className="mt-2 text-2xl font-black leading-[1.05] text-white">
                        Think.
                        <br />
                        Create.
                        <br />
                        <span style={{ color: accentColour.hex }}>Grow.</span>
                      </h2>
                      <p className="mt-3 text-[9px] leading-relaxed text-white/85">
                        Ideas and experiences designed to make
                        a meaningful difference.
                      </p>
                    </div>

                    <p className="relative border-t border-white/30 pt-2 text-[8px] font-bold tracking-widest text-white">
                      DISCOVER OUR WORLD ↗
                    </p>
                  </div>
                </div>
              </section>

              {/* INSIDE SPREAD */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">Inside Spread</h4>
                    <p className="text-[10px] text-slate-400">Introduction · Services · Benefits</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-500">
                    SIDE B
                  </span>
                </div>

                <div className="grid grid-cols-3 overflow-hidden rounded-xl shadow-md">

                  {/* PANEL 1 — INTRODUCTION */}
                  <div className="flex min-h-[290px] flex-col bg-white p-3">
                    <img src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=500" alt="Creative office"
                      className="h-24 w-full rounded-lg object-cover" />

                    <p className="mt-3 text-[8px] font-bold uppercase tracking-widest" style={{ color: primaryColour.hex }}>
                      WHO WE ARE
                    </p>

                    <h3 className="mt-2 text-lg font-bold leading-tight text-slate-800">
                      Driven by ideas. Defined by purpose.
                    </h3>

                    <p className="mt-2 text-[9px] leading-relaxed text-slate-500">
                      We bring creativity, expertise and thoughtful
                      execution together to help turn possibilities
                      into meaningful outcomes.
                    </p>

                    <div className="mt-auto h-1 w-10 rounded-full pt-0" style={{ backgroundColor: accentColour.hex }} />
                  </div>

                  {/* PANEL 2 — SERVICES */}
                  <div className="flex min-h-[290px] flex-col p-3" style={{ backgroundColor: supportingColour.hex }}>
                    <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: primaryColour.hex }}>
                      WHAT WE OFFER
                    </p>

                    <h3 className="mt-2 text-lg font-bold leading-tight" style={{ color: getTextColour(supportingColour.hex) }}>
                      Solutions that move you forward.
                    </h3>

                    <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=500" alt="Team collaborating"
                      className="mt-3 h-20 w-full rounded-lg object-cover" />

                    <div className="mt-3 space-y-3">
                      {[
                        ['01', 'Creative strategy'],
                        ['02', 'Expert solutions'],
                        ['03', 'Personal support'],
                      ].map(([number, title]) => (
                        <div key={number} className="flex items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[8px] font-bold"
                            style={{ backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex), }}>
                            {number}
                          </span>
                          <span className="text-[9px] font-semibold" style={{ color: getTextColour(supportingColour.hex) }}>
                            {title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PANEL 3 — BENEFITS */}
                  <div className="flex min-h-[290px] flex-col p-3" style={{ backgroundColor: primaryColour.hex }}>
                    <p className="text-[8px] font-bold uppercase tracking-widest text-white/70">
                      THE DIFFERENCE
                    </p>

                    <h3 className="mt-2 text-lg font-bold leading-tight text-white">
                      Why work with us?
                    </h3>

                    <div className="mt-4 space-y-3">
                      {[
                        ['✦', 'Thoughtful', 'Built around your needs.'],
                        ['◈', 'Reliable', 'Quality in every detail.'],
                        ['↗', 'Collaborative', 'Better results together.'],
                      ].map(([icon, title, detail]) => (
                        <div key={title} className="flex gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px]" style={{
                            backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex),
                          }}>
                            {icon}
                          </span>
                          <div>
                            <p className="text-[9px] font-bold text-white">{title}</p>
                            <p className="mt-0.5 text-[8px] leading-relaxed text-white/70">
                              {detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto pt-4">
                      <p className="text-[9px] font-bold text-white">
                        READY TO BEGIN?
                      </p>
                      <span className="mt-2 inline-flex rounded-full px-3 py-2 text-[8px] font-bold" style={{
                        backgroundColor:
                          accentColour.hex, color: getTextColour(accentColour.hex),
                      }}>
                        LET'S TALK →
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <p className="text-center text-[10px] text-slate-400">
              Six-panel tri-fold concept · Compact landscape spreads ·
              Sample marketing content
            </p>
          </div>
        );

      case 'business-card':
        return (
          <div className="mx-auto min-h-full max-w-[1100px] space-y-8 p-4 sm:p-7" style={{ color: text.hex }}>
            {/* HEADER */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: accentColour.hex }}>
                Marketing materials / Brand identity
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Personal business card designs
              </h2>
              <p className="mt-2 max-w-2xl text-sm opacity-60">
                Three distinctive double-sided business card concepts.
                Each front and back is designed as one coordinated identity.
              </p>
            </div>

            {(() => {
              // Sample identity details. Replace with actual user data later.
              const profileImage =
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500';

              const person = {
                name: 'Sophia Bennett',
                designation: 'Founder & Creative Director',
                organisation: 'Aurelle Design Studio',
                mobile: '+91 98765 43210',
                email: 'sophia@aurelle.com',
                website: 'www.aurelle.com',
                social: '@sophiabennett',
                location: 'Nagpur, Maharashtra',
              };

              // Shared visual QR placeholder.
              const QRCode = ({ size = 'normal' }: { size?: 'normal' | 'small' }) => (
                <div className={`shrink-0 rounded-md bg-white p-1.5 shadow-sm ${size === 'small' ? 'h-18 w-12' : 'h-[66px] w-[66px]'
                  }`}>
                  <svg viewBox="0 0 21 21" className="h-full w-full">
                    <rect width="21" height="21" fill="white" />
                    {Array.from({ length: 21 }, (_, i) => (
                      <rect key={i} x={(i % 5) * 4} y={Math.floor(i / 5) * 5} width="2.8" height="3.5" fill={(i * 7 + Math.floor(i / 3))
                        % 4 === 0 ? '#FFFFFF' : '#172033'} />
                    ))}
                    <path fill="#172033" fillRule="evenodd" d="M1 1h6v6H1z M14 1h6v6h-6z M1 14h6v6H1z" />
                    <path fill="white" d="M2.5 2.5h3v3h-3z M15.5 2.5h3v3h-3z M2.5 15.5h3v3h-3z" />
                    <path fill="#172033" d="M3.5 3.5h1v1h-1z M16.5 3.5h1v1h-1z M3.5 16.5h1v1h-1z" />
                  </svg>
                </div>
              );

              // Reusable organisation logo.
              const BrandMark = ({
                variant = 'monogram',
                dark = false,
              }: {
                variant?: 'monogram' | 'symbol' | 'square';
                dark?: boolean;
              }) => (
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center ${variant === 'symbol' ? 'rounded-full'
                  : 'rounded-xl'}`} style={{
                    backgroundColor: dark ? accentColour.hex : primaryColour.hex, color: getTextColour(dark
                      ? accentColour.hex : primaryColour.hex),
                  }}>
                  <span className="text-sm font-black tracking-tight">
                    {variant === 'symbol' ? '✳' : variant === 'square' ? 'A.' : 'A'}
                  </span>
                </div>
              );

              // Reusable profile photograph.
              const Portrait = ({
                className = '',
              }: {
                className?: string;
              }) => (
                <img src={profileImage} alt="Sophia Bennett profile portrait" className={`object-cover ${className}`} />
              );

              // Reusable contact information.
              const ContactLine = ({
                icon,
                value,
                color,
              }: {
                icon: string;
                value: string;
                color: string;
              }) => (
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold" style={{
                    backgroundColor: `${color}20`, color,
                  }}>
                    {icon}
                  </span>
                  <span className="truncate text-[9px] font-medium sm:text-[10px]">
                    {value}
                  </span>
                </div>
              );

              const CardLabel = ({ children }: { children: React.ReactNode }) => (
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-50">
                  {children}
                </p>
              );

              return (
                <div className="space-y-10">

                  {/* ==================================================
    CONCEPT 01 — THE EXECUTIVE
    ================================================== */}
                  <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: accentColour.hex }}>
                          Concept 01
                        </p>
                        <h3 className="mt-1 text-lg font-bold sm:text-xl">
                          The Executive
                        </h3>
                        <p className="mt-1 text-xs opacity-55">
                          Luxury · Corporate · Understated
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-semibold text-slate-600">
                        FRONT + BACK
                      </span>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">

                      {/* EXECUTIVE FRONT */}
                      <div className="space-y-2">
                        <CardLabel>Front · Brand identity</CardLabel>

                        <div
                          className="relative flex aspect-[1.75/1] flex-col justify-between overflow-hidden rounded-xl p-5 shadow-lg sm:p-7"
                          style={{
                            background: `linear-gradient(125deg, ${primaryColour.hex} 0%, ${secondaryColour.hex} 100%)`, color:
                              getTextColour(primaryColour.hex),
                          }}>
                          <div className="absolute -right-20 -top-28 h-64 w-64 rounded-full border-[1px] opacity-25" style={{
                            borderColor: accentColour.hex
                          }} />
                          <div className="absolute -right-12 -top-20 h-48 w-48 rounded-full border opacity-25" style={{
                            borderColor:
                              accentColour.hex
                          }} />

                          <div className="relative flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <BrandMark dark />
                              <div>
                                <p className="text-sm font-black tracking-[0.15em]">
                                  AURELLE
                                </p>
                                <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.2em] opacity-65">
                                  DESIGN STUDIO
                                </p>
                              </div>
                            </div>
                            <span className="text-[9px] font-semibold tracking-widest" style={{ color: accentColour.hex }}>
                              EST. 2020
                            </span>
                          </div>

                          <div className="relative">
                            <p className="text-[8px] font-semibold uppercase tracking-[0.22em] opacity-60">
                              PERSONAL IDENTITY
                            </p>
                            <h4 className="mt-2 text-2xl font-semibold tracking-wide sm:text-3xl">
                              {person.name}
                            </h4>
                            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] sm:text-[10px]" style={{
                              color:
                                accentColour.hex
                            }}>
                              {person.designation}
                            </p>
                          </div>

                          <div className="relative flex items-center justify-between border-t border-white/20 pt-3">
                            <p className="text-[9px] font-medium tracking-wider opacity-70">
                              {person.organisation}
                            </p>
                            <div className="h-1 w-12 rounded-full" style={{ backgroundColor: accentColour.hex }} />
                          </div>
                        </div>
                      </div>

                      {/* EXECUTIVE BACK */}
                      <div className="space-y-2">
                        <CardLabel>Back · Contact details</CardLabel>

                        <div className="relative flex aspect-[1.75/1] overflow-hidden rounded-xl p-5 shadow-lg sm:p-7" style={{
                          backgroundColor: supportingColour.hex, color: getTextColour(supportingColour.hex),
                        }}>
                          <div className="absolute right-0 top-0 h-full w-1.5" style={{ backgroundColor: accentColour.hex }} />

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <p className="text-[8px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                                LET'S CONNECT
                              </p>
                              <h4 className="mt-1 text-lg font-bold">
                                {person.name}
                              </h4>
                              <p className="text-[9px] opacity-60">
                                {person.designation}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <ContactLine icon="✆" value={person.mobile} color={primaryColour.hex} />
                              <ContactLine icon="✉" value={person.email} color={primaryColour.hex} />
                              <ContactLine icon="↗" value={person.website} color={primaryColour.hex} />
                              <ContactLine icon="◎" value={person.social} color={primaryColour.hex} />
                            </div>

                            <p className="text-[8px] font-semibold tracking-widest opacity-50">
                              AURELLE DESIGN STUDIO
                            </p>
                          </div>

                          <div className="ml-3 flex shrink-0 flex-col items-center justify-center gap-2 border-l pl-3 sm:ml-5 sm:pl-5"
                            style={{ borderColor: `${primaryColour.hex}35` }}>
                            <QRCode />
                            <p className="text-center text-[7px] font-bold uppercase tracking-wider opacity-60">
                              Scan to
                              <br />
                              connect
                            </p>
                            <BrandMark variant="symbol" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="border-t border-slate-200" />

                  {/* ==================================================
    CONCEPT 02 — PERSONAL PORTRAIT
    ================================================== */}
                  <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: accentColour.hex }}>
                          Concept 02
                        </p>
                        <h3 className="mt-1 text-lg font-bold sm:text-xl">
                          The Personal Signature
                        </h3>
                        <p className="mt-1 text-xs opacity-55">
                          Portrait-led · Warm · Personal
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-semibold text-slate-600">
                        FRONT + BACK
                      </span>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">

                      {/* PERSONAL FRONT */}
                      <div className="space-y-2">
                        <CardLabel>Front · Personal introduction</CardLabel>

                        <div className="relative flex aspect-[1.75/1] overflow-hidden rounded-xl shadow-lg" style={{
                          backgroundColor:
                            supportingColour.hex
                        }}>
                          <div className="relative w-[36%] shrink-0 overflow-hidden" style={{ backgroundColor: primaryColour.hex }}>
                            <Portrait className="absolute inset-0 h-full w-full" />
                            <div className="absolute inset-0" style={{
                              background: `linear-gradient(0deg, ${primaryColour.hex}B0 0%,
                transparent 50%)`,
                            }} />
                            <div className="absolute bottom-3 left-3">
                              <div className="h-1 w-8 rounded-full" style={{ backgroundColor: accentColour.hex }} />
                            </div>
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-6">
                            <div className="flex items-center gap-2">
                              <BrandMark variant="symbol" />
                              <div className="min-w-0">
                                <p className="truncate text-[10px] font-black tracking-wider">
                                  VERA & CO.
                                </p>
                                <p className="text-[7px] font-medium uppercase tracking-widest opacity-50">
                                  CREATIVE HOUSE
                                </p>
                              </div>
                            </div>

                            <div>
                              <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: primaryColour.hex }}>
                                MEET THE FOUNDER
                              </p>
                              <h4 className="mt-2 text-xl font-black leading-tight sm:text-2xl">
                                Sophia
                                <br />
                                Bennett
                              </h4>
                              <p className="mt-2 text-[9px] font-semibold sm:text-[10px]" style={{ color: primaryColour.hex }}>
                                {person.designation}
                              </p>
                            </div>

                            <p className="text-[8px] leading-relaxed opacity-55">
                              Building meaningful connections through creativity.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* PERSONAL BACK */}
                      <div className="space-y-2">
                        <CardLabel>Back · Personal connections</CardLabel>

                        <div className="relative flex aspect-[1.75/1] overflow-hidden rounded-xl p-4 shadow-lg sm:p-6" style={{
                          backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex),
                        }}>
                          <div className="absolute -bottom-24 -right-12 h-52 w-52 rounded-full border-[25px] opacity-15" style={{
                            borderColor: accentColour.hex
                          }} />

                          <div className="relative flex min-w-0 flex-1 flex-col justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-1 w-8 rounded-full" style={{ backgroundColor: accentColour.hex }} />
                              <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/70">
                                A LITTLE MORE ABOUT ME
                              </p>
                            </div>

                            <div>
                              <h4 className="text-lg font-bold text-white">
                                Let's connect.
                              </h4>
                              <p className="mt-1 text-[9px] text-white/65">
                                {person.organisation}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                              {[
                                ['MOBILE', person.mobile],
                                ['EMAIL', person.email],
                                ['WEBSITE', person.website],
                                ['LOCATION', person.location],
                              ].map(([label, value]) => (
                                <div key={label} className="min-w-0">
                                  <p className="text-[7px] font-bold tracking-widest" style={{ color: accentColour.hex }}>
                                    {label}
                                  </p>
                                  <p className="mt-1 truncate text-[9px] font-medium text-white/90">
                                    {value}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div
                            className="relative ml-3 flex shrink-0 flex-col items-center justify-center gap-2 border-l border-white/20 pl-3 sm:ml-5 sm:pl-5">
                            <QRCode />
                            <p className="text-center text-[7px] font-bold uppercase tracking-widest text-white/70">
                              View my
                              <br />
                              portfolio
                            </p>
                            <div className="relative h-12 w-12 overflow-hidden rounded-full border-2" style={{
                              borderColor:
                                accentColour.hex
                            }}>
                              <Portrait className="h-full w-full" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="border-t border-slate-200" />

                  {/* ==================================================
    CONCEPT 03 — CREATIVE EDITORIAL
    ================================================== */}
                  <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: accentColour.hex }}>
                          Concept 03
                        </p>
                        <h3 className="mt-1 text-lg font-bold sm:text-xl">
                          The Creative Signature
                        </h3>
                        <p className="mt-1 text-xs opacity-55">
                          Editorial · Artistic · Distinctive
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-semibold text-slate-600">
                        FRONT + BACK
                      </span>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">

                      {/* CREATIVE FRONT */}
                      <div className="space-y-2">
                        <CardLabel>Front · Graphic identity</CardLabel>

                        <div className="relative flex aspect-[1.75/1] overflow-hidden rounded-xl shadow-lg" style={{
                          backgroundColor:
                            supportingColour.hex
                        }}>
                          <div className="absolute right-[-35px] top-[-55px] h-52 w-52 rotate-12 rounded-[35%]" style={{
                            backgroundColor: primaryColour.hex
                          }} />
                          <div className="absolute bottom-[-50px] left-[-30px] h-36 w-36 rounded-full" style={{
                            backgroundColor:
                              accentColour.hex
                          }} />

                          <div className="relative flex w-full flex-col justify-between p-5 sm:p-7">
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg text-base font-black" style={{
                                  backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex),
                                }}>
                                  A.
                                </div>
                                <p className="mt-2 text-[10px] font-black tracking-widest">
                                  AURELLE / STUDIO
                                </p>
                              </div>

                              <p className="text-[8px] font-bold tracking-widest opacity-50">
                                CREATIVE IDENTITY
                              </p>
                            </div>

                            <div>
                              <h4 className="text-4xl font-black leading-[0.9] tracking-tighter sm:text-5xl">
                                MAKE
                                <br />
                                YOUR
                                <br />
                                MARK.
                              </h4>
                              <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.16em] opacity-70">
                                {person.name} · CREATIVE DIRECTOR
                              </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-current/20 pt-2">
                              <p className="text-[8px] font-medium tracking-widest">
                                {person.organisation.toUpperCase()}
                              </p>
                              <span className="text-sm">↗</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CREATIVE BACK */}
                      <div className="space-y-2">
                        <CardLabel>Back · Contact and portfolio</CardLabel>

                        <div className="relative flex aspect-[1.75/1] overflow-hidden rounded-xl shadow-lg" style={{
                          background:
                            `linear-gradient(135deg, ${primaryColour.hex}, ${secondaryColour.hex})`, color:
                            getTextColour(primaryColour.hex),
                        }}>
                          <div className="absolute -right-12 -bottom-20 h-48 w-48 rounded-full border-[25px] opacity-15" style={{
                            borderColor: accentColour.hex
                          }} />

                          <div className="relative flex w-full items-stretch gap-3 p-4 sm:gap-5 sm:p-6">
                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                              <div>
                                <p className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-60">
                                  THE PERSON BEHIND THE BRAND
                                </p>
                                <h4 className="mt-2 text-lg font-black sm:text-xl">
                                  {person.name}
                                </h4>
                                <p className="mt-1 text-[9px] font-semibold" style={{ color: accentColour.hex }}>
                                  {person.designation}
                                </p>
                              </div>

                              <div className="space-y-2">
                                <ContactLine icon="✆" value={person.mobile} color={accentColour.hex} />
                                <ContactLine icon="✉" value={person.email} color={accentColour.hex} />
                                <ContactLine icon="↗" value={person.website} color={accentColour.hex} />
                                <ContactLine icon="◎" value={person.social} color={accentColour.hex} />
                              </div>

                              <p className="text-[8px] font-bold tracking-widest opacity-60">
                                AURELLE DESIGN STUDIO
                              </p>
                            </div>

                            <div
                              className="flex shrink-0 flex-col items-center justify-center gap-3 border-l border-white/20 pl-3 sm:pl-5">
                              <div className="h-16 w-16 overflow-hidden rounded-lg border-2" style={{
                                borderColor: accentColour.hex
                              }}>
                                <Portrait className="h-full w-full" />
                              </div>
                              <QRCode size="small" />
                              <p className="text-center text-[7px] font-bold uppercase tracking-wider opacity-70">
                                Scan & explore
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* COLOUR APPLICATION */}
                  <div className="rounded-xl border p-4 sm:p-5" style={{
                    borderColor: `${accentColour.hex}45`, backgroundColor:
                      `${accentColour.hex}0D`,
                  }}>
                    <h4 className="text-sm font-bold">Palette application</h4>
                    <p className="mt-1 text-xs opacity-60">
                      Each concept interprets the same brand palette through
                      a different visual language.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-4">
                      {[
                        { name: 'Primary', hex: primaryColour.hex },
                        { name: 'Secondary', hex: secondaryColour.hex },
                        { name: 'Accent', hex: accentColour.hex },
                        { name: 'Supporting', hex: supportingColour.hex },
                      ].map((colour) => (
                        <div key={colour.name} className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg border border-black/10 shadow-sm" style={{
                            backgroundColor: colour.hex
                          }} />
                          <div>
                            <p className="text-[10px] font-bold">{colour.name}</p>
                            <p className="text-[9px] opacity-50">{colour.hex}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-center text-[9px] font-semibold tracking-[0.18em] opacity-40">
                    PERSONAL BRAND IDENTITY · DOUBLE-SIDED · 3.5 × 2 IN
                  </p>
                </div>
              );
            })()}
          </div>
        );


      case 'presentation': {
        const presentationSlides = [
          {
            number: '01',
            title: 'Brand Overview',
            subtitle: 'Building ideas into experiences',
            type: 'cover',
          },
          {
            number: '02',
            title: 'Today’s Agenda',
            subtitle: 'What we will explore',
            type: 'agenda',
          },
          {
            number: '03',
            title: 'Who We Are',
            subtitle: 'A little about our story',
            type: 'about',
          },
          {
            number: '04',
            title: 'What Makes Us Different',
            subtitle: 'The ideas behind our work',
            type: 'highlights',
          },
          {
            number: '05',
            title: 'Our Approach',
            subtitle: 'From insight to impact',
            type: 'comparison',
          },
          {
            number: '06',
            title: 'The Big Picture',
            subtitle: 'Where we want to go',
            type: 'divider',
          },
          {
            number: '07',
            title: 'What Comes Next',
            subtitle: 'Turning plans into action',
            type: 'actions',
          },
          {
            number: '08',
            title: 'Thank You',
            subtitle: 'Let’s create something meaningful',
            type: 'closing',
          },
        ];

        const photoOne =
          'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800';
        const photoTwo =
          'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800';
        const photoThree =
          'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800';

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Presentation Preview
                </p>
                <p className="text-xs text-slate-500">
                  8-slide deck · 16:9 format
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                SLIDE OVERVIEW
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {presentationSlides.map((slide) => (
                <div key={slide.number} className="min-w-0 space-y-1.5">
                  <div className="relative aspect-video overflow-hidden rounded-lg border border-slate-200 shadow-sm" style={{
                    backgroundColor: supportingColour.hex
                  }}>
                    {slide.type === 'cover' && (
                      <div className="relative flex h-full overflow-hidden">
                        <div className="absolute right-0 top-0 h-full w-[42%]" style={{ backgroundColor: secondaryColour.hex }} />
                        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full" style={{
                          backgroundColor: accentColour.hex
                        }} />
                        <div className="absolute bottom-[-25px] right-8 h-24 w-24 rotate-45" style={{
                          backgroundColor:
                            primaryColour.hex
                        }} />
                        <div className="relative z-10 flex w-[70%] flex-col justify-center p-3 sm:p-4">
                          <span className="mb-2 text-[7px] font-bold uppercase tracking-[0.2em]" style={{ color: primaryColour.hex }}>
                            BRAND PRESENTATION
                          </span>
                          <h3 className="text-sm font-extrabold leading-tight sm:text-lg" style={{ color: text.hex }}>
                            Brand
                            <br />
                            Overview
                          </h3>
                          <p className="mt-2 max-w-[120px] text-[7px] leading-relaxed sm:text-[9px]" style={{ color: text.hex }}>
                            Building ideas into experiences.
                          </p>
                          <div className="mt-3 h-1 w-8 rounded-full" style={{ backgroundColor: accentColour.hex }} />
                        </div>
                      </div>
                    )}

                    {slide.type === 'agenda' && (
                      <div className="flex h-full flex-col p-3 sm:p-4">
                        <h3 className="text-xs font-bold sm:text-sm" style={{ color: text.hex }}>
                          Today’s Agenda
                        </h3>
                        <div className="mt-2 grid flex-1 grid-cols-2 gap-1.5">
                          {['Our Story', 'Our Vision', 'Our Approach', 'Next Steps'].map(
                            (item, index) => (
                              <div key={item} className="flex items-center gap-1.5 rounded-md p-2" style={{
                                backgroundColor: index % 2 === 0
                                  ? primaryColour.hex : accentColour.hex,
                              }}>
                                <span className="text-[8px] font-bold text-white">
                                  0{index + 1}
                                </span>
                                <span className="text-[7px] font-semibold text-white sm:text-[9px]">
                                  {item}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                        <p className="mt-1 text-[7px]" style={{ color: text.hex }}>
                          A quick look at what matters.
                        </p>
                      </div>
                    )}

                    {slide.type === 'about' && (
                      <div className="flex h-full">
                        <div className="flex w-[52%] flex-col justify-center p-3 sm:p-4">
                          <p className="text-[7px] font-bold uppercase tracking-wider" style={{ color: accentColour.hex }}>
                            OUR STORY
                          </p>
                          <h3 className="mt-1 text-xs font-extrabold sm:text-sm" style={{ color: text.hex }}>
                            Who We Are
                          </h3>
                          <p className="mt-2 text-[7px] leading-relaxed sm:text-[9px]" style={{ color: text.hex }}>
                            We bring thoughtful ideas, people and purpose together.
                          </p>
                        </div>
                        <div className="relative w-[48%] overflow-hidden">
                          <img src={photoOne} alt="Modern collaborative workspace" className="h-full w-full object-cover" />
                          <div className="absolute bottom-2 right-2 h-7 w-7 rounded-full border-4" style={{
                            backgroundColor:
                              accentColour.hex, borderColor: supportingColour.hex,
                          }} />
                        </div>
                      </div>
                    )}

                    {slide.type === 'highlights' && (
                      <div className="flex h-full flex-col p-3 sm:p-4">
                        <h3 className="text-xs font-bold sm:text-sm" style={{ color: text.hex }}>
                          What Makes Us Different
                        </h3>
                        <p className="mt-1 text-[7px] sm:text-[9px]" style={{ color: text.hex }}>
                          Four ideas that shape our work
                        </p>
                        <div className="mt-2 grid flex-1 grid-cols-2 gap-2">
                          {[
                            ['01', 'Purpose'],
                            ['02', 'Creativity'],
                            ['03', 'People'],
                            ['04', 'Progress'],
                          ].map(([number, label], index) => (
                            <div key={number} className="flex flex-col justify-between rounded-md p-2" style={{
                              backgroundColor: index %
                                2 === 0 ? primaryColour.hex : secondaryColour.hex,
                            }}>
                              <span className="text-[8px] font-bold text-white/70">
                                {number}
                              </span>
                              <span className="text-[9px] font-bold text-white sm:text-xs">
                                {label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {slide.type === 'comparison' && (
                      <div className="flex h-full flex-col p-3 sm:p-4">
                        <h3 className="text-xs font-bold sm:text-sm" style={{ color: text.hex }}>
                          Our Approach
                        </h3>
                        <div className="mt-2 flex flex-1 gap-2">
                          <div className="flex w-1/2 flex-col justify-center rounded-md p-2" style={{
                            backgroundColor:
                              primaryColour.hex
                          }}>
                            <span className="text-[7px] font-bold text-white/70">
                              FIRST
                            </span>
                            <span className="mt-1 text-[10px] font-bold text-white sm:text-xs">
                              Understand
                            </span>
                            <p className="mt-1 text-[7px] text-white/80">
                              Listen, learn and explore.
                            </p>
                          </div>
                          <div className="flex w-1/2 flex-col justify-center rounded-md p-2" style={{
                            backgroundColor:
                              accentColour.hex
                          }}>
                            <span className="text-[7px] font-bold text-white/70">
                              THEN
                            </span>
                            <span className="mt-1 text-[10px] font-bold text-white sm:text-xs">
                              Create
                            </span>
                            <p className="mt-1 text-[7px] text-white/80">
                              Design, build and improve.
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1 flex-1 rounded-full" style={{ backgroundColor: primaryColour.hex }} />
                          <div className="h-1 flex-1 rounded-full" style={{ backgroundColor: accentColour.hex }} />
                          <div className="h-1 flex-1 rounded-full" style={{ backgroundColor: secondaryColour.hex }} />
                        </div>
                      </div>
                    )}

                    {slide.type === 'divider' && (
                      <div className="relative flex h-full overflow-hidden">
                        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full" style={{
                          backgroundColor: accentColour.hex
                        }} />
                        <div className="absolute bottom-[-35px] right-16 h-28 w-28 rotate-45" style={{
                          backgroundColor:
                            secondaryColour.hex
                        }} />
                        <div className="relative z-10 flex flex-col justify-center p-4 sm:p-5">
                          <span className="text-[7px] font-bold tracking-[0.2em] text-white/70">
                            THE BIG PICTURE
                          </span>
                          <h3 className="mt-2 max-w-[150px] text-base font-extrabold leading-tight text-white sm:text-xl">
                            Where We Want To Go
                          </h3>
                          <p className="mt-2 text-[8px] text-white/80">
                            A vision for what comes next.
                          </p>
                        </div>
                      </div>
                    )}

                    {slide.type === 'actions' && (
                      <div className="flex h-full">
                        <div className="flex w-[55%] flex-col justify-center p-3 sm:p-4">
                          <p className="text-[7px] font-bold uppercase tracking-wider" style={{ color: accentColour.hex }}>
                            NEXT STEPS
                          </p>
                          <h3 className="mt-1 text-xs font-extrabold sm:text-sm" style={{ color: text.hex }}>
                            What Comes Next
                          </h3>
                          <div className="mt-2 space-y-1.5">
                            {['Set priorities', 'Build the plan', 'Take action'].map(
                              (item, index) => (
                                <div key={item} className="flex items-center gap-1.5">
                                  <span className="flex h-3 w-3 items-center justify-center rounded-full text-[7px] font-bold text-white"
                                    style={{ backgroundColor: primaryColour.hex }}>
                                    {index + 1}
                                  </span>
                                  <span className="text-[7px] font-medium sm:text-[9px]" style={{ color: text.hex }}>
                                    {item}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                        <div className="relative w-[45%] overflow-hidden">
                          <img src={photoTwo} alt="Creative workspace" className="h-full w-full object-cover" />
                          <div className="absolute inset-0 opacity-20" style={{ backgroundColor: primaryColour.hex }} />
                        </div>
                      </div>
                    )}

                    {slide.type === 'closing' && (
                      <div className="relative flex h-full items-center justify-center overflow-hidden">
                        <img src={photoThree} alt="Bright modern studio" className="absolute inset-0 h-full w-full object-cover" />
                        <div className="absolute inset-0" style={{ backgroundColor: primaryColour.hex, opacity: 0.82, }} />
                        <div className="relative z-10 px-3 text-center">
                          <div className="mx-auto mb-2 h-1 w-8 rounded-full" style={{ backgroundColor: accentColour.hex }} />
                          <h3 className="text-base font-extrabold text-white sm:text-xl">
                            Thank You.
                          </h3>
                          <p className="mt-1 text-[7px] text-white/85 sm:text-[9px]">
                            Let’s create something meaningful.
                          </p>
                          <p className="mt-3 text-[7px] font-semibold tracking-wider text-white/70">
                            YOUR BRAND · YOUR STORY
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between px-0.5">
                    <span className="truncate text-[10px] font-medium text-slate-600">
                      {slide.title}
                    </span>
                    <span className="shrink-0 text-[9px] text-slate-400">
                      {slide.number}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }


      case 'brochure': {
        const brochureOptions = [
          {
            id: '01',
            name: 'The Editorial',
            style: 'Minimal · Elegant · Refined',
            headline: 'Designed Around You.',
            intro: 'Thoughtful ideas. Meaningful experiences.',
            image:
              'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
            sections: [
              ['01', 'Our Story', 'A little about who we are and what inspires us.'],
              ['02', 'Our Services', 'Creative solutions built around your needs.'],
              ['03', 'Our Promise', 'Quality, care and attention to every detail.'],
            ],
            footer: 'LET’S CREATE SOMETHING MEANINGFUL',
            layout: 'editorial',
          },
          {
            id: '02',
            name: 'The Bold',
            style: 'Modern · Expressive · Confident',
            headline: 'Make Your Mark.',
            intro: 'Big ideas deserve bold execution.',
            image:
              'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800',
            sections: [
              ['01', 'Think Bigger', 'Fresh perspectives that move ideas forward.'],
              ['02', 'What We Do', 'Strategy, creativity and purposeful delivery.'],
              ['03', 'Why Us', 'A team that turns ambition into action.'],
            ],
            footer: 'IDEAS INTO IMPACT',
            layout: 'bold',
          },
          {
            id: '03',
            name: 'The Creative',
            style: 'Warm · Artistic · Approachable',
            headline: 'A Different Perspective.',
            intro: 'Discover a more thoughtful way to create.',
            image:
              'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
            sections: [
              ['01', 'Our Philosophy', 'We believe good work starts with curiosity.'],
              ['02', 'Explore More', 'Discover our ideas, services and approach.'],
              ['03', 'Let’s Connect', 'Your next great idea starts with a conversation.'],
            ],
            footer: 'GOOD THINGS START WITH AN IDEA',
            layout: 'creative',
          },
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Brochure Design Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 visual directions · Compare on one page
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {brochureOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Option {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400">
                      A4
                    </span>
                  </div>

                  {/* Brochure cover */}
                  <div
                    className="relative mx-3 mt-3 flex aspect-[4/3] overflow-hidden rounded-lg"
                    style={{ backgroundColor: supportingColour.hex }}
                  >
                    {option.layout === 'editorial' && (
                      <>
                        <div className="flex w-[58%] flex-col justify-between p-3 sm:p-4">
                          <span
                            className="text-[7px] font-bold tracking-[0.2em]"
                            style={{ color: primaryColour.hex }}
                          >
                            YOUR BRAND
                          </span>
                          <div>
                            <h3
                              className="text-xl font-extrabold leading-[1.05] sm:text-2xl"
                              style={{ color: text.hex }}
                            >
                              Designed
                              <br />
                              Around You.
                            </h3>
                            <p
                              className="mt-2 text-[8px] leading-relaxed"
                              style={{ color: text.hex }}
                            >
                              {option.intro}
                            </p>
                            <div
                              className="mt-3 h-1 w-8 rounded-full"
                              style={{ backgroundColor: accentColour.hex }}
                            />
                          </div>
                          <span
                            className="text-[7px] font-semibold tracking-wider"
                            style={{ color: text.hex }}
                          >
                            DISCOVER MORE →
                          </span>
                        </div>
                        <div className="relative w-[42%] overflow-hidden">
                          <img
                            src={option.image}
                            alt="Editorial brochure workspace photograph"
                            className="h-full w-full object-cover"
                          />
                          <div
                            className="absolute bottom-3 right-3 h-10 w-10 rounded-full border-4"
                            style={{
                              backgroundColor: accentColour.hex,
                              borderColor: supportingColour.hex,
                            }}
                          />
                        </div>
                      </>
                    )}

                    {option.layout === 'bold' && (
                      <>
                        <div
                          className="absolute right-[-25px] top-[-35px] h-36 w-36 rounded-full"
                          style={{ backgroundColor: accentColour.hex }}
                        />
                        <div
                          className="absolute bottom-[-35px] right-12 h-28 w-28 rotate-45"
                          style={{ backgroundColor: secondaryColour.hex }}
                        />
                        <div className="relative z-10 flex w-[62%] flex-col justify-between p-3 sm:p-4">
                          <span className="text-[7px] font-bold tracking-[0.2em] text-white/75">
                            YOUR BRAND · YOUR STORY
                          </span>
                          <div>
                            <h3 className="text-2xl font-black uppercase leading-[0.95] text-white sm:text-3xl">
                              Make
                              <br />
                              Your
                              <br />
                              Mark.
                            </h3>
                            <p className="mt-2 max-w-[130px] text-[8px] leading-relaxed text-white/85">
                              {option.intro}
                            </p>
                          </div>
                          <span className="text-[7px] font-bold tracking-wider text-white">
                            EXPLORE OUR WORLD →
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-3 h-[42%] w-[34%] rotate-3 overflow-hidden rounded-md border-2 border-white/70 shadow-lg">
                          <img
                            src={option.image}
                            alt="Creative studio photograph"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </>
                    )}

                    {option.layout === 'creative' && (
                      <>
                        <div
                          className="absolute -left-8 -top-10 h-28 w-28 rounded-full"
                          style={{ backgroundColor: accentColour.hex }}
                        />
                        <div className="absolute right-0 top-0 h-full w-[38%]">
                          <img
                            src={option.image}
                            alt="Creative workspace photograph"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="relative z-10 flex w-[68%] flex-col justify-between p-3 sm:p-4">
                          <span
                            className="text-[7px] font-bold tracking-[0.2em]"
                            style={{ color: primaryColour.hex }}
                          >
                            A CREATIVE STUDIO
                          </span>
                          <div>
                            <h3
                              className="text-xl font-extrabold leading-[1.05] sm:text-2xl"
                              style={{ color: text.hex }}
                            >
                              A Different
                              <br />
                              Perspective.
                            </h3>
                            <p
                              className="mt-2 max-w-[130px] text-[8px] leading-relaxed"
                              style={{ color: text.hex }}
                            >
                              {option.intro}
                            </p>
                          </div>
                          <div
                            className="w-fit rounded-full px-3 py-1.5 text-[7px] font-bold text-white"
                            style={{ backgroundColor: primaryColour.hex }}
                          >
                            EXPLORE MORE
                          </div>
                        </div>
                        <div
                          className="absolute bottom-3 left-[57%] h-8 w-8 rounded-full"
                          style={{ backgroundColor: secondaryColour.hex }}
                        />
                      </>
                    )}
                  </div>

                  {/* Inside brochure content */}
                  <div
                    className="mx-3 mt-2 overflow-hidden rounded-lg"
                    style={{ backgroundColor: supportingColour.hex }}
                  >
                    <div className="grid grid-cols-2">
                      <div className="p-3">
                        <span
                          className="text-[7px] font-bold uppercase tracking-wider"
                          style={{ color: primaryColour.hex }}
                        >
                          INSIDE THE BROCHURE
                        </span>
                        <h4
                          className="mt-1 text-xs font-extrabold"
                          style={{ color: text.hex }}
                        >
                          Explore What We Do
                        </h4>

                        <div className="mt-3 space-y-3">
                          {option.sections.map(([number, heading, description]) => (
                            <div key={number} className="flex gap-2">
                              <span
                                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[7px] font-bold text-white"
                                style={{ backgroundColor: primaryColour.hex }}
                              >
                                {number}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className="text-[8px] font-bold"
                                  style={{ color: text.hex }}
                                >
                                  {heading}
                                </p>
                                <p
                                  className="mt-0.5 text-[7px] leading-relaxed"
                                  style={{ color: text.hex }}
                                >
                                  {description}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div
                        className="relative flex min-h-full flex-col justify-between overflow-hidden p-3"
                        style={{ backgroundColor: secondaryColour.hex }}
                      >
                        <div
                          className="absolute -right-6 -top-6 h-20 w-20 rounded-full"
                          style={{ backgroundColor: accentColour.hex }}
                        />
                        <div className="relative z-10">
                          <span className="text-[7px] font-bold tracking-wider text-white/75">
                            LET’S CONNECT
                          </span>
                          <h4 className="mt-2 text-sm font-extrabold leading-tight text-white">
                            Your Next
                            <br />
                            Chapter Starts
                            <br />
                            Here.
                          </h4>
                          <p className="mt-2 text-[7px] leading-relaxed text-white/80">
                            Let's turn your next idea into something remarkable.
                          </p>
                        </div>
                        <div className="relative z-10 mt-4">
                          <div className="mb-2 h-px bg-white/30" />
                          <p className="text-[7px] text-white">hello@yourbrand.com</p>
                          <p className="mt-1 text-[7px] text-white">www.yourbrand.com</p>
                          <p className="mt-1 text-[7px] text-white">+91 98765 43210</p>
                          <p className="mt-3 text-[7px] font-bold tracking-wider text-white/75">
                            {option.footer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Colour palette strip */}
                  <div className="flex items-center justify-between gap-2 px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      {[primaryColour, secondaryColour, accentColour, supportingColour].map(
                        (shade, index) => (
                          <div
                            key={`${option.id}-${index}`}
                            className="h-5 w-5 rounded-full border border-black/5"
                            style={{ backgroundColor: shade.hex }}
                            title={shade.hex}
                          />
                        )
                      )}
                    </div>
                    <span className="text-[8px] font-medium text-slate-400">
                      Brand colour system
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">
          Marketing Design Preview
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Preview how your brand colours work across marketing materials.
        </p>
      </div>

      {renderMarketingPreview()}

      <p className="text-center text-[10px] text-slate-400">
        Sample marketing design · Brand colour preview
      </p>
    </div>
  );
}