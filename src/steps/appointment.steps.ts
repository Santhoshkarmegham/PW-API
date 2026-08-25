import type { ApiResult } from '../types/api.types';
import type {
  AppointmentListResponse,
  AppointmentOperationResponse,
  AppointmentResponse,
} from '../api/entities/responses/appointment-response.entity';
import { When, Then } from '../../bdd.config';
import { ResponseSchemas } from '../api/entities/responses/response-schemas';

When(
  'I get appointments for customer {string} on {string}',
  async ({ integrationApi, apiContext }, customerId, date) => {
    await integrationApi.getAppointments(customerId, date);
  },
);

When(
  'I create an appointment for {string} on {string} at {string} using JSON',
  async ({ integrationApi, apiContext }, customerId, date, slot) => {
    await integrationApi.createAppointment(customerId, date, slot);
  },
);

When(
  'I create an appointment for {string} on {string} at {string} using form data',
  async ({ integrationApi, apiContext }, customerId, date, slot) => {
    await integrationApi.createAppointmentFromForm(customerId, date, slot);
  },
);

When(
  'I update appointment {string} to {string} at {string}',
  async ({ integrationApi, apiContext }, appointmentId, date, slot) => {
    await integrationApi.updateAppointment(appointmentId, date, slot);
  },
);

When(
  'I patch appointment {string} with reason {string}',
  async ({ integrationApi, apiContext }, appointmentId, reason) => {
    await integrationApi.patchAppointment(appointmentId, reason);
  },
);

When('I delete appointment {string}', async ({ integrationApi, apiContext }, appointmentId) => {
  await integrationApi.deleteAppointment(appointmentId);
});

Then(
  'the appointment {string} response status should be {int}',
  async ({ apiContext, responseValidator }, responseType, expectedStatus) => {
    const result = apiContext.getLastResult<unknown>();
    responseValidator.validateStatus(result.status, expectedStatus);

    if (responseType === 'list') {
      const body = result.body as AppointmentListResponse;
      responseValidator.validate(body, ResponseSchemas.appointmentList);
    } else if (responseType === 'appointment') {
      responseValidator.validate(result.body, ResponseSchemas.appointment);
    } else if (responseType === 'operation') {
      responseValidator.validate(result.body, ResponseSchemas.operation);
    } else {
      throw new Error(`Unknown appointment response type "${responseType}".`);
    }
  },
);

When('I trigger appointment negative case {string}', async ({ integrationApi }, inputType) => {
  if (inputType === 'NoAuth') await integrationApi.getAppointmentsWithoutAuth();
  else if (inputType === 'InvalidPayload') await integrationApi.createInvalidAppointment();
  else if (inputType === 'MissingCustomer') await integrationApi.createAppointmentWithMissingCustomer();
  else if (inputType === 'InvalidDate') await integrationApi.createAppointmentWithInvalidDate();
  else if (inputType === 'InvalidSlot') await integrationApi.createAppointmentWithInvalidSlot();
  else if (inputType === 'MissingId') await integrationApi.updateAppointmentWithoutId();
  else if (inputType === 'UpdateNotFound') await integrationApi.updateUnknownAppointment();
  else if (inputType === 'PatchNotFound') await integrationApi.patchUnknownAppointment();
  else if (inputType === 'NotFound') await integrationApi.deleteUnknownAppointment();
  else throw new Error(`Unknown appointment negative case "${inputType}".`);
});

Then('the appointment error response status should be {int}', async ({ apiContext, responseValidator }, status) => {
  const result = apiContext.getLastResult<unknown>();
  responseValidator.validateStatus(result.status, status);
  responseValidator.validateBaseErrorResponse(result.body);
});
