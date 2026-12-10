import type { Booking } from '../api/booking.model';
import type { Credentials } from './credentials.model';

/** Shape of test-data/api/bookerApiCredentials.json */
export interface ApiCredentialsData {
  admin: Credentials;
}

/** Shape of test-data/api/booking.json */
export interface BookingData {
  booking: Booking;
  newCheckout: string;
}

/** Shape of test-data/ui/sauceDemoUsers.json */
export interface UsersData {
  standard: Credentials;
  lockedOut: Credentials;
}
