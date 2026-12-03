import { HttpClient } from "@angular/common/http";
import { AuthService } from "../services/auth.service";
import { environment } from "../../environments/environment";
import { Router } from "@angular/router";
import { inject } from "@angular/core";

// export function configFactory(
//     authService: AuthService,
//     http: HttpClient
// ) {
//     return {
//         isLoggedIn: authService.isLoggedIn(),
//         apiUrl: environment.apiUrl
//     };
// }
// or

export function configFactory() {
    const authService = inject(AuthService);
    const router = inject(Router);

    return {
        isLoggedIn: authService.isLoggedIn(),
        currentUrl: router.url
    };
}