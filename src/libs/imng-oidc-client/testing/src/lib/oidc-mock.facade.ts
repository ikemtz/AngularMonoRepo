/// <reference types="jest" />
import { jest } from '@jest/globals';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OidcMockFacade {
  loggedIn$ = new BehaviorSubject<boolean>(true);
  /**
   * Convenient function to wait for OIDC dependencies to be loaded.
   */
  public waitForAuthenticationLoaded: () => Observable<boolean> = jest.fn(() =>
    of(true),
  );
}
