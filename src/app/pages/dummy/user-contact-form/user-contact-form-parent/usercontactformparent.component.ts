import { Component } from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { UserContactFormComponent } from '../usercontactform.component';
import { CommonModule } from '@angular/common';
import { QuizFormComponent } from '../../quiz/quizForm.component';
import { TQuizFormComponent } from '../../t-quiz/tquizForm.component';



declare let gtag: Function;

@Component({
  selector: 'usercontactformparent',
  templateUrl: './usercontactformparent.component.html',
  styleUrl: './usercontactformparent.component.scss',
  standalone: true,
  imports: [ReactiveFormsModule, UserContactFormComponent, CommonModule, QuizFormComponent, TQuizFormComponent]
})
export class UserContactFormParentComponent {


}
