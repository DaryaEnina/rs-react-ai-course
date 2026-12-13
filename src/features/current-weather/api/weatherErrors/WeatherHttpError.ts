export class WeatherHttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Weather service returned HTTP ${status}`);
    this.name = 'WeatherHttpError';
    this.status = status;
  }
}
