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
  text: {
    hex: string;
  };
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

export default function MobileStudio({
  designType,
  primaryColour,
  secondaryColour,
  accentColour,
  supportingColour,
  text,
}: Props) {

  function renderMobilePreview() {
    switch (designType) {

      case 'home-tab': {
        const homeOptions = [
          {
            id: '01',
            name: 'Modern Dashboard',
            style: 'Clean · Balanced · Minimal',
            layout: 'dashboard',
            image:
              'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700',
          },
          {
            id: '02',
            name: 'Visual Discovery',
            style: 'Creative · Image-led · Expressive',
            layout: 'discovery',
            image:
              'https://images.unsplash.com/photo-1497366216548-37526070297c?w=700',
          },
          {
            id: '03',
            name: 'Productivity Home',
            style: 'Structured · Useful · Focused',
            layout: 'productivity',
            image:
              'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=700',
          },
        ];

        const navItems = [
          ['⌂', 'Home'],
          ['⌕', 'Explore'],
          ['♡', 'Saved'],
          ['◉', 'Profile'],
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Mobile Home Screen Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 layout directions · Compare side by side
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {homeOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  {/* Option heading */}
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                      MOBILE
                    </span>
                  </div>

                  {/* Mobile screen */}
                  <div
                    className="mx-auto flex h-[620px] w-full max-w-[330px] flex-col overflow-hidden rounded-[20px] border border-slate-200 shadow-sm"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: text.hex,
                    }}
                  >
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 pb-1 pt-2">
                      <span className="text-[8px] font-bold">9:41</span>
                      <span className="text-[8px] font-semibold tracking-wider">
                        ●●●  ▰
                      </span>
                    </div>

                    {/* Modern Dashboard */}
                    {option.layout === 'dashboard' && (
                      <>
                        <div className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[9px] opacity-55">Good morning,</p>
                            <h3 className="text-base font-extrabold">
                              Hello, Jordan 👋
                            </h3>
                          </div>
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            JD
                          </div>
                        </div>

                        <div className="px-4">
                          <div className="rounded-lg border border-slate-200/70 bg-white/70 px-3 py-2">
                            <span className="text-[9px] opacity-45">
                              ⌕　Search anything...
                            </span>
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div
                            className="relative overflow-hidden rounded-xl p-3.5"
                            style={{
                              background: `linear-gradient(120deg, ${primaryColour.hex}, ${secondaryColour.hex})`,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            <div className="relative z-10 max-w-[72%]">
                              <p className="text-[7px] font-bold uppercase tracking-widest opacity-75">
                                FEATURED
                              </p>
                              <h4 className="mt-1.5 text-sm font-extrabold leading-tight">
                                Discover something new.
                              </h4>
                              <p className="mt-1 text-[8px] opacity-80">
                                Ideas picked just for you.
                              </p>
                              <span className="mt-2 inline-block rounded-md bg-white px-2.5 py-1 text-[8px] font-bold"
                                style={{ color: primaryColour.hex }}
                              >
                                Explore →
                              </span>
                            </div>
                            <div className="absolute -right-5 -top-6 h-24 w-24 rounded-full border-[15px] border-white/15" />
                            <div className="absolute bottom-[-18px] right-10 h-16 w-16 rounded-full bg-white/10" />
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Quick access</h4>
                            <span className="text-[8px] font-semibold" style={{ color: accentColour.hex }}>
                              See all →
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              ['✦', 'Explore', primaryColour.hex],
                              ['♡', 'Saved', accentColour.hex],
                              ['▦', 'Projects', secondaryColour.hex],
                              ['◷', 'Recent', supportingColour.hex],
                            ].map(([icon, label, color]) => (
                              <div key={label} className="text-center">
                                <div
                                  className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-sm"
                                  style={{
                                    backgroundColor: color,
                                    color: getTextColour(color),
                                  }}
                                >
                                  {icon}
                                </div>
                                <p className="mt-1 text-[8px] font-medium">{label}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="px-4 pb-3 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Recently viewed</h4>
                            <span className="text-[8px] opacity-50">View all →</span>
                          </div>
                          <div className="flex items-center gap-2 rounded-lg bg-white/70 p-2">
                            <img
                              src={option.image}
                              alt="Creative workspace"
                              className="h-10 w-10 rounded-md object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[9px] font-bold">
                                Your creative workspace
                              </p>
                              <p className="text-[8px] opacity-50">
                                Viewed 2 hours ago
                              </p>
                            </div>
                            <span className="text-sm opacity-40">›</span>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Visual Discovery */}
                    {option.layout === 'discovery' && (
                      <>
                        <div className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[9px] opacity-55">YOUR DAILY INSPIRATION</p>
                            <h3 className="text-base font-extrabold">
                              Explore the world.
                            </h3>
                          </div>
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold"
                            style={{
                              backgroundColor: accentColour.hex,
                              color: getTextColour(accentColour.hex),
                            }}
                          >
                            JD
                          </div>
                        </div>

                        <div className="px-4">
                          <div className="flex items-center gap-2 rounded-lg bg-white/75 px-3 py-2">
                            <span className="text-sm opacity-45">⌕</span>
                            <span className="text-[9px] opacity-45">
                              Search ideas and collections
                            </span>
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="relative h-[155px] overflow-hidden rounded-xl">
                            <img
                              src={option.image}
                              alt="Inspiring creative workspace"
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                            <div className="absolute bottom-0 left-0 p-3.5 text-white">
                              <span className="rounded-full bg-white/20 px-2 py-1 text-[7px] font-bold uppercase tracking-wider">
                                EDITOR'S PICK
                              </span>
                              <h4 className="mt-2 text-base font-extrabold">
                                Find your next inspiration.
                              </h4>
                              <p className="mt-1 text-[8px] text-white/80">
                                Stories, spaces and fresh perspectives.
                              </p>
                            </div>
                            <div
                              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-sm text-white"
                              style={{ backgroundColor: accentColour.hex }}
                            >
                              ♡
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Browse categories</h4>
                            <span className="text-[8px] opacity-50">All →</span>
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              ['✦', 'Design', primaryColour.hex],
                              ['▧', 'Spaces', secondaryColour.hex],
                              ['♡', 'Lifestyle', accentColour.hex],
                              ['◈', 'Ideas', supportingColour.hex],
                            ].map(([icon, label, color]) => (
                              <div key={label} className="text-center">
                                <div
                                  className="flex h-9 items-center justify-center rounded-lg text-sm"
                                  style={{
                                    backgroundColor: color,
                                    color: getTextColour(color),
                                  }}
                                >
                                  {icon}
                                </div>
                                <p className="mt-1 text-[8px] font-medium">{label}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="px-4 pb-3 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">
                            Trending collections
                          </h4>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="relative h-[65px] overflow-hidden rounded-lg">
                              <img
                                src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400"
                                alt="Modern office"
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/35" />
                              <p className="absolute bottom-2 left-2 text-[9px] font-bold text-white">
                                Creative spaces
                              </p>
                            </div>
                            <div className="relative h-[65px] overflow-hidden rounded-lg">
                              <img
                                src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=400"
                                alt="Design studio"
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/35" />
                              <p className="absolute bottom-2 left-2 text-[9px] font-bold text-white">
                                Fresh ideas
                              </p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Productivity Home */}
                    {option.layout === 'productivity' && (
                      <>
                        <div className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[9px] opacity-55">MONDAY, 09:41 AM</p>
                            <h3 className="text-base font-extrabold">
                              Your day, Jordan.
                            </h3>
                          </div>
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            JD
                          </div>
                        </div>

                        <div className="px-4">
                          <div
                            className="rounded-xl p-3"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-bold uppercase tracking-wider opacity-75">
                                DAILY OVERVIEW
                              </span>
                              <span className="text-[8px] opacity-75">Today ↗</span>
                            </div>
                            <div className="mt-2 flex items-end justify-between">
                              <div>
                                <h4 className="text-2xl font-extrabold">04 / 06</h4>
                                <p className="text-[8px] opacity-75">
                                  Tasks completed
                                </p>
                              </div>
                              <div className="h-10 w-10 rounded-full border-[5px] border-white/30 border-t-white" />
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">Your workspace</h4>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              ['▤', 'My Tasks', '04 pending', primaryColour.hex],
                              ['▦', 'Projects', '02 active', secondaryColour.hex],
                              ['◷', 'Schedule', '3 events', accentColour.hex],
                              ['♡', 'Saved', '12 items', supportingColour.hex],
                            ].map(([icon, label, detail, color]) => (
                              <div
                                key={label}
                                className="flex items-center gap-2 rounded-lg bg-white/75 p-2"
                              >
                                <div
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm"
                                  style={{
                                    backgroundColor: color,
                                    color: getTextColour(color),
                                  }}
                                >
                                  {icon}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[9px] font-bold">{label}</p>
                                  <p className="text-[7px] opacity-50">{detail}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Today's focus</h4>
                            <span className="text-[8px] font-semibold" style={{ color: accentColour.hex }}>
                              See tasks →
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {(
                              [
                                ['✓', 'Review project brief', true],
                                ['✓', 'Update design notes', true],
                                ['○', 'Prepare presentation', false],
                              ] as const
                            ).map(([icon, label, done]) => (
                              <div
                                key={label}
                                className="flex items-center gap-2 rounded-md bg-white/75 px-2.5 py-2"
                              >
                                <span
                                  className="text-[10px] font-bold"
                                  style={{ color: done ? accentColour.hex : text.hex }}
                                >
                                  {icon}
                                </span>
                                <span className={`text-[8px] font-medium ${done ? 'opacity-50 line-through' : ''}`}>
                                  {label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mx-4 mb-3 mt-3 flex items-center gap-2 rounded-lg p-2"
                          style={{ backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex) }}
                        >
                          <span className="text-base">✦</span>
                          <div>
                            <p className="text-[9px] font-bold">Keep the momentum!</p>
                            <p className="text-[7px] opacity-80">
                              Small steps make big progress.
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Bottom navigation */}
                    <nav className="mt-auto grid grid-cols-4 border-t border-slate-200/70 bg-white px-2 py-2">
                      {navItems.map(([icon, label], index) => (
                        <div key={label} className="flex flex-col items-center gap-0.5">
                          <span
                            className="text-base"
                            style={{
                              color: index === 0 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {icon}
                          </span>
                          <span
                            className="text-[8px] font-semibold"
                            style={{
                              color: index === 0 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {label}
                          </span>
                        </div>
                      ))}
                    </nav>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'product-tab': {
        const productOptions = [
          {
            id: '01',
            name: 'Modern Store',
            style: 'Clean · Familiar · Balanced',
            layout: 'store',
          },
          {
            id: '02',
            name: 'Visual Boutique',
            style: 'Editorial · Premium · Image-led',
            layout: 'boutique',
          },
          {
            id: '03',
            name: 'Quick Shop',
            style: 'Compact · Practical · Fast',
            layout: 'quick',
          },
        ];

        const products = [
          {
            name: 'Everyday Essentials',
            price: '₹1,499',
            oldPrice: '₹1,999',
            tag: 'BESTSELLER',
            image:
              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
          },
          {
            name: 'Classic Collection',
            price: '₹1,899',
            oldPrice: '',
            tag: 'NEW',
            image:
              'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
          },
          {
            name: 'Modern Lifestyle',
            price: '₹2,299',
            oldPrice: '',
            tag: 'POPULAR',
            image:
              'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500',
          },
          {
            name: 'Signature Edition',
            price: '₹2,799',
            oldPrice: '₹3,299',
            tag: 'SALE',
            image:
              'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
          },
        ];

        const categories = [
          ['✦', 'All'],
          ['◈', 'Fashion'],
          ['▧', 'Lifestyle'],
          ['♡', 'Popular'],
        ];

        const navItems = [
          ['⌂', 'Home'],
          ['▦', 'Shop'],
          ['♡', 'Wishlist'],
          ['◉', 'Account'],
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Mobile Product Screen Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 shopping experiences · Equal-height previews
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {productOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  {/* Option heading */}
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                      MOBILE
                    </span>
                  </div>

                  {/* Equal-height mobile screen */}
                  <div
                    className="mx-auto flex h-[620px] w-full max-w-[330px] flex-col overflow-hidden rounded-[20px] border border-slate-200 shadow-sm"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: text.hex,
                    }}
                  >
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 pb-1 pt-2">
                      <span className="text-[8px] font-bold">9:41</span>
                      <span className="text-[8px] font-semibold tracking-wider">
                        ●●● ▰
                      </span>
                    </div>

                    {/* Modern Store */}
                    {option.layout === 'store' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-widest opacity-50">
                              DISCOVER
                            </p>
                            <h3 className="mt-0.5 text-base font-extrabold">
                              The Collection
                            </h3>
                          </div>
                          <div className="flex gap-3 text-sm">
                            <span>⌕</span>
                            <span>♡</span>
                            <span>▢</span>
                          </div>
                        </header>

                        <div className="px-4">
                          <div className="rounded-lg border border-slate-200/70 bg-white/75 px-3 py-2">
                            <span className="text-[9px] opacity-45">
                              ⌕　Search products...
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-1.5 overflow-hidden px-4 pt-3">
                          {['All', 'New', 'Popular', 'Sale'].map((item, index) => (
                            <span
                              key={item}
                              className="shrink-0 rounded-full px-3 py-1.5 text-[8px] font-semibold"
                              style={
                                index === 0
                                  ? {
                                    backgroundColor: primaryColour.hex,
                                    color: getTextColour(primaryColour.hex),
                                  }
                                  : {
                                    backgroundColor: '#FFFFFF',
                                    color: '#64748B',
                                  }
                              }
                            >
                              {item}
                            </span>
                          ))}
                        </div>

                        <div className="px-4 pt-3">
                          <div
                            className="relative overflow-hidden rounded-xl p-3"
                            style={{
                              background: `linear-gradient(120deg, ${primaryColour.hex}, ${secondaryColour.hex})`,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            <div className="relative z-10 max-w-[75%]">
                              <p className="text-[7px] font-bold uppercase tracking-widest opacity-75">
                                NEW COLLECTION
                              </p>
                              <h4 className="mt-1.5 text-sm font-extrabold leading-tight">
                                Made for the everyday.
                              </h4>
                              <p className="mt-1 text-[8px] opacity-80">
                                Style meets comfort.
                              </p>
                              <span className="mt-2 inline-block rounded-md bg-white px-2.5 py-1 text-[8px] font-bold"
                                style={{ color: primaryColour.hex }}
                              >
                                Shop now →
                              </span>
                            </div>
                            <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full border-[14px] border-white/15" />
                          </div>
                        </div>

                        <div className="px-4 pb-3 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Popular products</h4>
                            <span className="text-[8px] font-semibold" style={{ color: accentColour.hex }}>
                              View all →
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            {products.slice(0, 4).map((product, index) => (
                              <div key={product.name} className="min-w-0">
                                <div className="relative h-[91px] overflow-hidden rounded-lg"
                                  style={{ backgroundColor: index % 2 === 0 ? secondaryColour.hex : accentColour.hex }}
                                >
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="absolute left-1.5 top-1.5 rounded bg-white px-1.5 py-0.5 text-[6px] font-bold text-slate-700">
                                    {product.tag}
                                  </span>
                                </div>
                                <p className="mt-1 truncate text-[8px] font-semibold">
                                  {product.name}
                                </p>
                                <p className="text-[8px] font-bold">{product.price}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {/* Visual Boutique */}
                    {option.layout === 'boutique' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-[0.2em] opacity-50">
                              THE EDIT
                            </p>
                            <h3 className="mt-0.5 text-base font-extrabold">
                              Curated for you.
                            </h3>
                          </div>
                          <div className="flex h-8 w-8 items-center justify-center rounded-full text-sm"
                            style={{ backgroundColor: accentColour.hex, color: getTextColour(accentColour.hex) }}
                          >
                            ♡
                          </div>
                        </header>

                        <div className="px-4">
                          <div className="relative h-[175px] overflow-hidden rounded-xl">
                            <img
                              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=700"
                              alt="Premium fashion boutique"
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <div className="absolute bottom-0 left-0 p-3.5 text-white">
                              <span className="rounded-full bg-white/20 px-2 py-1 text-[7px] font-bold tracking-wider">
                                THE NEW EDIT
                              </span>
                              <h4 className="mt-2 text-lg font-extrabold">
                                Everyday, elevated.
                              </h4>
                              <p className="mt-1 text-[8px] text-white/80">
                                Pieces worth keeping.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Explore categories</h4>
                            <span className="text-[8px] opacity-50">All →</span>
                          </div>
                          <div className="mt-2 grid grid-cols-4 gap-2">
                            {categories.map(([icon, label], index) => {
                              const color = [
                                primaryColour.hex,
                                secondaryColour.hex,
                                accentColour.hex,
                                supportingColour.hex,
                              ][index];

                              return (
                                <div key={label} className="text-center">
                                  <div
                                    className="flex h-9 items-center justify-center rounded-lg text-sm"
                                    style={{
                                      backgroundColor: color,
                                      color: getTextColour(color),
                                    }}
                                  >
                                    {icon}
                                  </div>
                                  <p className="mt-1 text-[7px] font-medium">{label}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="px-4 pb-3 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">The favourites</h4>
                            <span className="text-[8px] opacity-50">View all →</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {products.slice(0, 2).map((product) => (
                              <div key={product.name} className="min-w-0">
                                <div className="relative h-[115px] overflow-hidden rounded-lg">
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[10px]">
                                    ♡
                                  </span>
                                </div>
                                <p className="mt-1.5 truncate text-[8px] font-semibold">
                                  {product.name}
                                </p>
                                <p className="text-[8px] font-bold">{product.price}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mx-4 mb-3 mt-auto rounded-lg p-2.5"
                          style={{ backgroundColor: primaryColour.hex, color: getTextColour(primaryColour.hex) }}
                        >
                          <p className="text-[9px] font-bold">A little something special ✦</p>
                          <p className="mt-0.5 text-[7px] opacity-80">
                            Discover your next favourite.
                          </p>
                        </div>
                      </>
                    )}

                    {/* Quick Shop */}
                    {option.layout === 'quick' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-widest opacity-50">
                              YOUR STORE
                            </p>
                            <h3 className="mt-0.5 text-base font-extrabold">
                              Shop smarter.
                            </h3>
                          </div>
                          <div className="flex h-8 w-8 items-center justify-center rounded-full text-sm"
                            style={{ backgroundColor: secondaryColour.hex, color: getTextColour(secondaryColour.hex) }}
                          >
                            JD
                          </div>
                        </header>

                        <div className="px-4">
                          <div className="flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2">
                            <span className="text-sm opacity-45">⌕</span>
                            <span className="text-[9px] opacity-45">Find your product...</span>
                            <span className="ml-auto text-[9px] opacity-40">☷</span>
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="grid grid-cols-4 gap-2">
                            {categories.map(([icon, label], index) => {
                              const color = [
                                primaryColour.hex,
                                secondaryColour.hex,
                                accentColour.hex,
                                supportingColour.hex,
                              ][index];

                              return (
                                <div key={label} className="text-center">
                                  <div
                                    className="flex h-9 items-center justify-center rounded-lg text-sm"
                                    style={{
                                      backgroundColor: color,
                                      color: getTextColour(color),
                                    }}
                                  >
                                    {icon}
                                  </div>
                                  <p className="mt-1 text-[7px] font-medium">{label}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div
                            className="relative flex h-[105px] items-center overflow-hidden rounded-xl p-3"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            <div className="relative z-10 w-[62%]">
                              <span className="text-[7px] font-bold uppercase tracking-wider opacity-75">
                                LIMITED OFFER
                              </span>
                              <h4 className="mt-1 text-base font-extrabold leading-tight">
                                15% OFF
                                <br />
                                Your first order
                              </h4>
                              <p className="mt-1 text-[7px] opacity-80">
                                Use code WELCOME15
                              </p>
                            </div>
                            <div className="absolute right-[-8px] top-[-8px] h-24 w-24 rounded-full border-[14px] border-white/15" />
                            <div className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-xl">
                              %
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pb-2 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Trending now</h4>
                            <span className="text-[8px] font-semibold" style={{ color: accentColour.hex }}>
                              See all →
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            {products.slice(0, 4).map((product) => (
                              <div key={product.name} className="min-w-0">
                                <div className="relative h-[100px] overflow-hidden rounded-lg">
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="absolute left-1.5 top-1.5 rounded bg-white px-1.5 py-0.5 text-[6px] font-bold text-slate-700">
                                    {product.tag}
                                  </span>
                                </div>
                                <p className="mt-1 truncate text-[8px] font-semibold">
                                  {product.name}
                                </p>
                                <p className="text-[8px] font-bold">{product.price}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mx-4 mb-3 mt-auto flex items-center justify-between rounded-lg bg-white/80 px-3 py-2">
                          <div>
                            <p className="text-[8px] font-bold">Your wishlist</p>
                            <p className="text-[7px] opacity-50">12 saved products</p>
                          </div>
                          <span className="text-base" style={{ color: accentColour.hex }}>
                            ♡ →
                          </span>
                        </div>
                      </>
                    )}

                    {/* Bottom navigation */}
                    <nav className="mt-auto grid grid-cols-4 border-t border-slate-200/70 bg-white px-2 py-2">
                      {navItems.map(([icon, label], index) => (
                        <div key={label} className="flex flex-col items-center gap-0.5">
                          <span
                            className="text-base"
                            style={{
                              color: index === 1 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {icon}
                          </span>
                          <span
                            className="text-[8px] font-semibold"
                            style={{
                              color: index === 1 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {label}
                          </span>
                        </div>
                      ))}
                    </nav>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'profile-tab': {
        const profileOptions = [
          {
            id: '01',
            name: 'Classic Profile',
            style: 'Familiar · Balanced · Organised',
            layout: 'classic',
          },
          {
            id: '02',
            name: 'Visual Profile',
            style: 'Personal · Expressive · Modern',
            layout: 'visual',
          },
          {
            id: '03',
            name: 'Minimal Account',
            style: 'Simple · Compact · Functional',
            layout: 'minimal',
          },
        ];

        const profileImage =
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500';

        const navItems = [
          ['⌂', 'Home'],
          ['▦', 'Explore'],
          ['♡', 'Saved'],
          ['◉', 'Profile'],
        ];

        const stats = [
          ['24', 'Projects'],
          ['12', 'Saved'],
          ['86', 'Points'],
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Mobile Profile Screen Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 profile experiences · Equal-height previews
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {profileOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  {/* Option heading */}
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                      MOBILE
                    </span>
                  </div>

                  {/* Equal-height mobile screen */}
                  <div
                    className="mx-auto flex h-[620px] w-full max-w-[330px] flex-col overflow-hidden rounded-[20px] border border-slate-200 shadow-sm"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: text.hex,
                    }}
                  >
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 pb-1 pt-2">
                      <span className="text-[8px] font-bold">9:41</span>
                      <span className="text-[8px] font-semibold tracking-wider">
                        ●●● ▰
                      </span>
                    </div>

                    {/* CLASSIC PROFILE */}
                    {option.layout === 'classic' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-2 pt-2">
                          <h3 className="text-base font-extrabold">My Profile</h3>
                          <span className="text-base">⚙</span>
                        </header>

                        <div className="flex items-center gap-3 px-4 py-3">
                          <div
                            className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full border-[3px]"
                            style={{ borderColor: accentColour.hex }}
                          >
                            <img
                              src={profileImage}
                              alt="Jordan Davis profile"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-extrabold">
                              Jordan Davis
                            </h4>
                            <p className="mt-1 truncate text-[8px] opacity-55">
                              jordan.davis@example.com
                            </p>
                            <p className="mt-1 text-[8px] opacity-45">
                              Member since Jan 2025
                            </p>
                          </div>
                          <span
                            className="rounded-lg px-2.5 py-1.5 text-[8px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            Edit
                          </span>
                        </div>

                        <div
                          className="mx-4 rounded-xl p-3"
                          style={{
                            backgroundColor: secondaryColour.hex,
                            color: getTextColour(secondaryColour.hex),
                          }}
                        >
                          <p className="mb-2 text-[9px] font-bold">
                            Your activity
                          </p>
                          <div className="grid grid-cols-3 divide-x divide-black/10">
                            {stats.map(([value, label]) => (
                              <div key={label} className="text-center">
                                <p className="text-lg font-extrabold">{value}</p>
                                <p className="text-[8px] opacity-65">{label}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Account settings</h4>
                            <span className="text-[8px] opacity-45">Manage →</span>
                          </div>

                          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/70">
                            {[
                              ['♙', 'Personal information', 'Name, email and phone'],
                              ['♡', 'My favourites', '12 saved items'],
                              ['▤', 'My orders', 'Track your orders'],
                            ].map(([icon, title, detail], index) => (
                              <div
                                key={title}
                                className={`flex items-center gap-2.5 px-3 py-2.5 ${index !== 2 ? 'border-b border-slate-100' : ''
                                  }`}
                              >
                                <span
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm"
                                  style={{
                                    backgroundColor: `${accentColour.hex}25`,
                                    color: accentColour.hex,
                                  }}
                                >
                                  {icon}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[9px] font-semibold">{title}</p>
                                  <p className="text-[7px] opacity-50">{detail}</p>
                                </div>
                                <span className="text-sm opacity-35">›</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mx-4 mt-3 flex items-center justify-between rounded-lg bg-white/70 px-3 py-2">
                          <div>
                            <p className="text-[9px] font-semibold">Preferences & support</p>
                            <p className="text-[7px] opacity-50">
                              Notifications · Appearance · Help
                            </p>
                          </div>
                          <span className="text-sm opacity-40">›</span>
                        </div>

                        <div className="px-4 pb-3 pt-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-semibold text-red-500">
                              ↪ Sign out
                            </span>
                            <span className="text-[7px] opacity-40">Version 1.0.0</span>
                          </div>
                        </div>
                      </>
                    )}

                    {/* VISUAL PROFILE */}
                    {option.layout === 'visual' && (
                      <>
                        <div className="relative h-[155px] shrink-0 overflow-hidden">
                          <img
                            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700"
                            alt="Workspace cover"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/25 to-black/50" />
                          <div className="absolute left-4 top-3">
                            <p className="text-[8px] font-bold tracking-widest text-white/80">
                              YOUR SPACE
                            </p>
                          </div>
                          <span className="absolute right-4 top-3 text-lg text-white">
                            ⚙
                          </span>
                          <div className="absolute -bottom-1 left-4 flex items-end gap-3">
                            <div
                              className="h-[76px] w-[76px] overflow-hidden rounded-full border-[4px]"
                              style={{ borderColor: supportingColour.hex }}
                            >
                              <img
                                src={profileImage}
                                alt="Jordan Davis profile"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pb-2 pt-3">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0">
                              <h4 className="text-sm font-extrabold">
                                Jordan Davis
                              </h4>
                              <p className="mt-0.5 truncate text-[8px] opacity-55">
                                jordan.davis@example.com
                              </p>
                            </div>
                            <span
                              className="rounded-full px-3 py-1.5 text-[8px] font-bold"
                              style={{
                                backgroundColor: primaryColour.hex,
                                color: getTextColour(primaryColour.hex),
                              }}
                            >
                              Edit profile
                            </span>
                          </div>
                          <p className="mt-1.5 text-[8px] opacity-50">
                            Creative thinker · Member since January 2025
                          </p>
                        </div>

                        <div className="mx-4 mt-2 grid grid-cols-3 gap-2">
                          {stats.map(([value, label], index) => (
                            <div
                              key={label}
                              className="rounded-lg p-2 text-center"
                              style={{
                                backgroundColor:
                                  index === 1 ? secondaryColour.hex : `${accentColour.hex}25`,
                                color:
                                  index === 1
                                    ? getTextColour(secondaryColour.hex)
                                    : text.hex,
                              }}
                            >
                              <p className="text-lg font-extrabold">{value}</p>
                              <p className="text-[8px] opacity-70">{label}</p>
                            </div>
                          ))}
                        </div>

                        <div className="px-4 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">
                            Your highlights
                          </h4>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="relative h-[90px] overflow-hidden rounded-lg">
                              <img
                                src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=400"
                                alt="Creative project"
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                              <p className="absolute bottom-2 left-2 text-[8px] font-bold text-white">
                                My projects
                              </p>
                            </div>
                            <div className="relative h-[90px] overflow-hidden rounded-lg">
                              <img
                                src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400"
                                alt="Saved inspiration"
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                              <p className="absolute bottom-2 left-2 text-[8px] font-bold text-white">
                                My collections
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mx-4 mt-3 rounded-lg p-2.5"
                          style={{
                            backgroundColor: primaryColour.hex,
                            color: getTextColour(primaryColour.hex),
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-[9px] font-bold">Your account</p>
                              <p className="mt-0.5 text-[7px] opacity-75">
                                Personal details and preferences
                              </p>
                            </div>
                            <span className="text-sm">→</span>
                          </div>
                        </div>

                        <div className="px-4 pb-3 pt-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-semibold text-red-500">
                              ↪ Sign out
                            </span>
                            <span className="text-[7px] opacity-40">Version 1.0.0</span>
                          </div>
                        </div>
                      </>
                    )}

                    {/* MINIMAL ACCOUNT */}
                    {option.layout === 'minimal' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-widest opacity-50">
                              ACCOUNT
                            </p>
                            <h3 className="mt-0.5 text-base font-extrabold">
                              My Profile
                            </h3>
                          </div>
                          <span className="text-base">⚙</span>
                        </header>

                        <div
                          className="mx-4 flex items-center gap-3 rounded-xl p-3"
                          style={{
                            backgroundColor: primaryColour.hex,
                            color: getTextColour(primaryColour.hex),
                          }}
                        >
                          <div className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-full border-2 border-white/70">
                            <img
                              src={profileImage}
                              alt="Jordan Davis profile"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-extrabold">
                              Jordan Davis
                            </h4>
                            <p className="mt-1 truncate text-[8px] opacity-75">
                              jordan.davis@example.com
                            </p>
                            <p className="mt-1 text-[7px] opacity-65">
                              Member since January 2025
                            </p>
                          </div>
                          <span className="text-sm">✎</span>
                        </div>

                        <div className="px-4 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">
                            Activity overview
                          </h4>
                          <div className="grid grid-cols-3 gap-2">
                            {stats.map(([value, label], index) => (
                              <div
                                key={label}
                                className="rounded-lg p-2 text-center"
                                style={{
                                  backgroundColor:
                                    index === 1
                                      ? accentColour.hex
                                      : secondaryColour.hex,
                                  color: getTextColour(
                                    index === 1
                                      ? accentColour.hex
                                      : secondaryColour.hex
                                  ),
                                }}
                              >
                                <p className="text-lg font-extrabold">{value}</p>
                                <p className="text-[8px]">{label}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="px-4 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">
                            Account & preferences
                          </h4>
                          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/75">
                            {[
                              ['♙', 'Personal information', 'Profile details'],
                              ['♡', 'Favourites', 'Saved items'],
                              ['▤', 'Orders & activity', 'Your history'],
                              ['♧', 'Notifications', 'Manage alerts'],
                              ['◐', 'Appearance', 'Theme settings'],
                              ['?', 'Help & support', 'Get assistance'],
                            ].map(([icon, title, detail], index) => (
                              <div
                                key={title}
                                className={`flex items-center gap-2.5 px-3 py-2 ${index !== 5 ? 'border-b border-slate-100' : ''
                                  }`}
                              >
                                <span
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm"
                                  style={{
                                    backgroundColor: `${accentColour.hex}25`,
                                    color: accentColour.hex,
                                  }}
                                >
                                  {icon}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[9px] font-semibold">{title}</p>
                                  <p className="text-[7px] opacity-50">{detail}</p>
                                </div>
                                <span className="text-sm opacity-35">›</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mx-4 mb-3 mt-auto flex items-center justify-between border-t border-slate-200/70 pt-2">
                          <span className="text-[8px] font-semibold text-red-500">
                            ↪ Sign out
                          </span>
                          <span className="text-[7px] opacity-40">Version 1.0.0</span>
                        </div>
                      </>
                    )}

                    {/* Bottom navigation */}
                    <nav className="mt-auto grid grid-cols-4 border-t border-slate-200/70 bg-white px-2 py-2">
                      {navItems.map(([icon, label], index) => (
                        <div key={label} className="flex flex-col items-center gap-0.5">
                          <span
                            className="text-base"
                            style={{
                              color: index === 3 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {icon}
                          </span>
                          <span
                            className="text-[8px] font-semibold"
                            style={{
                              color: index === 3 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {label}
                          </span>
                        </div>
                      ))}
                    </nav>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'social-media': {
        const socialOptions = [
          {
            id: '01',
            name: 'Social Feed',
            style: 'Familiar · Interactive · Community',
            layout: 'feed',
          },
          {
            id: '02',
            name: 'Creator Community',
            style: 'Creative · Visual · Expressive',
            layout: 'creator',
          },
          {
            id: '03',
            name: 'Modern Social',
            style: 'Minimal · Discoverable · Balanced',
            layout: 'modern',
          },
        ];

        const people = [
          {
            name: 'Olivia',
            initials: 'OL',
            image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
          },
          {
            name: 'Noah',
            initials: 'NK',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
          },
          {
            name: 'Emma',
            initials: 'EM',
            image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200',
          },
          {
            name: 'Liam',
            initials: 'LM',
            image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
          },
        ];

        const postImages = [
          'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=700',
          'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700',
          'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700',
        ];

        const socialNav = [
          ['⌂', 'Home'],
          ['⌕', 'Search'],
          ['+', 'Create'],
          ['♡', 'Activity'],
          ['◉', 'Profile'],
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Social Media Screen Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 social experiences · Equal-height previews
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {socialOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  {/* Option heading */}
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                      MOBILE
                    </span>
                  </div>

                  {/* Equal-height mobile screen */}
                  <div
                    className="mx-auto flex h-[620px] w-full max-w-[330px] flex-col overflow-hidden rounded-[20px] border border-slate-200 shadow-sm"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: text.hex,
                    }}
                  >
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 pb-1 pt-2">
                      <span className="text-[8px] font-bold">9:41</span>
                      <span className="text-[8px] font-semibold tracking-wider">
                        ●●● ▰
                      </span>
                    </div>

                    {/* SOCIAL FEED */}
                    {option.layout === 'feed' && (
                      <>
                        <header className="flex items-center justify-between border-b border-slate-200/60 px-4 py-2">
                          <h3
                            className="text-xl font-extrabold tracking-tight"
                            style={{ color: primaryColour.hex }}
                          >
                            socially.
                          </h3>
                          <div className="flex gap-4 text-base">
                            <span>♡</span>
                            <span>✉</span>
                          </div>
                        </header>

                        <section className="border-b border-slate-200/60 py-3">
                          <div className="mb-2 flex items-center justify-between px-4">
                            <h4 className="text-[10px] font-bold">Stories</h4>
                            <span className="text-[8px] opacity-50">View all →</span>
                          </div>
                          <div className="flex gap-3 overflow-hidden px-4">
                            {people.map((person, index) => (
                              <div key={person.name} className="flex shrink-0 flex-col items-center gap-1">
                                <div
                                  className="h-[48px] w-[48px] rounded-full p-[2px]"
                                  style={{
                                    background: `linear-gradient(135deg, ${primaryColour.hex}, ${accentColour.hex})`,
                                  }}
                                >
                                  <img
                                    src={person.image}
                                    alt={person.name}
                                    className="h-full w-full rounded-full border-2 object-cover"
                                    style={{ borderColor: supportingColour.hex }}
                                  />
                                </div>
                                <span className="text-[8px] font-medium">
                                  {index === 0 ? 'Your story' : person.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        </section>

                        <div className="flex items-center justify-between px-4 py-2.5">
                          <h4 className="text-[10px] font-bold">Your feed</h4>
                          <span className="text-[8px] opacity-50">For you ⌄</span>
                        </div>

                        <article className="px-3">
                          <div className="flex items-center gap-2 pb-2">
                            <img
                              src={people[0].image}
                              alt="Olivia Lane"
                              className="h-8 w-8 rounded-full object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[9px] font-bold">Olivia Lane</p>
                              <p className="text-[7px] opacity-50">San Francisco · 2h ago</p>
                            </div>
                            <span className="text-base">···</span>
                          </div>

                          <div className="relative h-[190px] overflow-hidden rounded-xl">
                            <img
                              src={postImages[0]}
                              alt="Scenic landscape post"
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                            <div className="absolute bottom-3 left-3">
                              <p className="text-[7px] font-bold uppercase tracking-widest text-white/80">
                                THE LITTLE THINGS
                              </p>
                              <p className="mt-1 text-lg font-extrabold text-white">
                                Make it count.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2.5">
                            <div className="flex gap-3 text-base">
                              <span>♡</span>
                              <span>♧</span>
                              <span>↗</span>
                            </div>
                            <span className="text-base">▱</span>
                          </div>
                          <p className="mt-1 text-[8px] font-bold">1,284 likes</p>
                          <p className="mt-1 text-[8px]">
                            <b>Olivia Lane</b> Finding beauty in little moments. ✨
                          </p>
                        </article>

                        <div className="mx-3 mt-3 flex items-center gap-2 rounded-lg p-2"
                          style={{ backgroundColor: `${accentColour.hex}25` }}
                        >
                          <img
                            src={people[1].image}
                            alt="Noah Kim"
                            className="h-7 w-7 rounded-full object-cover"
                          />
                          <p className="min-w-0 flex-1 truncate text-[8px]">
                            <b>Noah Kim</b> shared a new post
                          </p>
                          <span className="text-[8px]" style={{ color: primaryColour.hex }}>
                            View →
                          </span>
                        </div>
                      </>
                    )}

                    {/* CREATOR COMMUNITY */}
                    {option.layout === 'creator' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-2 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-widest opacity-50">
                              YOUR CREATIVE SPACE
                            </p>
                            <h3
                              className="text-lg font-extrabold"
                              style={{ color: primaryColour.hex }}
                            >
                              Create & Connect.
                            </h3>
                          </div>
                          <span className="text-base">✉</span>
                        </header>

                        <div className="mx-4 rounded-xl p-3"
                          style={{
                            background: `linear-gradient(120deg, ${primaryColour.hex}, ${secondaryColour.hex})`,
                            color: getTextColour(primaryColour.hex),
                          }}
                        >
                          <p className="text-[7px] font-bold uppercase tracking-widest opacity-75">
                            CREATOR SPOTLIGHT
                          </p>
                          <div className="mt-2 flex items-center gap-3">
                            <img
                              src={people[2].image}
                              alt="Featured creator Emma"
                              className="h-12 w-12 rounded-full border-2 border-white/70 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-extrabold">Emma Wilson</h4>
                              <p className="text-[8px] opacity-80">
                                Artist · Visual storyteller
                              </p>
                              <p className="mt-1 text-[8px] font-bold">
                                View creator profile →
                              </p>
                            </div>
                          </div>
                          <div className="mt-3 flex gap-4 text-[8px] font-semibold">
                            <span>12.8K followers</span>
                            <span>86 posts</span>
                          </div>
                        </div>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Explore creators</h4>
                            <span className="text-[8px] opacity-50">See all →</span>
                          </div>
                          <div className="flex gap-3">
                            {people.map((person) => (
                              <div key={person.name} className="flex flex-1 flex-col items-center">
                                <img
                                  src={person.image}
                                  alt={person.name}
                                  className="h-10 w-10 rounded-full object-cover"
                                />
                                <span className="mt-1 text-[8px] font-semibold">
                                  {person.name}
                                </span>
                                <span className="mt-1 rounded-full px-2 py-0.5 text-[7px] font-bold"
                                  style={{
                                    backgroundColor: `${accentColour.hex}30`,
                                    color: text.hex,
                                  }}
                                >
                                  Follow +
                                </span>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Creative inspiration</h4>
                            <span className="text-[8px] opacity-50">Explore →</span>
                          </div>
                          <div className="grid h-[165px] grid-cols-2 gap-2">
                            <div className="relative overflow-hidden rounded-lg">
                              <img
                                src={postImages[1]}
                                alt="Creative studio"
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                              <p className="absolute bottom-2 left-2 text-[9px] font-bold text-white">
                                Creative spaces
                              </p>
                            </div>
                            <div className="grid grid-rows-2 gap-2">
                              <div className="relative overflow-hidden rounded-lg">
                                <img
                                  src={postImages[2]}
                                  alt="Fashion inspiration"
                                  className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/25" />
                                <p className="absolute bottom-1.5 left-2 text-[8px] font-bold text-white">
                                  Style
                                </p>
                              </div>
                              <div
                                className="flex items-center justify-center rounded-lg p-2"
                                style={{ backgroundColor: accentColour.hex }}
                              >
                                <p className="text-center text-[9px] font-extrabold"
                                  style={{ color: getTextColour(accentColour.hex) }}
                                >
                                  Create your own story ✦
                                </p>
                              </div>
                            </div>
                          </div>
                        </section>

                        <div className="mx-4 mb-3 mt-auto rounded-lg p-2.5"
                          style={{ backgroundColor: secondaryColour.hex }}
                        >
                          <p className="text-[9px] font-bold"
                            style={{ color: getTextColour(secondaryColour.hex) }}
                          >
                            Your creativity belongs here.
                          </p>
                          <p className="mt-0.5 text-[7px] opacity-70"
                            style={{ color: getTextColour(secondaryColour.hex) }}
                          >
                            Share something with the community.
                          </p>
                        </div>
                      </>
                    )}

                    {/* MODERN SOCIAL */}
                    {option.layout === 'modern' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-2 pt-2">
                          <h3
                            className="text-xl font-extrabold tracking-tight"
                            style={{ color: primaryColour.hex }}
                          >
                            socially.
                          </h3>
                          <div className="flex gap-3 text-base">
                            <span>⌕</span>
                            <span>✉</span>
                          </div>
                        </header>

                        <div className="px-4">
                          <div className="rounded-lg bg-white/80 px-3 py-2">
                            <p className="text-[8px] opacity-45">
                              ⌕　Discover people and ideas...
                            </p>
                          </div>
                        </div>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">People to follow</h4>
                            <span className="text-[8px] opacity-50">View all →</span>
                          </div>
                          <div className="flex gap-2 overflow-hidden">
                            {people.map((person, index) => (
                              <div
                                key={person.name}
                                className="flex min-w-0 flex-1 flex-col items-center rounded-lg bg-white/75 p-2"
                              >
                                <img
                                  src={person.image}
                                  alt={person.name}
                                  className="h-9 w-9 rounded-full object-cover"
                                />
                                <p className="mt-1 text-[8px] font-semibold">{person.name}</p>
                                <span
                                  className="mt-1 text-[7px] font-bold"
                                  style={{ color: index % 2 === 0 ? primaryColour.hex : accentColour.hex }}
                                >
                                  Follow +
                                </span>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Trending today</h4>
                            <span className="text-[8px] opacity-50">Explore →</span>
                          </div>
                          <div className="relative h-[125px] overflow-hidden rounded-xl">
                            <img
                              src={postImages[2]}
                              alt="Trending lifestyle post"
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                            <div className="absolute bottom-3 left-3">
                              <span className="text-[7px] font-bold uppercase tracking-wider text-white/75">
                                #CREATIVELIVING
                              </span>
                              <h4 className="mt-1 text-sm font-extrabold text-white">
                                Inspiration everywhere.
                              </h4>
                            </div>
                          </div>
                        </section>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Community feed</h4>
                            <span className="text-[8px] opacity-50">For you ⌄</span>
                          </div>
                          <div className="rounded-xl bg-white/80 p-2.5">
                            <div className="flex items-center gap-2">
                              <img
                                src={people[1].image}
                                alt="Noah Kim"
                                className="h-8 w-8 rounded-full object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-[9px] font-bold">Noah Kim</p>
                                <p className="text-[7px] opacity-50">5 hours ago · New York</p>
                              </div>
                              <span className="text-sm">···</span>
                            </div>
                            <div className="mt-2 flex gap-2">
                              <img
                                src={postImages[1]}
                                alt="Community creative workspace"
                                className="h-[75px] w-[82px] rounded-lg object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-[9px] font-bold">
                                  Create more than you consume.
                                </p>
                                <p className="mt-1 text-[8px] opacity-60">
                                  A reminder worth keeping. 💭
                                </p>
                                <p className="mt-2 text-[8px] font-semibold">
                                  ♡ 892　♧ 21
                                </p>
                              </div>
                            </div>
                          </div>
                        </section>

                        <div className="mx-4 mb-3 mt-auto rounded-lg p-2"
                          style={{
                            backgroundColor: `${accentColour.hex}30`,
                          }}
                        >
                          <p className="text-[8px] font-bold">
                            ✦ Your community, your stories.
                          </p>
                        </div>
                      </>
                    )}

                    {/* Bottom navigation */}
                    <nav className="mt-auto grid grid-cols-5 border-t border-slate-200/70 bg-white px-1.5 py-2">
                      {socialNav.map(([icon, label], index) => (
                        <div key={label} className="flex flex-col items-center gap-0.5">
                          <span
                            className="text-base"
                            style={{
                              color: index === 0 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {icon}
                          </span>
                          <span
                            className="text-[7px] font-semibold"
                            style={{
                              color: index === 0 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {label}
                          </span>
                        </div>
                      ))}
                    </nav>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }
        
      case 'notifications': {
        const notificationOptions = [
          {
            id: '01',
            name: 'Classic Notifications',
            style: 'Organised · Familiar · Clear',
            layout: 'classic',
          },
          {
            id: '02',
            name: 'Visual Activity',
            style: 'Social · Expressive · Colourful',
            layout: 'visual',
          },
          {
            id: '03',
            name: 'Minimal Inbox',
            style: 'Simple · Compact · Functional',
            layout: 'minimal',
          },
        ];

        const people = [
          {
            name: 'Olivia Lane',
            initials: 'OL',
            image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
          },
          {
            name: 'Noah Kim',
            initials: 'NK',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
          },
          {
            name: 'Emma Wilson',
            initials: 'EM',
            image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200',
          },
          {
            name: 'Jordan Davis',
            initials: 'JD',
            image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
          },
        ];

        const navItems = [
          ['⌂', 'Home'],
          ['♡', 'Activity'],
          ['▦', 'Explore'],
          ['◉', 'Profile'],
        ];

        const notificationRows = [
          {
            name: 'Olivia Lane',
            message: 'liked your recent post.',
            time: '10 min ago',
            image: people[0].image,
            symbol: '♥',
            unread: true,
            color: '#E87979',
          },
          {
            name: 'Noah Kim',
            message: 'mentioned you in a comment.',
            time: '45 min ago',
            image: people[1].image,
            symbol: '@',
            unread: true,
            color: primaryColour.hex,
          },
          {
            name: 'Emma Wilson',
            message: 'started following you.',
            time: '2 hours ago',
            image: people[2].image,
            symbol: '+',
            unread: true,
            color: accentColour.hex,
          },
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Mobile Notifications Screen Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 notification experiences · Equal-height previews
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {notificationOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  {/* Option heading */}
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                      MOBILE
                    </span>
                  </div>

                  {/* Equal-height mobile screen */}
                  <div
                    className="mx-auto flex h-[620px] w-full max-w-[330px] flex-col overflow-hidden rounded-[20px] border border-slate-200 shadow-sm"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: text.hex,
                    }}
                  >
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 pb-1 pt-2">
                      <span className="text-[8px] font-bold">9:41</span>
                      <span className="text-[8px] font-semibold tracking-wider">
                        ●●● ▰
                      </span>
                    </div>

                    {/* CLASSIC NOTIFICATIONS */}
                    {option.layout === 'classic' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <h3 className="text-base font-extrabold">
                              Notifications
                            </h3>
                            <p className="mt-0.5 text-[8px] opacity-50">
                              Stay in the loop.
                            </p>
                          </div>
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-full text-sm"
                            style={{
                              backgroundColor: secondaryColour.hex,
                              color: getTextColour(secondaryColour.hex),
                            }}
                          >
                            ♡
                          </span>
                        </header>

                        <div className="flex items-center justify-between px-4 pb-2">
                          <div className="flex gap-1.5">
                            {['All', 'Unread', 'Mentions'].map((filter, index) => (
                              <span
                                key={filter}
                                className="rounded-full px-2.5 py-1.5 text-[7px] font-semibold"
                                style={
                                  index === 0
                                    ? {
                                      backgroundColor: primaryColour.hex,
                                      color: getTextColour(primaryColour.hex),
                                    }
                                    : {
                                      backgroundColor: '#FFFFFF',
                                      color: '#64748B',
                                    }
                                }
                              >
                                {filter}
                              </span>
                            ))}
                          </div>
                          <span
                            className="text-[8px] font-semibold"
                            style={{ color: accentColour.hex }}
                          >
                            Clear all
                          </span>
                        </div>

                        <div
                          className="mx-4 mb-2 flex items-center justify-between rounded-lg p-2.5"
                          style={{ backgroundColor: secondaryColour.hex }}
                        >
                          <div>
                            <p
                              className="text-[8px] font-bold"
                              style={{ color: getTextColour(secondaryColour.hex) }}
                            >
                              You're all caught up soon!
                            </p>
                            <p
                              className="mt-0.5 text-[7px] opacity-65"
                              style={{ color: getTextColour(secondaryColour.hex) }}
                            >
                              You have 3 unread notifications.
                            </p>
                          </div>
                          <span
                            className="text-lg"
                            style={{ color: getTextColour(secondaryColour.hex) }}
                          >
                            ♧
                          </span>
                        </div>

                        <section className="px-4 pt-2">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Today</h4>
                            <span className="text-[7px] opacity-45">3 new</span>
                          </div>

                          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/70">
                            {notificationRows.map((item, index) => (
                              <div
                                key={item.name}
                                className={`flex items-center gap-2 px-2.5 py-2.5 ${index !== 2 ? 'border-b border-slate-100' : ''
                                  }`}
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[8px] leading-4">
                                    <b>{item.name}</b> {item.message}
                                  </p>
                                  <p className="text-[7px] opacity-45">
                                    {item.time}
                                  </p>
                                </div>
                                <span
                                  className="text-sm font-bold"
                                  style={{ color: item.color }}
                                >
                                  {item.symbol}
                                </span>
                                {item.unread && (
                                  <span
                                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: primaryColour.hex }}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Yesterday</h4>
                            <span className="text-[7px] opacity-45">2 updates</span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                                style={{
                                  backgroundColor: secondaryColour.hex,
                                  color: getTextColour(secondaryColour.hex),
                                }}
                              >
                                ✓
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[8px]">
                                  <b>Order confirmed</b> Your order is on its way.
                                </p>
                                <p className="text-[7px] opacity-45">Yesterday · 4:30 PM</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                                style={{
                                  backgroundColor: accentColour.hex,
                                  color: getTextColour(accentColour.hex),
                                }}
                              >
                                ✦
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[8px]">
                                  <b>Creative Lounge</b> invited you to join.
                                </p>
                                <p className="text-[7px] opacity-45">Yesterday · 1:15 PM</p>
                              </div>
                            </div>
                          </div>
                        </section>

                        <div className="mx-4 mb-3 mt-auto flex items-center gap-2 rounded-lg p-2"
                          style={{ backgroundColor: `${accentColour.hex}25` }}
                        >
                          <span className="text-sm">⚙</span>
                          <span className="flex-1 text-[8px] font-semibold">
                            Notification preferences
                          </span>
                          <span className="text-xs">›</span>
                        </div>
                      </>
                    )}

                    {/* VISUAL ACTIVITY */}
                    {option.layout === 'visual' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-widest opacity-50">
                              YOUR ACTIVITY
                            </p>
                            <h3 className="text-lg font-extrabold">
                              What's happening?
                            </h3>
                          </div>
                          <span className="text-base">⚙</span>
                        </header>

                        <div
                          className="mx-4 rounded-xl p-3"
                          style={{
                            background: `linear-gradient(120deg, ${primaryColour.hex}, ${secondaryColour.hex})`,
                            color: getTextColour(primaryColour.hex),
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-bold uppercase tracking-wider opacity-75">
                              ACTIVITY SUMMARY
                            </span>
                            <span className="text-[8px] opacity-75">Today</span>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div>
                              <h4 className="text-3xl font-extrabold">03</h4>
                              <p className="text-[8px] opacity-80">
                                New notifications
                              </p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-[5px] border-white/30 text-xl">
                              ♡
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 px-4 pt-3">
                          {['All', 'Likes', 'Follows'].map((filter, index) => (
                            <span
                              key={filter}
                              className="rounded-full px-3 py-1.5 text-[7px] font-semibold"
                              style={
                                index === 0
                                  ? {
                                    backgroundColor: primaryColour.hex,
                                    color: getTextColour(primaryColour.hex),
                                  }
                                  : {
                                    backgroundColor: '#FFFFFF',
                                    color: '#64748B',
                                  }
                              }
                            >
                              {filter}
                            </span>
                          ))}
                        </div>

                        <section className="px-4 pt-3">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">New activity</h4>
                            <span className="text-[7px] opacity-45">Mark all read</span>
                          </div>

                          <div className="space-y-2">
                            {notificationRows.map((item) => (
                              <div
                                key={item.name}
                                className="flex items-center gap-2 rounded-xl p-2"
                                style={{ backgroundColor: `${accentColour.hex}20` }}
                              >
                                <div className="relative shrink-0">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-10 w-10 rounded-full object-cover"
                                  />
                                  <span
                                    className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 text-[8px] font-bold"
                                    style={{
                                      backgroundColor: item.color,
                                      color: '#FFFFFF',
                                      borderColor: supportingColour.hex,
                                    }}
                                  >
                                    {item.symbol}
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[8px] leading-4">
                                    <b>{item.name}</b> {item.message}
                                  </p>
                                  <p className="text-[7px] opacity-45">{item.time}</p>
                                </div>
                                {item.unread && (
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: primaryColour.hex }}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="px-4 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">
                            Earlier updates
                          </h4>
                          <div className="flex items-center gap-2 rounded-xl bg-white/75 p-2">
                            <div
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm"
                              style={{
                                backgroundColor: secondaryColour.hex,
                                color: getTextColour(secondaryColour.hex),
                              }}
                            >
                              ✓
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[8px] font-semibold">
                                Your order was confirmed
                              </p>
                              <p className="text-[7px] opacity-45">
                                Yesterday · 4:30 PM
                              </p>
                            </div>
                            <span className="text-sm opacity-35">›</span>
                          </div>
                        </section>

                        <div className="mx-4 mb-3 mt-auto rounded-lg p-2.5"
                          style={{
                            backgroundColor: secondaryColour.hex,
                            color: getTextColour(secondaryColour.hex),
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base">⚙</span>
                            <div className="min-w-0 flex-1">
                              <p className="text-[8px] font-bold">
                                Personalise your notifications
                              </p>
                              <p className="text-[7px] opacity-70">
                                Choose the updates you receive.
                              </p>
                            </div>
                            <span className="text-sm">›</span>
                          </div>
                        </div>
                      </>
                    )}

                    {/* MINIMAL INBOX */}
                    {option.layout === 'minimal' && (
                      <>
                        <header className="flex items-center justify-between px-4 pb-3 pt-2">
                          <div>
                            <p className="text-[8px] font-semibold uppercase tracking-widest opacity-50">
                              YOUR INBOX
                            </p>
                            <h3 className="text-lg font-extrabold">Notifications</h3>
                          </div>
                          <span
                            className="rounded-lg px-2.5 py-1.5 text-[8px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            3 NEW
                          </span>
                        </header>

                        <div className="mx-4 flex items-center gap-2 rounded-lg bg-white/75 px-3 py-2">
                          <span className="text-sm opacity-40">⌕</span>
                          <span className="text-[8px] opacity-45">
                            Search notifications...
                          </span>
                        </div>

                        <div className="flex items-center justify-between px-4 pb-2 pt-3">
                          <div className="flex gap-1.5">
                            {['All', 'Unread', 'Mentions'].map((filter, index) => (
                              <span
                                key={filter}
                                className="rounded-md px-2.5 py-1.5 text-[7px] font-semibold"
                                style={
                                  index === 0
                                    ? {
                                      backgroundColor: primaryColour.hex,
                                      color: getTextColour(primaryColour.hex),
                                    }
                                    : {
                                      backgroundColor: '#FFFFFF',
                                      color: '#64748B',
                                    }
                                }
                              >
                                {filter}
                              </span>
                            ))}
                          </div>
                          <span
                            className="text-[8px] font-semibold"
                            style={{ color: accentColour.hex }}
                          >
                            Clear
                          </span>
                        </div>

                        <section className="px-4 pt-2">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-[10px] font-bold">Today</h4>
                            <span className="text-[7px] opacity-45">10 Dec</span>
                          </div>

                          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/75">
                            {notificationRows.map((item, index) => (
                              <div
                                key={item.name}
                                className={`flex items-center gap-2 px-2.5 py-3 ${index !== 2 ? 'border-b border-slate-100' : ''
                                  }`}
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-9 w-9 shrink-0 rounded-lg object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[8px] font-bold">{item.name}</p>
                                  <p className="mt-0.5 text-[7px] opacity-65">
                                    {item.message}
                                  </p>
                                  <p className="mt-1 text-[7px] opacity-40">
                                    {item.time}
                                  </p>
                                </div>
                                {item.unread && (
                                  <span
                                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: primaryColour.hex }}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="px-4 pt-3">
                          <h4 className="mb-2 text-[10px] font-bold">Earlier</h4>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 rounded-lg bg-white/75 p-2">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs"
                                style={{
                                  backgroundColor: secondaryColour.hex,
                                  color: getTextColour(secondaryColour.hex),
                                }}
                              >
                                ✓
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[8px] font-semibold">
                                  Order confirmed
                                </p>
                                <p className="text-[7px] opacity-45">
                                  Yesterday · 4:30 PM
                                </p>
                              </div>
                              <span className="text-xs opacity-35">›</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-lg bg-white/75 p-2">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs"
                                style={{
                                  backgroundColor: accentColour.hex,
                                  color: getTextColour(accentColour.hex),
                                }}
                              >
                                ✦
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[8px] font-semibold">
                                  Community invitation
                                </p>
                                <p className="text-[7px] opacity-45">
                                  Yesterday · 1:15 PM
                                </p>
                              </div>
                              <span className="text-xs opacity-35">›</span>
                            </div>
                          </div>
                        </section>

                        <div className="mx-4 mb-3 mt-auto flex items-center gap-2 rounded-lg border border-slate-200/70 bg-white/70 p-2.5">
                          <span className="text-sm">⚙</span>
                          <span className="flex-1 text-[8px] font-semibold">
                            Notification settings
                          </span>
                          <span className="text-xs opacity-40">›</span>
                        </div>
                      </>
                    )}

                    {/* Bottom navigation */}
                    <nav className="mt-auto grid grid-cols-4 border-t border-slate-200/70 bg-white px-2 py-2">
                      {navItems.map(([icon, label], index) => (
                        <div
                          key={label}
                          className="flex flex-col items-center gap-0.5"
                        >
                          <span
                            className="text-base"
                            style={{
                              color: index === 1 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {icon}
                          </span>
                          <span
                            className="text-[8px] font-semibold"
                            style={{
                              color: index === 1 ? primaryColour.hex : '#94A3B8',
                            }}
                          >
                            {label}
                          </span>
                        </div>
                      ))}
                    </nav>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }
        





      case 'login-signup': {
        const authOptions = [
          {
            id: '01',
            name: 'Classic Authentication',
            style: 'Familiar · Professional · Balanced',
            layout: 'classic',
          },
          {
            id: '02',
            name: 'Visual Welcome',
            style: 'Expressive · Warm · Image-led',
            layout: 'visual',
          },
          {
            id: '03',
            name: 'Minimal Login',
            style: 'Simple · Clean · Modern',
            layout: 'minimal',
          },
        ];

        return (
          <div className="mx-auto w-full max-w-7xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Mobile Login & Signup Concepts
                </p>
                <p className="text-xs text-slate-500">
                  3 authentication experiences · Equal-height previews
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
                3 OPTIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {authOptions.map((option) => (
                <div
                  key={option.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                >
                  {/* Option heading */}
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {option.id} · {option.name}
                      </p>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        {option.style}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                      MOBILE
                    </span>
                  </div>

                  {/* Equal-height mobile screen */}
                  <div
                    className="mx-auto flex h-[620px] w-full max-w-[330px] flex-col overflow-hidden rounded-[20px] border border-slate-200 shadow-sm"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: text.hex,
                    }}
                  >
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-4 pb-1 pt-2">
                      <span className="text-[8px] font-bold">9:41</span>
                      <span className="text-[8px] font-semibold tracking-wider">
                        ●●● ▰
                      </span>
                    </div>

                    {/* CLASSIC AUTHENTICATION */}
                    {option.layout === 'classic' && (
                      <>
                        <header className="flex items-center justify-between px-4 py-3">
                          <span
                            className="text-base font-extrabold tracking-tight"
                            style={{ color: primaryColour.hex }}
                          >
                            YOUR BRAND.
                          </span>
                          <span className="text-[8px] font-medium opacity-50">
                            Need help?
                          </span>
                        </header>

                        <div className="px-4">
                          <div
                            className="relative flex h-[125px] items-center overflow-hidden rounded-xl p-4"
                            style={{
                              background: `linear-gradient(125deg, ${primaryColour.hex}, ${secondaryColour.hex})`,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            <div className="relative z-10 max-w-[75%]">
                              <p className="text-[7px] font-bold uppercase tracking-widest opacity-75">
                                WELCOME TO YOUR SPACE
                              </p>
                              <h3 className="mt-2 text-xl font-extrabold leading-tight">
                                Your next chapter starts here.
                              </h3>
                              <p className="mt-1 text-[8px] opacity-80">
                                Ideas, people and possibilities.
                              </p>
                            </div>
                            <div className="absolute -right-5 -top-7 h-28 w-28 rounded-full border-[18px] border-white/15" />
                            <div className="absolute bottom-[-25px] right-10 h-20 w-20 rounded-full border-[12px] border-white/10" />
                          </div>
                        </div>

                        <div className="px-4 pt-4">
                          <div className="grid grid-cols-2 rounded-lg bg-white/75 p-1">
                            <div
                              className="rounded-md py-2 text-center text-[9px] font-bold"
                              style={{
                                backgroundColor: primaryColour.hex,
                                color: getTextColour(primaryColour.hex),
                              }}
                            >
                              Log in
                            </div>
                            <div className="py-2 text-center text-[9px] font-semibold opacity-50">
                              Sign up
                            </div>
                          </div>

                          <h3 className="mt-4 text-lg font-extrabold">
                            Welcome back!
                          </h3>
                          <p className="mt-1 text-[8px] opacity-55">
                            Log in to continue where you left off.
                          </p>

                          <div className="mt-4 space-y-3">
                            <div>
                              <label className="mb-1.5 block text-[8px] font-bold">
                                Email address
                              </label>
                              <div className="rounded-lg border border-slate-200 bg-white/80 px-3 py-2.5">
                                <p className="text-[8px] opacity-40">
                                  name@example.com
                                </p>
                              </div>
                            </div>

                            <div>
                              <div className="mb-1.5 flex items-center justify-between">
                                <label className="text-[8px] font-bold">
                                  Password
                                </label>
                                <span
                                  className="text-[7px] font-semibold"
                                  style={{ color: accentColour.hex }}
                                >
                                  Forgot password?
                                </span>
                              </div>
                              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white/80 px-3 py-2.5">
                                <p className="text-[8px] tracking-widest opacity-40">
                                  ••••••••
                                </p>
                                <span className="text-[9px] opacity-40">◉</span>
                              </div>
                            </div>
                          </div>

                          <button
                            className="mt-4 w-full rounded-lg py-3 text-[9px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            Log in →
                          </button>

                          <div className="my-3 flex items-center gap-2">
                            <div className="h-px flex-1 bg-slate-200" />
                            <span className="text-[7px] opacity-45">
                              OR CONTINUE WITH
                            </span>
                            <div className="h-px flex-1 bg-slate-200" />
                          </div>

                          <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white/70 py-2.5 text-[8px] font-semibold">
                            <span className="font-extrabold">G</span>
                            Continue with Google
                          </button>

                          <p className="pt-3 text-center text-[8px] opacity-55">
                            New here?{' '}
                            <span className="font-bold" style={{ color: accentColour.hex }}>
                              Create an account
                            </span>
                          </p>
                        </div>

                        <p className="mt-auto px-4 pb-3 pt-2 text-center text-[7px] opacity-40">
                          By continuing, you agree to our Terms & Privacy Policy.
                        </p>
                      </>
                    )}

                    {/* VISUAL WELCOME */}
                    {option.layout === 'visual' && (
                      <>
                        <div className="relative h-[245px] shrink-0 overflow-hidden">
                          <img
                            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800"
                            alt="Bright creative workspace"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/10" />
                          <div className="absolute left-4 top-4">
                            <p className="text-base font-extrabold text-white">
                              YOUR BRAND.
                            </p>
                          </div>
                          <div className="absolute bottom-5 left-4 right-4 text-white">
                            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/75">
                              A PLACE TO BEGIN
                            </p>
                            <h3 className="mt-2 text-2xl font-extrabold leading-tight">
                              Make room for what's next.
                            </h3>
                            <p className="mt-2 text-[9px] text-white/80">
                              Your ideas deserve a space of their own.
                            </p>
                          </div>
                        </div>

                        <div className="mx-3 -mt-3 flex-1 rounded-t-2xl bg-white px-4 pb-3 pt-4">
                          <div className="grid grid-cols-2 rounded-lg p-1"
                            style={{ backgroundColor: `${accentColour.hex}20` }}
                          >
                            <div
                              className="rounded-md py-2 text-center text-[9px] font-bold"
                              style={{
                                backgroundColor: primaryColour.hex,
                                color: getTextColour(primaryColour.hex),
                              }}
                            >
                              Log in
                            </div>
                            <div className="py-2 text-center text-[9px] font-semibold text-slate-500">
                              Sign up
                            </div>
                          </div>

                          <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                            Welcome back.
                          </h3>
                          <p className="mt-1 text-[8px] text-slate-500">
                            We're glad you're here again.
                          </p>

                          <div className="mt-3 space-y-2.5">
                            <div>
                              <label className="mb-1 block text-[8px] font-bold text-slate-700">
                                Email address
                              </label>
                              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[8px] text-slate-400">
                                name@example.com
                              </div>
                            </div>
                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label className="text-[8px] font-bold text-slate-700">
                                  Password
                                </label>
                                <span className="text-[7px] font-semibold" style={{ color: accentColour.hex }}>
                                  Forgot password?
                                </span>
                              </div>
                              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[8px] tracking-widest text-slate-400">
                                ••••••••
                              </div>
                            </div>
                          </div>

                          <button
                            className="mt-3 w-full rounded-lg py-2.5 text-[9px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            Continue →
                          </button>

                          <button className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-[8px] font-semibold text-slate-700">
                            <span className="font-extrabold">G</span>
                            Continue with Google
                          </button>

                          <p className="mt-3 text-center text-[8px] text-slate-500">
                            Don't have an account?{' '}
                            <span className="font-bold" style={{ color: accentColour.hex }}>
                              Sign up
                            </span>
                          </p>
                        </div>

                        <p className="pb-3 text-center text-[7px] opacity-45">
                          Terms of Service · Privacy Policy
                        </p>
                      </>
                    )}

                    {/* MINIMAL LOGIN */}
                    {option.layout === 'minimal' && (
                      <>
                        <header className="flex items-center justify-between px-4 py-4">
                          <span
                            className="text-base font-extrabold"
                            style={{ color: primaryColour.hex }}
                          >
                            YOUR BRAND.
                          </span>
                          <span className="text-[8px] opacity-50">Need help?</span>
                        </header>

                        <div className="px-4 pt-3">
                          <div
                            className="relative overflow-hidden rounded-xl p-3"
                            style={{ backgroundColor: secondaryColour.hex }}
                          >
                            <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full border-[16px] border-white/15" />
                            <p
                              className="relative z-10 text-[8px] font-bold uppercase tracking-widest"
                              style={{
                                color: getTextColour(secondaryColour.hex),
                                opacity: 0.65,
                              }}
                            >
                              YOUR JOURNEY STARTS HERE
                            </p>
                            <h3
                              className="relative z-10 mt-2 max-w-[210px] text-xl font-extrabold leading-tight"
                              style={{ color: getTextColour(secondaryColour.hex) }}
                            >
                              Everything begins with a hello.
                            </h3>
                          </div>
                        </div>

                        <div className="px-4 pt-5">
                          <h3 className="text-xl font-extrabold">Sign in</h3>
                          <p className="mt-1 text-[8px] opacity-50">
                            Access your account securely.
                          </p>

                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <div
                              className="rounded-lg py-2 text-center text-[8px] font-bold"
                              style={{
                                backgroundColor: primaryColour.hex,
                                color: getTextColour(primaryColour.hex),
                              }}
                            >
                              Log in
                            </div>
                            <div className="rounded-lg bg-white/70 py-2 text-center text-[8px] font-semibold opacity-55">
                              Sign up
                            </div>
                          </div>

                          <div className="mt-4 space-y-3">
                            <div>
                              <label className="mb-1.5 block text-[8px] font-bold">
                                Email address
                              </label>
                              <div className="rounded-lg border border-slate-200 bg-white/80 px-3 py-3">
                                <p className="text-[8px] opacity-40">
                                  Enter your email
                                </p>
                              </div>
                            </div>

                            <div>
                              <div className="mb-1.5 flex items-center justify-between">
                                <label className="text-[8px] font-bold">
                                  Password
                                </label>
                                <span className="text-[7px] font-semibold" style={{ color: accentColour.hex }}>
                                  Forgot password?
                                </span>
                              </div>
                              <div className="rounded-lg border border-slate-200 bg-white/80 px-3 py-3">
                                <p className="text-[8px] tracking-widest opacity-40">
                                  ••••••••
                                </p>
                              </div>
                            </div>
                          </div>

                          <button
                            className="mt-4 w-full rounded-lg py-3 text-[9px] font-bold"
                            style={{
                              backgroundColor: primaryColour.hex,
                              color: getTextColour(primaryColour.hex),
                            }}
                          >
                            Sign in →
                          </button>

                          <div className="my-4 flex items-center gap-2">
                            <div className="h-px flex-1 bg-slate-200" />
                            <span className="text-[7px] opacity-45">OR</span>
                            <div className="h-px flex-1 bg-slate-200" />
                          </div>

                          <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white/70 py-2.5 text-[8px] font-semibold">
                            <span className="font-extrabold">G</span>
                            Continue with Google
                          </button>

                          <p className="mt-4 text-center text-[8px] opacity-55">
                            New to us?{' '}
                            <span className="font-bold" style={{ color: accentColour.hex }}>
                              Create an account
                            </span>
                          </p>
                        </div>

                        <div className="mx-4 mb-3 mt-auto rounded-lg p-2.5"
                          style={{ backgroundColor: `${accentColour.hex}25` }}
                        >
                          <p className="text-center text-[7px] font-medium">
                            By continuing, you agree to our Terms & Privacy Policy.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }
        
      default:
        return (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold" style={{ color: '#1E293B' }}>
              Mobile preview not available
            </p>
            <p className="mt-2 text-xs" style={{ color: '#64748B' }}>
              Select one of the available mobile design types.
            </p>
          </div>
        );
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">
          Mobile App Preview
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Preview how your brand colours work across mobile app screens.
        </p>
      </div>

      {renderMobilePreview()}

      <p className="text-center text-[10px] text-slate-400">
        Sample mobile app interface · Smartphone preview
      </p>
    </div>
  );
}