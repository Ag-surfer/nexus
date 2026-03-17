import { eq, desc } from "drizzle-orm";
import { db } from "../index";
import { agentActivity, tutorMessages, type AgentActivity, type TutorMessage } from "../schema";

export function logAgentActivity(agent: string, action: string, details: string): void {
  db.insert(agentActivity).values({ agent, action, details }).run();
}

export function getRecentActivity(limit: number = 20): AgentActivity[] {
  return db
    .select()
    .from(agentActivity)
    .orderBy(desc(agentActivity.createdAt))
    .limit(limit)
    .all();
}

export function saveTutorMessage(lessonId: string, role: string, content: string): void {
  db.insert(tutorMessages).values({ lessonId, role, content }).run();
}

export function getTutorMessages(lessonId: string): TutorMessage[] {
  return db
    .select()
    .from(tutorMessages)
    .where(eq(tutorMessages.lessonId, lessonId))
    .orderBy(tutorMessages.createdAt)
    .all();
}
