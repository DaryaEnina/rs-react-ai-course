import './Weathericon.scss';

interface WeatherIconProps {
  icon: string;
}

export function WeatherIcon({ icon }: WeatherIconProps) {
  return (
    <span className="weather-icon" aria-hidden="true">
      {icon}
    </span>
  );
}
