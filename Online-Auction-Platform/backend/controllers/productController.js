import Product from '../models/Product.js';
import Bid from '../models/Bid.js';

// @desc    Create a new product
// @route   POST /api/products
// @access  Auctioneer only
export const createProduct = async (req, res) => {
  try {
    const { name, description, startingPrice, endTime, imageUrl } = req.body;

    // Basic validation
    if (!name || !startingPrice || !endTime) {
        return res.status(400).json({ message: 'Name, starting price, and end time are required.' });
    }

    const product = new Product({
      name,
      description,
      startingPrice,
      currentPrice: startingPrice, // Set initial current price
      endTime,
      imageUrl,
      seller: req.user?.name || 'Admin',
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: 'Server error while creating product', error: error.message });
  }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching products', error: error.message });
  }
};

// @desc    Get a single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching product', error: error.message });
  }
};
