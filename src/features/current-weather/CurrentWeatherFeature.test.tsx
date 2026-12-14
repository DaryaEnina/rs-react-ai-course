import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, type WeatherData } from './api/weatherApi';
import { CurrentWeatherFeature } from './CurrentWeatherFeature';

vi.mock('./api/weatherApi', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const mockWeather: WeatherData = {
  city: 'Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.405,
  temperature: 18.5,
  tempC: 18.5,
  weatherCode: 2,
};

function createDeferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

const fetchWeatherMock = vi.mocked(fetchCurrentWeather);

beforeEach(() => {
  fetchWeatherMock.mockReset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('CurrentWeatherFeature: rendering', () => {
  it('shows loading state while weather is being fetched', () => {
    fetchWeatherMock.mockReturnValue(new Promise(() => {}));

    render(<CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={vi.fn()} />);

    expect(screen.getByText('Loading weather...')).toBeInTheDocument();
  });

  it('renders weather data after successful request', async () => {
    fetchWeatherMock.mockResolvedValue(mockWeather);

    render(<CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={vi.fn()} />);

    expect(await screen.findByText('Berlin, Germany')).toBeInTheDocument();
    expect(screen.getByText('19', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
    expect(screen.getByText('Partly cloudy')).toBeInTheDocument();
    expect(screen.getByText('⛅')).toBeInTheDocument();

    expect(screen.queryByText('Loading weather...')).not.toBeInTheDocument();
  });

  it('renders an error when request fails', async () => {
    fetchWeatherMock.mockRejectedValue(new TypeError('City not found'));

    render(<CurrentWeatherFeature city="Unknown" units="metric" onAddLocation={vi.fn()} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
    expect(screen.queryByText('Loading weather...')).not.toBeInTheDocument();
  });
});

describe('CurrentWeatherFeature: adding locations', () => {
  it('does not add location automatically after loading weather', async () => {
    fetchWeatherMock.mockResolvedValue(mockWeather);

    const onAddLocation = vi.fn();

    render(<CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={onAddLocation} />);

    expect(await screen.findByText('Berlin, Germany')).toBeInTheDocument();
    expect(onAddLocation).not.toHaveBeenCalled();
  });

  it('adds location when Add button is clicked', async () => {
    fetchWeatherMock.mockResolvedValue(mockWeather);

    const user = userEvent.setup();
    const onAddLocation = vi.fn();

    render(<CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={onAddLocation} />);

    await screen.findByText('Berlin, Germany');

    await user.click(
      screen.getByRole('button', {
        name: /add to saved locations/iu,
      }),
    );

    expect(onAddLocation).toHaveBeenCalledTimes(1);
    expect(onAddLocation).toHaveBeenCalledWith(mockWeather);
  });
});

describe('CurrentWeatherFeature: city changes', () => {
  it('loads new weather when city changes', async () => {
    fetchWeatherMock.mockResolvedValue(mockWeather);

    const { rerender } = render(
      <CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={vi.fn()} />,
    );

    expect(await screen.findByText('Berlin, Germany')).toBeInTheDocument();

    const parisWeather: WeatherData = {
      city: 'Paris',
      country: 'France',
      temperature: 22,
      weatherCode: 0,
      latitude: 48.8566,
      longitude: 2.3522,
      tempC: 20,
    };

    fetchWeatherMock.mockResolvedValueOnce(parisWeather);

    rerender(<CurrentWeatherFeature city="Paris" units="metric" onAddLocation={vi.fn()} />);

    expect(await screen.findByText('Paris, France')).toBeInTheDocument();
    expect(screen.getByText('22', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();

    expect(fetchWeatherMock).toHaveBeenLastCalledWith('Paris', 'metric', expect.any(AbortSignal));
  });
});

describe('CurrentWeatherFeature: units changes', () => {
  it('loads new weather when units change', async () => {
    fetchWeatherMock.mockResolvedValue(mockWeather);

    const { rerender } = render(
      <CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={vi.fn()} />,
    );

    expect(await screen.findByText('Berlin, Germany')).toBeInTheDocument();

    const imperialWeather: WeatherData = {
      ...mockWeather,
      temperature: 65,
    };

    fetchWeatherMock.mockResolvedValueOnce(imperialWeather);

    rerender(<CurrentWeatherFeature city="Berlin" units="imperial" onAddLocation={vi.fn()} />);

    expect(await screen.findByText('65', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('°F')).toBeInTheDocument();

    expect(fetchWeatherMock).toHaveBeenLastCalledWith(
      'Berlin',
      'imperial',
      expect.any(AbortSignal),
    );
  });
});

describe('CurrentWeatherFeature: request cleanup', () => {
  it('aborts request when component unmounts', () => {
    fetchWeatherMock.mockReturnValue(new Promise(() => {}));

    const { unmount } = render(
      <CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={vi.fn()} />,
    );

    const signal = fetchWeatherMock.mock.calls[0][2];

    expect(signal.aborted).toBe(false);

    unmount();

    expect(signal.aborted).toBe(true);
  });

  it('aborts previous request and ignores its stale response', async () => {
    const firstRequest = createDeferred<WeatherData>();

    fetchWeatherMock.mockReturnValueOnce(firstRequest.promise).mockResolvedValueOnce({
      city: 'Paris',
      country: 'France',
      temperature: 22,
      weatherCode: 0,
      latitude: 48.8566,
      longitude: 2.3522,
      tempC: 20,
    });

    const { rerender } = render(
      <CurrentWeatherFeature city="Berlin" units="metric" onAddLocation={vi.fn()} />,
    );

    const firstSignal = fetchWeatherMock.mock.calls[0][2];

    rerender(<CurrentWeatherFeature city="Paris" units="metric" onAddLocation={vi.fn()} />);

    expect(firstSignal.aborted).toBe(true);
    expect(await screen.findByText('Paris, France')).toBeInTheDocument();

    await act(async () => {
      firstRequest.resolve(mockWeather);
      await firstRequest.promise;
    });

    expect(screen.getByText('Paris, France')).toBeInTheDocument();
    expect(screen.queryByText('Berlin, Germany')).not.toBeInTheDocument();
  });
});
