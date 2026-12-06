import { Sparkles, Check } from 'lucide-react';

import type {
  DesignType,
  CombinationShade,
} from '../../services/colour-intelligence/colourCombinationEngine';

type WebsiteStudioProps = {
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

export default function WebsiteStudio({
  designType,
  primaryColour,
  secondaryColour,
  accentColour,
  supportingColour,
  additionalColour,
  text,
}: WebsiteStudioProps) {

  function renderWebsitePreview() {
    switch (designType) {

      case 'home-page':
        return (
          <div className="h-[480px] overflow-y-auto overflow-x-hidden rounded-xl bg-white text-sm"
            style={{ scrollbarWidth: 'thin' }}>

            {/* ANNOUNCEMENT BAR */}
            <div
              className="px-4 py-2.5 text-center text-[10px] font-semibold tracking-wider"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹999 · SHOP NOW
            </div>

            {/* NAVIGATION */}
            <header
              className="sticky top-0 z-20 border-b bg-white/95 px-5 py-4 backdrop-blur-md sm:px-8"
              style={{ borderColor: `${supportingColour.hex}80` }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-extrabold tracking-[0.12em]"
                    style={{ color: primaryColour.hex }}>
                    ATELIER
                  </h3>
                  <p className="text-[8px] tracking-[0.25em]"
                    style={{ color: text.hex }}>
                    OBJECTS WITH PURPOSE
                  </p>
                </div>

                <nav className="hidden items-center gap-7 text-xs font-medium lg:flex"
                  style={{ color: text.hex }}>
                  <span>Home</span>
                  <span>Shop</span>
                  <span>Collections</span>
                  <span>Our Story</span>
                  <span>Journal</span>
                </nav>

                <div className="flex items-center gap-4 text-sm"
                  style={{ color: primaryColour.hex }}>
                  <span>⌕</span>
                  <span>♡</span>
                  <span>♧</span>
                  <span className="hidden text-[10px] font-semibold sm:inline">BAG (0)</span>
                </div>
              </div>

              <nav className="mt-3 flex gap-5 overflow-x-auto text-[10px] font-medium lg:hidden"
                style={{ color: text.hex }}>
                <span>Home</span>
                <span>Shop</span>
                <span>Collections</span>
                <span>Our Story</span>
                <span>Journal</span>
              </nav>
            </header>

            {/* HERO */}
            <section className="relative grid min-h-[390px] overflow-hidden sm:min-h-[450px] lg:grid-cols-2">
              <div
                className="flex flex-col items-start justify-center px-7 py-12 sm:px-12 lg:px-14"
                style={{ backgroundColor: supportingColour.hex }}
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.25em]"
                  style={{ color: getTextColour(supportingColour.hex) }}>
                  THE NEW SEASON COLLECTION
                </p>

                <h1 className="mt-5 max-w-lg text-4xl font-extrabold leading-[1.12] sm:text-5xl"
                  style={{ color: getTextColour(supportingColour.hex) }}>
                  Everyday living, thoughtfully reimagined.
                </h1>

                <p className="mt-5 max-w-sm text-sm leading-7"
                  style={{ color: getTextColour(supportingColour.hex) }}>
                  Discover considered essentials that bring together
                  timeless design, everyday function and lasting quality.
                </p>

                <button
                  type="button"
                  className="mt-7 px-7 py-3.5 text-xs font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  EXPLORE THE COLLECTION →
                </button>

                <p className="mt-5 text-[10px] font-medium"
                  style={{ color: getTextColour(supportingColour.hex) }}>
                  Designed with intention. Made to be lived in.
                </p>
              </div>

              <div className="relative min-h-[280px]">
                <img
                  src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85"
                  alt="Beautiful contemporary living room interior"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute bottom-5 right-5 bg-white/90 px-4 py-3">
                  <p className="text-[9px] font-bold tracking-widest">THE ART OF SLOW LIVING</p>
                  <p className="mt-1 text-[10px]">Discover the collection →</p>
                </div>
              </div>
            </section>

            {/* TRUST BENEFITS */}
            <section className="grid grid-cols-2 gap-5 border-b px-6 py-6 sm:grid-cols-4"
              style={{ borderColor: supportingColour.hex }}>
              {[
                ['✧', 'Thoughtful Design', 'Made with intention'],
                ['◇', 'Premium Quality', 'Details that matter'],
                ['↗', 'Easy Delivery', 'Across India'],
                ['♡', 'Made for You', 'Customer-first service'],
              ].map(([icon, title, detail], index) => (
                <div key={title} className="flex items-center gap-3">
                  <span className="text-xl"
                    style={{ color: index === 1 ? accentColour.hex : primaryColour.hex }}>
                    {icon}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: text.hex }}>{title}</p>
                    <p className="mt-1 text-[9px] opacity-60" style={{ color: text.hex }}>{detail}</p>
                  </div>
                </div>
              ))}
            </section>

            {/* FEATURED COLLECTION */}
            <section className="px-5 py-10 sm:px-8 sm:py-14">
              <div className="mb-7 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] font-bold tracking-[0.25em]"
                    style={{ color: accentColour.hex }}>
                    CURATED FOR EVERYDAY
                  </p>
                  <h2 className="mt-2 text-2xl font-bold sm:text-3xl"
                    style={{ color: text.hex }}>
                    Our favourites
                  </h2>
                  <p className="mt-2 text-xs" style={{ color: text.hex }}>
                    Pieces you'll love having around.
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-bold"
                  style={{ color: primaryColour.hex }}>
                  VIEW ALL →
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  {
                    name: 'The Everyday Edit',
                    price: '₹1,299',
                    image: 'photo-1490312278390-ab64016e0aa9',
                    tag: 'BESTSELLER',
                  },
                  {
                    name: 'Modern Essentials',
                    price: '₹1,899',
                    image: 'photo-1494438639946-1ebd1d20bf85',
                    tag: 'NEW ARRIVAL',
                  },
                  {
                    name: 'The Living Collection',
                    price: '₹999',
                    image: 'photo-1600210492486-724fe5c67fb0',
                    tag: 'POPULAR',
                  },
                  {
                    name: 'Signature Pieces',
                    price: '₹2,499',
                    image: 'photo-1616486338812-3dadae4b4ace',
                    tag: 'EXCLUSIVE',
                  },
                ].map((item) => (
                  <div key={item.name} className="min-w-0">
                    <div className="relative overflow-hidden rounded-lg bg-slate-100">
                      <img
                        src={`https://images.unsplash.com/${item.image}?w=700&q=80`}
                        alt={item.name}
                        className="aspect-[4/5] w-full object-cover transition duration-500 hover:scale-105"
                      />
                      <span className="absolute left-2 top-2 bg-white/90 px-2 py-1 text-[8px] font-bold tracking-wider">
                        {item.tag}
                      </span>
                      <span className="absolute right-3 top-3 text-lg text-white drop-shadow">♡</span>
                    </div>
                    <h4 className="mt-3 text-xs font-semibold" style={{ color: text.hex }}>
                      {item.name}
                    </h4>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-[10px]" style={{ color: text.hex }}>{item.price}</p>
                      <span className="text-[9px]" style={{ color: accentColour.hex }}>★★★★★</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* EDITORIAL BANNER */}
            <section className="grid overflow-hidden sm:grid-cols-2">
              <div className="relative min-h-[260px]">
                <img
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&q=85"
                  alt="Thoughtfully styled contemporary home"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col items-start justify-center px-7 py-12 sm:px-12"
                style={{
                  backgroundColor: primaryColour.hex,
                  color: getTextColour(primaryColour.hex),
                }}>
                <p className="text-[9px] font-bold tracking-[0.25em]">
                  A DIFFERENT WAY OF LIVING
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight">
                  Less, but better. Always.
                </h2>
                <p className="mt-4 text-xs leading-6 opacity-85">
                  We believe in thoughtful choices, meaningful details
                  and products that make everyday moments feel special.
                </p>
                <button
                  type="button"
                  className="mt-6 border px-6 py-3 text-[10px] font-bold"
                  style={{
                    borderColor: getTextColour(primaryColour.hex),
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  OUR PHILOSOPHY →
                </button>
              </div>
            </section>

            {/* CATEGORY GRID */}
            <section className="px-5 py-10 sm:px-8 sm:py-14">
              <div className="mb-7 text-center">
                <p className="text-[9px] font-bold tracking-[0.25em]"
                  style={{ color: accentColour.hex }}>
                  FIND YOUR STYLE
                </p>
                <h2 className="mt-2 text-2xl font-bold" style={{ color: text.hex }}>
                  Explore by category
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                  ['Living', 'photo-1600210492486-724fe5c67fb0'],
                  ['Interiors', 'photo-1600607687939-ce8a6c25118c'],
                  ['Essentials', 'photo-1494438639946-1ebd1d20bf85'],
                  ['Decor', 'photo-1616486338812-3dadae4b4ace'],
                ].map(([name, image]) => (
                  <div key={name} className="group relative overflow-hidden">
                    <img
                      src={`https://images.unsplash.com/${image}?w=700&q=80`}
                      alt={`${name} collection`}
                      className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-sm font-bold">{name}</h3>
                      <p className="mt-1 text-[9px]">EXPLORE →</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* BRAND STORY */}
            <section className="grid items-center gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-2">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=85"
                  alt="Minimalist interior design"
                  className="aspect-[5/4] w-full rounded-lg object-cover"
                />
                <div className="absolute -bottom-4 -right-3 hidden bg-white p-4 shadow-lg sm:block">
                  <p className="text-2xl font-extrabold" style={{ color: primaryColour.hex }}>01</p>
                  <p className="text-[8px] font-bold tracking-wider" style={{ color: text.hex }}>
                    DESIGN WITH PURPOSE
                  </p>
                </div>
              </div>

              <div className="lg:px-8">
                <p className="text-[9px] font-bold tracking-[0.25em]"
                  style={{ color: accentColour.hex }}>
                  THE STORY BEHIND ATELIER
                </p>
                <h2 className="mt-3 text-3xl font-bold leading-tight"
                  style={{ color: text.hex }}>
                  Good design should feel as good as it looks.
                </h2>
                <p className="mt-4 text-xs leading-7" style={{ color: text.hex }}>
                  We started with a simple idea: create things that bring
                  beauty and purpose into everyday life. Every collection
                  is shaped by thoughtful design, quality materials and
                  a love for the little details.
                </p>
                <p className="mt-3 text-xs leading-7" style={{ color: text.hex }}>
                  Because the spaces we live in and the things we choose
                  should tell a story worth remembering.
                </p>
                <span className="mt-6 inline-block text-[10px] font-bold"
                  style={{ color: primaryColour.hex }}>
                  GET TO KNOW OUR STORY →
                </span>
              </div>
            </section>

            {/* TESTIMONIAL */}
            <section className="px-6 py-12 text-center sm:px-12"
              style={{ backgroundColor: supportingColour.hex }}>
              <p className="text-[9px] font-bold tracking-[0.25em]"
                style={{ color: getTextColour(supportingColour.hex) }}>
                KIND WORDS FROM OUR COMMUNITY
              </p>
              <div className="mt-5 text-xl tracking-widest"
                style={{ color: accentColour.hex }}>
                ★★★★★
              </div>
              <blockquote className="mx-auto mt-4 max-w-2xl text-xl font-semibold leading-relaxed sm:text-2xl"
                style={{ color: getTextColour(supportingColour.hex) }}>
                “Beautifully made, thoughtfully packaged and even better
                in person. Every detail feels considered.”
              </blockquote>
              <p className="mt-5 text-[10px] font-bold tracking-wider"
                style={{ color: getTextColour(supportingColour.hex) }}>
                — A HAPPY CUSTOMER
              </p>
            </section>

            {/* NEWSLETTER */}
            <section className="px-5 py-12 text-center sm:px-8 sm:py-14"
              style={{ backgroundColor: secondaryColour.hex }}>
              <p className="text-[9px] font-bold tracking-[0.25em]"
                style={{ color: getTextColour(secondaryColour.hex) }}>
                NOTES FROM ATELIER
              </p>
              <h2 className="mt-3 text-2xl font-bold"
                style={{ color: getTextColour(secondaryColour.hex) }}>
                Good things, delivered occasionally.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-xs leading-6"
                style={{ color: getTextColour(secondaryColour.hex) }}>
                Get first access to new collections, thoughtful stories
                and a little inspiration for everyday living.
              </p>

              <div className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
                <div className="flex-1 border bg-white px-4 py-3 text-left text-[10px] text-slate-400">
                  Your email address
                </div>
                <button
                  type="button"
                  className="px-6 py-3 text-[10px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  SUBSCRIBE →
                </button>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="px-5 pb-5 pt-10 sm:px-8"
              style={{ backgroundColor: '#F8F8F6' }}>
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                <div className="col-span-2 md:col-span-1">
                  <h3 className="text-xl font-extrabold tracking-widest"
                    style={{ color: primaryColour.hex }}>
                    ATELIER
                  </h3>
                  <p className="mt-3 max-w-xs text-[10px] leading-6"
                    style={{ color: text.hex }}>
                    Thoughtfully designed objects and experiences
                    for a more meaningful everyday.
                  </p>
                  <div className="mt-4 flex gap-4 text-xs font-bold"
                    style={{ color: primaryColour.hex }}>
                    <span>IG</span>
                    <span>FB</span>
                    <span>PIN</span>
                  </div>
                </div>

                {[
                  { title: 'EXPLORE', links: ['Shop All', 'New Arrivals', 'Collections', 'Our Story'] },
                  { title: 'HELP', links: ['Contact', 'FAQs', 'Shipping', 'Returns'] },
                  { title: 'INFORMATION', links: ['Privacy Policy', 'Terms', 'Care Guide', 'Journal'] },
                ].map((group) => (
                  <div key={group.title}>
                    <h4 className="text-[10px] font-bold tracking-wider"
                      style={{ color: text.hex }}>
                      {group.title}
                    </h4>
                    <div className="mt-4 space-y-3">
                      {group.links.map((link) => (
                        <p key={link} className="text-[10px]"
                          style={{ color: text.hex }}>
                          {link}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-9 flex flex-wrap justify-between gap-3 border-t py-5 text-[9px]"
                style={{ borderColor: supportingColour.hex, color: text.hex }}>
                <span>© 2026 ATELIER. ALL RIGHTS RESERVED.</span>
                <span>MADE WITH INTENTION.</span>
              </div>
            </footer>
          </div>
        );


      case 'product-page':
        return (
          <div
            className="h-[480px] space-y-6 overflow-y-auto overflow-x-hidden rounded-xl bg-white p-3 text-sm sm:p-4"
            style={{ scrollbarWidth: 'thin' }}
          >
            {/* ANNOUNCEMENT BAR */}
            <div
              className="-mx-3 -mt-3 px-3 py-2 text-center text-[9px] font-semibold tracking-wider sm:-mx-4 sm:-mt-4"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹999 · SHOP NOW
            </div>

            {/* STORE NAVIGATION */}
            <header
              className="sticky top-0 z-20 -mx-3 flex items-center justify-between gap-3 border-b bg-white/95 px-4 py-3 backdrop-blur-md sm:-mx-4 sm:px-5"
              style={{ borderColor: supportingColour.hex }}
            >
              <div>
                <h3
                  className="text-base font-extrabold tracking-widest"
                  style={{ color: primaryColour.hex }}
                >
                  ATELIER
                </h3>
                <p className="text-[7px] tracking-[0.2em]" style={{ color: text.hex }}>
                  OBJECTS WITH PURPOSE
                </p>
              </div>

              <nav
                className="hidden items-center gap-5 text-[10px] font-medium md:flex"
                style={{ color: text.hex }}
              >
                <span>Home</span>
                <span>Shop</span>
                <span>Collections</span>
                <span>Our Story</span>
                <span>Contact</span>
              </nav>

              <div
                className="flex items-center gap-3 text-sm"
                style={{ color: primaryColour.hex }}
              >
                <span>⌕</span>
                <span>♡</span>
                <span>♧</span>
                <span className="text-[9px] font-semibold">BAG (0)</span>
              </div>
            </header>

            {/* BREADCRUMB */}
            <div className="text-[9px]" style={{ color: text.hex }}>
              Home <span className="mx-1 opacity-40">/</span>
              Shop <span className="mx-1 opacity-40">/</span>
              <span className="font-semibold">Signature Collection</span>
            </div>

            {/* MAIN PRODUCT INFORMATION */}
            <section className="grid items-start gap-5 lg:grid-cols-2">

              {/* PRODUCT GALLERY */}
              <div className="space-y-2">
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900&q=85"
                    alt="Signature product lifestyle photograph"
                    className="aspect-[4/3] w-full object-cover"
                  />

                  <span
                    className="absolute left-3 top-3 rounded-full px-3 py-1.5 text-[8px] font-bold"
                    style={{
                      backgroundColor: accentColour.hex,
                      color: getTextColour(accentColour.hex),
                    }}
                  >
                    BESTSELLER
                  </span>

                  <button
                    type="button"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg"
                    style={{ color: primaryColour.hex }}
                  >
                    ♡
                  </button>

                  <span className="absolute bottom-3 left-3 rounded-md bg-white/90 px-2 py-1 text-[8px] font-semibold">
                    01 / 04
                  </span>
                </div>

                {/* PRODUCT THUMBNAILS */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    'photo-1490312278390-ab64016e0aa9',
                    'photo-1494438639946-1ebd1d20bf85',
                    'photo-1600210492486-724fe5c67fb0',
                    'photo-1616486338812-3dadae4b4ace',
                  ].map((image, index) => (
                    <div
                      key={image}
                      className={`overflow-hidden rounded-lg border-2 ${index === 0 ? 'border-slate-600' : 'border-transparent'
                        }`}
                    >
                      <img
                        src={`https://images.unsplash.com/${image}?w=250&q=75`}
                        alt={`Product view ${index + 1}`}
                        className="aspect-square w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* PRODUCT DETAILS */}
              <div className="flex flex-col">
                <p
                  className="text-[9px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  SIGNATURE COLLECTION
                </p>

                <h1
                  className="mt-2 text-2xl font-extrabold leading-tight"
                  style={{ color: text.hex }}
                >
                  The Signature Product
                </h1>

                <p className="mt-2 text-xs leading-5" style={{ color: text.hex }}>
                  Thoughtfully designed with premium materials and
                  attention to every detail. A timeless addition to
                  your everyday collection.
                </p>

                {/* RATING */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs tracking-widest" style={{ color: accentColour.hex }}>
                    ★★★★★
                  </span>
                  <span className="text-[9px]" style={{ color: text.hex }}>
                    4.8 · 126 customer reviews
                  </span>
                </div>

                {/* PRICE */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xl font-extrabold" style={{ color: primaryColour.hex }}>
                    ₹2,499
                  </span>
                  <span className="text-xs text-slate-400 line-through">₹3,199</span>
                  <span
                    className="rounded px-2 py-1 text-[8px] font-bold"
                    style={{
                      backgroundColor: supportingColour.hex,
                      color: getTextColour(supportingColour.hex),
                    }}
                  >
                    22% OFF
                  </span>
                </div>

                <p className="mt-1 text-[9px]" style={{ color: text.hex }}>
                  Inclusive of all taxes
                </p>

                {/* COLOUR SELECTOR */}
                <div
                  className="mt-4 border-t pt-4"
                  style={{ borderColor: supportingColour.hex }}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold" style={{ color: text.hex }}>
                      Choose a colour
                    </p>
                    <p className="text-[9px]" style={{ color: text.hex }}>
                      Signature
                    </p>
                  </div>

                  <div className="mt-3 flex gap-3">
                    {[primaryColour, secondaryColour, accentColour, supportingColour].map(
                      (colour, index) => (
                        <div
                          key={index}
                          className={`h-8 w-8 rounded-full border-2 p-1 ${index === 0 ? 'border-slate-700' : 'border-transparent'
                            }`}
                        >
                          <div
                            className="h-full w-full rounded-full"
                            style={{ backgroundColor: colour.hex }}
                          />
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* SIZE SELECTOR */}
                <div className="mt-4">
                  <p className="text-[10px] font-bold" style={{ color: text.hex }}>
                    Select size
                  </p>

                  <div className="mt-2 flex gap-2">
                    {['S', 'M', 'L', 'XL'].map((size, index) => (
                      <div
                        key={size}
                        className="flex h-8 w-9 items-center justify-center rounded-md border text-[10px] font-semibold"
                        style={{
                          borderColor: index === 1 ? primaryColour.hex : supportingColour.hex,
                          backgroundColor: index === 1 ? primaryColour.hex : 'transparent',
                          color: index === 1 ? getTextColour(primaryColour.hex) : text.hex,
                        }}
                      >
                        {size}
                      </div>
                    ))}
                  </div>
                </div>

                {/* PURCHASE ACTIONS */}
                <div className="mt-5 grid grid-cols-[85px_1fr] gap-2">
                  <div
                    className="flex items-center justify-between rounded-md border px-2 text-xs"
                    style={{ borderColor: supportingColour.hex, color: text.hex }}
                  >
                    <span>−</span>
                    <span>1</span>
                    <span>+</span>
                  </div>

                  <button
                    type="button"
                    className="rounded-md px-3 py-3 text-[10px] font-bold"
                    style={{
                      backgroundColor: primaryColour.hex,
                      color: getTextColour(primaryColour.hex),
                    }}
                  >
                    ADD TO CART
                  </button>
                </div>

                <button
                  type="button"
                  className="mt-2 w-full rounded-md border px-3 py-3 text-[10px] font-bold"
                  style={{
                    borderColor: primaryColour.hex,
                    color: primaryColour.hex,
                  }}
                >
                  BUY NOW
                </button>

                {/* DELIVERY INFORMATION */}
                <div
                  className="mt-5 space-y-3 border-t pt-4"
                  style={{ borderColor: supportingColour.hex }}
                >
                  {[
                    ['↗', 'Free Delivery', 'On orders above ₹999'],
                    ['↩', 'Easy Returns', 'Hassle-free 7-day returns'],
                    ['◇', 'Secure Payments', 'Safe checkout experience'],
                  ].map(([icon, title, description]) => (
                    <div key={title} className="flex items-center gap-3">
                      <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs"
                        style={{
                          backgroundColor: supportingColour.hex,
                          color: getTextColour(supportingColour.hex),
                        }}
                      >
                        {icon}
                      </div>
                      <div>
                        <p className="text-[9px] font-bold" style={{ color: text.hex }}>
                          {title}
                        </p>
                        <p className="mt-0.5 text-[8px]" style={{ color: text.hex }}>
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* PRODUCT DESCRIPTION */}
            <section
              className="grid gap-5 rounded-xl p-5 sm:grid-cols-2"
              style={{ backgroundColor: supportingColour.hex }}
            >
              <div>
                <p
                  className="text-[9px] font-bold tracking-[0.2em]"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  THE DETAILS
                </p>

                <h2
                  className="mt-2 text-xl font-bold"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  Designed around the details.
                </h2>

                <p
                  className="mt-3 text-[10px] leading-6"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  Every element has been carefully considered to create
                  a product that combines thoughtful design, everyday
                  functionality and lasting quality.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  ['Premium Materials', 'Carefully selected materials and refined finishing.'],
                  ['Thoughtful Design', 'Created to balance appearance and functionality.'],
                  ['Made to Last', 'Designed with quality and durability in mind.'],
                ].map(([title, description]) => (
                  <div
                    key={title}
                    className="border-b pb-3 last:border-0"
                    style={{ borderColor: `${getTextColour(supportingColour.hex)}30` }}
                  >
                    <h4
                      className="text-[10px] font-bold"
                      style={{ color: getTextColour(supportingColour.hex) }}
                    >
                      {title}
                    </h4>
                    <p
                      className="mt-1 text-[9px] leading-5"
                      style={{ color: getTextColour(supportingColour.hex) }}
                    >
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* PRODUCT HIGHLIGHTS */}
            <section>
              <div className="text-center">
                <p
                  className="text-[9px] font-bold tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  WHY YOU'LL LOVE IT
                </p>

                <h2 className="mt-2 text-xl font-bold" style={{ color: text.hex }}>
                  The little things make a difference.
                </h2>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    title: 'Quality First',
                    description: 'Carefully selected materials and thoughtful craftsmanship.',
                    colour: primaryColour,
                  },
                  {
                    title: 'Made for Everyday',
                    description: 'A versatile design that fits effortlessly into your routine.',
                    colour: secondaryColour,
                  },
                  {
                    title: 'A Signature Look',
                    description: 'Distinctive details that make it feel uniquely yours.',
                    colour: accentColour,
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg p-4"
                    style={{ backgroundColor: item.colour.hex }}
                  >
                    <Sparkles
                      size={22}
                      style={{ color: getTextColour(item.colour.hex) }}
                    />

                    <h3
                      className="mt-3 text-[10px] font-bold"
                      style={{ color: getTextColour(item.colour.hex) }}
                    >
                      {item.title}
                    </h3>

                    <p
                      className="mt-2 text-[9px] leading-5"
                      style={{ color: getTextColour(item.colour.hex) }}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* CUSTOMER REVIEWS */}
            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p
                    className="text-[9px] font-bold tracking-[0.2em]"
                    style={{ color: accentColour.hex }}
                  >
                    CUSTOMER LOVE
                  </p>

                  <h2 className="mt-2 text-xl font-bold" style={{ color: text.hex }}>
                    What customers say
                  </h2>
                </div>

                <span className="text-xs font-semibold" style={{ color: primaryColour.hex }}>
                  ★ 4.8 / 5
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    name: 'A happy customer',
                    review: 'Beautifully designed and even better in person. The attention to detail is impressive.',
                  },
                  {
                    name: 'Verified buyer',
                    review: 'A wonderful experience from ordering to delivery. Definitely worth recommending.',
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="rounded-lg border p-4"
                    style={{ borderColor: supportingColour.hex }}
                  >
                    <p className="text-xs tracking-widest" style={{ color: accentColour.hex }}>
                      ★★★★★
                    </p>

                    <p className="mt-3 text-[10px] leading-6" style={{ color: text.hex }}>
                      "{item.review}"
                    </p>

                    <p className="mt-3 text-[9px] font-bold" style={{ color: primaryColour.hex }}>
                      {item.name}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* RELATED PRODUCTS */}
            <section>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p
                    className="text-[9px] font-bold tracking-[0.2em]"
                    style={{ color: accentColour.hex }}
                  >
                    YOU MAY ALSO LIKE
                  </p>

                  <h2 className="mt-2 text-xl font-bold" style={{ color: text.hex }}>
                    Explore More
                  </h2>
                </div>

                <span className="text-[9px] font-semibold" style={{ color: primaryColour.hex }}>
                  VIEW ALL →
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    name: 'Everyday Essential',
                    price: '₹1,299',
                    image: 'photo-1490312278390-ab64016e0aa9',
                  },
                  {
                    name: 'Signature Select',
                    price: '₹1,899',
                    image: 'photo-1494438639946-1ebd1d20bf85',
                  },
                  {
                    name: 'Modern Classic',
                    price: '₹999',
                    image: 'photo-1600210492486-724fe5c67fb0',
                  },
                  {
                    name: 'Premium Edition',
                    price: '₹2,499',
                    image: 'photo-1616486338812-3dadae4b4ace',
                  },
                ].map((item) => (
                  <div key={item.name} className="min-w-0">
                    <div className="overflow-hidden rounded-lg">
                      <img
                        src={`https://images.unsplash.com/${item.image}?w=500&q=80`}
                        alt={item.name}
                        className="aspect-[4/5] w-full object-cover"
                      />
                    </div>

                    <h4 className="mt-2 text-[10px] font-semibold" style={{ color: text.hex }}>
                      {item.name}
                    </h4>

                    <p className="mt-1 text-[9px]" style={{ color: primaryColour.hex }}>
                      {item.price}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* NEWSLETTER */}
            <section
              className="rounded-xl px-5 py-7 text-center"
              style={{ backgroundColor: secondaryColour.hex }}
            >
              <p
                className="text-[9px] font-bold tracking-[0.2em]"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                NOTES FROM ATELIER
              </p>

              <h2
                className="mt-2 text-lg font-bold"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                Stay inspired.
              </h2>

              <p
                className="mx-auto mt-2 max-w-sm text-[9px] leading-5"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                Get updates on new collections, special offers and more.
              </p>

              <div className="mx-auto mt-4 flex max-w-sm gap-2">
                <div className="min-w-0 flex-1 rounded-md bg-white px-3 py-2.5 text-left text-[9px] text-slate-400">
                  Email address
                </div>

                <button
                  type="button"
                  className="rounded-md px-4 py-2 text-[9px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  JOIN →
                </button>
              </div>
            </section>

            {/* FOOTER */}
            <footer
              className="-mx-3 px-4 pb-4 pt-6 sm:-mx-4 sm:px-5"
              style={{ backgroundColor: '#F8F8F6' }}
            >
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                <div className="col-span-2 sm:col-span-1">
                  <h3
                    className="text-lg font-extrabold tracking-widest"
                    style={{ color: primaryColour.hex }}
                  >
                    ATELIER
                  </h3>

                  <p className="mt-2 max-w-xs text-[9px] leading-5" style={{ color: text.hex }}>
                    Thoughtfully designed products and experiences for everyday living.
                  </p>
                </div>

                {[
                  { title: 'EXPLORE', links: ['Shop All', 'New Arrivals', 'Collections'] },
                  { title: 'SUPPORT', links: ['Contact', 'FAQs', 'Returns'] },
                  { title: 'CONNECT', links: ['Instagram', 'Facebook', 'Pinterest'] },
                ].map((group) => (
                  <div key={group.title}>
                    <h4
                      className="text-[9px] font-bold tracking-wider"
                      style={{ color: text.hex }}
                    >
                      {group.title}
                    </h4>

                    <div className="mt-3 space-y-2">
                      {group.links.map((link) => (
                        <p key={link} className="text-[9px]" style={{ color: text.hex }}>
                          {link}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="mt-6 border-t pt-4 text-center text-[8px]"
                style={{ borderColor: supportingColour.hex, color: text.hex }}
              >
                © 2026 ATELIER. ALL RIGHTS RESERVED.
              </div>
            </footer>
          </div>
        );


      case 'gallery-page':
        return (
          <div
            className="h-[480px] space-y-6 overflow-y-auto overflow-x-hidden rounded-xl bg-white p-3 text-sm sm:p-4"
            style={{ scrollbarWidth: 'thin' }}
          >
            {/* ANNOUNCEMENT BAR */}
            <div
              className="-mx-3 -mt-3 px-3 py-2 text-center text-[9px] font-semibold tracking-wider sm:-mx-4 sm:-mt-4"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              EXPLORE OUR WORLD · DISCOVER SOMETHING NEW
            </div>

            {/* NAVIGATION */}
            <header
              className="sticky top-0 z-20 -mx-3 flex items-center justify-between gap-3 border-b bg-white/95 px-4 py-3 backdrop-blur-md sm:-mx-4 sm:px-5"
              style={{ borderColor: supportingColour.hex }}
            >
              <div>
                <h3
                  className="text-base font-extrabold tracking-widest"
                  style={{ color: primaryColour.hex }}
                >
                  ATELIER
                </h3>
                <p className="text-[7px] tracking-[0.2em]" style={{ color: text.hex }}>
                  STORIES IN EVERY DETAIL
                </p>
              </div>

              <nav
                className="hidden items-center gap-5 text-[10px] font-medium md:flex"
                style={{ color: text.hex }}
              >
                <span>Home</span>
                <span>Collections</span>
                <span>Gallery</span>
                <span>About</span>
                <span>Contact</span>
              </nav>

              <div
                className="flex items-center gap-3 text-sm"
                style={{ color: primaryColour.hex }}
              >
                <span>⌕</span>
                <span>♡</span>
                <span className="text-[9px] font-semibold">MENU</span>
              </div>
            </header>

            {/* PAGE INTRODUCTION */}
            <section className="px-2 py-5 text-center sm:px-6">
              <p
                className="text-[9px] font-bold tracking-[0.25em]"
                style={{ color: accentColour.hex }}
              >
                A VISUAL JOURNEY
              </p>

              <h1
                className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl"
                style={{ color: text.hex }}
              >
                Ideas worth exploring.
                <span style={{ color: primaryColour.hex }}>
                  {' '}Stories worth sharing.
                </span>
              </h1>

              <p
                className="mx-auto mt-3 max-w-lg text-[10px] leading-6 sm:text-xs"
                style={{ color: text.hex }}
              >
                Discover our world through a collection of products,
                creative moments, inspiring spaces and thoughtful details.
              </p>

              <button
                type="button"
                className="mt-5 rounded-md px-5 py-2.5 text-[9px] font-bold"
                style={{
                  backgroundColor: primaryColour.hex,
                  color: getTextColour(primaryColour.hex),
                }}
              >
                EXPLORE THE GALLERY →
              </button>
            </section>

            {/* CATEGORY FILTERS */}
            <section className="flex gap-2 overflow-x-auto pb-1">
              {[
                'All Projects',
                'Collections',
                'Lifestyle',
                'Products',
                'Behind the Scenes',
              ].map((item, index) => (
                <span
                  key={item}
                  className="shrink-0 rounded-full px-3 py-2 text-[8px] font-semibold"
                  style={{
                    backgroundColor: index === 0 ? primaryColour.hex : supportingColour.hex,
                    color: getTextColour(index === 0 ? primaryColour.hex : supportingColour.hex),
                  }}
                >
                  {item}
                </span>
              ))}
            </section>

            {/* FEATURED GALLERY STORY */}
            <section className="grid overflow-hidden rounded-xl lg:grid-cols-5">
              <div className="relative min-h-[190px] lg:col-span-3">
                <img
                  src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&q=85"
                  alt="Beautiful contemporary interior collection"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 text-white">
                  <p className="text-[8px] font-bold tracking-[0.2em]">
                    FEATURED COLLECTION
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    The Art of Living
                  </h2>
                </div>

                <span
                  className="absolute right-3 top-3 rounded-full px-3 py-1 text-[8px] font-bold"
                  style={{
                    backgroundColor: accentColour.hex,
                    color: getTextColour(accentColour.hex),
                  }}
                >
                  EDITOR'S PICK
                </span>
              </div>

              <div
                className="flex flex-col justify-center p-5 lg:col-span-2"
                style={{ backgroundColor: supportingColour.hex }}
              >
                <p
                  className="text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  OUR LATEST STORY
                </p>

                <h2
                  className="mt-3 text-xl font-extrabold leading-tight"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  A closer look at what inspires us.
                </h2>

                <p
                  className="mt-3 text-[10px] leading-5"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  Explore the ideas, details and creative choices
                  behind our latest collection.
                </p>

                <span
                  className="mt-4 text-[9px] font-bold"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  DISCOVER THE STORY →
                </span>
              </div>
            </section>

            {/* GALLERY GRID */}
            <section>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p
                    className="text-[8px] font-bold tracking-[0.2em]"
                    style={{ color: accentColour.hex }}
                  >
                    THE COLLECTION
                  </p>

                  <h2 className="mt-1 text-xl font-bold" style={{ color: text.hex }}>
                    Explore the Gallery
                  </h2>

                  <p className="mt-1 text-[9px]" style={{ color: text.hex }}>
                    A selection of moments, details and ideas.
                  </p>
                </div>

                <span
                  className="shrink-0 text-[9px] font-bold"
                  style={{ color: primaryColour.hex }}
                >
                  VIEW ALL →
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {/* TALL IMAGE */}
                <div className="space-y-2 md:row-span-2">
                  <div className="relative overflow-hidden rounded-lg">
                    <img
                      src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&q=85"
                      alt="Signature interior collection"
                      className="aspect-[3/4] w-full object-cover md:aspect-auto md:h-[350px]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <span className="absolute bottom-3 left-3 text-[9px] font-bold text-white">
                      SIGNATURE COLLECTION
                    </span>
                  </div>
                  <h4 className="text-[10px] font-bold" style={{ color: text.hex }}>
                    Spaces with Character
                  </h4>
                  <p className="text-[8px]" style={{ color: text.hex }}>
                    A closer look at our identity.
                  </p>
                </div>

                {/* IMAGE 2 */}
                <div className="space-y-2">
                  <img
                    src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=600&q=80"
                    alt="Carefully styled lifestyle objects"
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <h4 className="text-[10px] font-bold" style={{ color: text.hex }}>
                    Everyday Moments
                  </h4>
                  <p className="text-[8px]" style={{ color: text.hex }}>
                    Inspiration in little things.
                  </p>
                </div>

                {/* IMAGE 3 */}
                <div className="space-y-2">
                  <img
                    src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=600&q=80"
                    alt="Creative product styling"
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <h4 className="text-[10px] font-bold" style={{ color: text.hex }}>
                    Creative Details
                  </h4>
                  <p className="text-[8px]" style={{ color: text.hex }}>
                    Thoughtful design choices.
                  </p>
                </div>

                {/* WIDE IMAGE */}
                <div className="space-y-2 md:col-span-2">
                  <img
                    src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000&q=85"
                    alt="Minimalist architectural interior"
                    className="aspect-[2/1] w-full rounded-lg object-cover"
                  />
                  <h4 className="text-[10px] font-bold" style={{ color: text.hex }}>
                    The Art of Simplicity
                  </h4>
                  <p className="text-[8px]" style={{ color: text.hex }}>
                    Discover the beauty of considered design.
                  </p>
                </div>

                {/* IMAGE 5 */}
                <div className="space-y-2">
                  <img
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80"
                    alt="New interior design perspective"
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <h4 className="text-[10px] font-bold" style={{ color: text.hex }}>
                    New Perspectives
                  </h4>
                  <p className="text-[8px]" style={{ color: text.hex }}>
                    Fresh ideas and inspiration.
                  </p>
                </div>

                {/* IMAGE 6 */}
                <div className="space-y-2">
                  <img
                    src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80"
                    alt="Behind the scenes creative process"
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <h4 className="text-[10px] font-bold" style={{ color: text.hex }}>
                    Behind the Scenes
                  </h4>
                  <p className="text-[8px]" style={{ color: text.hex }}>
                    A glimpse into our process.
                  </p>
                </div>
              </div>

              <div className="mt-5 text-center">
                <button
                  type="button"
                  className="rounded-md border px-5 py-2.5 text-[9px] font-bold"
                  style={{
                    borderColor: primaryColour.hex,
                    color: primaryColour.hex,
                  }}
                >
                  LOAD MORE PROJECTS
                </button>
              </div>
            </section>

            {/* BRAND STORY BANNER */}
            <section className="grid overflow-hidden rounded-xl sm:grid-cols-2">
              <div className="relative min-h-[180px]">
                <img
                  src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900&q=85"
                  alt="Beautifully designed living space"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div
                className="flex flex-col justify-center p-5"
                style={{ backgroundColor: primaryColour.hex }}
              >
                <p
                  className="text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  BEHIND THE BRAND
                </p>

                <h2
                  className="mt-3 text-xl font-extrabold"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  Every detail has a story.
                </h2>

                <p
                  className="mt-3 text-[10px] leading-5"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  Get to know the thinking, creativity and passion
                  that shape everything we create.
                </p>

                <span
                  className="mt-4 text-[9px] font-bold"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  DISCOVER OUR STORY →
                </span>
              </div>
            </section>

            {/* FEATURED COLLECTIONS */}
            <section>
              <div className="text-center">
                <p
                  className="text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  MORE TO DISCOVER
                </p>

                <h2 className="mt-2 text-xl font-bold" style={{ color: text.hex }}>
                  Explore Our Collections
                </h2>

                <p className="mt-2 text-[9px]" style={{ color: text.hex }}>
                  Find inspiration across our creative worlds.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  {
                    title: 'The Essentials',
                    description: 'The pieces that define us.',
                    image: 'photo-1494438639946-1ebd1d20bf85',
                    colour: primaryColour,
                  },
                  {
                    title: 'New Perspectives',
                    description: 'Fresh ideas and directions.',
                    image: 'photo-1600210492486-724fe5c67fb0',
                    colour: secondaryColour,
                  },
                  {
                    title: 'Signature Edit',
                    description: 'Our most loved creations.',
                    image: 'photo-1616486338812-3dadae4b4ace',
                    colour: accentColour,
                  },
                ].map((item) => (
                  <div key={item.title} className="min-w-0">
                    <div className="relative overflow-hidden rounded-lg">
                      <img
                        src={`https://images.unsplash.com/${item.image}?w=500&q=80`}
                        alt={item.title}
                        className="aspect-[4/5] w-full object-cover"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-1"
                        style={{ backgroundColor: item.colour.hex }}
                      />
                    </div>

                    <h3 className="mt-2 text-[9px] font-bold" style={{ color: text.hex }}>
                      {item.title}
                    </h3>

                    <p className="mt-1 text-[8px] leading-4" style={{ color: text.hex }}>
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* COLOUR PALETTE IN ACTION */}
            <section
              className="overflow-hidden rounded-xl p-5"
              style={{ backgroundColor: supportingColour.hex }}
            >
              <p
                className="text-[8px] font-bold tracking-[0.2em]"
                style={{ color: getTextColour(supportingColour.hex) }}
              >
                DESIGN LANGUAGE
              </p>

              <h2
                className="mt-2 text-xl font-bold"
                style={{ color: getTextColour(supportingColour.hex) }}
              >
                A visual identity, brought together.
              </h2>

              <p
                className="mt-2 text-[9px] leading-5"
                style={{ color: getTextColour(supportingColour.hex) }}
              >
                See how the brand's colours work together across
                backgrounds, typography, buttons and visual elements.
              </p>

              <div className="mt-4 grid grid-cols-5 gap-1.5">
                {[
                  primaryColour,
                  secondaryColour,
                  accentColour,
                  supportingColour,
                  additionalColour,
                ].map((colour, index) => (
                  <div key={index}>
                    <div
                      className="h-12 rounded-md border border-black/5"
                      style={{ backgroundColor: colour.hex }}
                    />
                    <p
                      className="mt-1 text-center text-[7px] font-semibold"
                      style={{ color: getTextColour(supportingColour.hex) }}
                    >
                      {colour.hex}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span
                  className="rounded-md px-4 py-2 text-[8px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  PRIMARY BUTTON
                </span>

                <span
                  className="rounded-md border px-4 py-2 text-[8px] font-bold"
                  style={{
                    borderColor: getTextColour(supportingColour.hex),
                    color: getTextColour(supportingColour.hex),
                  }}
                >
                  SECONDARY BUTTON
                </span>
              </div>
            </section>

            {/* NEWSLETTER */}
            <section
              className="rounded-xl px-5 py-7 text-center"
              style={{ backgroundColor: secondaryColour.hex }}
            >
              <p
                className="text-[8px] font-bold tracking-[0.2em]"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                STAY INSPIRED
              </p>

              <h2
                className="mt-2 text-xl font-bold"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                A little inspiration in your inbox.
              </h2>

              <p
                className="mx-auto mt-2 max-w-sm text-[9px] leading-5"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                Discover new collections, creative ideas and stories from our world.
              </p>

              <div className="mx-auto mt-4 flex max-w-sm gap-2">
                <div className="min-w-0 flex-1 rounded-md bg-white px-3 py-2.5 text-left text-[9px] text-slate-400">
                  Your email address
                </div>

                <button
                  type="button"
                  className="rounded-md px-4 py-2 text-[9px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  SUBSCRIBE
                </button>
              </div>
            </section>

            {/* FOOTER */}
            <footer
              className="-mx-3 px-4 pb-4 pt-6 sm:-mx-4 sm:px-5"
              style={{ backgroundColor: '#F8F8F6' }}
            >
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                <div className="col-span-2 sm:col-span-1">
                  <h3
                    className="text-lg font-extrabold tracking-widest"
                    style={{ color: primaryColour.hex }}
                  >
                    ATELIER
                  </h3>

                  <p className="mt-2 max-w-xs text-[9px] leading-5" style={{ color: text.hex }}>
                    A collection of ideas, stories and experiences created to inspire.
                  </p>
                </div>

                {[
                  { title: 'EXPLORE', links: ['Home', 'Gallery', 'Collections', 'About'] },
                  { title: 'INFORMATION', links: ['Contact', 'FAQs', 'Privacy Policy'] },
                  { title: 'CONNECT', links: ['Instagram', 'Facebook', 'Pinterest'] },
                ].map((group) => (
                  <div key={group.title}>
                    <h4
                      className="text-[9px] font-bold tracking-wider"
                      style={{ color: text.hex }}
                    >
                      {group.title}
                    </h4>

                    <div className="mt-3 space-y-2">
                      {group.links.map((link) => (
                        <p key={link} className="text-[9px]" style={{ color: text.hex }}>
                          {link}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="mt-6 border-t pt-4 text-center text-[8px]"
                style={{ borderColor: supportingColour.hex, color: text.hex }}
              >
                © 2026 ATELIER. ALL RIGHTS RESERVED.
              </div>
            </footer>
          </div>
        );


      case 'pricing-page':
        return (
          <div
            className="h-[480px] space-y-6 overflow-y-auto overflow-x-hidden rounded-xl bg-white p-3 text-sm sm:p-4"
            style={{ scrollbarWidth: 'thin' }}
          >
            {/* ANNOUNCEMENT BAR */}
            <div
              className="-mx-3 -mt-3 px-3 py-2 text-center text-[9px] font-semibold tracking-wider sm:-mx-4 sm:-mt-4"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              SPECIAL LAUNCH OFFER · SAVE 20% WITH AN ANNUAL PLAN
            </div>

            {/* NAVIGATION */}
            <header
              className="sticky top-0 z-20 -mx-3 flex items-center justify-between gap-3 border-b bg-white/95 px-4 py-3 backdrop-blur-md sm:-mx-4 sm:px-5"
              style={{ borderColor: supportingColour.hex }}
            >
              <div>
                <h3
                  className="text-base font-extrabold tracking-widest"
                  style={{ color: primaryColour.hex }}
                >
                  NEXORA
                </h3>
                <p className="text-[7px] tracking-[0.2em]" style={{ color: text.hex }}>
                  WORK SMARTER. GROW FASTER.
                </p>
              </div>

              <nav
                className="hidden items-center gap-5 text-[10px] font-medium md:flex"
                style={{ color: text.hex }}
              >
                <span>Product</span>
                <span>Features</span>
                <span>Solutions</span>
                <span>Pricing</span>
                <span>Resources</span>
              </nav>

              <div className="flex items-center gap-3">
                <span className="text-[9px] font-semibold" style={{ color: text.hex }}>
                  Log in
                </span>

                <span
                  className="rounded-md px-3 py-2 text-[9px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  Get Started
                </span>
              </div>
            </header>

            {/* PRICING INTRODUCTION */}
            <section className="px-2 py-4 text-center sm:px-6">
              <span
                className="inline-flex rounded-full px-3 py-1.5 text-[8px] font-bold"
                style={{
                  backgroundColor: supportingColour.hex,
                  color: getTextColour(supportingColour.hex),
                }}
              >
                SIMPLE, TRANSPARENT PRICING
              </span>

              <h1
                className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl"
                style={{ color: text.hex }}
              >
                Plans that grow with
                <span style={{ color: primaryColour.hex }}> your ambition.</span>
              </h1>

              <p
                className="mx-auto mt-3 max-w-lg text-[10px] leading-6 sm:text-xs"
                style={{ color: text.hex }}
              >
                Everything you need to bring your ideas to life.
                Choose the right plan for where you are today.
              </p>

              {/* BILLING SELECTOR */}
              <div
                className="mt-5 inline-flex items-center gap-2 rounded-lg border p-1"
                style={{ borderColor: supportingColour.hex }}
              >
                <span
                  className="rounded-md px-4 py-2 text-[9px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  Monthly
                </span>

                <span className="px-3 text-[9px] font-semibold" style={{ color: text.hex }}>
                  Yearly
                </span>

                <span
                  className="rounded-md px-2 py-1 text-[8px] font-bold"
                  style={{
                    backgroundColor: accentColour.hex,
                    color: getTextColour(accentColour.hex),
                  }}
                >
                  -20%
                </span>
              </div>
            </section>

            {/* PRICING PLANS */}
            <section>
              <div className="grid items-stretch gap-3 md:grid-cols-3">
                {[
                  {
                    name: 'Starter',
                    description: 'For individuals getting started.',
                    price: '499',
                    period: '/month',
                    features: [
                      'Up to 3 projects',
                      'Essential tools',
                      'Basic analytics',
                      'Email support',
                    ],
                    colour: supportingColour,
                    featured: false,
                    button: 'Start for Free',
                  },
                  {
                    name: 'Professional',
                    description: 'For teams ready to grow.',
                    price: '999',
                    period: '/month',
                    features: [
                      'Unlimited projects',
                      'Advanced analytics',
                      'Team collaboration',
                      'Priority support',
                    ],
                    colour: primaryColour,
                    featured: true,
                    button: 'Choose Professional',
                  },
                  {
                    name: 'Business',
                    description: 'For ambitious growing businesses.',
                    price: '1,999',
                    period: '/month',
                    features: [
                      'Everything in Pro',
                      'Custom integrations',
                      'Advanced reporting',
                      'Dedicated support',
                    ],
                    colour: secondaryColour,
                    featured: false,
                    button: 'Contact Sales',
                  },
                ].map((plan) => (
                  <div
                    key={plan.name}
                    className="relative flex flex-col rounded-xl border p-4"
                    style={{
                      backgroundColor: plan.featured ? plan.colour.hex : '#FFFFFF',
                      borderColor: plan.featured ? plan.colour.hex : supportingColour.hex,
                      boxShadow: plan.featured ? `0 8px 24px ${plan.colour.hex}30` : 'none',
                    }}
                  >
                    {plan.featured && (
                      <span
                        className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[7px] font-bold tracking-wider"
                        style={{
                          backgroundColor: accentColour.hex,
                          color: getTextColour(accentColour.hex),
                        }}
                      >
                        MOST POPULAR
                      </span>
                    )}

                    <div>
                      <h3
                        className="text-sm font-bold"
                        style={{
                          color: plan.featured
                            ? getTextColour(plan.colour.hex)
                            : text.hex,
                        }}
                      >
                        {plan.name}
                      </h3>

                      <p
                        className="mt-1 text-[9px] leading-4"
                        style={{
                          color: plan.featured
                            ? getTextColour(plan.colour.hex)
                            : text.hex,
                        }}
                      >
                        {plan.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-baseline gap-1">
                      <span
                        className="text-xs font-bold"
                        style={{
                          color: plan.featured
                            ? getTextColour(plan.colour.hex)
                            : text.hex,
                        }}
                      >
                        ₹
                      </span>

                      <span
                        className="text-3xl font-extrabold"
                        style={{
                          color: plan.featured
                            ? getTextColour(plan.colour.hex)
                            : text.hex,
                        }}
                      >
                        {plan.price}
                      </span>

                      <span
                        className="text-[8px]"
                        style={{
                          color: plan.featured
                            ? getTextColour(plan.colour.hex)
                            : text.hex,
                        }}
                      >
                        {plan.period}
                      </span>
                    </div>

                    <p
                      className="mt-1 text-[8px]"
                      style={{
                        color: plan.featured
                          ? getTextColour(plan.colour.hex)
                          : text.hex,
                      }}
                    >
                      Billed monthly · Cancel anytime
                    </p>

                    <button
                      type="button"
                      className="mt-4 rounded-md px-3 py-2.5 text-[9px] font-bold"
                      style={{
                        backgroundColor: plan.featured
                          ? secondaryColour.hex
                          : primaryColour.hex,
                        color: getTextColour(
                          plan.featured
                            ? secondaryColour.hex
                            : primaryColour.hex
                        ),
                      }}
                    >
                      {plan.button}
                    </button>

                    <div
                      className="my-4 border-t"
                      style={{
                        borderColor: plan.featured
                          ? `${getTextColour(plan.colour.hex)}40`
                          : supportingColour.hex,
                      }}
                    />

                    <p
                      className="text-[9px] font-bold"
                      style={{
                        color: plan.featured
                          ? getTextColour(plan.colour.hex)
                          : text.hex,
                      }}
                    >
                      What's included
                    </p>

                    <div className="mt-3 flex-1 space-y-2.5">
                      {plan.features.map((feature) => (
                        <div key={feature} className="flex items-start gap-2">
                          <Check
                            size={13}
                            className="mt-0.5 shrink-0"
                            
                            style={{
                              color: plan.featured
                                ? getTextColour(plan.colour.hex)
                                : primaryColour.hex,
                            }}
                          />

                          <span
                            className="text-[9px] leading-4"
                            style={{
                              color: plan.featured
                                ? getTextColour(plan.colour.hex)
                                : text.hex,
                            }}
                          >
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-center text-[9px]" style={{ color: text.hex }}>
                Need a custom solution?{' '}
                <span className="font-bold" style={{ color: primaryColour.hex }}>
                  Talk to our team →
                </span>
              </p>
            </section>

            {/* TRUST STRIP */}
            <section
              className="grid grid-cols-2 gap-4 rounded-lg p-4 sm:grid-cols-4"
              style={{ backgroundColor: supportingColour.hex }}
            >
              {[
                ['◇', 'Secure Payments'],
                ['↗', 'Easy Upgrades'],
                ['✓', 'No Hidden Fees'],
                ['♡', 'Expert Support'],
              ].map(([icon, title]) => (
                <div key={title} className="flex items-center gap-2">
                  <span
                    className="text-base"
                    style={{ color: getTextColour(supportingColour.hex) }}
                  >
                    {icon}
                  </span>

                  <span
                    className="text-[8px] font-bold"
                    style={{ color: getTextColour(supportingColour.hex) }}
                  >
                    {title}
                  </span>
                </div>
              ))}
            </section>

            {/* FEATURE COMPARISON */}
            <section>
              <div className="mb-4">
                <p
                  className="text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  COMPARE YOUR OPTIONS
                </p>

                <h2 className="mt-2 text-xl font-bold" style={{ color: text.hex }}>
                  Find your perfect fit.
                </h2>

                <p className="mt-1 text-[9px]" style={{ color: text.hex }}>
                  Compare plans and choose what works for you.
                </p>
              </div>

              <div
                className="overflow-x-auto rounded-lg border"
                style={{ borderColor: supportingColour.hex }}
              >
                <table className="w-full min-w-[480px] border-collapse text-left">
                  <thead>
                    <tr style={{ backgroundColor: supportingColour.hex }}>
                      <th
                        className="p-3 text-[9px] font-bold"
                        style={{ color: getTextColour(supportingColour.hex) }}
                      >
                        FEATURES
                      </th>

                      {['Starter', 'Professional', 'Business'].map((plan) => (
                        <th
                          key={plan}
                          className="p-3 text-center text-[9px] font-bold"
                          style={{ color: getTextColour(supportingColour.hex) }}
                        >
                          {plan}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {[
                      ['Projects', '3', 'Unlimited', 'Unlimited'],
                      ['Analytics', 'Basic', 'Advanced', 'Advanced'],
                      ['Team members', '1', '10', 'Unlimited'],
                      ['Integrations', '—', '✓', '✓'],
                      ['Priority support', '—', '✓', '✓'],
                      ['Custom reports', '—', '—', '✓'],
                    ].map((row) => (
                      <tr
                        key={row[0]}
                        className="border-t"
                        style={{ borderColor: supportingColour.hex }}
                      >
                        {row.map((cell, index) => (
                          <td
                            key={index}
                            className={`p-3 text-[9px] ${index === 0 ? 'font-semibold' : 'text-center'
                              }`}
                            style={{
                              color:
                                cell === '—'
                                  ? '#94A3B8'
                                  : index === 0
                                    ? text.hex
                                    : primaryColour.hex,
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* VALUE PROPOSITION */}
            <section className="grid overflow-hidden rounded-xl sm:grid-cols-2">
              <div
                className="flex flex-col justify-center p-5"
                style={{ backgroundColor: primaryColour.hex }}
              >
                <p
                  className="text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  MORE VALUE, LESS COMPLEXITY
                </p>

                <h2
                  className="mt-3 text-2xl font-extrabold leading-tight"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  Everything you need to move forward.
                </h2>

                <p
                  className="mt-3 text-[10px] leading-5"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  Get the right tools, flexibility and support to
                  make the most of your experience.
                </p>

                <span
                  className="mt-4 text-[9px] font-bold"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  EXPLORE ALL FEATURES →
                </span>
              </div>

              <div className="relative min-h-[190px]">
                <img
                  src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&q=85"
                  alt="Modern collaborative workspace"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute bottom-3 right-3 rounded-md px-3 py-2 text-[8px] font-bold"
                  style={{
                    backgroundColor: secondaryColour.hex,
                    color: getTextColour(secondaryColour.hex),
                  }}
                >
                  BUILT FOR YOUR GROWTH
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section>
              <div className="text-center">
                <p
                  className="text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  NEED SOME CLARITY?
                </p>

                <h2 className="mt-2 text-xl font-bold" style={{ color: text.hex }}>
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="mt-4 space-y-2">
                {[
                  {
                    question: 'Can I change my plan later?',
                    answer: 'Yes, you can upgrade or change your plan as your needs evolve.',
                  },
                  {
                    question: 'Can I cancel my subscription?',
                    answer: 'You can cancel according to your selected plan terms.',
                  },
                  {
                    question: 'Are there additional charges?',
                    answer: 'The displayed prices cover the features listed in each plan.',
                  },
                  {
                    question: 'Do you offer custom plans?',
                    answer: 'Yes, contact our team for a solution tailored to your needs.',
                  },
                ].map((item, index) => (
                  <div
                    key={item.question}
                    className="rounded-lg border p-3"
                    style={{
                      borderColor: supportingColour.hex,
                      backgroundColor: index === 0 ? supportingColour.hex : 'white',
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p
                        className="text-[9px] font-bold"
                        style={{
                          color: index === 0
                            ? getTextColour(supportingColour.hex)
                            : text.hex,
                        }}
                      >
                        {item.question}
                      </p>

                      <span
                        className="text-sm font-bold"
                        style={{
                          color: index === 0
                            ? getTextColour(supportingColour.hex)
                            : primaryColour.hex,
                        }}
                      >
                        {index === 0 ? '−' : '+'}
                      </span>
                    </div>

                    {index === 0 && (
                      <p
                        className="mt-2 text-[8px] leading-5"
                        style={{ color: getTextColour(supportingColour.hex) }}
                      >
                        {item.answer}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* FINAL CTA */}
            <section
              className="rounded-xl px-5 py-8 text-center"
              style={{ backgroundColor: primaryColour.hex }}
            >
              <p
                className="text-[8px] font-bold tracking-[0.2em]"
                style={{ color: getTextColour(primaryColour.hex) }}
              >
                READY TO GET STARTED?
              </p>

              <h2
                className="mx-auto mt-3 max-w-md text-2xl font-extrabold"
                style={{ color: getTextColour(primaryColour.hex) }}
              >
                Your next step starts here.
              </h2>

              <p
                className="mx-auto mt-2 max-w-sm text-[9px] leading-5"
                style={{ color: getTextColour(primaryColour.hex) }}
              >
                Choose your plan and discover what you can achieve.
              </p>

              <button
                type="button"
                className="mt-5 rounded-md px-6 py-3 text-[9px] font-bold"
                style={{
                  backgroundColor: secondaryColour.hex,
                  color: getTextColour(secondaryColour.hex),
                }}
              >
                GET STARTED →
              </button>
            </section>

            {/* FOOTER */}
            <footer
              className="-mx-3 px-4 pb-4 pt-6 sm:-mx-4 sm:px-5"
              style={{ backgroundColor: '#F8F8F6' }}
            >
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                <div className="col-span-2 sm:col-span-1">
                  <h3
                    className="text-lg font-extrabold tracking-widest"
                    style={{ color: primaryColour.hex }}
                  >
                    NEXORA
                  </h3>

                  <p className="mt-2 max-w-xs text-[9px] leading-5" style={{ color: text.hex }}>
                    Tools and solutions to help ambitious teams grow.
                  </p>
                </div>

                {[
                  { title: 'PRODUCT', links: ['Features', 'Pricing', 'Solutions'] },
                  { title: 'SUPPORT', links: ['Help Centre', 'Contact', 'FAQs'] },
                  { title: 'CONNECT', links: ['LinkedIn', 'Instagram', 'Facebook'] },
                ].map((group) => (
                  <div key={group.title}>
                    <h4
                      className="text-[9px] font-bold tracking-wider"
                      style={{ color: text.hex }}
                    >
                      {group.title}
                    </h4>

                    <div className="mt-3 space-y-2">
                      {group.links.map((link) => (
                        <p key={link} className="text-[9px]" style={{ color: text.hex }}>
                          {link}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="mt-6 border-t pt-4 text-center text-[8px]"
                style={{ borderColor: supportingColour.hex, color: text.hex }}
              >
                © 2026 NEXORA. ALL RIGHTS RESERVED.
              </div>
            </footer>
          </div>
        );

      case 'about-us':
        return (
          <div
            className="h-[480px] space-y-8 overflow-y-auto overflow-x-hidden rounded-xl bg-white p-3 text-sm sm:p-4"
            style={{ scrollbarWidth: 'thin' }}
          >
            {/* ANNOUNCEMENT BAR */}
            <div
              className="rounded-lg px-4 py-2.5 text-center text-[10px] font-semibold tracking-wider"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              GOOD IDEAS. MEANINGFUL WORK. LASTING IMPACT.
            </div>

            {/* NAVIGATION */}
            <header
              className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-white/95 py-3 backdrop-blur"
              style={{ borderColor: `${supportingColour.hex}80` }}
            >
              <div>
                <h3
                  className="text-lg font-extrabold tracking-wide"
                  style={{ color: primaryColour.hex }}
                >
                  YOUR BRAND
                </h3>
                <p
                  className="text-[8px] tracking-[0.2em]"
                  style={{ color: text.hex }}
                >
                  BUILT WITH PURPOSE
                </p>
              </div>

              <nav
                className="hidden items-center gap-5 text-[11px] font-medium md:flex"
                style={{ color: text.hex }}
              >
                <span>Home</span>
                <span style={{ color: primaryColour.hex }}>About</span>
                <span>Our Work</span>
                <span>Journal</span>
                <span>Contact</span>
              </nav>

              <span
                className="rounded-lg px-3 py-2 text-[10px] font-bold"
                style={{
                  backgroundColor: primaryColour.hex,
                  color: getTextColour(primaryColour.hex),
                }}
              >
                Let's Talk →
              </span>
            </header>

            {/* HERO */}
            <section className="grid items-center gap-5 py-4 md:grid-cols-2 md:gap-7">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  OUR STORY · OUR PURPOSE
                </p>

                <h1
                  className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl"
                  style={{ color: text.hex }}
                >
                  More than a brand.
                  <span style={{ color: primaryColour.hex }}>
                    {' '}A belief in better.
                  </span>
                </h1>

                <p
                  className="mt-4 text-xs leading-6"
                  style={{ color: text.hex }}
                >
                  We bring ideas, people and purpose together to create
                  thoughtful experiences that make a difference.
                </p>

                <span
                  className="mt-5 inline-block rounded-lg px-4 py-2.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: primaryColour.hex,
                    color: getTextColour(primaryColour.hex),
                  }}
                >
                  Discover Our Story →
                </span>
              </div>

              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900"
                  alt="Creative team working together"
                  className="h-48 w-full rounded-xl object-cover sm:h-56"
                />
                <div
                  className="absolute -bottom-3 -left-3 rounded-lg px-4 py-3 shadow-lg"
                  style={{ backgroundColor: secondaryColour.hex }}
                >
                  <p
                    className="text-lg font-extrabold"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    10+
                  </p>
                  <p
                    className="text-[9px] font-medium"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    Years of creating
                  </p>
                </div>
              </div>
            </section>

            {/* INTRODUCTION */}
            <section
              className="grid items-center gap-5 rounded-xl p-5 sm:grid-cols-2 sm:p-6"
              style={{ backgroundColor: supportingColour.hex }}
            >
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  HOW IT ALL BEGAN
                </p>

                <h2
                  className="mt-3 text-2xl font-extrabold leading-tight"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  Every great journey starts with an idea.
                </h2>

                <p
                  className="mt-3 text-xs leading-6"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  What started as a simple vision grew into a journey
                  driven by curiosity, creativity and the desire to
                  create something meaningful.
                </p>

                <p
                  className="mt-3 text-xs leading-6"
                  style={{ color: getTextColour(supportingColour.hex) }}
                >
                  We continue to learn, evolve and build with the same
                  belief that inspired us from day one.
                </p>
              </div>

              <img
                src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800"
                alt="Modern creative workspace"
                className="h-40 w-full rounded-lg object-cover sm:h-48"
              />
            </section>

            {/* MISSION AND VISION */}
            <section>
              <div className="mb-5 text-center">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  WHAT DRIVES US
                </p>
                <h2
                  className="mt-2 text-2xl font-extrabold"
                  style={{ color: text.hex }}
                >
                  Purpose in every step.
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div
                  className="rounded-xl p-5"
                  style={{ backgroundColor: primaryColour.hex }}
                >
                  <p
                    className="text-[10px] font-bold uppercase tracking-widest"
                    style={{ color: getTextColour(primaryColour.hex) }}
                  >
                    OUR MISSION
                  </p>
                  <h3
                    className="mt-3 text-xl font-bold"
                    style={{ color: getTextColour(primaryColour.hex) }}
                  >
                    Make meaningful things happen.
                  </h3>
                  <p
                    className="mt-3 text-xs leading-6"
                    style={{ color: getTextColour(primaryColour.hex) }}
                  >
                    To create thoughtful solutions that bring value,
                    inspire progress and make everyday experiences better.
                  </p>
                </div>

                <div
                  className="rounded-xl p-5"
                  style={{ backgroundColor: secondaryColour.hex }}
                >
                  <p
                    className="text-[10px] font-bold uppercase tracking-widest"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    OUR VISION
                  </p>
                  <h3
                    className="mt-3 text-xl font-bold"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    Build a future worth believing in.
                  </h3>
                  <p
                    className="mt-3 text-xs leading-6"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    To become a trusted name recognised for quality,
                    creativity and lasting relationships.
                  </p>
                </div>
              </div>
            </section>

            {/* VALUES */}
            <section>
              <div className="text-center">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: accentColour.hex }}
                >
                  THE WAY WE WORK
                </p>
                <h2
                  className="mt-2 text-2xl font-extrabold"
                  style={{ color: text.hex }}
                >
                  Values that shape us.
                </h2>
                <p
                  className="mx-auto mt-2 max-w-md text-xs leading-5"
                  style={{ color: text.hex }}
                >
                  The principles behind our decisions, our work and
                  the relationships we build.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  {
                    title: 'Creativity',
                    description: 'Exploring fresh ideas and possibilities.',
                    colour: primaryColour,
                    number: '01',
                  },
                  {
                    title: 'Integrity',
                    description: 'Building trust through honest actions.',
                    colour: secondaryColour,
                    number: '02',
                  },
                  {
                    title: 'Excellence',
                    description: 'Giving every detail the attention it deserves.',
                    colour: accentColour,
                    number: '03',
                  },
                  {
                    title: 'Togetherness',
                    description: 'Achieving more through collaboration.',
                    colour: supportingColour,
                    number: '04',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl p-4"
                    style={{ backgroundColor: item.colour.hex }}
                  >
                    <p
                      className="text-[10px] font-bold opacity-70"
                      style={{ color: getTextColour(item.colour.hex) }}
                    >
                      {item.number}
                    </p>
                    <h3
                      className="mt-5 text-sm font-bold"
                      style={{ color: getTextColour(item.colour.hex) }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-2 text-[10px] leading-5"
                      style={{ color: getTextColour(item.colour.hex) }}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* IMPACT */}
            <section
              className="rounded-xl px-5 py-7"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
                  A JOURNEY OF PROGRESS
                </p>
                <h2 className="mt-2 text-2xl font-extrabold">
                  Small steps. Big impact.
                </h2>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
                {[
                  { number: '10+', label: 'Years of Experience' },
                  { number: '500+', label: 'Happy Customers' },
                  { number: '50+', label: 'Projects Delivered' },
                  { number: '20+', label: 'Team Members' },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <p className="text-2xl font-extrabold">{item.number}</p>
                    <p className="mt-1 text-[9px] font-medium opacity-80">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* TEAM */}
            <section>
              <div className="grid items-end gap-3 sm:grid-cols-2">
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: accentColour.hex }}
                  >
                    THE PEOPLE BEHIND THE BRAND
                  </p>
                  <h2
                    className="mt-2 text-2xl font-extrabold"
                    style={{ color: text.hex }}
                  >
                    Meet our team.
                  </h2>
                </div>
                <p
                  className="text-xs leading-5 sm:text-right"
                  style={{ color: text.hex }}
                >
                  Different talents, shared values and one common
                  purpose: doing meaningful work.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    name: 'Alex Morgan',
                    role: 'Founder & CEO',
                    image: 'photo-1560250097-0b93528c311a',
                  },
                  {
                    name: 'Jamie Taylor',
                    role: 'Creative Director',
                    image: 'photo-1573496359142-b8d87734a5a2',
                  },
                  {
                    name: 'Jordan Lee',
                    role: 'Design Lead',
                    image: 'photo-1500648767791-00dcc994a43e',
                  },
                  {
                    name: 'Sam Parker',
                    role: 'Operations Lead',
                    image: 'photo-1580489944761-15a19d654956',
                  },
                ].map((person) => (
                  <div key={person.name}>
                    <img
                      src={`https://images.unsplash.com/${person.image}?w=400`}
                      alt={person.name}
                      className="aspect-[4/5] w-full rounded-lg object-cover"
                    />
                    <h3
                      className="mt-2 text-xs font-bold"
                      style={{ color: text.hex }}
                    >
                      {person.name}
                    </h3>
                    <p
                      className="mt-1 text-[10px]"
                      style={{ color: text.hex }}
                    >
                      {person.role}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* BRAND EXPERIENCE / IMAGE BANNER */}
            <section className="relative overflow-hidden rounded-xl">
              <img
                src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1100"
                alt="Thoughtfully designed creative workspace"
                className="h-48 w-full object-cover sm:h-56"
              />
              <div
                className="absolute inset-0 flex flex-col justify-center p-6"
                style={{ backgroundColor: `${primaryColour.hex}CC` }}
              >
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  MORE THAN WHAT WE DO
                </p>
                <h2
                  className="mt-2 max-w-md text-2xl font-extrabold"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  It's about the difference we make along the way.
                </h2>
                <p
                  className="mt-3 max-w-sm text-xs leading-5"
                  style={{ color: getTextColour(primaryColour.hex) }}
                >
                  Every project is an opportunity to create something
                  thoughtful, useful and lasting.
                </p>
              </div>
            </section>

            {/* CTA */}
            <section
              className="rounded-xl px-5 py-8 text-center sm:px-10"
              style={{ backgroundColor: secondaryColour.hex }}
            >
              <p
                className="text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                HAVE SOMETHING IN MIND?
              </p>
              <h2
                className="mx-auto mt-3 max-w-xl text-2xl font-extrabold"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                Let's create something meaningful together.
              </h2>
              <p
                className="mx-auto mt-3 max-w-md text-xs leading-5"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                Tell us about your idea. We'd love to hear what you're
                working on.
              </p>
              <button
                type="button"
                className="mt-5 rounded-lg px-5 py-3 text-xs font-bold"
                style={{
                  backgroundColor: primaryColour.hex,
                  color: getTextColour(primaryColour.hex),
                }}
              >
                Get in Touch →
              </button>
            </section>

            {/* FOOTER */}
            <footer
              className="border-t pt-5"
              style={{ borderColor: supportingColour.hex }}
            >
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                <div className="col-span-2">
                  <h3
                    className="text-lg font-extrabold"
                    style={{ color: primaryColour.hex }}
                  >
                    YOUR BRAND
                  </h3>
                  <p
                    className="mt-2 max-w-xs text-[10px] leading-5"
                    style={{ color: text.hex }}
                  >
                    Creating thoughtful experiences through ideas,
                    people and purpose.
                  </p>
                </div>

                {[
                  {
                    title: 'Explore',
                    links: ['Home', 'About Us', 'Our Work'],
                  },
                  {
                    title: 'Connect',
                    links: ['Contact', 'Instagram', 'LinkedIn'],
                  },
                ].map((group) => (
                  <div key={group.title}>
                    <h4
                      className="text-xs font-bold"
                      style={{ color: text.hex }}
                    >
                      {group.title}
                    </h4>
                    <div className="mt-3 space-y-2">
                      {group.links.map((link) => (
                        <p
                          key={link}
                          className="text-[10px]"
                          style={{ color: text.hex }}
                        >
                          {link}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="mt-6 border-t py-4 text-center text-[9px]"
                style={{
                  borderColor: supportingColour.hex,
                  color: text.hex,
                }}
              >
                © 2026 YOUR BRAND. ALL RIGHTS RESERVED.
              </div>
            </footer>
          </div>
        );


      case 'profile-page':
        return (
          <div
            className="h-[480px] space-y-6 overflow-y-auto overflow-x-hidden rounded-xl bg-slate-50 p-3 text-sm sm:p-4"
            style={{ scrollbarWidth: 'thin', color: text.hex }}
          >
            {/* ANNOUNCEMENT BAR */}
            <div
              className="rounded-lg px-4 py-2.5 text-center text-[10px] font-semibold tracking-wide"
              style={{
                backgroundColor: primaryColour.hex,
                color: getTextColour(primaryColour.hex),
              }}
            >
              WELCOME TO MY SPACE · IDEAS, WORK & EVERYTHING IN BETWEEN
            </div>

            {/* NAVIGATION */}
            <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-3 py-3 backdrop-blur sm:px-5">
              <div>
                <h3
                  className="text-lg font-extrabold tracking-tight"
                  style={{ color: primaryColour.hex }}
                >
                  YOUR BRAND
                </h3>
                <p className="text-[8px] tracking-[0.2em] text-slate-500">
                  PERSONAL PORTFOLIO
                </p>
              </div>

              <nav className="hidden items-center gap-5 text-[10px] font-semibold md:flex">
                <span>Home</span>
                <span style={{ color: primaryColour.hex }}>Profile</span>
                <span>My Work</span>
                <span>Activity</span>
                <span>Contact</span>
              </nav>

              <button
                type="button"
                className="rounded-lg px-3 py-2 text-[10px] font-bold"
                style={{
                  backgroundColor: primaryColour.hex,
                  color: getTextColour(primaryColour.hex),
                }}
              >
                Connect →
              </button>
            </header>

            {/* PROFILE COVER */}
            <section className="overflow-hidden rounded-xl bg-white shadow-sm">
              <div className="relative h-36 sm:h-48">
                <img
                  src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200"
                  alt="Modern creative studio workspace"
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(90deg, ${primaryColour.hex}99, transparent 90%)`,
                  }}
                />
                <div className="absolute bottom-4 left-4">
                  <span
                    className="rounded-full px-3 py-1.5 text-[9px] font-bold"
                    style={{
                      backgroundColor: secondaryColour.hex,
                      color: getTextColour(secondaryColour.hex),
                    }}
                  >
                    OPEN TO OPPORTUNITIES
                  </span>
                </div>
              </div>

              <div className="px-4 pb-5 sm:px-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="-mt-12 flex items-end gap-3">
                    <div className="relative">
                      <img
                        src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400"
                        alt="Jordan Davis profile"
                        className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-sm"
                      />
                      <span
                        className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-white"
                        style={{ backgroundColor: '#22C55E' }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="rounded-lg border px-3 py-2 text-[10px] font-semibold"
                    style={{
                      borderColor: primaryColour.hex,
                      color: primaryColour.hex,
                    }}
                  >
                    Edit Profile
                  </button>
                </div>

                <div className="mt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-extrabold">
                      Jordan Davis
                    </h1>
                    <span
                      className="rounded-full px-2 py-1 text-[8px] font-bold"
                      style={{
                        backgroundColor: `${accentColour.hex}25`,
                        color: text.hex,
                      }}
                    >
                      VERIFIED MEMBER
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Product Designer · Creative Thinker · Digital Builder
                  </p>

                  <p className="mt-2 text-[10px] text-slate-500">
                    San Francisco, California · Member since January 2025
                  </p>

                  <p className="mt-3 max-w-2xl text-xs leading-6 text-slate-600">
                    I enjoy turning complex ideas into simple, thoughtful
                    digital experiences. Passionate about design, technology
                    and creating things that make a difference.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="rounded-lg px-4 py-2.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: primaryColour.hex,
                        color: getTextColour(primaryColour.hex),
                      }}
                    >
                      Message Jordan
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[10px] font-bold"
                    >
                      View Portfolio ↗
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* PROFILE STATISTICS */}
            <section className="grid grid-cols-3 gap-3">
              {[
                { value: '24', label: 'Projects' },
                { value: '12', label: 'Collections' },
                { value: '86', label: 'Connections' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-white p-4 text-center shadow-sm"
                >
                  <p
                    className="text-2xl font-extrabold"
                    style={{ color: primaryColour.hex }}
                  >
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[9px] font-medium text-slate-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </section>

            {/* ABOUT AND CONTACT */}
            <section className="grid gap-4 md:grid-cols-[1.3fr_0.9fr]">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold">About Me</h2>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: accentColour.hex }}
                  >
                    EDIT
                  </span>
                </div>

                <p className="mt-3 text-xs leading-6 text-slate-600">
                  I'm a multidisciplinary product designer who believes
                  good design starts with understanding people. I work
                  across research, user experience and visual design to
                  create useful and engaging digital products.
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h3 className="text-[11px] font-bold">Interests & Expertise</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      'Product Design',
                      'UI / UX',
                      'Research',
                      'Photography',
                      'Technology',
                      'Creative Strategy',
                    ].map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full px-3 py-1.5 text-[9px] font-medium"
                        style={{
                          backgroundColor: `${accentColour.hex}25`,
                          color: text.hex,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <h2 className="text-sm font-extrabold">Contact Details</h2>

                <div className="mt-4 space-y-4">
                  {[
                    {
                      label: 'EMAIL ADDRESS',
                      value: 'jordan@example.com',
                      icon: '✉',
                    },
                    {
                      label: 'PHONE NUMBER',
                      value: '+1 555 123 4567',
                      icon: '☎',
                    },
                    {
                      label: 'WEBSITE',
                      value: 'jordandavis.com',
                      icon: '↗',
                    },
                    {
                      label: 'LOCATION',
                      value: 'San Francisco, CA',
                      icon: '⌖',
                    },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm"
                        style={{
                          backgroundColor: `${secondaryColour.hex}50`,
                          color: text.hex,
                        }}
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold tracking-wider text-slate-400">
                          {item.label}
                        </p>
                        <p className="mt-1 break-all text-[10px] font-medium text-slate-700">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* EXPERIENCE */}
            <section className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p
                    className="text-[9px] font-bold uppercase tracking-widest"
                    style={{ color: accentColour.hex }}
                  >
                    PROFESSIONAL JOURNEY
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold">
                    Work Experience
                  </h2>
                </div>
                <span className="text-[9px] font-semibold text-slate-400">
                  2021 — PRESENT
                </span>
              </div>

              <div className="mt-5 space-y-5">
                {[
                  {
                    role: 'Senior Product Designer',
                    company: 'Studio North',
                    period: '2024 — Present',
                    description:
                      'Leading product experiences, design systems and cross-functional collaboration.',
                    image:
                      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=200',
                  },
                  {
                    role: 'UI / UX Designer',
                    company: 'Creative Labs',
                    period: '2022 — 2024',
                    description:
                      'Designed web and mobile interfaces with a focus on usability and visual clarity.',
                    image:
                      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=200',
                  },
                  {
                    role: 'Design Intern',
                    company: 'Pixel Works',
                    period: '2021 — 2022',
                    description:
                      'Supported design research, wireframing and visual exploration.',
                    image:
                      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=200',
                  },
                ].map((job) => (
                  <div key={job.role} className="flex gap-3">
                    <img
                      src={job.image}
                      alt={job.company}
                      className="h-11 w-11 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap justify-between gap-2">
                        <h3 className="text-xs font-bold">{job.role}</h3>
                        <span className="text-[9px] text-slate-400">
                          {job.period}
                        </span>
                      </div>
                      <p
                        className="mt-1 text-[10px] font-semibold"
                        style={{ color: primaryColour.hex }}
                      >
                        {job.company}
                      </p>
                      <p className="mt-2 text-[10px] leading-5 text-slate-500">
                        {job.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* FEATURED PROJECTS */}
            <section className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p
                    className="text-[9px] font-bold uppercase tracking-widest"
                    style={{ color: accentColour.hex }}
                  >
                    SELECTED WORK
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold">
                    Featured Projects
                  </h2>
                  <p className="mt-1 text-[10px] text-slate-500">
                    A few things I've been working on.
                  </p>
                </div>
                <span
                  className="text-[10px] font-bold"
                  style={{ color: primaryColour.hex }}
                >
                  View all →
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  {
                    name: 'Brand Identity',
                    category: 'Branding & Visual Design',
                    image:
                      'https://images.unsplash.com/photo-1634942536790-2534db3a2b9a?w=600',
                  },
                  {
                    name: 'Digital Experience',
                    category: 'Web & Product Design',
                    image:
                      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600',
                  },
                  {
                    name: 'Creative Direction',
                    category: 'Art & Photography',
                    image:
                      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600',
                  },
                ].map((project) => (
                  <div key={project.name} className="group min-w-0">
                    <img
                      src={project.image}
                      alt={project.name}
                      className="aspect-[4/3] w-full rounded-lg object-cover"
                    />
                    <h3 className="mt-2 text-[10px] font-bold">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-[9px] text-slate-500">
                      {project.category}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* RECENT ACTIVITY */}
            <section className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-[9px] font-bold uppercase tracking-widest"
                    style={{ color: accentColour.hex }}
                  >
                    WHAT'S NEW
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold">
                    Recent Activity
                  </h2>
                </div>
                <span
                  className="text-[10px] font-bold"
                  style={{ color: primaryColour.hex }}
                >
                  View all
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  {
                    title: 'Published a new project',
                    detail: 'Brand Identity — A complete visual refresh.',
                    time: '2 hours ago',
                    icon: '✦',
                    colour: primaryColour.hex,
                  },
                  {
                    title: 'Added to a collection',
                    detail: 'Saved 8 new references to Design Inspiration.',
                    time: 'Yesterday',
                    icon: '▣',
                    colour: accentColour.hex,
                  },
                  {
                    title: 'Joined a community',
                    detail: 'Now part of the Creative Professionals network.',
                    time: '3 days ago',
                    icon: '◎',
                    colour: supportingColour.hex,
                  },
                ].map((activity) => (
                  <div key={activity.title} className="flex gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                      style={{
                        backgroundColor: activity.colour,
                        color: getTextColour(activity.colour),
                      }}
                    >
                      {activity.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold">
                        {activity.title}
                      </p>
                      <p className="mt-1 text-[10px] leading-5 text-slate-500">
                        {activity.detail}
                      </p>
                    </div>
                    <span className="shrink-0 text-[9px] text-slate-400">
                      {activity.time}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* TESTIMONIAL */}
            <section
              className="rounded-xl p-6"
              style={{ backgroundColor: secondaryColour.hex }}
            >
              <p
                className="text-[10px] font-bold uppercase tracking-widest"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                KIND WORDS
              </p>
              <p
                className="mt-3 text-lg font-bold leading-7"
                style={{ color: getTextColour(secondaryColour.hex) }}
              >
                "Jordan brings clarity, creativity and a thoughtful
                approach to every project. A wonderful person to
                collaborate with."
              </p>
              <div className="mt-5 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
                  alt="Client portrait"
                  className="h-9 w-9 rounded-full object-cover"
                />
                <div>
                  <p
                    className="text-[10px] font-bold"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    Taylor Wilson
                  </p>
                  <p
                    className="mt-0.5 text-[9px] opacity-75"
                    style={{ color: getTextColour(secondaryColour.hex) }}
                  >
                    Creative Director · Studio North
                  </p>
                </div>
              </div>
            </section>

            {/* CONNECT CTA */}
            <section
              className="rounded-xl px-5 py-8 text-center"
              style={{ backgroundColor: primaryColour.hex }}
            >
              <p
                className="text-[9px] font-bold uppercase tracking-[0.2em]"
                style={{ color: getTextColour(primaryColour.hex) }}
              >
                LET'S CONNECT
              </p>
              <h2
                className="mx-auto mt-3 max-w-lg text-2xl font-extrabold"
                style={{ color: getTextColour(primaryColour.hex) }}
              >
                Have an idea? Let's make it happen.
              </h2>
              <p
                className="mx-auto mt-3 max-w-md text-xs leading-5"
                style={{ color: getTextColour(primaryColour.hex) }}
              >
                I'm always open to interesting conversations,
                collaborations and new opportunities.
              </p>
              <button
                type="button"
                className="mt-5 rounded-lg px-5 py-3 text-[10px] font-bold"
                style={{
                  backgroundColor: secondaryColour.hex,
                  color: getTextColour(secondaryColour.hex),
                }}
              >
                Start a Conversation →
              </button>
            </section>

            {/* FOOTER */}
            <footer className="rounded-xl bg-white px-4 py-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3
                    className="text-lg font-extrabold"
                    style={{ color: primaryColour.hex }}
                  >
                    YOUR BRAND
                  </h3>
                  <p className="mt-1 text-[9px] text-slate-500">
                    A little space to show what I do.
                  </p>
                </div>

                <div className="flex gap-3 text-[10px] font-medium text-slate-600">
                  <span>LinkedIn</span>
                  <span>Instagram</span>
                  <span>Portfolio</span>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 text-center text-[9px] text-slate-400">
                © 2026 YOUR BRAND. All rights reserved.
              </div>
            </footer>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div>
      {renderWebsitePreview()}
    </div>
  );
}
