# Campus Event Platform

A full-stack real-time campus event management platform with role-based access control.

## Features

### Core Features
- **User Authentication**: JWT-based authentication with role-based access (Student, Organizer, Admin)
- **Event Management**: Complete CRUD operations for campus events
- **Real-Time Updates**: WebSocket integration for live attendee count updates
- **Registration System**: Students can register for events with approval workflow
- **Organizer Dashboard**: Approve/reject registrations in real-time

### Technical Features
- RESTful API architecture
- Real-time WebSocket communication
- MongoDB database with Mongoose ODM
- React frontend with Context API for state management
- Docker containerization with docker-compose
- Role-based authorization middleware

## Tech Stack

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- WebSocket (ws library)
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React.js
- React Router for navigation
- Axios for HTTP requests
- WebSocket for real-time updates
- Context API for state management

### DevOps
- Docker & Docker Compose
- Nginx for frontend serving

## Project Structure
