import { defineStore } from '@reduxjs/waypoint'

import { activityApi } from '@/features/activity/api'

/** ブラウザだけの状態が必要になったら、slice を reducer に足す。サーバーのデータはコピーしない。 */
const createStore = defineStore({ apis: [activityApi] })

export default createStore

export type AppStore = ReturnType<typeof createStore>
