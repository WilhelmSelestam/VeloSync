import { z } from "zod"

export const StravaRouteSchema = z.object({
  id_str: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  distance: z.number(),
  elevation_gain: z.number(),
  estimated_moving_time: z.number().optional(),
  type: z.number().optional(),
  sub_type: z.number().optional(),
  map: z
    .object({
      summary_polyline: z.string().optional(),
    })
    .optional(),
})

export const StravaRoutesResponseSchema = z.array(StravaRouteSchema)
