import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { oidcUserSelectors } from './oidc-user.selectors';
import { OidcUserProfile } from '../models/oidc-user-profile';
import { oidcFeature } from './oidc.feature';

@Injectable({
  providedIn: 'root',
})
export class OidcUserFacade {
  private readonly store = inject(Store);

  /** Emits the authenticated user’s OIDC profile. */
  profile$: Observable<OidcUserProfile> = this.store.select(
    oidcUserSelectors.getProfile,
  );

  /** Emits the scopes associated with the authenticated identity. */
  scopes$: Observable<string[] | undefined> = this.store.select(
    oidcUserSelectors.getScopes,
  );

  /** Emits the email address from the authenticated user’s profile. */
  email$: Observable<string | undefined> = this.store.select(
    oidcUserSelectors.getEmail,
  );

  /** Emits the profile picture URL from the authenticated user’s profile. */
  profilePicture$: Observable<string | undefined> = this.store.select(
    oidcUserSelectors.getProfilePicture,
  );

  /** Emits the permissions decoded from the access token. */
  permissions$: Observable<string[] | undefined> = this.store.select(
    oidcFeature.selectPermissions,
  );

  /** Emits the roles decoded from the access token. */
  roles$: Observable<string[] | undefined> = this.store.select(
    oidcFeature.selectRoles,
  );

  /**
   * Checks whether the authenticated user has any of the supplied permissions.
   * @param permissions Permissions to match against.
   * @returns An observable that emits `true` when at least one permission matches.
   */
  public hasAnyPermission(...permissions: string[]): Observable<boolean> {
    return this.store.select(oidcFeature.hasAnyPermission(...permissions));
  }

  /**
   * Checks whether the authenticated user has all of the supplied permissions.
   * @param permissions Permissions that must all match.
   * @returns An observable that emits `true` when every permission matches.
   */
  public hasAllPermissions(...permissions: string[]): Observable<boolean> {
    return this.store.select(oidcFeature.hasAllPermissions(...permissions));
  }

  /**
   * Checks whether the authenticated user has any of the supplied roles.
   * @param roles Roles to match against.
   * @returns An observable that emits `true` when at least one role matches.
   */
  public hasAnyRole(...roles: string[]): Observable<boolean> {
    return this.store.select(oidcFeature.hasAnyRole(...roles));
  }

  /**
   * Checks whether the authenticated user has all of the supplied roles.
   * @param roles Roles that must all match.
   * @returns An observable that emits `true` when every role matches.
   */
  public hasAllRoles(...roles: string[]): Observable<boolean> {
    return this.store.select(oidcFeature.hasAllRoles(...roles));
  }
}
