const qrcode = require('qrcode');

async function generateQR(text) {
  return qrcode.toDataURL(text, {
    margin: 1,
    width: 280,
  });
}

module.exports = { generateQR };
