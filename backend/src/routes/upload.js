const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const cloudinary = require('../config/cloudinary');
const { protect } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../utils/index');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg','image/jpg','image/png','image/webp','audio/mpeg','audio/mp3','audio/wav'];
    ok.includes(file.mimetype)
      ? cb(null, true)
      : cb(new AppError('Only JPEG, PNG, WebP images and MP3/WAV audio allowed.', 400));
  },
});

// POST /api/upload/image
router.post('/image', protect, upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No file provided.', 400);

  const folder = req.body.folder || 'gallery';

  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder:       `vivah/${folder}`,
        resource_type:'image',
        quality:      'auto:good',
        fetch_format: 'auto',
        allowed_formats: ['jpg','jpeg','png','webp'],
      },
      (err, r) => err ? reject(err) : resolve(r)
    ).end(req.file.buffer);
  });

  res.json({ success: true, url: result.secure_url, publicId: result.public_id });
}));

// DELETE /api/upload/:publicId
router.delete('/:publicId', protect, asyncHandler(async (req, res) => {
  const publicId = decodeURIComponent(req.params.publicId);
  await cloudinary.uploader.destroy(publicId);
  res.json({ success: true, message: 'Asset deleted.' });
}));

module.exports = router;
