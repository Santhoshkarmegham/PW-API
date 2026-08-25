export type ResponseFieldType = 'string' | 'number' | 'boolean' | 'array';
export type ResponseSchema = Readonly<Record<string, ResponseFieldType>>;

/** Central runtime contracts for API response validation. */
export const ResponseSchemas = {
  auth: { access_token: 'string', token_type: 'string', expires_in: 'number' },
  customer: {
    id: 'string', firstName: 'string', lastName: 'string', email: 'string', createdAt: 'string',
  },
  baseError: { message: 'string' },
  appointment: {
    id: 'string', customerId: 'string', date: 'string', slot: 'string', reason: 'string',
  },
  appointmentList: { appointments: 'array' },
  operation: { message: 'string', id: 'string' },
  user: { id: 'string', firstName: 'string', lastName: 'string', email: 'string' },
  userSearch: { users: 'array' },
  slotList: { slots: 'array' },
  booking: {
    id: 'string', userId: 'string', appointmentId: 'string', slotId: 'string', status: 'string',
  },
} as const satisfies Record<string, ResponseSchema>;
