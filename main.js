const path = require('path');
const { app, BrowserWindow } = require('electron');

const isMac = process.platform === 'darwin';

function createMainWindow() {
	const mainWindow = new BrowserWindow({
		title: 'Image Resizer',
		width: 500,
		minWidth: 450,
		height: 600,
	});

	mainWindow.loadFile(path.join(__dirname, './renderer/index.html'));
}

app.whenReady().then(() => {
	createMainWindow();

	app.on('active', () => {
		if (BrowserWindow.length === 0) {
			createMainWindow();
		}
	});
});

app.on('window-all-closed', () => {
	if (!isMac) {
		app.quit();
	}
});
