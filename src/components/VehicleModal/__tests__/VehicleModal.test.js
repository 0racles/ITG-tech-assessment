// Queries elements by role and accessible name (`getByRole`) to verify they are
// exposed in the accessibility tree for assistive technologies.
// Uses standard Jest assertions since `@testing-library/jest-dom` is not configured,
// and `fireEvent` rather than `@testing-library/user-event` to avoid adding new dependencies.

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import VehicleList from '../../VehicleList';
import useData from '../../VehicleList/useData';

jest.mock('../../VehicleList/useData');

const mockVehicles = [
  {
    id: 'fpace',
    name: 'F-PACE',
    modelYear: 'k17',
    price: '£40,000',
    description: "Jaguar's luxury performance SUV.",
    media: [{ name: 'vehicle', url: '/images/16x9/fpace_k17.jpg' }],
    meta: {
      passengers: 5,
      drivetrain: ['AWD', 'RWD'],
      bodystyles: ['SUV'],
      emissions: {
        template: 'CO2 Emissions $value g/km',
        value: 100,
      },
    },
  },
];

describe('VehicleList Modal Accessibility', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('opens an accessible dialog with vehicle details on card click and restores focus on Escape', () => {
    useData.mockReturnValue([false, '', mockVehicles]);

    render(<VehicleList />);

    const cardButton = screen.getByRole('button', { name: /f-PACE, £40,000 — View vehicle details/i });
    cardButton.focus();
    fireEvent.click(cardButton);

    const dialog = screen.getByRole('dialog', { name: /f-pace/i });
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');

    expect(screen.getByText(/CO2 Emissions 100 g\/km/i)).not.toBeNull();
    expect(screen.getByText(/AWD, RWD/i)).not.toBeNull();

    const closeButton = screen.getByRole('button', { name: /close f-pace details/i });
    expect(document.activeElement).toBe(closeButton);

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(cardButton);
  });
});
