# E05 — Product closure / final-field balance (2026-12-10)

Baseline CI106 `4a727ef0`: 13 targeted tests PASS, 21 FULL OPTIONS screenshots, 27/27 buildings, 93/93 plots, 78 gear slots across six equipped heroes. The local fixture is prepared, not earned. All source equipment, prices, IDs, drop odds, 18 holds and Save v4 remain unchanged.

## Observed duplicate final-field encounters
Boss 20 and 25 use the same 830000 soldiers, source equipment and spells. Nominal 72/80 are below the verified Mobile hero profile's base level 100; sourceGrowth correctly refuses negative growth. The final-field increment therefore vanished. Apply the existing eight-level field offset only to stat growth of the four exact-name matched fifth-field commanders (21,22,23,25). Do not raise nominal level (artifact/fatigue gate). Record actual increment from frozen input in report, so previously saved battles do not falsely report new growth. Keep source formations and all existing reward progression. Tiễn/Tiền Đại Tiên (19/24 and other same-name rows) remains unresolved; do not infer cross-source identity.

Local exact-CI106 bundle diagnostic with six pre-level-81 gear sets, +20/full stars, legal dispatch and same seeds:
|seed|Boss20 own casualties|Boss25 own casualties|
|---|---:|---:|
|17|418311|445864|
|27|422383|453349|
|177|451383|477016|
All six won. Enemy command ratios 3.7425/3.101 versus 3.9405/3.151. Earlier rejected proposal that raised nominal level to source base100 broke Boss20, therefore not applied.

## First-strike balance
D03-02 locks sequential resolution and defeated squads lose action. Four mirror gear profiles (Bá Vương/Bàn Cổ +0/+20), four seeds (17/27/177/1805) at .24: all 16 first hits wipe opposing equal squad. At .04: 0/16 first-hit wipes; 2–5 rounds. This is a diagnostic, not live online PvP (not shipped). A universal reduction from .24 to .04 is 83.3%, affects earned progression and PvE, and was not accepted from four mirror profiles alone. Keep strong-v2, restore-v1, the .24 product policy and all saved battle snapshots unchanged. A separate peer-combat calibration requires owner decision and real peer/early/mid/endgame regression before deployment. No arbitrary gear nerf or retaliation after elimination.

## Release gate
One targeted CI on this commit, including E05 legal dispatch and actual final-tier bound gear receipt/equip/Save v4. No main merge; no redesign or activation of 18 unresolved effects. Release only on exact-SHA runtime acceptance.
