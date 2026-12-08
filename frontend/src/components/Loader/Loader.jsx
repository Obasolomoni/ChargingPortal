
import { useState, useEffect } from "react";
import "./Loader.css";

export default function Loader() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div className="loader-container">
      <div className="loader-content">

        <div className="loader-logo">
          <div className="charging-icon">
            <span>⚡</span>
          </div>
        </div>

        <h1>LFC Charging Portal</h1>

        <p className="loader-subtitle">
          Powering your devices, one charge at a time.
        </p>

        <div className="loader-progress">
          <div className="loader-progress-bar"></div>
        </div>

        <p className="loader-status">
          Preparing your experience...
        </p>

      </div>
    </div>
  );
}
