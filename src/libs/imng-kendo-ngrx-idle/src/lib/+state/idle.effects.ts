import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, filter, switchMap, tap } from 'rxjs/operators';
import { timer, Observable } from 'rxjs';

import { Store } from '@ngrx/store';
import {
  signOutRedirect,
  onSessionTimingOut,
  onSessionExtended,
} from './idle.actions';
import { IDLE_CONFIG, IdleConfig } from '../idle-config';
import { oidcActionTypes } from 'imng-oidc-client';
import { idleFeature } from './idle.feature';

export enum sessionStatus {
  unknown = 'unknown',
  valid = 'valid',
  expiring = 'expiring',
}

export const IDLE_LOCALSTORAGE_KEY = 'imng-idle';
@Injectable({ providedIn: 'root' })
export class IdleEffects {
  private readonly idleConfig = inject<IdleConfig>(IDLE_CONFIG);
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);
  private readonly ignoredActions: string[] = [
    oidcActionTypes.onUserLoaded.type,
    oidcActionTypes.onAccessTokenExpiring.type,
  ];

  public broadcastSessionExtension$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(onSessionExtended),
        tap(() =>
          localStorage.setItem(IDLE_LOCALSTORAGE_KEY, sessionStatus.valid),
        ),
      ),
    { dispatch: false },
  );

  public signOutRedirect$ = createEffect(() => {
    return this.getLoggedInActionPipe().pipe(
      switchMap(() => timer(this.idleConfig.autoLogoutInMs)),
      tap(() =>
        localStorage.setItem(IDLE_LOCALSTORAGE_KEY, sessionStatus.unknown),
      ),
      map(() => signOutRedirect()),
    );
  });

  public timingOut$ = createEffect(() => {
    return this.getLoggedInActionPipe().pipe(
      switchMap(() => timer(this.idleConfig.timeoutWarningInMs)),
      tap(() =>
        localStorage.setItem(IDLE_LOCALSTORAGE_KEY, sessionStatus.expiring),
      ),
      map(() => onSessionTimingOut(this.idleConfig)),
    );
  });

  public getLoggedInActionPipe(): Observable<boolean> {
    return this.actions$.pipe(
      filter((action) => !this.ignoredActions.includes(action.type)),
      switchMap(() =>
        this.store
          .select(idleFeature.selectLoggedInAndIsNotTimingOut)
          .pipe(filter((val) => val)),
      ),
    );
  }
}
