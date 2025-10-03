import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnetViewComponent } from './unet-view.component';

describe('UnetViewComponent', () => {
  let component: UnetViewComponent;
  let fixture: ComponentFixture<UnetViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UnetViewComponent]
    });
    fixture = TestBed.createComponent(UnetViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
