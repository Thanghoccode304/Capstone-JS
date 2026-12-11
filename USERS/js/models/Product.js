export class Product {
  // Chuẩn hóa dữ liệu sản phẩm từ API thành các thuộc tính dùng trong giao diện.
  constructor({
    id = "",
    name = "",
    price = 0,
    screen = "",
    backCamera = "",
    frontCamera = "",
    img = "",
    image = "",
    thumbnail = "",
    desc = "",
    description = "",
    type = "",
  } = {}) {
    this.id = String(id ?? "");
    this.name = String(name || "Sản phẩm chưa có tên");
    this.price = Number(price) || 0;
    this.screen = String(screen ?? "");
    this.backCamera = String(backCamera ?? "");
    this.frontCamera = String(frontCamera ?? "");
    this.img =
      String(img || image || thumbnail || "") ||
      "https://placehold.co/600x600/f1f1ff/5b5ce2?text=NEXORA";
    this.desc = String(desc || description || "");
    this.type = String(type ?? "").trim().toLowerCase();
  }

  // Trả về loại sản phẩm đã được chuẩn hóa để phục vụ lọc dữ liệu.
  get normalizedType() {
    return this.type;
  }
}
