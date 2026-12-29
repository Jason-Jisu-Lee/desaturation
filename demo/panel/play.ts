import './seed'
import { begin } from '../../core/flow'
import { dev } from '../../ui/dev/dev'
import { titles } from '../title/titles'
import { tryout } from './tryout'

const page = parent === window ? begin : location.search.startsWith('?front') ? titles : tryout

if (page !== titles) dev()
page()
