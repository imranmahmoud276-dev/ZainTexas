export type IconName = 'arrow' | 'down' | 'close' | 'phone' | 'bulb'

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
    down: <path d="M12 3v17m-6-6 6 6 6-6"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    phone: <path d="M5 3h4l2 5-2.5 1.8a13 13 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>,
    bulb: <path d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.1 1 1.9V18h5.200v-2.300c0-.8.4-1.400 1-1.900A6 6 0 0 0 12 3Z"/>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}
