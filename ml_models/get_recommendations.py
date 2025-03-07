import sys
import json
import pickle
import pandas as pd
from pymongo import MongoClient

def load_model(filepath='product_recommender.pkl'):
    try:
        with open(filepath, 'rb') as f:
            return pickle.load(f)
    except Exception as e:
        print(f"Error loading model: {str(e)}", file=sys.stderr)
        return None

def get_recommendations(user_id):
    try:
        # Load the model
        model_data = load_model()
        if not model_data:
            return []

        # Initialize recommender
        recommender = model_data['recommender']
        
        # Get recommendations
        recommendations = recommender.get_recommendations(user_id, top_n=10)
        
        # Convert to list of dictionaries
        return recommendations.to_dict('records')
    except Exception as e:
        print(f"Error getting recommendations: {str(e)}", file=sys.stderr)
        return []

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python get_recommendations.py <user_id>", file=sys.stderr)
        sys.exit(1)
    
    user_id = sys.argv[1]
    recommendations = get_recommendations(user_id)
    print(json.dumps(recommendations))
