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

  profile$: Observable<OidcUserProfile> = this.store.select(
    oidcUserSelectors.getProfile,
  );
  scopes$: Observable<string[] | undefined> = this.store.select(
    oidcUserSelectors.getScopes,
  );
  email$: Observable<string | undefined> = this.store.select(
    oidcUserSelectors.getEmail,
  );
  profilePicture$: Observable<string | undefined> = this.store.select(
    oidcUserSelectors.getProfilePicture,
  );
  permissions$: Observable<string[] | undefined> = this.store.select(
    oidcFeature.selectPermissions,
  );
  roles$: Observable<string[] | undefined> = this.store.select(
    oidcFeature.selectRoles,
  );

  public hasAnyPermissions(
    requiredPermissions: Array<string>,
  ): Observable<boolean> {
    return this.store.select(
      oidcFeature.hasAnyPermissions(requiredPermissions),
    );
  }
  public hasAllPermissions(
    requiredPermissions: Array<string>,
  ): Observable<boolean> {
    return this.store.select(
      oidcFeature.hasAllPermissions(requiredPermissions),
    );
  }
  public hasAnyRoles(requiredRoles: Array<string>): Observable<boolean> {
    return this.store.select(oidcFeature.hasAnyRoles(requiredRoles));
  }
  public hasAllRoles(requiredRoles: Array<string>): Observable<boolean> {
    return this.store.select(oidcFeature.hasAllRoles(requiredRoles));
  }
}
