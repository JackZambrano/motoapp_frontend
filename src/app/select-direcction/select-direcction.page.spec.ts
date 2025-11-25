import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectDirecctionPage } from './select-direcction.page';

describe('SelectDirecctionPage', () => {
  let component: SelectDirecctionPage;
  let fixture: ComponentFixture<SelectDirecctionPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectDirecctionPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
