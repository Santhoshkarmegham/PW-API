import type { ApiRequestOptions, ApiResult, Headers } from '../../types/api.types';
import { RequestBuilder, type ApiClient } from '@bupa/playwright-core';
import { ApiContext } from '../core/api-context';
import { ApiResponseValidator } from '../core/api-response-validator';
import { IntegrationClient, type ApiDefinition } from '../definitions/integration-client';
import type { AuthRequest } from '../entities/requests/auth-request.entity';
import type { CreateCustomerRequest } from '../entities/requests/customer-request.entity';
import type { AuthResponse } from '../entities/responses/auth-response.entity';
import type { CreateCustomerResult } from '../entities/responses/customer-response.entity';
import { IntegrationData } from '../helpers/integration-data';
import type {
  AppointmentRequest,
  PatchAppointmentRequest,
  UpdateAppointmentRequest,
} from '../entities/requests/appointment-request.entity';
import type {
  AppointmentListResponse,
  AppointmentOperationResponse,
  AppointmentResponse,
} from '../entities/responses/appointment-response.entity';
import type {
  CreateBookingRequest,
  CreateUserRequest,
  ReserveBookingRequest,
} from '../entities/requests/user-booking-request.entity';
import type {
  BookingResponse,
  SlotListResponse,
  UserResponse,
  UserSearchResponse,
} from '../entities/responses/user-booking-response.entity';
import type { BaseErrorResponse } from '../entities/responses/base-error-response.entity';

/**
 * The single API POM for this integration. Add methods such as getAppointments(),
 * getSlots(), or cancelAppointment() here as the integration grows.
 */
export class IntegrationApiObject {
  constructor(
    private readonly apiClient: ApiClient,
    private readonly context: ApiContext,
    private readonly data: IntegrationData,
    private readonly validator: ApiResponseValidator,
  ) {}

  async generateToken(): Promise<ApiResult<AuthResponse>> {
    const payload = this.data.auth();
    const result = await this.execute<AuthRequest, AuthResponse>(
      IntegrationClient.auth.generateToken,
      {
        data: payload,
        headers: this.data.headers.standard('generate-token'),
        params: this.data.params.authentication(),
      },
    );
    this.validator.validateStatus(result.status, 200);
    this.validator.validatePropertyExists(result.body, 'access_token');
    this.validator.validateNotEmpty(result.body.access_token);
    this.context.setAccessToken(result.body.access_token);
    return result;
  }

  async generateTokenWithInvalidCredentials(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<AuthRequest, BaseErrorResponse>(IntegrationClient.auth.generateToken, {
      data: this.data.invalidAuth(),
      headers: this.data.headers.standard('invalid-token'),
      params: this.data.params.authentication(),
    });
  }

  async createCustomerWithValidData(
    includeAuthentication = true,
  ): Promise<ApiResult<CreateCustomerResult>> {
    const payload = this.data.validCustomer();
    const definition = includeAuthentication
      ? IntegrationClient.customer.create
      : IntegrationClient.customer.createWithoutAuth;
    return this.execute<CreateCustomerRequest, CreateCustomerResult>(
      definition,
      {
        data: payload,
        headers: this.data.headers.standard(
          includeAuthentication ? 'create-customer' : 'create-customer-no-auth',
        ),
        params: this.data.params.customer(
          includeAuthentication ? 'bdd' : 'negative-test',
        ),
      },
    );
  }

  async createCustomerWithInvalidData(): Promise<ApiResult<CreateCustomerResult>> {
    const payload = this.data.invalidCustomer();
    return this.execute<CreateCustomerRequest, CreateCustomerResult>(
      IntegrationClient.customer.create,
      {
        data: payload,
        headers: this.data.headers.standard('create-customer-invalid'),
        params: this.data.params.customer('negative-test'),
      },
    );
  }

  async createCustomerWithRandomData(): Promise<ApiResult<CreateCustomerResult>> {
    return this.execute<CreateCustomerRequest, CreateCustomerResult>(IntegrationClient.customer.create, {
      data: this.data.randomCustomer(),
      headers: this.data.headers.standard('create-random-customer'),
    });
  }

  async createCustomerWithInvalidEmail(): Promise<ApiResult<CreateCustomerResult>> {
    return this.execute<CreateCustomerRequest, CreateCustomerResult>(IntegrationClient.customer.create, {
      data: this.data.customerWithEmail('invalid-email'),
      headers: this.data.headers.standard('create-customer-invalid-email'),
    });
  }

  async createDuplicateCustomer(): Promise<ApiResult<CreateCustomerResult>> {
    return this.execute<CreateCustomerRequest, CreateCustomerResult>(IntegrationClient.customer.create, {
      data: this.data.customerWithEmail('duplicate@example.com'),
      headers: this.data.headers.standard('create-duplicate-customer'),
    });
  }

  async getAppointments(customerId: string, date: string): Promise<ApiResult<AppointmentListResponse>> {
    return this.execute<never, AppointmentListResponse>(IntegrationClient.appointment.getAll, {
      headers: this.data.headers.appointment('get-appointments'),
      params: this.data.params.appointments(customerId, date),
    });
  }

  async createAppointment(
    customerId: string,
    date: string,
    slot: string,
  ): Promise<ApiResult<AppointmentResponse>> {
    const payload = this.data.appointment(customerId, date, slot);
    return this.execute<AppointmentRequest, AppointmentResponse>(
      IntegrationClient.appointment.create,
      {
        data: payload,
        headers: this.data.headers.appointment('create-appointment'),
      },
    );
  }

  async createAppointmentFromForm(
    customerId: string,
    date: string,
    slot: string,
  ): Promise<ApiResult<AppointmentResponse>> {
    return this.execute<never, AppointmentResponse>(IntegrationClient.appointment.createFromForm, {
      form: this.data.appointmentForm(customerId, date, slot),
      headers: this.data.headers.appointment('create-appointment-form'),
    });
  }

  async updateAppointment(
    appointmentId: string,
    date: string,
    slot: string,
  ): Promise<ApiResult<AppointmentOperationResponse>> {
    const payload = this.data.updateAppointment(date, slot);
    return this.execute<UpdateAppointmentRequest, AppointmentOperationResponse>(
      IntegrationClient.appointment.update,
      {
        data: payload,
        params: this.data.params.appointmentById(appointmentId),
        headers: this.data.headers.appointment('update-appointment'),
      },
    );
  }

  async patchAppointment(
    appointmentId: string,
    reason: string,
  ): Promise<ApiResult<AppointmentOperationResponse>> {
    const payload = this.data.patchAppointment(reason);
    return this.execute<PatchAppointmentRequest, AppointmentOperationResponse>(
      IntegrationClient.appointment.patch,
      {
        data: payload,
        params: this.data.params.appointmentById(appointmentId),
        headers: this.data.headers.appointment('patch-appointment'),
      },
    );
  }

  async deleteAppointment(appointmentId: string): Promise<ApiResult<AppointmentOperationResponse>> {
    return this.execute<never, AppointmentOperationResponse>(IntegrationClient.appointment.delete, {
      params: this.data.params.appointmentById(appointmentId),
      headers: this.data.headers.appointment('delete-appointment'),
    });
  }

  async getAppointmentsWithoutAuth(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<never, BaseErrorResponse>(IntegrationClient.appointment.getAll, {
      params: this.data.params.appointments('CUST-NEGATIVE'),
      headers: this.data.headers.appointment('get-appointments-no-auth'),
      skipAuth: true,
    });
  }

  async createInvalidAppointment(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<AppointmentRequest, BaseErrorResponse>(IntegrationClient.appointment.create, {
      data: this.data.appointment('', '', ''),
      headers: this.data.headers.appointment('create-invalid-appointment'),
    });
  }

  async updateAppointmentWithoutId(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<UpdateAppointmentRequest, BaseErrorResponse>(IntegrationClient.appointment.update, {
      data: this.data.updateAppointment('2026-10-10', '10:00'),
      headers: this.data.headers.appointment('update-without-id'),
    });
  }

  async deleteUnknownAppointment(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<never, BaseErrorResponse>(IntegrationClient.appointment.delete, {
      params: this.data.params.appointmentById('UNKNOWN'),
      headers: this.data.headers.appointment('delete-unknown-appointment'),
    });
  }

  async createAppointmentWithMissingCustomer(): Promise<ApiResult<BaseErrorResponse>> {
    return this.createInvalidAppointment();
  }

  async createAppointmentWithInvalidDate(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<AppointmentRequest, BaseErrorResponse>(IntegrationClient.appointment.create, {
      data: this.data.appointment('CUST-1001', 'invalid-date', '10:00'),
      headers: this.data.headers.appointment('appointment-invalid-date'),
    });
  }

  async createAppointmentWithInvalidSlot(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<AppointmentRequest, BaseErrorResponse>(IntegrationClient.appointment.create, {
      data: this.data.appointment('CUST-1001', '2026-10-10', 'invalid-slot'),
      headers: this.data.headers.appointment('appointment-invalid-slot'),
    });
  }

  async updateUnknownAppointment(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<UpdateAppointmentRequest, BaseErrorResponse>(IntegrationClient.appointment.update, {
      data: this.data.updateAppointment('2026-10-10', '10:00'),
      params: this.data.params.appointmentById('UNKNOWN'),
      headers: this.data.headers.appointment('update-unknown-appointment'),
    });
  }

  async patchUnknownAppointment(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<PatchAppointmentRequest, BaseErrorResponse>(IntegrationClient.appointment.patch, {
      data: this.data.patchAppointment('Updated reason'),
      params: this.data.params.appointmentById('UNKNOWN'),
      headers: this.data.headers.appointment('patch-unknown-appointment'),
    });
  }

  async createUser(firstName: string, lastName: string, email: string): Promise<ApiResult<UserResponse>> {
    const payload = this.data.user(firstName, lastName, email);
    return this.execute<CreateUserRequest, UserResponse>(IntegrationClient.user.create, {
      data: payload,
      headers: this.data.headers.standard('create-user'),
    });
  }

  async createRandomUser(): Promise<ApiResult<UserResponse>> {
    const payload = this.data.randomUser();
    return this.execute<CreateUserRequest, UserResponse>(IntegrationClient.user.create, {
      data: payload,
      headers: this.data.headers.standard('create-random-user'),
    });
  }

  async searchUsers(searchText: string): Promise<ApiResult<UserSearchResponse>> {
    return this.execute<never, UserSearchResponse>(IntegrationClient.user.search, {
      params: this.data.params.userSearch(searchText),
      headers: this.data.headers.standard('search-users'),
    });
  }

  async getAvailableSlots(appointmentId: string, date: string): Promise<ApiResult<SlotListResponse>> {
    return this.execute<never, SlotListResponse>(IntegrationClient.slot.getAvailable, {
      params: this.data.params.availableSlots(appointmentId, date),
      headers: this.data.headers.appointment('get-available-slots'),
    });
  }

  async createBooking(
    userId: string,
    appointmentId: string,
    slotId: string,
  ): Promise<ApiResult<BookingResponse>> {
    const payload = this.data.booking(userId, appointmentId, slotId);
    return this.execute<CreateBookingRequest, BookingResponse>(IntegrationClient.booking.create, {
      data: payload,
      headers: this.data.headers.standard('create-booking'),
    });
  }

  async reserveBooking(
    bookingId: string,
    reference: string,
  ): Promise<ApiResult<BookingResponse>> {
    const payload = this.data.reservation(reference);
    return this.execute<ReserveBookingRequest, BookingResponse>(IntegrationClient.booking.reserve, {
      data: payload,
      params: this.data.params.bookingById(bookingId),
      headers: this.data.headers.standard('reserve-booking'),
    });
  }

  async createInvalidUser(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<CreateUserRequest, BaseErrorResponse>(IntegrationClient.user.create, {
      data: this.data.user('', '', 'not-an-email'),
      headers: this.data.headers.standard('create-invalid-user'),
    });
  }

  async searchUsersWithoutQuery(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<never, BaseErrorResponse>(IntegrationClient.user.search, {
      headers: this.data.headers.standard('search-without-query'),
    });
  }

  async getSlotsForUnknownAppointment(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<never, BaseErrorResponse>(IntegrationClient.slot.getAvailable, {
      params: this.data.params.availableSlots('UNKNOWN', '2026-10-10'),
      headers: this.data.headers.appointment('slots-unknown-appointment'),
    });
  }

  async createInvalidBooking(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<CreateBookingRequest, BaseErrorResponse>(IntegrationClient.booking.create, {
      data: this.data.booking('', '', ''),
      headers: this.data.headers.standard('create-invalid-booking'),
    });
  }

  async reserveUnknownBooking(): Promise<ApiResult<BaseErrorResponse>> {
    return this.execute<ReserveBookingRequest, BaseErrorResponse>(IntegrationClient.booking.reserve, {
      data: this.data.reservation('REF-UNKNOWN'),
      params: this.data.params.bookingById('UNKNOWN'),
      headers: this.data.headers.standard('reserve-unknown-booking'),
    });
  }

  /**
   * Converts the central endpoint definition into the enterprise RequestBuilder.
   * HTTP execution stays in the existing core apiClient; this class adds no client or fixture.
   */
  private async execute<TRequest, TResponse>(
    definition: ApiDefinition,
    options: ApiRequestOptions<TRequest> = {},
  ): Promise<ApiResult<TResponse>> {
    const builder = new RequestBuilder(definition.endpoint, definition.method)
      .withFailOnStatusCode(false);

    const headers: Headers = {
      ...(definition.contentType ? { 'Content-Type': definition.contentType } : {}),
      ...definition.headers,
      ...options.headers,
    };
    for (const [name, value] of Object.entries(headers)) {
      builder.withHeader(name, value);
    }

    const queryParams = { ...definition.params, ...options.params };
    if (Object.keys(queryParams).length > 0) builder.withQueryParams(queryParams);

    if (definition.requiresAuth && !options.skipAuth) {
      if (!this.context.accessToken) {
        throw new Error('Authentication required but the scenario access token is unavailable.');
      }
      builder.withBearerToken(this.context.accessToken);
    }

    if (options.form !== undefined) builder.withBody(options.form);
    else if (options.data !== undefined) builder.withBody(options.data);
    if (options.timeout !== undefined) builder.withTimeout(options.timeout);

    const response = await this.apiClient.execute(builder);
    const result: ApiResult<TResponse> = {
      status: response.status(),
      headers: response.headers(),
      body: await response.json<TResponse>(),
      rawResponse: response.raw(),
    };
    this.context.setLastResult(result);
    return result;
  }
}
