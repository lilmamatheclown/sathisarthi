import React, { useEffect, useState } from 'react';
import { sathiApi } from '../../api/client';
import { CITY_HUBS } from '../../data/sathiData';
import { CityHub, Companion, MapConfig, MapServiceProvider } from '../../types/sathi';
import { DEFAULT_MAP_CONFIG, MAP_PROVIDER_CATALOG } from '../../utils/marketplaceConfig';
import { SathiInlineLoader } from '../common/BrandLogo';
import { Icon } from '../common/Icon';
import { SathiSelect } from '../common/SathiSelect';
import { SathiInteractiveMap } from '../map/SathiInteractiveMap';

interface AdminMapPanelProps {
  companions: Companion[];
  onConfigSaved: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const AdminMapPanel: React.FC<AdminMapPanelProps> = ({
  companions,
  onConfigSaved,
  onToast,
}) => {
  const [config, setConfig] = useState<MapConfig>(DEFAULT_MAP_CONFIG);
  const [previewCity, setPreviewCity] = useState<CityHub>('Jaipur');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    sathiApi
      .getAdminMapConfig()
      .then((res) => setConfig({ ...DEFAULT_MAP_CONFIG, ...res.mapConfig }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const selectedMeta =
    MAP_PROVIDER_CATALOG.find((p) => p.id === config.provider) || MAP_PROVIDER_CATALOG[0];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await sathiApi.saveAdminMapConfig(config);
      setConfig({ ...DEFAULT_MAP_CONFIG, ...res.mapConfig });
      await onConfigSaved();
      onToast(`Live map service updated to ${selectedMeta.label}.`, 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save map settings.', 'terracotta');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 flex items-center justify-center">
        <SathiInlineLoader label="Loading map service configuration..." compact />
      </div>
    );
  }

  const cityCompanions = companions.filter(
    (c) => c.city === previewCity && c.status === 'approved'
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="xl:col-span-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-5 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="map" className="text-tertiary-ink text-[20px]" />
              Map Service Engine, Layers &amp; Geofence Controls
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Choose any map provider (OpenStreetMap, CARTO, Esri Satellite, Google Maps, Mapbox,
              MapTiler, Stadia, or Custom XYZ tiles) and control live map layers across the entire
              platform.
            </p>
          </div>
          <label
            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors ${
              config.enabled
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400/60 text-emerald-800 dark:text-emerald-200'
                : 'bg-error-container text-on-error-container border-error/40'
            }`}
          >
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="rounded text-emerald-600"
            />
            {config.enabled ? 'Maps Enabled' : 'Maps Paused'}
          </label>
        </div>

        {/* Provider Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Primary Map Service Provider
            </label>
            <SathiSelect
              ariaLabel="Primary Map Service Provider"
              value={config.provider}
              onChange={(val) => setConfig({ ...config, provider: val as MapServiceProvider })}
              options={MAP_PROVIDER_CATALOG.map((p) => ({
                value: p.id,
                label: p.label,
                sublabel: p.description,
                badge: p.pricingTier,
                icon: p.engine === 'google' ? 'language' : p.engine === 'svg' ? 'radar' : 'map',
                iconClassName: p.requiresKey ? 'text-amber-600 dark:text-amber-400' : 'text-tertiary-ink',
              }))}
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Dark Mode Map Provider
            </label>
            <SathiSelect
              ariaLabel="Dark Mode Map Service Provider"
              align="right"
              value={config.darkProvider}
              onChange={(val) => setConfig({ ...config, darkProvider: val as MapServiceProvider })}
              options={MAP_PROVIDER_CATALOG.map((p) => ({
                value: p.id,
                label: p.label,
                badge: p.pricingTier,
                icon: p.supportsDark ? 'dark_mode' : 'map',
                iconClassName: p.supportsDark ? 'text-amber-500' : 'text-on-surface-variant',
              }))}
            />
          </div>
        </div>

        {/* Provider Info Pill */}
        <div className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/40 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-on-surface flex items-center gap-2">
              <span>{selectedMeta.label}</span>
              <span className="px-2 py-0.5 rounded-md bg-tertiary-fixed/70 text-on-tertiary-fixed text-[10px] font-extrabold">
                {selectedMeta.pricingTier}
              </span>
            </div>
            <p className="text-[11px] text-on-surface-variant">{selectedMeta.description}</p>
          </div>
        </div>

        {/* Provider-Specific Keys & Endpoints */}
        {config.provider === 'google_maps' && (
          <div className="rounded-2xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50/50 dark:bg-amber-950/25 p-4 space-y-3">
            <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
              <Icon name="key" className="text-amber-600 dark:text-amber-400 text-[16px]" />
              Google Maps JS API / Live Embed Credentials
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Google Maps Browser API Key (Optional)
                </label>
                <input
                  type="text"
                  value={config.googleMapsApiKey}
                  onChange={(e) => setConfig({ ...config, googleMapsApiKey: e.target.value })}
                  placeholder="AIzaSy... (blank uses zero-key Embed)"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Google Cloud Map ID (Optional)
                </label>
                <input
                  type="text"
                  value={config.googleMapsMapId}
                  onChange={(e) => setConfig({ ...config, googleMapsMapId: e.target.value })}
                  placeholder="8e0a97af9386fef"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {config.provider === 'mapbox' && (
          <div className="rounded-2xl border border-sky-300/60 dark:border-sky-700/50 bg-sky-50/40 dark:bg-sky-950/25 p-4 space-y-3">
            <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
              <Icon name="key" className="text-sky-600 dark:text-sky-400 text-[16px]" />
              Mapbox Public Token &amp; Style
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Mapbox Access Token (pk.*)
                </label>
                <input
                  type="text"
                  value={config.mapboxAccessToken}
                  onChange={(e) => setConfig({ ...config, mapboxAccessToken: e.target.value })}
                  placeholder="pk.eyJ1..."
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Mapbox Style Path
                </label>
                <input
                  type="text"
                  value={config.mapboxStyle}
                  onChange={(e) => setConfig({ ...config, mapboxStyle: e.target.value })}
                  placeholder="mapbox/streets-v12"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {config.provider === 'maptiler' && (
          <div className="rounded-2xl border border-tertiary/40 bg-tertiary-fixed/20 p-4 space-y-3">
            <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
              <Icon name="key" className="text-tertiary-ink text-[16px]" />
              MapTiler Cloud API Key &amp; Style
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  MapTiler API Key
                </label>
                <input
                  type="text"
                  value={config.maptilerApiKey}
                  onChange={(e) => setConfig({ ...config, maptilerApiKey: e.target.value })}
                  placeholder="Your MapTiler key"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  MapTiler Map ID (streets-v2 / dataviz / satellite)
                </label>
                <input
                  type="text"
                  value={config.maptilerStyle}
                  onChange={(e) => setConfig({ ...config, maptilerStyle: e.target.value })}
                  placeholder="streets-v2"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {config.provider === 'stadia_maps' && (
          <div className="rounded-2xl border border-outline-variant/50 bg-surface-container-low p-4 space-y-2">
            <label className="block text-[10px] font-bold uppercase text-on-surface-variant">
              Stadia Maps API Key (Optional for localhost, required for production domain)
            </label>
            <input
              type="text"
              value={config.stadiaApiKey}
              onChange={(e) => setConfig({ ...config, stadiaApiKey: e.target.value })}
              placeholder="Stadia API key"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
            />
          </div>
        )}

        {config.provider === 'custom_xyz' && (
          <div className="rounded-2xl border border-primary/40 bg-primary-fixed/15 p-4 space-y-3">
            <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
              <Icon name="tune" className="text-primary-ink text-[16px]" />
              Custom XYZ Tile Server (Ola Maps, MapmyIndia, Geoapify, Thunderforest, Self-Hosted)
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                Light Tile URL Template (must contain {'{z}'}, {'{x}'}, {'{y}'})
              </label>
              <input
                type="text"
                value={config.customTileUrlTemplate}
                onChange={(e) => setConfig({ ...config, customTileUrlTemplate: e.target.value })}
                placeholder="https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Optional Dark Tile URL Template
                </label>
                <input
                  type="text"
                  value={config.customDarkTileUrlTemplate}
                  onChange={(e) =>
                    setConfig({ ...config, customDarkTileUrlTemplate: e.target.value })
                  }
                  placeholder="https://.../{z}/{x}/{y}.png"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Tile Attribution Label
                </label>
                <input
                  type="text"
                  value={config.customAttribution}
                  onChange={(e) => setConfig({ ...config, customAttribution: e.target.value })}
                  placeholder="© Custom Tiles / OpenStreetMap"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* Feature & Privacy Toggles */}
        <div className="space-y-2">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-on-surface-variant">
            Active Map Layers &amp; User Features
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { key: 'autoMatchTheme' as const, label: 'Auto Dark Mode Map' },
              { key: 'showCompanionsLayer' as const, label: 'Verified Host Pins' },
              { key: 'showSafeVenuesLayer' as const, label: 'Safe Venues Layer' },
              { key: 'showGeofenceRings' as const, label: 'Safety Perimeter Rings' },
              { key: 'showDistanceEstimator' as const, label: 'Distance & ETA' },
              { key: 'enableUserLocation' as const, label: 'Near Me (GPS)' },
              { key: 'enableExternalDirections' as const, label: 'Directions Button' },
              { key: 'allowUserLayerSwitch' as const, label: 'User Style Switch' },
            ].map((opt) => (
              <label
                key={opt.key}
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                  config[opt.key]
                    ? 'bg-tertiary-fixed/40 border-tertiary/40 text-on-tertiary-fixed'
                    : 'bg-surface-container-low border-outline-variant/40 text-on-surface-variant'
                }`}
              >
                <input
                  type="checkbox"
                  checked={config[opt.key]}
                  onChange={(e) => setConfig({ ...config, [opt.key]: e.target.checked })}
                  className="rounded text-tertiary"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Zoom & Privacy Radius Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
              Default City Zoom (4–18)
            </label>
            <input
              type="number"
              min={4}
              max={18}
              value={config.defaultZoom}
              onChange={(e) => setConfig({ ...config, defaultZoom: Number(e.target.value) })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
              Max Zoom Level (10–20)
            </label>
            <input
              type="number"
              min={10}
              max={20}
              value={config.maxZoom}
              onChange={(e) => setConfig({ ...config, maxZoom: Number(e.target.value) })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
              Privacy / Geofence Radius (m)
            </label>
            <input
              type="number"
              min={150}
              max={2500}
              step={50}
              value={config.privacyRadiusMeters}
              onChange={(e) =>
                setConfig({ ...config, privacyRadiusMeters: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
            Public Privacy Disclaimer Shown Below Maps
          </label>
          <input
            type="text"
            value={config.privacyBannerText}
            onChange={(e) => setConfig({ ...config, privacyBannerText: e.target.value })}
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/30">
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_MAP_CONFIG)}
            className="px-3.5 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/50 text-xs font-bold text-on-surface"
          >
            Reset to CARTO Default
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <Icon name="check_circle" filled className="text-[16px]" />
            <span>{saving ? 'Saving Map Config...' : 'Save Live Map Service'}</span>
          </button>
        </div>
      </form>

      {/* Right Column: Live Interactive Map Preview */}
      <div className="xl:col-span-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-on-surface flex items-center gap-1.5">
              <Icon name="radar" className="text-emerald-600 dark:text-emerald-400 text-[16px]" />
              Live Admin Map Preview ({previewCity})
            </h3>
            <p className="text-[11px] text-on-surface-variant">
              Test tiles, dark mode auto-switching, companion pins &amp; geofence radius before publishing.
            </p>
          </div>
          <div className="w-44">
            <SathiSelect
              ariaLabel="Preview City Hub"
              size="sm"
              align="right"
              value={previewCity}
              onChange={(val) => setPreviewCity(val as CityHub)}
              options={CITY_HUBS.map((h) => ({
                value: h.id,
                label: h.label,
                icon: 'location_city',
                iconClassName: 'text-tertiary-ink',
              }))}
            />
          </div>
        </div>

        <SathiInteractiveMap
          mode="admin_preview"
          city={previewCity}
          mapConfig={config}
          companions={cityCompanions}
          heightClassName="h-[460px] sm:h-[520px]"
        />

        <div className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/35 p-3.5 text-[11px] text-on-surface-variant flex items-start gap-2">
          <Icon name="info" className="text-primary-ink text-[15px] mt-0.5 shrink-0" />
          <span>
            Saving updates the map service across <strong>Discover Map View</strong>,{' '}
            <strong>Safe Public Venues Directory</strong>, <strong>Companion Profiles</strong>, and{' '}
            <strong>Live Meetup Geofence Check-In</strong> instantly without redeploying.
          </span>
        </div>
      </div>
    </div>
  );
};
