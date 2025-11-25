import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreatedDestinationPage } from './created-destination.page';

describe('CreatedDestinationPage', () => {
  let component: CreatedDestinationPage;
  let fixture: ComponentFixture<CreatedDestinationPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CreatedDestinationPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
