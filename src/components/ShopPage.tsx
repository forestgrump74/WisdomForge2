import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Product, ProductCategory, StoreSettings } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface ShopPageProps {
  products: Product[];
  settings: StoreSettings;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variant: string) => void;
  onOpenStoreManager: () => void;
}

type CategoryFilter = 'all' | ProductCategory;
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All Pieces' },
  { id: 'forged-metal', label: 'Forged Metal' },
  { id: 'carved-wood', label: 'Carved Wood' },
  { id: 'sets-boards', label: 'Sets & Boards' },
];

export function ShopPage({
  products,
  settings,
  onSelectProduct,
  onAddToCart,
  onOpenStoreManager,
}: ShopPageProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.material.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, category, searchQuery, sortBy]);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20 animate-settle">
      {/* Page Header */}
      <div className="pb-10 border-b border-[#342B22] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs tracking-[0.16em] text-[#C98A3C]">
            Shop &amp; Gallery · {products.length} Pieces
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-medium text-[#F2EAE0]"
            style={{ textWrap: 'balance' }}
          >
            Forged Metal &amp; Carved Wood
          </h1>
          <p className="text-base text-[#B8AA98] leading-relaxed">
            Forged under Oðin&apos;s Wisdom, with Þor&apos;s Strength. {settings.leadTimeNote} Free standard shipping on orders over{' '}
            <span className="font-mono tabular-nums text-[#F2EAE0]">
              ${settings.freeShippingThreshold}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenStoreManager}
          className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 text-xs font-medium text-[#F2EAE0] border border-[#342B22] hover:border-[#C98A3C] hover:text-[#DDA052] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Manage Catalog &amp; Setup</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#262019]">
        {/* Interactive segmented filter tabs */}
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#181410] border border-[#2C241D] rounded-sm w-fit"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-[#C98A3C] text-[#14100C] font-semibold'
                    : 'text-[#B8AA98] hover:text-[#F2EAE0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="relative flex-1 sm:w-64">
            <span className="sr-only">Search catalog</span>
            <Search
              className="w-4 h-4 text-[#B8AA98]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search steel, walnut, ladle..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/60 rounded-sm focus:border-[#C98A3C] transition-colors min-h-[40px]"
            />
          </label>

          <label className="shrink-0">
            <span className="sr-only">Sort products</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full sm:w-auto px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C] min-h-[40px] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name: A–Z</option>
            </select>
          </label>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-6 text-xs text-[#B8AA98] tabular-nums">
        Showing {filteredProducts.length} of {products.length} pieces
      </p>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 py-16 text-center border border-[#2C241D] bg-[#16110D] space-y-4">
          <p className="font-display text-xl text-[#F2EAE0]">No matching pieces found</p>
          <p className="text-sm text-[#B8AA98]">
            Try clearing your search term or switching categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11">
          {filteredProducts.map((product) => (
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
                <div className="flex items-center justify-between gap-2 text-xs text-[#B8AA98]">
                  <span>
                    {product.categoryLabel}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    {product.stock > 0 ? `${product.stock} ready` : 'Made to order'}
                  </span>
                  <span className="text-[#C98A3C]/75 font-display" aria-hidden="true">
                    {product.runeMark}
                  </span>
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

                <p className="mt-1 text-sm text-[#B8AA98] line-clamp-2 flex-1">
                  {product.description}
                </p>

                <div className="mt-4 pt-3 border-t border-[#262019] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#B8AA98]/85 truncate">
                    {product.dimensions}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, product.variants[0])}
                    className="px-3.5 py-2 text-xs font-semibold bg-[#221C16] border border-[#3E3328] text-[#F2EAE0] hover:bg-[#C98A3C] hover:border-[#C98A3C] hover:text-[#14100C] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
