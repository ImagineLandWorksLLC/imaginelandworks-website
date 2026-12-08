export interface MapPin {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  primary: boolean;
}

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const OPENFREEMAP_ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

function webglSupported(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Add a stylesheet at runtime and wait for it. The map CSS is imported as a URL (`?url`) rather
 * than as a CSS module: Astro hoists CSS imported from a page script, even dynamically, into
 * render-blocking `<link>` tags on every page with a map, which delayed first paint.
 */
function loadStylesheet(href: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return resolve();
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to load ${href}`));
    document.head.appendChild(link);
  });
}

/**
 * Builds the service-area map inside `el`. Leaflet and MapLibre are bundled
 * with the site and imported on demand, so nothing loads from a third-party CDN
 * and nothing is fetched until the map is near the viewport.
 */
export async function initServiceMap(el: HTMLElement, pins: MapPin[]): Promise<void> {
  if (el.dataset.leafletInit) return;
  if (pins.length === 0) throw new Error("No map pins to show");
  el.dataset.leafletInit = "1";

  const [L] = await Promise.all([
    import("leaflet"),
    import("leaflet/dist/leaflet.css?url").then((m) => loadStylesheet(m.default)),
  ]);

  el.innerHTML = ""; // clear placeholder

  const map = L.map(el, {
    center: [28.1, -82.5],
    zoom: 7,
    scrollWheelZoom: false,
    zoomControl: true,
  });

  // OpenFreeMap "positron" vector style (open source, no API key) rendered
  // through MapLibre GL. Falls back to CARTO raster tiles when WebGL or the
  // MapLibre chunk is unavailable.
  let vectorLayerAdded = false;
  if (webglSupported()) {
    try {
      const [{ maplibreGL }, { setWorkerUrl }, { default: workerUrl }] = await Promise.all([
        import("@maplibre/maplibre-gl-leaflet"),
        import("maplibre-gl"),
        // MapLibre locates its worker by filename at runtime, which Vite can't
        // see, so import the URL explicitly to get the file emitted and served.
        import("maplibre-gl/dist/maplibre-gl-worker.mjs?url"),
        import("maplibre-gl/dist/maplibre-gl.css?url").then((m) => loadStylesheet(m.default)),
      ]);
      setWorkerUrl(workerUrl);
      maplibreGL({
        style: "https://tiles.openfreemap.org/styles/positron",
        attribution: OPENFREEMAP_ATTRIBUTION,
      } as Parameters<typeof maplibreGL>[0]).addTo(map);
      vectorLayerAdded = true;
    } catch {
      // fall through to raster tiles
    }
  }
  if (!vectorLayerAdded) {
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions">CARTO</a>`,
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);
  }

  // Brand colours come from the theme tokens in src/assets/css/app.css, so the map
  // follows any palette change. The fallbacks match the current token values.
  const css = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const forest = token("--color-primary", "#1F3D2B");
  const green = token("--color-secondary", "#157037");
  const orange = token("--color-accent", "#EC7827");

  // Service-area shaded circle (~80-mile radius from the primary city)
  const home = pins.find((p) => p.primary) ?? pins[0]!;
  L.circle([home.lat, home.lng], {
    radius: 130_000, // metres ≈ 80 miles
    color: green,
    weight: 2,
    dashArray: "8 5",
    fillColor: green,
    fillOpacity: 0.08,
  }).addTo(map);

  // City markers
  pins.forEach((pin) => {
    const size = pin.primary ? 16 : 11;
    // Minimum touch target size (WCAG 2.5.8). At the default zoom the Polk County pins sit a few
    // pixels apart, so their targets overlap and axe reports target-size; the criterion's
    // "equivalent" exception applies because every city is also a text link beside each map.
    const hit = 24;
    const bg = pin.primary ? orange : forest;
    const icon = L.divIcon({
      html: `<div style="width:${hit}px;height:${hit}px;display:flex;align-items:center;justify-content:center;">
          <div style="
            width:${size}px;height:${size}px;
            border-radius:50%;
            background:${bg};
            border:2.5px solid #fff;
            box-shadow:0 1px 5px rgba(0,0,0,.35);
          " title="${pin.name}, FL"></div>
        </div>`,
      iconSize: [hit, hit],
      iconAnchor: [hit / 2, hit / 2],
      className: "",
    });

    const marker = L.marker([pin.lat, pin.lng], {
      icon,
      alt: `${pin.name}, FL — view land clearing services`,
    }).addTo(map);
    marker.bindPopup(
      `<div style="font-family:sans-serif;min-width:130px;">
          <strong style="color:${forest};">${pin.name}</strong><br>
          <a href="/service-area/${pin.slug}/"
             style="font-size:12px;color:${green};text-decoration:underline;">
            View services →
          </a>
        </div>`,
      { closeButton: false, maxWidth: 180 },
    );
  });
}
