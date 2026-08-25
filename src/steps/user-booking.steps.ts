import type { ApiResult } from '../types/api.types';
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
  async ({ integrationApi, apiContext }, firstName, lastName, email) => {
    await integrationApi.createUser(firstName, lastName, email);
  },
);

When('I create a user with randomized data', async ({ integrationApi }) => {
  await integrationApi.createRandomUser();
});

When('I search for users using {string}', async ({ integrationApi, apiContext }, searchText) => {
  await integrationApi.searchUsers(searchText);
});

When(
  'I get available slots for appointment {string} on {string}',
  async ({ integrationApi, apiContext }, appointmentId, date) => {
    await integrationApi.getAvailableSlots(appointmentId, date);
  },
);

When(
  'I create a booking for user {string} appointment {string} slot {string}',
  async ({ integrationApi, apiContext }, userId, appointmentId, slotId) => {
    await integrationApi.createBooking(userId, appointmentId, slotId);
  },
);

When(
  'I reserve booking {string} using reference {string}',
  async ({ integrationApi, apiContext }, bookingId, reference) => {
    await integrationApi.reserveBooking(bookingId, reference);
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

When('I trigger journey negative case {string}', async ({ integrationApi }, inputType) => {
  if (inputType === 'InvalidUser') await integrationApi.createInvalidUser();
  else if (inputType === 'MissingSearch') await integrationApi.searchUsersWithoutQuery();
  else if (inputType === 'UnknownSlots') await integrationApi.getSlotsForUnknownAppointment();
  else if (inputType === 'InvalidBooking') await integrationApi.createInvalidBooking();
  else if (inputType === 'UnknownBooking') await integrationApi.reserveUnknownBooking();
  else throw new Error(`Unknown journey negative case "${inputType}".`);
});

Then('the journey error response status should be {int}', async ({ apiContext, responseValidator }, status) => {
  const result = apiContext.getLastResult<unknown>();
  responseValidator.validateStatus(result.status, status);
  responseValidator.validateBaseErrorResponse(result.body);
});
