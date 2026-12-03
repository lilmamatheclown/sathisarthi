import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  buildDirectionsUrl,
  CITY_CENTER_COORDS,
  formatDistanceAndEta,
  GeoPoint,
  getCompanionMapCoords,
  getVenueMapEntries,
  haversineKm,
} from '../../data/geoCoordinates';
import { CuratedSafeVenue } from '../../data/venuesData';
import { CityHub, Companion, MapConfig, MapServiceProvider } from '../../types/sathi';
import { DEFAULT_MAP_CONFIG, resolveMapTileSpec } from '../../utils/marketplaceConfig';
import { useTheme } from '../../utils/themeManager';
import { Icon } from '../common/Icon';

export interface SathiInteractiveMapProps {
  city: CityHub | 'All';
  mapConfig?: MapConfig;
  companions?: Companion[];
  venues?: (CuratedSafeVenue & Partial<GeoPoint>)[];
  selectedCompanionId?: string;
  selectedVenueId?: string;
  heightClassName?: string;
  mode?: 'discovery' | 'venues' | 'profile' | 'checkin' | 'admin_preview';
  focusedPoint?: GeoPoint | null;
  focusedLabel?: string;
  onSelectCompanion?: (companion: Companion) => void;
  onSelectVenue?: (venue: CuratedSafeVenue & GeoPoint) => void;
  onOpenCompanionProfile?: (companion: Companion) => void;
  onUserLocationResolved?: (coords: GeoPoint) => void;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

declare global {
  interface Window {
    google?: {
      maps?: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
          setCenter: (pt: { lat: number; lng: number }) => void;
          setZoom: (z: number) => void;
          setMapTypeId: (id: string) => void;
          getZoom: () => number;
        };
        Marker: new (opts: Record<string, unknown>) => {
          setMap: (m: unknown) => void;
          addListener: (ev: string, fn: () => void) => void;
        };
        Circle: new (opts: Record<string, unknown>) => {
          setMap: (m: unknown) => void;
        };
        SymbolPath?: { CIRCLE: unknown };
      };
    };
  }
}

let googleScriptPromise: Promise<boolean> | null = null;
function loadGoogleMapsJs(apiKey: string): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.maps) return Promise.resolve(true);
  if (!apiKey.trim()) return Promise.resolve(false);
  if (googleScriptPromise) return googleScriptPromise;
  googleScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-sathi-gmaps="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.google?.maps)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.dataset.sathiGmaps = '1';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey.trim())}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.maps));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return googleScriptPromise;
}

export const SathiInteractiveMap: React.FC<SathiInteractiveMapProps> = ({
  city,
  mapConfig = DEFAULT_MAP_CONFIG,
  companions = [],
  venues,
  selectedCompanionId,
  selectedVenueId,
  heightClassName = 'h-[430px] sm:h-[480px] lg:h-[520px]',
  mode = 'discovery',
  focusedPoint,
  focusedLabel,
  onSelectCompanion,
  onSelectVenue,
  onUserLocationResolved,
}) => {
  const { isDark } = useTheme();
  const cfg = mapConfig || DEFAULT_MAP_CONFIG;

  const [styleOverride, setStyleOverride] = useState<MapServiceProvider | undefined>(undefined);
  const [showCompanions, setShowCompanions] = useState<boolean>(cfg.showCompanionsLayer);
  const [showVenues, setShowVenues] = useState<boolean>(cfg.showSafeVenuesLayer);
  const [showRings, setShowRings] = useState<boolean>(cfg.showGeofenceRings);
  const [userCoords, setUserCoords] = useState<GeoPoint | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'ready' | 'error'>('idle');
  const [gpsError, setGpsError] = useState<string>('');
  const [expanded, setExpanded] = useState(false);
  const [googleSdkReady, setGoogleSdkReady] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(false);
  const [svgZoom, setSvgZoom] = useState(1);

  useEffect(() => {
    setShowCompanions(cfg.showCompanionsLayer);
    setShowVenues(cfg.showSafeVenuesLayer);
    setShowRings(cfg.showGeofenceRings);
  }, [cfg.showCompanionsLayer, cfg.showSafeVenuesLayer, cfg.showGeofenceRings]);

  useEffect(() => {
    setStyleOverride(undefined);
    setGoogleFailed(false);
  }, [cfg.provider, cfg.darkProvider, cfg.googleMapsApiKey]);

  const tileSpec = useMemo(
    () => resolveMapTileSpec(cfg, isDark, styleOverride),
    [cfg, isDark, styleOverride]
  );

  // Load Google Maps SDK when Google Maps engine is selected + key exists
  useEffect(() => {
    if (tileSpec.engine !== 'google') return;
    if (!cfg.googleMapsApiKey.trim()) {
      setGoogleSdkReady(false);
      return;
    }
    let active = true;
    loadGoogleMapsJs(cfg.googleMapsApiKey).then((ok) => {
      if (!active) return;
      if (ok) {
        setGoogleSdkReady(true);
        setGoogleFailed(false);
      } else {
        setGoogleSdkReady(false);
        setGoogleFailed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [tileSpec.engine, cfg.googleMapsApiKey]);

  const activeCityKey: CityHub = city === 'All' ? 'Jaipur' : city;
  const cityMeta = CITY_CENTER_COORDS[activeCityKey] || CITY_CENTER_COORDS.Jaipur;

  const companionPoints = useMemo(() => {
    return companions.map((c) => ({
      companion: c,
      coords: getCompanionMapCoords(c),
    }));
  }, [companions]);

  const venuePoints = useMemo(() => {
    if (venues && venues.length > 0) {
      const defaults = getVenueMapEntries('All');
      return venues.map((v) => {
        const match = defaults.find((d) => d.id === v.id || d.name === v.name);
        return {
          ...v,
          lat: v.lat ?? match?.lat ?? cityMeta.lat,
          lng: v.lng ?? match?.lng ?? cityMeta.lng,
        } as CuratedSafeVenue & GeoPoint;
      });
    }
    return getVenueMapEntries(city);
  }, [venues, city, cityMeta.lat, cityMeta.lng]);

  const selectedCompanion = useMemo(
    () => companions.find((c) => c.id === selectedCompanionId) || null,
    [companions, selectedCompanionId]
  );

  const selectedVenue = useMemo(
    () => venuePoints.find((v) => v.id === selectedVenueId || v.name === selectedVenueId) || null,
    [venuePoints, selectedVenueId]
  );

  const activeTargetPoint: GeoPoint = useMemo(() => {
    if (focusedPoint) return focusedPoint;
    if (selectedVenue) return { lat: selectedVenue.lat, lng: selectedVenue.lng, label: selectedVenue.name };
    if (selectedCompanion) {
      return getCompanionMapCoords(selectedCompanion);
    }
    if (venuePoints.length > 0 && city !== 'All') {
      return { lat: venuePoints[0].lat, lng: venuePoints[0].lng, label: venuePoints[0].name };
    }
    return { lat: cityMeta.lat, lng: cityMeta.lng, label: activeCityKey };
  }, [focusedPoint, selectedVenue, selectedCompanion, venuePoints, city, cityMeta.lat, cityMeta.lng, activeCityKey]);

  const distanceInfo = useMemo(() => {
    if (!cfg.showDistanceEstimator) return null;
    const origin = userCoords || {
      lat: cityMeta.lat,
      lng: cityMeta.lng,
      label: cityMeta.transitHub,
    };
    const km = haversineKm(origin, activeTargetPoint);
    return {
      ...formatDistanceAndEta(km),
      km,
      fromLabel: userCoords ? 'Your GPS location' : `${activeCityKey} center`,
    };
  }, [cfg.showDistanceEstimator, userCoords, cityMeta.lat, cityMeta.lng, cityMeta.transitHub, activeTargetPoint, activeCityKey]);

  // Refs for Leaflet & Google instances
  const leafletContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const leafletTileRef = useRef<L.TileLayer | null>(null);
  const leafletLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const googleContainerRef = useRef<HTMLDivElement>(null);

  const onSelectCompanionRef = useRef(onSelectCompanion);
  const onSelectVenueRef = useRef(onSelectVenue);
  useEffect(() => {
    onSelectCompanionRef.current = onSelectCompanion;
    onSelectVenueRef.current = onSelectVenue;
  }, [onSelectCompanion, onSelectVenue]);

  // Initialize Leaflet Map once when engine uses Leaflet
  const effectiveEngine =
    tileSpec.engine === 'google' && googleFailed ? 'leaflet' : tileSpec.engine;

  useEffect(() => {
    if (!cfg.enabled || effectiveEngine !== 'leaflet') {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        leafletTileRef.current = null;
        leafletLayerGroupRef.current = null;
      }
      return;
    }

    const container = leafletContainerRef.current;
    if (!container) return;

    if (!leafletMapRef.current) {
      const initialCenter: [number, number] =
        city === 'All' ? [22.5937, 78.9629] : [activeTargetPoint.lat, activeTargetPoint.lng];
      const initialZoom = city === 'All' ? 5 : cfg.defaultZoom || cityMeta.zoom;

      const map = L.map(container, {
        center: initialCenter,
        zoom: initialZoom,
        minZoom: cfg.minZoom || 4,
        maxZoom: cfg.maxZoom || 19,
        zoomControl: false,
        attributionControl: true,
        scrollWheelZoom: mode !== 'profile',
      });

      leafletLayerGroupRef.current = L.layerGroup().addTo(map);
      leafletMapRef.current = map;
    }

    const observer = new ResizeObserver(() => {
      leafletMapRef.current?.invalidateSize({ animate: false });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [cfg.enabled, effectiveEngine, expanded]);

  // Clean up Leaflet completely on component unmount
  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Update Leaflet tile layer when provider or theme changes
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || effectiveEngine !== 'leaflet') return;

    if (leafletTileRef.current) {
      leafletTileRef.current.remove();
      leafletTileRef.current = null;
    }

    const activeTile =
      tileSpec.engine === 'leaflet'
        ? tileSpec
        : resolveMapTileSpec(cfg, isDark, isDark ? 'carto_dark_matter' : 'carto_voyager');

    const tileOpts: L.TileLayerOptions = {
      attribution: activeTile.attribution,
      maxZoom: activeTile.maxZoom,
    };
    if (activeTile.subdomains) tileOpts.subdomains = activeTile.subdomains;
    if (activeTile.tileSize) tileOpts.tileSize = activeTile.tileSize;
    if (typeof activeTile.zoomOffset === 'number') tileOpts.zoomOffset = activeTile.zoomOffset;

    leafletTileRef.current = L.tileLayer(activeTile.tileUrl, tileOpts).addTo(map);
  }, [effectiveEngine, tileSpec, cfg, isDark]);

  // Smooth flyTo when city, selected item, or focused point changes
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || effectiveEngine !== 'leaflet') return;

    if (city === 'All' && !selectedVenue && !selectedCompanion && !focusedPoint) {
      map.flyTo([22.5937, 78.9629], 5, { duration: 0.7 });
      return;
    }

    const targetZoom =
      mode === 'checkin' || selectedVenue
        ? Math.max(cfg.defaultZoom || 13, 14)
        : selectedCompanion || focusedPoint
          ? Math.max(cfg.defaultZoom || 13, 13)
          : cityMeta.zoom;

    map.flyTo([activeTargetPoint.lat, activeTargetPoint.lng], targetZoom, {
      duration: 0.65,
    });
  }, [
    city,
    selectedCompanionId,
    selectedVenueId,
    focusedPoint?.lat,
    focusedPoint?.lng,
    effectiveEngine,
    mode,
    cfg.defaultZoom,
    cityMeta.zoom,
  ]);

  // Render markers & geofence circles inside Leaflet layer group
  useEffect(() => {
    const map = leafletMapRef.current;
    const group = leafletLayerGroupRef.current;
    if (!map || !group || effectiveEngine !== 'leaflet') return;

    group.clearLayers();

    // 1. Privacy / Geofence Zones
    if (showRings) {
      const radiusM = cfg.privacyRadiusMeters || 550;

      if (selectedVenue) {
        L.circle([selectedVenue.lat, selectedVenue.lng], {
          radius: Math.min(radiusM, 450),
          color: '#006860',
          weight: 2,
          dashArray: '6 5',
          fillColor: '#0f8377',
          fillOpacity: isDark ? 0.2 : 0.12,
        }).addTo(group);
      } else if (focusedPoint) {
        L.circle([focusedPoint.lat, focusedPoint.lng], {
          radius: radiusM,
          color: '#006860',
          weight: 2,
          dashArray: '6 5',
          fillColor: '#0f8377',
          fillOpacity: isDark ? 0.22 : 0.14,
        }).addTo(group);
      } else if (showCompanions) {
        companionPoints.forEach(({ companion, coords }) => {
          const isSelected = companion.id === selectedCompanionId;
          L.circle([coords.lat, coords.lng], {
            radius: radiusM,
            color: isSelected ? '#c94a38' : '#006860',
            weight: isSelected ? 2 : 1.2,
            dashArray: '5 5',
            fillColor: isSelected ? '#c94a38' : '#0f8377',
            fillOpacity: isSelected ? (isDark ? 0.22 : 0.15) : isDark ? 0.08 : 0.06,
          }).addTo(group);
        });
      }
    }

    // 2. Focused Check-in / Anchor Beacon (e.g. Live Meetup Hub)
    if (focusedPoint) {
      const beaconHtml = `
        <div style="display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:9999px;background:#006860;color:#fff;font-weight:800;font-size:11px;box-shadow:0 8px 20px rgba(0,0,0,0.3);border:2px solid #fff;white-space:nowrap;">
          <span style="width:8px;height:8px;border-radius:9999px;background:#6ee7b7;display:inline-block;"></span>
          <span>${escapeHtml(focusedLabel || focusedPoint.label || 'Safe Meetup Zone')}</span>
        </div>
      `;
      const icon = L.divIcon({
        className: 'sathi-map-div-icon',
        html: beaconHtml,
        iconSize: [160, 32],
        iconAnchor: [80, 16],
      });
      L.marker([focusedPoint.lat, focusedPoint.lng], { icon }).addTo(group);
    }

    // 3. Safe Public Venue Markers
    if (showVenues) {
      venuePoints.forEach((ven) => {
        const isSelected = ven.id === selectedVenueId || ven.name === selectedVenueId;
        const bg = isSelected ? '#006860' : isDark ? '#242120' : '#ffffff';
        const fg = isSelected ? '#ffffff' : isDark ? '#f4f0eb' : '#00504a';
        const border = isSelected ? '#9cf2e8' : '#006860';
        const shortName = ven.name.length > 22 ? `${ven.name.slice(0, 20)}...` : ven.name;

        const html = `
          <div style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:9999px;background:${bg};color:${fg};border:1.5px solid ${border};box-shadow:0 6px 16px rgba(0,0,0,0.22);font-size:11px;font-weight:700;white-space:nowrap;cursor:pointer;transform:translate(-50%,-100%);">
            <span style="width:7px;height:7px;border-radius:9999px;background:#10b981;flex-shrink:0;"></span>
            <span>${escapeHtml(shortName)}</span>
          </div>
        `;
        const marker = L.marker([ven.lat, ven.lng], {
          icon: L.divIcon({
            className: 'sathi-map-div-icon',
            html,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
          zIndexOffset: isSelected ? 650 : 220,
        }).addTo(group);

        marker.bindPopup(
          `<div style="min-width:190px;font-family:inherit;line-height:1.4;">
            <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#0f8377;margin-bottom:2px;">Safe Public Venue · ${escapeHtml(ven.crowdLevel)}</div>
            <div style="font-size:13px;font-weight:800;">${escapeHtml(ven.name)}</div>
            <div style="font-size:11px;opacity:0.8;margin-top:2px;">${escapeHtml(ven.area)} (${escapeHtml(ven.city)})</div>
            <div style="font-size:10px;opacity:0.75;margin-top:4px;">Hours: ${escapeHtml(ven.bestHours)}</div>
          </div>`
        );

        marker.on('click', () => {
          onSelectVenueRef.current?.(ven);
        });
      });
    }

    // 4. Companion Neighborhood Markers
    if (showCompanions) {
      companionPoints.forEach(({ companion, coords }) => {
        const isSelected = companion.id === selectedCompanionId;
        const bg = isSelected ? '#a83223' : isDark ? '#1e1b19' : '#ffffff';
        const fg = isSelected ? '#ffffff' : isDark ? '#f4f0eb' : '#1b1c1a';
        const border = isSelected ? '#ffdad4' : '#a83223';
        const badgeBg = isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(168,50,35,0.12)';
        const badgeFg = isSelected ? '#ffffff' : '#a83223';

        const html = `
          <div style="display:inline-flex;align-items:center;gap:6px;padding:3px 9px 3px 4px;border-radius:9999px;background:${bg};color:${fg};border:2px solid ${border};box-shadow:0 8px 20px rgba(0,0,0,0.28);white-space:nowrap;cursor:pointer;transform:translate(-50%,-100%) ${isSelected ? 'scale(1.08)' : 'scale(1)'};transition:transform 150ms ease;">
            <span style="width:22px;height:22px;border-radius:9999px;overflow:hidden;background:#f5f3ef;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:#a83223;flex-shrink:0;border:1px solid rgba(255,255,255,0.7);">
              <img src="${escapeHtml(companion.avatar)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:top center;" onerror="this.style.display='none'" />
            </span>
            <span style="font-size:11px;font-weight:800;">${escapeHtml(companion.name.split(' ')[0])}</span>
            <span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:9999px;background:${badgeBg};color:${badgeFg};">₹${companion.hourlyRate}</span>
          </div>
        `;

        const marker = L.marker([coords.lat, coords.lng], {
          icon: L.divIcon({
            className: 'sathi-map-div-icon',
            html,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
          zIndexOffset: isSelected ? 750 : 350,
        }).addTo(group);

        marker.bindPopup(
          `<div style="min-width:190px;font-family:inherit;line-height:1.4;">
            <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#a83223;margin-bottom:2px;">Tier ${companion.vettingTier} Verified Host</div>
            <div style="font-size:13px;font-weight:800;">${escapeHtml(companion.name)}, ${companion.age}</div>
            <div style="font-size:11px;opacity:0.8;margin-top:2px;">${escapeHtml(companion.neighborhood)} · ₹${companion.hourlyRate}/hr</div>
            <div style="font-size:10px;opacity:0.75;margin-top:4px;">Public meetup zone (~${cfg.privacyRadiusMeters}m radius)</div>
          </div>`
        );

        marker.on('click', () => {
          onSelectCompanionRef.current?.(companion);
        });
      });
    }

    // 5. User Live GPS Location Beacon + Distance Line
    if (userCoords) {
      const gpsHtml = `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="width:16px;height:16px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(37,99,235,0.28);"></div>
          <span style="margin-top:3px;padding:1px 6px;border-radius:6px;background:#1e3a8a;color:#fff;font-size:9px;font-weight:800;white-space:nowrap;">You</span>
        </div>
      `;
      L.marker([userCoords.lat, userCoords.lng], {
        icon: L.divIcon({
          className: 'sathi-map-div-icon',
          html: gpsHtml,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        }),
        zIndexOffset: 900,
      }).addTo(group);

      if (cfg.showDistanceEstimator) {
        L.polyline(
          [
            [userCoords.lat, userCoords.lng],
            [activeTargetPoint.lat, activeTargetPoint.lng],
          ],
          {
            color: '#2563eb',
            weight: 2.5,
            dashArray: '6 6',
            opacity: 0.78,
          }
        ).addTo(group);
      }
    }
  }, [
    effectiveEngine,
    showRings,
    showCompanions,
    showVenues,
    companionPoints,
    venuePoints,
    selectedCompanionId,
    selectedVenueId,
    focusedPoint,
    focusedLabel,
    userCoords,
    activeTargetPoint.lat,
    activeTargetPoint.lng,
    cfg.privacyRadiusMeters,
    cfg.showDistanceEstimator,
    isDark,
  ]);

  // Google Maps JS API v3 Interactive Renderer
  useEffect(() => {
    if (!cfg.enabled || effectiveEngine !== 'google' || !googleSdkReady || !googleContainerRef.current) {
      return;
    }
    const gmaps = window.google?.maps;
    if (!gmaps) return;

    const map = new gmaps.Map(googleContainerRef.current, {
      center: { lat: activeTargetPoint.lat, lng: activeTargetPoint.lng },
      zoom: city === 'All' ? 5 : cfg.defaultZoom || cityMeta.zoom,
      mapTypeControl: cfg.allowUserLayerSwitch,
      streetViewControl: false,
      fullscreenControl: false,
      ...(cfg.googleMapsMapId ? { mapId: cfg.googleMapsMapId } : {}),
    });

    if (showVenues) {
      venuePoints.forEach((ven) => {
        const m = new gmaps.Marker({
          position: { lat: ven.lat, lng: ven.lng },
          map,
          title: `${ven.name} (${ven.crowdLevel})`,
        });
        m.addListener('click', () => onSelectVenueRef.current?.(ven));
      });
    }

    if (showCompanions) {
      companionPoints.forEach(({ companion, coords }) => {
        const m = new gmaps.Marker({
          position: { lat: coords.lat, lng: coords.lng },
          map,
          title: `${companion.name} — ₹${companion.hourlyRate}/hr`,
        });
        m.addListener('click', () => onSelectCompanionRef.current?.(companion));
        if (showRings) {
          new gmaps.Circle({
            strokeColor: companion.id === selectedCompanionId ? '#c94a38' : '#006860',
            strokeOpacity: 0.75,
            strokeWeight: 1.5,
            fillColor: companion.id === selectedCompanionId ? '#c94a38' : '#0f8377',
            fillOpacity: 0.14,
            map,
            center: { lat: coords.lat, lng: coords.lng },
            radius: cfg.privacyRadiusMeters || 550,
          });
        }
      });
    }
  }, [
    cfg.enabled,
    effectiveEngine,
    googleSdkReady,
    activeTargetPoint.lat,
    activeTargetPoint.lng,
    city,
    cfg.defaultZoom,
    cfg.allowUserLayerSwitch,
    cfg.googleMapsMapId,
    cfg.privacyRadiusMeters,
    cityMeta.zoom,
    showVenues,
    showCompanions,
    showRings,
    venuePoints,
    companionPoints,
    selectedCompanionId,
  ]);

  const handleLocateMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      setGpsError('Browser GPS unavailable on this device.');
      return;
    }
    setGpsStatus('locating');
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: GeoPoint = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
          label: 'Your GPS location',
        };
        setUserCoords(pt);
        setGpsStatus('ready');
        onUserLocationResolved?.(pt);
        if (leafletMapRef.current) {
          const bounds = L.latLngBounds([
            [pt.lat, pt.lng],
            [activeTargetPoint.lat, activeTargetPoint.lng],
          ]);
          leafletMapRef.current.flyToBounds(bounds.pad(0.28), { duration: 0.7, maxZoom: 15 });
        }
      },
      (err) => {
        setGpsStatus('error');
        setGpsError(err.message || 'Location permission declined.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleResetBounds = () => {
    if (leafletMapRef.current) {
      const pts: [number, number][] = [];
      if (showCompanions) companionPoints.forEach((p) => pts.push([p.coords.lat, p.coords.lng]));
      if (showVenues) venuePoints.forEach((v) => pts.push([v.lat, v.lng]));
      if (focusedPoint) pts.push([focusedPoint.lat, focusedPoint.lng]);
      if (pts.length >= 2) {
        leafletMapRef.current.flyToBounds(L.latLngBounds(pts).pad(0.22), {
          duration: 0.65,
          maxZoom: cfg.defaultZoom || 14,
        });
      } else {
        leafletMapRef.current.flyTo(
          [activeTargetPoint.lat, activeTargetPoint.lng],
          cfg.defaultZoom || cityMeta.zoom,
          { duration: 0.6 }
        );
      }
    }
    setSvgZoom(1);
  };

  if (!cfg.enabled) {
    return (
      <div className="rounded-2xl border border-outline-variant/45 bg-surface-container-low p-6 text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-surface-container text-on-surface-variant flex items-center justify-center mx-auto">
          <Icon name="map" className="text-[20px]" />
        </div>
        <div className="text-xs font-extrabold text-on-surface">
          Interactive Map Temporarily Paused by Platform Admin
        </div>
        <p className="text-[11px] text-on-surface-variant">
          Companion neighborhood details and pre-approved public venues remain available in list view.
        </p>
      </div>
    );
  }

  const directionsHref = buildDirectionsUrl(
    activeTargetPoint,
    activeTargetPoint.label || activeCityKey,
    userCoords,
    cfg.provider === 'osm_standard' ? 'osm' : 'google'
  );

  // Quick SVG projection bounds for svg_offline fallback
  const svgBounds = useMemo(() => {
    const pts: GeoPoint[] = [
      ...companionPoints.map((c) => c.coords),
      ...venuePoints.map((v) => ({ lat: v.lat, lng: v.lng })),
      activeTargetPoint,
    ];
    const lats = pts.map((p) => p.lat);
    const lngs = pts.map((p) => p.lng);
    const minLat = Math.min(...lats) - 0.018;
    const maxLat = Math.max(...lats) + 0.018;
    const minLng = Math.min(...lngs) - 0.018;
    const maxLng = Math.max(...lngs) + 0.018;
    return { minLat, maxLat, minLng, maxLng };
  }, [companionPoints, venuePoints, activeTargetPoint]);

  const projectSvg = (pt: GeoPoint) => {
    const x =
      ((pt.lng - svgBounds.minLng) / Math.max(0.005, svgBounds.maxLng - svgBounds.minLng)) * 560 + 20;
    const y =
      360 -
      ((pt.lat - svgBounds.minLat) / Math.max(0.005, svgBounds.maxLat - svgBounds.minLat)) * 320;
    return { x: Math.max(24, Math.min(576, x)), y: Math.max(24, Math.min(356, y)) };
  };

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-outline-variant/50 bg-surface-container-low shadow-xs ${
        expanded ? 'fixed inset-3 sm:inset-6 z-50 h-auto shadow-2xl' : heightClassName
      }`}
    >
      {/* 1. Render Active Map Canvas */}
      {effectiveEngine === 'google' ? (
        googleSdkReady && cfg.googleMapsApiKey.trim() ? (
          <div ref={googleContainerRef} className="w-full h-full" />
        ) : (
          <iframe
            title={`Google Maps view of ${activeTargetPoint.label || activeCityKey}`}
            src={`https://maps.google.com/maps?q=${activeTargetPoint.lat},${activeTargetPoint.lng}&z=${cfg.defaultZoom || 14}&output=embed`}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )
      ) : effectiveEngine === 'svg' ? (
        <div className="relative w-full h-full bg-[#f4f0e7] dark:bg-[#191715] overflow-hidden">
          <svg
            viewBox="0 0 600 380"
            style={{ transform: `scale(${svgZoom})`, transformOrigin: 'center center' }}
            className="w-full h-full transition-transform duration-200"
            aria-label={`${activeCityKey} Privacy Vector Map`}
          >
            <rect width="600" height="380" className="fill-[#f3efe7] dark:fill-[#1d1a18]" />
            {[80, 160, 240, 320].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="600" y2={y} className="stroke-outline-variant/25" strokeWidth="1" />
            ))}
            {[120, 240, 360, 480].map((x) => (
              <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="380" className="stroke-outline-variant/25" strokeWidth="1" />
            ))}
            <path d="M 30 95 Q 230 55 370 155 T 575 110" className="stroke-[#dcd3c5] dark:stroke-[#38322e]" strokeWidth="10" fill="none" />
            <path d="M 60 320 Q 250 225 425 270 T 580 215" className="stroke-[#dcd3c5] dark:stroke-[#38322e]" strokeWidth="8" fill="none" />
            {showRings &&
              venuePoints.map((v) => {
                const { x, y } = projectSvg(v);
                return (
                  <circle
                    key={`ring-${v.id}`}
                    cx={x}
                    cy={y}
                    r={28}
                    className="fill-emerald-500/15 stroke-emerald-600/60"
                    strokeDasharray="4 4"
                  />
                );
              })}
            {showVenues &&
              venuePoints.map((v) => {
                const { x, y } = projectSvg(v);
                const selected = v.id === selectedVenueId || v.name === selectedVenueId;
                return (
                  <g key={`v-${v.id}`} onClick={() => onSelectVenue?.(v)} className="cursor-pointer">
                    <circle cx={x} cy={y} r={selected ? 8 : 6} fill={selected ? '#006860' : '#0f8377'} stroke="#fff" strokeWidth="2" />
                    <text x={x} y={y - 11} textAnchor="middle" className="fill-on-surface text-[9px] font-bold">
                      {v.name.slice(0, 18)}
                    </text>
                  </g>
                );
              })}
            {showCompanions &&
              companionPoints.map(({ companion, coords }) => {
                const { x, y } = projectSvg(coords);
                const selected = companion.id === selectedCompanionId;
                return (
                  <g key={`c-${companion.id}`} onClick={() => onSelectCompanion?.(companion)} className="cursor-pointer">
                    <circle cx={x} cy={y} r={selected ? 11 : 8} fill={selected ? '#a83223' : '#c94a38'} stroke="#fff" strokeWidth="2" />
                    <text x={x} y={y + 18} textAnchor="middle" className="fill-primary-ink text-[9px] font-extrabold">
                      {companion.name.split(' ')[0]} · ₹{companion.hourlyRate}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>
      ) : (
        <div ref={leafletContainerRef} className="sathi-leaflet-map w-full h-full" />
      )}

      {/* 2. Top-Left Map Info & Distance Estimator HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-14 z-10 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto px-3 py-1.5 rounded-xl bg-surface-container-lowest/92 dark:bg-[#1e1b19]/92 backdrop-blur-md border border-outline-variant/50 shadow-sm flex items-center gap-2 text-xs font-extrabold text-on-surface">
          <Icon name="radar" className="text-tertiary-ink text-[15px]" />
          <span>{city === 'All' ? 'All 6 Metro Hubs' : `${activeCityKey} Live Zone`}</span>
          {showCompanions && companionPoints.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-primary-fixed/70 text-primary-ink text-[10px] font-extrabold tabular-nums">
              {companionPoints.length} hosts
            </span>
          )}
          {showVenues && venuePoints.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-tertiary-fixed/70 text-on-tertiary-fixed text-[10px] font-extrabold tabular-nums">
              {venuePoints.length} venues
            </span>
          )}
        </div>

        {distanceInfo && (
          <div className="pointer-events-auto px-2.5 py-1.5 rounded-xl bg-surface-container-lowest/92 dark:bg-[#1e1b19]/92 backdrop-blur-md border border-outline-variant/50 shadow-sm flex items-center gap-1.5 text-[11px] font-bold text-on-surface">
            <Icon name="location_on" className="text-sky-600 dark:text-sky-400 text-[14px]" />
            <span className="tabular-nums">{distanceInfo.distanceLabel}</span>
            <span className="text-on-surface-variant font-medium">
              ({distanceInfo.etaLabel} from {distanceInfo.fromLabel})
            </span>
          </div>
        )}
      </div>

      {/* 3. Top-Right Interactive Map Controls (Zoom, GPS, Style, Layers, Expand) */}
      <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
        <div className="flex flex-col bg-surface-container-lowest/92 dark:bg-[#1e1b19]/92 backdrop-blur-md rounded-xl border border-outline-variant/50 shadow-sm overflow-hidden">
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => {
              if (effectiveEngine === 'svg') setSvgZoom((z) => Math.min(2.2, z + 0.25));
              else leafletMapRef.current?.zoomIn();
            }}
            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors text-sm font-extrabold border-b border-outline-variant/35"
          >
            +
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => {
              if (effectiveEngine === 'svg') setSvgZoom((z) => Math.max(0.75, z - 0.25));
              else leafletMapRef.current?.zoomOut();
            }}
            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors text-sm font-extrabold border-b border-outline-variant/35"
          >
            −
          </button>
          <button
            type="button"
            aria-label="Fit all markers in view"
            title="Fit city zone"
            onClick={handleResetBounds}
            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors border-b border-outline-variant/35"
          >
            <Icon name="explore" className="text-[15px] text-tertiary-ink" />
          </button>
          <button
            type="button"
            aria-label={expanded ? 'Exit expanded map' : 'Expand map'}
            title={expanded ? 'Collapse map' : 'Expand map'}
            onClick={() => setExpanded((p) => !p)}
            className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors"
          >
            <Icon name={expanded ? 'close' : 'open_in_new'} className="text-[14px]" />
          </button>
        </div>

        {cfg.enableUserLocation && (
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={gpsStatus === 'locating'}
            title="Measure real distance from your current GPS"
            className={`px-2.5 py-1.5 rounded-xl border shadow-sm text-[11px] font-extrabold backdrop-blur-md flex items-center gap-1.5 transition-colors ${
              gpsStatus === 'ready'
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-surface-container-lowest/92 dark:bg-[#1e1b19]/92 text-on-surface border-outline-variant/50 hover:border-primary'
            }`}
          >
            <Icon name="radar" className="text-[14px]" />
            <span>
              {gpsStatus === 'locating' ? 'Locating...' : gpsStatus === 'ready' ? 'GPS On' : 'Near Me'}
            </span>
          </button>
        )}
      </div>

      {/* 4. Bottom Floating Layer Switcher & Privacy + External Directions Bar */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-10 flex flex-wrap items-end justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {cfg.allowUserLayerSwitch && effectiveEngine !== 'svg' && (
            <div className="flex items-center gap-0.5 p-1 rounded-xl bg-surface-container-lowest/92 dark:bg-[#1e1b19]/92 backdrop-blur-md border border-outline-variant/50 shadow-sm">
              {[
                { id: undefined as MapServiceProvider | undefined, label: 'Auto' },
                { id: 'osm_standard' as MapServiceProvider, label: 'Street' },
                { id: 'esri_satellite' as MapServiceProvider, label: 'Satellite' },
              ].map((st) => {
                const active = styleOverride === st.id;
                return (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() => setStyleOverride(st.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition-colors ${
                      active
                        ? 'bg-primary text-white'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          )}

          {companions.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCompanions((p) => !p)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border shadow-sm backdrop-blur-md transition-colors ${
                showCompanions
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-container-lowest/90 text-on-surface-variant border-outline-variant/50'
              }`}
            >
              Hosts ({companionPoints.length})
            </button>
          )}

          {venuePoints.length > 0 && (
            <button
              type="button"
              onClick={() => setShowVenues((p) => !p)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border shadow-sm backdrop-blur-md transition-colors ${
                showVenues
                  ? 'bg-tertiary text-white border-tertiary'
                  : 'bg-surface-container-lowest/90 text-on-surface-variant border-outline-variant/50'
              }`}
            >
              Safe Venues ({venuePoints.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRings((p) => !p)}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border shadow-sm backdrop-blur-md transition-colors ${
              showRings
                ? 'bg-emerald-700 text-white border-emerald-600'
                : 'bg-surface-container-lowest/90 text-on-surface-variant border-outline-variant/50'
            }`}
          >
            Geofence
          </button>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {cfg.enableExternalDirections && (
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-xl bg-surface-container-lowest/95 dark:bg-[#1e1b19]/95 border border-outline-variant/55 text-[11px] font-extrabold text-primary-ink hover:border-primary shadow-sm flex items-center gap-1"
            >
              <Icon name="open_in_new" className="text-[13px]" />
              Directions
            </a>
          )}
        </div>
      </div>

      {/* Subtle GPS / Privacy Status Toast inside map if triggered */}
      {(gpsError || tileSpec.notice) && (
        <div className="absolute bottom-12 left-3 z-10 max-w-xs px-3 py-1.5 rounded-xl bg-amber-50/95 dark:bg-amber-950/95 border border-amber-300/70 text-[10px] font-bold text-amber-900 dark:text-amber-200 shadow-sm">
          {gpsError || tileSpec.notice}
        </div>
      )}
    </div>
  );
};
