import { ipcMain } from 'electron'
import { backup } from './backup'
import { restore } from './restore'
import { getSettings, saveSettings } from './db/settings'
import { listClasses, saveClass, removeClass } from './db/classes'
import { saveReceipt, listReceipts, nextNumber } from './db/receipts'

export function registerIpc() {
  const api = { getSettings, saveSettings, listClasses, saveClass, removeClass, saveReceipt, listReceipts, nextNumber, backup, restore }
  Object.entries(api).forEach(([name, fn]) => {
    ipcMain.removeHandler(name)
    ipcMain.handle(name, (_e, arg) => fn(arg))
  })
}