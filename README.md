# Playwright-BDD API framework

A scenario-scoped API automation framework that reuses the application's existing core `apiClient` and `RequestBuilder`. It does not create or replace an API client fixture.

## Architecture

```text
Feature -> Step -> Integration API Object -> Integration Data -> Typed Entity
                                   |                  |
                                   v                  v
                     Integration Registry -> RequestBuilder
                                                   |
                                                   v
                                  existing apiClient.execute()
                                                   |
                                                   v
                                        Response Validator / Context
```

## Run locally

```bash
npm install
ENV=smoke npm test
```

Override secrets and logging without editing JSON:

```bash
ENV=uat CLIENT_ID=... CLIENT_SECRET=... API_USERNAME=... API_PASSWORD=... API_LOG_LEVEL=error npm test
```

`API_LOG_LEVEL` accepts `full`, `error`, or `none`. Environment variables override values from the selected JSON configuration.

The smoke environment starts `scripts/mock-api.cjs`; no real secrets or remote service are required. To target a real environment, replace placeholder values in `src/config/uat.json` (or add another environment JSON) and run:

```bash
ENV=uat npm test
```

For production use, keep secret-bearing environment JSON out of source control or extend `ConfigLoader` to overlay values from your CI secret store.

## Add an API

Add its request/response model, one named endpoint in `integration-client.ts`, one payload method in `IntegrationData`, and one method in `IntegrationApiObject`. Headers and params also live in `IntegrationData`; the core client remains unchanged.

Runtime response contracts are centralized in `response-schemas.ts`. Every request automatically replaces `apiContext.lastResult`, which steps read through `apiContext.getLastResult<T>()`.

The automatic `authenticateApi` fixture calls the token endpoint before every scenario. The token is stored in scenario-scoped context and `IntegrationApiObject` applies it through `RequestBuilder.withBearerToken()` whenever an endpoint requires authentication.

When integrating with an existing fixture package, compose in two stages: `const existingCoreTest = bddTest.extend<CustomFixtures>(coreFixtures)`, followed by `existingCoreTest.extend<ApiFixtures>(...)`. Do not spread `coreFixtures` together with the API definitions. Chained extension preserves existing fixtures such as `envConfig`, `apiClient`, and `_autoLogging` without overriding them.

Random test values are available through `IntegrationData.random`, including numbers, strings, emails, UUIDs, booleans, dates, date-times, and times. Prefer explicit payload methods such as `IntegrationData.randomUser()` so generated test data remains easy to understand.
