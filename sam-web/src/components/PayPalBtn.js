import React from 'react';

// No browser OAuth, provider secrets, or unverified subscription updates.
// Re-enable checkout only with authenticated server-side payment verification.
function PayPalButton() {
  return (
    <p role="status">
      Abonnements sind derzeit nicht verfügbar. Es werden keine Zahlungen gestartet.
    </p>
  );
}

export default PayPalButton;
