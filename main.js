const path = require('path');
const { app, BrowserWindow, Menu } = require('electron');

const isMac = process.platform === 'darwin';
const isDev = process.env.NODE_ENV === 'development';

function createMainWindow() {
	const mainWindow = new BrowserWindow({
		title: 'Image Resizer',
		width: isDev ? 1200 : 500,
		minWidth: 450,
		height: 600,
	});

	// Open devtools if in dev env
	if (isDev) {
		mainWindow.webContents.openDevTools();
	}

	mainWindow.loadFile(path.join(__dirname, './renderer/index.html'));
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
						},
					],
				},
		  ]
		: []),
];

app.on('window-all-closed', () => {
	if (!isMac) {
		app.quit();
	}
});
