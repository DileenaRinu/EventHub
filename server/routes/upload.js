const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up storage engine
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Path to client/public/images
        // Assuming server is running from server/ directory
        const uploadPath = path.join(__dirname, '../../client/public/images');

        // Ensure directory exists
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Generate unique filename: fieldname-timestamp.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Init Upload
const upload = multer({
    storage: storage,
    limits: { fileSize: 5000000 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        checkFileType(file, cb);
    }
}).single('image'); // 'image' is the field name

// Check File Type
function checkFileType(file, cb) {
    // Allowed ext
    const filetypes = /jpeg|jpg|png|gif|webp/;
    // Check ext
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb('Error: Images Only!');
    }
}

// @route   POST api/upload
// @desc    Upload file(s) - handles both single ('image') and multiple ('images')
// @access  Public (or Protected)
router.post('/', (req, res) => {
    // Try to detect if it's a single or multiple upload by attempting multi first
    const uploadMultiple = multer({
        storage: storage,
        limits: { fileSize: 10000000 }, // 10MB limit
        fileFilter: (req, file, cb) => {
            checkFileType(file, cb);
        }
    }).fields([
        { name: 'image', maxCount: 1 },    // Single file from ImageUpload.jsx
        { name: 'images', maxCount: 10 }   // Multiple files from ServiceCustomizer.jsx (decor)
    ]);

    uploadMultiple(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || err });
        }

        const singleFile = req.files?.['image']?.[0];
        const multipleFiles = req.files?.['images'];

        if (singleFile) {
            // Single file upload — return filePath (singular)
            return res.json({
                message: 'File Uploaded!',
                filePath: `/images/${singleFile.filename}`
            });
        }

        if (multipleFiles && multipleFiles.length > 0) {
            // Multiple files upload — return filePaths (array)
            const filePaths = multipleFiles.map(file => `/images/${file.filename}`);
            return res.json({
                message: 'Files Uploaded!',
                filePaths: filePaths
            });
        }

        return res.status(400).json({ message: 'No files selected!' });
    });
});

module.exports = router;
