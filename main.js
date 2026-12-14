const path = require('path');
const os = require('os');
const fs = require('node:fs/promises');
const resizeImg = require('resize-img');
const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');

const isMac = process.platform === 'darwin';
const isDev = !app.isPackaged;

// Folder resized images are written to (decided here, never by the renderer)
const outputDir = path.join(os.homedir(), 'imageresizer');

// Formats resize-img can actually process
const supportedExtensions = ['.jpg', '.jpeg', '.png', '.bmp'];

let mainWindow = null;

function createMainWindow() {
	mainWindow = new BrowserWindow({
		title: 'Image Resizer',
		width: isDev ? 900 : 500,
		minWidth: 450,
		height: 600,
		webPreferences: {
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true,
			preload: path.join(__dirname, 'preload.js'),
		},
	});

	// Open devtools if in dev env
	if (isDev) {
		mainWindow.webContents.openDevTools();
	}

	mainWindow.on('closed', () => {
		mainWindow = null;
	});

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

// Menu template
const menu = [
	...(isMac
		? [
				{
					label: app.name,
					submenu: [{ label: 'About', click: createAboutWindow }, { type: 'separator' }, { role: 'quit' }],
				},
		  ]
		: []),
	{ role: 'fileMenu' },
	{ role: 'editMenu' },
	...(!isMac
		? [
				{
					label: 'Help',
					submenu: [{ label: 'About', click: createAboutWindow }],
				},
		  ]
		: []),
];

// Create main window
app.whenReady().then(() => {
	createMainWindow();

	// Implement menu
	const mainMenu = Menu.buildFromTemplate(menu);
	Menu.setApplicationMenu(mainMenu);

	app.on('activate', () => {
		// Reopen the main window from the dock, even if only the About window is open
		if (!mainWindow) {
			createMainWindow();
		}
	});
});

// Let the renderer show where files will be saved
ipcMain.handle('app:get-output-path', () => outputDir);

// Respond to ipcRenderer resize
ipcMain.on('image:resize', (e, options) => {
	resizeImage(e.sender, options);
});

// Resize the image
async function resizeImage(sender, { imgPath, width, height } = {}) {
	try {
		const w = Number(width);
		const h = Number(height);

		if (typeof imgPath !== 'string' || imgPath === '') {
			throw new Error('No image selected');
		}
		if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0) {
			throw new Error('Width and height must be whole numbers greater than 0');
		}

		const { name, ext } = path.parse(imgPath);
		if (!supportedExtensions.includes(ext.toLowerCase())) {
			throw new Error('Only JPG, PNG and BMP images can be resized');
		}

		const resized = await resizeImg(await fs.readFile(imgPath), { width: w, height: h });

		// Keep the original extension so the file opens normally
		const filename = `${name}-resized${ext}`;

		// Create dest folder if not exists
		await fs.mkdir(outputDir, { recursive: true });

		// Write file to dest
		await fs.writeFile(path.join(outputDir, filename), resized);

		// Send success message to renderer
		if (!sender.isDestroyed()) {
			sender.send('image:done', { filename });
		}

		// Open dest folder
		shell.openPath(outputDir);
	} catch (error) {
		console.error(error);
		if (!sender.isDestroyed()) {
			const message = error.code === 'ENOENT' ? 'Image file not found' : error.message;
			sender.send('image:error', { message });
		}
	}
}

app.on('window-all-closed', () => {
	if (!isMac) {
		app.quit();
	}
});
