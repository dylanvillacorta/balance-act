import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { IPC_CHANNELS } from '../src/shared/ipcChannels';
import {
  sanitizeIpcError,
  validateGameRecord,
  validateSettingsPatch,
  validateUserId,
  validateUserName,
} from './ipcValidation';
import { atomicStore } from './storage/atomicStore';

let mainWindow: BrowserWindow | null = null;
let ipcRegistered = false;

function handleIpc<TArgs extends unknown[], TResult>(
  channel: string,
  handler: (...args: TArgs) => Promise<TResult> | TResult
): void {
  ipcMain.handle(channel, async (_event, ...args: unknown[]) => {
    try {
      return await handler(...(args as TArgs));
    } catch (error) {
      const sanitized = sanitizeIpcError(error);
      if (sanitized.message !== (error instanceof Error ? error.message : '')) {
        console.error(`[IPC ${channel}]`, error);
      }
      throw sanitized;
    }
  });
}

function registerIpcHandlers(): void {
  if (ipcRegistered) {
    return;
  }
  ipcRegistered = true;

  handleIpc(IPC_CHANNELS.GET_USERS, () => atomicStore.getUsers());
  handleIpc(IPC_CHANNELS.GET_ACTIVE_USER, () => atomicStore.getActiveUser());
  handleIpc(IPC_CHANNELS.SELECT_USER, (userId: unknown) =>
    atomicStore.selectUser(validateUserId(userId))
  );
  handleIpc(IPC_CHANNELS.CREATE_USER, (name: unknown) =>
    atomicStore.createUser(validateUserName(name))
  );
  handleIpc(IPC_CHANNELS.DELETE_USER, (userId: unknown) =>
    atomicStore.deleteUser(validateUserId(userId))
  );
  handleIpc(IPC_CHANNELS.GET_SETTINGS, () => atomicStore.getSettings());
  handleIpc(IPC_CHANNELS.UPDATE_SETTINGS, (patch: unknown) =>
    atomicStore.updateSettings(validateSettingsPatch(patch))
  );
  handleIpc(IPC_CHANNELS.GET_GAMES, () => atomicStore.getGames());
  handleIpc(IPC_CHANNELS.SAVE_CHECKPOINT, (game: unknown) =>
    atomicStore.saveCheckpoint(validateGameRecord(game))
  );
  handleIpc(IPC_CHANNELS.DISCARD_GAME, () => atomicStore.discardGame());
  handleIpc(IPC_CHANNELS.GET_STORAGE_PATH, () => atomicStore.getStoragePath());
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 1280,
    minHeight: 720,
    useContentSize: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (!app.isPackaged && devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await atomicStore.ensureInitialized();
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
