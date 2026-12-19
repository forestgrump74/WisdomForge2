import { ArrowRight } from 'lucide-react';
import { ABOUT_FORGE_IMAGE } from '../data/catalog';
import { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const PROCESS_STEPS = [
  {
    number: '01',
    rune: 'ᚠ',
    title: 'Selecting Steel & Timber',
    body: 'Every build starts with raw materials chosen for work, not display: high-carbon bar stock that holds a crisp edge or spring temper, and air-dried domestic hardwoods—black walnut, white oak, ash, cherry, and hard maple—picked for straight strength and lively grain.',
  },
  {
    number: '02',
    rune: 'ᚨ',
    title: 'Forging & Carving',
    body: 'Metal pieces are drawn thin over the anvil horn, twisted hot for torsion stiffness, and fitted with hand-peened copper rivets where wood meets iron. Wooden ladles, spoons, and boards are axed close to form, hollowed by hook knife, and faceted cleanly by hand.',
  },
  {
    number: '03',
    rune: 'ᛟ',
    title: 'Heat, Oil & Beeswax Finish',
    body: 'Steel leaves the fire with a protective dark oil-blackened scale and warm beeswax buff. Hardwoods are sanded through fine grits—or lightly flame-charred for texture—then sealed with polymerized tung oil, mineral oil, and natural beeswax.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="animate-settle">
      {/* Split Story Hero */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="flex items-center gap-3 text-xs tracking-[0.18em] text-[#C98A3C]">
              <span aria-hidden="true">ᛟ</span>
              <span>About Curtis &amp; Wisdom Forge</span>
            </div>
            <h1
              className="font-display text-3xl sm:text-5xl font-medium text-[#F2EAE0] leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Craft Rooted in Patience, Fire, and Grain
            </h1>
            <p className="text-base leading-[1.7] text-[#CFC3B2]">
              Wisdom Forge grew out of a simple frustration with thin, stamped kitchen tools that bend in a season and get tossed aside. Curtis started forging hooks and skillet turners for his own hearth, then turned to carving walnut ladles and scorched oak serving boards alongside the anvil.
            </p>
            <p className="text-base leading-[1.7] text-[#B8AA98]">
              The shop operates under Oðin&apos;s wisdom, with Þor&apos;s strength—combining thoughtful, hard-won craft with honest structural durability. In the workshop, that means listening closely to the metal, respecting the direction of every wood fiber, and letting real daily use decide the final shape of each piece.
            </p>
          </div>

          <div className="lg:col-span-6 border border-[#2C241D] bg-[#181410] overflow-hidden">
            <img
              src={ABOUT_FORGE_IMAGE}
              alt="Curtis working hot forged iron on the anvil inside the Wisdom Forge workshop"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[360px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Process Chapters */}
      <section className="border-y border-[#2C241D] dark-wood-surface">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
          <div className="max-w-xl space-y-2 pb-10">
            <p className="text-xs tracking-[0.16em] text-[#C98A3C]">
              How Each Piece Is Made
            </p>
            <h2 className="font-display text-3xl font-medium text-[#F2EAE0]">
              Three Disciplines of the Bench
            </h2>
          </div>

          <div className="divide-y divide-[#342B22] border-t border-[#342B22]">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.number}
                className="py-9 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-4 flex items-baseline gap-4">
                  <span className="font-mono text-sm text-[#C98A3C] tabular-nums">
                    {step.number}.
                  </span>
                  <h3 className="font-display text-xl text-[#F2EAE0]">
                    {step.title}
                  </h3>
                  <span className="text-[#C98A3C]/65 font-display text-base ml-auto md:ml-0" aria-hidden="true">
                    {step.rune}
                  </span>
                </div>
                <p className="md:col-span-8 text-base leading-[1.7] text-[#CFC3B2] max-w-2xl">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Care & Guarantee */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pb-14 border-b border-[#2C241D]">
          <div className="space-y-3">
            <h3 className="font-display text-xl text-[#F2EAE0]">
              Caring for Forged Carbon Steel
            </h3>
            <p className="text-sm leading-[1.75] text-[#B8AA98]">
              Like a well-loved cast-iron skillet, hand-forged carbon steel rewards quick hand washing and dry heat. Wipe clean with warm water and a stiff brush, dry immediately with a towel, and rub a faint film of neutral cooking oil or beeswax balm over the blade whenever it looks dry.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="font-display text-xl text-[#F2EAE0]">
              Caring for Carved Hardwood
            </h3>
            <p className="text-sm leading-[1.75] text-[#B8AA98]">
              Keep walnut, oak, ash, and cherry pieces out of the dishwasher and never leave them soaking in a sink. Wash gently in warm soapy water, dry upright, and nourish the surface every couple of months with food-safe mineral oil and beeswax board butter.
            </p>
          </div>
        </div>

        <div className="pt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl text-[#F2EAE0]">
              Looking for something sized to your kitchen?
            </h3>
            <p className="text-sm text-[#B8AA98]">
              Curtis accepts custom commissions with specific dimensions, preferred woods or steels, and rune inscriptions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => {
                onNavigate('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <span>Request Custom Order</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-3 text-sm font-medium text-[#F2EAE0] border border-[#342B22] hover:border-[#C98A3C] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Browse Shop
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
