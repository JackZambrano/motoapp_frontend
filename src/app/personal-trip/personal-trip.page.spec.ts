import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PersonalTripPage } from './personal-trip.page';

describe('PersonalTripPage', () => {
  let component: PersonalTripPage;
  let fixture: ComponentFixture<PersonalTripPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PersonalTripPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
