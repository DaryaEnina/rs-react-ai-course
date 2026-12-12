import { render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  const defaultProps = {
    city: 'Berlin',
    country: 'Germany',
    temperature: 18.7,
    units: 'metric' as const,
    description: 'Clear sky',
    icon: '☀️',
  };

  it('renders city and country', () => {
    render(<WeatherCard {...defaultProps} />);

    expect(screen.getByRole('heading', { name: 'Berlin, Germany' })).toBeInTheDocument();
  });

  it('renders only city when country is empty', () => {
    render(<WeatherCard {...defaultProps} country="" />);

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
  });

  it('rounds temperature and displays Celsius', () => {
    render(<WeatherCard {...defaultProps} />);

    expect(screen.getByText('19')).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
  });

  it('displays Fahrenheit for imperial units', () => {
    render(<WeatherCard {...defaultProps} units="imperial" />);

    expect(screen.getByText('°F')).toBeInTheDocument();
  });

  it('renders weather description and icon', () => {
    render(<WeatherCard {...defaultProps} />);

    expect(screen.getByText('Clear sky')).toBeInTheDocument();
    expect(screen.getByText('☀️')).toBeInTheDocument();
  });
});
