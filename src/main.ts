import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { FlightDashboardComponent } from './app/flight-dashboard.component';

bootstrapApplication(FlightDashboardComponent, appConfig)
  .catch((err) => console.error(err));
