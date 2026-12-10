import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import * as idleActions from './idle.actions';
import { oidcFeature } from 'imng-oidc-client';

export const IDLE_FEATURE_KEY = 'idle';

export interface IdleState {
  isTimingOut: boolean;
  timeoutSpanInMs: number | undefined;
}

export const initialState: IdleState = {
  isTimingOut: false,
  timeoutSpanInMs: undefined,
};

export const idleFeature = createFeature({
  name: IDLE_FEATURE_KEY,
  reducer: createReducer(
    initialState,
    on(idleActions.onSessionTimingOut, (state, { payload }): IdleState => ({
      ...state,
      isTimingOut: true,
      timeoutSpanInMs: payload.autoLogoutInMs - payload.timeoutWarningInMs,
    })),
    on(
      idleActions.onSessionExtended,
      idleActions.onSessionExtendedRemotely,
      idleActions.signOutRedirect,
      (state): IdleState => ({
        ...state,
        isTimingOut: false,
        timeoutSpanInMs: undefined,
      }),
    ),
  ),
  extraSelectors: (selectState) => ({
    selectLoggedInAndIsNotTimingOut: createSelector(
      oidcFeature.selectIsLoggedIn,
      selectState.selectIsTimingOut,
      (loggedIn, isTimingOut) => loggedIn && !isTimingOut,
    ),
  }),
});
