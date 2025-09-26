# ⚡️ Real-Time Online Auction Platform

A full-stack web application that enables real-time online auctions with live bidding, user authentication, and role-based access control. Built with React, Node.js, Express, MongoDB, and Socket.io for real-time communication.

## 🚀 Features

### Core Functionality
- **Real-Time Bidding**: Live auction updates using WebSocket technology
- **User Authentication**: Secure login/registration with JWT tokens
- **Role-Based Access**: Two user roles - Auctioneers and Bidders
- **Product Management**: Auctioneers can create and manage auction items
- **Live Countdown**: Real-time auction timer with automatic end detection
- **Bid History**: Complete bidding history for each auction
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS

### Real-Time Features
- Live price updates across all connected clients
- Instant bid notifications
- Automatic auction end detection and notifications
- Real-time countdown timers
- Live bid history updates

### User Roles
- **Auctioneers**: Can create new auction products and manage listings
- **Bidders**: Can place bids on available auctions

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Socket.io Client** - Real-time communication
- **ESLint** - Code linting and formatting

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **Socket.io** - Real-time bidirectional communication
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
Online-Auction-Platform/
├── backend/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── bidController.js   # Bidding logic
│   │   └── productController.js # Product management
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT authentication middleware
│   ├── models/
│   │   ├── Bid.js            # Bid data model
│   │   ├── Product.js        # Product data model
│   │   └── User.js           # User data model
│   ├── routes/
│   │   ├── authRoutes.js     # Authentication routes
│   │   └── productRoutes.js  # Product and bid routes
│   ├── package.json
│   └── server.js             # Main server file
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main React component
│   │   ├── App.css           # Global styles
│   │   ├── index.css         # Base styles
│   │   └── main.jsx          # React entry point
│   ├── public/
│   ├── package.json
│   ├── vite.config.js        # Vite configuration
│   └── tailwind.config.js    # Tailwind configuration
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Online-Auction-Platform
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   
   Create a `.env` file in the backend directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/auction-platform
   JWT_SECRET=your-secret-key-here
   JWT_EXPIRES_IN=7d
   PORT=5001
   ```

5. **Start the development servers**

   **Backend Server** (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on `http://localhost:5001`

   **Frontend Development Server** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 🎯 Usage

### For Bidders
1. **Browse Auctions**: View all available auction items on the homepage
2. **View Details**: Click on any product to see detailed information
3. **Place Bids**: Enter your bid amount and submit (no registration required for demo)
4. **Watch Live Updates**: See real-time price changes and bid history

### For Auctioneers
1. **Register/Login**: Create an account with "auctioneer" role
2. **Add Products**: Click "Add Product" to create new auction listings
3. **Manage Auctions**: Monitor your auctions and their progress

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product (Auctioneer only)

### Bidding
- `POST /api/products/:id/bids` - Place a bid
- `GET /api/products/:id/bids` - Get bid history

## 🔌 Socket.io Events

### Client → Server
- Connection/disconnection events

### Server → Client
- `bidPlaced` - New bid placed (includes productId, bid, currentPrice)
- `bidHistoryUpdated` - Updated bid history
- `auctionEnded` - Auction has ended (includes productId, name)

## 🎨 Key Features Implementation

### Real-Time Bidding
- Socket.io enables instant bid updates across all clients
- Automatic price updates without page refresh
- Live bid history with timestamps

### Authentication System
- JWT-based authentication
- Role-based access control (Auctioneer/Bidder)
- Secure password hashing with bcryptjs

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Clean, modern interface
- Intuitive user experience

## 🚀 Production Deployment

### Backend Deployment
1. Set up MongoDB Atlas or production MongoDB instance
2. Configure environment variables
3. Deploy to platforms like Heroku, Railway, or AWS

### Frontend Deployment
1. Build the production bundle:
   ```bash
   cd frontend
   npm run build
   ```
2. Deploy to platforms like Vercel, Netlify, or AWS S3

### Environment Variables for Production
```env
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-secret-key
JWT_EXPIRES_IN=7d
PORT=5001
NODE_ENV=production
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 🐛 Known Issues & Future Enhancements

### Current Limitations
- No payment integration
- Anonymous bidding (no user authentication required for bidding)
- No email notifications
- No auction scheduling

### Planned Features
- User profiles and bidder authentication
- Email notifications for auction updates
- Payment gateway integration
- Advanced search and filtering
- Auction categories and tags
- Image upload functionality
- Admin dashboard

## 📞 Support

For support or questions, please open an issue in the repository or contact the development team.

---

**Built with ❤️ using React, Node.js, and Socket.io**
