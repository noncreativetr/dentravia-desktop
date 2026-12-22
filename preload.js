// The only bridge from the page to the program: bring the window to the front (a notification was clicked), and
// open / close RustDesk for remote support after the person allowed it in Dentravia's support window, and read the
// pictures of the X-ray folder the person chose.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('dentravia', {
  desktop: true,
  focus: () => ipcRenderer.send('dentravia:focus'),
  remoteStart: options => ipcRenderer.invoke('dentravia:remote-start', { host: String(options?.host ?? ''), key: String(options?.key ?? '') }),
  remoteStop: () => ipcRenderer.invoke('dentravia:remote-stop'),
  // Support team: connect to the person's computer with the bundled RustDesk.
  remoteConnect: options => ipcRenderer.invoke('dentravia:remote-connect', { id: String(options?.id ?? ''), password: String(options?.password ?? '') }),
  // Röntgen klasörü: the person chooses one folder; the page lists and reads only that folder's pictures.
  xray: {
    choose: () => ipcRenderer.invoke('dentravia:xray-choose'),
    list: () => ipcRenderer.invoke('dentravia:xray-list'),
    read: file => ipcRenderer.invoke('dentravia:xray-read', String(file)),
    clear: () => ipcRenderer.invoke('dentravia:xray-clear')
  },
  // Program updates: the page shows "Yeni güncelleme var" and installs with one click.
  updates: {
    state: () => ipcRenderer.invoke('dentravia:update-state'),
    check: () => ipcRenderer.invoke('dentravia:update-check'),
    install: () => ipcRenderer.invoke('dentravia:update-install'),
    onChange: callback => { const listener = (_event, state) => callback(state); ipcRenderer.on('dentravia:update', listener); return () => ipcRenderer.removeListener('dentravia:update', listener); }
  }
});
