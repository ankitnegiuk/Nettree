import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NettreeComponent } from './nettree.component';

describe('NettreeComponent', () => {
  let component: NettreeComponent;
  let fixture: ComponentFixture<NettreeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NettreeComponent]
    });
    fixture = TestBed.createComponent(NettreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
