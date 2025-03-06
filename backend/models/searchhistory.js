import mongoose from 'mongoose';

const searchHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Reference to the User model
      required: true,
    },
    keyword: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: '',
    },
    brand: {
      type: String,
      default: '',
    },
    minPrice: { type: Number },
    maxPrice: { type: Number },
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt fields
);

export const SearchHistory = mongoose.model('SearchHistory', searchHistorySchema);