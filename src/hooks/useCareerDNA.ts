import { createContext, useContext } from 'react';
import type { CareerDNAContextValue } from '../context/CareerDNAContext';

export const CareerDNAContext = createContext<CareerDNAContextValue | null>(null);

export function useCareerDNA(): CareerDNAContextValue {
  const ctx = useContext(CareerDNAContext);
  if (!ctx) {
    throw new Error('useCareerDNA must be used within a CareerDNAProvider');
  }
  return ctx;
}
