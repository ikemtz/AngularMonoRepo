import * as oidcActions from './oidc.actions';
import { jwtDecoder } from '../util/jwt-decoder';
import { on, createReducer, createFeature, createSelector } from '@ngrx/store';
import { HttpErrorResponse } from '@angular/common/http';
import { IOidcUser } from '../models/oidc-user';

export const OIDC_FEATURE_KEY = 'oidc';
export interface OidcState {
  identity: IOidcUser | undefined;
  audiences: string[] | undefined;
  userMetadata: unknown | undefined; //NOSONAR
  permissions: string[] | undefined;
  roles: string[] | undefined;
  isLoading: boolean;
  isLoggedIn: boolean;
  isExpiring: boolean;
  isExpired: boolean;
  errors: ErrorState;
}

export interface ErrorState {
  silentRenewError: unknown | undefined; //NOSONAR
  signInError: unknown | undefined; //NOSONAR
  httpError: HttpErrorResponse | undefined;
}

export const initialState: OidcState = {
  audiences: [],
  permissions: [],
  roles: [],
  isLoading: true,
  isLoggedIn: false,
  isExpiring: false,
  isExpired: false,
  identity: undefined,
  userMetadata: undefined,
  errors: {
    silentRenewError: undefined,
    signInError: undefined,
    httpError: undefined,
  },
};

export const oidcFeature = createFeature({
  name: OIDC_FEATURE_KEY,
  reducer: createReducer(
    initialState,
    on(oidcActions.getOidcUser, (state): OidcState => ({
      ...state,
      isLoading: false,
      isLoggedIn: false,
    })),
    on(oidcActions.onUserLoading, (state): OidcState => ({
      ...state,
      isLoading: true,
    })),
    on(oidcActions.removeOidcUser, (state): OidcState => ({
      ...state,
      ...parseTokenData(),
      isLoading: true,
      isLoggedIn: false,
      identity: undefined,
    })),
    on(oidcActions.setHttpError, (state, err): OidcState => ({
      ...state,
      isLoading: false,
      errors: {
        ...state.errors,
        httpError: err.payload,
      },
    })),
    on(oidcActions.onUserMetadataLoaded, (state, userMetadata): OidcState => ({
      ...state,
      userMetadata: userMetadata.payload,
      isLoading: false,
    })),
    on(oidcActions.clearErrors, (state): OidcState => ({
      ...state,
      errors: {
        signInError: undefined,
        silentRenewError: undefined,
        httpError: undefined,
      },
    })),
    on(oidcActions.userDoneLoading, (state): OidcState => ({
      ...state,
      isLoading: false,
    })),
    on(oidcActions.onAccessTokenExpiring, (state): OidcState => ({
      ...state,
      isExpiring: true,
    })),
    on(oidcActions.onAccessTokenExpired, (state): OidcState => ({
      ...state,
      isLoggedIn: false,
      isExpiring: false,
      isExpired: true,
    })),
    on(
      oidcActions.onUserSignedOut,
      oidcActions.signOutPopupError,
      oidcActions.signOutRedirectError,
      (state): OidcState => ({
        ...state,
        ...parseTokenData(),
        isLoggedIn: false,
        identity: undefined,
        isExpired: true,
        isExpiring: false,
        userMetadata: undefined,
      }),
    ),
    on(
      oidcActions.signOutRedirect,
      oidcActions.signOutPopup,
      (state): OidcState => ({
        ...state,
        ...parseTokenData(),
        identity: undefined,
        userMetadata: null,
        isLoggedIn: false,
        isExpiring: false,
      }),
    ),
    on(
      oidcActions.userFound,
      oidcActions.onSignInPopup,
      oidcActions.onSignInRedirect,
      oidcActions.onSignInSilent,
      oidcActions.onUserLoaded,
      (state, { payload }): OidcState => ({
        ...state,
        ...parseTokenData(payload.access_token),
        identity: payload,
        isLoggedIn: true,
        isExpired: false,
        isExpiring: false,
      }),
    ),
    on(oidcActions.userExpired, (state): OidcState => ({
      ...state,
      isLoggedIn: false,
      isExpiring: false,
    })),
    on(oidcActions.onSilentRenewError, (state, err): OidcState => ({
      ...state,
      isLoading: false,
      errors: {
        ...state.errors,
        silentRenewError: err.payload,
      },
    })),
    on(
      oidcActions.userDoneLoadingError,
      oidcActions.signInError,
      (state, err): OidcState => ({
        ...state,
        isLoading: false,
        errors: {
          ...state.errors,
          signInError: err.payload,
        },
      }),
    ),
  ),
  extraSelectors: (feature) => ({
    hasAnyRole: (...filterRoles: string[]) =>
      createSelector(feature.selectRoles, (roles): boolean =>
        filterRoles.some((filterRole) => roles?.includes(filterRole)),
      ),
    hasAllRoles: (...filterRoles: string[]) =>
      createSelector(feature.selectRoles, (roles): boolean =>
        filterRoles.every((filterRole) => roles?.includes(filterRole)),
      ),

    hasAnyPermission: (...filterPermissions: string[]) =>
      createSelector(feature.selectPermissions, (permissions): boolean =>
        filterPermissions.some((filterPermission) =>
          permissions?.includes(filterPermission),
        ),
      ),
    hasAllPermissions: (...filterPermissions: string[]) =>
      createSelector(feature.selectPermissions, (permissions): boolean =>
        filterPermissions.every((filterPermission) =>
          permissions?.includes(filterPermission),
        ),
      ),
  }),
});

export function parseTokenData(access_token?: string): {
  audiences?: [];
  permissions?: [];
  roles?: [];
} {
  const decodedValues = jwtDecoder<{
    audiences?: [];
    permissions?: [];
    roles?: [];
    role?: [];
  }>(access_token);
  return {
    audiences: decodedValues?.audiences,
    permissions: decodedValues?.permissions,
    roles: decodedValues?.roles ?? decodedValues?.role,
  };
}
