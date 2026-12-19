import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  CustomOrderRequest,
  GeneralInquiry,
  OrderRecord,
  Product,
  StoreSettings,
} from '../types';

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

function sanitizeProduct(product: Product): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: product.id.slice(0, 64),
    name: product.name.trim().slice(0, 120),
    category: product.category,
    categoryLabel: product.categoryLabel.trim().slice(0, 40),
    price: Math.max(0, Math.min(50000, Number(product.price) || 0)),
    stock: Math.max(0, Math.min(10000, Math.floor(Number(product.stock) || 0))),
    featured: Boolean(product.featured),
    material: product.material.trim().slice(0, 140),
    dimensions: product.dimensions.trim().slice(0, 100),
    weight: product.weight.trim().slice(0, 60),
    finish: product.finish.trim().slice(0, 100),
    variants: (product.variants.length > 0 ? product.variants : ['Standard'])
      .slice(0, 8)
      .map((v) => v.trim().slice(0, 60)),
    description: product.description.trim().slice(0, 1200),
    careNote: product.careNote.trim().slice(0, 600),
    runeMark: product.runeMark.slice(0, 8),
    svgMotif: product.svgMotif,
    plateTone: product.plateTone,
  };
  if (product.image) {
    payload.image = product.image.slice(0, 300);
  }
  if (product.imagePosition) {
    payload.imagePosition = product.imagePosition.slice(0, 40);
  }
  return payload;
}

function sanitizeSettings(settings: StoreSettings): Record<string, unknown> {
  return {
    storeName: settings.storeName.trim().slice(0, 80),
    contactEmail: settings.contactEmail.trim().slice(0, 120),
    originLocation: settings.originLocation.trim().slice(0, 120),
    paymentPlatform: settings.paymentPlatform,
    taxRatePercent: Math.max(0, Math.min(25, Number(settings.taxRatePercent) || 0)),
    standardShipping: Math.max(0, Math.min(500, Number(settings.standardShipping) || 0)),
    expressShipping: Math.max(0, Math.min(1000, Number(settings.expressShipping) || 0)),
    freeShippingThreshold: Math.max(0, Math.min(5000, Number(settings.freeShippingThreshold) || 0)),
    allowLocalPickup: Boolean(settings.allowLocalPickup),
    enableCashOnPickup: Boolean(settings.enableCashOnPickup),
    emailFooterNote: settings.emailFooterNote.trim().slice(0, 800),
    leadTimeNote: settings.leadTimeNote.trim().slice(0, 300),
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Product);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProduct(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await setDoc(doc(db, 'products', product.id), sanitizeProduct(product));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultCatalog(products: Product[]): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    products.slice(0, 20).forEach((product) => {
      batch.set(doc(db, 'products', product.id), sanitizeProduct(product));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const path = 'settings/store';
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    return snap.exists() ? (snap.data() as StoreSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), sanitizeSettings(settings));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderRecord(order: OrderRecord): Promise<void> {
  const path = `orders/${order.id}`;
  const uid = auth.currentUser?.uid || 'guest';
  try {
    await setDoc(doc(db, 'orders', order.id), {
      id: order.id.slice(0, 64),
      userId: uid.slice(0, 128),
      createdAt: serverTimestamp(),
      customerName: order.customerName.trim().slice(0, 120),
      customerEmail: order.customerEmail.trim().slice(0, 160),
      customerPhone: order.customerPhone.trim().slice(0, 40),
      shippingAddress: order.shippingAddress.trim().slice(0, 240),
      cityStatePostal: order.cityStatePostal.trim().slice(0, 160),
      shippingMethod: order.shippingMethod,
      paymentMethod: order.paymentMethod.trim().slice(0, 100),
      items: order.items.slice(0, 25).map((item) => ({
        productId: item.productId.slice(0, 64),
        name: item.name.slice(0, 120),
        variant: item.variant.slice(0, 60),
        unitPrice: Number(item.unitPrice) || 0,
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      })),
      subtotal: Math.max(0, Number(order.subtotal) || 0),
      shippingCost: Math.max(0, Number(order.shippingCost) || 0),
      taxAmount: Math.max(0, Number(order.taxAmount) || 0),
      total: Math.max(0, Number(order.total) || 0),
      status: 'Confirmed',
      notes: order.notes.trim().slice(0, 600),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOrdersAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<OrderRecord, 'createdAt'>),
          createdAt: toIsoDate(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderRecord['status']
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createCustomOrderRequest(
  request: CustomOrderRequest
): Promise<void> {
  const path = `customRequests/${request.id}`;
  const uid = auth.currentUser?.uid || 'guest';
  try {
    await setDoc(doc(db, 'customRequests', request.id), {
      id: request.id.slice(0, 64),
      userId: uid.slice(0, 128),
      createdAt: serverTimestamp(),
      name: request.name.trim().slice(0, 120),
      email: request.email.trim().slice(0, 160),
      phone: request.phone.trim().slice(0, 40),
      desiredDate: request.desiredDate.slice(0, 30),
      pieceType: request.pieceType.trim().slice(0, 100),
      materialCategory: request.materialCategory,
      woodTypes: request.woodTypes.slice(0, 10),
      metalTypes: request.metalTypes.slice(0, 10),
      unitSystem: request.unitSystem,
      length: request.length.trim().slice(0, 30),
      width: request.width.trim().slice(0, 30),
      thickness: request.thickness.trim().slice(0, 30),
      finishStyle: request.finishStyle.trim().slice(0, 100),
      handleStyle: request.handleStyle.trim().slice(0, 100),
      engravingText: request.engravingText.trim().slice(0, 40),
      budgetRange: request.budgetRange.trim().slice(0, 60),
      notes: request.notes.trim().slice(0, 2000),
      referenceImageNames: request.referenceImages.slice(0, 4).map((img) => img.name.slice(0, 120)),
      status: 'New',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCustomRequestsAdmin(): Promise<CustomOrderRequest[]> {
  const path = 'customRequests';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const names = Array.isArray(data.referenceImageNames)
          ? (data.referenceImageNames as string[])
          : [];
        return {
          ...(data as Omit<CustomOrderRequest, 'createdAt' | 'referenceImages'>),
          createdAt: toIsoDate(data.createdAt),
          referenceImages: names.map((name, idx) => ({
            id: `${data.id}-img-${idx}`,
            name,
            size: 0,
            dataUrl: '',
          })),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createGeneralInquiry(inquiry: GeneralInquiry): Promise<void> {
  const path = `inquiries/${inquiry.id}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiry.id), {
      id: inquiry.id.slice(0, 64),
      createdAt: serverTimestamp(),
      name: inquiry.name.trim().slice(0, 120),
      email: inquiry.email.trim().slice(0, 160),
      subject: inquiry.subject.trim().slice(0, 160),
      message: inquiry.message.trim().slice(0, 2000),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
