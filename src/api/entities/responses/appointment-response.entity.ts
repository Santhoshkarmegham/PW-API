export interface AppointmentResponse {
  id: string;
  customerId: string;
  date: string;
  slot: string;
  reason: string;
}

export interface AppointmentListResponse {
  appointments: AppointmentResponse[];
}

export interface AppointmentOperationResponse {
  message: string;
  id: string;
}
