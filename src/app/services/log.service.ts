import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class LogService {

    log(val: any) {
        console.log('[Value is]: ', val)
    }
}