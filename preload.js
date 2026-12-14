const { contextBridge, ipcRenderer, webUtils } = require('electron');

// Subscribe to a main-process event; returns a function that removes the listener
function subscribe(channel, callback) {
	const listener = (e, ...args) => callback(...args);
	ipcRenderer.on(channel, listener);
	return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('api', {
	getOutputPath: () => ipcRenderer.invoke('app:get-output-path'),
	getFilePath: (file) => webUtils.getPathForFile(file),
	resizeImage: (options) => ipcRenderer.send('image:resize', options),
	onResizeDone: (callback) => subscribe('image:done', callback),
	onResizeError: (callback) => subscribe('image:error', callback),
});
