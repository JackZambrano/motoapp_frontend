import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TripInProgressPage } from './trip-in-progress.page';

describe('TripInProgressPage', () => {
  let component: TripInProgressPage;
  let fixture: ComponentFixture<TripInProgressPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TripInProgressPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
