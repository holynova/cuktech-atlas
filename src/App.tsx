import { useState } from 'react';
import { PRODUCTS } from './data';
import type { Product } from './types/product';
import { ProductDetailDrawer } from './components/ProductDetailDrawer';
import { ProtoMinimal } from './prototypes/ProtoMinimal';

export function App() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="app-root theme-minimal">
      <ProtoMinimal
        products={PRODUCTS}
        onSelectProduct={setSelectedProduct}
      />

      <ProductDetailDrawer
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        theme="light"
      />
    </div>
  );
}

export default App;
