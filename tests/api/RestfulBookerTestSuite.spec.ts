import { expect, test } from '../../fixtures';
import type { AuthToken, Booking, CreatedBooking } from '../../models/api/booking.model';
import type { Credentials } from '../../models/shared/credentials.model';
import { TestData } from '../../test-data';
import { HttpStatus } from '../../utils/api';

test.describe('Restful-Booker API Test Suite', () => {
  let admin: Credentials;
  let booking: Booking;
  let rescheduledBooking: Booking;
  let createdBookingIds: number[];

  test.beforeEach(() => {
    //Initializing variables and isolated copies of the test data.
    createdBookingIds = [];
    admin = TestData.apiCredentials().admin;
    booking = TestData.booking().booking;
    rescheduledBooking = TestData.rescheduledBooking();
  });

  test('should successfully authenticate and generate an auth token', async ({ bookerApi }) => {
    const response = await bookerApi.requestToken(admin);
    const body = (await response.json()) as AuthToken;

    //Checking for 200
    expect(response.status(), 'status').toBe(HttpStatus.Ok);
    expect(typeof body.token, 'token type').toBe('string');
    expect(body.token, 'token').not.toHaveLength(0);
  });

  test('should create a Booking entry via POST API', async ({ bookerApi }) => {
    const response = await bookerApi.createBooking(booking);
    const body = (await response.json()) as CreatedBooking;
    createdBookingIds.push(body.bookingid);

    expect(response.status(), 'status').toBe(HttpStatus.Ok);
    expect(typeof body.bookingid, 'bookingid type').toBe('number');
    expect(body.bookingid, 'bookingid').toBeGreaterThan(0);
    expect(body.booking, 'booking obj').toEqual(booking);
  });

  test.describe('given an existing booking', () => {
    let bookingId: number;

    test.beforeEach(async ({ bookerApi }) => {
      //Initializing a Booking entry for each test to avoid dependency.
      const response = await bookerApi.createBooking(booking);
      expect(response.status(), 'create status').toBe(HttpStatus.Ok);
      bookingId = ((await response.json()) as CreatedBooking).bookingid;
      createdBookingIds.push(bookingId);
    });

    test('should retrieve the Booking entry previously created via GET API', async ({ bookerApi }) => {
      const response = await bookerApi.getBooking(bookingId);

      expect(response.status(), 'status').toBe(HttpStatus.Ok);
      expect(await response.json(), 'booking obj').toEqual(booking);
    });

    test('should update the Booking\'s checkout date via PUT API', async ({ bookerApi }) => {
      const token = await bookerApi.authenticate(admin);
      const updateResponse = await bookerApi.updateBooking(bookingId, rescheduledBooking, token);
      const updatedBooking = (await updateResponse.json()) as Booking;

      //Validating update data.
      expect(updateResponse.status(), 'status').toBe(HttpStatus.Ok);
      expect(updatedBooking, 'updated booking obj').toEqual(rescheduledBooking);
      expect(updatedBooking.bookingdates.checkout, 'updated checkout date').toBe(rescheduledBooking.bookingdates.checkout);

      //Validating that the update is persisted.
      const getResponse = await bookerApi.getBooking(bookingId);
      const persistedBooking = (await getResponse.json()) as Booking;
      expect(getResponse.status(), 'get status').toBe(HttpStatus.Ok);
      expect(persistedBooking.bookingdates.checkout, 'updated checkout date').toBe(rescheduledBooking.bookingdates.checkout);
      expect(persistedBooking, 'updated booking obj').toEqual(rescheduledBooking);
    });

    test('should return an error code when updating without a valid token (Negative Test Case)', async ({ bookerApi }) => {
      const updateResponse = await bookerApi.updateBooking(bookingId, rescheduledBooking);
      //Checking for 403
      expect(updateResponse.status(), 'status').toBe(HttpStatus.Forbidden);

      //Validating that the update was not persisted on error.
      const getResponse = await bookerApi.getBooking(bookingId);
      const notUpdatedBooking = (await getResponse.json()) as Booking;
      expect(notUpdatedBooking, 'booking obj').toEqual(booking);
      expect(notUpdatedBooking.bookingdates.checkout, 'checkout date').toBe(booking.bookingdates.checkout);
    });

    test('should delete the Booking entry via DELETE API', async ({ bookerApi }) => {
      const token = await bookerApi.authenticate(admin);
      const deleteResponse = await bookerApi.deleteBooking(bookingId, token);
      //Checking for 201
      expect(deleteResponse.status(), 'delete status').toBe(HttpStatus.Created);

      //Checking for 404, validating deleted data is no longer persisted.
      const getResponse = await bookerApi.getBooking(bookingId);
      expect(getResponse.status(), 'get status').toBe(HttpStatus.NotFound);
    });
  });

  //Disposal of created test data.
  test.afterEach(async ({ bookerApi }) => {
    //Fail first approach, exiting if created data is already disposed.
    if (createdBookingIds.length === 0) {
      return;
    }
    const token = await bookerApi.authenticate(admin);
    await Promise.all(createdBookingIds.map((id) => bookerApi.deleteBooking(id, token)));
  });
});
