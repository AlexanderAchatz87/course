// Hauptprozess: Fenster öffnen und Lernfortschritt als JSON-Datei speichern.
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const dateiPfad = () => path.join(app.getPath('userData'), 'fortschritt.json');

ipcMain.handle('progress:load', async () => {
  try {
    return await fs.promises.readFile(dateiPfad(), 'utf8');
  } catch {
    return null;
  }
});

ipcMain.handle('progress:save', async (_event, daten) => {
  const ziel = dateiPfad();
  const tmp = ziel + '.tmp';
  await fs.promises.mkdir(path.dirname(ziel), { recursive: true });
  await fs.promises.writeFile(tmp, String(daten), 'utf8');
  await fs.promises.rename(tmp, ziel);
});

function fensterErstellen() {
  const win = new BrowserWindow({
    width: 1240,
    height: 840,
    minWidth: 920,
    minHeight: 640,
    title: 'Lingua Latina',
    backgroundColor: '#f6f1e7',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  fensterErstellen();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) fensterErstellen();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
