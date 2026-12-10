import type { Booking } from '../models/api/booking.model';
import type { ApiCredentialsData, BookingData, UsersData } from '../models/shared/test-data.model';
import type { CustomerInformation } from '../models/ui/customer.model';
import bookerApiCredentials from './api/bookerApiCredentials.json';
import booking from './api/booking.json';
import customer from './ui/customer.json';
import sauceDemoUsers from './ui/sauceDemoUsers.json';

/**
 * Typed access to the JSON test data (Playwright's equivalent of cy.fixture).
 *
 * Every loader returns a deep copy (structuredClone), so each test gets its own isolated
 * instance: a test that changes its data can never leak that change into another test.
 */
export const TestData = {
  apiCredentials: (): ApiCredentialsData => structuredClone(bookerApiCredentials),
  booking: (): BookingData => structuredClone(booking),
  customer: (): CustomerInformation => structuredClone(customer),
  sauceDemoUsers: (): UsersData => structuredClone(sauceDemoUsers),

  /** The booking from booking.json with its checkout date moved to `newCheckout`. */
  rescheduledBooking: (): Booking => {
    const { booking: original, newCheckout } = TestData.booking();
    return { ...original, bookingdates: { ...original.bookingdates, checkout: newCheckout } };
  },
};
