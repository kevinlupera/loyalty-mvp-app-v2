import { importPKCS8, SignJWT } from 'jose';

const WALLET_BASE = 'https://walletobjects.googleapis.com/walletobjects/v1';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

interface ServiceAccount {
  client_email: string;
  private_key: string;
}

export class WalletClient {
  private sa: ServiceAccount;
  private issuerId: string;
  private token: string | null = null;
  private tokenExp = 0;

  constructor(issuerId: string, serviceAccountJson: string) {
    this.issuerId = issuerId;
    this.sa = JSON.parse(serviceAccountJson) as ServiceAccount;
  }

  private objectId(suffix: string) { return `${this.issuerId}.${suffix}`; }

  private async getToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExp - 30_000) return this.token;

    const now = Math.floor(Date.now() / 1000);
    const key = await importPKCS8(this.sa.private_key, 'RS256');

    const assertion = await new SignJWT({
      scope: 'https://www.googleapis.com/auth/wallet_object.issuer',
    })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer(this.sa.client_email)
      .setAudience(TOKEN_URL)
      .setIssuedAt(now)
      .setExpirationTime(now + 3600)
      .sign(key);

    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${assertion}`,
    });

    const data = (await res.json()) as { access_token: string; expires_in: number };
    this.token = data.access_token;
    this.tokenExp = Date.now() + data.expires_in * 1000;
    return this.token;
  }

  private async api(method: string, path: string, body?: unknown): Promise<unknown> {
    const token = await this.getToken();
    const res = await fetch(`${WALLET_BASE}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`Wallet API ${res.status}: ${await res.text()}`);
    return res.json();
  }

  private async exists(path: string): Promise<boolean> {
    const token = await this.getToken();
    const res = await fetch(`${WALLET_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.status !== 404;
  }

  async upsertClass(classSuffix: string, name: string, backgroundColor: string, logoUrl?: string, heroImageUrl?: string, issuerName?: string, language?: string): Promise<void> {
    const classId = this.objectId(classSuffix);
    const memberLabel = language === 'es' ? 'Miembro' : 'Member';
    const body: Record<string, unknown> = {
      id: classId,
      issuerName: issuerName || 'Loyalty Program',
      programName: name,
      reviewStatus: 'UNDER_REVIEW',
      cardTitle: { defaultValue: { language: language === 'es' ? 'es' : 'en-US', value: name } },
      hexBackgroundColor: backgroundColor,
      rewardsTierLabel: memberLabel,
      programLogo: {
        sourceUri: {
          uri: logoUrl || 'https://loyalty-mvp-app.pages.dev/default-logo.png',
        },
        contentDescription: { defaultValue: { language: 'en-US', value: name } },
      },
    };
    if (heroImageUrl) {
      body.heroImage = {
        sourceUri: { uri: heroImageUrl },
        contentDescription: { defaultValue: { language: 'en-US', value: name } },
      };
    }
    if (await this.exists(`/loyaltyClass/${encodeURIComponent(classId)}`)) {
      await this.api('PATCH', `/loyaltyClass/${encodeURIComponent(classId)}`, body);
    } else {
      await this.api('POST', '/loyaltyClass', body);
    }
  }

  async upsertObject(
    classSuffix: string,
    objectSuffix: string,
    opts: {
      accountHolderName: string;
      barcodeValue: string;
      points: number;
      barcodeType?: string;
      language?: string;
      minReward?: { name: string; pointsCost: number };
    }
  ): Promise<string> {
    const objectId = this.objectId(objectSuffix);
    const lang = opts.language === 'es' ? 'es' : 'en';
    const labels = {
      en: { points: 'Points', scan: 'Scan to earn points', reward: 'Reward' },
      es: { points: 'Puntos', scan: 'Escanea para ganar puntos', reward: 'Premio' },
    }[lang];

    const body: Record<string, unknown> = {
      classId: this.objectId(classSuffix),
      state: 'ACTIVE',
      accountName: opts.accountHolderName,
      loyaltyPoints: { label: labels.points, balance: { string: String(opts.points) } },
      barcode: { type: opts.barcodeType ?? 'QR_CODE', value: opts.barcodeValue, alternateText: labels.scan },
    };

    if (opts.minReward) {
      body.textModulesData = [{
        id: 'min-reward',
        header: labels.reward,
        body: `${opts.minReward.name} — ${opts.minReward.pointsCost} ${labels.points}`,
      }];
    }
    if (await this.exists(`/loyaltyObject/${encodeURIComponent(objectId)}`)) {
      await this.api('PATCH', `/loyaltyObject/${encodeURIComponent(objectId)}`, body);
    } else {
      await this.api('POST', '/loyaltyObject', { id: objectId, ...body });
    }
    return objectId;
  }

  async updatePoints(objectSuffix: string, points: number): Promise<void> {
    const objectId = this.objectId(objectSuffix);
    await this.api('PATCH', `/loyaltyObject/${encodeURIComponent(objectId)}`, {
      loyaltyPoints: { label: 'Points', balance: { string: String(points) } },
    });
  }

  async addMessage(objectSuffix: string, header: string, body: string, msgId: string): Promise<void> {
    const objectId = this.objectId(objectSuffix);
    await this.api('POST', `/loyaltyObject/${encodeURIComponent(objectId)}/addMessage`, {
      message: { id: msgId, header, body, messageType: 'TEXT_AND_NOTIFY' },
    });
  }

  async saveToWalletJwt(objectId: string): Promise<string> {
    const key = await importPKCS8(this.sa.private_key, 'RS256');
    return new SignJWT({
      aud: 'google',
      origins: ['www.google.com', 'pay.google.com'],
      typ: 'savetowallet',
      payload: { loyaltyObjects: [{ id: objectId }] },
    } as Record<string, unknown>)
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
      .setIssuer(this.sa.client_email)
      .setIssuedAt()
      .sign(key);
  }
}

export function getWallet(env: { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string }): WalletClient | null {
  if (!env.GOOGLE_ISSUER_ID || !env.GOOGLE_SERVICE_ACCOUNT) return null;
  try { return new WalletClient(env.GOOGLE_ISSUER_ID, env.GOOGLE_SERVICE_ACCOUNT); }
  catch { return null; }
}
