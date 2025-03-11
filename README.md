# BNPL E-Commerce Store

A full-stack e-commerce platform built with the MERN stack (MongoDB, Express.js, React, Node.js) that implements Buy Now Pay Later (BNPL) functionality.

## Prerequisites

Before running this project, make sure you have the following installed:
- Node.js (v14 or higher)
- npm (Node Package Manager)
- MongoDB

## Project Structure

The project is divided into two main parts:
- `frontend/`: React application
- `backend/`: Node.js/Express server

## Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `config.env` file in the backend directory with the following variables:
```env
PORT=8000
MONGO_URI=your_mongodb_connection_string
HUGGINGFACE_API_KEY=your_huggingface_api_key
JWT_SECRET=your_jwt_secret
EMAIL_HOST=your_email_host
EMAIL_PORT=your_email_port
EMAIL_USER=your_email_user
EMAIL_PASSWORD=your_email_password
```

4. Start the backend server:
```bash
npm run dev
```

The backend server will start on http://localhost:8000

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm start
```

The frontend application will start on http://localhost:3000 and should automatically open in your default browser.

## Dependencies

### Backend Dependencies
- express
- mongoose
- cors
- dotenv
- nodemailer
- socket.io
- multer
- nodemon (dev dependency)

### Frontend Dependencies
- react
- react-dom
- react-router-dom
- axios
- bootstrap
- react-bootstrap
- chart.js
- react-chartjs-2
- react-icons
- react-phone-input-2

### Python Dependencies
Required for the product recommendation system:
```bash
pip install pandas numpy pymongo scikit-learn
```

These Python libraries are essential for:
- Data processing (pandas, numpy)
- Machine learning model execution (scikit-learn)
- MongoDB interaction (pymongo)

## Features

- User authentication and authorization
- Product browsing and searching
- Shopping cart functionality
- BNPL (Buy Now Pay Later) payment option
- User dashboard
- Order tracking
- Real-time notifications
- ML-based product recommendation system

## Machine Learning Recommendation System

The platform includes a hybrid recommendation system that suggests products based on:
1. What customers have searched for
2. What they've bought before
3. How much they typically spend

### Recommendation System Setup

1. Install Python dependencies:
```bash
cd backend/ml_models
pip install -r requirements.txt
```

2. The system automatically trains the model:
   - On server startup if no model exists
   - Daily at 2 AM via a cron job
   - Model files are stored in `backend/ml_models/`

3. Recommendations are accessible via API:
   - Endpoint: `/api/v1/recommendations`
   - Requires user authentication
   - Results are cached for 1 hour for performance

### How It Works

The recommendation engine combines:
- Content-based filtering using product attributes
- Collaborative filtering based on user behavior
- Price sensitivity analysis

## Development

The backend uses nodemon for development, which automatically restarts the server when changes are detected. The frontend uses React's development server with hot reloading enabled.

## Troubleshooting

### Common Issues

1. **Frontend Linting Warnings**
   - The project uses strict ESLint rules for better code quality
   - You may see warnings about React hooks dependencies and unused variables
   - These warnings don't affect functionality but should be addressed for production

2. **MongoDB Connection**
   - If you can't connect to MongoDB, ensure your `MONGO_URI` is correct
   - Check if your IP address is whitelisted in MongoDB Atlas

3. **Environment Variables**
   - All environment variables in `config.env` must be properly set
   - Missing variables will cause specific features to fail

### Development Tips

- Use `console.log()` for debugging but remove them before committing
- Keep your dependencies up to date with `npm audit` and `npm update`
- Follow the existing code style and ESLint rules

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/YourFeature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/YourFeature`)
5. Create a new Pull Request

## License

This project is licensed under the ISC License.
