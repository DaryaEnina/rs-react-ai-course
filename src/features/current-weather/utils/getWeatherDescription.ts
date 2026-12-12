import { getWeatherCondition } from './weatherConditions';

export function getWeatherDescription(code: number): string {
  return getWeatherCondition(code).description;
}
