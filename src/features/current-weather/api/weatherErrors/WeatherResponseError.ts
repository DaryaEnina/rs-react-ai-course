export class WeatherResponseError extends Error {
  constructor(cause?: unknown) {
    super('Invalid response from weather service', { cause });
    this.name = 'WeatherResponseError';
  }
}
