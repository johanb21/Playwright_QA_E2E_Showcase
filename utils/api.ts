//Setting up Restul-Booker API context.

export enum HttpStatus {
  Ok = 200,
  Created = 201,
  Forbidden = 403,
  NotFound = 404,
}

export const ApiEndpoints = {
  auth: '/auth',
  bookings: '/booking',
  booking: (id: number): string => `/booking/${id}`,
} as const;

export const jsonHeaders = { Accept: 'application/json' } as const;

export const authCookie = (token: string): Record<string, string> => ({ Cookie: `token=${token}` });
