// Deep imports: unoptimized (dev) builds would otherwise bundle the whole 'date-fns' barrel.
import { parseISO } from 'date-fns/parseISO';
import { format } from 'date-fns/format';
import { isValid } from 'date-fns/isValid';
import { PropertyConverter } from '@michalkotas/angular2-jsonapi';

export class DateConverter implements PropertyConverter {
  mask(value: any) {
    if (typeof value === 'string') {
      return parseISO(value);
    } else {
      return value;
    }
  }

  unmask(value: any) {
    // Runs on every assignment; format() throws on invalid dates like `new Date(undefined)`.
    if (value === null || !isValid(value)) {
      return null;
    }
    // Same output as date-fns 1's 'YYYY-MM-DDTHH:mm:ssZ', e.g. 2023-05-12T00:00:00+02:00.
    return format(value, "yyyy-MM-dd'T'HH:mm:ssxxx");
  }
}
