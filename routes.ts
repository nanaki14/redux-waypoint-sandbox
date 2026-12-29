import { defineRoutes, index, layout, route } from '@reduxjs/waypoint'

export const routes = defineRoutes([
  layout('./routes/root.tsx', [
    index('./routes/loader-action.tsx'),
    route('rtk-query', './routes/rtk-query.tsx'),
    route('export', './routes/export.api.ts'),
  ]),
])
