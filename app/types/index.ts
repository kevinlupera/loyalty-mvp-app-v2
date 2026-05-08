export interface CardMetadata {
  objectId: string;
  classSuffix: string;
  objectSuffix: string;
  name: string;
  accountHolderName: string;
  points: number;
  backgroundColor: string;
  createdAt: string;
  email?: string;
  phone?: string;
  barcodeValue?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  barcodeType?: string;
  walletJwt?: string;
  walletUrl?: string;
  shortWalletUrl?: string;
  qrCode?: string;
  cashierQr?: string;
}

export interface RewardConfig {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  subject: string;
  message: string;
  recipients: string[];
  recipientCount: number;
  sentAt: string;
  status: 'sent' | 'queued' | 'partial';
  emailsSent: number;
  emailsFailed: number;
  walletSent: number;
  walletFailed: number;
}
