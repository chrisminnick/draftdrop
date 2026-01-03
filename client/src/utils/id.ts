export function id(prefix = "") {
  const rand = Math.random().toString(16).slice(2);
  return `${prefix}${Date.now().toString(16)}-${rand}`;
}
