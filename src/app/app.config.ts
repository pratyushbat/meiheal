import { ApplicationConfig, ErrorHandler, importProvidersFrom, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { API_URL, APP_CONFIG, UPID } from '../../backend/config/constants';
import { environment } from '../environments/environment';
import { ChunkErrorHandler } from '../../backend/config/chunk-error-handdler';
import { HttpClient, provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import { ssrApiInterceptor } from './interceptor/ssr-api.interceptor';
import { AuthService } from './services/auth.service';
import { firstValueFrom } from 'rxjs';
import { LucideAngularModule, Home, Phone, ArrowUp, CircleX, FolderCode, ShoppingCart, Wallet, BadgeCheck, BadgeDollarSign, Gem, Sparkles, Crown, Hospital, Globe, SendHorizontal, Users, Medal, MapPin, User, Heart, Salad, ChartLine, MessageCircleDashed, Package, Timer, Search, Menu, X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-angular';
import { configFactory } from './interceptor/configFactory';
import { ColorLogService } from './services/colorlogservice';
import { LogService } from './services/log.service';
import { NewTestService } from './services/newTestService';
import { TestService } from './services/testService';
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    {
      provide: LogService,
      useClass: ColorLogService, // replacing service here
    },
    // useClass: “When this token is requested, create a new instance of that class.” Even if two tokens use the same class, they will get separate instances.
    // useExisting: “When this token is requested, give me the existing instance that is already associated with that other token.” This allows two tokens to share a single instance, acting as an alias. Understanding this distinction allows you to leverage Angular’s Dependency Injection system with greater flexibility and power.
    // TestService, NewTestService,
    // { provide: NewTestService, useClass: TestService },
    { provide: NewTestService, useExisting: TestService },
    {
      provide: API_URL,
      useValue: environment.production ? environment.apiUrl : environment.apiUrlL,
    }, {
      provide: UPID,
      useFactory: () => {
        return "someValue";
      }
    },
    {
      provide: APP_CONFIG,
      useFactory: configFactory,
      // for modern below not requried
      deps: [AuthService, HttpClient]
    },
    { provide: ErrorHandler, useClass: ChunkErrorHandler },
    provideRouter(routes),
    importProvidersFrom(LucideAngularModule.pick({ Home, Phone, ArrowUp, CircleX, FolderCode, ShoppingCart, Wallet, BadgeCheck, BadgeDollarSign, Gem, Sparkles, Crown, Hospital, Globe, SendHorizontal, Users, Medal, MapPin, User, Heart, Salad, ChartLine, MessageCircleDashed, Package, Timer, Search, Menu, X, ChevronLeft, ChevronRight, ArrowRight })),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withInterceptors([ssrApiInterceptor]), withXsrfConfiguration({ /* if you use XSRF */ })),
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      return firstValueFrom(auth.logUserData());
    })
  ]
};
