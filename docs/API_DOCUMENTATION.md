# SevaPath API Documentation

## Overview

The SevaPath API provides comprehensive endpoints for managing citizen grievances in the Indian government ecosystem. This RESTful API supports authentication, grievance management, department operations, and analytics.

**Base URL**: `https://api.sevapath.gov.in`
**Version**: v1.0
**Authentication**: JWT Bearer Token

## Authentication

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "citizen@example.com",
  "password": "SecurePassword123",
  "fullName": "John Doe",
  "phone": "9876543210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "citizen@example.com",
  "password": "SecurePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "citizen@example.com",
      "fullName": "John Doe",
      "role": "citizen",
      "isVerified": true
    }
  }
}
```

### Verify Token
```http
GET /api/auth/verify
Authorization: Bearer <token>
```

## Grievances

### Submit Grievance
```http
POST /api/grievances
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "Pothole on Main Road",
  "description": "Large pothole causing accidents near Silk Board junction",
  "category": "roads_transport",
  "state": "karnataka",
  "district": "Bengaluru Urban",
  "city": "Bengaluru",
  "wardNumber": "150",
  "pincode": "560034",
  "address": "Silk Board Junction, Hosur Road",
  "latitude": 12.9176,
  "longitude": 77.6412,
  "attachments": [file1, file2]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Grievance submitted successfully",
  "data": {
    "id": "uuid",
    "complaintNumber": "SEV2024000001",
    "status": "submitted",
    "aiPrediction": {
      "category": "roads_transport",
      "confidence": 0.95,
      "priority": "high",
      "explanation": "Classified as 'Roads Transport' based on keywords: pothole, road, accidents"
    },
    "assignedDepartment": "Public Works Department",
    "slaDeadline": "2024-01-05T10:30:00Z"
  }
}
```

### Get Grievances
```http
GET /api/grievances?page=1&limit=20&category=roads_transport&status=submitted
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `category` (optional): Filter by category
- `status` (optional): Filter by status
- `priority` (optional): Filter by priority
- `state` (optional): Filter by state
- `district` (optional): Filter by district
- `search` (optional): Search in title, description, or complaint number

**Response:**
```json
{
  "success": true,
  "data": {
    "grievances": [
      {
        "id": "uuid",
        "complaintNumber": "SEV2024000001",
        "title": "Pothole on Main Road",
        "status": "submitted",
        "priority": "high",
        "category": "roads_transport",
        "createdAt": "2024-01-03T10:30:00Z",
        "citizenName": "John Doe",
        "departmentName": "Public Works Department",
        "slaDeadline": "2024-01-05T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

### Get Grievance Details
```http
GET /api/grievances/{id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "complaintNumber": "SEV2024000001",
    "title": "Pothole on Main Road",
    "description": "Large pothole causing accidents...",
    "category": "roads_transport",
    "aiPredictedCategory": "roads_transport",
    "aiConfidenceScore": 0.95,
    "priority": "high",
    "status": "in_progress",
    "state": "karnataka",
    "district": "Bengaluru Urban",
    "city": "Bengaluru",
    "address": "Silk Board Junction, Hosur Road",
    "latitude": 12.9176,
    "longitude": 77.6412,
    "citizenName": "John Doe",
    "citizenEmail": "citizen@example.com",
    "departmentName": "Public Works Department",
    "officerName": "PWD Officer Bengaluru",
    "createdAt": "2024-01-03T10:30:00Z",
    "slaDeadline": "2024-01-05T10:30:00Z",
    "attachments": [
      {
        "id": "uuid",
        "fileName": "pothole_image.jpg",
        "fileType": "image/jpeg",
        "fileSize": 1024000,
        "createdAt": "2024-01-03T10:30:00Z"
      }
    ],
    "aiProcessing": {
      "modelVersion": "v1.0",
      "predictedCategory": "roads_transport",
      "categoryConfidence": 0.95,
      "predictedPriority": "high",
      "priorityConfidence": 0.88,
      "explanation": "Classified as 'Roads Transport' based on keywords: pothole, road, accidents"
    }
  }
}
```

### Update Grievance Status (Officers/Admins only)
```http
PATCH /api/grievances/{id}/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress",
  "comment": "Investigation started. Team dispatched to location.",
  "isPublic": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Grievance status updated successfully",
  "data": {
    "id": "uuid",
    "previousStatus": "submitted",
    "newStatus": "in_progress",
    "updatedBy": "PWD Officer",
    "updatedAt": "2024-01-03T14:30:00Z"
  }
}
```

### Assign Grievance (Admins only)
```http
PATCH /api/grievances/{id}/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "departmentId": "uuid",
  "officerId": "uuid"
}
```

### Get Grievance Updates
```http
GET /api/grievances/{id}/updates
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "previousStatus": "submitted",
      "newStatus": "in_progress",
      "comment": "Investigation started. Team dispatched to location.",
      "isPublic": true,
      "updatedByName": "PWD Officer",
      "updatedByRole": "officer",
      "createdAt": "2024-01-03T14:30:00Z"
    }
  ]
}
```

### Submit Feedback (Citizens only)
```http
POST /api/grievances/{id}/feedback
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 4,
  "feedbackText": "Issue resolved quickly. Good service.",
  "isSatisfied": true
}
```

### Search by Complaint Number (Public)
```http
GET /api/grievances/search/{complaintNumber}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "complaintNumber": "SEV2024000001",
    "title": "Pothole on Main Road",
    "status": "resolved",
    "priority": "high",
    "category": "roads_transport",
    "createdAt": "2024-01-03T10:30:00Z",
    "departmentName": "Public Works Department"
  }
}
```

## Departments

### Get Departments
```http
GET /api/departments?state=karnataka&district=Bengaluru Urban
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Public Works Department",
      "code": "PWD_KA",
      "description": "Responsible for roads, bridges, and infrastructure",
      "contactEmail": "pwd@karnataka.gov.in",
      "contactPhone": "080-22222222",
      "state": "karnataka",
      "district": "Bengaluru Urban",
      "isActive": true
    }
  ]
}
```

### Create Department (Admins only)
```http
POST /api/departments
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Public Works Department",
  "code": "PWD_KA",
  "description": "Responsible for roads, bridges, and infrastructure",
  "contactEmail": "pwd@karnataka.gov.in",
  "contactPhone": "080-22222222",
  "state": "karnataka",
  "district": "Bengaluru Urban"
}
```

## Analytics

### Get Grievance Statistics (Officers/Admins only)
```http
GET /api/grievances/stats/overview
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalGrievances": 1250,
      "submitted": 45,
      "underReview": 120,
      "inProgress": 380,
      "resolved": 650,
      "closed": 55,
      "highPriority": 85,
      "avgResolutionHours": 36.5
    },
    "categoryStats": [
      {
        "category": "roads_transport",
        "count": 450,
        "resolvedCount": 380
      },
      {
        "category": "water_supply",
        "count": 320,
        "resolvedCount": 280
      }
    ],
    "dailyTrend": [
      {
        "date": "2024-01-01",
        "count": 25
      },
      {
        "date": "2024-01-02",
        "count": 32
      }
    ],
    "generatedAt": "2024-01-03T15:30:00Z"
  }
}
```

### Get Department Performance (Officers/Admins only)
```http
GET /api/analytics/departments
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "departmentName": "Public Works Department",
      "departmentCode": "PWD_KA",
      "totalComplaints": 450,
      "resolvedComplaints": 380,
      "withinSla": 340,
      "avgResolutionHours": 42.5,
      "slaCompliance": 89.5
    }
  ]
}
```

## Users

### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "citizen@example.com",
    "fullName": "John Doe",
    "phone": "9876543210",
    "role": "citizen",
    "isVerified": true,
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

### Update User Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "fullName": "John Smith",
  "phone": "9876543211"
}
```

### Get Users (Admins only)
```http
GET /api/users?page=1&limit=20&role=officer
Authorization: Bearer <token>
```

## Notifications

### Get Notifications
```http
GET /api/notifications?page=1&limit=20&unread=true
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "title": "Grievance Status Updated",
        "message": "Your complaint SEV2024000001 status has been updated to 'In Progress'",
        "type": "info",
        "isRead": false,
        "grievanceId": "uuid",
        "createdAt": "2024-01-03T14:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "pages": 1
    }
  }
}
```

### Mark Notification as Read
```http
PATCH /api/notifications/{id}/read
Authorization: Bearer <token>
```

## Error Responses

All API endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "timestamp": "2024-01-03T15:30:00Z",
  "path": "/api/grievances",
  "method": "POST"
}
```

### Common HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `422 Unprocessable Entity` - Validation failed
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

## Rate Limiting

API requests are rate-limited to prevent abuse:

- **General endpoints**: 100 requests per 15 minutes per IP
- **Authentication endpoints**: 5 requests per 15 minutes per IP
- **File upload endpoints**: 10 requests per 15 minutes per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704285000
```

## Data Validation

### Grievance Categories
- `roads_transport` - Roads, traffic, public transport
- `water_supply` - Water supply and quality issues
- `electricity` - Power supply and electrical issues
- `sanitation_waste` - Waste management and cleanliness
- `public_health` - Healthcare and medical services
- `municipal_services` - Government services and permits

### Priority Levels
- `low` - Minor issues, suggestions
- `medium` - Regular problems affecting daily life
- `high` - Serious issues affecting safety or multiple people
- `critical` - Emergency situations requiring immediate attention

### Status Values
- `submitted` - Initial submission
- `under_review` - Being reviewed by department
- `in_progress` - Work in progress
- `resolved` - Issue resolved
- `closed` - Case closed
- `rejected` - Complaint rejected

### Indian States (Enum)
All 28 states and 8 union territories are supported as per the database schema.

## File Upload Guidelines

### Supported File Types
- **Images**: JPEG, JPG, PNG, GIF (max 5MB each)
- **Documents**: PDF (max 10MB each)
- **Maximum files**: 5 per grievance

### File Naming
- Files are automatically renamed with UUID
- Original filename is preserved in metadata
- Virus scanning is performed on all uploads

## Pagination

All list endpoints support pagination:

```http
GET /api/grievances?page=2&limit=50
```

Response includes pagination metadata:
```json
{
  "pagination": {
    "page": 2,
    "limit": 50,
    "total": 1250,
    "pages": 25
  }
}
```

## Filtering and Sorting

### Common Filters
- `category` - Filter by grievance category
- `status` - Filter by status
- `priority` - Filter by priority level
- `state` - Filter by Indian state
- `district` - Filter by district
- `dateFrom` - Filter from date (ISO 8601)
- `dateTo` - Filter to date (ISO 8601)

### Sorting
```http
GET /api/grievances?sort=createdAt&order=desc
```

Available sort fields:
- `createdAt` - Creation date
- `updatedAt` - Last update date
- `priority` - Priority level
- `slaDeadline` - SLA deadline

## Webhooks (Future Enhancement)

Webhook endpoints for real-time notifications:

```http
POST /api/webhooks/register
Authorization: Bearer <token>
Content-Type: application/json

{
  "url": "https://your-system.gov.in/webhook",
  "events": ["grievance.created", "grievance.updated", "grievance.resolved"],
  "secret": "webhook_secret_key"
}
```

## SDK and Libraries

Official SDKs available for:
- **JavaScript/Node.js**: `npm install sevapath-sdk`
- **Python**: `pip install sevapath-sdk`
- **Java**: Maven/Gradle dependency available
- **PHP**: Composer package available

Example usage:
```javascript
const SevaPath = require('sevapath-sdk');

const client = new SevaPath({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.sevapath.gov.in'
});

const grievance = await client.grievances.create({
  title: 'Road repair needed',
  description: 'Pothole on main road',
  category: 'roads_transport'
});
```

This API documentation provides comprehensive coverage of all SevaPath endpoints with examples and detailed specifications for government integration.