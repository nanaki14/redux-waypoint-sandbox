import type { PayloadAction } from '@reduxjs/toolkit'

import { createSlice } from '@reduxjs/toolkit'
import { defineStore } from '@reduxjs/waypoint'

import { tasksApi } from './tasks-api'

/** ブラウザだけが持つ表示設定。サーバーのデータはここにコピーしない。 */
export const viewSlice = createSlice({
  name: 'view',
  initialState: { hideDone: false },
  reducers: {
    hideDoneChanged(state, action: PayloadAction<boolean>) {
      state.hideDone = action.payload
    },
  },
})

const createStore = defineStore({ reducer: { view: viewSlice.reducer }, apis: [tasksApi] })

export default createStore

export type AppStore = ReturnType<typeof createStore>
export type AppState = ReturnType<AppStore['getState']>
