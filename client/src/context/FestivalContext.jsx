import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { backendUrl } from "../config";

const FestivalContext = createContext(null);

export const FestivalProvider = ({ children }) => {
  const [festival, setFestival] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPreview, setIsPreview] = useState(false);

  // Check URL query parameters for live preview support
  const urlParams = new URLSearchParams(window.location.search);
  const previewFestivalId = urlParams.get("previewFestivalId") || urlParams.get("festivalPreviewId");

  const fetchActiveFestival = useCallback(async () => {
    try {
      let endpoint = `${backendUrl}/api/festival/active`;
      if (previewFestivalId) {
        endpoint += `?previewId=${previewFestivalId}`;
      }

      const res = await axios.get(endpoint);
      if (res.data?.success && res.data.activeFestival) {
        setFestival(res.data.activeFestival);
        setIsPreview(Boolean(res.data.isPreview || previewFestivalId));
      } else {
        setFestival(null);
        setIsPreview(false);
      }
    } catch (err) {
      console.warn("Could not fetch active festival theme:", err.message);
      setFestival(null);
    } finally {
      setLoading(false);
    }
  }, [previewFestivalId]);

  useEffect(() => {
    fetchActiveFestival();

    // Re-check every 5 minutes in background
    const interval = setInterval(fetchActiveFestival, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchActiveFestival]);

  // Apply or clean up dynamic CSS variables
  useEffect(() => {
    const root = document.documentElement;

    if (festival && festival.themeColors) {
      const {
        primary = "#d97706",
        secondary = "#991b1b",
        accent = "#fbbf24",
        background = "",
        cardBackground = "",
        textColor = "",
        textSecondary = "",
        announcementBg = "#b45309",
        announcementText = "#ffffff",
        navAccent = "#f59e0b",
      } = festival.themeColors;

      root.style.setProperty("--festive-primary", primary);
      root.style.setProperty("--festive-secondary", secondary);
      root.style.setProperty("--festive-accent", accent);
      root.style.setProperty("--festive-announcement-bg", announcementBg);
      root.style.setProperty("--festive-announcement-text", announcementText);
      root.style.setProperty("--festive-nav-accent", navAccent);

      if (background) root.style.setProperty("--festive-bg", background);
      if (cardBackground) root.style.setProperty("--festive-card-bg", cardBackground);
      if (textColor) root.style.setProperty("--festive-text", textColor);
      if (textSecondary) root.style.setProperty("--festive-text-secondary", textSecondary);

      document.body.classList.add("has-festival-theme");
    } else {
      root.style.removeProperty("--festive-primary");
      root.style.removeProperty("--festive-secondary");
      root.style.removeProperty("--festive-accent");
      root.style.removeProperty("--festive-announcement-bg");
      root.style.removeProperty("--festive-announcement-text");
      root.style.removeProperty("--festive-nav-accent");
      root.style.removeProperty("--festive-bg");
      root.style.removeProperty("--festive-card-bg");
      root.style.removeProperty("--festive-text");
      root.style.removeProperty("--festive-text-secondary");

      document.body.classList.remove("has-festival-theme");
    }

    return () => {
      document.body.classList.remove("has-festival-theme");
    };
  }, [festival]);

  const isFestiveActive = Boolean(festival);

  return (
    <FestivalContext.Provider
      value={{
        festival,
        isFestiveActive,
        loading,
        isPreview,
        refreshFestival: fetchActiveFestival,
      }}
    >
      {children}
    </FestivalContext.Provider>
  );
};

export const useFestivalTheme = () => {
  const context = useContext(FestivalContext);
  if (!context) {
    return {
      festival: null,
      isFestiveActive: false,
      loading: false,
      isPreview: false,
      refreshFestival: () => {},
    };
  }
  return context;
};

export default FestivalContext;

