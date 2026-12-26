"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { toEn } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Address map picker — an OPTIONAL alternative to typing the address  */
/* by hand. A lightweight, dependency-free OpenStreetMap viewer         */
/* (Web-Mercator math + the standard OSM tile server, no external map  */
/* library). The user pans/zooms the map, clicks the delivery spot    */
/* and the picker:                                                      */
/*   1. drops a pin on the clicked spot,                                 */
/*   2. reverse-geocodes it (OSM Nominatim, Persian results),            */
/*   3. hands province / city / full address back to the   */
/*      parent form, which fills the corresponding (still editable)      */
/*      fields — so manual entry and map picking can be combined.        */
/* ------------------------------------------------------------------ */

const TILE = 256;
const MIN_ZOOM = 5; /* Iran-wide */
const MAX_ZOOM = 19; /* building level */
const DEFAULT_CENTER: [number, number] = [35.7, 51.4]; /* Tehran */
const DEFAULT_ZOOM = 12;

/* Web-Mercator world-pixel math (OSM tile scheme) */
function lngToX(lng: number, z: number): number {
  return ((lng + 180) / 360) * 2 ** z * TILE;
}
function latToY(lat: number, z: number): number {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 2 ** z * TILE;
}
function xToLng(x: number, z: number): number {
  return (x / (2 ** z * TILE)) * 360 - 180;
}
function yToLat(y: number, z: number): number {
  const n = Math.PI - (2 * Math.PI * y) / (2 ** z * TILE);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

export interface MapPickResult {
  province?: string;
  city?: string;
  fullAddress?: string;
}

interface NominatimAddress {
  road?: string;
  residential?: string;
  alley?: string;
  path?: string;
  service?: string;
  building?: string;
  locality?: string;
  district?: string;
  block?: string;
  pedestrian?: string;
  footway?: string;
  house_number?: string;
  neighbourhood?: string;
  quarter?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  state?: string;
  postcode?: string;
}

async function reverseGeocode(lat: number, lng: number): Promise<MapPickResult | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=fa`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { address?: NominatimAddress; display_name?: string };
    const a = data.address ?? {};

    const city = (a.city ?? a.town ?? a.village ?? a.municipality ?? a.county ?? "")
      .trim().replace(/^(?:شهرستان|شهر)\s+/, "");
    const province = a.state?.trim().replace(/^استان\s+/, "");
    const parts = [
      a.city_district, a.district, a.suburb, a.quarter, a.neighbourhood, a.locality,
      a.road, a.residential, a.pedestrian, a.service, a.alley, a.footway, a.path,
      a.block, a.building,
    ];
    const excluded = new Set([city, province, a.state, a.county, a.house_number, a.postcode, "ایران"]);
    const details = parts.filter((part): part is string => Boolean(part?.trim()));
    const fallback = (data.display_name ?? "").split(/[,،]/).map((part) => part.trim());
    const fullAddress = [...new Set((details.length ? details : fallback)
      .map((part) => part.trim())
      .filter((part) => part && !excluded.has(part) && !/^\d{10}$/.test(toEn(part))))].join("، ");

    return {
      province,
      city: city || undefined,
      fullAddress: fullAddress || undefined,
    };
  } catch {
    return null;
  }
}

export function AddressMapPicker({
  onPick,
}: {
  onPick: (result: MapPickResult) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const dragRef = useRef<{ x: number; y: number; movedPx: number; baseWorldX: number; baseWorldY: number } | null>(null);
  /* the click handler is rebuilt every render; keep the latest callback
     in a ref so the async geocode result always reaches the form */
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  const [size, setSize] = useState({ w: 0, h: 0 });
  const [{ center, zoom }, setView] = useState({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM });
  const [marker, setMarker] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<"ready" | "geocoding" | "done" | "error">("ready");
  /* keep the tile math in sync with the container size (modal open
     animation, window resize, …) */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const onWheel = (event: WheelEvent) => {
      if (!event.deltaY) return;
      event.preventDefault();
      const bounds = el.getBoundingClientRect();
      const dx = event.clientX - bounds.left - bounds.width / 2;
      const dy = event.clientY - bounds.top - bounds.height / 2;
      changeZoom(event.deltaY < 0 ? 1 : -1, dx, dy);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      ro.disconnect();
    };
  }, []);

  const cx = size.w / 2;
  const cy = size.h / 2;
  const worldX = lngToX(center[1], zoom);
  const worldY = latToY(center[0], zoom);

  /* the tile grid covering the viewport (+1 tile margin so a pan
     never shows an empty edge) */
  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  if (size.w > 0 && size.h > 0) {
    const n = 2 ** zoom;
    const tx0 = Math.floor((worldX - cx) / TILE) - 1;
    const tx1 = Math.floor((worldX + cx) / TILE) + 1;
    const ty0 = Math.floor((worldY - cy) / TILE) - 1;
    const ty1 = Math.floor((worldY + cy) / TILE) + 1;
    for (let ty = ty0; ty <= ty1; ty++) {
      if (ty < 0 || ty >= n) continue; /* no vertical wrap */
      for (let tx = tx0; tx <= tx1; tx++) {
        const wtx = ((tx % n) + n) % n; /* world wraps horizontally */
        tiles.push({
          key: `${zoom}/${tx}/${ty}`,
          src: `https://tile.openstreetmap.org/${zoom}/${wtx}/${ty}.png`,
          left: tx * TILE - worldX + cx,
          top: ty * TILE - worldY + cy,
        });
      }
    }
  }

  const pickAt = async (px: number, py: number) => {
    if (busyRef.current) return;
    const lat = yToLat(worldY + (py - cy), zoom);
    const lng = xToLng(worldX + (px - cx), zoom);
    setMarker([lat, lng]);
    busyRef.current = true;
    setStatus("geocoding");
    try {
      const result = await reverseGeocode(lat, lng);
      if (result?.fullAddress) {
        onPickRef.current(result);
        setStatus("done");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      busyRef.current = false;
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    /* the zoom buttons and the attribution link live inside the map
       surface — never capture their pointer events, so their own click
       handlers keep working */
    if ((e.target as HTMLElement).closest("button, a")) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      movedPx: 0,
      baseWorldX: worldX,
      baseWorldY: worldY,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.movedPx = Math.max(d.movedPx, Math.abs(dx) + Math.abs(dy));
    if (d.movedPx < 3) return;
    /* the grabbed point stays under the pointer: dragging right moves
       the map content right, so the center travels west (−dx) — same
       for the vertical axis */
    setView({ center: [yToLat(d.baseWorldY - dy, zoom), xToLng(d.baseWorldX - dx, zoom)], zoom });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    if (d.movedPx < 5) {
      /* a click/tap, not a drag → pick the spot under the pointer */
      const rect = e.currentTarget.getBoundingClientRect();
      void pickAt(e.clientX - rect.left - e.currentTarget.clientLeft, e.clientY - rect.top - e.currentTarget.clientTop);
    }
  };

  function changeZoom(delta: number, dx = 0, dy = 0) {
    setView((view) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom + delta));
      if (next === view.zoom) return view;
      const scale = 2 ** (next - view.zoom);
      const x = (lngToX(view.center[1], view.zoom) + dx) * scale - dx;
      const y = (latToY(view.center[0], view.zoom) + dy) * scale - dy;
      return { zoom: next, center: [yToLat(y, next), xToLng(x, next)] };
    });
  }
  const markerLeft = marker ? lngToX(marker[1], zoom) - worldX + cx : 0;
  const markerTop = marker ? latToY(marker[0], zoom) - worldY + cy : 0;

  return (
    <div>
      <div
        ref={wrapRef}
        dir="ltr"
        className="relative h-64 sm:h-72 w-full rounded-xl overflow-hidden border border-border bg-navy-100 select-none cursor-crosshair"
        style={{ touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { dragRef.current = null; }}
        aria-label="نقشه انتخاب آدرس"
        role="application"
      >
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.src}
            alt=""
            draggable={false}
            className="absolute select-none pointer-events-none"
            style={{ left: t.left, top: t.top, width: TILE, height: TILE }}
          />
        ))}

        {marker && (
          <svg
            aria-hidden
            className="absolute pointer-events-none z-10"
            style={{ left: markerLeft - 15, top: markerTop - 29, filter: "drop-shadow(0 2px 2px rgba(0,0,0,.35))" }}
            width="30"
            height="30"
            viewBox="0 0 24 24"
          >
            <path d="M12 22s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z" fill="#0d9488" stroke="#ffffff" strokeWidth="1.6" />
            <circle cx="12" cy="10" r="2.8" fill="#ffffff" />
          </svg>
        )}

        {/* Zoom controls */}
        <div className="absolute z-10 left-2 top-2 flex flex-col overflow-hidden rounded-lg border border-border bg-white shadow-sm">
          <button
            type="button"
            onClick={() => changeZoom(1)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="بزرگ‌نمایی"
            className="flex size-8 items-center justify-center text-navy-700 transition-colors hover:bg-navy-50 disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
          <div className="h-px bg-border" />
          <button
            type="button"
            onClick={() => changeZoom(-1)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="کوچک‌نمایی"
            className="flex size-8 items-center justify-center text-navy-700 transition-colors hover:bg-navy-50 disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
        </div>

        {status === "geocoding" && (
          <Loader2 className="absolute right-3 top-3 size-5 animate-spin text-brand-700" aria-label="در حال دریافت آدرس" />
        )}
        {status === "error" && (
          <span dir="rtl" role="alert" className="absolute right-2 top-2 rounded-lg bg-white px-2 py-1 text-xs text-rose-700">
            نشانی را پیدا نکردیم. آدرس را در فرم بنویسید.
          </span>
        )}

        {/* Required OSM attribution */}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute z-10 bottom-1 left-1 rounded bg-white/80 px-1.5 text-[9px] leading-4 text-navy-500 hover:text-navy-800"
        >
          © OpenStreetMap contributors
        </a>
      </div>

    </div>
  );
}
