import fs from 'node:fs';
import path from 'node:path';
import type { EnvironmentConfig } from '../../config/config-loader';
import type { Headers, QueryParams, QueryValue } from '../../types/api.types';
import { AppointmentRequest, PatchAppointmentRequest, UpdateAppointmentRequest } from '../entities/requests/appointment-request.entity';
import { AuthRequest } from '../entities/requests/auth-request.entity';
import { CreateCustomerRequest } from '../entities/requests/customer-request.entity';
import { CreateBookingRequest, CreateUserRequest, ReserveBookingRequest } from '../entities/requests/user-booking-request.entity';
import { CommonUtilities } from '../../utils/common-utilities';

interface CustomerTestData {
  createCustomer: CreateCustomerRequest;
}

class HeaderData {
  standard(reference: string, extra: Headers = {}): Headers {
    return { 'X-Request-Reference': reference, ...extra };
  }

  appointment(reference: string, channel = 'bdd'): Headers {
    return this.standard(reference, { 'X-Channel': channel });
  }

  value(name: string, value: string): Headers {
    return { [name]: value };
  }
}

class ParamData {
  authentication(grantType = 'client_credentials'): QueryParams { return { type: grantType }; }
  customer(source = 'bdd'): QueryParams { return { source }; }
  appointments(customerId: string, date?: string): QueryParams {
    return { customerId, ...(date ? { date } : {}) };
  }
  appointmentById(appointmentId: string): QueryParams { return { appointmentId }; }
  userSearch(query: string): QueryParams { return { query }; }
  availableSlots(appointmentId: string, date: string): QueryParams {
    return { appointmentId, date, available: true };
  }
  bookingById(bookingId: string): QueryParams { return { bookingId }; }
  value(name: string, value: QueryValue): QueryParams { return { [name]: value }; }
}

/** One place for payloads, form values, headers, params, config, and JSON test data. */
export class IntegrationData {
  readonly headers = new HeaderData();
  readonly params = new ParamData();
  readonly random = new CommonUtilities();

  constructor(
    private readonly config: Readonly<EnvironmentConfig>,
    private readonly environment = process.env.ENV ?? 'smoke',
  ) {}

  auth(): AuthRequest {
    const request = new AuthRequest();
    request.clientId = this.config.clientId;
    request.clientSecret = this.config.clientSecret;
    return request;
  }

  invalidAuth(): AuthRequest {
    const request = new AuthRequest();
    request.clientId = 'invalid-client';
    request.clientSecret = 'invalid-secret';
    return request;
  }

  validCustomer(): CreateCustomerRequest {
    const data = this.loadJson<CustomerTestData>('customer.json');
    const request = new CreateCustomerRequest();
    request.firstName = data.createCustomer.firstName;
    request.lastName = data.createCustomer.lastName;
    request.email = data.createCustomer.email;
    return request;
  }

  invalidCustomer(): CreateCustomerRequest {
    const request = this.validCustomer();
    request.email = '';
    return request;
  }

  customerWithEmail(email: string): CreateCustomerRequest {
    const request = this.validCustomer();
    request.email = email;
    return request;
  }

  randomCustomer(): CreateCustomerRequest {
    const request = new CreateCustomerRequest();
    request.firstName = `Customer${this.random.randomString(5)}`;
    request.lastName = `Test${this.random.randomString(5)}`;
    request.email = this.random.randomEmail('customer');
    return request;
  }

  appointment(customerId: string, date: string, slot: string): AppointmentRequest {
    const request = new AppointmentRequest();
    request.customerId = customerId;
    request.date = date;
    request.slot = slot;
    request.reason = 'General consultation';
    return request;
  }

  updateAppointment(date: string, slot: string): UpdateAppointmentRequest {
    const request = new UpdateAppointmentRequest();
    request.date = date;
    request.slot = slot;
    return request;
  }

  patchAppointment(reason: string): PatchAppointmentRequest {
    const request = new PatchAppointmentRequest();
    request.reason = reason;
    return request;
  }

  appointmentForm(customerId: string, date: string, slot: string): Record<string, string> {
    return { customerId, date, slot, reason: 'Form booking' };
  }

  user(firstName: string, lastName: string, email: string): CreateUserRequest {
    const request = new CreateUserRequest();
    request.firstName = firstName;
    request.lastName = lastName;
    request.email = email;
    return request;
  }

  randomUser(): CreateUserRequest {
    const request = new CreateUserRequest();
    request.firstName = `Test${this.random.randomString(6)}`;
    request.lastName = `User${this.random.randomString(6)}`;
    request.email = this.random.randomEmail('user');
    return request;
  }

  randomAppointment(customerId = `CUST-${this.random.randomNumber(1000, 9999)}`): AppointmentRequest {
    const request = new AppointmentRequest();
    request.customerId = customerId;
    request.date = this.random.randomDate(1, 30);
    request.slot = this.random.randomTime(8, 17);
    request.reason = `Test-${this.random.randomString(8, true)}`;
    return request;
  }

  booking(userId: string, appointmentId: string, slotId: string): CreateBookingRequest {
    const request = new CreateBookingRequest();
    request.userId = userId;
    request.appointmentId = appointmentId;
    request.slotId = slotId;
    return request;
  }

  reservation(reference: string): ReserveBookingRequest {
    const request = new ReserveBookingRequest();
    request.reservationReference = reference;
    return request;
  }

  private loadJson<T>(fileName: string): T {
    const file = path.resolve(process.cwd(), 'src', 'test-data', this.environment, fileName);
    if (!fs.existsSync(file)) throw new Error(`Test data file was not found: ${file}`);
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
  }
}
