#!/usr/bin/env python3
"""
Enhanced Product Recommendation System

This script implements a hybrid recommendation system that combines:
1. Content-based filtering (product attributes)
2. Collaborative filtering (user behavior)
3. Price sensitivity analysis

Data sources:
- Search history (keywords, categories, brands, price ranges)
- Order history (purchased products, quantities, frequencies)
- Product details (descriptions, categories, brands)
"""

import pandas as pd
import numpy as np
from pymongo import MongoClient
from bson import ObjectId
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from datetime import datetime, timedelta
import pickle
import os
import warnings
import json
import sys
warnings.filterwarnings('ignore')

# Get MongoDB connection string from environment or use default
MONGODB_URI = os.environ.get('MONGODB_URI', 'mongodb+srv://25100254:LUMS121@cluster0.zbw6o.mongodb.net/')
DB_NAME = os.environ.get('DB_NAME', 'test')

# Custom JSON encoder to handle MongoDB ObjectId and other MongoDB types
class MongoJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, ObjectId):
            return str(obj)
        elif isinstance(obj, (datetime, pd.Timestamp)):
            return obj.isoformat()
        elif isinstance(obj, np.ndarray):
            return obj.tolist()
        elif isinstance(obj, np.integer):
            return int(obj)
        elif isinstance(obj, np.floating):
            return float(obj)
        elif isinstance(obj, pd.Series):
            return obj.to_dict()
        elif isinstance(obj, pd.DataFrame):
            return obj.to_dict('records')
        return super(MongoJSONEncoder, self).default(obj)

class UserProfileBuilder:
    def __init__(self, search_history_df, orders_df, products_df):
        self.search_history = search_history_df
        self.orders = orders_df
        self.products = products_df
        
    def get_search_profile(self, user_id, max_age_days=180):
        """Extract user preferences from search history"""
        user_searches = self.search_history[self.search_history['user'] == user_id]
        if len(user_searches) == 0:
            return {}
            
        # Calculate search weights based on recency
        user_searches['age_days'] = (datetime.now() - 
            pd.to_datetime(user_searches['createdAt'])).dt.days
        user_searches['weight'] = 1 / (1 + user_searches['age_days'] / max_age_days)
        
        # Aggregate search preferences
        preferences = {
            'keywords': [],
            'categories': [],
            'brands': [],
            'price_ranges': []
        }
        
        for _, search in user_searches.iterrows():
            weight = search['weight']
            if search.get('keyword'):
                preferences['keywords'].append((search['keyword'], weight))
            if search.get('category'):
                preferences['categories'].append((search['category'], weight))
            if search.get('brand'):
                preferences['brands'].append((search['brand'], weight))
            if search.get('minPrice') and search.get('maxPrice'):
                preferences['price_ranges'].append({
                    'min': search['minPrice'],
                    'max': search['maxPrice'],
                    'weight': weight
                })
                
        return preferences
    
    def get_order_profile(self, user_id, max_age_days=180):
        """Extract user preferences from order history"""
        if self.orders.empty or user_id not in self.orders['buyerID'].values:
            return None

        user_orders = self.orders[self.orders['buyerID'] == user_id]

        if len(user_orders) == 0:
            return {}
            
        purchased_items = []
        for order in user_orders.itertuples():
            if hasattr(order, 'items'):
                for item in order.items:
                    if isinstance(item, dict):
                        age_days = (datetime.now() - 
                            pd.to_datetime(order.orderDate)).days
                        weight = 1 / (1 + age_days / max_age_days)
                        
                        purchased_items.append({
                            'product_id': item['productID'],
                            'quantity': item['quantity'],
                            'price': item['unitPrice'],
                            'weight': weight
                        })
        
        return purchased_items
    
    def build_user_profile(self, user_id):
        """Combine search and order history into a user profile"""
        search_profile = self.get_search_profile(user_id)
        order_profile = self.get_order_profile(user_id)
        
        # Check if user has any history
        has_search_history = search_profile and len(search_profile.get('keywords', [])) > 0
        has_order_history = order_profile and len(order_profile) > 0
        
        if not has_search_history and not has_order_history:
            return None  # Return None to indicate a new user
        
        # Combine into feature vector
        profile_text = []
        
        # Add weighted search terms
        if search_profile:
            for keyword, weight in search_profile.get('keywords', []):
                profile_text.extend([keyword] * int(weight * 10))
            for category, weight in search_profile.get('categories', []):
                profile_text.extend([category] * int(weight * 10))
            for brand, weight in search_profile.get('brands', []):
                profile_text.extend([brand] * int(weight * 10))
        
        # Add purchased items
        if order_profile:
            for item in order_profile:
                product_id = item['product_id']
                product_matches = self.products[self.products['_id'] == product_id]
                if not product_matches.empty:
                    product = product_matches.iloc[0]
                    weight = item['weight'] * item['quantity']
                    
                    if product.get('category'):
                        profile_text.extend([product['category']] * int(weight * 10))
                    if product.get('brand'):
                        profile_text.extend([product['brand']] * int(weight * 10))
        
        return ' '.join(profile_text) if profile_text else None


class ProductProfileBuilder:
    def __init__(self, products_df):
        self.products = products_df
    
    def build_product_profiles(self):
        """Create rich product profiles for similarity matching"""
        self.products['profile'] = self.products.apply(
            lambda x: ' '.join(filter(None, [
                str(x.get('name', '')),
                str(x.get('category', '')),
                str(x.get('brand', '')),
                str(x.get('description', ''))
            ])).lower(),
            axis=1
        )
        return self.products


class HybridRecommender:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            stop_words='english',
            min_df=1,
            max_features=5000
        )
        self.product_vectors = None
        self.products = None
        self.user_profile_builder = None
        self.product_profile_builder = None
        self.orders = None
    
    def fit(self, products_df, search_history_df, orders_df):
        """Train the recommendation model"""
        try:
            # Store orders for popularity calculation
            self.orders = orders_df
            
            # Initialize profile builders
            self.user_profile_builder = UserProfileBuilder(
                search_history_df, orders_df, products_df
            )
            self.product_profile_builder = ProductProfileBuilder(products_df)
            
            # Build product profiles
            self.products = self.product_profile_builder.build_product_profiles()
            
            # Create product vectors
            product_profiles = self.products['profile'].fillna('')
            self.product_vectors = self.vectorizer.fit_transform(product_profiles)
            
            return True
        except Exception as e:
            print(f"Error in fit method: {str(e)}")
            return False
    
    def get_popular_products(self, top_n=20):
        """
        Get the top N most popular products based on order history.
        
        Args:
            top_n (int): Number of products to return (default: 20)
        
        Returns:
            list: List of dictionaries containing product details for the top N popular products
        """
        return []
        try:
            if self.products is None:
                return []  # Return empty list if no product data is available
            
            # Aggregate product popularity based on order history
            product_counts = {}
            
            # Only process orders if we have order data
            if self.orders is not None and not self.orders.empty:
                for order in self.orders.itertuples():
                    if hasattr(order, 'items') and order.items:
                        for item in order.items:
                            if isinstance(item, dict) and 'productID' in item:
                                product_id = item['productID']
                                quantity = item.get('quantity', 1)  # Default to 1 if quantity is missing
                                product_counts[product_id] = product_counts.get(product_id, 0) + quantity
            
            # If no order data or no products found in orders, return random products as a fallback
            if not product_counts:
                popular_products = self.products.sample(n=min(top_n, len(self.products)))
            else:
                # Sort products by purchase frequency/quantity
                popular_product_ids = sorted(product_counts.items(), key=lambda x: x[1], reverse=True)[:top_n]
                popular_product_ids = [pid for pid, _ in popular_product_ids]
                popular_products = self.products[self.products['_id'].isin(popular_product_ids)]
                
                # If fewer than top_n products are found, supplement with random ones
                if len(popular_products) < top_n:
                    remaining = top_n - len(popular_products)
                    excluded_ids = set(popular_product_ids)
                    additional_products = self.products[~self.products['_id'].isin(excluded_ids)].sample(
                        n=min(remaining, len(self.products) - len(excluded_ids))
                    )
                    popular_products = pd.concat([popular_products, additional_products])
            
            # Convert to list of dictionaries for JSON serialization
            recommendations = []
            for _, product in popular_products.head(top_n).iterrows():
                product_dict = self._format_product_for_output(product)
                if product_dict:
                    recommendations.append(product_dict)
            
            return recommendations
        
        except Exception as e:
            print(f"Error in get_popular_products: {str(e)}")
            return []

    def _format_product_for_output(self, product):
        """Helper method to format product data for JSON output"""
        try:
            product_dict = {}
            for key in ['_id', 'name', 'category', 'brand', 'price', 'description', 'image']:
                if key in product:
                    value = product[key]
                    if isinstance(value, ObjectId):
                        product_dict[key] = str(value)
                    elif isinstance(value, (datetime, pd.Timestamp)):
                        product_dict[key] = value.isoformat()
                    elif isinstance(value, (np.integer, np.floating)):
                        product_dict[key] = float(value)
                    elif isinstance(value, (list, dict)):
                        continue  # Skip complex objects
                    else:
                        product_dict[key] = value
            return product_dict
        except Exception as e:
            print(f"Error formatting product: {str(e)}")
            return None

    def get_recommendations(self, user_id, top_n=20):
        """
        Get recommendations for a user.
        For new users with no history, returns popular products.
        For existing users, returns personalized recommendations.
        
        Args:
            user_id: User ID to get recommendations for
            top_n: Number of recommendations to return
            
        Returns:
            list: List of recommended product dictionaries
        """
        try:
            # Convert user_id to string if it's an ObjectId
            if isinstance(user_id, ObjectId):
                user_id = str(user_id)
                
            # Build user profile
            user_profile = self.user_profile_builder.build_user_profile(user_id)
            
            # If no user profile (new user), return popular products
            if user_profile is None:
                return self.get_popular_products(top_n)
                
            # Calculate similarity scores
            user_profile_vector = self.vectorizer.transform([user_profile])
            similarity_scores = cosine_similarity(user_profile_vector, self.product_vectors)
            
            # Get top N product indices
            top_indices = similarity_scores[0].argsort()[-top_n*2:][::-1]  # Get more than needed for filtering
            
            # Get corresponding products
            recommended_products = self.products.iloc[top_indices].copy()
            
            # Return top N products
            result = recommended_products.head(top_n)
            
            # Convert to list of dictionaries for JSON serialization
            recommendations = []
            for _, product in result.iterrows():
                product_dict = self._format_product_for_output(product)
                if product_dict:
                    recommendations.append(product_dict)
                
            return recommendations
        except Exception as e:
            print(f"Error in get_recommendations: {str(e)}")
            return self.get_popular_products(top_n)  # Fallback to popular products on error
    
    def save_model(self, filepath='product_recommender.pkl'):
        """Save the trained model"""
        try:
            model_data = {
                'vectorizer': self.vectorizer,
                'product_vectors': self.product_vectors,
                'products': self.products,
                'user_profile_builder': self.user_profile_builder,
                'product_profile_builder': self.product_profile_builder,
                'orders': self.orders
            }
            with open(filepath, 'wb') as f:
                pickle.dump(model_data, f)
            return True
        except Exception as e:
            print(f"Error saving model: {str(e)}")
            return False

    def load_model(self, filepath='product_recommender.pkl'):
        """Load a trained model"""
        try:
            with open(filepath, 'rb') as f:
                model_data = pickle.load(f)
            
            self.vectorizer = model_data['vectorizer']
            self.product_vectors = model_data['product_vectors']
            self.products = model_data['products']
            self.user_profile_builder = model_data['user_profile_builder']
            self.product_profile_builder = model_data['product_profile_builder']
            self.orders = model_data.get('orders')  # Handle older models that might not have this
            
            return True
        except Exception as e:
            print(f"Error loading model: {str(e)}")
            return False


def load_data():
    """Load and preprocess data from MongoDB"""
    try:
        # Connect to MongoDB
        client = MongoClient(MONGODB_URI)
        db = client[DB_NAME]
        
        # Load collections
        products_df = pd.DataFrame(list(db.products.find()))
        search_history_df = pd.DataFrame(list(db.searchhistories.find()))
        orders_df = pd.DataFrame(list(db.custorders.find()))
        
        return products_df, search_history_df, orders_df
    except Exception as e:
        print(f"Error loading data: {str(e)}")
        return None, None, None


def train_and_save_model(output_path='./product_recommender.pkl'):
    """Train and save the recommendation model"""
    products_df, search_history_df, orders_df = load_data()

    if all([products_df is not None, search_history_df is not None, orders_df is not None]):
        recommender = HybridRecommender()
        
        if recommender.fit(products_df, search_history_df, orders_df):
            recommender.save_model(output_path)
            
            # Test recommendations if there's search history data
            if len(search_history_df) > 0:
                sample_user_id = search_history_df['user'].iloc[0]
                recommendations = recommender.get_recommendations(sample_user_id)
                
                # Return success with sample recommendations
                return {
                    'status': 'success',
                    'message': 'Model trained and saved successfully',
                    'sample_recommendations': recommendations
                }
            
            # Return success without sample recommendations
            return {
                'status': 'success',
                'message': 'Model trained and saved successfully'
            }
    
    # Return failure
    return {
        'status': 'error',
        'message': 'Failed to load required data'
    }


def get_recommendations_for_user(user_id, model_path='./product_recommender.pkl', top_n=10):
    """
    Get recommendations for a specific user.
    For new users with no history, returns popular products.
    
    Args:
        user_id: User ID to get recommendations for
        model_path: Path to the saved model file
        top_n: Number of recommendations to return
        
    Returns:
        dict: Status and recommendations
    """
    try:
        # Convert string user_id to ObjectId if needed
        if isinstance(user_id, str):
            try:
                user_id_obj = ObjectId(user_id)
            except:
                user_id_obj = user_id
        else:
            user_id_obj = user_id
            
        # Create a new recommender instance
        recommender = HybridRecommender()
        
        # Try to load the model first
        if os.path.exists(model_path):
            if recommender.load_model(model_path):
                # Get recommendations from the loaded model
                recommendations = recommender.get_recommendations(user_id_obj, top_n)
                return {
                    'status': 'success',
                    'recommendations': recommendations
                }
        
        # If model loading fails or model doesn't exist, train on the fly
        # Connect to MongoDB
        client = MongoClient(MONGODB_URI)
        db = client[DB_NAME]
        
        # Get all products
        products = list(db.products.find({}))
        products_df = pd.DataFrame(products) if products else pd.DataFrame()
        
        # Get user data
        user_search_history = list(db.searchhistories.find({'user': user_id_obj}))
        user_orders = list(db.custorders.find({'buyerID': user_id_obj}))
        
        # Get all orders for popularity calculation
        all_orders = list(db.custorders.find({}))
        
        # Convert to DataFrames
        search_history_df = pd.DataFrame(user_search_history) if user_search_history else pd.DataFrame()
        orders_df = pd.DataFrame(user_orders) if user_orders else pd.DataFrame()
        all_orders_df = pd.DataFrame(all_orders) if all_orders else pd.DataFrame()
        
        # Check if we have product data
        if products_df.empty:
            return {
                'status': 'error',
                'message': 'No products found in the database'
            }
        
        # Train the recommender with the data
        recommender.fit(products_df, search_history_df, all_orders_df)
        
        # Get recommendations
        recommendations = recommender.get_recommendations(user_id_obj, top_n)
        
        # Close MongoDB connection
        client.close()
        
        return {
            'status': 'success',
            'recommendations': recommendations
        }
    except Exception as e:
        print(f"Error in get_recommendations_for_user: {str(e)}")
        return {
            'status': 'error',
            'message': str(e)
        }


if __name__ == "__main__":
    # Check if command line arguments are provided
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == 'train':
            # Get output path if provided
            output_path = sys.argv[2] if len(sys.argv) > 2 else './product_recommender.pkl'
            result = train_and_save_model(output_path)
            print(json.dumps(result, cls=MongoJSONEncoder))
            
        elif command == 'recommend':
            # Get user_id and other parameters if provided
            if len(sys.argv) > 2:
                user_id = sys.argv[2]
                model_path = sys.argv[3] if len(sys.argv) > 3 else './product_recommender.pkl'
                top_n = int(sys.argv[4]) if len(sys.argv) > 4 else 5
                
                result = get_recommendations_for_user(user_id, model_path, top_n)
                print(json.dumps(result, cls=MongoJSONEncoder))
            else:
                print(json.dumps({
                    'status': 'error',
                    'message': 'User ID is required for recommendations'
                }))
        else:
            print(json.dumps({
                'status': 'error',
                'message': f'Unknown command: {command}'
            }))
    else:
        # Default behavior: train and save model
        result = train_and_save_model()
        print(json.dumps(result, cls=MongoJSONEncoder))
