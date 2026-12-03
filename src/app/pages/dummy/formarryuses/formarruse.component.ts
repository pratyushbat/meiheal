import { afterNextRender, ChangeDetectorRef, Component, effect, ElementRef, EventEmitter, Inject, inject, Injector, model, OnDestroy, OnInit, Output, PLATFORM_ID, signal, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { Meta } from '@angular/platform-browser';
import { DietService } from '../../../services/diet.service';


@Component({
    selector: 'formarruse',
    templateUrl: './formarruse.component.html',
    styleUrl: './formarruse.component.scss',
    standalone: true,
    imports: [ReactiveFormsModule]
})
export class FormarruseComponent implements OnInit {
    fb = inject(FormBuilder)
    emails = this.fb.array<FormControl<string>>([this.newEmail()]);

    newEmail() {
        return this.fb.nonNullable.control('', [Validators.required, Validators.email]);
    }

    add() { this.emails.push(this.newEmail()); }
    remove(i: number) { if (this.emails.length > 1) this.emails.removeAt(i); }



    ngOnInit(): void {

        // submit: clean the values
        const list = this.emails.value.map(e => e.trim()).filter(Boolean);
        console.log('list', list)
    }





}
