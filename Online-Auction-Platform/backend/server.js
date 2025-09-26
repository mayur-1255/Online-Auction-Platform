import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import Product from './models/Product.js';

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for simplicity. In production, restrict this.
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Make io accessible to our router
app.set('socketio', io);

// API Routes
app.get('/', (req, res) => {
  res.send('Auction API is running...');
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);


// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Check for auction ends periodically
setInterval(async () => {
  const now = new Date();
  // Find auctions that have ended but we haven't processed yet
  const endedAuctions = await Product.find({
    endTime: { $lte: now },
    // A flag to prevent re-notifying. You might add an 'ended' boolean field to the Product model.
  });
  
  if (endedAuctions.length > 0) {
    endedAuctions.forEach(auction => {
      // Notify clients about each ended auction
      io.emit('auctionEnded', { productId: auction._id, name: auction.name });
      console.log(`Auction for ${auction.name} has ended.`);
      // Here you could also update the product status in the DB, e.g., product.ended = true;
    });
  }
}, 5000); // Check every 5 seconds


const PORT = process.env.PORT || 5001;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// A simple endpoint to add a new product for testing purposes
const seedProducts = async () => {
    try {
        await Product.deleteMany();

        const products = [
            {
                name: 'Vintage Leather Jacket',
                description: 'A classic 1980s leather jacket in mint condition.',
                startingPrice: 75,
                endTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
                imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=2187&auto=format&fit=crop',
            },
            {
                name: 'Antique World Map',
                description: 'A beautifully preserved map from the early 20th century.',
                startingPrice: 120,
                endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
                imageUrl: 'https://images.unsplash.com/photo-1552163425-41e3a68393cb?q=80&w=2187&auto=format&fit=crop',
            },
             {
                name: 'Retro Polaroid Camera',
                description: 'Functional Polaroid 600 camera. A piece of history.',
                startingPrice: 50,
                endTime: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
                imageUrl: 'https://images.unsplash.com/photo-1520390138845-ff2d229dd553?q=80&w=2187&auto=format&fit=crop',
            },
        ];

        await Product.insertMany(products);
        console.log('Database seeded!');
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}

// Optional: uncomment to seed database on server start
// seedProducts();
