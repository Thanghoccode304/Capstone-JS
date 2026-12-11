const STORAGE_KEY_API = "capstone_admin_api_url";
const DEFAULT_API_URL =
  "https://6afc40c4892984c4494b3605.mockapi.io/API/Product";

function getApiUrl() {
  const saved = localStorage.getItem(STORAGE_KEY_API);
  return saved && saved.trim() ? saved.trim() : DEFAULT_API_URL;
}

class Api {
  constructor() {}
  getProductListApi() {
    return axios({
      url: getApiUrl(),
      method: "GET",
    });
  }
}

export default Api;
