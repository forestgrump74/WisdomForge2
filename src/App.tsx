import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { AboutPage } from './components/AboutPage';
import { CartDrawer } from './components/CartDrawer';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ProductModal } from './components/ProductModal';
import { ShopPage } from './components/ShopPage';
import { StoreManagerModal } from './components/StoreManagerModal';
import { INITIAL_PRODUCTS, INITIAL_STORE_SETTINGS } from './data/catalog';
import { ADMIN_EMAIL, auth, googleProvider, testConnection } from './firebase';
import {
  createCustomOrderRequest,
  createGeneralInquiry,
  createOrderRecord,
  fetchCustomRequestsAdmin,
  fetchOrdersAdmin,
  fetchProducts,
  fetchStoreSettings,
  removeProduct,
  saveProduct,
  saveStoreSettings,
  seedDefaultCatalog,
  updateOrderStatusAdmin,
} from './services/firestoreService';
import {
  CartItem,
  CustomOrderRequest,
  GeneralInquiry,
  OrderRecord,
  PageRoute,
  Product,
  StoreSettings,
} from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [hasCloudProducts, setHasCloudProducts] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_STORE_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomOrderRequest[]>([]);
  const [, setInquiries] = useState<GeneralInquiry[]>([]);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [toast, setToast] = useState('');

  const isAdmin = Boolean(user?.emailVerified && user?.email === ADMIN_EMAIL);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 2800);
  };

  // Startup connection check & auth listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load public catalog & settings from Firestore (one-time reads; never seed on mount)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cloudProducts, cloudSettings] = await Promise.all([
          fetchProducts(),
          fetchStoreSettings(),
        ]);
        if (cancelled) return;
        if (cloudProducts.length > 0) {
          setProducts(cloudProducts);
          setHasCloudProducts(true);
        }
        if (cloudSettings) {
          setSettings(cloudSettings);
        }
      } catch (err) {
        console.error('Failed loading public store data:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load orders and custom requests only when verified admin opens Store Manager
  useEffect(() => {
    if (!authReady || !isAdmin || !managerOpen) return;
    let cancelled = false;
    (async () => {
      try {
        const [adminOrders, adminRequests] = await Promise.all([
          fetchOrdersAdmin(),
          fetchCustomRequestsAdmin(),
        ]);
        if (cancelled) return;
        setOrders(adminOrders);
        setCustomRequests(adminRequests);
      } catch (err) {
        console.error('Failed loading admin records:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, isAdmin, managerOpen]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in with Google');
    } catch (err) {
      console.error('Google sign-in failed:', err);
      notify('Sign-in was cancelled or unavailable.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setOrders([]);
    setCustomRequests([]);
    notify('Signed out');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, variant: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === variant
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { productId: product.id, variant, quantity }];
    });
    notify(`Added ${product.name} to your bag`);
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setProducts((prev) =>
      prev.map((product) => {
        const purchased = order.items
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (purchased === 0) return product;
        return { ...product, stock: Math.max(0, product.stock - purchased) };
      })
    );
    setCart([]);
    createOrderRecord(order).catch((err) => {
      console.error('Could not save order to Firestore:', err);
    });
    notify(`Order ${order.id} confirmed via Square`);
  };

  const handleSubmitCustomOrder = (request: CustomOrderRequest) => {
    setCustomRequests((prev) => [request, ...prev]);
    createCustomOrderRequest(request).catch((err) => {
      console.error('Could not save custom request to Firestore:', err);
    });
    notify(`Custom request ${request.id} submitted`);
  };

  const handleSubmitInquiry = (inquiry: GeneralInquiry) => {
    setInquiries((prev) => [inquiry, ...prev]);
    createGeneralInquiry(inquiry).catch((err) => {
      console.error('Could not save inquiry to Firestore:', err);
    });
    notify(`Inquiry ${inquiry.id} sent`);
  };

  const handleAddProduct = async (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    if (isAdmin) {
      await saveProduct(product);
      setHasCloudProducts(true);
    }
  };

  const handleUpdateProduct = async (product: Product) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === product.id ? product : item))
    );
    if (isAdmin) {
      await saveProduct(product);
      setHasCloudProducts(true);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== productId));
    if (isAdmin) {
      await removeProduct(productId);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderRecord['status']
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    if (isAdmin) {
      await updateOrderStatusAdmin(orderId, status);
    }
  };

  const handleUpdateSettings = async (next: StoreSettings) => {
    setSettings(next);
    if (isAdmin) {
      await saveStoreSettings(next);
    }
  };

  const handleSeedCloudCatalog = async () => {
    if (!isAdmin) return;
    await seedDefaultCatalog(INITIAL_PRODUCTS);
    setProducts(INITIAL_PRODUCTS);
    setHasCloudProducts(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#110E0B] text-[#F2EAE0]">
      <Header
        currentPage={currentPage}
        cartCount={cartCount}
        onNavigate={setCurrentPage}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            products={products}
            onNavigate={setCurrentPage}
            onSelectProduct={setSelectedProduct}
            onAddToCart={handleAddToCart}
          />
        )}
        {currentPage === 'shop' && (
          <ShopPage
            products={products}
            settings={settings}
            onSelectProduct={setSelectedProduct}
            onAddToCart={handleAddToCart}
            onOpenStoreManager={() => setManagerOpen(true)}
          />
        )}
        {currentPage === 'about' && <AboutPage onNavigate={setCurrentPage} />}
        {currentPage === 'contact' && (
          <ContactPage
            settings={settings}
            onSubmitCustomOrder={handleSubmitCustomOrder}
            onSubmitInquiry={handleSubmitInquiry}
          />
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={setCurrentPage}
        onOpenStoreManager={() => setManagerOpen(true)}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={products}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
      />

      <StoreManagerModal
        open={managerOpen}
        products={products}
        orders={orders}
        customRequests={customRequests}
        settings={settings}
        user={user}
        isAdmin={isAdmin}
        hasCloudProducts={hasCloudProducts}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSeedCloudCatalog={handleSeedCloudCatalog}
        onClose={() => setManagerOpen(false)}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdateSettings={handleUpdateSettings}
        onResetCatalog={() => setProducts(INITIAL_PRODUCTS)}
      />

      {/* Quiet transient toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 bg-[#1E1813] border border-[#C98A3C]/55 text-xs font-medium text-[#F2EAE0] shadow-lg animate-settle"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
