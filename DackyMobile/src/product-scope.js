// Owner 2026-12-16 A01-C/A03-C/A04-C/A10-B: preserve source IDs and old property.
const archivedItems=new Set(['4915','4805','4806','4807','4406','6256','6625','95001']);
const retiredEvents=new Set(['sale_11_11','black_friday']);
export const archivedProductItem=id=>archivedItems.has(String(id));
export const retiredProductEvent=id=>retiredEvents.has(String(id));
// 95821–95830 deliberately excluded: owner retains them for rank/quest progression.
