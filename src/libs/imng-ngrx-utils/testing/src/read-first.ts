import { Observable, firstValueFrom } from 'rxjs';

export function readFirst<T>(o: Observable<T>): Promise<T> {
  return firstValueFrom(o); //NOSONAR
}
