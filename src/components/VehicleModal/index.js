import React, { useEffect, useRef } from 'react';
import './style.scss';

/**
 * Formats emissions metadata using the API's template string (e.g. "CO2 Emissions $value g/km")
 * when available, falling back cleanly if fields are missing.
 */
function formatEmissions(emissions) {
  if (!emissions || typeof emissions !== 'object') {
    return null;
  }

  const { template, value } = emissions;
  if (template && value !== undefined && value !== null) {
    return template.replace('$value', String(value));
  }

  return value !== undefined && value !== null ? String(value) : null;
}

/**
 * Accessible modal dialog displaying extended vehicle details and metadata.
 * Manages Escape-to-close, backdrop click, initial focus, and focus restoration.
 */
function VehicleModal({ vehicle, onClose }) {
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!vehicle) {
      return undefined;
    }

    // Capture the element that triggered the modal so focus returns cleanly on close
    previousFocusRef.current = document.activeElement;

    if (closeButtonRef.current) {
      closeButtonRef.current.focus();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;

      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [vehicle, onClose]);

  if (!vehicle) {
    return null;
  }

  const headingId = `vehicle-modal-title-${vehicle.id || 'detail'}`;
  const displayName = vehicle.name || vehicle.id || 'Vehicle';
  const primaryMedia = (vehicle.media && vehicle.media[0]) || {};
  const meta = vehicle.meta || {};
  const drivetrains = Array.isArray(meta.drivetrain) ? meta.drivetrain.join(', ') : null;
  const bodystyles = Array.isArray(meta.bodystyles) ? meta.bodystyles.join(', ') : null;
  const emissionsLabel = formatEmissions(meta.emissions);

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="vehicle-modal-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        className="vehicle-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        <div className="vehicle-modal__header">
          <h2 id={headingId} className="vehicle-modal__title">
            {displayName}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="vehicle-modal__close"
            onClick={onClose}
            aria-label={`Close ${displayName} details`}
          >
            &times;
          </button>
        </div>

        <div className="vehicle-modal__body">
          {primaryMedia.url && (
            <img
              src={primaryMedia.url}
              alt=""
              aria-hidden="true"
              className="vehicle-modal__image"
            />
          )}

          {vehicle.price && (
            <p className="vehicle-modal__price">{vehicle.price}</p>
          )}

          {vehicle.description && (
            <p className="vehicle-modal__description">{vehicle.description}</p>
          )}

          <dl className="vehicle-modal__specs">
            {vehicle.modelYear && (
            <div className="vehicle-modal__spec-row">
              <dt className="vehicle-modal__spec-term">Model Year</dt>
              <dd className="vehicle-modal__spec-value">{vehicle.modelYear}</dd>
            </div>
            )}

            {meta.passengers !== undefined && meta.passengers !== null && (
            <div className="vehicle-modal__spec-row">
              <dt className="vehicle-modal__spec-term">Passengers</dt>
              <dd className="vehicle-modal__spec-value">{meta.passengers}</dd>
            </div>
            )}

            {bodystyles && (
            <div className="vehicle-modal__spec-row">
              <dt className="vehicle-modal__spec-term">Body Styles</dt>
              <dd className="vehicle-modal__spec-value">{bodystyles}</dd>
            </div>
            )}

            {drivetrains && (
            <div className="vehicle-modal__spec-row">
              <dt className="vehicle-modal__spec-term">Drivetrain</dt>
              <dd className="vehicle-modal__spec-value">{drivetrains}</dd>
            </div>
            )}

            {emissionsLabel && (
            <div className="vehicle-modal__spec-row">
              <dt className="vehicle-modal__spec-term">Emissions</dt>
              <dd className="vehicle-modal__spec-value">{emissionsLabel}</dd>
            </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default VehicleModal;
