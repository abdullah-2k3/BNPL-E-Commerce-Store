# Frontend Documentation

## Project Overview
A modern React-based frontend for the BNPL E-Commerce platform that provides a seamless shopping experience with Buy Now Pay Later functionality.

## Directory Structure
```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components and routes
│   ├── styles/        # CSS and styling files
│   ├── App.js         # Main application component
│   └── index.js       # Application entry point
├── public/            # Static assets
└── package.json       # Project dependencies and scripts
```

## Technologies Used

### Core Technologies
- **React.js** (v18.3.1) - Frontend framework
- **React Router DOM** (v6.27.0) - Client-side routing
- **Bootstrap** (v5.3.3) - UI framework
- **React Bootstrap** (v2.10.9) - React components for Bootstrap
- **Axios** (v1.7.9) - HTTP client for API requests

### Data Visualization
- **Chart.js** (v4.4.7) - Charting library
- **React Chart.js 2** (v5.3.0) - React wrapper for Chart.js

### UI/UX Components
- **React Icons** (v5.4.0) - Icon library
- **React Phone Input 2** (v2.15.1) - Phone number input component
- **Lodash** - Utility functions

## Key Features

### User Authentication
- Login (`/pages/Login.js`)
- Signup (`/pages/Signup.js`)
- Role-based access control (Customer/Vendor)

### Customer Features
- **Dashboard** (`/pages/CustomerDashboard.js`)
  - Product browsing
  - Search functionality
  - Order history
  - Profile management

- **Shopping** (`/pages/CustomerProduct.js`)
  - Product catalog
  - Filtering and sorting
  - Cart management
  - Wishlist

- **BNPL System** (`/pages/Bnpl.js`, `Bnplcheckout.js`, `Bnplpayment.js`)
  - Installment plans
  - Payment scheduling
  - Payment history
  - Credit limit management

### Vendor Features
- **Dashboard** (`/pages/VendorDashboard.js`)
  - Product management
  - Order processing
  - Sales analytics
  - Inventory control

- **Analytics** (`/pages/VenderAnalytics.js`)
  - Sales reports
  - Customer insights
  - Performance metrics
  - Revenue tracking

### Shopping Features
- **Cart Management** (`/pages/Cart.js`)
  - Add/remove items
  - Quantity adjustment
  - Price calculation
  - Save for later

- **Checkout Process**
  - Review order (`/pages/ReviewOrder.js`)
  - Payment options (`/pages/Paymentoption.js`)
  - BNPL checkout (`/pages/Bnplcheckout.js`)
  - Order confirmation

### Additional Features
- **ChatbotWidget** (`/pages/ChatbotWidget.js`)
  - Customer support
  - Product recommendations
  - FAQ assistance

- **Contact** (`/pages/Contact.js`)
  - Customer support form
  - Contact information
  - Help center

## Components

### Navigation
- **Navbar** (`/components/Navbar.js`)
  - Responsive navigation
  - User menu
  - Search bar
  - Cart indicator

- **Sidebar** (`/components/Sidebar.js`)
  - Category navigation
  - Filters
  - Quick links

## Styling
- Custom CSS modules for component-specific styling
- Responsive design using Bootstrap Grid
- Theme customization
- Dark/Light mode support

## State Management
- React Context API for global state
- Local state with useState hooks
- Form state management
- Shopping cart persistence

## API Integration
- RESTful API consumption
- Real-time updates with Socket.IO
- Error handling
- Loading states

## Development

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup
1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm start
```

3. Build for production:
```bash
npm run build
```

### Environment Variables
Create a `.env` file in the frontend directory:
```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_SOCKET_URL=http://localhost:8000
```

## Best Practices
- Component-based architecture
- Responsive design principles
- Performance optimization
- Code splitting
- Error boundaries
- Accessibility standards (WCAG)

## Testing
- Unit tests with Jest
- Integration tests with React Testing Library
- End-to-end tests (optional)

## Performance Optimization
- Lazy loading of routes
- Image optimization
- Code splitting
- Memoization of expensive calculations
- Debounced search inputs

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Code Quality and Known Issues

### ESLint Warnings
Current linting warnings that should be addressed:

1. **React Hook Dependencies**
   - Several components have missing dependencies in useEffect hooks
   - Affected files: CustomerOrders.js, ReviewOrder.js, VenderAnalytics.js, VenderOrders.js, VendorDashboard.js
   - Fix by adding missing dependencies or using appropriate dependency arrays

2. **Unused Variables**
   - Some components have declared but unused variables
   - Notable in: VendorDashboard.js (handleEditImageChange, handleRemoveImage)
   - Clean up by removing or utilizing these variables

3. **Deprecated Webpack Options**
   - Warning about deprecated middleware options
   - Update webpack configuration to use 'setupMiddlewares' instead

### Best Practices for Code Quality
1. Run ESLint before committing:
```bash
npm run lint
```

2. Fix common issues automatically:
```bash
npm run lint -- --fix
```

3. Update dependencies regularly:
```bash
npm audit
npm update
```

## Contributing
1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request
