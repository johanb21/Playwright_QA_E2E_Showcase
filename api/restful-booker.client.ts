import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { AuthToken, Booking } from '../models/api/booking.model';
import type { Credentials } from '../models/shared/credentials.model';
import { ApiEndpoints, authCookie, HttpStatus, jsonHeaders } from '../utils/api';

/**
 * Action class for Restful-Booker: one method per endpoint the specs use.
 */
export class RestfulBookerClient {
  constructor(private readonly request: APIRequestContext) {}

  /** POST /auth */
  requestToken(credentials: Credentials): Promise<APIResponse> {
    return this.request.post(ApiEndpoints.auth, { headers: jsonHeaders, data: credentials });
  }

  /**
   * Requests an auth token and returns it. Fails if the API does not return a token.
   */
  async authenticate(credentials: Credentials): Promise<string> {
    const response = await this.requestToken(credentials);
    const body = (await response.json()) as Partial<AuthToken>;
    if (response.status() !== HttpStatus.Ok || !body.token) {
      throw new Error(`Authentication failed for "${credentials.username}" (${response.status()}): ${JSON.stringify(body)}`);
    }
    return body.token;
  }

  /** POST /booking. The response body is a CreatedBooking. */
  createBooking(booking: Booking): Promise<APIResponse> {
    return this.request.post(ApiEndpoints.bookings, { headers: jsonHeaders, data: booking });
  }

  /** GET /booking/:id. The response body is a Booking. */
  getBooking(id: number): Promise<APIResponse> {
    return this.request.get(ApiEndpoints.booking(id), { headers: jsonHeaders });
  }

  /** PUT /booking/:id. Without a token the request is sent unauthenticated (negative tests). */
  updateBooking(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(ApiEndpoints.booking(id), {
      headers: { ...jsonHeaders, ...(token ? authCookie(token) : {}) },
      data: booking,
    });
  }

  /** DELETE /booking/:id */
  deleteBooking(id: number, token: string): Promise<APIResponse> {
    return this.request.delete(ApiEndpoints.booking(id), { headers: authCookie(token) });
  }
}
