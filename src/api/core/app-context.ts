import type { IntegrationApiObject } from '../objects/integration-api.object';

/** Scenario-scoped entry point used by all BDD step definitions. */
export class App {
  constructor(readonly integrationApi: IntegrationApiObject) {}
}
