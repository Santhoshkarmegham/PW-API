import type {
  BookingResponse,
  SlotListResponse,
  UserResponse,
  UserSearchResponse,
} from '../api/entities/responses/user-booking-response.entity';
import { When, Then } from '../../bdd.config';
import { ResponseSchemas } from '../api/entities/responses/response-schemas';

When(
  'I create user {string} {string} with email {string}',
  async ({ app }, firstName, lastName, email) => {
    await app.integrationApi.createUser(firstName, lastName, email);
  },
);

When('I create a user with randomized data', async ({ app }) => {
  await app.integrationApi.createRandomUser();
});

When('I search for users using {string}', async ({ app }, searchText) => {
  await app.integrationApi.searchUsers(searchText);
});

When(
  'I get available slots for appointment {string} on {string}',
  async ({ app }, appointmentId, date) => {
    await app.integrationApi.getAvailableSlots(appointmentId, date);
  },
);

When(
  'I create a booking for user {string} appointment {string} slot {string}',
  async ({ app }, userId, appointmentId, slotId) => {
    await app.integrationApi.createBooking(userId, appointmentId, slotId);
  },
);

When(
  'I reserve booking {string} using reference {string}',
  async ({ app }, bookingId, reference) => {
    await app.integrationApi.reserveBooking(bookingId, reference);
  },
);

Then(
  'the journey {string} response status should be {int}',
  async ({ apiContext, responseValidator }, responseType, expectedStatus) => {
    const result = apiContext.getLastResult<unknown>();
    responseValidator.validateStatus(result.status, expectedStatus);

    if (responseType === 'user') {
      responseValidator.validate(result.body, ResponseSchemas.user);
    } else if (responseType === 'users') {
      const body = result.body as UserSearchResponse;
      responseValidator.validate(body, ResponseSchemas.userSearch);
    } else if (responseType === 'slots') {
      const body = result.body as SlotListResponse;
      responseValidator.validate(body, ResponseSchemas.slotList);
    } else if (responseType === 'booking') {
      responseValidator.validate(result.body, ResponseSchemas.booking);
    } else {
      throw new Error(`Unknown journey response type "${responseType}".`);
    }
  },
);

When('I trigger journey negative case {string}', async ({ app }, inputType) => {
  if (inputType === 'InvalidUser') await app.integrationApi.createInvalidUser();
  else if (inputType === 'MissingSearch') await app.integrationApi.searchUsersWithoutQuery();
  else if (inputType === 'UnknownSlots') await app.integrationApi.getSlotsForUnknownAppointment();
  else if (inputType === 'InvalidBooking') await app.integrationApi.createInvalidBooking();
  else if (inputType === 'UnknownBooking') await app.integrationApi.reserveUnknownBooking();
  else throw new Error(`Unknown journey negative case "${inputType}".`);
});

Then('the journey error response status should be {int}', async ({ apiContext, responseValidator }, status) => {
  const result = apiContext.getLastResult<unknown>();
  responseValidator.validateStatus(result.status, status);
  responseValidator.validateBaseErrorResponse(result.body);
});
