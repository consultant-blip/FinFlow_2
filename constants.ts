import { WorkflowState, Actor, Bank } from './types';

export const WORKFLOW_STATES = [
  WorkflowState.TO_CONTACT,
  WorkflowState.CONTRACT_TO_SIGN,
  WorkflowState.CONTRACT_SIGNED,
  WorkflowState.ANALYSIS,
  WorkflowState.SENT_TO_BANK,
  WorkflowState.RESOLUTION,
  WorkflowState.KO
];

export const ACTORS = [
  Actor.CONSULTANT,
  Actor.COOPFIDI,
  Actor.CREDIPASS
];

export const BANKS = [
  Bank.IFIS,
  Bank.SONDRIO,
  Bank.INTESA,
  Bank.CF_PLUS,
  Bank.AIDEXA,
  Bank.MCC,
  Bank.BNL,
  Bank.FUCINO,
  Bank.BCC,
  Bank.OTHER
];

export const STATE_COLORS: Record<WorkflowState, string> = {
  [WorkflowState.TO_CONTACT]: 'bg-gray-100 border-gray-300 text-gray-700',
  [WorkflowState.CONTRACT_TO_SIGN]: 'bg-blue-50 border-blue-200 text-blue-700',
  [WorkflowState.CONTRACT_SIGNED]: 'bg-blue-100 border-blue-300 text-blue-800',
  [WorkflowState.ANALYSIS]: 'bg-purple-100 border-purple-300 text-purple-800',
  [WorkflowState.SENT_TO_BANK]: 'bg-yellow-100 border-yellow-300 text-yellow-800',
  [WorkflowState.RESOLUTION]: 'bg-green-100 border-green-300 text-green-800',
  [WorkflowState.KO]: 'bg-red-100 border-red-300 text-red-800',
};