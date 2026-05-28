import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import "mapbox-gl/dist/mapbox-gl.css";
import { MOCK_PROPERTIES } from "../data/mockData";
import {
  calculateDistance,
  filterPropertiesByRadius,
  filterPropertiesByBoundary,
  formatPrice,
  saveSearchToLocalStorage,
  loadSearchesFromLocalStorage
} from "../utils/helpers";
import "../styles/PropertiesPage.css";

mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || "pk.test.mock-token-for-testing-purposes";

const PropertiesPage = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const draw = useRef(null);
  const [properties, setProperties] = useState(MOCK_PROPERTIES);
  const [filteredProperties, setFilteredProperties] = useState(MOCK_PROPERTIES);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [filters, setFilters] = useState({
    location: "",
    radius: 10,
    priceMin: 0,
    priceMax: 10000000,
    bedrooms: 0,
    boundary: null
  });
  const [mapCenter, setMapCenter] = useState({ lat: 37.7749, lon: -122.4194 });
  const [drawingMode, setDrawingMode] = useState(false);
  const [boundaryActive, setBoundaryActive] = useState(false);
  const navigate = useNavigate();
  const markers = useRef({});

  // Initialize map
  useEffect(() => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v11",
      center: [mapCenter.lon, mapCenter.lat],
      zoom: 12
    });

    // Add draw control
    draw.current = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true
      }
    });
    map.current.addControl(draw.current);

    map.current.on("load", () => {
      setMapLoaded(true);
      window.mapboxMapLoaded = true;
      addMarkers(filteredProperties);
    });

    map.current.on("draw.create", handleDrawEnd);
    map.current.on("draw.update", handleDrawEnd);
    map.current.on("draw.delete", handleDrawDelete);

    return () => {
      // Cleanup
    };
  }, []);

  const addMarkers = (propsToAdd) => {
    // Clear existing markers
    Object.values(markers.current).forEach((m) => m.remove());
    markers.current = {};

    // Add new markers
    propsToAdd.forEach((prop) => {
      const el = document.createElement("div");
      el.className = "marker";
      el.setAttribute("data-testid", `map-marker-${prop.id}`);
      el.innerHTML = `<div class="marker-content">$${(prop.price / 1000).toFixed(0)}k</div>`;

      el.addEventListener("click", () => {
        highlightProperty(prop.id);
      });

      const marker = new mapboxgl.Marker(el)
        .setLngLat([prop.longitude, prop.latitude])
        .addTo(map.current);

      markers.current[prop.id] = marker;
    });
  };

  const handleDrawEnd = () => {
    const data = draw.current.getAll();
    if (data.features.length > 0) {
      const polygon = data.features[0].geometry.coordinates[0].map((coord) => [coord[0], coord[1]]);
      setFilters((prev) => ({
        ...prev,
        boundary: polygon
      }));
      setBoundaryActive(true);
      filterProperties(polygon);
    }
  };

  const handleDrawDelete = () => {
    setBoundaryActive(false);
    setFilters((prev) => ({
      ...prev,
      boundary: null
    }));
  };

  const filterProperties = (polygon = null) => {
    let result = properties;

    // Apply price filter
    result = result.filter((p) => p.price >= filters.priceMin && p.price <= filters.priceMax);

    // Apply bedrooms filter
    if (filters.bedrooms > 0) {
      result = result.filter((p) => p.bedrooms >= filters.bedrooms);
    }

    // Apply boundary filter
    if (polygon || filters.boundary) {
      result = filterPropertiesByBoundary(result, polygon || filters.boundary);
    } else if (filters.location && filters.radius) {
      // Apply radius filter
      result = filterPropertiesByRadius(result, mapCenter.lat, mapCenter.lon, filters.radius);
    }

    setFilteredProperties(result);
    if (mapLoaded) {
      addMarkers(result);
    }
  };

  const highlightProperty = (propId) => {
    document.querySelectorAll('[data-testid^="property-card-"]').forEach((el) => {
      el.classList.remove("highlighted");
    });
    const element = document.querySelector(`[data-testid="property-card-${propId}"]`);
    if (element) {
      element.classList.add("highlighted");
      element.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleLocationChange = (e) => {
    const value = e.target.value;
    setFilters((prev) => ({
      ...prev,
      location: value
    }));

    if (value && mapLoaded && map.current) {
      // Mock geocoding - in real app, would use Mapbox Geocoding API
      const mockCoords = {
        "San Francisco": { lat: 37.7749, lon: -122.4194 },
        "Los Angeles": { lat: 34.0522, lon: -118.2437 },
        "New York": { lat: 40.7128, lon: -74.006 }
      };

      if (mockCoords[value]) {
        const coords = mockCoords[value];
        setMapCenter(coords);
        map.current.flyTo({
          center: [coords.lon, coords.lat],
          zoom: 12
        });
      }
    }
  };

  const handleApplyFilters = () => {
    filterProperties();
  };

  const handleSaveSearch = () => {
    saveSearchToLocalStorage({
      filters,
      mapCenter,
      timestamp: new Date().toISOString()
    });
    alert("Search saved successfully!");
  };

  const handleClearBoundary = () => {
    draw.current.deleteAll();
    setBoundaryActive(false);
    setFilters((prev) => ({
      ...prev,
      boundary: null
    }));
    filterProperties();
  };

  const handleDrawBoundary = () => {
    setDrawingMode(!drawingMode);
  };

  return (
    <div className="properties-page" data-testid="properties-container">
      <div className="header">
        <h1>Real Estate Finder</h1>
        <nav>
          <Link to="/saved-searches">Saved Searches</Link>
        </nav>
      </div>

      <div className="view-controls">
        <button
          data-testid="view-toggle"
          onClick={() => setViewMode(viewMode === "list" ? "map" : "list")}
        >
          Toggle View ({viewMode})
        </button>
      </div>

      <div className="filters-panel">
        <h3>Search Filters</h3>
        <div className="filter-group">
          <label htmlFor="location">Location:</label>
          <input
            id="location"
            type="text"
            data-testid="location-autocomplete"
            placeholder="Search location..."
            value={filters.location}
            onChange={handleLocationChange}
            list="location-suggestions"
          />
          <datalist id="location-suggestions">
            <option value="San Francisco" data-testid="autocomplete-suggestion-0" />
            <option value="Los Angeles" data-testid="autocomplete-suggestion-1" />
            <option value="New York" data-testid="autocomplete-suggestion-2" />
          </datalist>
        </div>

        <div className="filter-group">
          <label htmlFor="radius">Radius (miles): {filters.radius}</label>
          <input
            id="radius"
            type="range"
            data-testid="search-radius-slider"
            min="1"
            max="50"
            value={filters.radius}
            onChange={(e) => setFilters((prev) => ({ ...prev, radius: parseInt(e.target.value) }))}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="priceMin">Min Price:</label>
          <input
            id="priceMin"
            type="number"
            data-testid="price-min-input"
            value={filters.priceMin}
            onChange={(e) => setFilters((prev) => ({ ...prev, priceMin: parseInt(e.target.value) }))}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="priceMax">Max Price:</label>
          <input
            id="priceMax"
            type="number"
            data-testid="price-max-input"
            value={filters.priceMax}
            onChange={(e) => setFilters((prev) => ({ ...prev, priceMax: parseInt(e.target.value) }))}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="bedrooms">Min Bedrooms:</label>
          <select
            id="bedrooms"
            data-testid="bedrooms-select"
            value={filters.bedrooms}
            onChange={(e) => setFilters((prev) => ({ ...prev, bedrooms: parseInt(e.target.value) }))}
          >
            <option value="0">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </div>

        <div className="filter-group button-group">
          <button data-testid="draw-boundary-button" onClick={handleDrawBoundary}>
            {drawingMode ? "Exit Draw Mode" : "Draw Boundary"}
          </button>
          {boundaryActive && (
            <button data-testid="clear-boundary-button" onClick={handleClearBoundary}>
              Clear Boundary
            </button>
          )}
          <button data-testid="apply-filters-button" onClick={handleApplyFilters}>
            Apply Filters
          </button>
          <button onClick={handleSaveSearch}>Save Search</button>
        </div>

        <div className="results-info">
          <p data-testid="results-count">Results: {filteredProperties.length} properties</p>
        </div>
      </div>

      {boundaryActive && <div data-testid="boundary-active" style={{ display: "none" }} />}

      <div className="content-area">
        {(viewMode === "list" || viewMode === "both") && (
          <div className="property-list-container">
            <div data-testid="property-list" className="property-list">
              {filteredProperties.map((property) => (
                <Link to={`/property/${property.id}`} key={property.id} style={{ textDecoration: "none" }}>
                  <div
                    data-testid={`property-card-${property.id}`}
                    className="property-card"
                    data-latitude={property.latitude}
                    data-longitude={property.longitude}
                  >
                    <img src={property.images[0]} alt={property.title} className="property-image" />
                    <div className="property-info">
                      <h3 data-testid={`property-title-${property.id}`}>{property.title}</h3>
                      <p data-testid={`property-price-${property.id}`} className="price">
                        {formatPrice(property.price)}
                      </p>
                      <p data-testid={`property-address-${property.id}`} className="address">
                        {property.address}, {property.city}, {property.state}
                      </p>
                      <p className="specs">
                        {property.bedrooms} bed • {property.bathrooms} bath • {property.sqft} sqft
                      </p>
                      <button
                        data-testid={`save-property-${property.id}`}
                        className="save-btn"
                        onClick={(e) => {
                          e.preventDefault();
                          alert(`Property ${property.id} saved!`);
                        }}
                      >
                        ♥ Save
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {(viewMode === "map" || viewMode === "both") && (
          <div className="map-area">
            <div ref={mapContainer} data-testid="map-container" className="map-container" />
            {mapLoaded && <div data-testid="map-loaded" style={{ display: "none" }} />}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertiesPage;
