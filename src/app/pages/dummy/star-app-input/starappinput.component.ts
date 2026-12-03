import { CommonModule } from "@angular/common";
import { Component, forwardRef, Input, OnInit, signal } from "@angular/core";
import { ControlValueAccessor, FormControl, FormGroup, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from "@angular/forms";
import { StarAppFieldErrorComponent } from "../star-app-fielderror/starappfielderror.component";
@Component({
  selector: 'starr-appinput',
  templateUrl: './starappinput.component.html',
  styleUrl: './starappinput.component.scss',
  standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => StarAppInputComponent),
    multi: true,
  }],
  imports: [ReactiveFormsModule, FormsModule, CommonModule, StarAppFieldErrorComponent]
})
export class StarAppInputComponent implements OnInit, ControlValueAccessor {
  @Input()
  public parentForm!: FormGroup;

  @Input()
  public fieldName!: string;
  @Input()
  public label!: string;



  value = signal('');
  disabled = signal(false);
  onChange: (v: string) => void = () => { };
  onTouched: () => void = () => { };

  get formField(): FormControl {
    return this.parentForm.get(this.fieldName) as FormControl;
  }


  public onChangged(event: Event): void {
    const value: string = (<HTMLInputElement>event.target).value;
    this.onChange(value);
  }

  writeValue(v: string | null) {          // model → view
    console.log('writeValue is called', v)
    this.value.set(v ?? '');
  }

  registerOnChange(fn: (v: string) => void) { this.onChange = fn; }
  registerOnTouched(fn: () => void) { this.onTouched = fn; }
  setDisabledState(d: boolean) {
    console.log('setDisabledState is called', d)
    this.disabled.set(d);
  }
  ngOnInit(): void {

  }



}
