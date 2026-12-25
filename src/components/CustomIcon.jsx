import { DynamicIcon, iconNames } from 'lucide-react/dynamic'

const normalize = name => name.replace(/[-_\s]/g, '').toLowerCase()
const names = new Map(iconNames.map(name => [normalize(name), name]))

export default function CustomIcon({ name, fallback: Fallback, ...props }) {
  const key = names.get(normalize(name))
  return key ? <DynamicIcon {...props} name={key} fallback={Fallback} /> : <Fallback {...props} />
}
