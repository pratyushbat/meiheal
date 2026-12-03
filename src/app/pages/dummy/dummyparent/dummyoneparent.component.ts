
import { ChangeDetectorRef, Component, computed, inject, OnDestroy, OnInit, signal, viewChild, viewChildren } from '@angular/core';
import { DummyOneComponent } from '../dummyone/dummyone.component';
import { HttpClient } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, map, of, startWith, Subject, switchMap, takeUntil } from 'rxjs';
import { AsyncPipe, DecimalPipe, JsonPipe } from '@angular/common';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { LocalFormComponent } from '../localform/localform.component';
import { ForeignFormComponent } from '../foreignform/foreignform.component';
function lengthBetween(min: number, max: number): ValidatorFn {
  return (ctrl) => {
    const len = (ctrl as FormArray).length;
    return len < min || len > max ? { length: { min, max, actual: len } } : null;
  };
}
interface Option { id: number; label: string; };
export const minSelected = (min: number): ValidatorFn => c => {
  const n = (c as FormArray).getRawValue().filter(Boolean).length;
  return n >= min ? null : { minSelected: { min, actual: n } };
};
@Component({
  selector: 'dummyoneparent',
  templateUrl: './dummyoneparent.component.html',
  styleUrl: './dummyoneparent.component.scss',
  standalone: true,
  imports: [DummyOneComponent, DecimalPipe, AsyncPipe, ReactiveFormsModule, JsonPipe, LocalFormComponent, ForeignFormComponent]
})
export class DummyParentComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  counter = 10;
  cdr = inject(ChangeDetectorRef)
  username = signal('Pratyush');
  child = viewChild.required(DummyOneComponent);
  childName = computed(() => {
    return this.child()?.name() ?? 'No child';
  });
  children = viewChildren(DummyOneComponent);

  private http = inject(HttpClient);
  user$ = of({ name: 'Adam Kim', role: 'admin', active: true });

  options: Option[] = [
    { id: 1, label: 'Admin' }, { id: 2, label: 'Editor' }, { id: 3, label: 'Viewer' },
  ];
  selectedIds = [2];   // e.g. from the API

  form = this.fb.group({
    name: ['', Validators.required],
    userType: ['local', Validators.required], // Switcher
    dynamicSection: this.fb.array([]),   // The Slot
    // We use FormArray to hold the dynamic section
    additionalInfo: this.fb.array([]),
    skills: this.fb.array([this.fb.group({ 'name': 'Angualr', 'year': 20 }), this.fb.group({ 'name': 'React', 'year': 10 })]),
    items: this.fb.array([this.buildItem()]),
    phones: this.fb.array<FormControl<string>>([], { validators: [Validators.required] }),

    roles: this.fb.array<FormControl<boolean>>(
      this.options.map(o => this.fb.nonNullable.control(this.selectedIds.includes(o.id))),
      minSelected(1),
    ),
    orders: this.fb.array([
      this.createOrder(['Laptop', 'Mouse', 'Keyboard']),
    ]),

  });


  get orders(): FormArray {
    return this.form.get('orders') as FormArray;
  }

  items1(i: number): FormArray {
    return this.orders.at(i).get('items1') as FormArray;
  }

  private createOrder(items: string[] = ['']) {
    return this.fb.group({
      items1: this.fb.array(
        items.map((v) => this.fb.control(v, Validators.required))
      ),
    });
  }

  addOrder() {
    this.orders.push(this.createOrder());
  }

  removeOrder(i: number) {
    this.orders.removeAt(i);
  }

  addItem1(i: number) {
    this.items1(i).push(this.fb.control('', Validators.required));
  }

  removeItem1(i: number, j: number) {
    this.items1(i).removeAt(j);
  }


  private destroy$ = new Subject<void>();
  selectedIds$ = this.roles.valueChanges.pipe(
    map(v => this.options.filter((_, i) => v[i]).map(o => o.id)),
  );
  ngOnInit(): void {
    console.log('this.child()')
    console.log(this.child())
    console.log('this.childen()')
    console.log(this.children())
    console.log(this.childName())

    this.form.controls.userType.valueChanges
      .pipe(
        startWith(this.form.controls.userType.value),
        filter(Boolean),
        takeUntil(this.destroy$)
      )
      .subscribe((type) => {
        this.dynamicSection.clear();
        this.additionalInfo.clear();
        this.updateFormSchema(type);
      });

  }

  buildItem(v?: Partial<any>) {
    return this.fb.nonNullable.group({
      name: [v?.name ?? '', Validators.required],
      qty: [v?.qty ?? 1, [Validators.required, Validators.min(1)]],
      price: [v?.price ?? 0, Validators.min(0)],
    });
  }
  get items() { return this.form.controls.items; } // FormArray of the group above
  addItem() { this.items.push(this.buildItem()); }
  removeItem(i: number) { this.items.removeAt(i); }

  rowTotal(i: number) {
    const { qty, price } = this.items.at(i).getRawValue();
    return qty * price;
  }


  get skills() { return this.form.controls.skills as FormArray; }
  removeSkills(i: number) { this.skills.removeAt(i); }

  get roles() { return this.form.controls.roles; }

  get selected(): number[] {
    return this.roles.getRawValue().flatMap((on, i) => (on ? [this.options[i].id] : []));
  }


  get phones() { return this.form.controls.phones; }
  addPhone() { this.phones.push(this.fb.nonNullable.control('', { validators: [lengthBetween(1, 5), Validators.pattern(/^[6-9]\d{9}$/), Validators.required] })); }
  removePhone(i: number) { this.phones.removeAt(i); }

  get dynamicSection(): FormArray {
    return this.form.controls.dynamicSection as FormArray;
  }
  get additionalInfo(): FormArray {
    return this.form.controls.additionalInfo as FormArray;
  }
  // 3. Handle the form provided by the child
  onChildFormReady(childForm: FormGroup) {
    queueMicrotask(() => {
      this.dynamicSection.clear();
      this.dynamicSection.push(childForm); // Attach new form

    });
    // Now, this.form.valid includes the child form's validation status
  }


  // 3. Dynamic Schema Switching Logic
  private updateFormSchema(type: string) {
    this.additionalInfo.clear(); // Clear existing controls

    if (type === 'local') {
      // Schema for Locals: Resident ID
      const localGroup = this.fb.group({
        residentId: ['', [Validators.required, Validators.pattern(/^\d{6}-\d{7}$/)]]
      });
      this.additionalInfo.push(localGroup);

    } else if (type === 'foreigner') {
      // Schema for Foreigners: Passport & Nationality
      const foreignerGroup = this.fb.group({
        passportNum: ['', Validators.required],
        nationality: ['', Validators.required]
      });
      this.additionalInfo.push(foreignerGroup);
    }
  }


  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // Payload includes 'dynamicSection' containing child data
    console.log('Submission:', this.form.getRawValue());
  }


  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
