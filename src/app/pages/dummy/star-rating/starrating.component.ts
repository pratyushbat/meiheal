import { Component, forwardRef, OnInit, signal } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from "@angular/forms";
@Component({
  selector: 'starr-rating',
  templateUrl: './starrating.component.html',
  styleUrl: './starrating.component.scss',
  standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => StarRRatingComponent),
    multi: true,
  }],
  imports: [ReactiveFormsModule]
})
export class StarRRatingComponent implements ControlValueAccessor {
  value = signal(0);
  disabled = signal(false);
  onTouched: () => void = () => { };
  private onChange: (v: number) => void = () => { };
  select(v: number) {
    console.log('select is called', v)
    if (this.disabled()) return;
    this.value.set(v);
    this.onChange(v);        // view → model
    this.onTouched();
  }
  // called when form is initialized
  // and called when setvalue and patch value is called in formcontrol
  writeValue(v: number | null) {          // model → view
    console.log('writeValue is called', v)
    this.value.set(v ?? 0);
  }


  registerOnChange(fn: (v: number) => void) { this.onChange = fn; }
  // control loosing focus for validation error
  registerOnTouched(fn: () => void) { this.onTouched = fn; }

  // wait for input to be diablesd
  setDisabledState(d: boolean) {
    console.log('setDisabledState is called', d)
    this.disabled.set(d);
  }

}
