export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

/** Response body of POST /booking. */
export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}

/** Response body of POST /auth. */
export interface AuthToken {
  token: string;
}
