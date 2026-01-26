import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const statusColorPalette = [
  { name: 'Azul', color: '#3b82f6' },
  { name: 'Verde', color: '#22c55e' },
  { name: 'Amarelo', color: '#f59e0b' },
  { name: 'Laranja', color: '#f97316' },
  { name: 'Vermelho', color: '#ef4444' },
  { name: 'Roxo', color: '#8b5cf6' },
  { name: 'Ciano', color: '#06b6d4' },
  { name: 'Rosa', color: '#ec4899' },
];

export function getStatusBadgeClasses(status?: string): string {
  if (!status) return "bg-gray-100 text-gray-800 dark:bg-gray-800/50 dark:text-gray-300 border-gray-400/50";

  const lowerStatus = status.toLowerCase();

  switch (lowerStatus) {
    case 'blue':
      return 'border-transparent bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300';
    case 'green':
      return 'border-transparent bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-300';
    case 'yellow':
      return 'border-transparent bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-300';
    case 'orange':
      return 'border-transparent bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-300';
    case 'red':
      return 'border-transparent bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300';
    case 'purple':
      return 'border-transparent bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300';
    case 'cyan':
      return 'border-transparent bg-cyan-100 text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-300';
    case 'pink':
      return 'border-transparent bg-pink-100 text-pink-800 dark:bg-pink-900/60 dark:text-pink-300';
    
    // Prioridades de tarefas
    case 'alta':
      return 'border-transparent bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300';
    case 'média':
    case 'media': 
      return 'border-transparent bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-300';
    
    default:
      return 'border-transparent bg-gray-100 text-gray-800 dark:bg-gray-800/60 dark:text-gray-300';
  }
}

export function formatCurrency(value?: number | null): string {
  if (value === null || value === undefined) {
    return 'R$ 0,00';
  }
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
