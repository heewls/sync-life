import "@testing-library/jest-dom";

Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
  configurable: true,
  value: 560,
});
Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
  configurable: true,
  value: 300,
});
