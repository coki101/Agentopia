# GAMEPLAY ARCHITECTURE

Capital.tsx owns the HUD. scene.mjs binds camera, models and input. driver.mjs emits deterministic commands to mobility.mjs. core/mobility.mjs replays these against capitalPlan. Practice uses localStorage. Joining a city replaces local state with the citizen snapshot.
