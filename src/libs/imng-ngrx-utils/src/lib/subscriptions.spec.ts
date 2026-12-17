import { of } from 'rxjs';
import { Subscriptions } from './subscriptions';

describe('Subscription', () => {
  it('should work', () => {
    const sub1 = of('x').subscribe();
    const sub2 = of('x').subscribe();
    const data = new Subscriptions();
    data.push(sub1, sub2);
    data.push(...[sub2]);
    expect(data).toHaveLength(3);
    data.unsubscribeAll();
    expect(data).toHaveLength(0);
    expect(sub1.closed).toBe(true);
    expect(sub2.closed).toBe(true);
  });
});
