import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewNettreeComponent } from './new-nettree.component';

describe('NewNettreeComponent', () => {
  let component: NewNettreeComponent;
  let fixture: ComponentFixture<NewNettreeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NewNettreeComponent]
    });
    fixture = TestBed.createComponent(NewNettreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
