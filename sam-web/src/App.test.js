import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./firebase', () => ({ firebaseConfigured: false, auth: null }));

test('shows a setup notice when public Firebase configuration is missing', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'SAM' })).toBeInTheDocument();
  expect(screen.getByText(/Demo ist noch nicht eingerichtet/)).toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
