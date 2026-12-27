import { font } from '../ui/look/font'
import { frame } from '../ui/frame/frame'
import { snap } from '../ui/frame/snap'
import { front } from '../ui/screens/front'

await font
const page = front()
frame().append(page)
snap(page)
