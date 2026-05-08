import type { CardMetadata } from '../../../app/types';

export default defineEventHandler(async (event) => {
  const { DB, R2 } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;

  const body = await readBody<{
    name?: string;
    accountHolderName?: string;
    email?: string;
    phone?: string;
    points?: number;
    backgroundColor?: string;
    barcodeValue?: string;
    logoUrl?: string;
    heroImageUrl?: string;
    barcodeType?: string;
    issuerName?: string;
    language?: string;
    minReward?: { name: string; pointsCost: number };
  }>(event);

  const { name, accountHolderName, email = '', phone = '', points = 0, backgroundColor = '#4285F4', logoUrl, heroImageUrl, issuerName = 'Loyalty Program' } = body;
  const barcodeValue = body.barcodeValue || `LOYALTY${Date.now()}`;
  const barcodeType = body.barcodeType || 'QR_CODE';
  const language = body.language || 'en';
  const minReward = body.minReward;

  if (!name || !accountHolderName) {
    throw createError({ statusCode: 400, statusMessage: 'name and accountHolderName required' });
  }

  const ts = Date.now();
  const classSuffix = `class-${ts}`;
  const objectSuffix = `object-${ts}`;
  const origin = getRequestURL(event).origin;

  let objectId = `${(env as { GOOGLE_ISSUER_ID: string }).GOOGLE_ISSUER_ID}.${objectSuffix}`;
  let walletJwt: string | undefined;
  let walletUrl: string | undefined;

  const wallet = getWallet(env as { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string });
  if (wallet) {
    try {
      // only pass URLs publicly reachable by Google (must be HTTPS, not localhost)
      const publicLogoUrl = logoUrl?.startsWith('https://') ? logoUrl : undefined;
      const publicHeroUrl = heroImageUrl?.startsWith('https://') ? heroImageUrl : undefined;
      await wallet.upsertClass(classSuffix, name, backgroundColor, publicLogoUrl, publicHeroUrl, issuerName, language);
      objectId = await wallet.upsertObject(classSuffix, objectSuffix, { accountHolderName, barcodeValue, points, barcodeType, language, minReward });
      walletJwt = await wallet.saveToWalletJwt(objectId);
      walletUrl = `https://pay.google.com/gp/v/save/${walletJwt}`;
    } catch (e) {
      console.error('Wallet error:', e);
    }
  }

  let walletQrUrl = walletUrl ?? barcodeValue;
  let shortWalletUrl: string | undefined;
  if (walletUrl) {
    try {
      const res = await fetch('https://shortener.kevinlupera.workers.dev/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: walletUrl }),
      });
      if (res.ok) {
        const data = await res.json() as { url?: string };
        if (data.url) { walletQrUrl = data.url; shortWalletUrl = data.url; }
      }
    } catch {}
  }

  const walletQrKey = `qr/${objectSuffix}-wallet.svg`;
  const cashierQrKey = `qr/${objectSuffix}-cashier.svg`;
  await storeQr(R2, walletQrKey, walletQrUrl);
  await storeQr(R2, cashierQrKey, barcodeValue);

  const card: CardMetadata = {
    objectId,
    classSuffix,
    objectSuffix,
    name,
    accountHolderName,
    email: email || undefined,
    phone: phone || undefined,
    points,
    backgroundColor,
    barcodeValue,
    barcodeType,
    logoUrl: logoUrl || undefined,
    heroImageUrl: heroImageUrl || undefined,
    createdAt: new Date().toISOString(),
    walletJwt,
    walletUrl,
    shortWalletUrl,
    qrCode: `${origin}/${walletQrKey}`,
    cashierQr: `${origin}/${cashierQrKey}`,
  };

  await dbSaveCard(DB, card);
  setResponseStatus(event, 201);
  return card;
});
