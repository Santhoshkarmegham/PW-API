# Playwright-BDD API framework

A scenario-scoped API automation framework using Playwright's native `APIRequestContext` and one generic `ApiClient.execute()` method.

## Architecture

```text
Feature -> Step -> Integration API Object -> Integration Data -> Typed Entity
                                   |                  |
                                   v                  v
                     Integration Registry -> ApiClient.execute()
                                                   |
                                                   v
                                      APIRequestContext -> ApiResult<T>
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

The automatic `authenticateApi` fixture calls the token endpoint before every scenario. `ApiClient` stores the token in scenario-scoped context and automatically sends `Authorization: Bearer <token>` for every endpoint whose definition has `requiresAuth: true`.

Random test values are available through `IntegrationData.random`, including numbers, strings, emails, UUIDs, booleans, dates, date-times, and times. Prefer explicit payload methods such as `IntegrationData.randomUser()` so generated test data remains easy to understand.
