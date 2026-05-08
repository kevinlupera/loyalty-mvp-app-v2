export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const val = getRouterParam(event, 'value')!;
  const all = await dbAllCards(DB);
  const card = all.find((x) => x.barcodeValue === val || x.objectId === val);
  if (!card) {
    throw createError({ statusCode: 404, statusMessage: `No se encontró tarjeta. Valor escaneado: "${val}"` });
  }
  return card;
});
