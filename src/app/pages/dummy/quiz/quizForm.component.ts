import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    AbstractControl,
    AsyncValidatorFn,
    FormArray,
    FormControl,
    FormGroup,
    FormRecord,
    NonNullableFormBuilder,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators,
} from '@angular/forms';
import { TestService } from '../../../services/testService';
import { catchError, map, of, switchMap, timer } from 'rxjs';

export function uniqueEmail(): AsyncValidatorFn {
    const api = inject(TestService);               // call this factory in an injection context
    console.log('calling async cnow-------------------')
    return (control) =>
        timer(400).pipe(                          // debounce; cancelled if value changes
            switchMap(() => api.emailExists(control.value)),
            map(exists => (exists ? { emailTaken: true } : null)),
            catchError(() => of({ emailCheckFailed: true })) // or null, if failures shouldn't block
        );
}



// 1. Start date before end date
export const dateRange = (startKey: string, endKey: string): ValidatorFn =>
    (g: AbstractControl): ValidationErrors | null => {
        const s = g.get(startKey)?.value;
        const e = g.get(endKey)?.value;
        if (!s || !e) return null;
        return new Date(s) < new Date(e) ? null : { dateRange: true }; // use <= to allow same day
    };

// 2. Min <= max (null checks, not falsy checks, so 0 is a valid value)
export const minMax = (minKey: string, maxKey: string): ValidatorFn =>
    (g: AbstractControl): ValidationErrors | null => {
        const min = g.get(minKey)?.value;
        const max = g.get(maxKey)?.value;
        if (min == null || max == null) return null;
        return min <= max ? null : { minMax: { min, max } };
    };

// 5. Conditional required: `target` is required when `trigger` equals `value`
export const requiredIf = (target: string, trigger: string, value: unknown): ValidatorFn =>
    (g: AbstractControl): ValidationErrors | null => {
        const needed = g.get(trigger)?.value === value;
        const filled = !!g.get(target)?.value?.toString().trim();
        return needed && !filled ? { requiredIf: { field: target } } : null;
    };

type Split = FormGroup<{ label: FormControl<string>; percent: FormControl<number> }>;

export const sumTo = (total: number): ValidatorFn =>
    (arr: AbstractControl): ValidationErrors | null => {
        const sum = (arr as FormArray).controls
            .reduce((acc, c) => acc + (Number(c.get('percent')?.value) || 0), 0);
        // tolerance avoids floating point issues like 33.3 + 33.3 + 33.4
        return Math.abs(sum - total) < 0.01 ? null : { sumTo: { expected: total, actual: sum } };
    };

type FormAnswer = FormGroup<{ text: FormControl<string>, isCorrect: FormControl<boolean> }>;

type FormQuestion = FormGroup<{
    questionName: FormControl<string>;
    gender: FormControl<string>;
    password: FormControl<string>;
    email: FormControl<string>;
    confirmpwd: FormControl<string>;
    answers: FormArray<FormAnswer>;
    channels: FormRecord<FormControl<boolean>>
    address: FormRecord<FormControl<string>>
    start: FormControl<string>;
    end: FormControl<string>;
    min: FormControl<number | null>;
    max: FormControl<number | null>;
    contactMethod: FormControl<string>;
    phone: FormControl<string>;
    splits: FormArray<Split>;
}>;

type Form = FormGroup<{
    questions: FormArray<FormQuestion>;
}>;

export const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmpwd')?.value;
    if (!password || !confirm) return null;          // let `required` handle empty values
    return password === confirm ? null : { mismatch: true };
};
const atLeastOneSelected = (group: AbstractControl): ValidationErrors | null => {
    const values = Object.values((group as FormRecord<FormControl<boolean>>).controls)
        .map(c => c.value);
    return values.some(Boolean) ? null : { noneSelected: true };
};
const minAnswers = (n: number): ValidatorFn => (arr) =>
    (arr as FormArray).length >= n ? null : { minAnswers: { required: n } };
const atLeastOneCorrect: ValidatorFn = (arr: AbstractControl): ValidationErrors | null => {
    const answers = (arr as FormArray<FormAnswer>).controls;
    if (!answers.length) return null; // let a separate "min answers" rule handle empty
    return answers.some(a => a.controls.isCorrect.value) ? null : { noCorrectAnswer: true };
};
@Component({
    selector: 'quiz-form',
    standalone: true,
    templateUrl: './quizForm.component.html',
    styleUrl: './quizForm.component.scss',
    imports: [ReactiveFormsModule, CommonModule],
})
export class QuizFormComponent {
    fb = inject(NonNullableFormBuilder);
    quizForm: Form = this.fb.group({
        questions: this.fb.array<FormQuestion>([this.generateQuestion()]),
    });

    generateQuestion(): FormQuestion {
        const channels = { Web: true, Mobile: false, Email: false };
        return this.fb.group({
            questionName: this.fb.control('', [Validators.required, Validators.minLength(3)]),
            answers: this.fb.array<FormAnswer>([], {
                validators: [minAnswers(2), atLeastOneCorrect],
            }),
            address: new FormRecord<FormControl<string>>({ Andrew: new FormControl('2340 Folsom St', { nonNullable: true }) }, { validators: atLeastOneSelected }),
            channels: new FormRecord<FormControl<boolean>>(
                Object.fromEntries(
                    Object.entries(channels).map(([key, checked]) => [key, this.fb.control(checked)])
                ),
                { validators: atLeastOneSelected }
            ),
            email: this.fb.control<string>('angularrox@gmail.com', {
                validators: [Validators.required, Validators.email],
                asyncValidators: [uniqueEmail()],
                updateOn: 'blur',
            }),
            gender: this.fb.control<string>('', Validators.required),
            password: this.fb.control('', Validators.required),
            confirmpwd: this.fb.control('', Validators.required),

            start: [''],
            end: [''],
            min: this.fb.control<number | null>(null),
            max: this.fb.control<number | null>(null),
            contactMethod: ['email'],
            phone: [''],
            splits: this.fb.array<Split>(
                [this.newSplit('A', 50), this.newSplit('B', 50)],
                { validators: [sumTo(100)] }
            ),

        },
            {
                validators: [dateRange('start', 'end'),
                minMax('min', 'max'),
                requiredIf('phone', 'contactMethod', 'phone'), passwordsMatch]
            },
        );
    }

    newSplit(label = '', percent = 0): Split {
        return this.fb.group({
            label: this.fb.control(label, Validators.required),
            percent: this.fb.control(percent, [Validators.min(0), Validators.max(100)]),
        });
    }

    addSplit(q: FormQuestion) {
        q.controls.splits.push(this.newSplit());
    }

    removeSplit(q: FormQuestion, index: number) {
        q.controls.splits.removeAt(index);
    }
    // Object.entries(channels)
    // [['Web', true], ['Mobile', false], ['Email', false]]
    // [['Web', FormControl(true)], ['Mobile', FormControl(false)], ['Email', FormControl(false)]]
    // { Web: FormControl(true), Mobile: FormControl(false), Email: FormControl(false) }
    // Object.fromEntries
    // or
    /*    const controls: Record<string, FormControl<boolean>> = {};
   for (const [key, checked] of Object.entries(channels)) {
       controls[key] = this.fb.control(checked);
   } */
    get questions() {
        return this.quizForm.controls.questions;
    }
    // seed options for a question (e.g. from an API)
    setChannels(q: FormQuestion, options: string[]) {
        options.forEach(o =>
            q.controls.channels.addControl(o, this.fb.control(false))
        );
    }

    addChannel(q: FormQuestion, name: string) {
        const key = name.trim();
        if (key && !q.controls.channels.contains(key)) {
            q.controls.channels.addControl(key, this.fb.control(false));
        }
    }

    removeChannel(q: FormQuestion, key: string) {
        q.controls.channels.removeControl(key);
    }
    addAddress(q: FormQuestion, name: string) {
        const key = name.trim();
        if (key && !q.controls.channels.contains(key)) {
            q.controls.address.addControl(key, this.fb.control('everyvalueistrue'));
        }
    }

    removeAddress(q: FormQuestion, key: string) {
        q.controls.address.removeControl(key);
    }

    addQuestion(): void {
        this.quizForm.controls.questions.push(this.generateQuestion());
    }

    removeQuestion(questionIndex: number): void {
        this.quizForm.controls.questions.removeAt(questionIndex);
    }

    addAnswer(questionIndex: number): void {
        const newAnswer: FormAnswer = this.fb.group({
            text: this.fb.control('', [Validators.required, Validators.minLength(3)]),
            isCorrect: this.fb.control(false),
        });
        this.quizForm.controls.questions
            .at(questionIndex)
            ?.controls?.answers?.push(newAnswer);
    }

    removeAnswer(questionIndex: number, answerIndex: number): void {
        this.quizForm.controls.questions
            .at(questionIndex)
            ?.controls?.answers?.removeAt(answerIndex);
    }

    onSubmit() {
        console.log(this.quizForm.getRawValue());
        if (this.quizForm.invalid) {
            this.quizForm.markAllAsTouched();
            return;
        }
    }

    reset() {
        this.quizForm.reset();
        console.log(this.quizForm.getRawValue());
    }
}