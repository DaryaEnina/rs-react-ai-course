import type { CartState } from './cart/cartSlice';
import type { ProductsState } from './products/productsSlice';

export interface RootState {
  products: ProductsState;
  cart: CartState;
}
