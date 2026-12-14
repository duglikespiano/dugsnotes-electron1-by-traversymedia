const form = document.querySelector('#img-form');
const img = document.querySelector('#img');
const outputPath = document.querySelector('#output-path');
const filename = document.querySelector('#filename');
const widthInput = document.querySelector('#width');
const heightInput = document.querySelector('#height');

// Show where resized images will be saved
api.getOutputPath().then((dir) => {
	outputPath.textContent = dir;
});

function loadImage(e) {
	const file = e.target.files[0];

	// User cancelled the file picker
	if (!file) {
		return;
	}

	if (!isFileImage(file)) {
		alertError('Please select a JPG, PNG or BMP image');
		resetForm();
		return;
	}

	// Get original dimensions
	const image = new Image();
	const objectUrl = URL.createObjectURL(file);
	image.onload = function () {
		widthInput.value = this.naturalWidth;
		heightInput.value = this.naturalHeight;
		URL.revokeObjectURL(objectUrl);

		alertSuccess('Image loaded');
		form.style.display = 'block';
		filename.textContent = file.name;
	};
	image.onerror = function () {
		URL.revokeObjectURL(objectUrl);
		alertError('Could not read this image');
		resetForm();
	};
	image.src = objectUrl;
}

// Clear the selection so a rejected file can't be submitted
function resetForm() {
	img.value = '';
	form.style.display = '';
	filename.textContent = '';
	widthInput.value = '';
	heightInput.value = '';
}

// Send image data to main
function sendImage(e) {
	e.preventDefault();

	if (!img.files[0]) {
		alertError('Please upload an image');
		return;
	}

	const width = Number(widthInput.value);
	const height = Number(heightInput.value);

	if (widthInput.value === '' || heightInput.value === '') {
		alertError('Please enter a width and height');
		return;
	}

	if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
		alertError('Width and height must be whole numbers greater than 0');
		return;
	}

	const imgPath = api.getFilePath(img.files[0]);

	api.resizeImage({ imgPath, width, height });
}

// Make sure file is an image resize-img can handle
function isFileImage(file) {
	const acceptedImageTypes = ['image/png', 'image/jpeg', 'image/bmp'];
	return file && acceptedImageTypes.includes(file.type);
}

function alertError(message) {
	Toastify({
		text: message,
		duration: 5000,
		close: false,
		style: {
			background: 'red',
			color: 'white',
			textAlign: 'center',
		},
	}).showToast();
}

function alertSuccess(message) {
	Toastify({
		text: message,
		duration: 5000,
		close: false,
		style: {
			background: 'green',
			color: 'white',
			textAlign: 'center',
		},
	}).showToast();
}

api.onResizeDone(({ filename }) => {
	alertSuccess(`Image resized: ${filename}`);
});

api.onResizeError(({ message }) => {
	alertError(message);
});

img.addEventListener('change', loadImage);
form.addEventListener('submit', sendImage);
