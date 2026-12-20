import { app, dialog } from 'electron'
import { copyFile } from 'fs/promises'
import { join } from 'path'
import Database from 'better-sqlite3'
import { getDb, closeDb } from './db/index'

function isBackup(file) {
  let test
  try {
    test = new Database(file, { readonly: true, fileMustExist: true })
    const names = test.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => t.name)
    return ['receipts', 'classes', 'settings'].every((n) => names.includes(n))
  } catch {
    return false
  } finally {
    test?.close()
  }
}

export async function restore() {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Choose the restore file in your backup folder',
    properties: ['openFile'], filters: [{ name: 'Backup file', extensions: ['db'] }] })
  if (canceled) return {}
  if (!isBackup(filePaths[0])) return { error: 'That is not a receipts backup file.' }

  const { response } = await dialog.showMessageBox({
    type: 'warning', buttons: ['Cancel', 'Restore'], defaultId: 0, cancelId: 0,
    message: 'Replace all records in this app with the backup?',
    detail: 'Receipts added after that backup will no longer show.' })
  if (response !== 1) return {}

  // Keep a safety copy of what is there now
  await getDb().backup(join(app.getPath('userData'), 'before-restore.db'))
  closeDb()
  await copyFile(filePaths[0], join(app.getPath('userData'), 'gssc.db'))
  return { done: true }
}
