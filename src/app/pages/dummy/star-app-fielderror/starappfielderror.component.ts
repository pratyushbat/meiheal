import { CommonModule } from "@angular/common";
import { Component, forwardRef, Input, OnInit, signal } from "@angular/core";
import { ControlValueAccessor, FormControl, FormGroup, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from "@angular/forms";
@Component({
  selector: 'starr-fielderror',
  templateUrl: './starappfielderror.component.html',
  styleUrl: './starappfielderror.component.scss',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CommonModule]
})
export class StarAppFieldErrorComponent implements OnInit {
  @Input()
  public formField!: FormControl;

  @Input()
  public fieldName!: string;


  ngOnInit(): void {

  }

}
