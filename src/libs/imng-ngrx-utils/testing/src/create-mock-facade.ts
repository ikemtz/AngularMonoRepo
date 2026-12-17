/// <reference types="jest" />
import { jest } from '@jest/globals';
import { Observable, Subject } from 'rxjs';

export type MockedFacade<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => unknown
    ? jest.Mock<T[K]>
    : T[K] extends Observable<infer U>
      ? Subject<U>
      : Subject<T[K]>;
};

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
