import { Product } from "./Product.js";

export class CartItem {
  constructor(product, quantity = 1) {
    this.product =
      product instanceof Product ? product : new Product(product);
    this.quantity = Math.max(1, Math.floor(Number(quantity) || 1));
  }
}
