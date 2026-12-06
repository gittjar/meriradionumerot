import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OdataAlus } from './models/odata.alus.model';
import { Alus } from './models/alusrekisteri';
import { TRAFICOM_API_BASE_URL } from './traficom-api.config';

@Injectable({
  providedIn: 'root'
})
export class AlusService {

  private readonly apiUrl = `${TRAFICOM_API_BASE_URL}/api/v13`;

  constructor(private http: HttpClient) {}

  getAlusList(): Observable<OdataAlus> {
    return this.http.get<OdataAlus>(`${this.apiUrl}/Alusrekisteri`);
  }

  getAlusDetails(ID: number): Observable<Alus> {
    return this.http.get<Alus>(`${this.apiUrl}/Alusrekisteri(${ID})`);
  }
}