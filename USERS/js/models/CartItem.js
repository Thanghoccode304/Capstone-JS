import Product from "./Product.js";

class CartItem {
  // Khởi tạo sản phẩm trong giỏ và chuẩn hóa số lượng tối thiểu là 1.
  constructor(product, quantity = 1) {
    this.product =
      product instanceof Product
        ? product
        : new Product(
            product.id,
            product.name,
            product.price,
            product.screen,
            product.backCamera,
            product.frontCamera,
            product.img,
            product.desc,
            product.type,
          );
    this.quantity = Math.max(1, Math.floor(Number(quantity) || 1));
  }
}

export default CartItem;
