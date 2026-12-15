/**
 * @param {string} imagePath A valid path to an image
 * @returns {Promise} A promise, resolving in an <img>
 */
function getImageHtml(imagePath: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      return resolve(img);
    };
    img.onerror = () => {
      return reject(new Error(`Failed to load image: ${imagePath}`));
    };
    img.src = imagePath;
  });
}

export default getImageHtml;
