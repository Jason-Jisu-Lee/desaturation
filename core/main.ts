import { begin } from './flow'

if (import.meta.env.DEV) import('../ui/dev/dev').then(({ dev }) => dev())

begin()
