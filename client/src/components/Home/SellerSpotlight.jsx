import React from "react";
import SellerSpotlightSection from "./SellerSpotlightSection";

// Re-export or render SellerSpotlightSection for complete backwards-compatibility
const SellerSpotlight = (props) => {
  return <SellerSpotlightSection {...props} />;
};

export default SellerSpotlight;
