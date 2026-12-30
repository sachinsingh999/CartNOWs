import React, { useEffect, useRef, useState } from "react";
import {
  User,
  ShieldAlert,
  MapPin,
  ShieldCheck,
  Crosshair,
  Lock,
  Star,
  LogOut,
} from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import { backendUrl } from "../config";
import { useAuth } from "../context/AuthContext";

const ProfileSettingsTab = ({
  driver,
  setShowResignModal,
  deliveryLat,
  setDeliveryLat,
  deliveryLng,
  setDeliveryLng,
  deliveryRadius,
  setDeliveryRadius,
  handleSaveMapArea,
  mapSaving,
  token,
}) => {
  const { logout } = useAuth();
  const circleRef = useRef(null);
  const markerRef = useRef(null);
  const mapRef = useRef(null);
  const [gpsStatus, setGpsStatus] = useState("idle");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [audioAlerts, setAudioAlerts] = useState(
    () => localStorage.getItem("driver_audio_alerts") !== "false"
  );
  const [autoAccept, setAutoAccept] = useState(
    () => localStorage.getItem("driver_auto_accept") === "true"
  );

  useEffect(() => {
    localStorage.setItem("driver_audio_alerts", audioAlerts);
  }, [audioAlerts]);

  useEffect(() => {
    localStorage.setItem("driver_auto_accept", autoAccept);
  }, [autoAccept]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast.error("Please fill in both current and new password");
      return;
    }
    setPasswordLoading(true);
    try {
      const response = await axios.post(
        `${backendUrl}/api/deliveryman/change-password`,
        { oldPassword, newPassword },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success("Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
      } else {
        toast.error(response.data.message || "Failed to update password");
      }
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || error.message || "Network error"
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      setGpsStatus("error");
      return;
    }
    setGpsStatus("fetching");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = parseFloat(position.coords.latitude.toFixed(6));
        const lng = parseFloat(position.coords.longitude.toFixed(6));
        setDeliveryLat(lat);
        setDeliveryLng(lng);
        setGpsStatus("success");
        toast.success("GPS synchronized!");

        if (mapRef.current) mapRef.current.setView([lat, lng], 13);
        if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
        if (circleRef.current) circleRef.current.setLatLng([lat, lng]);
      },
      (error) => {
        console.error("GPS error:", error);
        setGpsStatus("error");
        toast.error(`GPS Error: ${error.message || "Access denied"}`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    let mapInstance = null;
    let circleInstance = null;
    let markerInstance = null;

    if (!document.querySelector("link[href*='leaflet.css']")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const initMap = () => {
      const mapDiv = document.getElementById("delivery-leaflet-map");
      if (!mapDiv) return;

      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch (e) {
          console.log(e);
        }
      }

      const initialLat = deliveryLat || 22.3072;
      const initialLng = deliveryLng || 73.1812;

      if (!window.L) return;

      mapInstance = window.L.map("delivery-leaflet-map").setView(
        [initialLat, initialLng],
        12
      );

      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapInstance);

      markerInstance = window.L.marker([initialLat, initialLng], {
        draggable: true,
      }).addTo(mapInstance);

      circleInstance = window.L.circle([initialLat, initialLng], {
        radius: deliveryRadius * 1000,
        color: "#2563eb",
        fillColor: "#2563eb",
        fillOpacity: 0.12,
      }).addTo(mapInstance);

      mapRef.current = mapInstance;
      markerRef.current = markerInstance;
      circleRef.current = circleInstance;

      markerInstance.on("dragend", () => {
        const position = markerInstance.getLatLng();
        setDeliveryLat(parseFloat(position.lat.toFixed(6)));
        setDeliveryLng(parseFloat(position.lng.toFixed(6)));
        circleInstance.setLatLng(position);
      });

      mapInstance.on("click", (e) => {
        const position = e.latlng;
        setDeliveryLat(parseFloat(position.lat.toFixed(6)));
        setDeliveryLng(parseFloat(position.lng.toFixed(6)));
        markerInstance.setLatLng(position);
        circleInstance.setLatLng(position);
      });
    };

    if (!window.L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = initMap;
      document.body.appendChild(script);
    } else {
      setTimeout(initMap, 100);
    }

    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.remove();
          mapRef.current = null;
        } catch (e) {
          console.log(e);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setRadius(deliveryRadius * 1000);
    }
  }, [deliveryRadius]);

  const surfaceCls =
    "p-4 bg-white dark:bg-[#111726] rounded-[8px] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07]";

  return (
    <div className="px-3 py-3 lg:p-0 space-y-3 text-slate-800 dark:text-slate-200">
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-3 items-start">
        {/* Left: Driver Identity & Settings */}
        <div className="space-y-3">
          {/* Identity */}
          <div className={`${surfaceCls} space-y-4`}>
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-extrabold text-base shrink-0">
                {driver?.name ? (
                  driver.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                ) : (
                  <User size={20} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white truncate capitalize">
                    {driver?.name || "Courier Partner"}
                  </h2>
                  <ShieldCheck
                    size={15}
                    className="text-emerald-500 shrink-0"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className="inline-flex items-center gap-0.5 font-bold text-slate-700 dark:text-slate-200 font-mono">
                    <Star
                      size={11}
                      className="fill-amber-400 text-amber-400"
                    />
                    {driver?.rating ? Number(driver.rating).toFixed(1) : "5.0"}
                  </span>
                  <span>&bull;</span>
                  <span className="truncate">
                    {driver?.deliveryZone || "Registered Sector"}
                  </span>
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-400">Email</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {driver?.email || "—"}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-400">Phone</span>
                <span className="font-semibold font-mono text-slate-900 dark:text-white">
                  {driver?.phone || "—"}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-400">Vehicle</span>
                <span className="font-semibold text-blue-600 dark:text-cyan-400 capitalize">
                  {driver?.vehicleType || "Standard Courier"}
                </span>
              </div>
            </div>

            {/* Preferences */}
            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] divide-y divide-slate-100 dark:divide-white/[0.06]">
              <label className="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Sound Alerts
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Chime on new job assignment
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={audioAlerts}
                  onChange={(e) => {
                    setAudioAlerts(e.target.checked);
                    toast.info(
                      `Audio alerts ${e.target.checked ? "enabled" : "muted"}`
                    );
                  }}
                  className="h-4 w-4 accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Auto-Accept Tasks
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Accept direct assignments automatically
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={autoAccept}
                  onChange={(e) => {
                    setAutoAccept(e.target.checked);
                    toast.info(
                      `Auto-accept ${e.target.checked ? "enabled" : "disabled"}`
                    );
                  }}
                  className="h-4 w-4 accent-blue-600 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Password */}
          <div className={`${surfaceCls} space-y-3`}>
            <div className="flex items-center gap-1.5">
              <Lock size={14} className="text-blue-600 dark:text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Change Password
              </h3>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-2.5">
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Current password"
                className="w-full text-sm px-3 py-2.5 rounded-[4px] border border-slate-200 dark:border-white/15 bg-white dark:bg-[#050a14] text-slate-900 dark:text-white outline-none focus:border-blue-600 dark:focus:border-cyan-400"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                className="w-full text-sm px-3 py-2.5 rounded-[4px] border border-slate-200 dark:border-white/15 bg-white dark:bg-[#050a14] text-slate-900 dark:text-white outline-none focus:border-blue-600 dark:focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-[4px] text-xs font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Sector Map & Actions */}
        <div className="space-y-3">
          <div className={`${surfaceCls} space-y-3.5`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <MapPin
                    size={15}
                    className="text-blue-600 dark:text-cyan-400"
                  />
                  <span>Coverage Zone</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Drag pin or sync GPS to set radius
                </p>
              </div>

              <button
                onClick={handleLocateMe}
                disabled={gpsStatus === "fetching"}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer shrink-0"
              >
                <Crosshair
                  size={13}
                  className={gpsStatus === "fetching" ? "animate-spin" : ""}
                />
                <span>{gpsStatus === "fetching" ? "Syncing" : "Sync GPS"}</span>
              </button>
            </div>

            <div
              id="delivery-leaflet-map"
              className="h-[300px] lg:h-[360px] w-full rounded-[4px] border border-slate-200 dark:border-white/10 z-10 overflow-hidden"
            />

            <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-4 items-end">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Radius
                  </span>
                  <span className="font-mono font-bold text-blue-600 dark:text-cyan-400">
                    {deliveryRadius} km
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={deliveryRadius}
                  onChange={(e) => setDeliveryRadius(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <button
                onClick={handleSaveMapArea}
                disabled={mapSaving}
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 py-2.5 rounded-[4px] text-xs font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
              >
                {mapSaving ? "Saving..." : "Save Zone"}
              </button>
            </div>
          </div>

          {/* Sign Out & Contract Actions */}
          <div className={`${surfaceCls} border-b-0 lg:border-b flex flex-col sm:flex-row gap-2.5`}>
            <button
              type="button"
              onClick={logout}
              className="lg:hidden w-full py-2.5 rounded-[4px] border border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResignModal(true)}
              className="w-full sm:w-auto sm:ml-auto px-4 py-2.5 rounded-[4px] text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ShieldAlert size={14} />
              <span>Resign Contract</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsTab;
