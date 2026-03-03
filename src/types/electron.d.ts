export interface ElectronAPI {
    openFile: () => Promise<{ path: string; content: string } | null>;
    saveFile: (data: { path: string; content: string }) => Promise<{ success: boolean; error?: string }>;
    saveAs: (data: { content: string }) => Promise<{ path: string; success: boolean; error?: string } | null>;
    exportFile: (data: { content: string }) => Promise<{ path: string; success: boolean; error?: string } | null>;
}

declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}
