/**
 * Các hàm kiểm tra tính hợp lệ (Validation) cho form sản phẩm Admin.
 */

const URL_REGEX = /^https?:\/\/.+/i;

/**
 * Kiểm tra chuỗi không rỗng
 * @param {string} value
 * @returns {boolean}
 */
export function isNotEmpty(value) {
  return String(value ?? "").trim().length > 0;
}

/**
 * Kiểm tra giá tiền là số dương hợp lệ
 * @param {string|number} value
 * @returns {boolean}
 */
export function isPositiveNumber(value) {
  if (!isNotEmpty(value)) return false;
  const num = Number(value);
  return Number.isFinite(num) && num > 0;
}

/**
 * Kiểm tra định dạng URL ảnh
 * @param {string} value
 * @returns {boolean}
 */
export function isValidImageUrl(value) {
  return isNotEmpty(value) && URL_REGEX.test(String(value).trim());
}

/**
 * Kiểm tra toàn bộ dữ liệu form sản phẩm.
 * Trả về object { isValid: boolean, errors: Record<string, string> }.
 * @param {Object} formData
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateProductForm(formData) {
  const errors = {};

  if (!isNotEmpty(formData.name)) {
    errors.name = "Vui lòng nhập tên sản phẩm.";
  } else if (formData.name.trim().length < 2) {
    errors.name = "Tên sản phẩm phải có ít nhất 2 ký tự.";
  }

  if (!isNotEmpty(formData.price)) {
    errors.price = "Vui lòng nhập giá sản phẩm.";
  } else if (!isPositiveNumber(formData.price)) {
    errors.price = "Giá sản phẩm phải là số lớn hơn 0.";
  }

  if (!isNotEmpty(formData.screen)) {
    errors.screen = "Vui lòng nhập thông số màn hình.";
  }

  if (!isNotEmpty(formData.backCamera)) {
    errors.backCamera = "Vui lòng nhập thông số camera sau.";
  }

  if (!isNotEmpty(formData.frontCamera)) {
    errors.frontCamera = "Vui lòng nhập thông số camera trước.";
  }

  if (!isNotEmpty(formData.img)) {
    errors.img = "Vui lòng nhập đường dẫn hình ảnh.";
  } else if (!isValidImageUrl(formData.img)) {
    errors.img = "Đường dẫn hình ảnh phải bắt đầu bằng http:// hoặc https://.";
  }

  if (!isNotEmpty(formData.type)) {
    errors.type = "Vui lòng chọn loại sản phẩm.";
  }

  if (!isNotEmpty(formData.desc)) {
    errors.desc = "Vui lòng nhập mô tả sản phẩm.";
  } else if (formData.desc.trim().length < 5) {
    errors.desc = "Mô tả sản phẩm cần ít nhất 5 ký tự.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
