import type { CardMetadata, NotificationRecord } from '../../../app/types';

export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;

  const { subject, message, filter } = await readBody<{
    subject: string;
    message: string;
    filter?: { type: 'all' | 'points_gte' | 'specific'; minPoints?: number; objectIds?: string[] };
  }>(event);

  if (!subject || !message) throw createError({ statusCode: 400, statusMessage: 'subject and message required' });

  const all = await dbAllCards(DB);
  let targets: CardMetadata[];

  if (!filter || filter.type === 'all') {
    targets = all;
  } else if (filter.type === 'points_gte') {
    targets = all.filter((x) => x.points >= (filter.minPoints ?? 0));
  } else {
    const ids = filter.objectIds ?? [];
    targets = all.filter((x) => ids.includes(x.objectId));
  }

  let walletSent = 0, walletFailed = 0, emailsSent = 0, emailsFailed = 0;
  const notifId = `notif-${Date.now()}`;

  const wallet = getWallet(env as { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string });
  if (wallet) {
    for (const card of targets) {
      try {
        await wallet.addMessage(card.objectSuffix, subject, message, notifId);
        walletSent++;
      } catch (e) {
        console.error(`Wallet push failed ${card.objectSuffix}:`, e);
        walletFailed++;
      }
    }
  }

  const resendKey = (env as { RESEND_API_KEY?: string }).RESEND_API_KEY;
  if (resendKey) {
    for (const card of targets.filter((x) => x.email)) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: 'loyalty@yourdomain.com',
            to: card.email,
            subject,
            html: `<h2>${subject}</h2><p>${message.replace(/\n/g, '<br>')}</p><hr>
              <small>Hola ${card.accountHolderName} — tienes <strong>${card.points} pts</strong> en ${card.name}.</small>`,
          }),
        });
        if (res.ok) emailsSent++; else emailsFailed++;
      } catch {
        emailsFailed++;
      }
    }
  }

  const record: NotificationRecord = {
    id: notifId,
    subject,
    message,
    recipients: targets.map((x) => x.objectId),
    recipientCount: targets.length,
    sentAt: new Date().toISOString(),
    status: walletFailed === 0 && emailsFailed === 0 ? 'sent' : 'partial',
    emailsSent,
    emailsFailed,
    walletSent,
    walletFailed,
  };

  await dbSaveNotification(DB, record);
  setResponseStatus(event, 201);
  return record;
});
