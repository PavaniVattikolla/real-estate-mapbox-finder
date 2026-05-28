// Utility functions

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 3959; // Earth's radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

export const filterPropertiesByRadius = (properties, centerLat, centerLon, radiusMiles) => {
  return properties.filter((prop) => {
    const distance = calculateDistance(centerLat, centerLon, prop.latitude, prop.longitude);
    return distance <= radiusMiles;
  });
};

export const pointInPolygon = (point, polygon) => {
  const x = point[0];
  const y = point[1];
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0],
      yi = polygon[i][1];
    const xj = polygon[j][0],
      yj = polygon[j][1];

    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

export const filterPropertiesByBoundary = (properties, polygon) => {
  return properties.filter((prop) => pointInPolygon([prop.longitude, prop.latitude], polygon));
};

export const formatPrice = (price) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

export const saveSearchToLocalStorage = (search) => {
  const searches = JSON.parse(localStorage.getItem("savedSearches") || "[]");
  const newSearch = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...search
  };
  searches.push(newSearch);
  localStorage.setItem("savedSearches", JSON.stringify(searches));
  return newSearch;
};

export const loadSearchesFromLocalStorage = () => {
  return JSON.parse(localStorage.getItem("savedSearches") || "[]");
};

export const deleteSearchFromLocalStorage = (searchId) => {
  const searches = JSON.parse(localStorage.getItem("savedSearches") || "[]");
  const filteredSearches = searches.filter((s) => s.id !== searchId);
  localStorage.setItem("savedSearches", JSON.stringify(filteredSearches));
};
