import { Observable, lastValueFrom, toArray } from 'rxjs';

export function readAll<T>(o: Observable<T>): Promise<T[]> {
  return lastValueFrom(o.pipe(toArray())); //NOSONAR
}
