import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it } from 'vitest'
import { INBOX_ID, createLabel, createList, createNote, createTask, db, removeLabel, removeList, removeTask, seed, toggleTask } from './db'

afterEach(async () => { await Promise.all([db.lists.clear(), db.labels.clear(), db.tasks.clear(), db.notes.clear(), db.settings.clear()]) })

describe('local task repository', () => {
  it('seeds Inbox and creates an Inbox task by default', async () => {
    await seed()
    const task = await createTask({ title: '  Plan tomorrow  ' })
    expect(task.title).toBe('Plan tomorrow')
    expect(task.listId).toBe(INBOX_ID)
    expect((await db.lists.get(INBOX_ID))?.isSystem).toBe(true)
  })

  it('completes and reopens a task', async () => {
    await seed(); const task = await createTask({ title: 'Read' })
    await toggleTask(task); const completed = await db.tasks.get(task.id)
    expect(completed?.status).toBe('completed'); expect(completed?.completedAt).toBeTruthy()
    await toggleTask(completed!); expect((await db.tasks.get(task.id))?.status).toBe('open')
  })

  it('moves tasks to Inbox when a user list is deleted', async () => {
    await seed(); const list = await createList('Work'); const task = await createTask({ title: 'Send update', listId: list.id })
    await removeList(list)
    expect((await db.tasks.get(task.id))?.listId).toBe(INBOX_ID)
  })

  it('unlinks notes and removes label references when related records are deleted', async () => {
    await seed(); const task = await createTask({ title: 'Draft' }); const note = await createNote({ title: 'Context', content: '', taskId: task.id }); const label = await createLabel('Writing')
    await db.tasks.update(task.id, { labelIds: [label.id] }); await removeLabel(label)
    expect((await db.tasks.get(task.id))?.labelIds).toEqual([])
    await removeTask(task.id); expect((await db.notes.get(note.id))?.taskId).toBeUndefined()
  })
})
