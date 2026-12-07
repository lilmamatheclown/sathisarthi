import React, { useMemo, useState } from 'react';
import { CITY_HUBS } from '../../data/sathiData';
import {
  CURATED_SAFE_VENUES,
  filterPublicVenues,
  VENUE_CATEGORIES,
  VenueCategoryFilter,
} from '../../data/venuesData';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import { CityHub, Companion, MapConfig } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiInteractiveMap } from '../map/SathiInteractiveMap';
import { buildDirectionsUrl, resolveVenueCoords } from '../../data/geoCoordinates';

interface SafeVenuesDirectoryProps {
  companions: Companion[];
  initialCity?: CityHub | 'All';
  mapConfig?: MapConfig;
  onBookInCityAndActivity: (city: CityHub, activity: string) => void;
  onOpenProfile: (companion: Companion) => void;
}

export const SafeVenuesDirectory: React.FC<SafeVenuesDirectoryProps> = ({
  companions,
  initialCity = 'All',
  mapConfig,
  onBookInCityAndActivity,
  onOpenProfile,
}) => {
  const [cityFilter, setCityFilter] = useState<CityHub | 'All'>(initialCity);
  const [categoryFilter, setCategoryFilter] = useState<VenueCategoryFilter>('All');
  const [query, setQuery] = useState('');
  const [selectedVenueId, setSelectedVenueId] = useState<string>('');

  const visibleVenues = useMemo(
    () =>
      filterPublicVenues(CURATED_SAFE_VENUES, {
        city: cityFilter,
        category: categoryFilter,
        query,
      }),
    [cityFilter, categoryFilter, query]
  );

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-8">
      {/* Header Split */}
      <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-xs">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-tertiary-ink">
            Public-Only Hangout Spots · 100% Verified Districts
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-on-surface leading-tight">
            Safe Public Venues Directory Across India
          </h1>
          <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
            Every Yaarova meetup must take place at a bright, high-footfall public spot. Explore our
            trusted cafés, bookstores, cinema plazas, heritage bazaars, and reception lawns across
            6 Indian metro hubs before locking your slot.
          </p>
          <div className="relative max-w-md pt-1">
            <Icon
              name="search"
              className="absolute left-3.5 top-4 text-outline text-[18px] pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search venue, metro station, or neighborhood..."
              aria-label="Search curated safe public venues"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline-variant/50 bg-surface-container-low text-xs font-medium text-on-surface"
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-outline-variant/40 bg-surface-container-low aspect-[4/3] flex items-center justify-center">
          <SafeImage
            src={SATHI_VECTORS.safetyShield}
            alt="Illustration of verified public venue safety badge and cafe location check-in"
            fallbackText="Verified Public Venues"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* City & Category Interactive Controls */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCityFilter('All')}
            className={`sathi-press px-3.5 py-2 rounded-xl text-xs font-bold border min-h-[38px] ${
              cityFilter === 'All'
                ? 'bg-primary text-white border-primary'
                : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/45 hover:text-on-surface'
            }`}
          >
            All 6 Cities
          </button>
          {CITY_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setCityFilter(hub.id)}
              className={`sathi-press px-3.5 py-2 rounded-xl text-xs font-bold border min-h-[38px] ${
                cityFilter === hub.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/45 hover:text-on-surface'
              }`}
            >
              {hub.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {VENUE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`sathi-press px-3 py-1.5 rounded-xl text-xs font-bold border min-h-[36px] ${
                categoryFilter === cat
                  ? 'bg-tertiary text-white border-tertiary'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/35 hover:text-on-surface'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Safe Public Venues Map */}
      {visibleVenues.length > 0 && (
        <section className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-on-surface flex items-center gap-2">
                <Icon name="map" className="text-tertiary-ink text-[18px]" />
                Interactive Verified Public Venues Map
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                Tap any venue pin or card below to inspect metro distance, CCTV security perimeter, and live directions.
              </p>
            </div>
            {selectedVenueId && (
              <button
                type="button"
                onClick={() => setSelectedVenueId('')}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/40 text-[11px] font-bold text-on-surface"
              >
                Show All Pins
              </button>
            )}
          </div>
          <SathiInteractiveMap
            mode="venues"
            city={cityFilter}
            mapConfig={mapConfig}
            venues={visibleVenues}
            selectedVenueId={selectedVenueId || visibleVenues[0]?.id}
            onSelectVenue={(v) => setSelectedVenueId(v.id)}
            heightClassName="h-[340px] sm:h-[400px]"
          />
        </section>
      )}

      {/* Venues Grid */}
      {visibleVenues.length === 0 ? (
        <div className="rounded-3xl bg-surface-container-lowest border border-outline-variant/45 p-10 text-center space-y-3">
          <h2 className="text-base font-extrabold text-on-surface">
            No public venues matched your current filters
          </h2>
          <p className="text-xs text-on-surface-variant">
            Clear your search keyword or switch to All Cities to view every approved spot.
          </p>
          <button
            type="button"
            onClick={() => {
              setCityFilter('All');
              setCategoryFilter('All');
              setQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
          >
            Reset Venue Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleVenues.map((venue) => {
            const matchedHost = companions.find((c) => c.city === venue.city);
            const coords = resolveVenueCoords(venue);
            const isSelected = selectedVenueId === venue.id;
            return (
              <article
                key={venue.id}
                className={`sathi-card-interactive rounded-3xl bg-surface-container-lowest border p-5 flex flex-col justify-between gap-4 shadow-xs ${
                  isSelected
                    ? 'border-tertiary ring-2 ring-tertiary/25'
                    : 'border-outline-variant/45 hover:border-primary/45'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-tertiary-ink">
                      {venue.city} · {venue.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedVenueId(venue.id)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border transition-colors ${
                        isSelected
                          ? 'bg-tertiary text-white border-tertiary'
                          : 'bg-surface-container-low text-primary-ink border-outline-variant/40 hover:border-primary/50'
                      }`}
                    >
                      {isSelected ? 'Pinned ✓' : 'Pin on Map'}
                    </button>
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold text-on-surface leading-snug">
                      <button
                        type="button"
                        onClick={() => setSelectedVenueId(venue.id)}
                        className="text-left hover:text-primary-ink transition-colors"
                      >
                        {venue.name}
                      </button>
                    </h2>
                    <p className="text-xs font-semibold text-on-surface-variant mt-0.5">
                      {venue.area} · {venue.crowdLevel}
                    </p>
                  </div>

                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {venue.safetyHighlights}
                  </p>

                  <div className="pt-1 space-y-1 text-[11px] text-on-surface-variant border-t border-outline-variant/25">
                    <div className="flex items-center gap-1.5">
                      <Icon name="clock" className="text-tertiary-ink text-[14px]" />
                      <span className="font-mono tabular-nums">Safe Hours: {venue.bestHours}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Icon name="location_on" className="text-primary-ink text-[14px]" />
                      <span>{venue.metroOrLandmark}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between gap-2">
                  {matchedHost ? (
                    <button
                      type="button"
                      onClick={() => onOpenProfile(matchedHost)}
                      className="text-xs font-bold text-on-surface hover:text-primary-ink truncate text-left"
                    >
                      Host: {matchedHost.name} (₹{matchedHost.hourlyRate}/hr)
                    </button>
                  ) : (
                    <span className="text-[11px] text-on-surface-variant">Open for bookings</span>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={buildDirectionsUrl(coords, venue.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-xs font-bold text-on-surface whitespace-nowrap inline-flex items-center gap-1"
                    >
                      <Icon name="location_on" className="text-tertiary-ink text-[14px]" />
                      Directions
                    </a>
                    <button
                      type="button"
                      onClick={() => onBookInCityAndActivity(venue.city, venue.activityMatch)}
                      className="sathi-press px-3 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold whitespace-nowrap"
                    >
                      Plan Hangout →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
