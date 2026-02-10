import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonItem, 
  IonLabel, 
  IonList, 
  IonTitle, 
  IonToolbar, 
  IonButtons, 
  IonButton, 
  IonFab, 
  IonFabButton, 
  IonIcon,
  AlertController
} from '@ionic/angular/standalone';

// Import Icon
import { addIcons } from 'ionicons';
import { add, trash, create } from 'ionicons/icons';

// Import Service Data
import { DataMahasiswaService } from '../services/data-mahasiswa.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, // ✅ PASTIKAN CommonModule di sini
    RouterLink, 
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent, 
    IonList, 
    IonItem, 
    IonLabel,
    IonButtons, 
    IonButton, 
    IonFab, 
    IonFabButton, 
    IonIcon
  ],
})
export class HomePage {

  // Array awal kosong
  dataMahasiswa: any[] = [];

  constructor(
    private dataService: DataMahasiswaService,
    private cdr: ChangeDetectorRef,
    private alertController: AlertController
  ) {
    addIcons({ add, trash, create });
  }

  // Jalan setiap kali masuk halaman
  async ionViewWillEnter() {
    await this.loadData();
  }

  // Fungsi muat data
  async loadData() {
    this.dataMahasiswa = await this.dataService.getData();
    this.cdr.detectChanges();
  }

  // Fungsi untuk menghapus data dengan konfirmasi
  async hapusMahasiswa(id: number, nama: string) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: `Apakah Anda yakin ingin menghapus data ${nama}?`,
      buttons: [
        {
          text: 'Batal',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Hapus',
          handler: async () => {
            await this.dataService.hapusData(id);
            this.loadData();
          }
        }
      ]
    });

    await alert.present();
  }

  // Fungsi untuk edit data menggunakan Alert Input
  async editMahasiswa(mahasiswa: any) {
    const alert = await this.alertController.create({
      header: 'Edit Data Mahasiswa',
      inputs: [
        {
          name: 'nama',
          type: 'text',
          placeholder: 'Nama Lengkap',
          value: mahasiswa.nama,
          attributes: {
            required: true,
            minlength: 3
          }
        },
        {
          name: 'nim',
          type: 'text',
          placeholder: 'NIM',
          value: mahasiswa.nim,
          attributes: {
            required: true,
            pattern: '^[0-9]*$'
          }
        },
        {
          name: 'jurusan',
          type: 'text',
          placeholder: 'Jurusan (TI, SI, DKV)',
          value: mahasiswa.jurusan,
          attributes: {
            required: true
          }
        }
      ],
      buttons: [
        {
          text: 'Batal',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Simpan',
          handler: async (data) => {
            if (data.nama && data.nim && data.jurusan) {
              // Validasi NIM harus angka
              if (!/^\d+$/.test(data.nim)) {
                this.tampilkanError('NIM harus berupa angka!');
                return false;
              }
              
              // Validasi panjang nama
              if (data.nama.length < 3) {
                this.tampilkanError('Nama minimal 3 karakter!');
                return false;
              }
              
              // Validasi jurusan
              const validJurusan = ['TI', 'SI', 'DKV'];
              if (!validJurusan.includes(data.jurusan.toUpperCase())) {
                this.tampilkanError('Jurusan harus TI, SI, atau DKV!');
                return false;
              }
              
              // Update data
              const dataUpdate = {
                id: mahasiswa.id,
                nama: data.nama,
                nim: data.nim,
                jurusan: data.jurusan.toUpperCase()
              };
              
              await this.dataService.updateData(dataUpdate);
              this.loadData();
              return true;
            } else {
              this.tampilkanError('Semua field harus diisi!');
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  // Fungsi untuk menampilkan error alert
  async tampilkanError(message: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }
}