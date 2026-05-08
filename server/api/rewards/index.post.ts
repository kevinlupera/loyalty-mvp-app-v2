import type { RewardConfig } from '../../../app/types';

export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const { name, description = '', pointsCost } = await readBody<{ name: string; description?: string; pointsCost: number }>(event);
  if (!name || pointsCost === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'name and pointsCost required' });
  }
  const reward: RewardConfig = {
    id: `reward-${Date.now()}`,
    name,
    description,
    pointsCost: Number(pointsCost),
    createdAt: new Date().toISOString(),
  };
  await dbSaveReward(DB, reward);
  setResponseStatus(event, 201);
  return reward;
});
