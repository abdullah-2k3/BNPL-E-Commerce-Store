import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import Product from '../models/product';
import SearchHistory from '../models/searchhistory';
import CustOrder from '../models/custorder';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cache recommendations for 1 hour
const recommendationCache = new Map();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export const getRecommendations = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Check cache first
        const cachedRecommendations = recommendationCache.get(userId);
        if (cachedRecommendations && 
            (Date.now() - cachedRecommendations.timestamp) < CACHE_DURATION) {
            return res.status(200).json(cachedRecommendations.data);
        }

        // Run Python script to get recommendations
        const pythonProcess = spawn('python', [
            path.join(__dirname, '../../ml_models/get_recommendations.py'),
            userId.toString()
        ]);

        let recommendations = '';
        let errorOutput = '';

        pythonProcess.stdout.on('data', (data) => {
            recommendations += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        pythonProcess.on('close', async (code) => {
            if (code !== 0) {
                console.error('Python script error:', errorOutput);
                return res.status(500).json({ 
                    error: 'Failed to generate recommendations' 
                });
            }

            try {
                const recommendedProducts = JSON.parse(recommendations);
                
                // Cache the results
                recommendationCache.set(userId, {
                    timestamp: Date.now(),
                    data: recommendedProducts
                });

                res.status(200).json(recommendedProducts);
            } catch (error) {
                console.error('Error parsing recommendations:', error);
                res.status(500).json({ 
                    error: 'Failed to process recommendations' 
                });
            }
        });
    } catch (error) {
        console.error('Recommendation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
