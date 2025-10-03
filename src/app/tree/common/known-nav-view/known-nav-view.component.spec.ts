import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KnownNavViewComponent } from './known-nav-view.component';

describe('KnownNavViewComponent', () => {
  let component: KnownNavViewComponent;
  let fixture: ComponentFixture<KnownNavViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [KnownNavViewComponent]
    });
    fixture = TestBed.createComponent(KnownNavViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
