import productsRaw from './products.json';
import type { Product } from '../types/product';

function productImageUrl(path: string): string {
  return path.startsWith('/images/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + path : path;
}

export const PRODUCTS: Product[] = (productsRaw as Product[]).map((product) => ({
  ...product,
  img: productImageUrl(product.img),
  colors: product.colors.map((color) => ({ ...color, img: productImageUrl(color.img) })),
}));
export const OFFICIAL_SITE_URL = 'https://cuktech.com.cn';
