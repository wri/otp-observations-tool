import 'reflect-metadata';
import { SeveritiesService } from 'app/services/severities.service';
import { LawsService } from 'app/services/laws.service';
import { ObservationDocumentsService } from 'app/services/observation-documents.service';
import { ObservationReportsService } from 'app/services/observation-reports.service';
import { PageNotFoundComponent } from 'app/pages/page-not-found/page-not-found.component';
import { SubcategoriesService } from 'app/services/subcategories.service';
import { ResponsiveService } from 'app/services/responsive.service';
import { AlreadyLoggedGuard } from 'app/services/already-logged.guard';
import { UserRoleGuard } from 'app/services/user-role.guard';
import { CategoriesService } from 'app/services/categories.service';
import { OperatorsService } from 'app/services/operators.service';
import { ObserversService } from 'app/services/observers.service';
import { GovernmentsService } from 'app/services/governments.service';
import { HeaderComponent } from 'app/shared/header/header.component';
import { UsersService } from 'app/services/users.service';
import { FmusService } from 'app/services/fmus.service';
import { DatastoreService } from 'app/services/datastore.service';
import { CountriesService } from 'app/services/countries.service';
import { AuthService } from 'app/services/auth.service';
import { TokenService } from 'app/services/token.service';
import { LoginComponent } from 'app/pages/login/login.component';
import { AppComponent } from 'app/app.component';
import { AppRoutingModule } from 'app/app-routing.module';
import { SharedModule } from 'app/shared/shared.module';
import { NotificationsComponent } from 'app/shared/notifications/notifications.component';
import { ConfirmDialogComponent } from 'app/shared/confirm-dialog/confirm-dialog.component';
import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, Injectable, NgModule } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { ObservationsService } from 'app/services/observations.service';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { apiInterceptorProvider } from 'app/services/api-interceptor';

import * as Sentry from '@sentry/browser'

import { environment } from 'environments/environment';

Sentry.init({
  dsn: environment.SENTRY_DSN,
  environment: (() => {
    if (environment.apiUrl.includes('staging')) return 'staging';

    return environment.production ? 'production' : 'development';
  })(),
  integrations: [
    Sentry.rewriteFramesIntegration(),
  ],
  // SDK 11 collects cookies by default (GA/Hotjar IDs here); SDK 7 never sent them.
  dataCollection: { cookies: false },
})

@Injectable()
export class SentryErrorHandler implements ErrorHandler {
  constructor() {}
  handleError(error) {
    Sentry.captureException(error.originalError || error);
    console.error(error)
  }
}

@NgModule({
  // Only the app shell, the login screen and the 404 page are eager. Every feature area is
  // declared in its own lazily loaded module (see AppRoutingModule).
  declarations: [
    AppComponent,
    HeaderComponent,
    LoginComponent,
    PageNotFoundComponent,
    NotificationsComponent,
    ConfirmDialogComponent
  ],
  imports: [
    BrowserModule,
    SharedModule,
    AppRoutingModule
  ],
  // Services stay in the root injector so lazy modules share the same singletons.
  providers: [
    TokenService,
    AuthService,
    AlreadyLoggedGuard,
    UserRoleGuard,
    GovernmentsService,
    CountriesService,
    DatastoreService,
    UsersService,
    ObservationsService,
    SubcategoriesService,
    ObserversService,
    FmusService,
    OperatorsService,
    CategoriesService,
    ObservationReportsService,
    ObservationDocumentsService,
    LawsService,
    SeveritiesService,
    ResponsiveService,
    apiInterceptorProvider,
    { provide: ErrorHandler, useClass: SentryErrorHandler },
    // Replaces HttpClientModule, removed in v18. `withInterceptorsFromDi` keeps the
    // HTTP_INTERCEPTORS-based apiInterceptorProvider above working.
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: './assets/locale/', suffix: '.json' })
    })
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
