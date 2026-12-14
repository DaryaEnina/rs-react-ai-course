import { useState, type SyntheticEvent } from 'react';
import type { Units } from '../../shared/types/units';
import './SearchFeature.scss';

interface SearchFeatureProps {
  onSearch: (city: string) => void;
  units: Units;
  onUnitsChange: (units: Units) => void;
}

interface CitySearchFormProps {
  onSearch: (city: string) => void;
}

interface TemperatureUnitSelectorProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
}

function CitySearchForm({ onSearch }: CitySearchFormProps) {
  const [city, setCity] = useState('');

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedCity = city.trim();

    if (!trimmedCity) return;

    onSearch(trimmedCity);
    setCity('');
  };

  return (
    <form className="search__form" onSubmit={handleSubmit}>
      <input
        className="search__input"
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Enter city name..."
        aria-label="City name"
      />

      <button className="search__button" type="submit">
        Search
      </button>
    </form>
  );
}

function TemperatureUnitSelector({ units, onUnitsChange }: TemperatureUnitSelectorProps) {
  return (
    <div className="search__units" aria-label="Temperature units">
      <button
        className={`search__unit ${units === 'metric' ? 'search__unit--active' : ''}`}
        type="button"
        aria-pressed={units === 'metric'}
        onClick={() => onUnitsChange('metric')}
      >
        °C
      </button>

      <button
        className={`search__unit ${units === 'imperial' ? 'search__unit--active' : ''}`}
        type="button"
        aria-pressed={units === 'imperial'}
        onClick={() => onUnitsChange('imperial')}
      >
        °F
      </button>
    </div>
  );
}

export function SearchFeature({ onSearch, units, onUnitsChange }: SearchFeatureProps) {
  return (
    <section className="search">
      <CitySearchForm onSearch={onSearch} />
      <TemperatureUnitSelector units={units} onUnitsChange={onUnitsChange} />
    </section>
  );
}
