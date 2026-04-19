import { Component, OnDestroy, OnInit } from '@angular/core';
import { Motion, AccelListenerEvent } from '@capacitor/motion';
import { PluginListenerHandle } from '@capacitor/core';
import { AlertController } from '@ionic/angular';
import { ArisanService, Participant } from '../../services/arisan.service';

@Component({
  selector: 'app-draw',
  templateUrl: './draw.page.html',
  styleUrls: ['./draw.page.scss'],
  standalone: false
})
export class DrawPage implements OnInit, OnDestroy {
  motionListener?: PluginListenerHandle;
  isDrawing: boolean = false;
  eligibleParticipants: Participant[] = [];
  currentNameView: string = 'Mulai Kocok!';
  winnerResult: Participant | null = null;
  shakeThreshold: number = 18;

  constructor(
    private arisanService: ArisanService,
    private alertController: AlertController
  ) {}

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.loadEligible();
    this.startMotionListener();
    this.winnerResult = null;
    this.currentNameView = this.eligibleParticipants.length > 0 ? 'Goyangkan HP Anda!' : 'Belum Ada Peserta';
  }

  ionViewWillLeave() {
    this.stopMotionListener();
  }

  ngOnDestroy() {
    this.stopMotionListener();
  }

  loadEligible() {
    this.eligibleParticipants = this.arisanService.getEligibleParticipants();
  }

  async startMotionListener() {
    try {
      this.motionListener = await Motion.addListener('accel', (event: AccelListenerEvent) => {
        if (!this.isDrawing && this.eligibleParticipants.length > 0) {
          const acc = event.accelerationIncludingGravity;
          const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
          // 9.8 is standard earth gravity. Magnitude > 18 implies a strong shake
          if (magnitude > this.shakeThreshold) {
            this.startDraw();
          }
        }
      });
    } catch (e) {
      console.warn('Device motion not available, likely running in browser.', e);
    }
  }

  async stopMotionListener() {
    if (this.motionListener) {
      await this.motionListener.remove();
    }
  }

  async startDraw() {
    if (this.isDrawing) return;
    
    if (this.eligibleParticipants.length === 0) {
      const alert = await this.alertController.create({
        header: 'Tidak ada peserta',
        message: 'Semua peserta sudah menang atau daftar masih kosong.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    this.isDrawing = true;
    this.winnerResult = null;
    let cycles = 0;
    const maxCycles = 25; // number of times names will spin
    const intervalTime = 100; // spin speed (ms)

    const interval = setInterval(() => {
      cycles++;
      const randomIndex = Math.floor(Math.random() * this.eligibleParticipants.length);
      this.currentNameView = this.eligibleParticipants[randomIndex].name;

      if (cycles >= maxCycles) {
        clearInterval(interval);
        this.selectWinner();
      }
    }, intervalTime);
  }

  selectWinner() {
    const randomIndex = Math.floor(Math.random() * this.eligibleParticipants.length);
    const winner = this.eligibleParticipants[randomIndex];
    this.arisanService.setWinner(winner.id);
    
    this.currentNameView = 'Selamat!';
    this.winnerResult = winner;
    
    this.showWinnerAlert(winner);
    // Reload eligible list after one is selected
    this.loadEligible();
    this.isDrawing = false;
  }

  async showWinnerAlert(winner: Participant) {
    const alert = await this.alertController.create({
      header: 'Selamat, Pemenang Arisan!',
      subHeader: winner.name,
      message: 'Selamat! Hasil akan otomatis tersimpan di riwayat pemenang.',
      buttons: ['Tutup']
    });
    await alert.present();
  }
}
