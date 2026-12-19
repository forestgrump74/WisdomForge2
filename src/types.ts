export type PageRoute = 'home' | 'shop' | 'about' | 'contact';

export type ProductCategory = 'forged-metal' | 'carved-wood' | 'sets-boards';

export type SvgMotif =
  | 'spatula'
  | 'ladle'
  | 'fork'
  | 'spoon'
  | 'board'
  | 'whisk'
  | 'tongs'
  | 'skimmer'
  | 'spreader'
  | 'scraper'
  | 'masher'
  | 'dipper'
  | 'roller'
  | 'cleaver'
  | 'poker'
  | 'saltcellar';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  stock: number;
  featured: boolean;
  material: string;
  dimensions: string;
  weight: string;
  finish: string;
  variants: string[];
  description: string;
  careNote: string;
  runeMark: string;
  image?: string;
  imagePosition?: string;
  svgMotif: SvgMotif;
  plateTone: 'charcoal' | 'walnut' | 'oak' | 'slate';
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export type PaymentPlatform = 'Square' | 'Shopify Checkout' | 'Invoice / Local Pickup';

export interface StoreSettings {
  storeName: string;
  contactEmail: string;
  originLocation: string;
  paymentPlatform: PaymentPlatform;
  taxRatePercent: number;
  standardShipping: number;
  expressShipping: number;
  freeShippingThreshold: number;
  allowLocalPickup: boolean;
  enableCashOnPickup: boolean;
  emailFooterNote: string;
  leadTimeNote: string;
}

export type ShippingMethod = 'standard' | 'express' | 'pickup';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  cityStatePostal: string;
  shippingMethod: ShippingMethod;
  paymentMethod: string;
  items: Array<{
    productId: string;
    name: string;
    variant: string;
    unitPrice: number;
    quantity: number;
  }>;
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  status: 'Confirmed' | 'Forging' | 'Shipped' | 'Delivered';
  notes: string;
}

export interface ReferenceImage {
  id: string;
  name: string;
  size: number;
  dataUrl: string;
}

export interface CustomOrderRequest {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  desiredDate: string;
  pieceType: string;
  materialCategory: 'metal' | 'wood' | 'combined';
  woodTypes: string[];
  metalTypes: string[];
  unitSystem: 'in' | 'cm';
  length: string;
  width: string;
  thickness: string;
  finishStyle: string;
  handleStyle: string;
  engravingText: string;
  budgetRange: string;
  notes: string;
  referenceImages: ReferenceImage[];
  status: 'New' | 'Quoted' | 'In Progress' | 'Completed';
}

export interface GeneralInquiry {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}
