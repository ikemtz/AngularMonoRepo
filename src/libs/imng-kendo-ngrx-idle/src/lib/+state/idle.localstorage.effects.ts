import { inject, Injectable } from '@angular/core';
import { createEffect } from '@ngrx/effects';
import { filter, fromEvent, map } from 'rxjs';
import { IDLE_LOCALSTORAGE_KEY, sessionStatus } from './idle.effects';
import {
  invalidSessionStatus,
  onSessionExtendedRemotely,
  onSessionTimingOut,
} from './idle.actions';
import { IDLE_CONFIG, IdleConfig } from '../idle-config';

@Injectable({ providedIn: 'root' })
export class IdleLocalStorageEffects {
  private readonly idleConfig = inject<IdleConfig>(IDLE_CONFIG);
  public onBroadcastSessionExtensions$ = createEffect(() =>
    fromEvent<StorageEvent>(window, 'storage').pipe(
      filter(
        (event) =>
          event.storageArea === localStorage &&
          event.key === IDLE_LOCALSTORAGE_KEY,
      ),
      map((event) => {
        if (event.newValue === sessionStatus.valid) {
          return onSessionExtendedRemotely();
        } else if (event.newValue === sessionStatus.expiring) {
          return onSessionTimingOut(this.idleConfig);
        }
        return invalidSessionStatus();
      }),
    ),
  );
}
