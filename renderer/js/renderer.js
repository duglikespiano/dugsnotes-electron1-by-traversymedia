const form = document.querySelector('#img-form');
const img = document.querySelector('#img');
const outputPath = document.querySelector('#output-path');
const filename = document.querySelector('#filename');
const widthInput = document.querySelector('#width');
const heightInput = document.querySelector('#height');

function loadImage(e) {
	const file = e.target.files[0];
	if (!isFileImage(file)) {
		alertError('Please select an image');
	} else {
		// Get original dimensions
		const image = new Image();
		image.src = URL.createObjectURL(file);
		image.onload = function () {
			widthInput.value = this.width;
			heightInput.value = this.height;
		};

		alertSuccess('success');
		form.style.display = 'block';
		filename.innerHTML = file.name;
		outputPath.innerHTML = path.join(os.homedir(), 'imageresizer');
	}
}

// Send image data to main
function sendImage(e) {
	e.preventDefault();

	if (!img.files[0]) {
		alertError('Please upload an image');
		return;
	}

	if (widthInput.value === '' || heightInput.value === '') {
		alertError('Please enter a width and height');
		return;
	}

	// Electron adds a bunch of extra properties to the file object including the path
	const imgPath = webUtils.getFilePath(img.files[0]);
	const width = widthInput.value;
	const height = heightInput.value;

	ipcRenderer.send('image:resize', {
		imgPath,
		height,
		width,
	});
}

// Make sure file is image
function isFileImage(file) {
	const acceptedImageTypes = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'];
	return file && acceptedImageTypes.includes(file['type']);
}

function alertError(message) {
	Toastify.toast({
		text: message,
		duration: 5000,
		close: false,
		style: {
			background: 'red',
			color: 'white',
			textAlign: 'center',
		},
	});
}

function alertSuccess(message) {
	Toastify.toast({
		text: message,
		duration: 5000,
		close: false,
		style: {
			background: 'green',
			color: 'white',
			textAlign: 'center',
		},
	});
}

img.addEventListener('change', loadImage);
form.addEventListener('submit', sendImage);
