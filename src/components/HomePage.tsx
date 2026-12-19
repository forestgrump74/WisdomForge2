import { ArrowRight } from 'lucide-react';
import { ABOUT_FORGE_IMAGE, HERO_IMAGE } from '../data/catalog';
import { PageRoute, Product } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface HomePageProps {
  products: Product[];
  onNavigate: (page: PageRoute) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variant: string) => void;
}

const CRAFT_PILLARS = [
  { label: 'Catalog', value: '20 Pieces', detail: 'Forged iron & hardwood utensils' },
  { label: 'Materials', value: 'Carbon & Oak', detail: 'High-carbon steel, walnut, ash, cherry' },
  { label: 'Bespoke', value: 'Made to Size', detail: 'Custom dimensions & rune marks' },
  { label: 'Lead Time', value: '3–5 Days', detail: 'Ready stock · 2–3 wks custom' },
];

export function HomePage({
  products,
  onNavigate,
  onSelectProduct,
  onAddToCart,
}: HomePageProps) {
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div className="animate-settle">
      {/* Section 1: Odin-Inspired Hero */}
      <section className="relative dark-wood-surface border-b border-[#342B22] overflow-hidden">
        {/* Background photography with measured dark contrast scrim */}
        <div className="relative min-h-[580px] lg:min-h-[650px] flex items-center">
          <img
            src={HERO_IMAGE}
            alt="Charred dark oak workbench with hand-forged iron utensils and a carved black walnut ladle beside a warm forge fire"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F0C09]/95 via-[#130E0A]/84 to-[#110E0B]/48"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#110E0B] via-transparent to-[#110E0B]/35"
          />
          {/* Subtle wood-grain texture overlay over scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(93deg, rgba(201,138,60,0.04) 0px, rgba(201,138,60,0.04) 1px, transparent 1px, transparent 9px)',
            }}
          />

          <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
            <div className="max-w-2xl space-y-6">
              {/* Quiet Elder Futhark rune accent row — unboxed, no pills */}
              <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#C98A3C]">
                <span aria-hidden="true" className="text-sm tracking-[0.3em]">
                  ᛟ · ᚨ · ᚦ
                </span>
                <span className="h-px w-10 bg-[#C98A3C]/50" aria-hidden="true" />
                <span className="font-sans tracking-[0.14em] text-[#E6D9C7]">
                  Oðin&apos;s Wisdom, with Þor&apos;s Strength
                </span>
              </div>

              <h1
                className="font-display font-medium text-[#F2EAE0] tracking-[0.02em] leading-[1.08]"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4rem)', textWrap: 'balance' }}
              >
                Forged in Fire, Carved with Wisdom
              </h1>

              <p className="text-base sm:text-lg leading-[1.65] text-[#DDD1C1] max-w-xl">
                Guided by Oðin&apos;s wisdom and shaped with Þor&apos;s strength, every utensil at Wisdom Forge pairs patient design with lasting durability. Curtis hammers high-carbon steel and carves seasoned hardwood into kitchen heirlooms built for decades of daily meals.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('shop');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>Explore the Shop</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#F2EAE0] border border-[#F2EAE0]/30 hover:border-[#C98A3C] hover:text-[#DDA052] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  Request Custom Piece
                </button>
              </div>
            </div>
          </div>

          {/* Subtle bottom-right carved rune flourish inside frame */}
          <div
            aria-hidden="true"
            className="hidden lg:flex items-center gap-4 absolute right-10 bottom-8 text-[#C98A3C]/55 text-xs tracking-[0.28em]"
          >
            <span className="h-px w-12 bg-[#C98A3C]/35" />
            <span className="font-display text-base">ᚹ ᛁ ᛋ ᛞ ᛟ ᛗ</span>
          </div>
        </div>

        {/* Full-width 4-column craft specification strip directly beneath hero */}
        <div className="border-t border-[#342B22] bg-[#14100C]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#262019]">
            {CRAFT_PILLARS.map((pillar) => (
              <div key={pillar.label} className="py-5 px-4 sm:px-6 first:pl-0 last:pr-0">
                <p className="text-xs text-[#B8AA98]">{pillar.label}</p>
                <p className="mt-1 font-display text-lg text-[#F2EAE0] tabular-nums">
                  {pillar.value}
                </p>
                <p className="mt-0.5 text-xs text-[#B8AA98]/80">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#2B231C]">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs tracking-[0.16em] text-[#C98A3C]">
              Featured Collection
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F2EAE0]">
              From the Anvil &amp; Carving Bench
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#C98A3C] hover:text-[#DDA052] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View all {products.length} pieces</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="block w-full aspect-[4/3] overflow-hidden border border-[#2C241D] bg-[#181410] text-left cursor-pointer"
              >
                <ProductArtwork product={product} className="w-full h-full" />
              </button>

              <div className="pt-4 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-[#B8AA98]">
                  <span>{product.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{product.stock > 0 ? 'In Stock' : 'Made to Order'}</span>
                </div>

                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="text-left text-base font-semibold text-[#F2EAE0] group-hover:text-[#DDA052] transition-colors cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <span className="font-mono text-[15px] text-[#F2EAE0] tabular-nums shrink-0">
                    ${product.price.toFixed(2)}
                  </span>
                </div>

                <p className="mt-1.5 text-sm text-[#B8AA98] line-clamp-2">
                  {product.material} — {product.dimensions}
                </p>

                <div className="mt-4 pt-3 border-t border-[#262019] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="text-xs font-medium text-[#B8AA98] hover:text-[#F2EAE0] transition-colors cursor-pointer"
                  >
                    View details
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, product.variants[0])}
                    className="px-3.5 py-2 text-xs font-semibold border border-[#C98A3C]/60 text-[#DDA052] hover:bg-[#C98A3C] hover:text-[#14100C] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Subtle rune section divider */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="rune-hairline text-[#C98A3C]/65 text-xs tracking-[0.28em]" aria-hidden="true">
          ᛟ
        </div>
      </div>

      {/* Section 3: Story / Craftsmanship Split */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 overflow-hidden border border-[#2C241D] bg-[#181410]">
            <img
              src={ABOUT_FORGE_IMAGE}
              alt="Curtis shaping a glowing iron utensil over a worn steel anvil beside dark hardwood lumber"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[340px] object-cover"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6 charred-grain-panel border border-[#2C241D] p-8 sm:p-10">
            <p className="text-xs tracking-[0.16em] text-[#C98A3C]">
              The Maker &amp; The Forge
            </p>
            <h2
              className="font-display text-3xl font-medium text-[#F2EAE0] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Built Slowly by Hand, Meant to Outlive the Trends
            </h2>
            <p className="text-base leading-[1.7] text-[#CFC3B2]">
              Wisdom Forge began at a single anvil and a stack of air-dried walnut. Curtis approaches every spatula, ladle, and serving board as a quiet pact between maker and cook: strip away what is fragile, honor the grain of the timber and the tension of the steel, and leave hammer marks that tell the story of how the tool was made.
            </p>
            <p className="text-sm leading-relaxed text-[#B8AA98]">
              Whether you choose an in-stock utensil from the gallery or send exact dimensions and reference sketches for a custom piece, every order is finished in food-safe oil and warm beeswax before leaving the bench.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => {
                  onNavigate('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#C98A3C] hover:text-[#DDA052] transition-colors cursor-pointer"
              >
                <span>Read Curtis&apos;s Story</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-sm font-medium text-[#B8AA98] hover:text-[#F2EAE0] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Start a Custom Request
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
