import type { Headers, QueryParams, QueryValue } from '../../types/api.types';

/** Central place for named header sets used by integration requests. */
export class HeaderValues {
  standard(referenceName: string, additionalHeaders: Headers = {}): Headers {
    return {
      'X-Request-Reference': referenceName,
      ...additionalHeaders,
    };
  }

  withValue(headerName: string, value: string): Headers {
    return { [headerName]: value };
  }
}

/** Central place for named query-parameter sets used by integration requests. */
export class ParamValues {
  authentication(grantType = 'client_credentials'): QueryParams {
    return { type: grantType };
  }

  customer(source = 'bdd'): QueryParams {
    return { source };
  }

  withValue(paramName: string, value: QueryValue): QueryParams {
    return { [paramName]: value };
  }
}

/** Inject this once, then use requestValues.headers or requestValues.params in the API POM. */
export class IntegrationRequestValues {
  readonly headers = new HeaderValues();
  readonly params = new ParamValues();
}
