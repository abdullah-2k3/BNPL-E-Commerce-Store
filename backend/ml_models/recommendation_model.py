#!/usr/bin/env python3
"""
Enhanced Product Recommendation System with Vector Pre-computation
"""

import pandas as pd
import numpy as np
from pymongo import MongoClient
from bson import ObjectId
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from datetime import datetime
import pickle
import os
import json
import sys
from collections import defaultdict

# Configuration
MONGODB_URI = os.environ.get('MONGODB_URI', 'mongodb+srv://25100254:LUMS121@cluster0.zbw6o.mongodb.net/')
DB_NAME = os.environ.get('DB_NAME', 'test')
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'product_recommender.pkl')
class MongoJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, ObjectId):
            return str(obj)
        elif isinstance(obj, (datetime, pd.Timestamp)):
            return obj.isoformat()
        return super().default(obj)

def load_data(path=MODEL_PATH):
    """Load data from MongoDB or pickle file if available, with pre-computed vectors"""
    try:
        # Check if pickle file exists
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, 'rb') as f:
                return pickle.load(f)
        
        # Connect to MongoDB if no pickle file
        client = MongoClient(MONGODB_URI)
        db = client[DB_NAME]
        
        # Load data
        products = pd.DataFrame(list(db.products.find()))
        search_history = pd.DataFrame(list(db.searchhistories.find()))
        orders = pd.DataFrame(list(db.custorders.find()))
        client.close()

        # Create product vectors
        products['profile'] = products.apply(
            lambda x: ' '.join(filter(None, [
                str(x.get('name', '')),
                str(x.get('category', '')),
                str(x.get('brand', '')),
                str(x.get('description', ''))
            ])).lower(),
            axis=1
        )
        
        vectorizer = TfidfVectorizer(stop_words='english', max_features=5000)
        product_vectors = vectorizer.fit_transform(products['profile'])

        # Prepare data to cache
        data = {
            'products': products,
            'search_history': search_history,
            'orders': orders,
            'vectorizer': vectorizer,
            'product_vectors': product_vectors
        }
        
        # Save to pickle file
        with open(MODEL_PATH, 'wb') as f:
            pickle.dump(data, f)
            
        return data
        
    except Exception as e:
        print(json.dumps({
            "status": "error",
            "message": "Failed to load data",
        }))
        return None

def get_user_profile(user_id, data):
    """Create a combined user profile from search and order history"""
    # print('in user profile')
    user_id_str = str(user_id) if isinstance(user_id, ObjectId) else user_id
    
    # Get user's search history
    # print(data)
    # print("***********************")
    # print(type(user_id))
    # print(data['search_history'][data['search_history']['user']==ObjectId(user_id_str)])
    # print("***********************")
    
    user_searches = data['search_history'][data['search_history']['user'] == ObjectId(user_id_str)]
    # print('user searches',user_searches)
    # Get user's orders
    user_orders = data['orders'][data['orders']['buyerID'] == ObjectId(user_id_str)]
    # print('user orders',user_orders)    
    profile_terms = []
    # print('before first loop')
    # Add search terms (weighted by recency)
    if not user_searches.empty:
        user_searches = user_searches.sort_values('createdAt', ascending=False)
        max_weight = len(user_searches)
        for i, (_, search) in enumerate(user_searches.iterrows()):
            weight = max_weight - i  # More recent searches have higher weight
            if search.get('keyword'):
                profile_terms.extend([search['keyword']] * weight)
            if search.get('category'):
                profile_terms.extend([search['category']] * weight)
            if search.get('brand'):
                profile_terms.extend([search['brand']] * weight)
    
    # print('before sec loop')
    # Add purchased items (weighted by quantity)
    if not user_orders.empty:
        product_counts = defaultdict(int)
        for _, order in user_orders.iterrows():
            if isinstance(order.items, list):  # Check if items is a list
                for item in order.items:
                    if isinstance(item, dict) and 'productID' in item:
                        product_id = item['productID']
                        product_counts[product_id] += item.get('quantity', 1)
        
        # Get product details for purchased items
        purchased_products = data['products'][data['products']['_id'].isin(product_counts.keys())]
        for _, product in purchased_products.iterrows():
            weight = product_counts[product['_id']]
            if product.get('category'):
                profile_terms.extend([product['category']] * weight)
            if product.get('brand'):
                profile_terms.extend([product['brand']] * weight)
    
    # print('before return')
    return ' '.join(profile_terms) if profile_terms else None

def get_recommendations(user_id, top_n=10):
    """Get product recommendations combining search and order history"""
    try:
        data = load_data()
        if data is None:
            return {"status": "error", "message": "Failed to load data"}
            
        # Convert user_id to string if it's ObjectId
        user_id = str(user_id) if isinstance(user_id, ObjectId) else user_id
        
        # Get user profile
        user_profile = get_user_profile(user_id, data)
        # print('user profile:', user_profile)
        
        if user_profile:
            # Calculate personalized recommendations
            user_vector = data['vectorizer'].transform([user_profile])
            similarities = cosine_similarity(user_vector, data['product_vectors']).flatten()
            
            # Get top N products
            top_indices = similarities.argsort()[-top_n:][::-1]
            recommendations = data['products'].iloc[top_indices]
        else:
            # Fallback to popular products based on order history
            # print('before 1st')
            product_counts = defaultdict(int)
            for _, order in data['orders'].iterrows():
                if isinstance(order.items, list):  # Check if items is a list
                    for item in order.items:
                        if isinstance(item, dict) and 'productID' in item:
                            product_id = item['productID']
                            product_counts[product_id] += item.get('quantity', 1)
            
            if product_counts:
                popular_ids = sorted(product_counts.items(), key=lambda x: x[1], reverse=True)[:top_n]
                popular_ids = [pid for pid, _ in popular_ids]
                recommendations = data['products'][data['products']['_id'].isin(popular_ids)]
            else:
                # Final fallback: random products
                recommendations = data['products'].sample(n=min(top_n, len(data['products'])))
        
        # Prepare results
        results = []
        # print('before 2nd')
        for _, product in recommendations.iterrows():
            result = {
                '_id': str(product['_id']),
                'name': product.get('name'),
                'category': product.get('category'),
                'brand': product.get('brand'),
                'price': product.get('price'),
                'description': product.get('description'),
                'image': product.get('image')
            }
            results.append(result)
        
        return {
            "status": "success",
            "recommendations": results
        }
        
    except Exception as e:
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == 'recommend' and len(sys.argv) > 2:
            user_id = sys.argv[2]
            top_n = 20
            # top_n = int(sys.argv[3]) if len(sys.argv) > 3 else 10
            result = get_recommendations(user_id, top_n)
            print(json.dumps(result, cls=MongoJSONEncoder))
        elif command == 'train':
            path = sys.argv[2] 
            
            load_data(path)
            print(json.dumps({
                "status": "success",
                "message": "Data loaded and cached"
            }))
    else:
        # Default action: load data to create pickle file
        load_data()
        print(json.dumps({
            "status": "success",
            "message": "Data loaded and cached"
        }))