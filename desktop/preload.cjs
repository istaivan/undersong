// The page learns that it is the desktop build (and so asks for the .opus twins, not the .ogg ones),
// which version the exe is, and how to open a link in the player's own browser. Nothing else crosses.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('undersongDesktop', {
  desktop: true,
  version: ipcRenderer.sendSync('undersong-version'),
  platform: process.platform,
  openExternal: (url) => ipcRenderer.invoke('undersong-open-external', String(url)),
  // optional: the page's Q may end the app in the exe (in a browser it cannot)
  quit: () => ipcRenderer.send('undersong-quit'),
});
