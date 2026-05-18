const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const year = req.body.year || String(new Date().getFullYear());

    if (!/^\d{4}$/.test(year)) {
      return cb(new Error('Invalid year format'));
    }

    const uploadPath = path.join(__dirname, 'uploads', year);
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Multer receives filenames decoded as Latin-1; re-encode to recover original UTF-8
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const ext = path.extname(originalName);
    const base = path.basename(originalName, ext);
    cb(null, `${base}${ext}`);
  },
});

const upload = multer({ storage });

app.post('/api/upload', (req, res) => {
  // multer needs req.body.year before storage runs, so we parse multipart first
  upload.array('files')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploaded = req.files.map((f) => ({
      originalName: Buffer.from(f.originalname, 'latin1').toString('utf8'),
      savedAs: f.filename,
      year: req.body.year,
      size: f.size,
    }));

    res.json({ success: true, files: uploaded });
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.use('/pf',express.static(path.join(__dirname, 'uploads')));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
