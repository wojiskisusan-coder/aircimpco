import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRODUCTS, ProductItem } from '../data/siteConfig';
import { fetchProductsFromFirestore } from '../services/firestoreService';

interface CatalogContextValue {
  products: ProductItem[];
  loading: boolean;
  isSyncedWithCloud: boolean;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue>({
  products: PRODUCTS,
  loading: false,
  isSyncedWithCloud: false,
  refreshCatalog: async () => {},
});

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [isSyncedWithCloud, setIsSyncedWithCloud] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const remote = await fetchProductsFromFirestore();
      if (remote.length > 0) {
        setProducts(remote);
        setIsSyncedWithCloud(true);
      } else {
        setProducts(PRODUCTS);
        setIsSyncedWithCloud(false);
      }
    } catch {
      // Keep bundled catalog gracefully if Firestore is temporarily unreachable
      setProducts(PRODUCTS);
      setIsSyncedWithCloud(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider value={{ products, loading, isSyncedWithCloud, refreshCatalog }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  return useContext(CatalogContext);
}
