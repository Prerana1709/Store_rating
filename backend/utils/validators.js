const NAME_MIN = 20;
const NAME_MAX = 60;
const ADDRESS_MAX = 400;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPassword(password) {
  if (typeof password !== "string") return false;
  if (password.length < 8 || password.length > 16) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password)) return false;
  return true;
}

function validateName(name) {
  return typeof name === "string" && name.length >= NAME_MIN && name.length <= NAME_MAX;
}

function validateAddress(address) {
  if (address == null) return true;
  return typeof address === "string" && address.length <= ADDRESS_MAX;
}

module.exports = {
  isValidEmail,
  isValidPassword,
  validateName,
  validateAddress,
  NAME_MIN,
  NAME_MAX,
  ADDRESS_MAX,
};


