import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Meriradionumerot } from './models/shipsignalnumber';

@Injectable({
  providedIn: 'root'
})
export class MeriradionumeroService {

  constructor(private http: HttpClient) { }

  getMeriradioList(): Observable<Meriradionumerot[]> {
    return this.http.get<Meriradionumerot[]>('/assets/JSON/Laivaluettelo.json');
  }
}

