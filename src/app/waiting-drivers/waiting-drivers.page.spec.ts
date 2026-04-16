import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WaitingDriversPage } from './waiting-drivers.page';

describe('WaitingDriversPage', () => {
  let component: WaitingDriversPage;
  let fixture: ComponentFixture<WaitingDriversPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(WaitingDriversPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
