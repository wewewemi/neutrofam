"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Minus, Plus } from "lucide-react";
import { toFa } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Address map picker — an OPTIONAL alternative to typing the address  */
/* by hand. A lightweight, dependency-free OpenStreetMap viewer         */
/* (Web-Mercator math + the standard OSM tile server, no external map  */
/* library). The user pans/zooms the map, clicks the delivery spot    */
/* and the picker:                                                      */
/*   1. drops a pin on the clicked spot,                                 */
/*   2. reverse-geocodes it (OSM Nominatim, Persian results),            */
/*   3. hands province / city / postal code / full address back to the   */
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
  postalCode?: string;
}

interface NominatimAddress {
  road?: string;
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
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&accept-language=fa`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { address?: NominatimAddress; display_name?: string };
    const a = data.address ?? {};

    /* street-level detail for the full-address field — province/city
       are separate fields, so keep them out of this string */
    const streetParts = [
      a.road ?? a.pedestrian ?? a.footway,
      a.house_number,
      a.neighbourhood ?? a.quarter ?? a.suburb,
      a.city_district,
    ].filter((p): p is string => Boolean(p));
    const fullAddress =
      streetParts.length > 0
        ? streetParts.join("، ")
        : String(data.display_name ?? "").split("، ").slice(0, 4).join("، ");

    const city = a.city ?? a.town ?? a.village ?? a.municipality ?? a.county ?? "";
    const postalCode = String(a.postcode ?? "").replace(/\D/g, "");

    /* Nominatim prefixes Iranian admin names («استان تهران»،
       «شهرستان تهران») — strip the prefixes so the values match the
       fixed option lists of the form (plain «تهران») */
    const rawState = String(a.state ?? "").trim().replace(/^استان\s+/, "");

    return {
      province: rawState || undefined,
      city: city.trim().replace(/^شهرستان\s+/, "") || undefined,
      fullAddress: fullAddress.trim() || undefined,
      postalCode: /^\d{10}$/.test(postalCode) ? postalCode : undefined,
    };
  } catch {
    return null;
  }
}

function formatCoord(n: number): string {
  return toFa(n.toFixed(5));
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
  const [center, setCenter] = useState<[number, number]>(DEFAULT_CENTER); /* [lat, lng] */
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [marker, setMarker] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<"ready" | "geocoding" | "done" | "error">("ready");
  const [message, setMessage] = useState(
    "برای انتخاب محل، نقشه را جابه‌جا کنید و روی مقصد کلیک کنید — فیلدهای آدرس خودکار پر می‌شوند."
  );

  /* keep the tile math in sync with the container size (modal open
     animation, window resize, …) */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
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
    setMessage("در حال دریافت آدرس از روی نقشه…");
    try {
      const result = await reverseGeocode(lat, lng);
      if (result) {
        onPickRef.current(result);
        setStatus("done");
        setMessage("آدرس روی فیلدها اعمال شد؛ در صورت نیاز می‌توانید آن را ویرایش کنید.");
      } else {
        setStatus("error");
        setMessage("دریافت آدرس از سرویس نقشه ممکن نشد؛ لطفاً آدرس را دستی وارد یا تکمیل کنید.");
      }
    } catch {
      setStatus("error");
      setMessage("خطا در ارتباط با سرویس نقشه؛ لطفاً آدرس را دستی وارد کنید.");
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
    setCenter([yToLat(d.baseWorldY - dy, zoom), xToLng(d.baseWorldX - dx, zoom)]);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    if (d.movedPx < 5) {
      /* a click/tap, not a drag → pick the spot under the pointer */
      const rect = e.currentTarget.getBoundingClientRect();
      void pickAt(e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  const changeZoom = (delta: number) =>
    setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z + delta)));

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

      <p
        className={
          "mt-2 flex items-start gap-1.5 text-[11.5px] leading-6 " +
          (status === "error"
            ? "text-rose-600"
            : status === "done"
              ? "text-emerald-700"
              : "text-navy-500")
        }
        role="status"
      >
        {status === "geocoding" && (
          <Loader2 className="size-3.5 shrink-0 animate-spin translate-y-1" />
        )}
        {status === "done" && <MapPin className="size-3.5 shrink-0 translate-y-1 text-emerald-600" />}
        <span>
          {message}
          {marker && (
            <span className="text-navy-400" dir="ltr">
              {" "}({formatCoord(marker[0])}، {formatCoord(marker[1])})
            </span>
          )}
        </span>
      </p>
    </div>
  );
}
