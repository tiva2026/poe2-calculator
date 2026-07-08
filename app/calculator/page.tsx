import type { Metadata } from 'next';
import { Suspense } from 'react';
import CalculatorClient from './CalculatorClient';

export const metadata: Metadata = {
  title: 'PoE2 Build Calculator | DPS & Defense Tool',
  description: 'Calculate your Path of Exile 2 build DPS, defense, passive tree, and gear. Free interactive calculator with real-time results.',
};

export default function CalculatorPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-4xl mb-4">⚔️</div>
          <div style={{ color: '#c8a96e' }}>Loading Calculator...</div>
        </div>
      </div>
    }>
      <CalculatorClient />
    </Suspense>
  );
}
