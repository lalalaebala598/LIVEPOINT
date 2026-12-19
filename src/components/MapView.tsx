"use client";

import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from "react-leaflet";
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
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    className: "",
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
  return (
    <MapContainer
      center={[45.0355, 38.9753]}
      zoom={12}
      minZoom={10}
      maxZoom={19}
      zoomControl={false}
      scrollWheelZoom
    >
      <TileLayer attribution={layer.attribution} url={layer.url} className={layer.className} />
      <ZoomControl position="bottomright" />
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
                Открыть карточку
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
