export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const id = getRouterParam(event, 'id')!;
  if (!(await dbGetReward(DB, id))) throw createError({ statusCode: 404, statusMessage: 'Not found' });
  await dbDeleteReward(DB, id);
  setResponseStatus(event, 204);
  return null;
});
