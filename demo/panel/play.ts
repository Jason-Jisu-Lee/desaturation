import './seed'
import { begin } from '../../core/flow'
import { dev } from '../../ui/dev/dev'
import { tryout } from './tryout'

dev()

if (parent === window) begin()
else tryout()
