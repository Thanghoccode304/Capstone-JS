class Product {
  // Khởi tạo đối tượng sản phẩm từ dữ liệu API.
  constructor(
    id,
    name,
    price,
    screen,
    backCamera,
    frontCamera,
    img,
    desc,
    type,
  ) {
    this.id = String(id ?? "");
    this.name = String(name || "Sản phẩm chưa có tên");
    this.price = Number(price) || 0;
    this.screen = String(screen ?? "");
    this.backCamera = String(backCamera ?? "");
    this.frontCamera = String(frontCamera ?? "");
    this.img =
      String(img || "") ||
      "https://placehold.co/600x600/f1f1ff/5b5ce2?text=NEXORA";
    this.desc = String(desc ?? "");
    this.type = String(type ?? "")
      .trim()
      .toLowerCase();
  }

  // Trả về loại sản phẩm đã chuẩn hóa để lọc dữ liệu.
  get normalizedType() {
    return String(this.type || "")
      .trim()
      .toLowerCase();
  }
}

export default Product;
