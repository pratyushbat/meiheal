import { CommonModule } from '@angular/common';
import { Component, Directive, forwardRef, inject, input } from '@angular/core';
import {
    AbstractControl,
    FormArray,
    FormControl,
    FormGroup,
    FormRecord,
    FormsModule,
    NG_VALIDATORS,
    NonNullableFormBuilder,
    ReactiveFormsModule,
    ValidationErrors,
    Validator,
    ValidatorFn,
    Validators,
} from '@angular/forms';
export function forbiddenNameValidator(nameRe: RegExp): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const forbidden = nameRe.test(control.value);
        return forbidden ? { forbiddenName: { value: control.value } } : null;
    };
}

@Directive({
    selector: '[appForbiddenName]',
    providers: [
        {
            provide: NG_VALIDATORS,
            useExisting: forwardRef(() => ForbiddenValidatorDirective),
            multi: true,
        },
    ],
})
export class ForbiddenValidatorDirective implements Validator {
    readonly forbiddenName = input<string>('', { alias: 'appForbiddenName' });

    validate(control: AbstractControl): ValidationErrors | null {
        return this.forbiddenName()
            ? forbiddenNameValidator(new RegExp(this.forbiddenName(), 'i'))(control)
            : null;
    }
}



@Directive({
    selector: '[appNoWhitespace]',
    standalone: true,
    providers: [
        {
            provide: NG_VALIDATORS,
            useExisting: forwardRef(() => NoWhitespaceValidator),
            multi: true,
        },
    ],
})
export class NoWhitespaceValidator implements Validator {
    validate(control: AbstractControl): ValidationErrors | null {
        const value = control.value;

        if (!value) return null;

        return /\s/.test(value)
            ? { noWhitespace: true }
            : null;
    }
}

type FormQuestion = FormGroup<{
    name: FormControl<string>;
    email: FormControl<string>;

}>;

type Form = FormGroup<{
    questions: FormArray<FormQuestion>;
    answer: FormControl<string>;
    features: FormGroup<{
        engine: FormControl<string>;
        mileage: FormControl<string>;
    }>
}>;



@Component({
    selector: 't-quiz-form',
    standalone: true,
    templateUrl: './tquizForm.component.html',
    styleUrl: './tquizForm.component.scss',
    imports: [FormsModule, NoWhitespaceValidator, CommonModule, ReactiveFormsModule],
})
export class TQuizFormComponent {

    submitted = false;

    user = {
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        gender: '',
        dob: '',
        phone: '',
        country: '',
        state: '',
        city: '',
        address: '',
        accountType: 'personal',
        companyName: '',
        skills: [''],
        experience: '',
        terms: false,
        newsletter: false,
    };

    countries = ['India', 'USA', 'Germany', 'France'];

    states = ['Delhi', 'Bihar', 'Uttar Pradesh', 'Maharashtra'];

    skills = ['Angular', 'React', 'JavaScript', 'TypeScript', 'Node.js'];

    addSkill() {
        this.user.skills.push('');
    }

    removeSkill(index: number) {
        if (this.user.skills.length > 1) {
            this.user.skills.splice(index, 1);
        }
    }

    onCountryChange() {
        this.user.state = '';
        this.user.city = '';
    }

    onSubmit(form: any) {
        this.submitted = true;

        if (form.invalid) {
            form.control.markAllAsTouched();
            return;
        }

        if (this.user.password !== this.user.confirmPassword) {
            return;
        }

        console.log('Form submitted:', form.value);
        console.log('Component model:', this.user);
    }

    resetForm(form: any) {
        form.resetForm();

        this.user = {
            firstName: '',
            lastName: '',
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
            gender: '',
            dob: '',
            phone: '',
            country: '',
            state: '',
            city: '',
            address: '',
            accountType: 'personal',
            companyName: '',
            skills: [''],
            experience: '',
            terms: false,
            newsletter: false,
        };

        this.submitted = false;
    }


    // reactive form 
    fb = inject(NonNullableFormBuilder);
    quizForm: Form = this.fb.group({
        questions: this.fb.array<FormQuestion>([
            this.fb.group({
                name: this.fb.control('adsf', [Validators.required, Validators.minLength(3)]),
                email: this.fb.control('', [Validators.required])
            })
        ]),
        answer: this.fb.control(''),
        features: this.fb.group({
            engine: '',
            mileage: ''
        })
    });
    submitquiza() {
        console.log(this.quizForm.getRawValue())
    }

}