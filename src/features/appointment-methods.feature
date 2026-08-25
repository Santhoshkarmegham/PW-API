Feature: Appointment API request methods

  @api @get
  Scenario Outline: GET appointments using headers and query parameters
    When I get appointments for customer '<customerId>' on '<date>'
    Then the appointment 'list' response status should be 200

    Examples:
      | customerId | date       |
      | CUST-1001  | 2026-09-01 |
      | CUST-1002  | 2026-09-02 |

  @api @post
  Scenario Outline: POST an appointment using a JSON payload and headers
    When I create an appointment for '<customerId>' on '<date>' at '<slot>' using JSON
    Then the appointment 'appointment' response status should be 201

    Examples:
      | customerId | date       | slot  |
      | CUST-1001  | 2026-09-03 | 09:00 |
      | CUST-1002  | 2026-09-04 | 14:30 |

  @api @form
  Scenario Outline: POST an appointment using form data and headers
    When I create an appointment for '<customerId>' on '<date>' at '<slot>' using form data
    Then the appointment 'appointment' response status should be 201

    Examples:
      | customerId | date       | slot  |
      | CUST-2001  | 2026-09-05 | 10:00 |
      | CUST-2002  | 2026-09-06 | 15:00 |

  @api @put
  Scenario Outline: PUT an appointment using payload, params, and headers
    When I update appointment '<appointmentId>' to '<date>' at '<slot>'
    Then the appointment 'operation' response status should be 200

    Examples:
      | appointmentId | date       | slot  |
      | APT-1001      | 2026-09-07 | 11:00 |
      | APT-1002      | 2026-09-08 | 16:00 |

  @api @patch
  Scenario Outline: PATCH selected appointment data using params and headers
    When I patch appointment '<appointmentId>' with reason '<reason>'
    Then the appointment 'operation' response status should be 200

    Examples:
      | appointmentId | reason             |
      | APT-1001      | Follow-up visit    |
      | APT-1002      | Prescription review |

  @api @delete
  Scenario Outline: DELETE an appointment using params and headers
    When I delete appointment '<appointmentId>'
    Then the appointment 'operation' response status should be 200

    Examples:
      | appointmentId |
      | APT-1001      |
      | APT-1002      |

  @api @negative
  Scenario Outline: Reject invalid appointment requests - <inputType>
    When I trigger appointment negative case '<inputType>'
    Then the appointment error response status should be <status>

    Examples:
      | inputType      | status |
      | NoAuth         | 401    |
      | InvalidPayload | 400    |
      | MissingCustomer | 400   |
      | InvalidDate    | 400    |
      | InvalidSlot    | 400    |
      | MissingId      | 400    |
      | UpdateNotFound | 404    |
      | PatchNotFound  | 404    |
      | NotFound       | 404    |
