export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const objectId = getRouterParam(event, 'objectId');
  if (!objectId) throw createError({ statusCode: 400, statusMessage: 'objectId required' });

  const existing = await dbGetCard(DB, objectId);
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Card not found' });

  await DB.prepare('DELETE FROM cards WHERE objectId = ?').bind(objectId).run();
  setResponseStatus(event, 204);
});
