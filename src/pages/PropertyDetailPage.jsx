import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MOCK_PROPERTIES, MOCK_AMENITIES } from "../data/mockData";
import { calculateDistance, formatPrice } from "../utils/helpers";
import "../styles/PropertyDetailPage.css";

mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || "pk.test.mock-token-for-testing-purposes";

const PropertyDetailPage = () => {
  const { id } = useParams();
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [property, setProperty] = useState(null);
  const [nearbyAmenities, setNearbyAmenities] = useState([]);

  useEffect(() => {
    const prop = MOCK_PROPERTIES.find((p) => p.id === parseInt(id));
    setProperty(prop);

    if (prop) {
      // Calculate nearby amenities
      const amenitiesWithDistance = MOCK_AMENITIES.map((amenity) => ({
        ...amenity,
        distance: calculateDistance(prop.latitude, prop.longitude, amenity.latitude, amenity.longitude)
      })).sort((a, b) => a.distance - b.distance);

      setNearbyAmenities(amenitiesWithDistance);
    }
  }, [id]);

  useEffect(() => {
    if (property && mapContainer.current && !map.current) {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v11",
        center: [property.longitude, property.latitude],
        zoom: 14
      });

      // Add property marker
      new mapboxgl.Marker()
        .setLngLat([property.longitude, property.latitude])
        .addTo(map.current);

      map.current.on("load", () => {
        // Map is loaded
      });
    }

    return () => {
      if (map.current) {
        // Keep map instance for now
      }
    };
  }, [property]);

  if (!property) {
    return (
      <div className="property-detail-page">
        <Link to="/properties">← Back to Properties</Link>
        <p>Property not found</p>
      </div>
    );
  }

  return (
    <div className="property-detail-page" data-testid="property-detail-container">
      <Link to="/properties" className="back-link">
        ← Back to Properties
      </Link>

      <div className="detail-header">
        <h1 data-testid="property-title">{property.title}</h1>
        <h2 data-testid="property-price" className="price">
          {formatPrice(property.price)}
        </h2>
      </div>

      <div className="detail-content">
        <div className="left-column">
          <div className="image-gallery">
            {property.images.map((img, idx) => (
              <img key={idx} src={img} alt={`${property.title} - ${idx}`} className="property-image" />
            ))}
          </div>

          <div className="property-description">
            <h3>Description</h3>
            <p>{property.description}</p>
          </div>

          <div className="property-features">
            <h3>Features</h3>
            <ul>
              {property.features.map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
          </div>

          <div className="property-specs">
            <h3>Property Details</h3>
            <table>
              <tbody>
                <tr>
                  <td>Bedrooms:</td>
                  <td>{property.bedrooms}</td>
                </tr>
                <tr>
                  <td>Bathrooms:</td>
                  <td>{property.bathrooms}</td>
                </tr>
                <tr>
                  <td>Square Feet:</td>
                  <td>{property.sqft.toLocaleString()}</td>
                </tr>
                <tr>
                  <td>Property Type:</td>
                  <td>{property.propertyType}</td>
                </tr>
                <tr>
                  <td>Year Built:</td>
                  <td>{property.yearBuilt}</td>
                </tr>
                {property.lotSize && (
                  <tr>
                    <td>Lot Size:</td>
                    <td>{property.lotSize.toLocaleString()} sqft</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="right-column">
          <div className="map-section">
            <h3 data-testid="property-map">Location Map</h3>
            <div ref={mapContainer} className="property-map" />
            <div data-testid="property-coordinates" className="coordinates">
              <p>
                <strong>Coordinates:</strong> {property.latitude}, {property.longitude}
              </p>
              <p data-testid="property-full-address">
                <strong>Full Address:</strong> {property.address}, {property.city}, {property.state} {property.zipcode}
              </p>
            </div>
          </div>

          <div className="nearby-amenities-section">
            <h3 data-testid="nearby-amenities">Nearby Amenities</h3>
            <div className="amenities-list">
              {nearbyAmenities.length > 0 ? (
                nearbyAmenities.map((amenity) => (
                  <div key={amenity.id} className="amenity-item" data-testid={`amenity-distance-${amenity.id}`}>
                    <p className="amenity-name">{amenity.name}</p>
                    <p className="amenity-type">{amenity.type}</p>
                    <p className="amenity-distance">{amenity.distance.toFixed(2)} miles away</p>
                  </div>
                ))
              ) : (
                <p>No amenities found nearby</p>
              )}
            </div>
          </div>

          <div className="action-buttons">
            <button className="btn btn-primary">Contact Agent</button>
            <button className="btn btn-secondary">Schedule Tour</button>
            <button className="btn btn-secondary">♥ Save Property</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetailPage;
