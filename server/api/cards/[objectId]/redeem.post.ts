export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;
  const { rewardId } = await readBody<{ rewardId: string }>(event);

  const card = await dbGetCard(DB, getRouterParam(event, 'objectId')!);
  if (!card) throw createError({ statusCode: 404, statusMessage: 'Card not found' });

  const reward = await dbGetReward(DB, rewardId);
  if (!reward) throw createError({ statusCode: 404, statusMessage: 'Reward not found' });

  if (card.points < reward.pointsCost) {
    throw createError({
      statusCode: 400,
      statusMessage: `Puntos insuficientes. Necesitas ${reward.pointsCost}, tienes ${card.points}`,
    });
  }

  const newPoints = card.points - reward.pointsCost;
  const wallet = getWallet(env as { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string });
  if (wallet) {
    try { await wallet.updatePoints(card.objectSuffix, newPoints); } catch {}
  }

  card.points = newPoints;
  await dbSaveCard(DB, card);
  return { card, reward, pointsDeducted: reward.pointsCost };
});
