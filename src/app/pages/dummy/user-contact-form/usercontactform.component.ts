import { Component, OnInit } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule, } from '@angular/forms';
import { UserContactComponent } from './user-contact/usercontact.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'usercontactform',
  templateUrl: './usercontactform.component.html',
  styleUrl: './usercontactform.component.scss',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, UserContactComponent,]
})
export class UserContactFormComponent implements OnInit {


  public userContactForm !: FormGroup;


  ngOnInit(): void {
    this.generateUserContactForm();
  }

  get contacts(): FormArray<FormGroup> {
    return this.userContactForm.get('contacts') as FormArray<FormGroup>;
  }

  generateUserContactForm() {

    this.userContactForm = new FormGroup({
      contacts: new FormArray([
        UserContactComponent.addUserContactItem(),
        UserContactComponent.addUserContactItem(),
      ])
    })
  }

  public addUserContactItem() {
    this.contacts.push(UserContactComponent.addUserContactItem())
  }

  submitUSerContactForm() {

    console.log(this.userContactForm.value)
  }

  deleteContact(index: number) {
    console.log('delete contact')
    this.contacts.removeAt(index);
  }

}
