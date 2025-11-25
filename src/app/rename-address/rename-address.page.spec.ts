import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RenameAddressPage } from './rename-address.page';

describe('RenameAddressPage', () => {
  let component: RenameAddressPage;
  let fixture: ComponentFixture<RenameAddressPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RenameAddressPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
