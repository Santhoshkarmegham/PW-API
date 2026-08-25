export class CreateUserRequest {
  firstName = '';
  lastName = '';
  email = '';
}

export class CreateBookingRequest {
  userId = '';
  appointmentId = '';
  slotId = '';
}

export class ReserveBookingRequest {
  reservationReference = '';
}
