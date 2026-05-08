export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  return dbAllNotifications(DB);
});
