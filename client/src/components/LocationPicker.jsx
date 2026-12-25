import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
const icon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
function Pin({ setLocation }) {
  const [position, setPosition] = useState(null);
  useMapEvents({
    click({ latlng: { lat, lng } }) {
      setPosition([lat, lng]);
      setLocation(lat.toFixed(5) + ", " + lng.toFixed(5));
    },
  });
  return position ? <Marker position={position} icon={icon} /> : null;
}
export default function LocationPicker({ setLocation }) {
  return (
    <MapContainer
      center={[18.5204, 73.8567]}
      zoom={13}
      style={{ height: 280, borderRadius: 14 }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Pin setLocation={setLocation} />
    </MapContainer>
  );
}
