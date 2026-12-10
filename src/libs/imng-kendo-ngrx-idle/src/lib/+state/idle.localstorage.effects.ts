import { inject, Injectable } from '@angular/core';
import { Actions, createEffect } from '@ngrx/effects';
import { filter, fromEvent, map, Observable, switchMap, tap } from 'rxjs';
import { IDLE_LOCALSTORAGE_KEY, SessionStatus } from './idle.effects';
import {
  invalidSessionStatus,
  onSessionExtendedRemotely,
  onSessionTimingOut,
} from './idle.actions';
import { IDLE_CONFIG, IdleConfig } from '../idle-config';
import { oidcActionTypes } from 'imng-oidc-client';

const IdleLocalStorageIgnoredActions = new Set<string>([
  oidcActionTypes.onUserLoaded.type,
  oidcActionTypes.onAccessTokenExpiring.type,
  oidcActionTypes.removeOidcUser.type,
  onSessionTimingOut.type,
  invalidSessionStatus.type,
]);

@Injectable({ providedIn: 'root' })
export class IdleLocalStorageEffects {
  private readonly idleConfig = inject<IdleConfig>(IDLE_CONFIG);
  private readonly actions$ = inject(Actions);
  public onBroadcastSessionExtensions$ = createEffect(() =>
    this.getLocalStorageStatusChangeEvents().pipe(
      map((event) => {
        if (event.newValue === SessionStatus.valid) {
          return onSessionExtendedRemotely();
        } else if (event.newValue === SessionStatus.expiring) {
          return onSessionTimingOut(this.idleConfig);
        }
        return invalidSessionStatus();
      }),
    ),
  );

  public broadcastSessionExtensions$ = createEffect(
    () =>
      this.getLocalStorageStatusChangeEvents().pipe(
        filter((event) => event.newValue === SessionStatus.expiring),
        switchMap(() =>
          this.actions$.pipe(
            filter(
              (action) => !IdleLocalStorageIgnoredActions.has(action.type),
            ),
          ),
        ),
        tap(() =>
          localStorage.setItem(IDLE_LOCALSTORAGE_KEY, SessionStatus.valid),
        ),
      ),
    { dispatch: false },
  );

  public getLocalStorageStatusChangeEvents(): Observable<StorageEvent> {
    return fromEvent<StorageEvent>(window, 'storage').pipe(
      filter(
        (event) =>
          event.storageArea === localStorage &&
          event.key === IDLE_LOCALSTORAGE_KEY,
      ),
    );
  }
}
