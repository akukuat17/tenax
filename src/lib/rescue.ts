import { storage } from '../storage/adapter'
import { download } from './backup'
import { dayKey } from './dates'

export const downloadRawData = () =>
  download(`tenax-data-mentah-${dayKey(new Date())}.json`, JSON.stringify(storage.dump(), null, 2), 'application/json')
