import { Injectable } from '@angular/core';
import { delay, Observable, of, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TestService {
    index = 0;

    add(): number {
        return ++this.index;
    }

    private takenEmails = new Set(['test@example.com', 'admin@example.com']);

    emailExists(email: string): Observable<boolean> {
        console.log('checking email now')
        // simulate a server failure to test catchError
        if (email === 'error@example.com') {
            return throwError(() => new Error('Server error')).pipe(delay(500));
        }
        return of(this.takenEmails.has(email.trim().toLowerCase())).pipe(delay(600));
    }
}