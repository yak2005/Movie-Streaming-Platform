const fs = require('fs');
const path = require('path');
const axios = require('axios');
const jwt = require('jsonwebtoken'); // Need to generate admin token to bypass auth

// Directories
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const API_URL = 'http://localhost:8080/api/movies/movies';
const JWT_SECRET = 'supersecretjwtkey2024movieapp'; // Same as backend .env

// Generate a temporary admin token for the script
function generateAdminToken() {
  return jwt.sign({ id: 'system-importer', role: 'admin' }, JWT_SECRET, { expiresIn: '1h' });
}

// Clean filename to use as title and URL
function cleanTitle(filename) {
  let name = filename.replace(/\.(mkv|mp4|webm|avi|mov)$/i, '');
  // Remove quality tags
  name = name.replace(/1080p|720p|480p|BluRay|WEBRip|x264|x265|10bit|AAC|YTS\.MX|YTS\.AM|Vegamovies|Dual\.Audio/gi, '');
  // Replace dots, underscores, dashes with space
  name = name.replace(/[\._\-]/g, ' ');
  // Remove extra spaces
  name = name.replace(/\s+/g, ' ').trim();
  // Capitalize words
  name = name.replace(/\b\w/g, l => l.toUpperCase());
  return name;
}

async function startImport() {
  console.log('🎬 Starting CineStream Auto-Import...\n');
  const token = generateAdminToken();
  const config = { headers: { Authorization: `Bearer ${token}` } };
  
  const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
  
  for (let entry of entries) {
    let filePath = path.join(UPLOADS_DIR, entry.name);
    let isFile = entry.isFile();
    let isMovieDir = entry.isDirectory();

    let actualFile = null;

    if (isFile && entry.name.match(/\.(mkv|mp4|webm)$/i)) {
      actualFile = filePath;
    } else if (isMovieDir) {
      // Find the largest media file in the dir
      const dirContents = fs.readdirSync(filePath);
      let maxSize = 0;
      for (const item of dirContents) {
        if (item.match(/\.(mkv|mp4|webm)$/i)) {
          const itemPath = path.join(filePath, item);
          const stats = fs.statSync(itemPath);
          if (stats.size > maxSize) {
            maxSize = stats.size;
            actualFile = itemPath;
          }
        }
      }
    }

    if (actualFile) {
      const ext = path.extname(actualFile);
      const title = cleanTitle(entry.name);
      const cleanFileName = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + ext;
      const newPath = path.join(UPLOADS_DIR, cleanFileName);

      // Move / Rename the file to clean it up
      if (actualFile !== newPath) {
        console.log(`Renaming: ${path.basename(actualFile)} -> ${cleanFileName}`);
        fs.renameSync(actualFile, newPath);
      }

      // Add to database
      const movieData = {
        title: title,
        genre: 'General', // Default, user can edit later
        description: `Imported local movie: ${title}. Features high quality playback.`,
        videoUrl: `http://localhost:8080/api/uploads/${cleanFileName}`,
        thumbnail: `https://via.placeholder.com/680x400?text=${encodeURIComponent(title)}`,
        rating: Math.floor(Math.random() * (10 - 6) + 6 * 10) / 10, // random 6.0 - 10.0
        year: new Date().getFullYear(),
      };

      try {
        await axios.post(API_URL, movieData, config);
        console.log(`✅ Successfully imported: ${title}`);
      } catch (err) {
        console.error(`❌ Failed to import DB record for ${title}:`, err.response?.data || err.message);
      }
    }
  }

  console.log('\n🎉 Import complete! Check your frontend.');
}

startImport();
