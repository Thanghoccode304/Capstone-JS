const STORAGE_KEY_API = "capstone_admin_api_url";

export const DEFAULT_API_URL =
  "https://6afc40c4892984c4494b3606.mockapi.io/Products";

// Lấy địa chỉ API đã lưu hoặc dùng URL mặc định khi chưa cấu hình.
export function getApiUrl() {
  return localStorage.getItem(STORAGE_KEY_API)?.trim() || DEFAULT_API_URL;
}

export const productService = {
  // Gọi API lấy danh sách sản phẩm và kiểm tra dữ liệu trả về là mảng.
  async getProducts() {
    const response = await axios.get(getApiUrl());

    if (!Array.isArray(response.data)) {
      throw new Error("Dữ liệu API phải là một mảng sản phẩm.");
    }

    return response.data;
  },
};
