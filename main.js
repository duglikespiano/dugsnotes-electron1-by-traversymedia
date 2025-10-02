const path = require('path');
const os = require('os');
const fs = require('node:fs');
const resizeImg = require('resize-img');
const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');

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

// Resize the image
async function resizeImage({ imgPath, width, height, dest }) {
	try {
		const newPath = await resizeImg(fs.readFileSync(imgPath), { width: +width, height: +height });

		// Create filename
		const filename = `${path.basename(imgPath)}-resized`;

		// Create dest folder if not exists
		if (!fs.existsSync(dest)) {
			fs.mkdirSync(dest);
		}

		// Write file to dest
		fs.writeFileSync(path.join(dest, filename), newPath);

		// Send success message to renderer
		mainWindow.webContents.send('image:done');

		// Open dest folder
		shell.openPath(dest);
	} catch (error) {
		console.log(error);
	}
}

app.on('window-all-closed', () => {
	if (!isMac) {
		app.quit();
	}
});
