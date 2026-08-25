export interface UserResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface UserSearchResponse {
  users: UserResponse[];
}

export interface SlotResponse {
  id: string;
  appointmentId: string;
  time: string;
  available: boolean;
}

export interface SlotListResponse {
  slots: SlotResponse[];
}

export interface BookingResponse {
  id: string;
  userId: string;
  appointmentId: string;
  slotId: string;
  status: string;
}
