import { desc, eq, lt, sql } from "drizzle-orm";
import { db } from "../index";
import { notifications, type Notification, type NewNotification } from "../schema";

export function createNotification(
  data: Omit<NewNotification, "id" | "read" | "createdAt">,
): Notification {
  const result = db.insert(notifications).values(data).returning().get();
  return result;
}

export function getNotifications(limit = 20): Notification[] {
  return db
    .select()
    .from(notifications)
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .all();
}

export function getUnreadCount(): number {
  const row = db
    .select({ count: sql<number>`count(*)` })
    .from(notifications)
    .where(eq(notifications.read, false))
    .get();
  return row?.count ?? 0;
}

export function markAsRead(id: number): void {
  db.update(notifications)
    .set({ read: true })
    .where(eq(notifications.id, id))
    .run();
}

export function markAllAsRead(): void {
  db.update(notifications).set({ read: true }).run();
}

export function clearOldNotifications(daysOld = 30): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysOld);
  const cutoffStr = cutoff.toISOString().replace("T", " ").slice(0, 19);

  const result = db
    .delete(notifications)
    .where(lt(notifications.createdAt, cutoffStr))
    .returning({ id: notifications.id })
    .all();

  return result.length;
}
