Feature: Authentication API

  @api @smoke
  Scenario: Generate access token using valid client credentials
    Given valid client credentials are configured
    When I request an access token
    Then the authentication response status should be 200
    And an access token should be returned
