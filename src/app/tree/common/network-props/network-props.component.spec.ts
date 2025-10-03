import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkPropsComponent } from './network-props.component';

describe('NetworkPropsComponent', () => {
  let component: NetworkPropsComponent;
  let fixture: ComponentFixture<NetworkPropsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NetworkPropsComponent]
    });
    fixture = TestBed.createComponent(NetworkPropsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
