import { NextResponse } from "next/server";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "@/services/db/queries/notifications";

export async function GET(): Promise<NextResponse> {
  try {
    const notificationsList = getNotifications(20);
    const unreadCount = getUnreadCount();
    return NextResponse.json({ notifications: notificationsList, unreadCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      ids?: number[];
      markAll?: boolean;
    };

    if (body.markAll) {
      markAllAsRead();
    } else if (body.ids) {
      for (const id of body.ids) {
        markAsRead(id);
      }
    }

    const notificationsList = getNotifications(20);
    const unreadCount = getUnreadCount();
    return NextResponse.json({ notifications: notificationsList, unreadCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
