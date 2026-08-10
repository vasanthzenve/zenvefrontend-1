import { speciesLabel } from '../data/mockData'

const dotColor = {
  dog: 'bg-species-dog',
  cat: 'bg-species-cat',
  cattle: 'bg-species-cattle',
  rabbit: 'bg-species-rabbit',
  parrot: 'bg-species-parrot',
}

const chipColor = {
  dog: 'bg-species-dogLight text-species-dog',
  cat: 'bg-species-catLight text-species-cat',
  cattle: 'bg-species-cattleLight text-species-cattle',
  rabbit: 'bg-species-rabbitLight text-species-rabbit',
  parrot: 'bg-species-parrotLight text-species-parrot',
}

/**
 * Species is encoded as a color, echoing the color-coded paper folder
 * tabs vet clinics use to sort case files by animal type. The same
 * dot appears next to a pet's name everywhere in the app so a species
 * is recognizable at a glance without reading text.
 */
export function SpeciesDot({ species, className = '' }) {
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full shrink-0 ${dotColor[species] || 'bg-ink-faint'} ${className}`}
      aria-hidden="true"
    />
  )
}

export function SpeciesChip({ species }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        chipColor[species] || 'bg-white/8 text-ink-soft'
      }`}
    >
      <SpeciesDot species={species} />
      {speciesLabel[species] || species}
    </span>
  )
}

export default SpeciesDot
