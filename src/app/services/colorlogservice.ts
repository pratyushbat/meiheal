import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ColorLogService {

    log(val: any) {
        console.log(`%c [ColorLogService]: ${val} `, 'background: #222; color: #bada55');
    }
}