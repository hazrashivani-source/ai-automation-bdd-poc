Feature: Login

  Scenario: Successful login
    Given user is on login page
    When user enters valid credentials
    Then user should see dashboard
    And user should see logout option
