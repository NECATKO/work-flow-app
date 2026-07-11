import Dexie, { type EntityTable } from 'dexie'
import type { AppSettings, Backup, Label, Note, Task, TaskList, Theme } from './types'

const now = () => new Date().toISOString()
const uid = () => crypto.randomUUID()

class WorkFlowDB extends Dexie {
  lists!: EntityTable<TaskList, 'id'>; labels!: EntityTable<Label, 'id'>; tasks!: EntityTable<Task, 'id'>; notes!: EntityTable<Note, 'id'>; settings!: EntityTable<AppSettings, 'id'>
  constructor() { super('work-flow'); this.version(1).stores({ lists: 'id,name', labels: 'id,name', tasks: 'id,listId,status,dueAt,createdAt,completedAt,*labelIds', notes: 'id,taskId,updatedAt', settings: 'id' }) }
}
export const db = new WorkFlowDB()
export const INBOX_ID = 'inbox'
export async function seed() { if (!await db.lists.count()) await db.lists.add({ id: INBOX_ID, name: 'Inbox', isSystem: true, createdAt: now() }); if (!await db.settings.get('settings')) await db.settings.put({ id: 'settings', theme: 'system' }) }
export async function createTask(input: Pick<Task, 'title'> & Partial<Omit<Task, 'id'|'title'|'createdAt'|'updatedAt'|'status'>>) { const timestamp = now(); const task: Task = { id: uid(), title: input.title.trim(), description: input.description ?? '', listId: input.listId ?? INBOX_ID, labelIds: input.labelIds ?? [], priority: input.priority ?? 'none', dueAt: input.dueAt, status: 'open', createdAt: timestamp, updatedAt: timestamp }; await db.tasks.add(task); return task }
export async function saveTask(task: Task) { await db.tasks.put({ ...task, title: task.title.trim(), updatedAt: now() }) }
export async function toggleTask(task: Task) { const done = task.status === 'open'; await db.tasks.update(task.id, { status: done ? 'completed' : 'open', completedAt: done ? now() : undefined, updatedAt: now() }) }
export async function removeList(list: TaskList) { if (list.isSystem) return; await db.transaction('rw', db.lists, db.tasks, async () => { const tasks = await db.tasks.where('listId').equals(list.id).toArray(); await Promise.all(tasks.map(task => db.tasks.update(task.id, { listId: INBOX_ID, updatedAt: now() }))); await db.lists.delete(list.id) }) }
export async function removeLabel(label: Label) { await db.transaction('rw', db.labels, db.tasks, async () => { const tasks = await db.tasks.toArray(); await Promise.all(tasks.filter(t => t.labelIds.includes(label.id)).map(t => db.tasks.update(t.id, { labelIds: t.labelIds.filter(id => id !== label.id), updatedAt: now() }))); await db.labels.delete(label.id) }) }
export async function removeTask(id: string) { await db.transaction('rw', db.tasks, db.notes, async () => { await db.tasks.delete(id); const notes = await db.notes.where('taskId').equals(id).toArray(); await Promise.all(notes.map(n => db.notes.update(n.id, { taskId: undefined, updatedAt: now() }))) }) }
export async function createList(name: string) { const item: TaskList = { id: uid(), name: name.trim(), createdAt: now() }; await db.lists.add(item); return item }
export async function createLabel(name: string) { const colors = ['#6d5ce7','#078f88','#c25e31','#a54877']; const item: Label = { id: uid(), name: name.trim(), color: colors[Math.floor(Math.random() * colors.length)], createdAt: now() }; await db.labels.add(item); return item }
export async function createNote(input: Pick<Note, 'title'|'content'|'taskId'>) { const timestamp = now(); const item: Note = { id: uid(), title: input.title.trim(), content: input.content, taskId: input.taskId, createdAt: timestamp, updatedAt: timestamp }; await db.notes.add(item); return item }
export async function saveNote(note: Note) { await db.notes.put({ ...note, title: note.title.trim(), updatedAt: now() }) }
export async function exportBackup(): Promise<Backup> { return { schemaVersion: 1, exportedAt: now(), data: { lists: await db.lists.toArray(), labels: await db.labels.toArray(), tasks: await db.tasks.toArray(), notes: await db.notes.toArray(), settings: await db.settings.toArray() } } }
export async function importBackup(value: unknown) { const backup = value as Backup; if (!backup || backup.schemaVersion !== 1 || !backup.data || !Array.isArray(backup.data.tasks) || !Array.isArray(backup.data.lists) || !Array.isArray(backup.data.notes) || !Array.isArray(backup.data.labels)) throw new Error('This is not a valid Work Flow backup.'); await db.transaction('rw', db.lists, db.labels, db.tasks, db.notes, db.settings, async () => { await Promise.all([db.lists.clear(), db.labels.clear(), db.tasks.clear(), db.notes.clear(), db.settings.clear()]); await db.lists.bulkAdd(backup.data.lists); await db.labels.bulkAdd(backup.data.labels); await db.tasks.bulkAdd(backup.data.tasks); await db.notes.bulkAdd(backup.data.notes); if (backup.data.settings?.length) await db.settings.bulkAdd(backup.data.settings) }); await seed() }
export async function setTheme(theme: Theme) { await db.settings.put({ id: 'settings', theme }) }
