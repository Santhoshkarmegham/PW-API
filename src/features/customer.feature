Feature: Customer API

  @api @smoke
  Scenario Outline: Create a customer - <inputType>
    Given customer request data '<inputType>' is available
    When I send a request to create a customer '<inputType>'
    Then the create customer '<responseType>' response with status <status> should be valid

    Examples:
      | inputType   | responseType | status |
      | ValidData         | success | 201 |
      | ValidRandom       | success | 201 |
      | NoAuth            | error   | 401 |
      | MissingEmail      | error   | 400 |
      | InvalidEmail      | error   | 400 |
      | DuplicateCustomer | error   | 409 |
