import sys
import json
import pickle
import logging
from typing import List, Dict, Any, Optional
import pandas as pd
import numpy as np
from pymongo import MongoClient
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def load_model(filepath: str = 'product_recommender.pkl') -> Optional[Dict[str, Any]]:
    """Load the trained recommendation model from pickle file.
    
    Args:
        filepath: Path to the pickle file containing the model
        
    Returns:
        Dictionary containing model components or None if loading fails
    """
    try:
        with open(filepath, 'rb') as f:
            return pickle.load(f)
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        return None

def get_recommendations(user_id: str, top_n: int = 10) -> List[Dict[str, Any]]:
    """Generate personalized product recommendations for a user.
    
    Args:
        user_id: MongoDB ObjectId of the user
        top_n: Number of recommendations to return
        
    Returns:
        List of recommended products with their details
    """
    try:
        # Load the model
        model_data = load_model()
        if not model_data or not isinstance(model_data, dict):
            logger.error("Failed to load recommendation model")
            return []

        # Initialize recommender
        recommender = model_data.get('recommender')
        if not recommender:
            logger.error("Invalid model data: missing recommender")
            return []
        
        # Get recommendations
        recommendations = recommender.get_recommendations(user_id, top_n=top_n)
        if recommendations.empty:
            logger.warning(f"No recommendations found for user {user_id}")
            return []
        
        # Convert to list of dictionaries
        return recommendations.to_dict('records')
    except Exception as e:
        logger.error(f"Error getting recommendations: {str(e)}")
        return []

def main():
    """Main entry point for the recommendation script."""
    if len(sys.argv) != 2:
        logger.error("Usage: python get_recommendations.py <user_id>")
        sys.exit(1)
    
    user_id = sys.argv[1]
    recommendations = get_recommendations(user_id)
    
    # Output JSON-formatted recommendations
    print(json.dumps(recommendations))

if __name__ == "__main__":
    main()
