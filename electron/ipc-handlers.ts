import { ipcMain, dialog, BrowserWindow } from 'electron';
import * as fs from 'fs';

export function setupIpcHandlers(mainWindow: BrowserWindow) {
    ipcMain.handle('open-file', async () => {
        const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
            title: 'Open Lottie File',
            properties: ['openFile'],
            filters: [{ name: 'Lottie JSON', extensions: ['json'] }],
        });

        if (canceled || filePaths.length === 0) {
            return null;
        }

        const filePath = filePaths[0];
        const content = fs.readFileSync(filePath, 'utf-8');
        return { path: filePath, content };
    });

    ipcMain.handle('save-file', async (_event, { path: filePath, content }) => {
        try {
            fs.writeFileSync(filePath, content, 'utf-8');
            return { success: true };
        } catch (e) {
            console.error('Save file error:', e);
            return { success: false, error: String(e) };
        }
    });

    ipcMain.handle('save-as', async (_event, { content }) => {
        const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
            title: 'Save As',
            filters: [{ name: 'Lottie JSON', extensions: ['json'] }],
        });

        if (canceled || !filePath) {
            return null;
        }

        try {
            fs.writeFileSync(filePath, content, 'utf-8');
            return { path: filePath, success: true };
        } catch (e) {
            console.error('Save as error:', e);
            return { path: filePath, success: false, error: String(e) };
        }
    });

    ipcMain.handle('export-file', async (_event, { content }) => {
        const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
            title: 'Export Lottie',
            defaultPath: 'animation-edited.json',
            filters: [{ name: 'Lottie JSON', extensions: ['json'] }],
        });

        if (canceled || !filePath) {
            return null;
        }

        try {
            fs.writeFileSync(filePath, content, 'utf-8');
            return { path: filePath, success: true };
        } catch (e) {
            console.error('Export error:', e);
            return { path: filePath, success: false, error: String(e) };
        }
    });
}
