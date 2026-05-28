import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loadSearchesFromLocalStorage, deleteSearchFromLocalStorage } from "../utils/helpers";
import "../styles/SavedSearchesPage.css";

const SavedSearchesPage = () => {
  const [savedSearches, setSavedSearches] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const searches = loadSearchesFromLocalStorage();
    setSavedSearches(searches);
  }, []);

  const handleLoadSearch = (search) => {
    // Store the search to be loaded in session
    sessionStorage.setItem("loadSearch", JSON.stringify(search));
    navigate("/properties");
  };

  const handleDeleteSearch = (searchId) => {
    deleteSearchFromLocalStorage(searchId);
    setSavedSearches(savedSearches.filter((s) => s.id !== searchId));
  };

  return (
    <div className="saved-searches-page">
      <Link to="/properties" className="back-link">
        ← Back to Properties
      </Link>

      <h1>Saved Searches</h1>

      {savedSearches.length === 0 ? (
        <div data-testid="no-saved-searches" className="no-searches">
          <p>You haven't saved any searches yet.</p>
          <p>Go to the properties page and save your search to see it here.</p>
          <Link to="/properties" className="btn-link">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="searches-grid">
          {savedSearches.map((search) => (
            <div key={search.id} data-testid={`saved-search-${search.id}`} className="search-card">
              <div className="search-info">
                <h3>
                  {search.filters.location || "All Locations"} • Radius: {search.filters.radius} mi
                </h3>
                <p className="search-filters">
                  Price: ${(search.filters.priceMin / 1000).toFixed(0)}k - ${(search.filters.priceMax / 1000).toFixed(0)}k
                </p>
                {search.filters.bedrooms > 0 && <p className="search-filters">Bedrooms: {search.filters.bedrooms}+</p>}
                <p className="search-date">
                  Saved: {new Date(search.timestamp).toLocaleDateString()} at {new Date(search.timestamp).toLocaleTimeString()}
                </p>
              </div>
              <div className="search-actions">
                <button data-testid={`load-search-${search.id}`} onClick={() => handleLoadSearch(search)} className="btn btn-load">
                  Load Search
                </button>
                <button
                  data-testid={`delete-search-${search.id}`}
                  onClick={() => handleDeleteSearch(search.id)}
                  className="btn btn-delete"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedSearchesPage;
