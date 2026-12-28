// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
export const SKIPPED_STEP =
  "The user doesn't want to take this action right now. STOP what you are doing and wait for the user to tell you how to proceed."

export const NOT_RUN_YET =
  "Not run, and nobody declined it: a message arrived while this call was waiting. Handle the message according to who sent it. Unless it changes your task, then go on with your work and make this call again, without asking the user whether to. Repeat only calls with this notice: any backgrounded command has already started, so don't run it again."

export const neverRan = (text: string): boolean => text === SKIPPED_STEP || text.includes(NOT_RUN_YET)
