import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';


@Component({
  selector: 'app-user-contact',
  templateUrl: './usercontact.component.html',
  styleUrl: './usercontact.component.scss',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule]
})
export class UserContactComponent {

  @Input()
  public childForm!: FormGroup;

  @Input()
  public arrayIndex!: number;

  @Output()
  deleteContactEvent: EventEmitter<any> = new EventEmitter<any>();

  @Input()
  totalContacts!: number;

  constructor() { }

  static addUserContactItem(): FormGroup {
    return new FormGroup({
      name: new FormControl('', { validators: [Validators.required] }),
      email: new FormControl('', { validators: [Validators.required] }),
    })
  }

  get nameField() {
    return this.childForm.get('name') as FormControl;
  }
  get emailField() {
    return this.childForm.get('email') as FormControl;
  }

  deletAtIndex(index) {
    console.log('delete at ndex', index)
    this.deleteContactEvent.emit(index);
  }
}
