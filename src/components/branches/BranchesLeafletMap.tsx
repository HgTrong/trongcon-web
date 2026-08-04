"use client";

import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import type { GymBranch } from "@/lib/gym-api";
import { resolveBranchCoords } from "@/lib/branch-coords";
import { clubImage } from "@/lib/home-media";
import "leaflet/dist/leaflet.css";

function brandIcon(active: boolean) {
  return L.divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="
      width:28px;height:28px;border-radius:9999px;
      background:${active ? "#da1f27" : "#141414"};
      border:3px solid ${active ? "#ff8a90" : "#da1f27"};
      box-shadow:0 4px 14px rgba(0,0,0,.45);
    "></div>`,
  });
}

function FitBounds({ branches, selectedId }: { branches: GymBranch[]; selectedId: number | null }) {
  const map = useMap();
  const points = useMemo(
    () => branches.map((b) => resolveBranchCoords(b)),
    [branches],
  );

  useEffect(() => {
    if (selectedId != null) {
      const b = branches.find((x) => x.id === selectedId);
      if (b) {
        const { lat, lng } = resolveBranchCoords(b);
        map.flyTo([lat, lng], 15, { duration: 0.6 });
        return;
      }
    }
    if (points.length === 0) {
      map.setView([10.7769, 106.7009], 12);
      return;
    }
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 14);
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [map, points, branches, selectedId]);

  return null;
}

type Props = {
  branches: GymBranch[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export default function BranchesLeafletMap({ branches, selectedId, onSelect }: Props) {
  const center = useMemo(() => {
    if (selectedId != null) {
      const b = branches.find((x) => x.id === selectedId);
      if (b) {
        const c = resolveBranchCoords(b);
        return [c.lat, c.lng] as [number, number];
      }
    }
    if (branches[0]) {
      const c = resolveBranchCoords(branches[0]);
      return [c.lat, c.lng] as [number, number];
    }
    return [10.7769, 106.7009] as [number, number];
  }, [branches, selectedId]);

  return (
    <MapContainer
      center={center}
      zoom={12}
      className="h-full w-full"
      scrollWheelZoom
      style={{ background: "#0a0a0a" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds branches={branches} selectedId={selectedId} />
      {branches.map((b, i) => {
        const { lat, lng, approximate } = resolveBranchCoords(b);
        const active = b.id === selectedId;
        return (
          <Marker
            key={b.id}
            position={[lat, lng]}
            icon={brandIcon(active)}
            eventHandlers={{ click: () => onSelect(b.id) }}
          >
            <Popup>
              <div className="min-w-[180px] text-sm">
                <p className="font-semibold text-zinc-900">{b.name}</p>
                <p className="mt-1 text-zinc-600">{b.address}</p>
                {approximate ? (
                  <p className="mt-1 text-xs text-amber-700">Vị trí ước lượng — cập nhật tọa độ trong admin</p>
                ) : null}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={clubImage(b.image_url, i)}
                  alt=""
                  className="mt-2 h-20 w-full rounded object-cover"
                />
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
