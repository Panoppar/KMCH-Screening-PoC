import { createContext, useContext, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface BookingInfo {
  /** Screening the booking comes from (sent to the booking system with the package code). */
  screeningId: string;
  /** Packages the system suggested, kept to compare suggestions with real bookings. */
  recommendedCodes: string[];
}

const BookingContext = createContext<BookingInfo | null>(null);

export function BookingProvider({ value, children }: { value: BookingInfo; children: ReactNode }) {
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

/** Returns a function that starts booking a package, or null when there is no stored screening. */
export function useBookPackage(): ((packageCode: string) => void) | null {
  const info = useContext(BookingContext);
  const navigate = useNavigate();
  if (!info) return null;
  return (packageCode: string) =>
    navigate('/booking', { state: { screeningId: info.screeningId, packageCode, recommendedCodes: info.recommendedCodes } });
}
