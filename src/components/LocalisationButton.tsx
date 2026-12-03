"use client";

import { useState } from "react";

const DESTINATION = "UCAO BENIN, Site Saint-Jean, Cotonou";

export default function LocalisationButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function openDirections() {
    if (!navigator.geolocation) {
      setError("La géolocalisation n’est pas disponible sur cet appareil.");
      return;
    }

    const directionsTab = window.open("about:blank", "_blank");
    if (!directionsTab) {
      setError("Autorisez les fenêtres pop-up pour ouvrir l’itinéraire.");
      return;
    }

    directionsTab.opener = null;
    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const destination = new URL("https://www.google.com/maps/dir/");
        destination.searchParams.set("api", "1");
        destination.searchParams.set("origin", `${coords.latitude},${coords.longitude}`);
        destination.searchParams.set("destination", DESTINATION);
        directionsTab.location.href = destination.toString();
        setLoading(false);
      },
      (geolocationError) => {
        directionsTab.close();
        setError(
          geolocationError.code === geolocationError.PERMISSION_DENIED
            ? "Autorisez l’accès à votre position pour afficher l’itinéraire."
            : "Votre position est indisponible. Réessayez dans un instant.",
        );
        setLoading(false);
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={openDirections}
        disabled={loading}
        className="btn absolute bottom-5 left-5 rounded-[12px] bg-white px-[18px] py-3 text-[14px] font-bold text-ink hover:text-red disabled:cursor-wait"
      >
        {loading ? "Localisation…" : "Localisation"} <span className="arr" aria-hidden>→</span>
      </button>
      {error && (
        <p role="status" className="absolute bottom-[72px] left-5 m-0 max-w-[calc(100%-2.5rem)] rounded-lg bg-white/95 px-3 py-2 text-[13px] text-ink">
          {error}
        </p>
      )}
    </>
  );
}
