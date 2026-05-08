export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;
  const card = await dbGetCard(DB, getRouterParam(event, 'objectId')!);
  if (!card) throw createError({ statusCode: 404, statusMessage: 'Card not found' });

  if (!card.walletJwt) {
    const wallet = getWallet(env as { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string });
    if (wallet) {
      try {
        card.walletJwt = await wallet.saveToWalletJwt(card.objectId);
        card.walletUrl = `https://pay.google.com/gp/v/save/${card.walletJwt}`;
        await dbSaveCard(DB, card);
      } catch (e) {
        console.error('JWT gen failed:', e);
      }
    }
  }

  return card;
});
