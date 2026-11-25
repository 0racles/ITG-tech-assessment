import { request } from './helpers';

const VEHICLES_ENDPOINT = '/api/vehicles.json';

/**
 * Ensures a vehicle record has a non-empty price string so incomplete
 * detail payloads (e.g. missing or blank price) are excluded from display.
 *
 * @param {Object} vehicle
 * @return {boolean}
 */
function hasValidPrice(vehicle) {
  return typeof vehicle.price === 'string' && vehicle.price.trim().length > 0;
}

/**
 * Pull vehicles information from the primary endpoint and enrich each entry
 * with its detail payload.
 *
 * @return {Promise<Array.<vehicleSummaryPayload>>}
 */
export default async function getData() {
  // Primary list failure intentionally propagates so callers (e.g. useData) can render an error state
  const vehicles = await request(VEHICLES_ENDPOINT);

  if (!Array.isArray(vehicles)) {
    return [];
  }

  // Use Promise.allSettled so a single broken detail endpoint does not fail the entire list
  const detailResults = await Promise.allSettled(
    vehicles.map(async (vehicle) => {
      const details = await request(vehicle && vehicle.apiUrl);

      // Merge summary metadata (such as media and modelYear) with detail fields (price, description, meta)
      return {
        ...vehicle,
        ...details,
      };
    }),
  );

  return detailResults
    .filter((result) => result.status === 'fulfilled' && result.value && hasValidPrice(result.value))
    .map((result) => result.value);
}
