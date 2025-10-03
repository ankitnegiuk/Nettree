import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MermaidViewComponent } from './mermaid-view.component';

describe('MermaidViewComponent', () => {
  let component: MermaidViewComponent;
  let fixture: ComponentFixture<MermaidViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MermaidViewComponent]
    });
    fixture = TestBed.createComponent(MermaidViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
