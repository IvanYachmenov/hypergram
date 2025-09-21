//INPUT FILE
const fileInput = document.getElementById('file-input');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let originalPixels;

fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);
            originalPixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        };
    };
    reader.readAsDataURL(file);
});

//SAVE FILE
const saveButton = document.getElementById('save-button');
saveButton.addEventListener('click', (event) => {
    const imageDataURL = canvas.toDataURL('image/png');

    const downloadLink = document.createElement('a');
    downloadLink.href = imageDataURL;
    downloadLink.download = 'result.png';
    downloadLink.click();

    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
})

//CONTROLS
const brightness = document.getElementById('brightness');
brightness.addEventListener('input', applyFilters);

const contrast = document.getElementById('contrast');
contrast.addEventListener('input', applyFilters);

const transparent = document.getElementById('transparent');
transparent.addEventListener('input', applyFilters);

function applyFilters() {
    const imageData = ctx.createImageData(originalPixels.width, originalPixels.height);
    imageData.data.set(originalPixels.data);

    const brightnessVal = parseInt(brightness.value);
    const contrastVal = Number(contrast.value);
    const transparentVal = parseFloat(transparent.value);

    const factorVal = (259 * (255 + contrastVal)) / (255 * (259 - contrastVal));

    for (let i = 0; i < imageData.data.length; i += 4) {
        let r = originalPixels.data[i];
        let g = originalPixels.data[i + 1];
        let b = originalPixels.data[i + 2];
        let a = originalPixels.data[i + 3];

        // contrast
        r = truncate(factorVal * (r - 128) + 128);
        g = truncate(factorVal * (g - 128) + 128);
        b = truncate(factorVal * (b - 128) + 128);

        //brightness
        r = truncate(r + brightnessVal);
        g = truncate(g + brightnessVal);
        b = truncate(b + brightnessVal);

        //transparency
        a = Math.round(a * transparentVal);

        imageData.data[i] = r;
        imageData.data[i + 1] = g;
        imageData.data[i + 2] = b;
        imageData.data[i + 3] = a;
    }
    ctx.putImageData(imageData, 0, 0);
}

function truncate(value) {
    if (value < 0) {
        return 0;
    } else if ( value > 255 ) {
        return 255;
    } else {
        return Math.round(value);
    }
}
