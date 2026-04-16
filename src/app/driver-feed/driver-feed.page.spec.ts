import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DriverFeedPage } from './driver-feed.page';

describe('DriverFeedPage', () => {
  let component: DriverFeedPage;
  let fixture: ComponentFixture<DriverFeedPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DriverFeedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
