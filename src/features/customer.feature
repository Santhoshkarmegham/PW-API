Feature: Customer API

  Background:
    Given I have a valid access token

  @api @smoke
  Scenario: Create a customer
    When I send a request to create a customer
    Then the API response status should be 201
    And the customer should be created successfully
