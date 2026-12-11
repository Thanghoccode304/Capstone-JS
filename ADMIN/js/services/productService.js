/**
 * Service gọi API sản phẩm bằng Axios.
 * Lưu ý: Link https://6afc40c4892984c4494b3605.mockapi.io/API/Product là link clone project trên MockAPI.
 * Sau khi bạn clone trên MockAPI và tạo resource (ví dụ: Products), hãy thay thế DEFAULT_API_URL
 * bằng endpoint thực tế của bạn (dạng: https://<project-id>.mockapi.io/Products).
 * Bạn cũng có thể dán trực tiếp URL mới ngay trên giao diện Admin (được lưu vào localStorage).
 */
const STORAGE_KEY_API = "capstone_admin_api_url";
export const DEFAULT_API_URL =
  "https://6afc40c4892984c4494b3605.mockapi.io/API/Product";

export function getApiUrl() {
  const saved = localStorage.getItem(STORAGE_KEY_API);
  return saved && saved.trim() ? saved.trim() : DEFAULT_API_URL;
}

export function setApiUrl(url) {
  const cleaned = String(url || "")
    .trim()
    .replace(/\/+$/, "");
  if (cleaned) {
    localStorage.setItem(STORAGE_KEY_API, cleaned);
  } else {
    localStorage.removeItem(STORAGE_KEY_API);
  }
}

export const productService = {
  /**
   * Lấy danh sách tất cả sản phẩm
   * @returns {Promise<Array>}
   */
  getProducts() {
    return axios.get(getApiUrl());
  },

  /**
   * Lấy chi tiết 1 sản phẩm theo ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  getProductById(id) {
    return axios.get(`${getApiUrl()}/${encodeURIComponent(id)}`);
  },

  /**
   * Thêm mới sản phẩm
   * @param {Object} productData
   * @returns {Promise<Object>}
   */
  createProduct(productData) {
    return axios.post(getApiUrl(), productData);
  },

  /**
   * Cập nhật sản phẩm theo ID
   * @param {string} id
   * @param {Object} productData
   * @returns {Promise<Object>}
   */
  updateProduct(id, productData) {
    return axios.put(`${getApiUrl()}/${encodeURIComponent(id)}`, productData);
  },

  /**
   * Xóa sản phẩm theo ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  deleteProduct(id) {
    return axios.delete(`${getApiUrl()}/${encodeURIComponent(id)}`);
  },
};
