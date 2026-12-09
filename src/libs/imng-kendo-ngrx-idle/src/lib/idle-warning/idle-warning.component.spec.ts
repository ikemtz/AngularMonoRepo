import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IMNG_KENDO_IDLE_WARNING } from './idle-warning.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { IdleFacade } from '../+state/idle.facade';
import { of } from 'rxjs';
import { readFirst } from 'imng-ngrx-utils/testing';
import { ImngNgrxIdleModule } from '../imng-ngrx-idle.module';
import { KENDO_BUTTON } from '@progress/kendo-angular-buttons';
import { KENDO_DIALOG } from '@progress/kendo-angular-dialog';

describe('IMNG_KENDO_IDLE_WARNING', () => {
  let component: IMNG_KENDO_IDLE_WARNING;
  let fixture: ComponentFixture<IMNG_KENDO_IDLE_WARNING>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IMNG_KENDO_IDLE_WARNING],
      providers: [
        {
          provide: IdleFacade,
          useValue: { isTimingOut$: of(true), timeOutSpanInMs$: of(20) },
        },
      ],
    })
      .overrideComponent(IMNG_KENDO_IDLE_WARNING, {
        remove: {
          imports: [ImngNgrxIdleModule, KENDO_DIALOG, KENDO_BUTTON],
          providers: [IdleFacade],
        },
        add: {
          schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
        },
      })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IMNG_KENDO_IDLE_WARNING);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close', async () => {
    component.isSessionTimingOut$.next(true);
    component.close();
    expect(await readFirst(component.isSessionTimingOut$)).toBe(false);
  });
});
