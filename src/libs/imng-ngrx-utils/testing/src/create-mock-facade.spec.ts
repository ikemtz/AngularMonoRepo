import { BehaviorSubject, Observable, of } from 'rxjs';
import { createMockFacade } from './create-mock-facade';
import { readFirst } from './read-first';

describe('createMockFacade', () => {
  it('method jest.fn mocks should work', async () => {
    const facade = createMockFacade<TestFacade>();
    facade.hasData.mockReturnValue(of(false));
    expect(await readFirst(facade.hasData('test'))).toBe(false);
  });

  it('string observable properties should work', async () => {
    const facade = createMockFacade<TestFacade>();
    const promise = readFirst(facade.string$);
    facade.string$.next('test');
    await expect(promise).resolves.toBe('test');
  });
  it('array observable properties should work', async () => {
    const facade = createMockFacade<TestFacade>();
    const promise = readFirst(facade.data$);
    facade.data$.next([{ test: 'xyz' }]);
    await expect(promise).resolves.toStrictEqual([{ test: 'xyz' }]);
  });

  it('array observable properties should support BehaviorSubjects', async () => {
    const facade = createMockFacade<TestFacade>();
    facade.data$ = new BehaviorSubject<unknown[]>([{ test: 'xyz' }]);
    expect(await readFirst(facade.data$)).toStrictEqual([{ test: 'xyz' }]);
  });
});

class TestFacade {
  data$: Observable<unknown[]> = of([]);
  string$: Observable<string> = of('test');
  hasData(...someArg: string[]): Observable<boolean> {
    return of(true);
  }
}
