import { begin } from './flow'

begin(import.meta.env.DEV ? await import('../ui/dev/slots').then(({ boot }) => boot()) : undefined)
