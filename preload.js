const os = require('os');
const path = require('path');
const { webUtils } = require('electron');
const Toastify = require('toastify-js');

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('os', {
	homedir: () => os.homedir(),
});

contextBridge.exposeInMainWorld('path', {
	join: (...args) => path.join(...args),
});

contextBridge.exposeInMainWorld('Toastify', {
	toast: (options) => Toastify(options).showToast(),
});

contextBridge.exposeInMainWorld('ipcRenderer', {
	send: (channel, data) => ipcRenderer.send(channel, data),
	on: (channel, func) => ipcRenderer.on(channel, (e, ...args) => func(...args)),
});

contextBridge.exposeInMainWorld('webUtils', {
	getFilePath: (file) => webUtils.getPathForFile(file),
});
