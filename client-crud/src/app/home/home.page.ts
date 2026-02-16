import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, ToastController, IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class HomePage implements OnInit {

  // =========================
  // DATA LIST
  // =========================
  listMahasiswa: any[] = [];
  listBackup: any[] = [];

  // =========================
  // VARIABEL FORM
  // =========================
  inputNim: string = '';
  inputNama: string = '';
  inputProdi: string = '';
  inputJenisKelamin: string = '';
  idEdit: number | null = null;

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  // =========================
  // LOAD DATA AWAL
  // =========================
  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getMahasiswa().subscribe((res) => {
      this.listMahasiswa = res;
      this.listBackup = res;
    });
  }

  // =========================
  // LIVE SEARCH
  // =========================
  filterData(event: any): void {
    const val = event.target.value?.toLowerCase() || '';

    if (!val) {
      this.listMahasiswa = this.listBackup;
      return;
    }

    this.listMahasiswa = this.listBackup.filter((item: any) =>
      item.nama.toLowerCase().includes(val)
    );
  }

  // =========================
  // CREATE & UPDATE
  // =========================
  simpanData(): void {

    // Validasi lengkap
    if (
      !this.inputNim ||
      !this.inputNama ||
      !this.inputProdi ||
      !this.inputJenisKelamin
    ) {
      this.tampilkanToast('Semua field wajib diisi!', 'warning');
      return;
    }

    const data = {
      nim: this.inputNim,
      nama: this.inputNama,
      jurusan: this.inputProdi,
      jenis_kelamin: this.inputJenisKelamin
    };

    if (this.idEdit) {
      // MODE UPDATE
      this.api.updateMahasiswa(this.idEdit, data).subscribe({
        next: () => {
          this.tampilkanToast('Data berhasil di-update!', 'success');
          this.resetForm();
          this.loadData();
        },
        error: () => {
          this.tampilkanToast('Gagal update data!', 'danger');
        }
      });

    } else {
      // MODE CREATE
      this.api.tambahMahasiswa(data).subscribe({
        next: () => {
          this.tampilkanToast('Data berhasil ditambahkan!', 'primary');
          this.resetForm();
          this.loadData();
        },
        error: (err) => {
          // Jika NIM duplicate dari backend
          if (err.status === 400) {
            this.tampilkanToast(err.error.message, 'danger');
          } else {
            this.tampilkanToast('Terjadi kesalahan server!', 'danger');
          }
        }
      });
    }
  }

  // =========================
  // EDIT DATA (AUTO FILL)
  // =========================
  editData(mhs: any): void {
    this.idEdit = mhs.id;
    this.inputNim = mhs.nim;
    this.inputNama = mhs.nama;
    this.inputProdi = mhs.jurusan;
    this.inputJenisKelamin = mhs.jenis_kelamin;
  }

  // =========================
  // RESET FORM
  // =========================
  resetForm(): void {
    this.idEdit = null;
    this.inputNim = '';
    this.inputNama = '';
    this.inputProdi = '';
    this.inputJenisKelamin = '';
  }

  // =========================
  // DELETE + ALERT
  // =========================
  async konfirmasiHapus(id: number): Promise<void> {

    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi',
      message: 'Yakin ingin menghapus data ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'confirm',
          handler: () => {
            this.api.deleteMahasiswa(id).subscribe(() => {
              this.tampilkanToast('Data berhasil dihapus', 'danger');
              this.loadData();
            });
          }
        }
      ]
    });

    await alert.present();
  }

  // =========================
  // TOAST
  // =========================
  async tampilkanToast(pesan: string, warna: string): Promise<void> {

    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2000,
      color: warna,
      position: 'bottom'
    });

    await toast.present();
  }

  // =========================
  // PULL TO REFRESH
  // =========================
  handleRefresh(event: any): void {
    this.loadData();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }
}
