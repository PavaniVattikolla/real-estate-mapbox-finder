import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PropertiesPage from "./pages/PropertiesPage";
import PropertyDetailPage from "./pages/PropertyDetailPage";
import SavedSearchesPage from "./pages/SavedSearchesPage";
import "./App.css";

function App() {
  useEffect(() => {
    // Initialize app with mock token
    if (!process.env.REACT_APP_MAPBOX_TOKEN) {
      console.warn("MAPBOX_ACCESS_TOKEN not found in environment variables");
    }
  }, []);

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<PropertiesPage />} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route path="/property/:id" element={<PropertyDetailPage />} />
          <Route path="/saved-searches" element={<SavedSearchesPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
