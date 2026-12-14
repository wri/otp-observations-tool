

import { fromEvent as observableFromEvent, ReplaySubject } from 'rxjs';

import {startWith, map, debounceTime} from 'rxjs/operators';
import { Injectable } from '@angular/core';





@Injectable()
export class ResponsiveService {

  private resize$ = new ReplaySubject<number>(1);

  get onResize() {
    return this.resize$;
  }

  constructor() {
    observableFromEvent(window, 'resize').pipe(
      debounceTime(300),
      map(() => window.innerWidth),
      startWith(window.innerWidth), )
      .subscribe(width => this.resize$.next(width));
  }

}
