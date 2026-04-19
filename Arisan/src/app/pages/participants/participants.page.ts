import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { ArisanService, Participant } from '../../services/arisan.service';

@Component({
  selector: 'app-participants',
  templateUrl: './participants.page.html',
  styleUrls: ['./participants.page.scss'],
  standalone: false
})
export class ParticipantsPage implements OnInit {
  participants: Participant[] = [];
  nominal: number = 0;
  newName: string = '';

  constructor(
    private arisanService: ArisanService,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.loadData();
  }

  loadData() {
    this.participants = this.arisanService.getParticipants();
    this.nominal = this.arisanService.getNominal();
  }

  get totalCollected(): number {
    return this.participants.length * this.nominal;
  }

  addParticipant() {
    if (this.newName.trim()) {
      this.arisanService.addParticipant(this.newName.trim());
      this.newName = '';
      this.loadData();
    }
  }

  removeParticipant(id: string) {
    this.arisanService.removeParticipant(id);
    this.loadData();
  }

  async editParticipant(participant: Participant) {
    const alert = await this.alertController.create({
      header: 'Edit Peserta',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: participant.name,
          placeholder: 'Nama Peserta'
        }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            if (data.name && data.name.trim() !== '') {
              this.arisanService.updateParticipant(participant.id, data.name.trim());
              this.loadData();
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async setNominal() {
    const alert = await this.alertController.create({
      header: 'Atur Simpanan Arisan',
      inputs: [
        {
          name: 'amount',
          type: 'number',
          value: this.nominal || '',
          placeholder: 'Contoh: 100000'
        }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => {
            if (data.amount !== '') {
              const amount = parseInt(data.amount, 10);
              if (!isNaN(amount) && amount >= 0) {
                this.arisanService.setNominal(amount);
                this.loadData();
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
}
