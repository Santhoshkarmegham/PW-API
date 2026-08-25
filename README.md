# Playwright-BDD API framework

A scenario-scoped API automation framework using Playwright's native `APIRequestContext` and one generic `ApiWrapper.execute()` method.

## Architecture

```text
Feature -> Step -> API Object -> Entity Helper -> Typed Entity
                                   |                  |
                                   v                  v
                            API Definition -> ApiWrapper.execute()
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

The smoke environment starts `scripts/mock-api.cjs`; no real secrets or remote service are required. To target a real environment, replace placeholder values in `src/config/uat.json` (or add another environment JSON) and run:

```bash
ENV=uat npm test
```

For production use, keep secret-bearing environment JSON out of source control or extend `ConfigLoader` to overlay values from your CI secret store.

## Add an API

Add its request and response entities, definition, test-data mapping, API object method, BDD steps, and feature. The core wrapper, token manager, and config loader remain unchanged.
