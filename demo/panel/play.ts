import './seed'
import { begin } from '../../core/flow'
import { dev } from '../../ui/dev/dev'
import { tryout } from './tryout'

dev()
;(parent === window ? begin : tryout)()
