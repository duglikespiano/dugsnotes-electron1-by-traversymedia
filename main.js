const path = require('path');
const os = require('os');
const { app, BrowserWindow, Menu, ipcMain } = require('electron');

const isMac = process.platform === 'darwin';
const isDev = process.env.NODE_ENV === 'development';

function createMainWindow() {
	const mainWindow = new BrowserWindow({
		title: 'Image Resizer',
		width: isDev ? 900 : 500,
		minWidth: 450,
		height: 600,
		webPreferences: {
			contextIsolation: true,
			nodeIntegration: true,
			preload: path.join(__dirname, 'preload.js'),
		},
	});

	// Open devtools if in dev env
	if (isDev) {
		mainWindow.webContents.openDevTools();
	}

	mainWindow.loadFile(path.join(__dirname, './renderer/index.html'));
}

function createAboutWindow() {
	const aboutWindow = new BrowserWindow({
		title: 'About Image Resizer',
		width: 450,
		minWidth: 450,
		height: 450,
	});
	aboutWindow.loadFile(path.join(__dirname, './renderer/about.html'));
}

// Create main window
app.whenReady().then(() => {
	createMainWindow();

	// Implement menu
	const mainMenu = Menu.buildFromTemplate(menu);
	Menu.setApplicationMenu(mainMenu);

	app.on('active', () => {
		if (BrowserWindow.length === 0) {
			createMainWindow();
		}
	});
});

// Menu template
const menu = [
	...(isMac
		? [
				{
					label: app.name,
					submenu: [
						{
							label: 'About',
							click: createAboutWindow,
						},
					],
				},
		  ]
		: []),
	{
		role: 'fileMenu',
	},
	...(!isMac
		? [
				{
					label: 'Help',
					submenu: [
						{
							label: 'About',
							click: createAboutWindow,
						},
					],
				},
		  ]
		: []),
];

// Resnpond to ipcRenderer resize
ipcMain.on('image:resize', (e, options) => {
	console.log(options);
});

app.on('window-all-closed', () => {
	if (!isMac) {
		app.quit();
	}
});
