const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// 1. Initialize 'app' FIRST
const app = express();

// 2. Now use 'app'
app.use(cors());
app.use(express.json());

// 3. Define routes after 'app' is created
const postRoutes = require('./routes/posts'); 
app.use('/api/posts', postRoutes);

// 4. Database Connection
const dbURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blogDB';

mongoose.connect(dbURI)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.log("DB Connection Error:", err));

app.get('/', (req, res) => res.send("API is running"));

// 5. Start the server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));