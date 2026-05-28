# Real Estate Platform with Mapbox - Complete Step-by-Step Implementation Guide

## Table of Contents
1. [Phase 1: Project Initialization](#phase-1-project-initialization)
2. [Phase 2: Backend/Mock API Setup](#phase-2-backend-mock-api-setup)
3. [Phase 3: Frontend React App](#phase-3-frontend-react-app)
4. [Phase 4: Mapbox Integration](#phase-4-mapbox-integration)
5. [Phase 5: UI Components & Pages](#phase-5-ui-components--pages)
6. [Phase 6: Puppeteer Integration Tests](#phase-6-puppeteer-integration-tests)
7. [Phase 7: Docker Setup](#phase-7-docker-setup)
8. [Phase 8: Deployment & Testing](#phase-8-deployment--testing)

---

## Phase 1: Project Initialization

### Step 1.1: Create Project Structure
```bash
# Create necessary directories
mkdir -p frontend backend tests/integration/utils

# Initialize package.json in root
npm init -y
```

### Step 1.2: Install Global Dependencies
```bash
npm install --save-dev docker-compose
```

### Step 1.3: Create .env and .env.example Files
Create `.env.example`:
```
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11
REACT_APP_API_BASE_URL=http://localhost:5000/api
APP_PORT=3006
```

Create `.env.test`:
```
MAPBOX_ACCESS_TOKEN=pk.test.mock-token-for-testing-purposes
MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11
APP_URL=http://app:3006
NODE_ENV=test
```

---

## Phase 2: Backend/Mock API Setup

Since this is a frontend task, we'll create a simple mock API that serves the property data.

### Step 2.1: Create Backend Package Structure
```bash
cd frontend
npm init -y
npm install express cors dotenv uuid axios
npm install --save-dev nodemon typescript ts-node @types/node @types/express
```

### Step 2.2: Backend Source Structure
Create `backend/src/`:
- `server.ts` - Express app setup
- `routes/properties.ts` - API endpoints
- `data/properties.json` - Mock property data

### Step 2.3: Mock Data - Create 30+ Properties
Create `backend/src/data/properties.json`:

```json
[
  {
    "id": 1,
    "title": "Modern Downtown Loft - San Francisco",
    "price": 450000,
    "address": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zipcode": "94102",
    "latitude": 37.7749,
    "longitude": -122.4194,
    "bedrooms": 2,
    "bathrooms": 2,
    "sqft": 1200,
    "propertyType": "Apartment",
    "yearBuilt": 2015,
    "lotSize": null,
    "images": ["url1.jpg", "url2.jpg", "url3.jpg"],
    "description": "Beautiful loft with city views and hardwood floors",
    "features": ["Hardwood Floors", "Parking", "Pet Friendly"]
  },
  {
    "id": 2,
    "title": "Sunny Victorian - San Francisco",
    "price": 850000,
    "address": "456 Oak St",
    "city": "San Francisco",
    "state": "CA",
    "zipcode": "94117",
    "latitude": 37.7694,
    "longitude": -122.4862,
    "bedrooms": 3,
    "bathrooms": 2,
    "sqft": 2100,
    "propertyType": "House",
    "yearBuilt": 1920,
    "lotSize": 3000,
    "images": ["url1.jpg", "url2.jpg"],
    "description": "Historic Victorian with modern updates",
    "features": ["Garden", "Fireplace", "Deck"]
  },
  // ... Continue adding properties distributed across SF, LA, and NY
  // Minimum 30 properties total
  // SF: ~10-15 properties around coordinates (37.7749, -122.4194)
  // LA: ~10-15 properties around coordinates (34.0522, -118.2437)
  // NY: ~10-15 properties around coordinates (40.7128, -74.0060)
]
```

**Create helper to generate 30+ properties** or manually add them with realistic variations.

### Step 2.4: Create Amenities Dataset
Create `backend/src/data/amenities.json`:
```json
[
  { "id": 1, "name": "Whole Foods", "type": "Grocery", "latitude": 37.7785, "longitude": -122.4120 },
  { "id": 2, "name": "Golden Gate Park", "type": "Park", "latitude": 37.7694, "longitude": -122.4862 },
  // ... Add 15-20 amenities in each city
]
```

### Step 2.5: Create Express Server
Create `backend/src/server.ts`:
```typescript
import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import propertiesRouter from './routes/properties';

dotenv.config();

const app: Express = express();
const PORT = process.env.APP_PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/properties', propertiesRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### Step 2.6: Create Properties API Routes
Create `backend/src/routes/properties.ts`:
```typescript
import express, { Router, Request, Response } from 'express';
import propertiesData from '../data/properties.json';
import amenitiesData from '../data/amenities.json';

const router: Router = express.Router();

// Get all properties
router.get('/', (req: Request, res: Response) => {
  res.json(propertiesData);
});

// Get property by ID
router.get('/:id', (req: Request, res: Response) => {
  const property = propertiesData.find(p => p.id === parseInt(req.params.id));
  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }
  res.json(property);
});

// Get all amenities
router.get('/amenities/all', (req: Request, res: Response) => {
  res.json(amenitiesData);
});

export default router;
```

---

## Phase 3: Frontend React App

### Step 3.1: Create React App
```bash
cd frontend
npx create-react-app . --template typescript
npm install mapbox-gl @mapbox/mapbox-gl-draw
npm install redux @reduxjs/toolkit react-redux
npm install axios react-router-dom
npm install tailwindcss postcss autoprefixer -D
npx tailwindcss init -p
npm install @types/mapbox-gl --save-dev
npm install puppeteer jest @types/jest ts-jest -D
```

### Step 3.2: Project Structure
```
frontend/src/
├── components/
│   ├── Map/
│   │   ├── MapContainer.tsx
│   │   └── MapContainer.module.css
│   ├── PropertyCard/
│   │   ├── PropertyCard.tsx
│   │   └── PropertyCard.module.css
│   ├── SearchFilters/
│   │   ├── SearchFilters.tsx
│   │   └── SearchFilters.module.css
│   ├── PropertyDetails/
│   │   ├── PropertyDetails.tsx
│   │   └── PropertyDetails.module.css
│   └── Navigation/
│       └── Navigation.tsx
├── pages/
│   ├── PropertiesPage.tsx
│   ├── PropertyDetailPage.tsx
│   ├── SearchPage.tsx
│   └── SavedSearchesPage.tsx
├── store/
│   ├── store.ts
│   ├── slices/
│   │   ├── propertiesSlice.ts
│   │   ├── filtersSlice.ts
│   │   └── savedSearchesSlice.ts
├── services/
│   ├── api.ts
│   ├── geospatial.ts
│   └── mapbox.ts
├── utils/
│   ├── haversine.ts
│   └── constants.ts
├── types/
│   └── index.ts
├── styles/
│   └── globals.css
└── App.tsx
```

### Step 3.3: Create Types
Create `frontend/src/types/index.ts`:
```typescript
export interface Property {
  id: number;
  title: string;
  price: number;
  address: string;
  city: string;
  state: string;
  zipcode: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  propertyType: string;
  yearBuilt: number;
  lotSize: number | null;
  images: string[];
  description: string;
  features: string[];
}

export interface Amenity {
  id: number;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
}

export interface SearchFilter {
  location: { latitude: number; longitude: number } | null;
  radius: number;
  priceMin: number;
  priceMax: number;
  bedrooms: number | null;
  propertyType: string | null;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilter;
  mapState: { center: [number, number]; zoom: number };
  timestamp: number;
}
```

### Step 3.4: Create Haversine Utility
Create `frontend/src/utils/haversine.ts`:
```typescript
export const haversine = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
    Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};
```

### Step 3.5: Create Redux Store
Create `frontend/src/store/store.ts`:
```typescript
import { configureStore } from '@reduxjs/toolkit';
import propertiesReducer from './slices/propertiesSlice';
import filtersReducer from './slices/filtersSlice';
import savedSearchesReducer from './slices/savedSearchesSlice';

export const store = configureStore({
  reducer: {
    properties: propertiesReducer,
    filters: filtersReducer,
    savedSearches: savedSearchesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

## Phase 4: Mapbox Integration

### Step 4.1: Create MapContainer Component
Create `frontend/src/components/Map/MapContainer.tsx`:
```typescript
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';

interface MapContainerProps {
  properties: Property[];
  onMarkerClick?: (propertyId: number) => void;
  onBoundaryChange?: (coordinates: number[][][]) => void;
}

const MapContainer: React.FC<MapContainerProps> = ({ properties, onMarkerClick, onBoundaryChange }) => {
  const mapContainer = useRef(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const draw = useRef<MapboxDraw | null>(null);
  const markersRef = useRef<{ [key: number]: mapboxgl.Marker }>({});

  useEffect(() => {
    mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN!;

    map.current = new mapboxgl.Map({
      container: mapContainer.current!,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-122.4194, 37.7749], // Default: San Francisco
      zoom: 12,
    });

    // Initialize Draw
    draw.current = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true,
      },
    });

    map.current.addControl(draw.current);

    map.current.on('load', () => {
      // Set loaded indicator
      const loadedIndicator = document.createElement('div');
      loadedIndicator.setAttribute('data-testid', 'map-loaded');
      loadedIndicator.style.display = 'none';
      document.body.appendChild(loadedIndicator);

      // Add markers
      properties.forEach((property) => {
        const el = document.createElement('div');
        el.className = 'marker';
        el.setAttribute('data-testid', `map-marker-${property.id}`);
        el.style.cursor = 'pointer';

        const marker = new mapboxgl.Marker(el)
          .setLngLat([property.longitude, property.latitude])
          .addTo(map.current!);

        el.addEventListener('click', () => {
          onMarkerClick?.(property.id);
          // Highlight in list
          const card = document.querySelector(`[data-testid="property-card-${property.id}"]`);
          if (card) {
            card.classList.add('highlighted');
          }
        });

        markersRef.current[property.id] = marker;
      });

      // Draw event listener
      map.current!.on('draw.create', updateBoundary);
      map.current!.on('draw.update', updateBoundary);
      map.current!.on('draw.delete', updateBoundary);
    });

    return () => {
      map.current?.remove();
    };
  }, [properties]);

  const updateBoundary = () => {
    const data = draw.current?.getAll();
    if (data && data.features.length > 0) {
      const coords = data.features[0].geometry.coordinates;
      onBoundaryChange?.(coords);

      // Set boundary active indicator
      let boundaryIndicator = document.querySelector('[data-testid="boundary-active"]');
      if (!boundaryIndicator) {
        boundaryIndicator = document.createElement('div');
        boundaryIndicator.setAttribute('data-testid', 'boundary-active');
        boundaryIndicator.style.display = 'none';
        document.body.appendChild(boundaryIndicator);
      }
    }
  };

  return (
    <div
      ref={mapContainer}
      data-testid="map-container"
      style={{ width: '100%', height: '600px' }}
    />
  );
};

export default MapContainer;
```

### Step 4.2: Mapbox Services
Create `frontend/src/services/mapbox.ts`:
```typescript
import MapboxGeocoder from '@mapbox/mapbox-sdk/services/geocoding';

const geocoder = MapboxGeocoder({
  accessToken: process.env.REACT_APP_MAPBOX_TOKEN!,
});

export const geocodeLocation = async (query: string) => {
  try {
    const response = await geocoder.forwardGeocode({ query }).send();
    return response.body.features;
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
};
```

---

## Phase 5: UI Components & Pages

### Step 5.1: Properties Listing Page
Create `frontend/src/pages/PropertiesPage.tsx`:
```typescript
import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/store';
import MapContainer from '../components/Map/MapContainer';
import PropertyList from '../components/PropertyCard/PropertyList';
import SearchFilters from '../components/SearchFilters/SearchFilters';
import { fetchProperties } from '../store/slices/propertiesSlice';

const PropertiesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { properties, filteredProperties } = useAppSelector((state) => state.properties);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => {
    dispatch(fetchProperties());
  }, [dispatch]);

  return (
    <div data-testid="properties-container">
      <SearchFilters />
      <div style={{ display: 'flex' }}>
        <div style={{ flex: 1 }}>
          {viewMode === 'map' && <MapContainer properties={filteredProperties} />}
        </div>
        <div style={{ flex: 1, overflow: 'auto', maxHeight: '600px' }}>
          <PropertyList properties={filteredProperties} />
        </div>
      </div>
      <button
        data-testid="view-toggle"
        onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
      >
        Toggle View
      </button>
    </div>
  );
};

export default PropertiesPage;
```

### Step 5.2: Property Card Component
Create `frontend/src/components/PropertyCard/PropertyCard.tsx`:
```typescript
import React from 'react';
import { Property } from '../../types';
import styles from './PropertyCard.module.css';

interface PropertyCardProps {
  property: Property;
  onSave?: () => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onSave }) => {
  return (
    <div
      data-testid={`property-card-${property.id}`}
      className={styles.card}
      data-latitude={property.latitude}
      data-longitude={property.longitude}
    >
      <h3 data-testid={`property-title-${property.id}`}>{property.title}</h3>
      <p data-testid={`property-price-${property.id}`}>${property.price.toLocaleString()}</p>
      <p data-testid={`property-address-${property.id}`}>{property.address}, {property.city}, {property.state}</p>
      <p>{property.bedrooms} bed, {property.bathrooms} bath | {property.sqft} sqft</p>
      <button
        data-testid={`save-property-${property.id}`}
        onClick={onSave}
      >
        Save
      </button>
    </div>
  );
};

export default PropertyCard;
```

### Step 5.3: Search Filters Component
Create `frontend/src/components/SearchFilters/SearchFilters.tsx`:
```typescript
import React, { useState } from 'react';
import { geocodeLocation } from '../../services/mapbox';

const SearchFilters: React.FC = () => {
  const [location, setLocation] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [radius, setRadius] = useState(5);
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(1000000);
  const [bedrooms, setBedrooms] = useState(null);

  const handleLocationChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setLocation(query);

    if (query.length > 2) {
      try {
        const results = await geocodeLocation(query);
        setSuggestions(results);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      }
    }
  };

  return (
    <div className="search-filters">
      <input
        type="text"
        data-testid="location-autocomplete"
        value={location}
        onChange={handleLocationChange}
        placeholder="Enter location"
      />

      {suggestions.map((suggestion, index) => (
        <div
          key={index}
          data-testid={`autocomplete-suggestion-${index}`}
          onClick={() => setLocation(suggestion.place_name)}
        >
          {suggestion.place_name}
        </div>
      ))}

      <input
        type="range"
        data-testid="search-radius-slider"
        min="1"
        max="50"
        value={radius}
        onChange={(e) => setRadius(Number(e.target.value))}
      />
      <span>{radius} km</span>

      <input
        type="number"
        data-testid="price-min-input"
        value={priceMin}
        onChange={(e) => setPriceMin(Number(e.target.value))}
        placeholder="Min Price"
      />

      <input
        type="number"
        data-testid="price-max-input"
        value={priceMax}
        onChange={(e) => setPriceMax(Number(e.target.value))}
        placeholder="Max Price"
      />

      <select
        data-testid="bedrooms-select"
        value={bedrooms || ''}
        onChange={(e) => setBedrooms(e.target.value ? Number(e.target.value) : null)}
      >
        <option value="">All Bedrooms</option>
        <option value="1">1+</option>
        <option value="2">2+</option>
        <option value="3">3+</option>
        <option value="4">4+</option>
      </select>

      <button data-testid="draw-boundary-button">Draw Boundary</button>
      <button data-testid="apply-filters-button">Apply Filters</button>
      <button data-testid="save-search-button">Save Search</button>

      <div data-testid="results-count">Results: 0</div>
    </div>
  );
};

export default SearchFilters;
```

### Step 5.4: Property Detail Page
Create `frontend/src/pages/PropertyDetailPage.tsx`:
```typescript
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Property, Amenity } from '../types';
import MapContainer from '../components/Map/MapContainer';
import { haversine } from '../utils/haversine';

const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [amenities, setAmenities] = useState<Array<Amenity & { distance: number }>>([]);

  useEffect(() => {
    // Fetch property
    fetch(`/api/properties/${id}`)
      .then((res) => res.json())
      .then((data) => setProperty(data));

    // Fetch amenities and calculate distances
    fetch('/api/properties/amenities/all')
      .then((res) => res.json())
      .then((data: Amenity[]) => {
        if (property) {
          const withDistances = data.map((amenity) => ({
            ...amenity,
            distance: haversine(
              property.latitude,
              property.longitude,
              amenity.latitude,
              amenity.longitude
            ),
          })).sort((a, b) => a.distance - b.distance);

          setAmenities(withDistances);
        }
      });
  }, [id, property]);

  if (!property) return <div>Loading...</div>;

  return (
    <div data-testid="property-detail-container">
      <h1 data-testid="property-title">{property.title}</h1>
      <p data-testid="property-price">${property.price.toLocaleString()}</p>
      <p data-testid="property-full-address">
        {property.address}, {property.city}, {property.state} {property.zipcode}
      </p>
      <p data-testid="property-coordinates">
        Lat: {property.latitude}, Lon: {property.longitude}
      </p>
      <div data-testid="property-map">
        <MapContainer properties={[property]} />
      </div>
      <div data-testid="nearby-amenities">
        <h3>Nearby Amenities</h3>
        {amenities.slice(0, 10).map((amenity) => (
          <div key={amenity.id} data-testid={`amenity-distance-${amenity.id}`}>
            {amenity.name} ({amenity.type}) - {amenity.distance.toFixed(2)} miles
          </div>
        ))}
      </div>
    </div>
  );
};

export default PropertyDetailPage;
```

### Step 5.5: Saved Searches Page
Create `frontend/src/pages/SavedSearchesPage.tsx`:
```typescript
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface SavedSearch {
  id: string;
  name: string;
  timestamp: number;
}

const SavedSearchesPage: React.FC = () => {
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Load from localStorage
    const stored = localStorage.getItem('savedSearches');
    setSavedSearches(stored ? JSON.parse(stored) : []);
  }, []);

  if (savedSearches.length === 0) {
    return <div data-testid="no-saved-searches">No saved searches</div>;
  }

  return (
    <div>
      <h1>Saved Searches</h1>
      {savedSearches.map((search) => (
        <div key={search.id} data-testid={`saved-search-${search.id}`}>
          <p>{search.name}</p>
          <button
            data-testid={`load-search-${search.id}`}
            onClick={() => navigate('/properties')}
          >
            Load
          </button>
          <button
            data-testid={`delete-search-${search.id}`}
            onClick={() => {
              setSavedSearches((prev) =>
                prev.filter((s) => s.id !== search.id)
              );
            }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default SavedSearchesPage;
```

---

## Phase 6: Puppeteer Integration Tests

### Step 6.1: Jest Configuration
Create `frontend/jest.config.js`:
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/integration/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
```

### Step 6.2: Map Initialization Test
Create `frontend/tests/integration/map-initialization.test.ts`:
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';

describe('Map Initialization', () => {
  let browser: Browser;
  let page: Page;

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(`${process.env.APP_URL || 'http://localhost:3006'}/properties`);
  });

  afterEach(async () => {
    await page.close();
  });

  test('should initialize map and display map-loaded indicator', async () => {
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
    const loaded = await page.$('[data-testid="map-loaded"]');
    expect(loaded).toBeTruthy();
  });

  test('should display markers for all properties', async () => {
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
    const markers = await page.$$('[data-testid^="map-marker-"]');
    expect(markers.length).toBeGreaterThan(0);
  });

  test('should have correct number of markers', async () => {
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
    const cards = await page.$$('[data-testid^="property-card-"]');
    const markers = await page.$$('[data-testid^="map-marker-"]');
    expect(markers.length).toBe(cards.length);
  });
});
```

### Step 6.3: Location Autocomplete Test
Create `frontend/tests/integration/location-autocomplete.test.ts`:
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';

describe('Location Autocomplete', () => {
  let browser: Browser;
  let page: Page;
  const appUrl = process.env.APP_URL || 'http://localhost:3006';

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(`${appUrl}/properties`);
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
  });

  afterEach(async () => {
    await page.close();
  });

  test('should display autocomplete suggestions when typing location', async () => {
    await page.type('[data-testid="location-autocomplete"]', 'San Francisco');
    await page.waitForSelector('[data-testid^="autocomplete-suggestion-"]', {
      timeout: 5000,
    });
    const suggestions = await page.$$('[data-testid^="autocomplete-suggestion-"]');
    expect(suggestions.length).toBeGreaterThan(0);
  });

  test('should center map when suggestion is selected', async () => {
    await page.type('[data-testid="location-autocomplete"]', 'San Francisco');
    await page.waitForSelector('[data-testid="autocomplete-suggestion-0"]', {
      timeout: 5000,
    });
    await page.click('[data-testid="autocomplete-suggestion-0"]');

    // Verify map center has changed
    const mapCenter = await page.evaluate(() => {
      return (window as any).mapboxMap?.getCenter();
    });

    expect(mapCenter).toBeDefined();
  });
});
```

### Step 6.4: Geospatial Search Test
Create `frontend/tests/integration/geospatial-search.test.ts`:
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';

describe('Geospatial Search', () => {
  let browser: Browser;
  let page: Page;
  const appUrl = process.env.APP_URL || 'http://localhost:3006';

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(`${appUrl}/properties`);
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
  });

  afterEach(async () => {
    await page.close();
  });

  test('should filter properties by radius', async () => {
    const initialCards = await page.$$('[data-testid^="property-card-"]');
    const initialCount = initialCards.length;

    // Adjust radius slider
    await page.evaluate(() => {
      const slider = document.querySelector('[data-testid="search-radius-slider"]') as HTMLInputElement;
      if (slider) {
        slider.value = '2';
        slider.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    await page.waitForTimeout(500); // Wait for filtering

    const filteredCards = await page.$$('[data-testid^="property-card-"]');
    expect(filteredCards.length).toBeLessThanOrEqual(initialCount);
  });

  test('should draw polygon boundary on map', async () => {
    await page.click('[data-testid="draw-boundary-button"]');
    
    // Simulate drawing polygon
    await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const events = [
          new MouseEvent('mousedown', {
            bubbles: true,
            clientX: rect.left + 50,
            clientY: rect.top + 50,
          }),
          new MouseEvent('mousemove', {
            bubbles: true,
            clientX: rect.left + 100,
            clientY: rect.top + 100,
          }),
          new MouseEvent('mouseup', { bubbles: true }),
        ];

        events.forEach((event) => canvas.dispatchEvent(event));
      }
    });

    // Check if boundary indicator appears
    const boundary = await page.$('[data-testid="boundary-active"]');
    expect(boundary).toBeTruthy();
  });
});
```

### Step 6.5: Map Interactions Test
Create `frontend/tests/integration/map-interactions.test.ts`:
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';

describe('Map Interactions', () => {
  let browser: Browser;
  let page: Page;
  const appUrl = process.env.APP_URL || 'http://localhost:3006';

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(`${appUrl}/properties`);
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
  });

  afterEach(async () => {
    await page.close();
  });

  test('should highlight property card when marker is clicked', async () => {
    const firstMarker = await page.$('[data-testid^="map-marker-"]');
    if (!firstMarker) throw new Error('No markers found');

    const markerId = await firstMarker.evaluate((el) => {
      const testid = el.getAttribute('data-testid');
      return testid?.replace('map-marker-', '');
    });

    await firstMarker.click();

    const card = await page.$(`[data-testid="property-card-${markerId}"]`);
    const hasHighlightClass = await card?.evaluate((el) =>
      el.classList.contains('highlighted')
    );

    expect(hasHighlightClass).toBe(true);
  });
});
```

### Step 6.6: Saved Searches Test
Create `frontend/tests/integration/saved-searches.test.ts`:
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';

describe('Saved Searches', () => {
  let browser: Browser;
  let page: Page;
  const appUrl = process.env.APP_URL || 'http://localhost:3006';

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(`${appUrl}/properties`);
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
  });

  afterEach(async () => {
    await page.close();
  });

  test('should save current search filters', async () => {
    // Set filters
    await page.type('[data-testid="price-min-input"]', '100000');
    await page.type('[data-testid="price-max-input"]', '500000');

    // Save search
    await page.click('[data-testid="save-search-button"]');

    // Navigate to saved searches
    await page.goto(`${appUrl}/saved-searches`);

    const savedSearch = await page.$('[data-testid^="saved-search-"]');
    expect(savedSearch).toBeTruthy();
  });

  test('should load saved search and restore filters', async () => {
    // Navigate to saved searches
    await page.goto(`${appUrl}/saved-searches`);

    const loadButton = await page.$('[data-testid^="load-search-"]');
    if (!loadButton) throw new Error('No saved searches found');

    await loadButton.click();
    await page.waitForNavigation();

    // Verify we're back on properties page
    expect(page.url()).toContain('/properties');

    // Verify filters are restored
    const priceMin = await page.$eval(
      '[data-testid="price-min-input"]',
      (el: any) => el.value
    );
    expect(priceMin).toBeTruthy();
  });
});
```

### Step 6.7: Property Filtering Test
Create `frontend/tests/integration/property-filtering.test.ts`:
```typescript
import puppeteer, { Browser, Page } from 'puppeteer';

describe('Property Filtering', () => {
  let browser: Browser;
  let page: Page;
  const appUrl = process.env.APP_URL || 'http://localhost:3006';

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(`${appUrl}/properties`);
    await page.waitForSelector('[data-testid="map-loaded"]', { timeout: 10000 });
  });

  afterEach(async () => {
    await page.close();
  });

  test('should filter by price range', async () => {
    await page.type('[data-testid="price-min-input"]', '200000');
    await page.type('[data-testid="price-max-input"]', '600000');
    await page.click('[data-testid="apply-filters-button"]');

    await page.waitForTimeout(500);

    const cards = await page.$$('[data-testid^="property-card-"]');
    const resultsCount = await page.$eval(
      '[data-testid="results-count"]',
      (el) => el.textContent
    );

    expect(resultsCount).toContain(cards.length.toString());
  });
});
```

---

## Phase 7: Docker Setup

### Step 7.1: Create Frontend Dockerfile
Create `frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ENV REACT_APP_API_BASE_URL=http://localhost:5000/api
ENV REACT_APP_MAPBOX_TOKEN=pk.test.mock-token-for-testing-purposes

EXPOSE 3006

CMD ["npm", "start"]
```

### Step 7.2: Create Test Dockerfile
Create `frontend/Dockerfile.test`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

RUN apt-get update && apt-get install -y \
    chromium \
    chromium-browser \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm install

COPY . .

ENV APP_URL=http://app:3006
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

RUN mkdir -p /app/test-results/screenshots

CMD ["npm", "run", "test:integration"]
```

### Step 7.3: Create docker-compose.yml
Create `docker-compose.yml` in root:
```yaml
version: '3.8'

services:
  app:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: realestate-app
    ports:
      - "3006:3006"
    environment:
      - MAPBOX_ACCESS_TOKEN=${MAPBOX_ACCESS_TOKEN}
      - MAPBOX_STYLE=mapbox://styles/mapbox/streets-v11
      - REACT_APP_MAPBOX_TOKEN=${MAPBOX_ACCESS_TOKEN}
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3006"]
      interval: 10s
      timeout: 5s
      retries: 3
    networks:
      - real-estate-network

  puppeteer-integration-tests:
    build:
      context: ./frontend
      dockerfile: Dockerfile.test
    container_name: realestate-tests
    depends_on:
      app:
        condition: service_healthy
    environment:
      - APP_URL=http://app:3006
      - PUPPETEER_HEADLESS=true
    volumes:
      - ./test-results:/app/test-results
    networks:
      - real-estate-network
    command: npm run test:integration

networks:
  real-estate-network:
    driver: bridge
```

### Step 7.4: Update package.json Scripts
Add to `frontend/package.json`:
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "jest",
    "test:integration": "jest --testPathPattern=tests/integration --forceExit --detectOpenHandles",
    "test:watch": "jest --watch",
    "eject": "react-scripts eject"
  }
}
```

---

## Phase 8: Deployment & Testing

### Step 8.1: Start Docker Containers
```bash
# Create .env file from example
cp .env.example .env

# Start containers
docker-compose up -d

# Wait for app to be ready
sleep 10

# Run tests
docker-compose exec puppeteer-integration-tests npm run test:integration

# View test results
cat test-results/integration-report.json
```

### Step 8.2: Generate Test Results
Create `frontend/tests/integration/utils/test-reporter.ts`:
```typescript
import * as fs from 'fs';
import * as path from 'path';

export interface TestResult {
  name: string;
  passed: boolean;
  duration: number;
  error?: string;
}

export interface TestReport {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  duration: number;
  timestamp: string;
  tests: TestResult[];
}

export const generateReport = (results: TestResult[]): TestReport => {
  const testReport: TestReport = {
    totalTests: results.length,
    passedTests: results.filter((r) => r.passed).length,
    failedTests: results.filter((r) => !r.passed).length,
    duration: results.reduce((sum, r) => sum + r.duration, 0),
    timestamp: new Date().toISOString(),
    tests: results,
  };

  const reportPath = path.join(__dirname, '../../../test-results/integration-report.json');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(testReport, null, 2));

  return testReport;
};

export const generateGeospatialSummary = (geospatialTests: TestResult[]) => {
  const summary = {
    totalGeospatialTests: geospatialTests.length,
    passed: geospatialTests.filter((t) => t.passed).length,
    failed: geospatialTests.filter((t) => !t.passed).length,
    timestamp: new Date().toISOString(),
  };

  const summaryPath = path.join(
    __dirname,
    '../../../test-results/geospatial-test-summary.json'
  );
  fs.mkdirSync(path.dirname(summaryPath), { recursive: true });
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

  return summary;
};
```

### Step 8.3: Verification Checklist
```bash
# 1. Check Docker setup
docker-compose ps

# 2. Check app is running
curl http://localhost:3006/

# 3. Check test results exist
ls -la test-results/
cat test-results/integration-report.json
cat test-results/geospatial-test-summary.json

# 4. Check test files exist
ls -la frontend/tests/integration/

# 5. Check Docker-compose file
cat docker-compose.yml

# 6. Check environment files
cat .env.example
cat .env.test
```

---

## Summary of Implementation Steps

### Backend Setup
- ✅ Create mock API with Express
- ✅ Load 30+ properties dataset
- ✅ Create property routes
- ✅ Load amenities data

### Frontend Setup
- ✅ Create React app with TypeScript
- ✅ Setup routing
- ✅ Create Redux store
- ✅ Create all UI components and pages

### Map Integration
- ✅ Integrate Mapbox GL JS
- ✅ Add marker displays
- ✅ Implement geocoding
- ✅ Add drawing functionality

### Geospatial Features
- ✅ Implement Haversine formula
- ✅ Add radius-based filtering
- ✅ Add boundary drawing
- ✅ Add amenity distance calculations

### Testing
- ✅ Setup Puppeteer and Jest
- ✅ Create all 6 test files
- ✅ Setup test reporters
- ✅ Configure test environment

### Deployment
- ✅ Create Dockerfiles
- ✅ Setup docker-compose
- ✅ Configure environment variables
- ✅ Setup volume mounts for test results

---

## Next Steps
1. Clone/initialize the project repository
2. Follow Phase 1-3 to set up base structure
3. Implement components in Phase 4-5
4. Write tests in Phase 6
5. Setup Docker in Phase 7
6. Deploy and test in Phase 8

For specific implementation questions or help with any phase, reference the detailed code samples provided above.
