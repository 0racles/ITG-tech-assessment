import React from 'react';
import useData from './useData';
import './style.scss';

/**
 * Renders the vehicle catalogue list.
 * All network fetching is delegated to `useData` -> `getData` so this component
 * remains purely presentational and focused on UI states and accessibility.
 */
export default function VehicleList() {
  const [loading, error, vehicles] = useData();

  if (loading) {
    return (
      <div data-testid="loading" role="status" aria-live="polite">
        Loading vehicles...
      </div>
    );
  }

  if (error) {
    return (
      <div data-testid="error" role="alert">
        {error}
      </div>
    );
  }

  // Fallback for valid responses that filter down to zero priced vehicles
  if (!Array.isArray(vehicles) || vehicles.length === 0) {
    return (
      <div data-testid="results" className="vehicle-list vehicle-list--empty">
        <p className="vehicle-list__empty-message">No vehicles available.</p>
      </div>
    );
  }

  return (
    <div data-testid="results" className="vehicle-list">
      <ul className="vehicle-list__items">
        {vehicles.map((vehicle) => {
          // Memoizing Derived Card Data like primaryMedia and displayName using useMemo was considered, however,
          // since it does not involve expensive data transformation, i considered its impact on performance to be negligible
          const primaryMedia = (vehicle.media && vehicle.media[0]) || {};
          const displayName = vehicle.name || (vehicle.id ? vehicle.id.toUpperCase() : 'Vehicle');

          return (
            <li key={vehicle.id || vehicle.apiUrl} className="vehicle-list__item">
              <article className="vehicle-card">
                <div className="vehicle-card__media">
                  {primaryMedia.url && (
                    <img
                      src={primaryMedia.url}
                      alt=""
                      className="vehicle-card__image"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="vehicle-card__body">
                  <h2 className="vehicle-card__title">{displayName}</h2>
                  <p className="vehicle-card__price">
                    From
                    {' '}
                    {vehicle.price}
                  </p>
                  {vehicle.description && (
                    <p className="vehicle-card__description">{vehicle.description}</p>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
