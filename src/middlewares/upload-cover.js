// Picture upload: one PNG or JPEG, at most 1 MB, server-chosen file name.
// Used for one picture per question-bank item.
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const allowed = /png|jpg|jpeg/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else {
    const err = new Error('Only PNG and JPEG images are allowed.');
    err.code = 'INVALID_FILE_TYPE';
    cb(err, false);
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1 * 1024 * 1024 }, // 1 MB
});

module.exports = { upload, UPLOAD_DIR, parseJsonFields };

// In multipart requests JSON-array fields (e.g. choices) arrive as strings.
// Parse the configured fields so downstream validation sees real arrays.
function parseJsonFields(fields) {
  return function parseJsonFields(req, res, next) {
    if (!req.body) return next();
    for (const field of fields) {
      if (typeof req.body[field] === 'string') {
        try {
          req.body[field] = JSON.parse(req.body[field]);
        } catch {
          // Tolerate single-quoted arrays like ['a','b'] from form clients.
          const fixed = req.body[field].replace(/'/g, '"');
          try {
            req.body[field] = JSON.parse(fixed);
          } catch {
            // leave as-is; validation will report the problem
          }
        }
      }
    }
    next();
  };
}
