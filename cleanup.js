const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

// Define exactly 4 target files to keep based on the known uploads dir
const KEEP = [
  'aladdin.mp4', 
  'captain-america.mkv', 
  'f1.mkv', 
  'the-day-the-earth-stood-still.mp4',
  'aladdin-fixed.mp4',
  'captain-america-fixed.mp4',
  'f1-fixed.mp4',
  'the-day-the-earth-stood-still-fixed.mp4'
];

const UPLOADS_DIR = path.join(__dirname, 'uploads');
const MONGO_URI = 'mongodb://localhost:27018';

async function cleanup() {
  console.log('🧹 Cleaning up extra movies...');
  const files = fs.readdirSync(UPLOADS_DIR);
  
  // Delete extra files from disk
  for (let f of files) {
    if (f.match(/\.(mp4|mkv|webm|avi)$/i) && !KEEP.includes(f)) {
      console.log(`Deleting file: ${f}`);
      fs.unlinkSync(path.join(UPLOADS_DIR, f));
    }
  }

  // Delete extra records from database
  const client = new MongoClient(MONGO_URI);
  try {
    await client.connect();
    const db = client.db('moviedb');
    const movies = db.collection('movies');
    
    // Check titles matching what we keep
    const keepingTitles = [/aladdin/i, /captain america/i, /f1/i, /the day the earth stood still/i];
    
    const allMovies = await movies.find({}).toArray();
    for (const m of allMovies) {
      const title = m.title.toLowerCase();
      let keep = false;
      for (const regex of keepingTitles) {
        if (regex.test(title)) keep = true;
      }
      if (!keep) {
        console.log(`Deleting from DB: ${m.title}`);
        await movies.deleteOne({ _id: m._id });
      }
    }
  } catch (err) {
    console.error('Error connecting to DB:', err.message);
  } finally {
    await client.close();
    console.log('✅ Cleanup complete! Only 4 movies remain.');
  }
}

cleanup();
