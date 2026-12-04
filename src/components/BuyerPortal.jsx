import React from 'react';
import BuyerDashboard from './BuyerDashboard';

export default function BuyerPortal({ buyerEmail, buyerToken, companyName, onLogout }) {
  return (
    <BuyerDashboard
      buyerEmail={buyerEmail}
      buyerToken={buyerToken}
      companyName={companyName}
      onLogout={onLogout}
    />
  );
}
