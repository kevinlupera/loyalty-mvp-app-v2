export default defineNitroPlugin(async (nitroApp) => {
  if (process.env.NODE_ENV !== 'development') return;

  const _pkg = 'wrangler';
  const { getPlatformProxy } = await import(_pkg);
  const proxy = await getPlatformProxy({
    configPath: 'wrangler.jsonc',
    persist: { path: '.wrangler/state/v3' },
  }).catch((err) => {
    console.error('[cloudflare-dev] getPlatformProxy failed:', err);
    return null;
  });

  if (!proxy) return;

  nitroApp.hooks.hook('request', (event) => {
    event.context.cloudflare = {
      env: proxy.env as Env,
      context: proxy.ctx,
      cf: proxy.cf,
    };
  });

  nitroApp.hooks.hook('close', () => proxy.dispose());
});
