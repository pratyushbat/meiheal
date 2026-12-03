import { afterNextRender, ChangeDetectorRef, Component, effect, ElementRef, EventEmitter, Inject, inject, Injector, model, OnDestroy, OnInit, Output, PLATFORM_ID, signal, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { Meta } from '@angular/platform-browser';
import { DietService } from '../../../services/diet.service';


@Component({
  selector: 'foreignform',
  templateUrl: './foreignform.component.html',
  styleUrl: './foreignform.component.scss',
  standalone: true,
  imports: [ReactiveFormsModule]
})
export class ForeignFormComponent implements OnInit {


  @ViewChild(FormGroupDirective) formDirective!: FormGroupDirective;
  private fb = inject(FormBuilder);

  // 1. Manage internal form group independently
  form: FormGroup = this.fb.group({
    residentId: ['', [Validators.required, Validators.pattern(/^\d{6}-\d{7}$/)]]
  });
  // 2. Emit the form instance to the parent
  @Output() formReady = new EventEmitter<FormGroup>();


  ngOnInit(): void {

    this.formReady.emit(this.form);

  }





}
