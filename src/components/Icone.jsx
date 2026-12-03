/**
 * Ícones dos sistemas (campo "icone" em src/data/sistemas.json).
 * Para usar um ícone novo: importe-o de 'lucide-react' e adicione ao objeto abaixo.
 * Lista completa: https://lucide.dev/icons
 */
import {
  BookOpen, Bone, Dumbbell, Brain, HeartPulse, Wind, Apple, Droplets, Users,
  ScanFace, Smile, Ear, Compass, Mic, AudioLines,
} from 'lucide-react';

const MAPA = { BookOpen, Bone, Dumbbell, Brain, HeartPulse, Wind, Apple, Droplets, Users, ScanFace, Smile, Ear, Compass, Mic, AudioLines };

export default function Icone({ nome, ...props }) {
  const C = MAPA[nome] ?? BookOpen;
  return <C aria-hidden="true" {...props} />;
}
