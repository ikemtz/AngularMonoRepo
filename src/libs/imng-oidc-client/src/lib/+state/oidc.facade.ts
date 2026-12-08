import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  OidcClient,
  SigninRequest,
  SignoutRequest,
  UserManager,
} from 'oidc-client';
import { Observable } from 'rxjs';
import { filter, take, map } from 'rxjs/operators';
import { oidcSelectors } from './oidc.selectors';
import { OidcService } from '../services/oidc.service';
import { RequestArguments } from '../models/arguments.model';
import { OidcEvent } from '../models/constants';
import * as oidcActions from './oidc.actions';
import { HttpErrorResponse } from '@angular/common/http';
import { IOidcUser } from '../models/oidc-user';

@Injectable({
  providedIn: 'root',
})
export class OidcFacade {
  private readonly store = inject(Store);
  private readonly oidcService = inject(OidcService);

  constructor() {
    this.registerDefaultEvents();
  }

  loading$: Observable<boolean> = this.store.select(
    oidcSelectors.selectIsLoading,
  );
  expiring$: Observable<boolean> = this.store.select(
    oidcSelectors.selectIsExpiring,
  );
  expired$: Observable<boolean> = this.store.select(
    oidcSelectors.selectIsExpired,
  );
  loggedIn$: Observable<boolean> = this.store.select(
    oidcSelectors.selectIsLoggedIn,
  );
  identity$: Observable<IOidcUser | undefined> = this.store.select(
    oidcSelectors.selectIdentity,
  );
  accessToken$: Observable<string | undefined> = this.store.select(
    oidcSelectors.selectAccessToken,
  );
  httpError$: Observable<HttpErrorResponse | undefined> = this.store.select(
    oidcSelectors.selectHttpError,
  );
  signInError$: Observable<unknown> = this.store.select(
    oidcSelectors.selectSignInError,
  );
  silentRenewError$: Observable<unknown> = this.store.select(
    oidcSelectors.selectSilentRenewError,
  );
  hasErrors$: Observable<boolean> = this.store.select(
    oidcSelectors.selectHasErrors,
  );
  permissions$: Observable<string[] | undefined> = this.store.select(
    oidcSelectors.selectPermissions,
  );
  audiences$: Observable<string[] | null | undefined> = this.store.select(
    oidcSelectors.selectAudiences,
  );
  expiresAt$: Observable<Date | null> = this.store.select(
    oidcSelectors.selectExpiresAt,
  );
  userMetadata$: Observable<unknown> = this.store.select(
    oidcSelectors.selectUserMetadata,
  );

  // default bindings to events
  public addUserUnLoaded(store: Store): void {
    store ??= this.store;
    store.dispatch(oidcActions.onUserUnloaded());
  }

  public accessTokenExpired(store: Store): void {
    store ??= this.store;
    if (store) {
      store.dispatch(oidcActions.onAccessTokenExpired());
    } else {
      sessionStorage.clear();
      localStorage.clear();
      window.location.reload();
    }
  }

  public accessTokenExpiring(store: Store): void {
    store ??= this.store;
    if (store) {
      store.dispatch(oidcActions.onAccessTokenExpiring());
    } else {
      this.accessTokenExpired(store);
    }
  }

  public addSilentRenewError(store: Store, ...ev: unknown[]): void {
    store ??= this.store;
    store.dispatch(oidcActions.onSilentRenewError(ev[0] as Error));
  }

  public addUserLoaded(store: Store, ...ev: unknown[]): void {
    store ??= this.store;
    store.dispatch(oidcActions.onUserLoaded(ev[0] as IOidcUser));
  }

  public addUserSignedOut(store: Store): void {
    store ??= this.store;

    this.oidcService?.removeOidcUser();
    store.dispatch(oidcActions.onUserSignedOut());
  }

  public addUserSessionChanged(store: Store): void {
    store ??= this.store;
    store.dispatch(oidcActions.onSessionChanged());
  }

  public clearErrors(store: Store): void {
    store ??= this.store;
    store.dispatch(oidcActions.clearErrors());
  }

  // OIDC Methods

  public getOidcUser(): void {
    this.store.dispatch(oidcActions.getOidcUser());
  }

  public removeOidcUser(): void {
    this.store.dispatch(oidcActions.removeOidcUser());
  }

  public getUserManager(): UserManager {
    return this.oidcService.getUserManager();
  }

  public getOidcClient(): OidcClient {
    return this.oidcService.getOidcClient();
  }

  /**
   * Convenient function to wait for OIDC dependencies to be loaded.
   */
  public waitForAuthenticationLoaded(): Observable<boolean> {
    return this.loading$.pipe(
      filter((loading) => loading === false),
      take(1),
      map(() => true),
    );
  }

  public signinPopup(args: RequestArguments): void {
    this.store.dispatch(oidcActions.signInPopup(args));
  }

  public signinRedirect(args?: RequestArguments): void {
    this.store.dispatch(oidcActions.signInRedirect(args));
  }

  public signinSilent(args: RequestArguments): void {
    this.store.dispatch(oidcActions.signInSilent(args));
  }

  public signoutPopup(args: RequestArguments): void {
    this.store.dispatch(oidcActions.signOutPopup(args));
  }

  public signoutRedirect(args?: RequestArguments): void {
    this.store.dispatch(oidcActions.signOutRedirect(args));
  }

  public getSigninUrl(args?: RequestArguments): Observable<SigninRequest> {
    return this.oidcService.getSigninUrl(args);
  }

  getSignoutUrl(args?: RequestArguments): Observable<SignoutRequest> {
    return this.oidcService.getSignoutUrl(args);
  }

  registerEvent(event: OidcEvent, callback: (...ev: unknown[]) => void): void {
    this.oidcService.registerOidcEvent(event, callback);
  }

  private registerDefaultEvents(): void {
    this.registerEvent(OidcEvent.AccessTokenExpired, () =>
      this.accessTokenExpired(this.store),
    );
    this.registerEvent(OidcEvent.AccessTokenExpiring, () =>
      this.accessTokenExpiring(this.store),
    );
    this.registerEvent(OidcEvent.SilentRenewError, (...ev: unknown[]) =>
      this.addSilentRenewError(this.store, ...ev),
    );

    this.registerEvent(OidcEvent.UserLoaded, () =>
      this.addUserLoaded(this.store),
    );
    this.registerEvent(OidcEvent.UserUnloaded, () =>
      this.addUserUnLoaded(this.store),
    );
    this.registerEvent(OidcEvent.UserSignedOut, () =>
      this.addUserSignedOut(this.store),
    );
    this.registerEvent(OidcEvent.UserSessionChanged, () =>
      this.addUserSessionChanged(this.store),
    );
  }
}
