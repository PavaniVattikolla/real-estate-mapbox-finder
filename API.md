# API Documentation - Real Estate Platform

## Base URL
```
Development: http://localhost:5000/api
Production: https://api.realestate-platform.com/api
```

---

## Authentication Endpoints

### 1. User Registration
**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

**Response (201 Created):**
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "firstName": "John",
  "token": "jwt_token_here"
}
```

---

### 2. User Login
**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "token": "jwt_token_here"
}
```

---

## Property Endpoints

### 3. Get All Properties (with Pagination & Filters)
**Endpoint:** `GET /properties?page=1&limit=20&minPrice=100000&maxPrice=500000&bedrooms=3&bathrooms=2`

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Results per page (default: 20)
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `bedrooms` (number): Number of bedrooms
- `bathrooms` (number): Number of bathrooms
- `propertyType` (string): house, apartment, condo, etc.
- `sortBy` (string): price, date, rating

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "property-uuid",
      "address": "123 Main St, New York, NY 10001",
      "price": 350000,
      "bedrooms": 3,
      "bathrooms": 2,
      "squareFeet": 2500,
      "propertyType": "house",
      "coordinates": {
        "latitude": 40.7128,
        "longitude": -74.0060
      },
      "imageUrls": ["url1", "url2"],
      "description": "Beautiful 3-bed home...",
      "amenities": ["garage", "pool", "garden"],
      "listingDate": "2025-01-15",
      "agentId": "agent-uuid",
      "rating": 4.5
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

### 4. Get Property by ID
**Endpoint:** `GET /properties/:id`

**Response (200 OK):**
```json
{
  "id": "property-uuid",
  "address": "123 Main St, New York, NY 10001",
  "price": 350000,
  "bedrooms": 3,
  "bathrooms": 2,
  "squareFeet": 2500,
  "propertyType": "house",
  "coordinates": {
    "latitude": 40.7128,
    "longitude": -74.0060
  },
  "imageUrls": ["url1", "url2", "url3"],
  "description": "Beautiful 3-bed home with modern amenities...",
  "amenities": ["garage", "pool", "garden", "hardwood floors"],
  "listingDate": "2025-01-15",
  "agentId": "agent-uuid",
  "agentInfo": {
    "id": "agent-uuid",
    "name": "Jane Smith",
    "phone": "+1234567890",
    "email": "jane@example.com"
  },
  "rating": 4.5,
  "reviews": []
}
```

---

### 5. Search Properties by Location (Geospatial)
**Endpoint:** `GET /search/geospatial`

**Query Parameters:**
- `latitude` (number): Required
- `longitude` (number): Required
- `radius` (number): Search radius in kilometers (default: 5)
- `minPrice` (number): Optional
- `maxPrice` (number): Optional

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "property-uuid",
      "address": "456 Broadway, New York, NY 10002",
      "price": 425000,
      "bedrooms": 2,
      "bathrooms": 1.5,
      "distance_km": 0.5,
      "coordinates": {
        "latitude": 40.7200,
        "longitude": -74.0100
      }
    }
  ],
  "searchCenter": {
    "latitude": 40.7128,
    "longitude": -74.0060
  },
  "radius_km": 5,
  "resultsCount": 42
}
```

---

### 6. Advanced Search with Filters
**Endpoint:** `POST /search/advanced`

**Request Body:**
```json
{
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "radiusKm": 5
  },
  "priceRange": {
    "min": 100000,
    "max": 500000
  },
  "bedrooms": {
    "min": 2,
    "max": 5
  },
  "bathrooms": {
    "min": 1,
    "max": 3
  },
  "propertyTypes": ["house", "apartment"],
  "amenities": ["garage", "pool"],
  "squareFeetRange": {
    "min": 1000,
    "max": 5000
  },
  "sortBy": "price",
  "sortOrder": "asc"
}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "property-uuid",
      "address": "123 Main St, New York, NY 10001",
      "price": 350000,
      "distance_km": 1.2
    }
  ],
  "totalResults": 45,
  "appliedFilters": {
    "priceRange": [100000, 500000],
    "location": "radius 5km",
    "propertyTypes": 2
  }
}
```

---

## Favorites Endpoints

### 7. Add Property to Favorites
**Endpoint:** `POST /favorites`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Request Body:**
```json
{
  "propertyId": "property-uuid"
}
```

**Response (201 Created):**
```json
{
  "id": "favorite-uuid",
  "userId": "user-uuid",
  "propertyId": "property-uuid",
  "savedDate": "2025-01-20T10:30:00Z"
}
```

---

### 8. Get User's Favorite Properties
**Endpoint:** `GET /favorites`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "favorite-uuid",
      "property": {
        "id": "property-uuid",
        "address": "123 Main St, New York, NY 10001",
        "price": 350000
      },
      "savedDate": "2025-01-20T10:30:00Z"
    }
  ],
  "count": 15
}
```

---

### 9. Remove from Favorites
**Endpoint:** `DELETE /favorites/:propertyId`

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response (204 No Content)**

---

## Mapbox Integration Endpoints

### 10. Get Mapbox Access Token
**Endpoint:** `GET /mapbox/token`

**Response (200 OK):**
```json
{
  "token": "pk_eyJ1Ijoi...",
  "expiresIn": 3600
}
```

---

### 11. Geocode Address
**Endpoint:** `POST /mapbox/geocode`

**Request Body:**
```json
{
  "address": "123 Main Street, New York, NY 10001"
}
```

**Response (200 OK):**
```json
{
  "address": "123 Main Street, New York, NY 10001",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "accuracy": "rooftop"
}
```

---

## Error Responses

### 4xx Errors

**Bad Request (400):**
```json
{
  "error": "Invalid request parameters",
  "details": "Missing required field: address"
}
```

**Unauthorized (401):**
```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing JWT token"
}
```

**Not Found (404):**
```json
{
  "error": "Resource not found",
  "message": "Property with ID property-uuid not found"
}
```

### 5xx Errors

**Server Error (500):**
```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Rate Limiting

- **Limit:** 100 requests per minute per IP
- **Headers:**
  ```
  X-RateLimit-Limit: 100
  X-RateLimit-Remaining: 42
  X-RateLimit-Reset: 1705772100
  ```

---

## Pagination

All list endpoints support pagination:
- `page` (default: 1)
- `limit` (default: 20, max: 100)

Response includes:
```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```
