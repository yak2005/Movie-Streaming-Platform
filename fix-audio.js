const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { MongoClient } = require('mongodb'); // Requires mongodb driver

const UPLOADS_DIR = path.join(__dirname, 'uploads');
const MONGO_URI = 'mongodb://localhost:27018'; // Port mapped to host

async function fixAudio() {
  console.log('🎧 Starting Audio Fix for Web Compatibility...\n');
  
  const client = new MongoClient(MONGO_URI);
  try {
    await client.connect();
    const db = client.db('moviedb');
    const movies = db.collection('movies');

    const files = fs.readdirSync(UPLOADS_DIR).filter(f => f.match(/\.(mkv|mp4|webm|avi)$/i));

    for (let file of files) {
      if (file.includes('-fixed')) continue; // Skip temporary files

      const filePath = path.join(UPLOADS_DIR, file);
      const parsed = path.parse(file);
      const newFileName = parsed.name + '.mp4';
      const fixedFilePath = path.join(UPLOADS_DIR, parsed.name + '-fixed.mp4');
      const finalFilePath = path.join(UPLOADS_DIR, newFileName);

      console.log(`\n⏳ Processing: ${file}`);

      // Docker command to remux video and encode audio to AAC (universally web supported)
      const dockerCmd = `docker run --rm -v "${UPLOADS_DIR}:/uploads" jrottenberg/ffmpeg:4.1-alpine -y -i "/uploads/${file}" -c:v copy -c:a aac -b:a 192k "/uploads/${parsed.name}-fixed.mp4"`;

      try {
        console.log(`Running FFmpeg via Docker... (This may take a few minutes for large movies)`);
        execSync(dockerCmd, { stdio: 'inherit' });

        // If successful, swap the files
        if (fs.existsSync(fixedFilePath)) {
          fs.unlinkSync(filePath); // Delete old file
          fs.renameSync(fixedFilePath, finalFilePath); // Rename to standard .mp4

          // Update DB record
          const oldUrl = `http://localhost:8080/api/uploads/${file}`;
          const newUrl = `http://localhost:8080/api/uploads/${newFileName}`;
          
          await movies.updateMany(
            { videoUrl: oldUrl },
            { $set: { videoUrl: newUrl } }
          );

          if (parsed.ext !== '.mp4') {
            await movies.updateMany(
              { videoUrl: { $regex: new RegExp(file + '$', 'i') } },
              { $set: { videoUrl: newUrl } }
            );
          }
          console.log(`✅ Success! Updated DB and saved ${newFileName}`);
        }
      } catch (err) {
        console.error(`❌ Failed processing ${file}: ${err.message}`);
        // Cleanup failed partial file
        if (fs.existsSync(fixedFilePath)) fs.unlinkSync(fixedFilePath);
      }
    }
    
    console.log('\n🎉 Audio fix complete! All your movies should now have playable sound on the web.');

  } catch (error) {
    console.error('Database connection error:', error.message);
  } finally {
    await client.close();
  }
}

fixAudio();
