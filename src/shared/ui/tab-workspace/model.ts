export function headerOffset() {
  return (
    12 +
    Array.from(document.querySelectorAll('.topbar, .domain-tabs')).reduce(
      (sum, element) => sum + element.getBoundingClientRect().height,
      0,
    )
  );
}
