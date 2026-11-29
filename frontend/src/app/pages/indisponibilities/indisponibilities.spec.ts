import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Indisponibilities } from './indisponibilities';

describe('Indisponibilities', () => {
  let component: Indisponibilities;
  let fixture: ComponentFixture<Indisponibilities>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Indisponibilities],
    }).compileComponents();

    fixture = TestBed.createComponent(Indisponibilities);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
