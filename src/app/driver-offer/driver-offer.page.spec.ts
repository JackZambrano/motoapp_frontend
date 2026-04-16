import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DriverOfferPage } from './driver-offer.page';

describe('DriverOfferPage', () => {
  let component: DriverOfferPage;
  let fixture: ComponentFixture<DriverOfferPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DriverOfferPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
