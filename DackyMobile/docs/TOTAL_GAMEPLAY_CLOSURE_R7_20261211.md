# TOTAL GAMEPLAY CLOSURE R7 — scoped corrections and calibration (2026-12-11)

Owner selected C. Base 99660599 / CI142. ONE GAME, Save v4, production x5, training x10, travel x20, strong-v2, restore-v1, source ID/odds, no main merge, no new render. This commit is the gameplay part; R6 binary artwork ZIP has not been transferred to this branch and R5 still builds. Do not identify this commit as R6 synchronization or as a release.

## Implemented
- B01: claimed one-time quest receipts are permanent completion evidence; chapters proven open are recorded before demolition, and higher-chapter receipts establish prior access. No new reward, no duplicate.
- B02: deliberate claim of an eligible recurring reward in full bag stores exact pending item units in the original period receipt. Voucher/fame eligibility and existing slot budget consumed only once; unconfirmed/unclaimed expired tasks are not retrospectively granted. New pending button claims available units after reset. Existing source HOLD rows remain escrow; no guessed reward.
- B03: a deliberate mainline claim when storage is insufficient reserves exact resource reward on original receipt, pays its existing voucher once, and permits later capacity-limited partial delivery. Full-capacity ordinary claims unchanged. UI exposes reserve and collect.
- B05: one active hunt, per-target active serial intervals; switching pauses progress, resumes existing progress. Old records keep all previously visible progress once, no retroactive removal. Other recruitment routes and all prices/gates unchanged.
- B04: old legacy claims still HOLD; no reliable one-to-one payout reconciliation recovered. Do not remove blanket duplication protection without exact receipt mapping.
- B06: event history retained; no destructive compression without full consumer equivalence. Long-term actual performance remains unproven.

## Six-hero capacity sensitivity (deterministic math, NOT a played campaign)
Actual R2 base phase 10,000 XP/h; 12h available per room per day; all six start level 3; equally share room capacity; no books, battles, paid boosts, ascension or extra grants. Room count is held constant per scenario rather than assuming the player has earned Manor 20. Level computed from runtime curve 100+34*L^2. This is only a conservative controlled base-phase workload model, not a forecast of actual level or maximum attainable growth; day-level fractions represent average XP allocation, not exact booked sessions.
[
  {
    "slots": 1,
    "manor": 1,
    "snapshots": [
      {
        "day": 30,
        "xpPerHero": 600000,
        "level": 37
      },
      {
        "day": 90,
        "xpPerHero": 1800000,
        "level": 54
      },
      {
        "day": 180,
        "xpPerHero": 3600000,
        "level": 68
      },
      {
        "day": 365,
        "xpPerHero": 7300000,
        "level": 86
      }
    ]
  },
  {
    "slots": 2,
    "manor": 5,
    "snapshots": [
      {
        "day": 30,
        "xpPerHero": 1200000,
        "level": 47
      },
      {
        "day": 90,
        "xpPerHero": 3600000,
        "level": 68
      },
      {
        "day": 180,
        "xpPerHero": 7200000,
        "level": 86
      },
      {
        "day": 365,
        "xpPerHero": 14600000,
        "level": 109
      }
    ]
  },
  {
    "slots": 3,
    "manor": 10,
    "snapshots": [
      {
        "day": 30,
        "xpPerHero": 1800000,
        "level": 54
      },
      {
        "day": 90,
        "xpPerHero": 5400000,
        "level": 78
      },
      {
        "day": 180,
        "xpPerHero": 10800000,
        "level": 98
      },
      {
        "day": 365,
        "xpPerHero": 21900000,
        "level": 125
      }
    ]
  },
  {
    "slots": 4,
    "manor": 15,
    "snapshots": [
      {
        "day": 30,
        "xpPerHero": 2400000,
        "level": 60
      },
      {
        "day": 90,
        "xpPerHero": 7200000,
        "level": 86
      },
      {
        "day": 180,
        "xpPerHero": 14400000,
        "level": 108
      },
      {
        "day": 365,
        "xpPerHero": 29200000,
        "level": 137
      }
    ]
  },
  {
    "slots": 6,
    "manor": 20,
    "snapshots": [
      {
        "day": 30,
        "xpPerHero": 3600000,
        "level": 68
      },
      {
        "day": 90,
        "xpPerHero": 10800000,
        "level": 98
      },
      {
        "day": 180,
        "xpPerHero": 21600000,
        "level": 124
      },
      {
        "day": 365,
        "xpPerHero": 43800000,
        "level": 157
      }
    ]
  }
]
The existing single-hero R2 model's 144/184/343-day outcomes cannot establish six-hero earned progression. Need actual legally earned 30/90/180/365 checkpoint saves, supply/sink and combat access; preserve current XP and voucher policy until then.

## Combat evidence
CI142 E05 prepared actual fights: Boss20 casualties 418311/422383/451383 and Boss25 445864/453349/477016; all six samples won. Boss25 source-linked growth is applied. E04 prepared set tests show large differences in roles and one-round victories. Historical mirror diagnostic 16/16 first-strike wipes at .24 and 0/16 at .04; this is not a representative PvE or actual PvP distribution. Changing .24 globally would violate existing LOCK and may block progression. No damage, NPC, gear, price or drop changes this commit. Existing tests still run unchanged. Targeted QA added via existing quest-navigation test; requires exact-HEAD CI. VFX energy-contact sampler CI142 failure remains a separate unresolved gate. No claim of full game acceptance.
