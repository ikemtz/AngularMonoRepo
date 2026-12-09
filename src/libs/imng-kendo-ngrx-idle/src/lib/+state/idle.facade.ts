import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { onSessionExtended } from './idle.actions';
import { idleFeature } from './idle.feature';

@Injectable({
  providedIn: 'root',
})
export class IdleFacade {
  private readonly store = inject(Store);

  isTimingOut$: Observable<boolean> = this.store.select(
    idleFeature.selectIsTimingOut,
  );
  timeOutSpanInMs$: Observable<number | undefined> = this.store.select(
    idleFeature.selectTimeoutSpanInMs,
  );

  public extendSession(): void {
    this.store.dispatch(onSessionExtended());
  }
}
