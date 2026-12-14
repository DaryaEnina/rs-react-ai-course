import { render, screen } from '@testing-library/react';
import { WeatherIcon } from './WeatherIcon';

describe('WeatherIcon', () => {
  it('renders the provided weather icon', () => {
    render(<WeatherIcon icon="☀️" />);

    expect(screen.getByText('☀️')).toBeInTheDocument();
  });

  it('hides the decorative icon from screen readers', () => {
    render(<WeatherIcon icon="🌧️" />);

    expect(screen.getByText('🌧️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders combined weather icons', () => {
    render(<WeatherIcon icon="🌧️❄️" />);

    expect(screen.getByText('🌧️❄️')).toBeInTheDocument();
  });
});
