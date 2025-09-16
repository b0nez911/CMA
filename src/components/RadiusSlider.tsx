import React from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

interface RadiusSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

const RadiusSlider: React.FC<RadiusSliderProps> = ({
  value,
  onChange,
  min = 0.25,
  max = 2,
  step = 0.25
}) => {
  const handleValueChange = (values: number[]) => {
    onChange(values[0]);
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium text-gray-700">
        Search Radius: {value} {value === 1 ? 'mile' : 'miles'}
      </Label>
      <div className="px-2">
        <Slider
          value={[value]}
          onValueChange={handleValueChange}
          min={min}
          max={max}
          step={step}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{min} mi</span>
          <span>{max} mi</span>
        </div>
      </div>
    </div>
  );
};

export default RadiusSlider;