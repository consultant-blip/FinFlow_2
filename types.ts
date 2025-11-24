export enum WorkflowState {
  TO_CONTACT = 'Da contattare',
  CONTRACT_TO_SIGN = 'Contratto da firmare',
  CONTRACT_SIGNED = 'Contratto firmato',
  ANALYSIS = 'Analisi della richiesta',
  SENT_TO_BANK = 'Invio alla banca',
  RESOLUTION = 'Delibera',
  KO = 'KO'
}

export enum Actor {
  CONSULTANT = 'Consultant',
  COOPFIDI = 'Coopfidi',
  CREDIPASS = 'Credipass'
}

export enum Bank {
  IFIS = 'IFIS',
  SONDRIO = 'Sondrio',
  INTESA = 'Intesa',
  CF_PLUS = 'CF+',
  AIDEXA = 'Aidexa',
  MCC = 'MCC',
  BNL = 'BNL',
  FUCINO = 'Fucino',
  BCC = 'BCC',
  OTHER = 'Altro'
}

export interface StateHistory {
  state: WorkflowState;
  timestamp: number;
}

export interface Practice {
  id: string;
  clientName: string;
  description: string;
  amount: number;
  commissionRate: number; // percentage
  invoiceSent?: boolean; // New field
  actors: Actor[];
  banks: string[]; // Strings because "Other" allows custom text
  status: WorkflowState;
  createdAt: number;
  history: StateHistory[];
  aiAnalysis?: string;
  documents: { name: string; content: string; mimeType: string }[]; // content is base64
}

export interface DashboardStats {
  totalCommission: number;
  avgDaysPerState: Record<string, number>;
  avgCycleTime: number;
}