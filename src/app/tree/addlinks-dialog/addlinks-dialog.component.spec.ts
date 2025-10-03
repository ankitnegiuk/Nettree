import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddlinksDialogComponent } from './addlinks-dialog.component';

describe('AddlinksDialogComponent', () => {
  let component: AddlinksDialogComponent;
  let fixture: ComponentFixture<AddlinksDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddlinksDialogComponent]
    });
    fixture = TestBed.createComponent(AddlinksDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
