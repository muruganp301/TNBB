
import React from 'react';
import { BloodGroup } from './types';

export const COMPATIBILITY_MATRIX: Record<BloodGroup, { canGiveTo: BloodGroup[], canReceiveFrom: BloodGroup[] }> = {
  'A+': { canGiveTo: ['A+', 'AB+'], canReceiveFrom: ['A+', 'A-', 'O+', 'O-'] },
  'A-': { canGiveTo: ['A+', 'A-', 'AB+', 'AB-'], canReceiveFrom: ['A-', 'O-'] },
  'B+': { canGiveTo: ['B+', 'AB+'], canReceiveFrom: ['B+', 'B-', 'O+', 'O-'] },
  'B-': { canGiveTo: ['B+', 'B-', 'AB+', 'AB-'], canReceiveFrom: ['B-', 'O-'] },
  'AB+': { canGiveTo: ['AB+'], canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  'AB-': { canGiveTo: ['AB+', 'AB-'], canReceiveFrom: ['A-', 'B-', 'AB-', 'O-'] },
  'O+': { canGiveTo: ['O+', 'A+', 'B+', 'AB+'], canReceiveFrom: ['O+', 'O-'] },
  'O-': { canGiveTo: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], canReceiveFrom: ['O-'] },
};

export const Icons = {
  Plus: () => <i className="fa-solid fa-plus"></i>,
  Users: () => <i className="fa-solid fa-users"></i>,
  Heart: () => <i className="fa-solid fa-heart"></i>,
  Search: () => <i className="fa-solid fa-magnifying-glass"></i>,
  Drop: () => <i className="fa-solid fa-droplet text-red-500"></i>,
  Chat: () => <i className="fa-solid fa-robot"></i>,
  Info: () => <i className="fa-solid fa-circle-info"></i>,
};
