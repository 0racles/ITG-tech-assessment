import { useState, useEffect } from 'react';
import getData from '../../api';

/**
 * Fetches catalogue data once on mount and guards state updates so
 * slow/late responses cannot update state after unmount.
 */
export default function useData() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    getData()
      .then((response) => {
        if (isActive) {
          setVehicles(response);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err);
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  return [
    loading,
    error,
    vehicles,
  ];
}
