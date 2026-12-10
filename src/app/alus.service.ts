import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { OdataAlus } from './models/odata.alus.model';
import { Alus } from './models/alusrekisteri';

@Injectable({
  providedIn: 'root'
})
export class AlusService {
  private registry$: Observable<OdataAlus> | null = null;

  constructor(private http: HttpClient) {}

  getAlusList(): Observable<OdataAlus> {
    if (!this.registry$) {
      this.registry$ = this.http
        .get<OdataAlus>('/assets/JSON/Alusrekisteri.json')
        .pipe(shareReplay(1));
    }

    return this.registry$;
  }

  getAlusDetails(id: number): Observable<Alus> {
    return this.getAlusList().pipe(
      map(({ value }) => {
        const alus = value.find(record => record.ID === id);
        if (!alus) {
          throw new Error(`Alusta ID:llä ${id} ei löydy paikallisesta rekisteristä.`);
        }
        return alus;
      })
    );
  }
}