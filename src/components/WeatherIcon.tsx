import { WeatherSvg } from 'weather-icons-animated';
import type { WeatherState } from 'weather-icons-animated';
import type { Condition } from '@/types';

const CONDITION_MAP: Record<Condition, WeatherState> = {
  clear: 'sunny',
  'mostly-clear': 'sunny',
  'partly-cloudy': 'partlycloudy',
  cloudy: 'partlycloudy',
  overcast: 'cloudy',
  fog: 'fog',
  'light-rain': 'rainy',
  rain: 'pouring',
  snow: 'snowy',
  'snow-showers': 'snowy-rainy',
  storm: 'lightning-rainy',
  'storm-rain': 'lightning-rainy',
};

interface WeatherIconProps {
  condition: Condition;
  size?: number;
  className?: string;
}

export default function WeatherIcon({ condition, size = 48, className = '' }: WeatherIconProps) {
  const state = CONDITION_MAP[condition];
  return (
    <div className={`${className} text-accent-500 dark:text-sky-300`}>
      <WeatherSvg state={state} width={size} height={size} />
    </div>
  );
}
