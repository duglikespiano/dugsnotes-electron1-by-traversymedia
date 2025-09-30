const form = document.querySelector('#img-form');
const img = document.querySelector('#img');
const outputPath = document.querySelector('#output-path');
const filename = document.querySelector('#filename');
const widthInput = document.querySelector('#width');
const heightInput = document.querySelector('#height');

// Data comes from preload.js through contextBridge
console.log(versions.node());

function loadImage(e) {
	const file = e.target.files[0];
	if (!isFileImage(file)) {
		console.log('Please select an image');
	} else {
		// Get original dimensions
		const image = new Image();
		image.src = URL.createObjectURL(file);
		image.onload = function () {
			widthInput.value = this.width;
			heightInput.value = this.height;
		};

		console.log('success');
		form.style.display = 'block';
		filename.innerHTML = file.name;
	}
}

// Make sure file is image
function isFileImage(file) {
	const acceptedImageTypes = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'];
	return file && acceptedImageTypes.includes(file['type']);
}

img.addEventListener('change', loadImage);
