export class AppointmentRequest {
  customerId = '';
  date = '';
  slot = '';
  reason = '';
}

export class UpdateAppointmentRequest {
  date = '';
  slot = '';
}

export class PatchAppointmentRequest {
  reason = '';
}
