const STORAGE_KEY_API = "capstone_admin_api_url";

export const DEFAULT_API_URL =
  "https://6afc40c4892984c4494b3606.mockapi.io/Products";

export function getApiUrl() {
  return localStorage.getItem(STORAGE_KEY_API)?.trim() || DEFAULT_API_URL;
}

export const productService = {
  async getProducts() {
    const response = await axios.get(getApiUrl());

    if (!Array.isArray(response.data)) {
      throw new Error("Dữ liệu API phải là một mảng sản phẩm.");
    }

    return response.data;
  },
};
