export interface MapPin {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  primary: boolean;
}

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
    scrollWheelZoom: false,
    zoomControl: true,
  });
  // Start close enough to tell the towns apart.
  map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), { padding: [32, 32], maxZoom: 11 });

  // OpenFreeMap "positron" vector style (open source, no API key) rendered
  // through MapLibre GL. Without WebGL or the MapLibre
  // chunk, the pins show on a plain background.
  const showPlainBackground = () => {
    el.style.background = "var(--color-base-200)";
    if (el.querySelector("[data-map-note]")) return;
    const note = document.createElement("p");
    note.dataset.mapNote = "";
    note.className = "absolute inset-x-0 top-0 z-[500] m-0 bg-base-100/95 px-14 py-2 text-center text-sm text-base-content";
    note.setAttribute("role", "status");
    note.textContent = "The map background didn't load. The pins still link to each city's page.";
    el.append(note);
  };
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
      const layer = maplibreGL({
        style: "https://tiles.openfreemap.org/styles/positron",
        attribution: OPENFREEMAP_ATTRIBUTION,
      } as Parameters<typeof maplibreGL>[0]).addTo(map);
      // The map service is blocked or down: say so, or the pins float on an unexplained gray box.
      const gl = layer.getMaplibreMap();
      let ready = false;
      gl.on("sourcedata", (e) => {
        if (ready || !e.tile) return;
        ready = true;
        el.querySelector("[data-map-note]")?.remove();
      });
      gl.on("error", () => {
        if (!ready) showPlainBackground();
      });
      vectorLayerAdded = true;
    } catch {
      // fall through to the plain background
    }
  }
  if (!vectorLayerAdded) {
    // No basemap: pins on a plain background. Free raster tiles now need
    // an API key (CARTO stamps "API KEY REQUIRED" on them), and every city is also a text link.
    showPlainBackground();
  }

  // Brand colours come from the theme tokens in src/assets/css/app.css, so the map
  // follows any palette change. The fallbacks match the current token values.
  const css = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const forest = token("--color-primary", "#1F3D2B");
  const green = token("--color-secondary", "#2E7D32");
  const brown = token("--color-accent", "#A67C52");

  // City markers
  pins.forEach((pin) => {
    const size = pin.primary ? 16 : 11;
    // Minimum touch target size (WCAG 2.5.8). On small maps, or zoomed out, neighbouring pins
    // can overlap and axe reports target-size; the criterion's
    // "equivalent" exception applies because every city is also a text link beside each map.
    const hit = 24;
    const bg = pin.primary ? brown : forest;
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
      alt: `${pin.name}, FL: view land clearing services`,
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
