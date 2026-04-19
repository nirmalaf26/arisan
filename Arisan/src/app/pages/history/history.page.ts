import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { ArisanService, Participant } from '../../services/arisan.service';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: false
})
export class HistoryPage implements OnInit {
  winners: Participant[] = [];

  constructor(
    private arisanService: ArisanService,
    private alertController: AlertController
  ) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.loadWinners();
  }

  loadWinners() {
    this.winners = this.arisanService.getWinners();
  }

  async resetWinnersOnly() {
    const alert = await this.alertController.create({
      header: 'Reset Pemenang?',
      message: 'Status pemenang semua peserta akan dihapus, tetapi daftar peserta tidak hilang.',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Reset',
          role: 'destructive',
          handler: () => {
            this.arisanService.resetWinners();
            this.loadWinners();
          }
        }
      ]
    });
    await alert.present();
  }

  async resetAll() {
    const alert = await this.alertController.create({
      header: 'Hapus Semua Data?',
      message: 'PERINGATAN: Semua daftar peserta dan riwayat pemenang akan dihapus permanen!',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: () => {
            this.arisanService.resetAll();
            this.loadWinners();
          }
        }
      ]
    });
    await alert.present();
  }
}
