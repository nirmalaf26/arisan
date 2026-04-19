import { Injectable } from '@angular/core';

export interface Participant {
  id: string;
  name: string;
  isWinner: boolean;
  dateWon?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ArisanService {
  private STORAGE_KEY = 'arisan_participants';
  private NOMINAL_KEY = 'arisan_nominal';

  private participants: Participant[] = [];
  private nominal: number = 0;

  constructor() {
    this.loadData();
  }

  private loadData() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      this.participants = JSON.parse(data);
    }
    const nominal = localStorage.getItem(this.NOMINAL_KEY);
    if (nominal) {
      this.nominal = JSON.parse(nominal);
    }
  }

  private saveData() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.participants));
    localStorage.setItem(this.NOMINAL_KEY, JSON.stringify(this.nominal));
  }

  getParticipants(): Participant[] {
    return this.participants;
  }

  getNominal(): number {
    return this.nominal;
  }

  setNominal(amount: number) {
    this.nominal = amount;
    this.saveData();
  }

  addParticipant(name: string) {
    const newParticipant: Participant = {
      id: Date.now().toString(),
      name,
      isWinner: false
    };
    this.participants.push(newParticipant);
    this.saveData();
  }

  updateParticipant(id: string, name: string) {
    const index = this.participants.findIndex(p => p.id === id);
    if (index !== -1) {
      this.participants[index].name = name;
      this.saveData();
    }
  }

  removeParticipant(id: string) {
    this.participants = this.participants.filter(p => p.id !== id);
    this.saveData();
  }

  getEligibleParticipants(): Participant[] {
    return this.participants.filter(p => !p.isWinner);
  }

  getWinners(): Participant[] {
    return this.participants.filter(p => p.isWinner).sort((a, b) => {
      if (a.dateWon && b.dateWon) {
        return new Date(b.dateWon).getTime() - new Date(a.dateWon).getTime();
      }
      return 0;
    });
  }

  setWinner(id: string) {
    const index = this.participants.findIndex(p => p.id === id);
    if (index !== -1) {
      this.participants[index].isWinner = true;
      this.participants[index].dateWon = new Date().toISOString();
      this.saveData();
    }
  }

  resetWinners() {
    this.participants = this.participants.map(p => ({
      ...p,
      isWinner: false,
      dateWon: undefined
    }));
    this.saveData();
  }

  resetAll() {
    this.participants = [];
    this.nominal = 0;
    this.saveData();
  }
}
