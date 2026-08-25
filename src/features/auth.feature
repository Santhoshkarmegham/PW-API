Feature: Authentication API

  @api @smoke
  Scenario: Generate access token using valid client credentials
    Given valid authentication request data is available
    When I request an access token
    Then the authentication response should be valid


