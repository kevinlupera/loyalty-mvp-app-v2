import { renderSVG } from 'uqr';

export function generateQrSvg(data: string): string {
  return renderSVG(data, { ecc: 'M' });
}

export async function storeQr(r2: R2Bucket, key: string, data: string): Promise<void> {
  const svg = generateQrSvg(data);
  await r2.put(key, svg, {
    httpMetadata: { contentType: 'image/svg+xml' },
  });
}
