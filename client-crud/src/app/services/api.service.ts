import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {

  // URL backend Node.js
  private apiUrl = 'http://localhost:3000/api/mahasiswa';

  constructor(private http: HttpClient) {}

  // =========================
  // READ (GET)
  // =========================
  getMahasiswa(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // =========================
  // CREATE (POST)
  // =========================
  tambahMahasiswa(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  // =========================
  // UPDATE (PUT)
  // =========================
  updateMahasiswa(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  // =========================
  // DELETE (DELETE)
  // =========================
  deleteMahasiswa(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
