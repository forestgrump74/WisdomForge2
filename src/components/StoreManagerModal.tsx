import { FormEvent, useEffect, useState } from 'react';
import { LogIn, LogOut, Plus, RotateCcw, Trash2, UploadCloud, X } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  CustomOrderRequest,
  OrderRecord,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types';

interface StoreManagerModalProps {
  open: boolean;
  products: Product[];
  orders: OrderRecord[];
  customRequests: CustomOrderRequest[];
  settings: StoreSettings;
  user: User | null;
  isAdmin: boolean;
  hasCloudProducts: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSeedCloudCatalog: () => Promise<void>;
  onClose: () => void;
  onAddProduct: (product: Product) => Promise<void>;
  onUpdateProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
  onUpdateSettings: (next: StoreSettings) => Promise<void>;
  onResetCatalog: () => void;
}

type ManagerTab = 'catalog' | 'orders' | 'custom' | 'settings';

export function StoreManagerModal({
  open,
  products,
  orders,
  customRequests,
  settings,
  user,
  isAdmin,
  hasCloudProducts,
  onSignIn,
  onSignOut,
  onSeedCloudCatalog,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateSettings,
  onResetCatalog,
}: StoreManagerModalProps) {
  const [tab, setTab] = useState<ManagerTab>('catalog');
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [savedNotice, setSavedNotice] = useState('');
  const [busy, setBusy] = useState(false);

  // Quick Add Product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('forged-metal');
  const [newPrice, setNewPrice] = useState('85');
  const [newStock, setNewStock] = useState('4');
  const [newMaterial, setNewMaterial] = useState('Hand-forged carbon steel');
  const [newDimensions, setNewDimensions] = useState('12" L × 3" W');

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const showSaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 2800);
  };

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const categoryLabel =
      newCategory === 'forged-metal'
        ? 'Forged Metal'
        : newCategory === 'carved-wood'
        ? 'Carved Wood'
        : 'Sets & Boards';
    const nextItem: Product = {
      id: `wf-${String(products.length + 1).padStart(2, '0')}-${Date.now().toString(36).slice(-2)}`,
      name: newName.trim(),
      category: newCategory,
      categoryLabel,
      price: Math.max(0, Number(newPrice) || 0),
      stock: Math.max(0, Math.floor(Number(newStock) || 0)),
      featured: false,
      material: newMaterial.trim() || 'Forged metal',
      dimensions: newDimensions.trim() || 'Standard size',
      weight: '8.0 oz',
      finish: 'Beeswax & oil',
      variants: ['Standard'],
      description: 'Added directly via the Wisdom Forge Store Manager.',
      careNote: 'Hand wash and dry immediately after use.',
      runeMark: 'ᛟ',
      svgMotif: newCategory === 'carved-wood' ? 'ladle' : 'spatula',
      plateTone: newCategory === 'carved-wood' ? 'walnut' : 'charcoal',
    };
    setBusy(true);
    try {
      await onAddProduct(nextItem);
      setNewName('');
      showSaved(isAdmin ? 'Saved new product to Firestore.' : 'Added product for this session.');
    } finally {
      setBusy(false);
    }
  };

  const handleProductField = async (id: string, patch: Partial<Product>) => {
    const existing = products.find((item) => item.id === id);
    if (!existing) return;
    await onUpdateProduct({ ...existing, ...patch });
  };

  const handleDeleteProduct = async (id: string) => {
    await onDeleteProduct(id);
    showSaved(isAdmin ? 'Deleted product from Firestore.' : 'Removed product from session.');
  };

  const handleOrderStatus = async (id: string, status: OrderRecord['status']) => {
    await onUpdateOrderStatus(id, status);
    showSaved(`Updated ${id} to ${status}.`);
  };

  const handleSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onUpdateSettings(draftSettings);
      showSaved(
        isAdmin
          ? 'Saved Square, tax & shipping settings to Firestore.'
          : 'Updated settings for this session.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-settle"
      role="dialog"
      aria-modal="true"
      aria-label="Store Manager"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] bg-[#14100C] border border-[#342B22] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2C241D] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="font-display text-xl text-[#F2EAE0]">
              Store Manager
            </h2>
            <p className="text-xs text-[#B8AA98]">
              {isAdmin
                ? `Signed in as ${user?.email} · Changes save to Firestore.`
                : 'Sign in with Google as store admin to sync edits and view saved orders.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && !hasCloudProducts && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onSeedCloudCatalog();
                    showSaved('Seeded 20 catalog pieces to Firestore.');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#C98A3C]/60 text-[#DDA052] hover:bg-[#C98A3C] hover:text-[#14100C] rounded-sm cursor-pointer whitespace-nowrap"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Seed 20 Items</span>
              </button>
            )}
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#B8AA98] hover:text-[#F2EAE0] border border-[#342B22] rounded-sm cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Admin Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Store Manager"
              className="p-2 text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3 border-b border-[#2C241D] bg-[#181410] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'catalog', label: `Catalog (${products.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'custom', label: `Custom Requests (${customRequests.length})` },
              { id: 'settings', label: 'Square, Tax & Shipping' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as ManagerTab)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'bg-[#C98A3C] text-[#14100C] font-semibold'
                    : 'text-[#B8AA98] hover:text-[#F2EAE0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {savedNotice && (
            <span className="text-xs text-[#DDA052]">{savedNotice}</span>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'catalog' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddProduct}
                className="p-4 border border-[#2C241D] bg-[#181410] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
              >
                <label className="space-y-1 lg:col-span-2">
                  <span className="text-[11px] text-[#B8AA98]">New Product Name</span>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Forged Herb Chopper"
                    className="w-full px-3 py-2 text-xs bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[#B8AA98]">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                    className="w-full px-2.5 py-2 text-xs bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  >
                    <option value="forged-metal">Forged Metal</option>
                    <option value="carved-wood">Carved Wood</option>
                    <option value="sets-boards">Sets &amp; Boards</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[#B8AA98]">Price ($)</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[#B8AA98]">Stock</span>
                  <input
                    type="number"
                    min="0"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer min-h-[34px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Piece</span>
                </button>
                <input
                  type="text"
                  value={newMaterial}
                  onChange={(e) => setNewMaterial(e.target.value)}
                  placeholder="Material"
                  className="lg:col-span-3 px-3 py-2 text-xs bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                />
                <input
                  type="text"
                  value={newDimensions}
                  onChange={(e) => setNewDimensions(e.target.value)}
                  placeholder="Dimensions"
                  className="lg:col-span-3 px-3 py-2 text-xs bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                />
              </form>

              <div className="flex items-center justify-between text-xs text-[#B8AA98]">
                <span>Unlimited updates enabled · Showing all {products.length} items</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetCatalog();
                    showSaved('Restored default 20-piece catalog.');
                  }}
                  className="inline-flex items-center gap-1.5 text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Defaults</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-[#2C241D]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#181410] text-[#B8AA98] border-b border-[#2C241D]">
                    <tr>
                      <th className="py-3 px-3 font-medium">Piece</th>
                      <th className="py-3 px-3 font-medium">Category</th>
                      <th className="py-3 px-3 font-medium">Price ($)</th>
                      <th className="py-3 px-3 font-medium">Stock</th>
                      <th className="py-3 px-3 font-medium">Featured</th>
                      <th className="py-3 px-3 font-medium text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262019]">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#1A1510]">
                        <td className="py-2.5 px-3">
                          <input
                            type="text"
                            key={`${product.id}-name-${product.name}`}
                            defaultValue={product.name}
                            onBlur={(e) => {
                              const nextName = e.target.value.trim();
                              if (nextName && nextName !== product.name) {
                                handleProductField(product.id, { name: nextName });
                              }
                            }}
                            className="w-full min-w-[180px] bg-transparent border border-transparent focus:border-[#C98A3C] px-1.5 py-1 text-[#F2EAE0]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-[#B8AA98] whitespace-nowrap">
                          {product.categoryLabel}
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="0"
                            key={`${product.id}-price-${product.price}`}
                            defaultValue={product.price}
                            onBlur={(e) => {
                              const nextPrice = Math.max(0, Number(e.target.value) || 0);
                              if (nextPrice !== product.price) {
                                handleProductField(product.id, { price: nextPrice });
                              }
                            }}
                            className="w-20 font-mono tabular-nums bg-[#110E0B] border border-[#342B22] px-2 py-1 text-[#F2EAE0] rounded-sm"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="0"
                            key={`${product.id}-stock-${product.stock}`}
                            defaultValue={product.stock}
                            onBlur={(e) => {
                              const nextStock = Math.max(0, Math.floor(Number(e.target.value) || 0));
                              if (nextStock !== product.stock) {
                                handleProductField(product.id, { stock: nextStock });
                              }
                            }}
                            className="w-16 font-mono tabular-nums bg-[#110E0B] border border-[#342B22] px-2 py-1 text-[#F2EAE0] rounded-sm"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="checkbox"
                            checked={product.featured}
                            onChange={(e) =>
                              handleProductField(product.id, { featured: e.target.checked })
                            }
                            className="accent-[#C98A3C] cursor-pointer"
                            aria-label={`Feature ${product.name}`}
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 text-[#B8AA98] hover:text-[#E88A6B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            orders.length === 0 ? (
              <p className="py-16 text-center text-sm text-[#B8AA98]">
                No orders placed in this session yet. Complete a Square test checkout from the bag to inspect orders and confirmation emails here.
              </p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-[#2C241D] bg-[#181410] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm text-[#DDA052] tabular-nums">
                          {order.id} · ${order.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-[#B8AA98]">
                          {order.customerName} ({order.customerEmail}) · {order.paymentMethod}
                        </p>
                      </div>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatus(order.id, e.target.value as OrderRecord['status'])
                        }
                        className="px-3 py-1.5 text-xs bg-[#110E0B] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Forging">Forging</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                    <div className="text-xs text-[#CFC3B2] pt-2 border-t border-[#2C241D] space-y-1">
                      {order.items.map((item) => (
                        <p key={`${item.productId}-${item.variant}`}>
                          {item.quantity}× {item.name} ({item.variant}) — ${(item.unitPrice * item.quantity).toFixed(2)}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'custom' && (
            customRequests.length === 0 ? (
              <p className="py-16 text-center text-sm text-[#B8AA98]">
                No custom-order requests submitted in this session yet. Submit the detailed form on the Contact page to inspect it here.
              </p>
            ) : (
              <div className="space-y-4">
                {customRequests.map((req) => (
                  <div
                    key={req.id}
                    className="border border-[#2C241D] bg-[#181410] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-sm text-[#DDA052]">
                        {req.id} · {req.pieceType}
                      </p>
                      <span className="text-xs text-[#B8AA98]">
                        {req.name} ({req.email}) · {req.budgetRange}
                      </span>
                    </div>
                    <p className="text-xs text-[#CFC3B2]">
                      Dimensions: <span className="font-mono">{req.length} × {req.width} × {req.thickness} {req.unitSystem}</span>
                      {req.woodTypes.length > 0 && ` · Wood: ${req.woodTypes.join(', ')}`}
                      {req.metalTypes.length > 0 && ` · Metal: ${req.metalTypes.join(', ')}`}
                    </p>
                    <p className="text-xs text-[#B8AA98]">{req.notes}</p>
                    {req.referenceImages.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {req.referenceImages.map((img) =>
                          img.dataUrl ? (
                            <img
                              key={img.id}
                              src={img.dataUrl}
                              alt={img.name}
                              className="w-16 h-16 object-cover border border-[#342B22]"
                            />
                          ) : (
                            <span
                              key={img.id}
                              className="px-2.5 py-1 text-[11px] font-mono text-[#CFC3B2] border border-[#342B22] bg-[#110E0B]"
                            >
                              {img.name}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'settings' && (
            <form onSubmit={handleSettingsSubmit} className="space-y-6 max-w-2xl">
              <div className="p-4 border border-[#2C241D] bg-[#181410] space-y-1 text-xs">
                <p className="font-semibold text-[#F2EAE0]">
                  Payment Gateway: Square
                </p>
                <p className="text-[#B8AA98]">
                  Checkout supports Square Web Payments (credit/debit cards, Square Pay wallets, and optional in-person Square Reader pickup). API credentials are kept strictly server-side in production.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1">
                  <span className="text-xs text-[#CFC3B2]">Store Name</span>
                  <input
                    type="text"
                    value={draftSettings.storeName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, storeName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[#CFC3B2]">Confirmation Email Sender</span>
                  <input
                    type="email"
                    value={draftSettings.contactEmail}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, contactEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[#CFC3B2]">Sales Tax Rate (%)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="25"
                    value={draftSettings.taxRatePercent}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        taxRatePercent: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[#CFC3B2]">Free Shipping Threshold ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={draftSettings.freeShippingThreshold}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        freeShippingThreshold: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[#CFC3B2]">Standard Shipping ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={draftSettings.standardShipping}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        standardShipping: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[#CFC3B2]">Express Shipping ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={draftSettings.expressShipping}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        expressShipping: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-6 text-xs text-[#CFC3B2]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftSettings.allowLocalPickup}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        allowLocalPickup: e.target.checked,
                      })
                    }
                    className="accent-[#C98A3C]"
                  />
                  <span>Enable Local Workshop Pickup</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftSettings.enableCashOnPickup}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        enableCashOnPickup: e.target.checked,
                      })
                    }
                    className="accent-[#C98A3C]"
                  />
                  <span>Allow Pay at Pickup (Square Reader / Cash)</span>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs text-[#CFC3B2]">Confirmation Email Footer Note</span>
                <textarea
                  rows={3}
                  value={draftSettings.emailFooterNote}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, emailFooterNote: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm"
                />
              </label>

              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer"
              >
                Save Store Settings
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
