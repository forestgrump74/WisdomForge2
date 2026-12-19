import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, Check, CreditCard, Mail, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  CartItem,
  OrderRecord,
  Product,
  ShippingMethod,
  StoreSettings,
} from '../types';
import { ProductArtwork } from './ProductArtwork';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';
type SquarePaymentOption = 'square-card' | 'square-pay' | 'square-pickup';

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function CartDrawer({
  open,
  cart,
  products,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const [paymentOption, setPaymentOption] = useState<SquarePaymentOption>('square-card');

  // Customer info
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [cityStatePostal, setCityStatePostal] = useState('');
  const [notes, setNotes] = useState('');

  // Square preview card inputs (never persisted or transmitted)
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [showEmailPreview, setShowEmailPreview] = useState(true);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'confirmed' && cart.length > 0) {
      setStep('bag');
      setConfirmedOrder(null);
    }
  }, [open, cart.length, step]);

  useEffect(() => {
    if (shippingMethod !== 'pickup' && paymentOption === 'square-pickup') {
      setPaymentOption('square-card');
    }
  }, [shippingMethod, paymentOption]);

  if (!open) return null;

  const lineItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);

  const subtotal = lineItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const qualifiesFreeShipping = subtotal >= settings.freeShippingThreshold && subtotal > 0;

  const computeShipping = () => {
    if (lineItems.length === 0) return 0;
    if (shippingMethod === 'pickup') return 0;
    if (shippingMethod === 'express') return settings.expressShipping;
    return qualifiesFreeShipping ? 0 : settings.standardShipping;
  };

  const shippingCost = computeShipping();
  const taxAmount = Math.round(subtotal * (settings.taxRatePercent / 100) * 100) / 100;
  const total = subtotal + shippingCost + taxAmount;
  const remainingForFree = Math.max(0, settings.freeShippingThreshold - subtotal);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !customerEmail.trim()) {
      setError('Please enter your name and email address for the order confirmation.');
      return;
    }
    if (shippingMethod !== 'pickup' && (!shippingAddress.trim() || !cityStatePostal.trim())) {
      setError('Please enter your shipping street address, city, state, and postal code.');
      return;
    }
    if (paymentOption === 'square-card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (!cardholderName.trim() || digits.length < 12 || cardExpiry.length < 5 || cardCvv.length < 3) {
        setError('Please complete the Square card fields (or choose Square Pay / Pay on Pickup).');
        return;
      }
    }

    const last4 = cardNumber.replace(/\D/g, '').slice(-4);
    const paymentLabel =
      paymentOption === 'square-card'
        ? `Square Card ending in ${last4 || '0000'}`
        : paymentOption === 'square-pay'
        ? 'Square Pay Digital Wallet'
        : 'Square Reader (Pay on Pickup)';

    const order: OrderRecord = {
      id: `WF-${Math.floor(1040 + Math.random() * 8900)}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      shippingAddress: shippingMethod === 'pickup' ? 'Local Workshop Pickup' : shippingAddress.trim(),
      cityStatePostal: shippingMethod === 'pickup' ? settings.originLocation : cityStatePostal.trim(),
      shippingMethod,
      paymentMethod: paymentLabel,
      items: lineItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        variant: entry.variant,
        unitPrice: entry.product.price,
        quantity: entry.quantity,
      })),
      subtotal,
      shippingCost,
      taxAmount,
      total,
      status: 'Confirmed',
      notes: notes.trim(),
    };

    // Clear sensitive preview fields immediately
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');

    onCompleteOrder(order);
    setConfirmedOrder(order);
    setStep('confirmed');
    setShowEmailPreview(true);
  };

  const closeAndReset = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-settle"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag and Square checkout"
      onClick={closeAndReset}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg h-full bg-[#14100C] border-l border-[#342B22] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#2C241D] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('bag');
                }}
                aria-label="Back to bag"
                className="p-1.5 text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-xl text-[#F2EAE0]">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'checkout'
                ? 'Square Checkout'
                : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="Close bag"
            className="p-2 text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'bag' && (
            lineItems.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <p className="font-display text-xl text-[#F2EAE0]">Your bag is empty</p>
                <p className="text-sm text-[#B8AA98]">
                  Browse the shop to add hand-forged metal or carved wooden utensils.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Free shipping threshold progress */}
                <div className="p-4 border border-[#2C241D] bg-[#181410] space-y-2">
                  <p className="text-xs text-[#CFC3B2]">
                    {qualifiesFreeShipping ? (
                      'Your order qualifies for free standard shipping.'
                    ) : (
                      <>
                        Add{' '}
                        <span className="font-mono tabular-nums text-[#DDA052]">
                          ${remainingForFree.toFixed(2)}
                        </span>{' '}
                        more for free standard shipping.
                      </>
                    )}
                  </p>
                  <div className="h-1.5 w-full bg-[#2B231C] overflow-hidden">
                    <div
                      className="h-full bg-[#C98A3C] transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (subtotal / Math.max(1, settings.freeShippingThreshold)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Line Items */}
                <ul className="divide-y divide-[#262019]">
                  {lineItems.map(({ product, variant, quantity }) => (
                    <li key={`${product.id}-${variant}`} className="py-4 flex gap-4">
                      <div className="w-20 h-20 shrink-0 border border-[#2C241D] overflow-hidden bg-[#181410]">
                        <ProductArtwork product={product} compact className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#F2EAE0] truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#B8AA98]">{variant}</p>
                          </div>
                          <span className="font-mono text-sm text-[#F2EAE0] tabular-nums shrink-0">
                            ${(product.price * quantity).toFixed(2)}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#342B22] bg-[#181410]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${product.name}`}
                              onClick={() => onUpdateQty(product.id, variant, -1)}
                              className="w-7 h-7 flex items-center justify-center text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-mono tabular-nums text-[#F2EAE0]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${product.name}`}
                              onClick={() => onUpdateQty(product.id, variant, 1)}
                              className="w-7 h-7 flex items-center justify-center text-[#B8AA98] hover:text-[#F2EAE0] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id, variant)}
                            aria-label={`Remove ${product.name}`}
                            className="inline-flex items-center gap-1 text-xs text-[#B8AA98] hover:text-[#E88A6B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}

          {step === 'checkout' && (
            <form id="square-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-6" noValidate>
              {/* Contact & Delivery */}
              <div className="space-y-3.5">
                <h3 className="font-display text-base text-[#F2EAE0]">
                  1. Contact &amp; Shipping
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs text-[#B8AA98]">Full Name *</span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#B8AA98]">Email (for receipt) *</span>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C]"
                    />
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-xs text-[#B8AA98]">Phone (optional)</span>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] rounded-sm focus:border-[#C98A3C]"
                  />
                </label>

                <div className="space-y-2 pt-1">
                  <p className="text-xs text-[#B8AA98]">Delivery Method</p>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between gap-3 p-3 border border-[#342B22] bg-[#181410] cursor-pointer text-xs">
                      <span className="flex items-center gap-2.5 text-[#F2EAE0]">
                        <input
                          type="radio"
                          name="shippingMethod"
                          checked={shippingMethod === 'standard'}
                          onChange={() => setShippingMethod('standard')}
                          className="accent-[#C98A3C]"
                        />
                        Standard Shipping (3–5 business days)
                      </span>
                      <span className="font-mono tabular-nums text-[#DDA052]">
                        {qualifiesFreeShipping ? 'Free' : `$${settings.standardShipping.toFixed(2)}`}
                      </span>
                    </label>
                    <label className="flex items-center justify-between gap-3 p-3 border border-[#342B22] bg-[#181410] cursor-pointer text-xs">
                      <span className="flex items-center gap-2.5 text-[#F2EAE0]">
                        <input
                          type="radio"
                          name="shippingMethod"
                          checked={shippingMethod === 'express'}
                          onChange={() => setShippingMethod('express')}
                          className="accent-[#C98A3C]"
                        />
                        Express Shipping (1–2 business days)
                      </span>
                      <span className="font-mono tabular-nums text-[#F2EAE0]">
                        ${settings.expressShipping.toFixed(2)}
                      </span>
                    </label>
                    {settings.allowLocalPickup && (
                      <label className="flex items-center justify-between gap-3 p-3 border border-[#342B22] bg-[#181410] cursor-pointer text-xs">
                        <span className="flex items-center gap-2.5 text-[#F2EAE0]">
                          <input
                            type="radio"
                            name="shippingMethod"
                            checked={shippingMethod === 'pickup'}
                            onChange={() => setShippingMethod('pickup')}
                            className="accent-[#C98A3C]"
                          />
                          Local Workshop Pickup
                        </span>
                        <span className="font-mono tabular-nums text-[#DDA052]">Free</span>
                      </label>
                    )}
                  </div>
                </div>

                {shippingMethod !== 'pickup' && (
                  <div className="space-y-3 pt-1">
                    <label className="block space-y-1">
                      <span className="text-xs text-[#B8AA98]">Street Address *</span>
                      <input
                        type="text"
                        required
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="123 Timber Creek Rd"
                        className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm focus:border-[#C98A3C]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs text-[#B8AA98]">City, State &amp; Postal Code *</span>
                      <input
                        type="text"
                        required
                        value={cityStatePostal}
                        onChange={(e) => setCityStatePostal(e.target.value)}
                        placeholder="Portland, OR 97205"
                        className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm focus:border-[#C98A3C]"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Square Payment Section */}
              <div className="space-y-3.5 pt-4 border-t border-[#2C241D]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base text-[#F2EAE0]">
                    2. Payment via Square
                  </h3>
                  <span className="text-[11px] font-mono text-[#B8AA98]">
                    Square Web Payments
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <label className="flex items-center justify-between gap-2 p-3 border border-[#342B22] bg-[#181410] cursor-pointer text-xs">
                    <span className="flex items-center gap-2 text-[#F2EAE0]">
                      <input
                        type="radio"
                        name="paymentOption"
                        checked={paymentOption === 'square-card'}
                        onChange={() => setPaymentOption('square-card')}
                        className="accent-[#C98A3C]"
                      />
                      <CreditCard className="w-3.5 h-3.5 text-[#C98A3C]" />
                      Credit / Debit Card (Square)
                    </span>
                  </label>
                  <label className="flex items-center justify-between gap-2 p-3 border border-[#342B22] bg-[#181410] cursor-pointer text-xs">
                    <span className="flex items-center gap-2 text-[#F2EAE0]">
                      <input
                        type="radio"
                        name="paymentOption"
                        checked={paymentOption === 'square-pay'}
                        onChange={() => setPaymentOption('square-pay')}
                        className="accent-[#C98A3C]"
                      />
                      Square Pay / Apple Pay / Google Pay
                    </span>
                  </label>
                  {shippingMethod === 'pickup' && settings.enableCashOnPickup && (
                    <label className="flex items-center justify-between gap-2 p-3 border border-[#342B22] bg-[#181410] cursor-pointer text-xs">
                      <span className="flex items-center gap-2 text-[#F2EAE0]">
                        <input
                          type="radio"
                          name="paymentOption"
                          checked={paymentOption === 'square-pickup'}
                          onChange={() => setPaymentOption('square-pickup')}
                          className="accent-[#C98A3C]"
                        />
                        Pay at Pickup (Square Reader / Cash)
                      </span>
                    </label>
                  )}
                </div>

                {paymentOption === 'square-card' && (
                  <div className="p-4 border border-[#342B22] bg-[#110E0B] space-y-3">
                    <label className="block space-y-1">
                      <span className="text-xs text-[#B8AA98]">Cardholder Name</span>
                      <input
                        type="text"
                        value={cardholderName}
                        onChange={(e) => setCardholderName(e.target.value)}
                        placeholder="Name on card"
                        className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs text-[#B8AA98]">Card Number</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4532 0100 0000 4242"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs text-[#B8AA98]">Expiry</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="08/29"
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs text-[#B8AA98]">CVV</span>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="123"
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm"
                        />
                      </label>
                    </div>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-[#B8AA98]">
                  Preview checkout flow configured for Square. No real card is charged and card numbers are never saved.
                </p>

                <label className="block space-y-1">
                  <span className="text-xs text-[#B8AA98]">Order Notes (optional)</span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gift note, delivery instructions..."
                    className="w-full px-3 py-2 text-sm bg-[#181410] border border-[#342B22] text-[#F2EAE0] placeholder:text-[#B8AA98]/45 rounded-sm"
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#E88A6B]">
                  {error}
                </p>
              )}
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="space-y-6 animate-settle">
              <div className="flex items-center gap-3 text-[#DDA052]">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#C98A3C]/20">
                  <Check className="w-4 h-4" />
                </span>
                <span className="font-mono text-sm tabular-nums">
                  Order {confirmedOrder.id} Confirmed
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-2xl text-[#F2EAE0]">
                  Thank you, {confirmedOrder.customerName}
                </h3>
                <p className="text-sm text-[#CFC3B2]">
                  Paid via <span className="text-[#F2EAE0]">{confirmedOrder.paymentMethod}</span>. Your receipt and order confirmation email preview are ready below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEmailPreview((v) => !v)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#C98A3C] hover:text-[#DDA052] underline underline-offset-4 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{showEmailPreview ? 'Hide Confirmation Email' : 'View Confirmation Email'}</span>
              </button>

              {showEmailPreview && (
                <div className="border border-[#342B22] bg-[#181410] text-xs leading-relaxed">
                  <div className="px-4 py-3 border-b border-[#2C241D] space-y-1 text-[#B8AA98]">
                    <p>
                      <span className="text-[#F2EAE0]">From:</span> {settings.storeName} &lt;{settings.contactEmail}&gt;
                    </p>
                    <p>
                      <span className="text-[#F2EAE0]">To:</span> {confirmedOrder.customerEmail}
                    </p>
                    <p>
                      <span className="text-[#F2EAE0]">Subject:</span> Order {confirmedOrder.id} Confirmed — Preparing Your Piece
                    </p>
                  </div>
                  <div className="p-4 space-y-4 text-[#CFC3B2]">
                    <p>Hello {confirmedOrder.customerName},</p>
                    <p>
                      We have received your {settings.storeName} order processed through Square ({confirmedOrder.paymentMethod}).
                    </p>
                    <ul className="divide-y divide-[#2C241D] border-y border-[#2C241D]">
                      {confirmedOrder.items.map((item) => (
                        <li
                          key={`${item.productId}-${item.variant}`}
                          className="py-2 flex items-center justify-between gap-2"
                        >
                          <span>
                            {item.quantity}× {item.name} ({item.variant})
                          </span>
                          <span className="font-mono tabular-nums text-[#F2EAE0]">
                            ${(item.unitPrice * item.quantity).toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="space-y-1 font-mono tabular-nums">
                      <div className="flex justify-between">
                        <span className="text-[#B8AA98]">Subtotal</span>
                        <span>${confirmedOrder.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B8AA98]">Shipping</span>
                        <span>
                          {confirmedOrder.shippingCost === 0
                            ? 'Free'
                            : `$${confirmedOrder.shippingCost.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B8AA98]">Tax ({settings.taxRatePercent}%)</span>
                        <span>${confirmedOrder.taxAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#2C241D] text-[#DDA052] font-semibold">
                        <span>Total</span>
                        <span>${confirmedOrder.total.toFixed(2)}</span>
                      </div>
                    </div>
                    <p className="text-[#B8AA98]">{settings.emailFooterNote}</p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={closeAndReset}
                className="w-full px-5 py-3 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] rounded-sm cursor-pointer min-h-[44px]"
              >
                Continue Browsing
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {step !== 'confirmed' && lineItems.length > 0 && (
          <div className="px-6 py-5 border-t border-[#2C241D] bg-[#16110D] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#B8AA98]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#F2EAE0]">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#B8AA98]">
                <span>
                  Shipping ({shippingMethod === 'pickup' ? 'Pickup' : shippingMethod === 'express' ? 'Express' : 'Standard'})
                </span>
                <span className="font-mono tabular-nums text-[#F2EAE0]">
                  {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-[#B8AA98]">
                <span>Estimated Tax ({settings.taxRatePercent}%)</span>
                <span className="font-mono tabular-nums text-[#F2EAE0]">
                  ${taxAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#2C241D] text-base font-semibold text-[#F2EAE0]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#DDA052]">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full px-5 py-3.5 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] transition-colors rounded-sm cursor-pointer min-h-[44px]"
              >
                Proceed to Square Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="square-checkout-form"
                className="w-full px-5 py-3.5 text-sm font-semibold bg-[#C98A3C] text-[#14100C] hover:bg-[#DDA052] transition-colors rounded-sm cursor-pointer min-h-[44px]"
              >
                Place Order via Square — ${total.toFixed(2)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
