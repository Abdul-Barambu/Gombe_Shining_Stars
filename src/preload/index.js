import { contextBridge, ipcRenderer } from 'electron'

const names = ['getSettings', 'saveSettings', 'listClasses', 'saveClass', 'removeClass', 'saveReceipt', 'listReceipts', 'nextNumber', 'backup', 'restore']
contextBridge.exposeInMainWorld('api',
  Object.fromEntries(names.map((n) => [n, (arg) => ipcRenderer.invoke(n, arg)])))
