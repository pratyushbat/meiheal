import { Component, forwardRef, inject, OnInit, signal } from "@angular/core";
import { ControlValueAccessor, FormBuilder, NG_VALUE_ACCESSOR, ReactiveFormsModule, Validators } from "@angular/forms";
import { StarRRatingComponent } from "../star-rating/starrating.component";
import { StarAppInputComponent } from "../star-app-input/starappinput.component";
import { JsonPipe } from "@angular/common";
import { StarAppInputPasswordComponent } from "../star-app-input-password/starappinputpwd.component";
@Component({
  selector: 'startone',
  templateUrl: './startone.component.html',
  styleUrl: './startone.component.scss',
  standalone: true,

  imports: [StarRRatingComponent, ReactiveFormsModule, JsonPipe, StarAppInputComponent, StarAppInputPasswordComponent]
})
export class StarOnePComponent implements OnInit {

  fb = inject(FormBuilder);

  form = this.fb.group({
    rating: [4, Validators.required],   // FormControl<number>
    name: ['ravi', [Validators.required]],   // FormControl<number>
    email: ['ravi@gmail.com', [Validators.required]],   // FormControl<number>
    password: ['', [Validators.required]],   // FormControl<number>
  });

  ngOnInit(): void {

  }

  onSubmit() {
    console.log('onsubmiyt')
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // Payload includes 'dynamicSection' containing child data
    console.log('Submission:', this.form.getRawValue());
  }

}
