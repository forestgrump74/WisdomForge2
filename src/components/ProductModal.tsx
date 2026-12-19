import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { Product } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-settle"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#16110D] border border-[#342B22] grid grid-cols-1 md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 bg-[#110E0B]/85 border border-[#342B22] text-[#F2EAE0] hover:border-[#C98A3C] hover:text-[#DDA052] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Artwork */}
        <div className="md:col-span-6 bg-[#110E0B] border-b md:border-b-0 md:border-r border-[#2C241D]">
          <div className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px]">
            <ProductArtwork product={product} className="w-full h-full" />
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-1.5 pr-8">
              <div className="flex items-center gap-2 text-xs text-[#B8AA98]">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Made to order'}
                </span>
              </div>
              <h2 id="pdp-title" className="font-display text-2xl sm:text-3xl text-[#F2EAE0]">
                {product.name}
              </h2>
              <p className="font-mono text-xl text-[#DDA052] tabular-nums">
                ${product.price.toFixed(2)}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#CFC3B2]">
              {product.description}
            </p>

            {/* Variant selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#CFC3B2]">
                Option / Finish
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs border rounded-sm transition-colors cursor-pointer min-h-[38px] ${
                        active
                          ? 'border-[#C98A3C] bg-[#C98A3C]/15 text-[#F2EAE0] font-semibold'
                          : 'border-[#342B22] text-[#B8AA98] hover:text-[#F2EAE0]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specs */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-y border-[#2C241D] text-xs">
              <div>
                <dt className="text-[#B8AA98]">Material</dt>
                <dd className="mt-0.5 text-[#F2EAE0]">{product.material}</dd>
              </div>
              <div>
                <dt className="text-[#B8AA98]">Dimensions</dt>
                <dd className="mt-0.5 text-[#F2EAE0] font-mono tabular-nums">
                  {product.dimensions}
                </dd>
              </div>
              <div>
                <dt className="text-[#B8AA98]">Weight</dt>
                <dd className="mt-0.5 text-[#F2EAE0] font-mono tabular-nums">
                  {product.weight}
                </dd>
              </div>
              <div>
                <dt className="text-[#B8AA98]">Finish</dt>
                <dd className="mt-0.5 text-[#F2EAE0]">{product.finish}</dd>
              </div>
            </dl>

            <p className="text-xs leading-relaxed text-[#B8AA98]">
              <span className="font-semibold text-[#CFC3B2]">Care: </span>
              {product.careNote}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#342B22] bg-[#110E0B] rounded-sm">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-11 flex items-center justify-center text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-mono tabular-nums text-[#F2EAE0]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="w-10 h-11 flex items-center justify-center text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedVariant || product.variants[0], quantity);
                onClose();
              }}
              className="flex-1 px-5 py-3 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] transition-colors rounded-sm cursor-pointer min-h-[44px]"
            >
              Add to Bag — ${(product.price * quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
