import type { CardMetadata, RewardConfig, NotificationRecord } from '../../app/types';
import type { LoyaltySettings } from '../../app/composables/useSettings';

export async function dbGetCard(db: D1Database, objectId: string): Promise<CardMetadata | undefined> {
  const row = await db.prepare('SELECT data FROM cards WHERE objectId = ?').bind(objectId).first<{ data: string }>();
  return row ? (JSON.parse(row.data) as CardMetadata) : undefined;
}

export async function dbAllCards(db: D1Database): Promise<CardMetadata[]> {
  const { results } = await db.prepare('SELECT data FROM cards').all<{ data: string }>();
  return results.map((r) => JSON.parse(r.data) as CardMetadata);
}

export async function dbSaveCard(db: D1Database, card: CardMetadata): Promise<void> {
  await db
    .prepare('INSERT OR REPLACE INTO cards (objectId, data) VALUES (?, ?)')
    .bind(card.objectId, JSON.stringify(card))
    .run();
}

export async function dbGetReward(db: D1Database, id: string): Promise<RewardConfig | undefined> {
  const row = await db.prepare('SELECT data FROM rewards WHERE id = ?').bind(id).first<{ data: string }>();
  return row ? (JSON.parse(row.data) as RewardConfig) : undefined;
}

export async function dbAllRewards(db: D1Database): Promise<RewardConfig[]> {
  const { results } = await db.prepare('SELECT data FROM rewards').all<{ data: string }>();
  return results.map((r) => JSON.parse(r.data) as RewardConfig);
}

export async function dbSaveReward(db: D1Database, reward: RewardConfig): Promise<void> {
  await db
    .prepare('INSERT OR REPLACE INTO rewards (id, data) VALUES (?, ?)')
    .bind(reward.id, JSON.stringify(reward))
    .run();
}

export async function dbDeleteReward(db: D1Database, id: string): Promise<void> {
  await db.prepare('DELETE FROM rewards WHERE id = ?').bind(id).run();
}

export async function dbAllNotifications(db: D1Database): Promise<NotificationRecord[]> {
  const { results } = await db
    .prepare('SELECT data FROM notifications ORDER BY rowid DESC')
    .all<{ data: string }>();
  return results.map((r) => JSON.parse(r.data) as NotificationRecord);
}

export async function dbSaveNotification(db: D1Database, n: NotificationRecord): Promise<void> {
  await db
    .prepare('INSERT OR REPLACE INTO notifications (id, data) VALUES (?, ?)')
    .bind(n.id, JSON.stringify(n))
    .run();
}

export async function dbGetSettings(db: D1Database): Promise<LoyaltySettings | undefined> {
  const row = await db.prepare('SELECT data FROM settings WHERE key = ?').bind('global').first<{ data: string }>();
  return row ? (JSON.parse(row.data) as LoyaltySettings) : undefined;
}

export async function dbSaveSettings(db: D1Database, s: LoyaltySettings): Promise<void> {
  await db
    .prepare('INSERT OR REPLACE INTO settings (key, data) VALUES (?, ?)')
    .bind('global', JSON.stringify(s))
    .run();
}
