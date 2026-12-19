"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from "react-leaflet";
import L from "leaflet";
import type { Camera } from "@/data/cameras";

const cameraIcon = L.divIcon({
  className: "camera-pin",
  html: '<div class="custom-marker"></div>',
  iconSize: [15, 15],
  iconAnchor: [7, 7],
});

const tiles = {
  dark: {
    // Public OSM tiles with a local CSS treatment. No CARTO API key required.
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    className: "livepoint-tiles",
  },
  streets: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    className: "",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    className: "",
  },
};

function FlyToSelected({ camera }: { camera: Camera | null }) {
  const map = useMap();
  useEffect(() => {
    if (!camera) return;
    map.flyTo([camera.lat, camera.lng], Math.max(map.getZoom(), 16), {
      animate: true,
      duration: 1.15,
      easeLinearity: 0.22,
    });
  }, [camera?.id, camera?.lat, camera?.lng, map]);
  return null;
}

export default function MapView({
  cameras,
  selectedId,
  theme,
  onSelect,
}: {
  cameras: Camera[];
  selectedId: string | null;
  theme: "dark" | "streets" | "satellite";
  onSelect: (id: string) => void;
}) {
  const layer = tiles[theme];
  const selected = cameras.find((camera) => camera.id === selectedId) ?? null;
  return (
    <MapContainer
      center={[45.0355, 38.9753]}
      zoom={12}
      minZoom={10}
      maxZoom={19}
      zoomControl={false}
      scrollWheelZoom
    >
      <TileLayer key={theme} attribution={layer.attribution} url={layer.url} className={layer.className} />
      <ZoomControl position="bottomright" />
      <FlyToSelected camera={selected} />
      {cameras.map((camera) => (
        <Marker
          key={camera.id}
          position={[camera.lat, camera.lng]}
          icon={cameraIcon}
          eventHandlers={{ click: () => onSelect(camera.id) }}
        >
          <Popup>
            <div style={{ minWidth: 150 }}>
              <strong>{camera.name}</strong>
              <p style={{ margin: "5px 0 0", color: "#a9b5ac", fontSize: 12 }}>{camera.address}</p>
              <button
                onClick={() => onSelect(camera.id)}
                style={{ marginTop: 9, background: "#b7f36b", color: "#101510", border: 0, borderRadius: 8, padding: "7px 10px", cursor: "pointer", fontWeight: 700 }}
              >
                Открыть камеру
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
