export type Priority = 'none' | 'low' | 'medium' | 'high'
export type TaskStatus = 'open' | 'completed'
export type Theme = 'system' | 'light' | 'dark'
export interface Task { id: string; title: string; description: string; listId: string; labelIds: string[]; priority: Priority; dueAt?: string; status: TaskStatus; createdAt: string; updatedAt: string; completedAt?: string }
export interface TaskList { id: string; name: string; isSystem?: boolean; createdAt: string }
export interface Label { id: string; name: string; color: string; createdAt: string }
export interface Note { id: string; title: string; content: string; taskId?: string; createdAt: string; updatedAt: string }
export interface AppSettings { id: 'settings'; theme: Theme }
export interface Backup { schemaVersion: 1; exportedAt: string; data: { lists: TaskList[]; labels: Label[]; tasks: Task[]; notes: Note[]; settings: AppSettings[] } }
