export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const q = ((getQuery(event).q as string) ?? '').toLowerCase().trim();
  if (!q) return [];
  const all = await dbAllCards(DB);
  return all.filter(
    (card) =>
      card.name.toLowerCase().includes(q) ||
      card.accountHolderName.toLowerCase().includes(q) ||
      card.objectId.toLowerCase().includes(q) ||
      (card.barcodeValue ?? '').toLowerCase().includes(q),
  );
});
