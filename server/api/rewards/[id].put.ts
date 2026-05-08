import type { RewardConfig } from '../../../app/types';

export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const reward = await dbGetReward(DB, getRouterParam(event, 'id')!);
  if (!reward) throw createError({ statusCode: 404, statusMessage: 'Reward not found' });
  const body = await readBody<Partial<RewardConfig>>(event);
  if (body.name !== undefined) reward.name = body.name;
  if (body.description !== undefined) reward.description = body.description;
  if (body.pointsCost !== undefined) reward.pointsCost = Number(body.pointsCost);
  await dbSaveReward(DB, reward);
  return reward;
});
