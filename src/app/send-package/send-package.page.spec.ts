import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SendPackagePage } from './send-package.page';

describe('SendPackagePage', () => {
  let component: SendPackagePage;
  let fixture: ComponentFixture<SendPackagePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SendPackagePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
