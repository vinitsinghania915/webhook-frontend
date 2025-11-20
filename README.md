# Webhook Service - Frontend

React.js frontend application for managing webhook subscriptions and monitoring webhook events in real-time.

## Features

- ✅ User authentication (sign up and sign in)
- ✅ Webhook subscription management
- ✅ Real-time webhook event log using Socket.IO
- ✅ Webhook event history with detailed payloads
- ✅ JWT-based authentication integration
- ✅ Responsive and modern UI
- ✅ Cancel webhook subscriptions

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running (see [Backend README](../backend/README.md))

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```env
REACT_APP_API_URL=http://localhost:3001
```

**Note**: If you don't create a `.env` file, the app will default to `http://localhost:3001` for the backend API.

## Running the Application

### Development Mode
```bash
npm start
```

The application will open automatically at `http://localhost:3000` in your default browser.

### Production Build
```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

### Running Production Build
```bash
# Install serve globally
npm install -g serve

# Serve the build
serve -s build
```

## Project Structure

```
frontend/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/         # Reusable components
│   │   └── PrivateRoute.js # Protected route wrapper
│   ├── context/            # React Context providers
│   │   └── AuthContext.js  # Authentication context
│   ├── pages/              # Page components
│   │   ├── SignUp.js       # User registration page
│   │   ├── SignIn.js       # User login page
│   │   └── Dashboard.js    # Main dashboard page
│   ├── App.js              # Main app component
│   ├── App.css             # App styles
│   ├── index.js            # Entry point
│   └── index.css           # Global styles
├── package.json
└── README.md
```

## Features Overview

### Authentication

- **Sign Up**: New users can create an account with email, password, and name
- **Sign In**: Existing users can log in with email and password
- **JWT Token**: Authentication token is stored in localStorage and automatically included in API requests
- **Protected Routes**: Dashboard and other protected pages require authentication

### Webhook Management

- **Subscribe Webhook**: Add new webhook subscriptions by providing:
  - Source URL: The URL that will send webhook events
  - Callback URL: The URL where webhook events will be delivered

- **List Webhooks**: View all your active webhook subscriptions with:
  - Source and callback URLs
  - Current status (active, inactive, cancelled)
  - Creation timestamp

- **Cancel Webhook**: Cancel active webhook subscriptions with confirmation

### Real-time Event Monitoring

- **Real-time Log**: Live feed of incoming webhook events
  - Shows events as they are received (pending status)
  - Updates to processing, delivered, or failed status in real-time
  - Color-coded log entries for easy status identification

- **Event History**: Detailed history of all webhook events
  - Event status and attempts
  - Full payload viewing
  - Error messages for failed deliveries
  - Filterable by webhook ID

## User Interface

### Dashboard Components

1. **Header**
   - Welcome message with user name
   - Logout button

2. **Webhook Subscriptions**
   - Form to subscribe new webhooks
   - Table listing all webhooks
   - Cancel action for active webhooks

3. **Real-time Event Log**
   - Live stream of webhook events
   - Color-coded by status
   - Auto-updates via Socket.IO

4. **Webhook Events History**
   - Complete event history table
   - Expandable payload viewer
   - Error details for failed events

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:3001` |

## API Integration

The frontend communicates with the backend API:

- **Authentication**: `/api/auth/signup`, `/api/auth/signin`
- **Webhooks**: `/api/webhooks` (GET, POST)
- **Events**: `/api/events` (GET)
- **WebSocket**: Real-time connection to backend Socket.IO server

### Authentication Flow

1. User signs up/signs in
2. Backend returns JWT token and user data
3. Token stored in localStorage
4. Token automatically included in API request headers
5. Token used for Socket.IO authentication

## Real-time Updates

The application uses Socket.IO for real-time updates:

- **Connection**: Establishes WebSocket connection on dashboard load
- **Authentication**: Uses JWT token for secure connection
- **Events Received**:
  - `webhook:event` - New webhook event received
  - `webhook:delivered` - Webhook successfully delivered
  - `webhook:failed` - Webhook delivery failed

## Styling

The application uses:
- **CSS Modules**: Component-specific styles in `App.css`
- **Inline Styles**: For dynamic styling based on state
- **Responsive Design**: Works on desktop and mobile devices

## Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Create production build
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (irreversible)

### Adding New Features

1. **New Pages**: Add to `src/pages/` and update `App.js` routes
2. **New Components**: Add to `src/components/`
3. **API Calls**: Use axios from `src/context/AuthContext.js` or create new service files

## Troubleshooting

### API Connection Errors
- Verify backend is running on the correct port
- Check `REACT_APP_API_URL` in `.env` file
- Check browser console for CORS errors

### Authentication Issues
- Clear localStorage and try logging in again
- Verify JWT token is being sent in request headers
- Check backend authentication endpoint

### Socket.IO Connection Issues
- Verify backend Socket.IO server is running
- Check WebSocket connection in browser DevTools
- Verify token is being sent for authentication

### Build Issues
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear build cache: `npm run build -- --clear-cache`
- Check Node.js version compatibility

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Considerations

- **Code Splitting**: Implemented via React Router
- **Lazy Loading**: Consider lazy loading for heavy components
- **Caching**: API responses can be cached for better performance
- **Bundle Size**: Monitor bundle size with `npm run build`

## Security Best Practices

1. **Token Storage**: JWT tokens stored in localStorage (consider httpOnly cookies for production)
2. **HTTPS**: Always use HTTPS in production
3. **Input Validation**: Backend validates all inputs
4. **CORS**: Backend configured with proper CORS settings

## Production Deployment

1. **Build**: `npm run build`
2. **Deploy**: Upload `build/` directory to your hosting service
3. **Environment**: Set `REACT_APP_API_URL` to production API URL
4. **HTTPS**: Ensure HTTPS is enabled
5. **CDN**: Consider using a CDN for static assets

## License

MIT