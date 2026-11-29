// Shared client-side UI helpers (no dependencies, no side effects).
export function fuzzyMatch(text, query) {
  const value = String(text).toLowerCase();
  const needle = String(query).toLowerCase().trim();
  if (!needle) return true;
  let qi = 0;
  for (let ti = 0; ti < value.length && qi < needle.length; ti++) {
    if (value[ti] === needle[qi]) qi++;
  }
  return qi === needle.length;
}
