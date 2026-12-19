import { PageRoute, StoreSettings } from '../types';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (page: PageRoute) => void;
  onOpenStoreManager: () => void;
}

export function Footer({ settings, onNavigate, onOpenStoreManager }: FooterProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#342B22] bg-[#0D0A08]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#262019]">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-display text-lg tracking-[0.06em] text-[#F2EAE0]">
                {settings.storeName}
              </span>
              <span className="text-[#C98A3C]/70 text-sm" aria-hidden="true">
                ᛟ
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#B8AA98] max-w-sm">
              Operating under Oðin&apos;s Wisdom, with Þor&apos;s Strength—hand-forged metal and carved hardwood utensils shaped by Curtis for lasting daily use.
            </p>
            <p className="text-xs text-[#B8AA98]/80">
              {settings.originLocation} · {settings.contactEmail}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-[#F2EAE0]">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-[#B8AA98]">
              <li>
                <button type="button" onClick={() => go('home')} className="hover:text-[#F2EAE0] transition-colors cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('shop')} className="hover:text-[#F2EAE0] transition-colors cursor-pointer">
                  Shop &amp; Gallery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('about')} className="hover:text-[#F2EAE0] transition-colors cursor-pointer">
                  About Curtis
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('contact')} className="hover:text-[#F2EAE0] transition-colors cursor-pointer">
                  Contact &amp; Custom Orders
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-[#F2EAE0]">
              Store &amp; Policies
            </h3>
            <p className="text-sm text-[#B8AA98] leading-relaxed">
              Checkout configured for {settings.paymentPlatform}. Free standard shipping on orders over{' '}
              <span className="font-mono tabular-nums text-[#F2EAE0]">
                ${settings.freeShippingThreshold}
              </span>
              .
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-sm">
              <button
                type="button"
                onClick={onOpenStoreManager}
                className="text-[#C98A3C] hover:text-[#DDA052] transition-colors underline underline-offset-4 cursor-pointer"
              >
                Manage Store &amp; Catalog
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#B8AA98]/80">
          <p>© {new Date().getFullYear()} {settings.storeName}. Hand-forged &amp; carved to endure.</p>
          <p className="tracking-[0.22em] text-[#C98A3C]/65" aria-hidden="true">
            ᚹ ᛟ ᚱ ᚲ
          </p>
        </div>
      </div>
    </footer>
  );
}
