import { eq, desc, sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { db } from "../index";
import { notes, type Note, type NewNote } from "../schema";

export function createNote(data: NewNote): Note {
  const id = data.id ?? uuid();
  db.insert(notes).values({ ...data, id }).run();
  return db.select().from(notes).where(eq(notes.id, id)).get()!;
}

export function getNotesByPath(pathId: string): Note[] {
  return db
    .select()
    .from(notes)
    .where(eq(notes.pathId, pathId))
    .orderBy(desc(notes.updatedAt))
    .all();
}

export function getNotesByLesson(lessonId: string): Note[] {
  return db
    .select()
    .from(notes)
    .where(eq(notes.lessonId, lessonId))
    .orderBy(notes.createdAt)
    .all();
}

export function updateNote(noteId: string, data: Partial<NewNote>): Note {
  db.update(notes)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(notes.id, noteId))
    .run();

  return db.select().from(notes).where(eq(notes.id, noteId)).get()!;
}

export function getNoteCount(): number {
  const result = db
    .select({ count: sql<number>`count(*)` })
    .from(notes)
    .get();

  return result?.count ?? 0;
}

export function getAllNotes(): Note[] {
  return db.select().from(notes).orderBy(desc(notes.updatedAt)).all();
}

export function getNoteById(noteId: string): Note | null {
  return db.select().from(notes).where(eq(notes.id, noteId)).get() ?? null;
}

export function deleteNote(noteId: string): boolean {
  const result = db.delete(notes).where(eq(notes.id, noteId)).run();
  return result.changes > 0;
}

/**
 * Find notes that contain [[wikilink]] references to a given note title.
 */
export function getBacklinks(noteTitle: string): Note[] {
  const pattern = `%[[${noteTitle}]]%`;
  return db
    .select()
    .from(notes)
    .where(sql`${notes.content} LIKE ${pattern}`)
    .orderBy(desc(notes.updatedAt))
    .all();
}

/**
 * Search notes by title and content.
 */
export function searchNotes(query: string): Note[] {
  const pattern = `%${query}%`;
  return db
    .select()
    .from(notes)
    .where(sql`${notes.title} LIKE ${pattern} OR ${notes.content} LIKE ${pattern}`)
    .orderBy(desc(notes.updatedAt))
    .all();
}
