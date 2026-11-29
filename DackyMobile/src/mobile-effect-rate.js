// Parse a sourced Mobile percentage effect into the existing runtime rate
// convention. A missing or unrecognized effect keeps its documented fallback.
export function mobileEffectRate(effect, fallback) {
  const match=String(effect??'').match(/([+-]?\d+(?:[.,]\d+)?)\s*%/);
  if(!match)return fallback;
  const percent=Number(match[1].replace(',','.'));
  return Number.isFinite(percent)?percent/100:fallback;
}
