class Api {
  constructor() {}
  getProductListApi() {
    return axios({
      url: "https://6afc40c4892984c4494b3606.mockapi.io/Products",
      method: "GET",
    });
  }
}

export default Api;
