export class WeatherNetworkError extends Error {
  constructor(cause: unknown) {
    super('Unable to connect to weather service', { cause });
    this.name = 'WeatherNetworkError';
  }
}
