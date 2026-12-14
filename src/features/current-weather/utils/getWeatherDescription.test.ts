import { getWeatherDescription } from './getWeatherDescription';

describe('getWeatherDescription', () => {
  it('returns description for a known weather code', () => {
    expect(getWeatherDescription(0)).toBe('Clear sky');
  });

  it('returns description for another weather code', () => {
    expect(getWeatherDescription(95)).toBe('Thunderstorm');
  });

  it('returns fallback for an unknown weather code', () => {
    expect(getWeatherDescription(999)).toBe('Unknown weather conditions');
  });
});
