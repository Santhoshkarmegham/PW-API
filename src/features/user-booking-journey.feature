Feature: User and booking API journey

  @api @user @post
  Scenario Outline: Create a user
    When I create user '<firstName>' '<lastName>' with email '<email>'
    Then the journey 'user' response status should be 201

    Examples:
      | firstName | lastName | email                    |
      | Alice     | Walker   | alice.walker@example.com |
      | David     | Jones    | david.jones@example.com  |

  @api @user @random
  Scenario: Create a user with randomized payload data
    When I create a user with randomized data
    Then the journey 'user' response status should be 201

  @api @user @get
  Scenario Outline: Search users
    When I search for users using '<searchText>'
    Then the journey 'users' response status should be 200

    Examples:
      | searchText |
      | Alice      |
      | example.com |

  @api @appointment @get
  Scenario Outline: Get appointments by customer and date
    When I get appointments for customer '<customerId>' on '<date>'
    Then the appointment 'list' response status should be 200

    Examples:
      | customerId | date       |
      | CUST-3001  | 2026-10-01 |
      | CUST-3002  | 2026-10-02 |

  @api @slot @get
  Scenario Outline: Get available slots
    When I get available slots for appointment '<appointmentId>' on '<date>'
    Then the journey 'slots' response status should be 200

    Examples:
      | appointmentId | date       |
      | APT-3001      | 2026-10-03 |
      | APT-3002      | 2026-10-04 |

  @api @booking @post
  Scenario Outline: Create a booking
    When I create a booking for user '<userId>' appointment '<appointmentId>' slot '<slotId>'
    Then the journey 'booking' response status should be 201

    Examples:
      | userId   | appointmentId | slotId   |
      | USER-101 | APT-3001      | SLOT-101 |
      | USER-102 | APT-3002      | SLOT-102 |

  @api @reserve @patch
  Scenario Outline: Reserve an existing booking
    When I reserve booking '<bookingId>' using reference '<reference>'
    Then the journey 'booking' response status should be 200

    Examples:
      | bookingId | reference |
      | BOOK-101  | REF-9001  |
      | BOOK-102  | REF-9002  |

  @api @negative
  Scenario Outline: Reject invalid user and booking requests - <inputType>
    When I trigger journey negative case '<inputType>'
    Then the journey error response status should be <status>

    Examples:
      | inputType      | status |
      | InvalidUser    | 400    |
      | MissingSearch  | 400    |
      | UnknownSlots   | 404    |
      | InvalidBooking | 400    |
      | UnknownBooking | 404    |
