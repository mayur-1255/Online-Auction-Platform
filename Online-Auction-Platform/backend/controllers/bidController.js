import Bid from '../models/Bid.js';
import Product from '../models/Product.js';

function generateRandomBidderName() {
    const adjectives = ['Swift', 'Brave', 'Clever', 'Lucky', 'Silent', 'Mighty', 'Bold', 'Rapid', 'Keen', 'Nimble'];
    const animals = ['Falcon', 'Tiger', 'Panther', 'Eagle', 'Wolf', 'Fox', 'Hawk', 'Lion', 'Bear', 'Shark'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const animal = animals[Math.floor(Math.random() * animals.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${adj}${animal}-${num}`;
}

// @desc    Place a new bid on a product
// @route   POST /api/products/:id/bids
// @access  Public (in real app, authenticated users only)
export const placeBid = async (req, res) => {
    try {
        const { bidAmount, bidder } = req.body;
        const productId = req.params.id;
        const io = req.app.get('socketio'); // Access socket.io instance

        if (!bidAmount) {
            return res.status(400).json({ message: 'Bid amount is required.' });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: 'Product not found.' });
        }

        if (new Date() > product.endTime) {
            return res.status(400).json({ message: 'Auction has ended for this product.' });
        }

        if (bidAmount <= product.currentPrice) {
            return res.status(400).json({ message: 'Your bid must be higher than the current price.' });
        }

        // Update product's current price
        product.currentPrice = bidAmount;
        await product.save();

        // Create and save the new bid
        const newBid = new Bid({
            productId,
            bidAmount,
            bidder: bidder && bidder.trim() ? bidder : generateRandomBidderName(),
        });
        await newBid.save();
        
        // Fetch all bids for the product to broadcast
        const bids = await Bid.find({ productId }).sort({ timestamp: -1 });

        // Emit event to all clients with the new bid and updated price
        io.emit('bidPlaced', { productId, bid: newBid, currentPrice: product.currentPrice });
        io.emit('bidHistoryUpdated', { productId, bids });


        res.status(201).json(newBid);

    } catch (error) {
        res.status(500).json({ message: 'Server error while placing bid', error: error.message });
    }
};

// @desc    Get all bids for a specific product
// @route   GET /api/products/:id/bids
// @access  Public
export const getBidsForProduct = async (req, res) => {
    try {
        const bids = await Bid.find({ productId: req.params.id }).sort({ timestamp: -1 });
        res.json(bids);
    } catch (error) {
        res.status(500).json({ message: 'Server error while fetching bids', error: error.message });
    }
};
