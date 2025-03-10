// test-recommendations.js
import { getRecommendationsForUser } from './utils/modelTrainingCron.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected successfully');
    
    // Find a user ID to test with
    const db = mongoose.connection.db;
    
    // Get a user who has search history
    const searchHistories = await db.collection('searchhistories').find({}).limit(1).toArray();
    if (searchHistories.length > 0) {
      const userId = searchHistories[0].user.toString();
      console.log(`Testing recommendations for user ID: ${userId}`);
      
      try {
        const recommendations = await getRecommendationsForUser(userId);
        console.log('Recommendations:', JSON.stringify(recommendations, null, 2));
      } catch (error) {
        console.error('Error getting recommendations:', error);
      }
    } else {
      console.log('No search history found. Finding a user with orders...');
      
      // Try to find a user with orders
      const orders = await db.collection('custorders').find({}).limit(1).toArray();
      if (orders.length > 0) {
        const userId = orders[0].buyerID.toString();
        console.log(`Testing recommendations for user ID: ${userId}`);
        
        try {
          const recommendations = await getRecommendationsForUser(userId);
          console.log('Recommendations:', JSON.stringify(recommendations, null, 2));
        } catch (error) {
          console.error('Error getting recommendations:', error);
        }
      } else {
        console.log('No orders found. Finding any user...');
        
        // Just find any user
        const users = await db.collection('users').find({}).limit(1).toArray();
        if (users.length > 0) {
          const userId = users[0]._id.toString();
          console.log(`Testing recommendations for user ID: ${userId}`);
          
          try {
            const recommendations = await getRecommendationsForUser(userId);
            console.log('Recommendations:', JSON.stringify(recommendations, null, 2));
          } catch (error) {
            console.error('Error getting recommendations:', error);
          }
        } else {
          console.log('No users found in the database.');
        }
      }
    }
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Database disconnected');
    
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Run the test
connectDB();
