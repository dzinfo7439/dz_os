
import * as React from 'react';
import { NumericFormat, type OnValueChange } from 'react-number-format';

import { Input, type InputProps } from '@/components/ui/input';

interface CurrencyInputProps extends Omit<InputProps, 'value' | 'onChange' | 'onValueChange'> {
  value: number | undefined | null;
  onValueChange: (value: number | undefined) => void;
}

export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onValueChange, ...props }, ref) => {
    const handleValueChange: OnValueChange = (values) => {
      // Convert the float value (e.g., 123.45) back to cents (12345)
      const centsValue = values.floatValue !== undefined ? Math.round(values.floatValue * 100) : undefined;
      onValueChange(centsValue);
    };

    return (
      <NumericFormat
        {...props}
        customInput={Input}
        getInputRef={ref}
        // Convert cents value (e.g., 12345) to float (123.45) for the component
        value={value === null || value === undefined ? '' : value / 100}
        onValueChange={handleValueChange}
        thousandSeparator="."
        decimalSeparator=","
        prefix="R$ "
        decimalScale={2}
        fixedDecimalScale
        allowNegative={false}
        placeholder="R$ 0,00"
      />
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';
