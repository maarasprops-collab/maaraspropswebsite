"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { EnquiryItem, Product, SiteSettings } from "@/types";

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextValue {
  wishlistIds: number[];
  wishlistProducts: Product[];
  enquiryBag: EnquiryItem[];
  totalBagItems: number;
  settings: SiteSettings;
  quickViewProduct: Product | null;
  askPriceProduct: Product | null;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  openAskPrice: (product: Product) => void;
  closeAskPrice: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: number) => boolean;
  addToEnquiryBag: (product: Product, quantity?: number, selectedColor?: string) => void;
  updateBagQuantity: (productId: number, selectedColor: string | undefined, delta: number) => void;
  removeFromBag: (productId: number, selectedColor?: string) => void;
  clearBag: () => void;
  notify: (text: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const WISHLIST_KEY = "maaras_wishlist_v1";
const BAG_KEY = "maaras_enquiry_bag_v1";

export function StoreProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings: SiteSettings;
}) {
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [enquiryBag, setEnquiryBag] = useState<EnquiryItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [askPriceProduct, setAskPriceProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) {
        setWishlistProducts(JSON.parse(savedWish) as Product[]);
      }
      const savedBag = localStorage.getItem(BAG_KEY);
      if (savedBag) {
        setEnquiryBag(JSON.parse(savedBag) as EnquiryItem[]);
      }
    } catch {
      // Ignore malformed localStorage state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistProducts));
    } catch {
      // Ignore quota errors
    }
  }, [wishlistProducts, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(enquiryBag));
    } catch {
      // Ignore quota errors
    }
  }, [enquiryBag, hydrated]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          notify(`Removed "${product.name}" from Wishlist`);
          return prev.filter((p) => p.id !== product.id);
        }
        notify(`Saved "${product.name}" to Wishlist`);
        return [product, ...prev];
      });
    },
    [notify]
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlistProducts.some((p) => p.id === productId),
    [wishlistProducts]
  );

  const addToEnquiryBag = useCallback(
    (product: Product, quantity = 1, selectedColor?: string) => {
      const color = selectedColor || product.available_colors?.[0] || undefined;
      setEnquiryBag((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.selectedColor === color
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            productCode: product.product_code,
            slug: product.slug,
            image: product.images?.[0] || "/images/placeholders/cat-metal-props.webp",
            categoryName: product.category_name,
            quantity,
            selectedColor: color,
          },
        ];
      });
      notify(`Added "${product.name}" to Enquiry Bag`);
    },
    [notify]
  );

  const updateBagQuantity = useCallback(
    (productId: number, selectedColor: string | undefined, delta: number) => {
      setEnquiryBag((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.selectedColor === selectedColor) {
              const nextQty = item.quantity + delta;
              return nextQty > 0 ? { ...item, quantity: nextQty } : null;
            }
            return item;
          })
          .filter(Boolean) as EnquiryItem[]
      );
    },
    []
  );

  const removeFromBag = useCallback((productId: number, selectedColor?: string) => {
    setEnquiryBag((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.selectedColor === selectedColor)
      )
    );
  }, []);

  const clearBag = useCallback(() => {
    setEnquiryBag([]);
  }, []);

  const wishlistIds = wishlistProducts.map((p) => p.id);
  const totalBagItems = enquiryBag.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        wishlistIds,
        wishlistProducts,
        enquiryBag,
        totalBagItems,
        settings: initialSettings,
        quickViewProduct,
        askPriceProduct,
        searchOpen,
        setSearchOpen,
        openQuickView: setQuickViewProduct,
        closeQuickView: () => setQuickViewProduct(null),
        openAskPrice: setAskPriceProduct,
        closeAskPrice: () => setAskPriceProduct(null),
        toggleWishlist,
        isWishlisted,
        addToEnquiryBag,
        updateBagQuantity,
        removeFromBag,
        clearBag,
        notify,
      }}
    >
      {children}

      {/* Toast stack */}
      <div
        aria-live="polite"
        className="fixed bottom-24 right-5 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto rounded-sm border border-[#C5A059]/40 bg-[#191919] px-4 py-2.5 text-xs font-medium tracking-wide text-[#FAF7F0] shadow-xl"
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
