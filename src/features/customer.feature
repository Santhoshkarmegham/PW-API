Feature: Customer API

  Background:
    Given I have a valid access token

  @api @smoke
  Scenario Outline: Create a customer - <inputType>
    Given customer request data '<inputType>' is available
    When I send a request to create a customer '<inputType>'
    Then the create customer '<responseType>' response with status <status> should be valid

    Examples:
      | inputType   | responseType | status |
      | ValidData   | success      | 201    |
      | NoAuth      | error        | 401    |
      | InvalidData | error        | 400    |
