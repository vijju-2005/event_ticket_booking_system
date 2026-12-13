# Evently – System Architecture

## 1. Project Overview

Evently is a full-stack AI-based Event Ticket Booking System developed to allow users to explore events and book tickets online.

The application provides separate functionalities for normal users and administrators.

## 2. Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- HTML
- CSS

### Backend
- Node.js
- Express.js
- TypeScript

### Database
- MongoDB
- Mongoose

### Development Tools
- Visual Studio Code
- Git
- GitHub
- GitHub Copilot
- ChatGPT

## 3. System Architecture

The application follows a client-server architecture.

**Frontend:**
- Displays the user interface.
- Handles user interactions.
- Provides event browsing and booking pages.
- Communicates with backend APIs.

**Backend:**
- Handles API requests.
- Manages authentication and authorization.
- Processes event management operations.
- Handles ticket booking and cancellation.
- Communicates with MongoDB.

**Database:**
- Stores user information.
- Stores event details.
- Stores booking information.
- Maintains application data.

## 4. Application Workflow

1. The user opens the Evently website.
2. The frontend displays available events.
3. The user registers or logs in.
4. The frontend sends requests to the backend.
5. The backend validates requests and processes operations.
6. MongoDB stores or retrieves the required information.
7. The backend returns responses to the frontend.
8. The frontend displays the results.

## 5. Main Modules

- User Authentication
- Event Management
- Event Browsing
- Ticket Booking
- Booking Management
- Booking Cancellation
- Admin Dashboard
- Database Integration

## 6. Security

- Authentication and authorization.
- Protected administrative operations.
- Environment variables for configuration.
- Sensitive environment files excluded from Git.

## 7. Conclusion

The Evently application uses a modular full-stack architecture that separates frontend presentation, backend business logic and database operations.