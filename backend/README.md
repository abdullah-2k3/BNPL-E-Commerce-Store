# Backend Documentation

## Directory Structure

```
backend/
├── controllers/     # Business logic for each route
├── models/         # MongoDB schema definitions
├── routes/         # API route definitions
├── utils/          # Utility functions and helpers
├── uploads/        # Storage for uploaded files
├── app.js          # Express application setup
├── server.js       # Server entry point
└── config.env      # Environment configuration
```

## Key Components

### Models
Located in `models/` directory:
- User models (authentication, profiles)
- Product models (items, categories)
- Order models (transactions, payments)
- Cart models (shopping sessions)

### Controllers
Located in `controllers/` directory:
- Handle business logic for each route
- Process requests and send responses
- Interact with database models
- Manage error handling

### Routes
Located in `routes/` directory:
- Define API endpoints
- Map URLs to controller functions
- Handle request validation
- Manage middleware

### Utils
Located in `utils/` directory:
- `db.js`: Database connection setup
- Error handling utilities
- Authentication helpers
- Common middleware

## Database Access

The project uses MongoDB Atlas as the database. To view and manage the database:

1. Install [MongoDB Compass](https://www.mongodb.com/try/download/compass)
2. Open MongoDB Compass
3. Use the connection string from your `config.env`
4. Click "Connect"

Connection String Format:
```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/logout` - User logout

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Add new product
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - List user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id` - Update order status

### Cart
- `GET /api/cart` - View cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove from cart

## Environment Variables

Required variables in `config.env`:
```env
PORT=8000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>
HUGGINGFACE_API_KEY=your_api_key
JWT_SECRET=your_jwt_secret
```

## Error Handling

The backend implements a centralized error handling system:
- Custom error classes for different types of errors
- Consistent error response format
- Proper HTTP status codes
- Detailed error messages in development

## Real-time Features

Using Socket.IO for real-time updates:
- Order status changes
- Payment notifications
- Cart updates
- User notifications

## Security Features

- JWT authentication
- Password hashing
- Input validation
- CORS protection
- Rate limiting
- XSS protection

## Development

1. Install dependencies:
```bash
npm install
```

2. Run in development mode:
```bash
npm run dev
```

3. Access API at `http://localhost:8000`
