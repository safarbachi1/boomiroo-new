// components/ui/floating-label-select.tsx
'use client';

import { FormField, FormItem, FormControl } from '@shadcn/form';
import FloatingSelect from './FloatingSelect';

function FormFloatinSelect({ control, name, ...props }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <FloatingSelect {...props} name={name} value={field.value} onChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  );
}

export default FormFloatinSelect;
