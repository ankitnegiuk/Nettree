import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabFileComponent } from './known-nav.component';

describe('TabFileComponent', () => {
  let component: TabFileComponent;
  let fixture: ComponentFixture<TabFileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TabFileComponent]
    });
    fixture = TestBed.createComponent(TabFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
