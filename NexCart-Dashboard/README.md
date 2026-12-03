
# NexCart Admin Dashboard

## Overview

NexCart is a modern, responsive e-commerce admin dashboard designed to simplify store management, product administration, order tracking, customer management, and business analytics.

Developed as part of the Front-End Training Program at SEF Academy.

## Features

### Dashboard
- Business performance overview
- Revenue statistics and interactive charts
- Recent orders
- Top-performing products

### Product Management
- Add, edit, and delete products
- Multiple product image uploads
- Category, subcategory, and brand filters
- Product search and pagination
- Grid and table views
- Form validation

### Order Management
- Order tracking and management
- Order details
- Order status updates
- Search, filtering, and sorting

### Customer Management
- View registered users
- Add administrators
- Edit and delete users
- Manage user roles
- View customer details and order history

### Authentication
- Secure administrator login
- JWT authentication
- Protected routes
- Session management
- Logout
- Forgot password interface

### Additional Features
- Shopping cart management
- Wishlist management
- Business analytics
- Light, dark, and system themes
- Responsive layouts
- Loading skeletons
- Empty states
- Toast notifications
- Confirmation modals
- API error handling

## Technologies Used

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- React Hook Form
- Axios
- Recharts
- React Toastify
- Font Awesome
- Lucide React
- REST API
- ESLint
- Git and GitHub

## Performance Optimization

- Route-based lazy loading
- Code splitting
- Optimized production build
- Reusable React components
- Centralized theme management

## Installation

Clone the repository:

```bash
git clone https://github.com/sayed-dev99/NexCart-Dashboard.git
```

Navigate to the application directory:

```bash
cd NexCart-Dashboard/NexCart-Dashboard
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the application directory:

```env
VITE_API_URL=your_backend_api_url
```

## Running the Project

Start the development server:

```bash
npm run dev
```

Open:

http://localhost:5173

## Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Code Quality

Run ESLint:

```bash
npm run lint
```

Latest verified results:

- ESLint errors: 0
- ESLint warnings: 0
- Production build: Successful

## Project Structure

```text
src/
├── api/
├── assets/
├── components/
├── context/
├── pages/
├── routes/
├── styles/
└── utils/
```

## Development Team

Developed collaboratively as part of the SEF Academy Front-End Training Program.

## Project Status

Core admin dashboard functionality is implemented.

Some email-based authentication features depend on the backend email service configuration.
