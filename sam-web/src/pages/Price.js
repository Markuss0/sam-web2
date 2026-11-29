import React from 'react';
import './Price.css';
import PayPalButton from '../components/PayPalBtn';

function Price() {
  return (
    <div className="prices">
      <div className="price">
        <h2>BASIC</h2>
        <h1>0€/Monat</h1>
        <p>1 Stempelkarte</p>
      </div>
      <div className="price">
        <h2>STANDARD</h2>
        <h1>14,90€/Monat</h1>
        <p>Unbegrenzt viele Stempelkarten</p>
      </div>
      <div className="price">
        <h2>PREMIUM</h2>
        <h1>19,90€/Monat</h1>
        <p>Unbegrenzt viele Stempelkarten und 2 NFC-Stempel</p>
      </div>
      <PayPalButton />
    </div>
  );
}

export default Price;
