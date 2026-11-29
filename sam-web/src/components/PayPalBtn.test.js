import { render, screen } from '@testing-library/react';
import PayPalButton from './PayPalBtn';

test('keeps checkout disabled without starting a payment', () => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn();
  try {
    render(<PayPalButton />);
    expect(screen.getByRole('status')).toHaveTextContent('Abonnements sind derzeit nicht verfügbar');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  } finally {
    global.fetch = originalFetch;
  }
});
