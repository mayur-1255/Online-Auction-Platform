import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  startingPrice: {
    type: Number,
    required: true,
  },
  currentPrice: {
    type: Number,
    required: true,
    default: function() {
      return this.startingPrice;
    }
  },
  endTime: {
    type: Date,
    required: true,
  },
  imageUrl: {
    type: String,
    default: 'https://placehold.co/600x400/EEE/31343C?text=Product'
  },
  seller: {
      type: String, // In a real app, this would be a mongoose.Schema.Types.ObjectId ref 'User'
      default: 'Admin'
  }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

export default Product;
