/// <reference types="jest" />
import { jest } from '@jest/globals';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

/**
 * Represents a facade in which methods are Jest mocks and observable properties
 * are RxJS subjects.
 *
 * Method properties are converted to `jest.Mock` values. Observable properties
 * become subjects whose stream type matches the source observable. Other
 * properties also become subjects whose stream type matches the original
 * property type.
 *
 * @template T The facade interface or class to mock.
 */
export type MockedFacade<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => unknown
    ? jest.Mock<T[K]>
    : T[K] extends Observable<infer U>
      ? Subject<U> | BehaviorSubject<U>
      : Subject<T[K]> | BehaviorSubject<T[K]>;
};

/**
 * Creates a proxy-based mock for a facade class.
 *
 * Accessing a property creates it lazily. Properties whose names end in `$`
 * are created as `Subject` instances; all other properties are created as Jest
 * mock functions. This proxy shape allows tests to configure facade methods and
 * emit observable values without declaring every mock member in advance.
 *
 * @template T The facade class to mock.
 * @returns A typed mock facade with lazily created mocks and subjects.
 *
 * @example
 * ```ts
 * export class CustomerListFacade {
 *   readonly store = inject(Store);
 *   loading$ = this.store.select(customersFeature.selectLoading);
 *   loadEntities(state: ODataState): void {
 *     this.store.dispatch(customerActionTypes.loadCustomersRequest(state));
 *   }
 * }
 *
 * const facade = createMockFacade<CustomerListFacade>();
 * expect(facade.reloadEntities).toHaveBeenCalledTimes(1);
 * facade.loading$.next(false);
 * ```
 */
export function createMockFacade<T extends object>(): MockedFacade<T> {
  const cache: Record<string | symbol, unknown> = {};

  return new Proxy(cache, {
    get(target, prop) {
      if (prop === 'then' || typeof prop === 'symbol') {
        return undefined;
      }

      if (!(prop in target)) {
        target[prop] = prop.endsWith('$') ? new Subject() : jest.fn();
      }

      return target[prop];
    },
  }) as MockedFacade<T>;
}
