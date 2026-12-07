/**
 * Lớp đối tượng Product đại diện cho một sản phẩm điện thoại.
 */
export class Product {
  /**
   * @param {Object} data
   * @param {string} [data.id]
   * @param {string} data.name
   * @param {number|string} data.price
   * @param {string} data.screen
   * @param {string} data.backCamera
   * @param {string} data.frontCamera
   * @param {string} data.img
   * @param {string} data.desc
   * @param {string} data.type
   */
  constructor({
    id = "",
    name = "",
    price = 0,
    screen = "",
    backCamera = "",
    frontCamera = "",
    img = "",
    desc = "",
    type = "",
  } = {}) {
    this.id = id;
    this.name = name;
    this.price = Number(price) || 0;
    this.screen = screen;
    this.backCamera = backCamera;
    this.frontCamera = frontCamera;
    this.img = img;
    this.desc = desc;
    this.type = type;
  }

  /**
   * Chuẩn hóa loại sản phẩm về chữ thường để lọc/hiển thị đồng nhất.
   * @returns {string}
   */
  get normalizedType() {
    return String(this.type || "").trim().toLowerCase();
  }
}
