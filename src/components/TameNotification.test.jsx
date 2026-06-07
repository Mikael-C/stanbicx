import { render, screen } from '@testing-library/react';
import React from 'react';
import { expect, test, describe } from 'vitest';
import TameNotification from './TameNotification';
import { SecurityProvider } from '../context/SecurityContext';

describe('TameNotification', () => {
  test('renders without crashing', () => {
    render(
      <SecurityProvider>
        <TameNotification />
      </SecurityProvider>
    );
    const container = document.querySelector('.fixed.bottom-4.right-4');
    expect(container).toBeInTheDocument();
  });
});
